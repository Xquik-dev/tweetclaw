// SPDX-FileCopyrightText: 2026 Xquik Contributors
// SPDX-License-Identifier: MIT

import { randomUUID } from 'node:crypto';
import { MPP_OFFERS } from './api-spec.js';
import { readEventStream } from './event-stream.js';
import { apiPathProblem, canonicalPath, findRoute, matchesEndpointPath } from './routes.js';
import type { EndpointInfo, FetchFunction, PayingFetch, RequestFunction, RequestOptions } from './types.js';

const FETCH_TIMEOUT_MS = 30_000;
const MAX_RETRIES = 2;
const INITIAL_ATTEMPT = 0;
const ATTEMPT_STEP = 1;
const INITIAL_RETRY_DELAY_MS = 100;
const RETRY_BACKOFF_BASE = 2;
const MAX_RETRY_DELAY_MS = 60_000;
const MS_PER_SECOND = 1000;
const ZERO_MS = 0;
const HTTP_REQUEST_TIMEOUT = 408;
const HTTP_TOO_MANY_REQUESTS = 429;
const HTTP_INTERNAL_SERVER_ERROR = 500;
const HTTP_BAD_GATEWAY = 502;
const HTTP_SERVICE_UNAVAILABLE = 503;
const HTTP_GATEWAY_TIMEOUT = 504;
const CONTENT_TYPE_HEADER = 'content-type';
const API_KEY_HEADER = 'x-api-key';
const AUTHORIZATION_HEADER = 'authorization';
const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key';
const LAST_EVENT_ID_HEADER = 'Last-Event-ID';
const PAGE_BUDGET_HEADER = 'X-Xquik-Page-Budget-Ms';
const SHOULD_RETRY_HEADER = 'x-should-retry';
const RETRY_AFTER_HEADER = 'retry-after';
const EVENT_STREAM_CONTENT = 'text/event-stream';
const EVENT_STREAM_WAIT_MS = 25_000;
const BEARER_PREFIX = 'Bearer ';
const API_KEY_PREFIX = 'xq_';
const REDIRECT_STATUS_FIRST = 300;
const REDIRECT_STATUS_LAST = 399;
const MAX_SAFE_ERROR_CODE_LENGTH = 80;
const RETRYABLE_STATUSES = new Set<number>([
  HTTP_REQUEST_TIMEOUT,
  HTTP_TOO_MANY_REQUESTS,
  HTTP_INTERNAL_SERVER_ERROR,
  HTTP_BAD_GATEWAY,
  HTTP_SERVICE_UNAVAILABLE,
  HTTP_GATEWAY_TIMEOUT,
]);

function buildAuthHeader(credential: string): Record<string, string> {
  return credential.startsWith(API_KEY_PREFIX)
    ? { [API_KEY_HEADER]: credential }
    : { [AUTHORIZATION_HEADER]: `${BEARER_PREFIX}${credential}` };
}

function buildFetchHeaders(
  credential: string,
  hasBody: boolean,
  idempotencyKey?: string,
  lastEventId?: string,
): Record<string, string> {
  const auth = credential === '' ? {} : buildAuthHeader(credential);
  const contentType = hasBody ? { [CONTENT_TYPE_HEADER]: 'application/json' } : {};
  const idempotency = idempotencyKey === undefined
    ? {}
    : { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey };
  const resume = lastEventId === undefined ? {} : { [LAST_EVENT_ID_HEADER]: lastEventId };
  return { ...auth, ...contentType, ...idempotency, ...resume };
}

function pageBudgetHeader(endpoint: EndpointInfo, budget?: number): Record<string, string> {
  const acceptsBudget = endpoint.parameters.some(
    (parameter) => parameter.in === 'header' && parameter.name === PAGE_BUDGET_HEADER,
  );
  if (!acceptsBudget) {
    if (budget !== undefined) {
      throw new Error(`Leave out pageBudgetMs for ${endpoint.method} ${endpoint.path}.`);
    }
    return {};
  }
  const milliseconds = budget ?? FETCH_TIMEOUT_MS;
  if (!Number.isSafeInteger(milliseconds) || milliseconds < 0) {
    throw new Error('Use a nonnegative integer for pageBudgetMs.');
  }
  return { [PAGE_BUDGET_HEADER]: String(milliseconds) };
}

function createBaseUrl(baseUrl: string): URL {
  try {
    return new URL(baseUrl);
  } catch {
    throw new Error('Base URL is invalid. Enter an HTTPS URL.');
  }
}

function parseBaseUrl(baseUrl: string): URL {
  const url = createBaseUrl(baseUrl);
  if (url.protocol !== 'https:') {
    throw new Error('Base URL is not HTTPS. Use an HTTPS URL.');
  }
  if (url.username.length > 0 || url.password.length > 0) {
    throw new Error('Base URL contains credentials. Remove them.');
  }
  return url;
}

function buildFetchUrl(baseUrl: string, path: string, query?: Readonly<Record<string, string>>): string {
  const base = parseBaseUrl(baseUrl);
  const url = new URL(path, base);
  if (url.origin !== base.origin) {
    throw new Error('Path names another host. Use a catalog-listed API path.');
  }
  if (query !== undefined) {
    for (const [key, value] of Object.entries(query)) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}

type Operation = Pick<EndpointInfo, 'method' | 'path'>;

const REFUSED_PATH_FAMILIES: ReadonlyArray<{ readonly path: string; readonly allowed?: readonly Operation[] }> = [
  { path: '/api/v1/api-keys' },
  { path: '/api/v1/credits', allowed: [{ method: 'GET', path: '/api/v1/credits' }] },
  { path: '/api/v1/guest-wallets' },
  { path: '/api/v1/subscribe' },
  { path: '/api/v1/support/attachments' },
  {
    path: '/api/v1/webhooks',
    allowed: [
      { method: 'GET', path: '/api/v1/webhooks' },
      { method: 'GET', path: '/api/v1/webhooks/:id/deliveries' },
      { method: 'POST', path: '/api/v1/webhooks/telegram' },
      { method: 'POST', path: '/api/v1/webhooks/:id/replay' },
      { method: 'POST', path: '/api/v1/webhooks/:id/resume' },
      { method: 'POST', path: '/api/v1/webhooks/:id/test' },
    ],
  },
  { path: '/api/v1/x/account-connection-attempts' },
  { path: '/api/v1/x/account-connection-challenges' },
  { path: '/api/v1/x/account-connection-links' },
];

const SESSION_ONLY_REFUSALS: readonly Operation[] = [
  { method: 'GET', path: '/api/v1/api-keys' },
  { method: 'POST', path: '/api/v1/api-keys' },
  { method: 'DELETE', path: '/api/v1/api-keys/:id' },
  { method: 'POST', path: '/api/v1/credits/quick-topup' },
  { method: 'GET', path: '/api/v1/x/account-connection-attempts/:id' },
  { method: 'POST', path: '/api/v1/x/account-connection-challenges/:id/submit' },
  { method: 'POST', path: '/api/v1/x/accounts' },
  { method: 'DELETE', path: '/api/v1/x/accounts/:id' },
  { method: 'POST', path: '/api/v1/x/accounts/:id/reauth' },
  { method: 'POST', path: '/api/v1/x/accounts/bulk-retry' },
];

function matchesOperation(operations: readonly Operation[], method: string, path: string): boolean {
  return operations.some(
    (operation) => operation.method === method && matchesEndpointPath(operation.path, path),
  );
}

function isInRefusedFamily(method: string, path: string): boolean {
  return REFUSED_PATH_FAMILIES.some((family) =>
    (path === family.path || path.startsWith(`${family.path}/`))
      && !matchesOperation(family.allowed ?? [], method, path));
}

function isStaticallyRefused(method: string, path: string): boolean {
  const upperMethod = method.toUpperCase();
  return isInRefusedFamily(upperMethod, path) || matchesOperation(SESSION_ONLY_REFUSALS, upperMethod, path);
}

type Verdict = { readonly endpoint: EndpointInfo } | { readonly refusal: string };

const BLOCKED_FOR_AGENTS =
  'Endpoint is blocked for agents. Manage API keys, billing, X account connection, and support files at dashboard.xquik.com.';

function judgeRequest(method: string, path: string): Verdict {
  const pathProblem = apiPathProblem(path);
  if (pathProblem !== undefined) return { refusal: pathProblem };
  if (isStaticallyRefused(method, path)) return { refusal: BLOCKED_FOR_AGENTS };
  const route = findRoute(method, path);
  if (route === undefined) {
    return { refusal: `Endpoint is not in the TweetClaw catalog. Choose a route returned by explore: ${method} ${path}` };
  }
  return route.endpoint === undefined ? { refusal: BLOCKED_FOR_AGENTS } : { endpoint: route.endpoint };
}

function isProhibitedRequest(method: string, path: string): boolean {
  return 'refusal' in judgeRequest(method.toUpperCase(), path);
}

interface SelectedFetch {
  readonly activeFetch: FetchFunction;
  readonly isPayingFetch: boolean;
}

function fetchFor(
  endpoint: EndpointInfo,
  fetchFunction: FetchFunction | undefined,
  payFor: PayingFetch | undefined,
): SelectedFetch {
  const offer = MPP_OFFERS.get(endpoint);
  return payFor === undefined || offer === undefined
    ? { activeFetch: fetchFunction ?? globalThis.fetch, isPayingFetch: false }
    : { activeFetch: payFor(offer), isPayingFetch: true };
}

async function readResponseJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

function isAsciiLetter(character: string): boolean {
  const lower = character.toLowerCase();
  return lower >= 'a' && lower <= 'z';
}

function isAsciiDigit(character: string): boolean {
  return character >= '0' && character <= '9';
}

function isSafeErrorCodeCharacter(character: string): boolean {
  return isAsciiLetter(character)
    || isAsciiDigit(character)
    || character === '_'
    || character === '.'
    || character === ':'
    || character === '-';
}

function isSafeErrorCode(value: string): boolean {
  if (
    value.length === 0
    || value.length > MAX_SAFE_ERROR_CODE_LENGTH
    || !isAsciiLetter(value.slice(0, 1))
  ) {
    return false;
  }
  for (const character of value) {
    if (!isSafeErrorCodeCharacter(character)) {
      return false;
    }
  }
  return true;
}

function codeField(value: unknown): string | undefined {
  return typeof value === 'object' && value !== null && 'code' in value && typeof value.code === 'string'
    ? value.code
    : undefined;
}

function stringErrorCode(value: unknown): string | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  if ('error' in value) {
    return typeof value.error === 'string' ? value.error : codeField(value.error) ?? codeField(value);
  }
  return codeField(value);
}

function safeErrorCode(value: unknown): string | undefined {
  const code = stringErrorCode(value);
  return code !== undefined && isSafeErrorCode(code) ? code : undefined;
}

function formatApiError(response: Response, payload: unknown): string {
  const status = response.statusText.length > 0
    ? `${String(response.status)} ${response.statusText}`
    : String(response.status);
  const code = safeErrorCode(payload);
  return code === undefined ? `Xquik API returned ${status}.` : `Xquik API returned ${status} (${code}).`;
}

function assertNoRedirect(response: Response): void {
  if (response.status >= REDIRECT_STATUS_FIRST && response.status <= REDIRECT_STATUS_LAST) {
    throw new Error('Xquik API answered with a redirect. TweetClaw follows none, so the credential stays on this host.');
  }
}

function isEventStream(response: Response): boolean {
  return response.headers.get(CONTENT_TYPE_HEADER)?.split(';')[0]?.trim().toLowerCase() === EVENT_STREAM_CONTENT;
}

async function readResponse(response: Response, options?: Readonly<RequestOptions>): Promise<unknown> {
  if (response.ok && isEventStream(response)) {
    return readEventStream(response.body, {
      ...(options?.lastEventId === undefined ? {} : { lastEventId: options.lastEventId }),
      waitMs: EVENT_STREAM_WAIT_MS,
    });
  }
  const json: unknown = await readResponseJson(response);
  if (!response.ok) {
    throw new Error(formatApiError(response, json));
  }
  return json;
}

function shouldRetryResponse(response: Response): boolean {
  const header = response.headers.get(SHOULD_RETRY_HEADER)?.toLowerCase();
  return header === 'true' || (header !== 'false' && RETRYABLE_STATUSES.has(response.status));
}

function parseRetryAfterMs(response: Response | undefined): number | undefined {
  const header = response?.headers.get(RETRY_AFTER_HEADER);
  if (header === null || header === undefined) {
    return undefined;
  }
  const seconds = Number(header);
  return Number.isFinite(seconds) && seconds >= ZERO_MS
    ? Math.min(seconds * MS_PER_SECOND, MAX_RETRY_DELAY_MS)
    : undefined;
}

function retryDelayMs(response: Response | undefined, attempt: number): number {
  return parseRetryAfterMs(response) ?? INITIAL_RETRY_DELAY_MS * (RETRY_BACKOFF_BASE ** attempt);
}

function abortError(signal: Readonly<AbortSignal>): Error {
  return signal.reason instanceof Error ? signal.reason : new Error('Request aborted.');
}

function signalForAttempt(callerSignal?: Readonly<AbortSignal>): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(FETCH_TIMEOUT_MS);
  return callerSignal === undefined ? timeoutSignal : AbortSignal.any([timeoutSignal, callerSignal]);
}

async function waitForRetry(delayMs: number, signal?: Readonly<AbortSignal>): Promise<void> {
  if (signal === undefined) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, delayMs);
    });
    return;
  }
  const activeSignal = signal;
  if (activeSignal.aborted) {
    throw abortError(activeSignal);
  }
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      activeSignal.removeEventListener('abort', onAbort);
      resolve();
    }, delayMs);
    function onAbort(): void {
      clearTimeout(timer);
      reject(abortError(activeSignal));
    }
    activeSignal.addEventListener('abort', onAbort, { once: true });
  });
}

interface RetryRequestInit {
  readonly body?: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly method: string;
  readonly redirect: 'manual';
}

type FetchOutcome = { readonly error: unknown } | { readonly response: Response };

async function attemptFetch(
  activeFetch: FetchFunction,
  url: string,
  init: Readonly<RetryRequestInit>,
  signal?: Readonly<AbortSignal>,
): Promise<FetchOutcome> {
  try {
    const response = await activeFetch(url, {
      ...init,
      signal: signalForAttempt(signal),
    });
    return { response };
  } catch (error: unknown) {
    return { error };
  }
}

function throwIfAborted(signal?: Readonly<AbortSignal>): void {
  if (signal?.aborted === true) {
    throw abortError(signal);
  }
}

function shouldRetryAttempt(attempt: number, signal?: Readonly<AbortSignal>): boolean {
  return attempt < MAX_RETRIES && signal?.aborted !== true;
}

function canRetryResponse(attempt: number, response: Response): boolean {
  return attempt < MAX_RETRIES && shouldRetryResponse(response);
}

async function sendWithRetry(
  activeFetch: FetchFunction,
  url: string,
  init: Readonly<RetryRequestInit>,
  signal?: Readonly<AbortSignal>,
): Promise<Response> {
  for (let attempt = INITIAL_ATTEMPT; ; attempt += ATTEMPT_STEP) {
    throwIfAborted(signal);
    const outcome = await attemptFetch(activeFetch, url, init, signal);
    if ('error' in outcome) {
      if (!shouldRetryAttempt(attempt, signal)) {
        throw outcome.error;
      }
      await waitForRetry(retryDelayMs(undefined, attempt), signal);
      continue;
    }
    if (!canRetryResponse(attempt, outcome.response)) {
      return outcome.response;
    }
    await outcome.response.arrayBuffer();
    await waitForRetry(retryDelayMs(outcome.response, attempt), signal);
  }
}

function createProxiedRequest(
  baseUrl: string,
  credential: string,
  fetchFunction?: FetchFunction,
  payFor?: PayingFetch,
): RequestFunction {
  return async (path: string, options: Readonly<RequestOptions> = {}): Promise<unknown> => {
    const method = (options.method ?? 'GET').toUpperCase();
    const verdict = judgeRequest(method, path);
    if ('refusal' in verdict) {
      throw new Error(verdict.refusal);
    }
    const { activeFetch, isPayingFetch } = fetchFor(verdict.endpoint, fetchFunction, payFor);
    const hasBody = options.body !== undefined;
    const idempotencyKey = method === 'GET'
      ? options.idempotencyKey
      : options.idempotencyKey ?? randomUUID();
    const fetchUrl = buildFetchUrl(baseUrl, canonicalPath(path), options.query);
    const init: RetryRequestInit = {
      ...(hasBody ? { body: JSON.stringify(options.body) } : {}),
      headers: {
        ...buildFetchHeaders(credential, hasBody, idempotencyKey, options.lastEventId),
        ...pageBudgetHeader(verdict.endpoint, options.pageBudgetMs),
      },
      method,
      redirect: 'manual',
    };
    const response = isPayingFetch
      ? await activeFetch(fetchUrl, { ...init, signal: signalForAttempt(options.signal) })
      : await sendWithRetry(activeFetch, fetchUrl, init, options.signal);
    assertNoRedirect(response);
    return readResponse(response, options);
  };
}

export {
  buildAuthHeader,
  buildFetchHeaders,
  buildFetchUrl,
  createProxiedRequest,
  EVENT_STREAM_WAIT_MS,
  isProhibitedRequest,
  isStaticallyRefused,
  LAST_EVENT_ID_HEADER,
};

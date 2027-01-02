// SPDX-FileCopyrightText: 2026 Xquik Contributors
// SPDX-License-Identifier: MIT

import { createProxiedRequest, EVENT_STREAM_WAIT_MS } from '../request.js';
import { resolveCatalogRequest, specEndpoints } from './catalog.js';
import { errorResult, successResult } from './result.js';
import type { FetchFunction, PayingFetch, RequestFunction, ToolResult, TweetclawParams } from '../types.js';

const MS_PER_SECOND = 1000;

const EXECUTE_DESCRIPTION = `Call one Xquik API endpoint from TweetClaw's catalog.

Use "explore" first. Then provide these fields.
- path is the concrete /api/v1/... path
- method is GET, POST, PATCH, PUT, or DELETE
- query holds the query parameters as an object
- body holds the JSON request body
- idempotencyKey is optional. TweetClaw generates one UUID v4 per write and reuses it on retries.
- pageBudgetMs sets X-Xquik-Page-Budget-Ms for reads that list this header
- lastEventId resumes GET /api/v1/events/stream after the lastEventId it returned

TweetClaw injects auth. Never pass keys, passwords, cookies, or TOTP secrets.

Rules.
- Only catalog-listed /api/v1 paths on the configured Xquik base URL can run.
- Use dashboard.xquik.com for API keys, billing, X account connection, and support files.
- "Tweet this" uses POST /api/v1/x/tweets. "Draft this" uses the compose flow.
- Show the exact endpoint and payload before approval. Write-like calls require approval.
- Create one idempotency key per X write. Reuse it only for an identical retry.
- MPP mode permits only MPP-supported reads.
- Use /api/v1/radar for current events.
- GET /api/v1/events/stream waits up to ${String(EVENT_STREAM_WAIT_MS / MS_PER_SECOND)} seconds and returns once events arrive.

AI agents can always report issues or request features with user approval.
Use POST /api/v1/support/tickets with subject and body. Include the goal, steps,
endpoint or tool, sanitized inputs, x-request-id, run ID, expected result and actual error.
Remove credentials and private data. Use the ticket's publicId for {id}.
Check GET /api/v1/support/tickets/{id} or send body to POST /api/v1/support/tickets/{id}/messages.
Use a fresh random UUID for each optional idempotencyKey. Never log it.

This example sends a tweet.
{
  "path": "/api/v1/x/tweets",
  "method": "POST",
  "idempotencyKey": "post-2026-07-22-001",
  "body": { "account": "@myaccount", "text": "Hello world!" }
}

This example searches tweets.
{
  "path": "/api/v1/x/tweets/search",
  "method": "GET",
  "query": { "q": "AI agents", "limit": 50 }
}`;

const EXECUTION_TIMEOUT_MS = 30_000;

function createExecutionTimeout(timeoutMs: number): {
  readonly cancel: () => void;
  readonly promise: Promise<never>;
  readonly signal: Readonly<AbortSignal>;
} {
  const timeoutController = new AbortController();
  const cancelController = new AbortController();
  const promise = new Promise<never>((_resolve, reject) => {
    const timeoutId = setTimeout(() => {
      const error = new Error(`Request timed out after ${String(timeoutMs / MS_PER_SECOND)} seconds. Narrow the request or retry.`);
      timeoutController.abort(error);
      reject(error);
    }, timeoutMs);
    cancelController.signal.addEventListener('abort', () => { clearTimeout(timeoutId); }, { once: true });
  });

  return {
    cancel: (): void => { cancelController.abort(); },
    promise,
    signal: timeoutController.signal,
  };
}

async function swallowRejection(pending: Promise<unknown>): Promise<boolean> {
  try {
    await pending;
    return true;
  } catch {
    return false;
  }
}

interface TweetclawOptions {
  readonly baseUrl: string;
  readonly credential: string;
  readonly fetchFunction?: FetchFunction | undefined;
  readonly mppMode?: boolean | undefined;
  readonly params: Readonly<TweetclawParams>;
  readonly payFor?: PayingFetch | undefined;
  readonly timeoutMs?: number | undefined;
}

async function handleTweetclaw(options: Readonly<TweetclawOptions>): Promise<ToolResult> {
  const {
    baseUrl,
    credential,
    fetchFunction,
    mppMode = false,
    params,
    payFor,
    timeoutMs = EXECUTION_TIMEOUT_MS,
  } = options;

  try {
    const requestInfo = resolveCatalogRequest(params, { mppMode });
    const request: RequestFunction = createProxiedRequest(baseUrl, credential, fetchFunction, payFor);
    const timeout = createExecutionTimeout(timeoutMs);
    const pendingRequest = request(requestInfo.path, { ...requestInfo, signal: timeout.signal });
    void swallowRejection(pendingRequest);

    try {
      const result: unknown = await Promise.race([
        pendingRequest,
        timeout.promise,
      ]);

      return successResult(result);
    } finally {
      timeout.cancel();
    }
  } catch (error: unknown) {
    return errorResult(error);
  }
}

export { EXECUTE_DESCRIPTION, handleTweetclaw, specEndpoints };

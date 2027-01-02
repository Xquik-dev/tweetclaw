// SPDX-FileCopyrightText: 2026 Xquik Contributors
// SPDX-License-Identifier: MIT

import { describe, expect, it, vi } from 'vitest';
import { buildAuthHeader, buildFetchHeaders, buildFetchUrl, createProxiedRequest, isProhibitedRequest } from '../src/request.js';

describe('buildAuthHeader', () => {
  it('uses X-API-Key for xq_ prefix credentials', () => {
    expect.assertions(1);
    expect(buildAuthHeader('xq_test123')).toStrictEqual({ 'x-api-key': 'xq_test123' });
  });

  it('uses Bearer for non-xq_ credentials', () => {
    expect.assertions(1);
    expect(buildAuthHeader('sk_test123')).toStrictEqual({ authorization: 'Bearer sk_test123' });
  });
});

describe('buildFetchHeaders', () => {
  it('adds content-type for requests with body', () => {
    expect.assertions(1);
    const headers = buildFetchHeaders('xq_key', true);
    expect(headers).toStrictEqual({
      'content-type': 'application/json',
      'x-api-key': 'xq_key',
    });
  });

  it('omits content-type for requests without body', () => {
    expect.assertions(1);
    const headers = buildFetchHeaders('xq_key', false);
    expect(headers).toStrictEqual({ 'x-api-key': 'xq_key' });
  });

  it('omits auth headers for empty credential (MPP mode)', () => {
    expect.assertions(1);
    const headers = buildFetchHeaders('', false);
    expect(headers).toStrictEqual({});
  });

  it('includes content-type but no auth for empty credential with body', () => {
    expect.assertions(1);
    const headers = buildFetchHeaders('', true);
    expect(headers).toStrictEqual({ 'content-type': 'application/json' });
  });

  it('adds the write idempotency key', () => {
    expect.assertions(1);
    expect(buildFetchHeaders('xq_key', true, 'post-001')).toStrictEqual({
      'Idempotency-Key': 'post-001',
      'content-type': 'application/json',
      'x-api-key': 'xq_key',
    });
  });
});

describe('buildFetchUrl', () => {
  it('builds URL with base and path', () => {
    expect.assertions(1);
    expect(buildFetchUrl('https://xquik.com', '/api/v1/account'))
      .toBe('https://xquik.com/api/v1/account');
  });

  it('appends query parameters', () => {
    expect.assertions(1);
    const url = buildFetchUrl('https://xquik.com', '/api/v1/events', { after: 'abc', limit: '10' });
    expect(url).toBe('https://xquik.com/api/v1/events?after=abc&limit=10');
  });

  it('rejects plain HTTP base URLs', () => {
    expect.assertions(1);
    expect(() => { buildFetchUrl('http://xquik.com', '/api/v1/account'); }).toThrow('Base URL is not HTTPS');
  });

  it('rejects malformed base URLs', () => {
    expect.assertions(1);
    expect(() => { buildFetchUrl('not a url', '/api/v1/account'); }).toThrow('Base URL is invalid');
  });

  it('rejects credentialed base URLs', () => {
    expect.assertions(1);
    expect(() => { buildFetchUrl('https://user:pass@xquik.com', '/api/v1/account'); }).toThrow(
      'Base URL contains credentials',
    );
  });
});

describe('createProxiedRequest', () => {
  it('sends GET request with auth header', async () => {
    expect.assertions(3);
    const mockFetch: typeof fetch = async (input, init) => {
      expect(String(input)).toContain('/api/v1/account');
      expect(init?.headers).toStrictEqual({ 'x-api-key': 'xq_test' });
      return new Response(JSON.stringify({ email: 'test@example.com' }));
    };
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    const result = await request('/api/v1/account');
    expect(result).toStrictEqual({ email: 'test@example.com' });
  });

  it('sends POST with body, content-type, and auto-generated UUID v4 Idempotency-Key', async () => {
    expect.assertions(4);
    const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
    const mockFetch: typeof fetch = async (_input, init) => {
      const headers = init?.headers as Readonly<Record<string, string>> | undefined;
      expect(init?.method).toBe('POST');
      expect(init?.body).toBe(JSON.stringify({ text: 'hello' }));
      expect(headers?.['Idempotency-Key']).toMatch(uuidV4);
      expect({
        'content-type': headers?.['content-type'],
        'x-api-key': headers?.['x-api-key'],
      }).toStrictEqual({
        'content-type': 'application/json',
        'x-api-key': 'xq_test',
      });
      return new Response(JSON.stringify({ success: true }));
    };
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    await request('/api/v1/x/tweets', { body: { text: 'hello' }, method: 'POST' });
  });

  it('reuses one Idempotency-Key across network and 503 retries so one tweet is created', async () => {
    expect.assertions(5);
    const seenKeys: string[] = [];
    const created = new Map<string, { readonly id: string }>();
    let attempt = 0;
    const mockFetch: typeof fetch = async (_input, init) => {
      attempt += 1;
      const headers = init?.headers as Readonly<Record<string, string>>;
      const key = headers['Idempotency-Key'] ?? '';
      seenKeys.push(key);
      if (attempt === 1) {
        throw new TypeError('connection reset');
      }
      if (attempt === 2) {
        created.set(key, { id: `tw_${String(created.size + 1)}` });
        return new Response(JSON.stringify({ error: 'service_unavailable' }), {
          headers: { 'retry-after': '0' },
          status: 503,
        });
      }
      const existing = created.get(key) ?? { id: `tw_${String(created.size + 1)}` };
      created.set(key, existing);
      return new Response(JSON.stringify(existing), { status: 200 });
    };
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    const result = await request('/api/v1/x/tweets', { body: { text: 'hello' }, method: 'POST' });
    expect(result).toStrictEqual({ id: 'tw_1' });
    expect(seenKeys).toHaveLength(3);
    expect(new Set(seenKeys).size).toBe(1);
    expect(created.size).toBe(1);
    expect(seenKeys[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u);
  });

  it('honors x-should-retry true and stops on x-should-retry false', async () => {
    expect.assertions(4);
    const retryKeys: string[] = [];
    const retryFetch: typeof fetch = async (_input, init) => {
      const headers = init?.headers as Readonly<Record<string, string>>;
      retryKeys.push(headers['Idempotency-Key'] ?? '');
      if (retryKeys.length === 1) {
        return new Response(JSON.stringify({ error: 'idempotency_in_progress' }), {
          headers: { 'retry-after': 'invalid', 'x-should-retry': 'true' },
          status: 409,
        });
      }
      return new Response(JSON.stringify({ id: 'tw_1' }), { status: 200 });
    };
    const retrying = createProxiedRequest('https://xquik.com', 'xq_test', retryFetch);
    await expect(retrying('/api/v1/x/tweets', { body: { text: 'hi' }, method: 'POST' }))
      .resolves.toStrictEqual({ id: 'tw_1' });
    expect(retryKeys).toStrictEqual([retryKeys[0], retryKeys[0]]);

    let conflictAttempts = 0;
    const stopFetch: typeof fetch = async () => {
      conflictAttempts += 1;
      return new Response(JSON.stringify({ error: 'idempotency_conflict' }), {
        headers: { 'x-should-retry': 'false' },
        status: 409,
      });
    };
    const stopping = createProxiedRequest('https://xquik.com', 'xq_test', stopFetch);
    await expect(stopping('/api/v1/x/tweets', { body: { text: 'hi' }, idempotencyKey: 'k1', method: 'POST' }))
      .rejects.toThrow('Xquik API returned 409 (idempotency_conflict).');
    expect(conflictAttempts).toBe(1);
  });

  it('rethrows a persistent network failure after exhausting retries', async () => {
    expect.assertions(2);
    let attempts = 0;
    const failingFetch: typeof fetch = async () => {
      attempts += 1;
      throw new TypeError('socket hang up');
    };
    const request = createProxiedRequest('https://xquik.com', 'xq_test', failingFetch);
    await expect(request('/api/v1/draws', { body: {}, method: 'POST' })).rejects.toThrow('socket hang up');
    expect(attempts).toBe(3);
  });

  it('ignores negative retry-after headers and falls back to backoff', async () => {
    expect.assertions(2);
    let attempts = 0;
    const mockFetch: typeof fetch = async () => {
      attempts += 1;
      if (attempts === 1) {
        return new Response(JSON.stringify({ error: 'busy' }), {
          headers: { 'retry-after': '-5' },
          status: 503,
        });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    };
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    await expect(request('/api/v1/support/tickets', { body: {}, method: 'POST' })).resolves.toStrictEqual({ ok: true });
    expect(attempts).toBe(2);
  });

  it('does not retry MPP-paying fetches on transient 503 responses', async () => {
    expect.assertions(2);
    let payingCalls = 0;
    const payFor = () => async () => {
      payingCalls += 1;
      return new Response(JSON.stringify({ error: 'service_unavailable' }), {
        headers: { 'retry-after': '0' },
        status: 503,
      });
    };
    const request = createProxiedRequest('https://xquik.com', '', undefined, payFor);
    await expect(request('/api/v1/trends')).rejects.toThrow('Xquik API returned 503 (service_unavailable).');
    expect(payingCalls).toBe(1);
  });

  it('stops retrying when caller signal aborts before, during, or between attempts', async () => {
    expect.assertions(9);

    const preAborted = new AbortController();
    preAborted.abort('cancelled');
    let preCalls = 0;
    const preFetch: typeof fetch = async () => {
      preCalls += 1;
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    };
    const preRequest = createProxiedRequest('https://xquik.com', 'xq_test', preFetch);
    await expect(preRequest('/api/v1/draws', { body: {}, method: 'POST', signal: preAborted.signal }))
      .rejects.toThrow('Request aborted.');
    expect(preCalls).toBe(0);

    const inFlightController = new AbortController();
    let inFlightCalls = 0;
    const inFlightFetch: typeof fetch = async () => {
      inFlightCalls += 1;
      inFlightController.abort(new Error('caller cancelled'));
      throw new Error('caller cancelled');
    };
    const inFlightRequest = createProxiedRequest('https://xquik.com', 'xq_test', inFlightFetch);
    await expect(inFlightRequest('/api/v1/draws', { body: {}, method: 'POST', signal: inFlightController.signal }))
      .rejects.toThrow('caller cancelled');
    expect(inFlightCalls).toBe(1);

    const postResponseController = new AbortController();
    let postResponseCalls = 0;
    const postResponseFetch: typeof fetch = async () => {
      postResponseCalls += 1;
      postResponseController.abort(new Error('aborted during response'));
      return new Response(JSON.stringify({ error: 'busy' }), {
        headers: { 'retry-after': '1' },
        status: 503,
      });
    };
    const postResponseRequest = createProxiedRequest('https://xquik.com', 'xq_test', postResponseFetch);
    await expect(postResponseRequest('/api/v1/draws', { body: {}, method: 'POST', signal: postResponseController.signal }))
      .rejects.toThrow('aborted during response');
    expect(postResponseCalls).toBe(1);

    const midWaitController = new AbortController();
    let midWaitCalls = 0;
    const midWaitFetch: typeof fetch = async () => {
      midWaitCalls += 1;
      setTimeout(() => { midWaitController.abort(new Error('aborted while waiting')); }, 15);
      return new Response(JSON.stringify({ error: 'busy' }), {
        headers: { 'retry-after': '5' },
        status: 503,
      });
    };
    const midWaitRequest = createProxiedRequest('https://xquik.com', 'xq_test', midWaitFetch);
    await expect(midWaitRequest('/api/v1/draws', { body: {}, method: 'POST', signal: midWaitController.signal }))
      .rejects.toThrow('aborted while waiting');
    expect(midWaitCalls).toBe(1);

    const liveController = new AbortController();
    let liveCalls = 0;
    const liveFetch: typeof fetch = async () => {
      liveCalls += 1;
      if (liveCalls === 1) {
        return new Response(JSON.stringify({ error: 'busy' }), {
          headers: { 'retry-after': '0' },
          status: 503,
        });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    };
    const liveRequest = createProxiedRequest('https://xquik.com', 'xq_test', liveFetch);
    await expect(liveRequest('/api/v1/draws', { body: {}, method: 'POST', signal: liveController.signal }))
      .resolves.toStrictEqual({ ok: true });
  });

  it('includes query parameters', async () => {
    expect.assertions(1);
    const mockFetch: typeof fetch = async (input) => {
      expect(String(input)).toContain('q=test');
      return new Response(JSON.stringify({ tweets: [] }));
    };
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    await request('/api/v1/x/tweets/search', { query: { q: 'test' } });
  });

  it('uses the current global fetch when no fetch function is injected', async () => {
    expect.assertions(2);
    const mockFetch = vi.fn(async () => new Response(JSON.stringify({ ok: true })));
    vi.stubGlobal('fetch', mockFetch);
    try {
      const request = createProxiedRequest('https://xquik.com', 'xq_test');
      await expect(request('/api/v1/radar')).resolves.toStrictEqual({ ok: true });
      expect(mockFetch).toHaveBeenCalledOnce();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('throws on non-/api/v1/ paths', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(request('/invalid/path')).rejects.toThrow('Path is outside /api/v1/');
  });

  it('throws on non-2xx responses with status and body', async () => {
    expect.assertions(1);
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ error: 'not found' }), { status: 404, statusText: 'Not Found' });
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    await expect(request('/api/v1/account')).rejects.toThrow('Xquik API returned 404 Not Found.');
  });

  it('does not echo private response fields in API error messages', async () => {
    expect.assertions(3);
    const mockFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          account: 'acct_123',
          email: 'user@example.com',
          error: 'account_error',
          message: 'Account user@example.com needs attention',
        }),
        { status: 403, statusText: 'Forbidden' },
      );
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    await expect(request('/api/v1/account')).rejects.toThrow('Xquik API returned 403 Forbidden (account_error).');
    await expect(request('/api/v1/account')).rejects.not.toThrow('user@example.com');
    await expect(request('/api/v1/account')).rejects.not.toThrow('acct_123');
  });

  it('uses safe API error codes without a status text', async () => {
    expect.assertions(1);
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ code: 'rate_limit' }), { status: 429 });
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    await expect(request('/api/v1/account')).rejects.toThrow('Xquik API returned 429 (rate_limit).');
  });

  it('falls back to a safe code field when error is not text', async () => {
    expect.assertions(1);
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ code: 'payment_required', error: 402 }), { status: 402 });
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    await expect(request('/api/v1/account')).rejects.toThrow('Xquik API returned 402 (payment_required).');
  });

  it.each([
    [{ code: 'invalid_input', message: 'private', next_step: 'private' }, ' (invalid_input)'],
    [{ code: 'private detail' }, ''],
    [{ code: 400 }, ''],
    [null, ''],
  ] as const)('reports only a safe structured code for %j', async (payload, suffix) => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test', async () =>
      new Response(JSON.stringify({ error: payload }), { status: 400 }),
    );
    await expect(request('/api/v1/account')).rejects.toThrow(new Error(`Xquik API returned 400${suffix}.`));
  });

  it('omits API error codes when the error body has no string code', async () => {
    expect.assertions(1);
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ message: 'private failure' }), { status: 400, statusText: 'Bad Request' });
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    await expect(request('/api/v1/account')).rejects.toThrow('Xquik API returned 400 Bad Request.');
  });

  it('omits unsafe API error codes', async () => {
    expect.assertions(4);
    const requestWithError = (error: string): ReturnType<typeof createProxiedRequest> =>
      createProxiedRequest('https://xquik.com', 'xq_test', async () =>
        new Response(JSON.stringify({ error }), { status: 400, statusText: 'Bad Request' }),
      );

    await expect(requestWithError('')('/api/v1/account')).rejects.toThrow(
      'Xquik API returned 400 Bad Request.',
    );
    await expect(requestWithError('1bad')('/api/v1/account')).rejects.toThrow(
      'Xquik API returned 400 Bad Request.',
    );
    await expect(requestWithError('bad code')('/api/v1/account')).rejects.toThrow(
      'Xquik API returned 400 Bad Request.',
    );
    await expect(requestWithError('a'.repeat(81))('/api/v1/account')).rejects.toThrow(
      'Xquik API returned 400 Bad Request.',
    );
  });

  it('handles non-json API error bodies without echoing them', async () => {
    expect.assertions(2);
    const mockFetch: typeof fetch = async () =>
      new Response('private body', { status: 502, statusText: 'Bad Gateway' });
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    await expect(request('/api/v1/account')).rejects.toThrow('Xquik API returned 502 Bad Gateway.');
    await expect(request('/api/v1/account')).rejects.not.toThrow('private body');
  });

  it('uses Bearer auth for non-xq_ keys', async () => {
    expect.assertions(1);
    const mockFetch: typeof fetch = async (_input, init) => {
      expect(init?.headers).toStrictEqual({ authorization: 'Bearer sk_key' });
      return new Response(JSON.stringify({}));
    };
    const request = createProxiedRequest('https://xquik.com', 'sk_key', mockFetch);
    await request('/api/v1/account');
  });

  it('blocks POST /api/v1/x/accounts (connect account)', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(
      request('/api/v1/x/accounts', { method: 'POST', body: { username: 'test', email: 'a@b.com', password: 'pass' } }),
    ).rejects.toThrow('Endpoint is blocked for agents');
  });

  it('blocks POST /api/v1/x/accounts/:id/reauth', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(
      request('/api/v1/x/accounts/123/reauth', { method: 'POST', body: { password: 'pass' } }),
    ).rejects.toThrow('Endpoint is blocked for agents');
  });

  it('blocks GET /api/v1/x/account-connection-attempts/:id', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(
      request('/api/v1/x/account-connection-attempts/xatt_123'),
    ).rejects.toThrow('Endpoint is blocked for agents');
  });

  it('allows GET /api/v1/x/accounts (list accounts)', async () => {
    expect.assertions(1);
    const mockFetch: typeof fetch = async () => new Response(JSON.stringify({ accounts: [] }));
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    const result = await request('/api/v1/x/accounts');
    expect(result).toStrictEqual({ accounts: [] });
  });

  it('blocks POST /api/v1/x/accounts/bulk-retry', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(request('/api/v1/x/accounts/bulk-retry', { method: 'POST' })).rejects.toThrow(
      'Endpoint is blocked for agents',
    );
  });

  it('blocks DELETE /api/v1/x/accounts/:id (disconnect)', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(request('/api/v1/x/accounts/123', { method: 'DELETE' })).rejects.toThrow('Endpoint is blocked for agents');
  });

  it('blocks API key creation', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(request('/api/v1/api-keys', { method: 'POST', body: { name: 'agent' } })).rejects.toThrow(
      'Endpoint is blocked for agents',
    );
  });

  it('blocks API key reads with trailing slash', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(request('/api/v1/api-keys/')).rejects.toThrow('Endpoint is blocked for agents');
  });

  it('blocks checkout creation', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(request('/api/v1/subscribe', { method: 'POST' })).rejects.toThrow('Endpoint is blocked for agents');
  });

  it('blocks checkout creation with trailing slash', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(request('/api/v1/subscribe/', { method: 'POST' })).rejects.toThrow('Endpoint is blocked for agents');
  });

  it('blocks credit top-up status reads', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(
      request('/api/v1/credits/topup/status', { query: { session_id: 'cs_test' } }),
    ).rejects.toThrow('Endpoint is blocked for agents');
  });

  it('blocks credit top-up status reads with trailing slash', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(
      request('/api/v1/credits/topup/status/', { query: { session_id: 'cs_test' } }),
    ).rejects.toThrow('Endpoint is blocked for agents');
  });

  it('reads an event stream with no resume header when no last event ID is given', async () => {
    expect.assertions(2);
    const sent: unknown[] = [];
    const mockFetch: typeof fetch = async (_input, init) => {
      sent.push(init?.headers);
      return new Response('event: tweet.new\ndata: {}\n\n', {
        headers: { 'content-type': 'text/event-stream; charset=utf-8' },
      });
    };
    const request = createProxiedRequest('https://xquik.com', 'xq_test', mockFetch);
    await expect(request('/api/v1/events/stream')).resolves.toStrictEqual({ events: [{ data: {}, event: 'tweet.new' }] });
    expect(sent[0]).not.toHaveProperty('Last-Event-ID');
  });

  it('blocks support file downloads', async () => {
    expect.assertions(1);
    const request = createProxiedRequest('https://xquik.com', 'xq_test');
    await expect(request('/api/v1/support/attachments/file_1')).rejects.toThrow('Endpoint is blocked for agents');
  });
});

describe('isProhibitedRequest', () => {
  it('blocks POST /api/v1/x/accounts', () => {
    expect.assertions(1);
    expect(isProhibitedRequest('POST', '/api/v1/x/accounts')).toBe(true);
  });

  it('blocks POST /api/v1/x/accounts/ (trailing slash)', () => {
    expect.assertions(1);
    expect(isProhibitedRequest('POST', '/api/v1/x/accounts/')).toBe(true);
  });

  it('blocks GET /api/v1/x/account-connection-attempts/:id', () => {
    expect.assertions(1);
    expect(
      isProhibitedRequest(
        'GET',
        '/api/v1/x/account-connection-attempts/xatt_123',
      ),
    ).toBe(true);
  });

  it('blocks dashboard-only exact paths with repeated trailing slashes', () => {
    expect.assertions(1);
    expect(isProhibitedRequest('POST', '/api/v1/credits/quick-topup//')).toBe(true);
  });

  it('blocks POST /api/v1/x/accounts/456/reauth', () => {
    expect.assertions(1);
    expect(isProhibitedRequest('POST', '/api/v1/x/accounts/456/reauth')).toBe(true);
  });

  it('blocks case-insensitive method', () => {
    expect.assertions(1);
    expect(isProhibitedRequest('post', '/api/v1/x/accounts')).toBe(true);
  });

  it('allows GET /api/v1/x/accounts', () => {
    expect.assertions(1);
    expect(isProhibitedRequest('GET', '/api/v1/x/accounts')).toBe(false);
  });

  it('blocks POST /api/v1/x/accounts/bulk-retry', () => {
    expect.assertions(1);
    expect(isProhibitedRequest('POST', '/api/v1/x/accounts/bulk-retry')).toBe(true);
  });

  it('blocks DELETE /api/v1/x/accounts/123', () => {
    expect.assertions(1);
    expect(isProhibitedRequest('DELETE', '/api/v1/x/accounts/123')).toBe(true);
  });

  it('allows GET /api/v1/x/accounts/123', () => {
    expect.assertions(1);
    expect(isProhibitedRequest('GET', '/api/v1/x/accounts/123')).toBe(false);
  });

  it('allows POST /api/v1/x/tweets', () => {
    expect.assertions(1);
    expect(isProhibitedRequest('POST', '/api/v1/x/tweets')).toBe(false);
  });
});

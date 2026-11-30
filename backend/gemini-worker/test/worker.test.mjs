import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkerHandler } from '../src/index.js';
import { sanitizeAssessmentContext } from '../src/validation.js';

const TEST_ENV = {
  GEMINI_API_KEY: 'test-secret-key-never-logged',
  GEMINI_MODEL: 'gemini-3.5-flash-lite',
};

function makeRequest(body, origin = 'http://localhost:5173', method = 'POST', path = '/api/chat') {
  return new Request(`https://worker.example${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(origin ? { Origin: origin } : {}),
    },
    body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  });
}

test('CORS: allows niladri21.github.io and localhost:5173, blocks unknown origins', async () => {
  const worker = createWorkerHandler();

  const preflight = await worker.fetch(
    makeRequest(null, 'https://niladri21.github.io', 'OPTIONS'),
    TEST_ENV
  );
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), 'https://niladri21.github.io');

  const blocked = await worker.fetch(
    makeRequest({ message: 'Hello' }, 'https://evil.example.com'),
    TEST_ENV
  );
  assert.equal(blocked.status, 403);
  const blockedData = await blocked.json();
  assert.equal(blockedData.code, 'CORS_FORBIDDEN');
});

test('Validation: rejects empty messages, invalid history, and malformed JSON', async () => {
  const worker = createWorkerHandler();

  const badJson = await worker.fetch(makeRequest('{not-json'), TEST_ENV);
  assert.equal(badJson.status, 400);

  const emptyMsg = await worker.fetch(makeRequest({ message: '   ' }), TEST_ENV);
  assert.equal(emptyMsg.status, 400);

  const badHistory = await worker.fetch(
    makeRequest({ message: 'Hi', history: 'not-an-array' }),
    TEST_ENV
  );
  assert.equal(badHistory.status, 400);
});

test('Sanitization: strips raw answers and unexpected fields from assessmentContext', () => {
  const sanitized = sanitizeAssessmentContext({
    score: 72,
    riskLevel: 'Moderate Protection',
    answers: { pwd_reuse: 'same_everywhere' },
    secretUserNote: 'should be stripped',
    categories: {
      password_practices: { id: 'password_practices', name: 'Password Practices', score: 65, status: 'Moderate Protection' },
    },
    risks: [{ title: 'Credential Reuse', category: 'Password Practices', severity: 'High' }],
    recommendations: [{ title: 'Use Manager', category: 'Password Practices', severity: 'High', suggestedAction: 'Use unique passwords.' }],
  });

  assert.equal(sanitized.score, 72);
  assert.equal(sanitized.answers, undefined);
  assert.equal(sanitized.secretUserNote, undefined);
  assert.equal(sanitized.categories.length, 1);
  assert.equal(sanitized.risks.length, 1);
  assert.equal(sanitized.recommendations.length, 1);
});

test('Secret check: returns 503 NOT_CONFIGURED if GEMINI_API_KEY is missing', async () => {
  const worker = createWorkerHandler();
  const res = await worker.fetch(makeRequest({ message: 'How safe am I?' }), {
    GEMINI_MODEL: 'gemini-3.5-flash-lite',
  });
  assert.equal(res.status, 503);
  const data = await res.json();
  assert.equal(data.code, 'NOT_CONFIGURED');
});

test('Mocked Gemini API success returns 200 with model response and sends x-goog-api-key header', async () => {
  let capturedUrl = '';
  let capturedHeaders = {};
  let capturedBody = null;

  const mockFetch = async (url, init) => {
    capturedUrl = url;
    capturedHeaders = init.headers;
    capturedBody = JSON.parse(init.body);
    return new Response(
      JSON.stringify({
        candidates: [
          {
            content: {
              parts: [{ text: 'Your score is 78/100. Focus on enabling app-based 2FA first.' }],
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const worker = createWorkerHandler(mockFetch);
  const res = await worker.fetch(
    makeRequest(
      {
        message: 'Explain my score',
        history: [{ role: 'user', text: 'Hi' }],
        assessmentContext: { score: 78, riskLevel: 'Moderate Protection' },
      },
      'http://localhost:5173'
    ),
    TEST_ENV
  );

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.mode, 'gemini');
  assert.equal(data.model, 'gemini-3.5-flash-lite');
  assert.match(data.text, /78\/100/);
  assert.match(capturedUrl, /gemini-3\.5-flash-lite:generateContent/);
  assert.equal(capturedHeaders['x-goog-api-key'], TEST_ENV.GEMINI_API_KEY);
  assert.equal(capturedBody.contents.length, 2);
});

test('Mocked Gemini API 429 returns QUOTA_EXCEEDED without leaking API key', async () => {
  const mockFetch = async () => new Response('Quota exceeded', { status: 429 });
  const worker = createWorkerHandler(mockFetch);

  const res = await worker.fetch(makeRequest({ message: 'How safe am I?' }), TEST_ENV);
  assert.equal(res.status, 429);
  const data = await res.json();
  assert.equal(data.ok, false);
  assert.equal(data.code, 'QUOTA_EXCEEDED');
  assert.equal(JSON.stringify(data).includes(TEST_ENV.GEMINI_API_KEY), false);
});

test('Mocked Gemini API 500 returns 502 UPSTREAM_ERROR', async () => {
  const mockFetch = async () => new Response('Internal error', { status: 500 });
  const worker = createWorkerHandler(mockFetch);

  const res = await worker.fetch(makeRequest({ message: 'How safe am I?' }), TEST_ENV);
  assert.equal(res.status, 502);
  const data = await res.json();
  assert.equal(data.ok, false);
  assert.equal(data.code, 'UPSTREAM_ERROR');
});

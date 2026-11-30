import { getCorsHeaders, isOriginAllowed } from './cors.js';
import { callGeminiApi } from './geminiClient.js';
import { validateChatPayload } from './validation.js';

function jsonResponse(payload, status, corsHeaders) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders,
    },
  });
}

export function createWorkerHandler(fetchImpl = fetch) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      const origin = request.headers.get('Origin');
      const corsHeaders = getCorsHeaders(origin);

      if (url.pathname !== '/api/chat') {
        return jsonResponse({ ok: false, code: 'NOT_FOUND', error: 'Endpoint not found.' }, 404, corsHeaders);
      }

      if (!isOriginAllowed(origin)) {
        return jsonResponse({ ok: false, code: 'CORS_FORBIDDEN', error: 'Origin not allowed.' }, 403, corsHeaders);
      }

      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders });
      }

      if (request.method !== 'POST') {
        return jsonResponse(
          { ok: false, code: 'METHOD_NOT_ALLOWED', error: 'Use POST /api/chat.' },
          405,
          corsHeaders
        );
      }

      const apiKey = env?.GEMINI_API_KEY;
      if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length === 0) {
        return jsonResponse(
          { ok: false, code: 'NOT_CONFIGURED', error: 'Gemini API key secret is not configured.' },
          503,
          corsHeaders
        );
      }

      let rawBody;
      try {
        rawBody = await request.json();
      } catch {
        return jsonResponse(
          { ok: false, code: 'INVALID_JSON', error: 'Request body must be valid JSON.' },
          400,
          corsHeaders
        );
      }

      const validation = validateChatPayload(rawBody);
      if (!validation.valid) {
        return jsonResponse(
          { ok: false, code: 'VALIDATION_ERROR', error: validation.error },
          400,
          corsHeaders
        );
      }

      const model = env?.GEMINI_MODEL || 'gemini-3.5-flash-lite';

      try {
        const result = await callGeminiApi({
          apiKey: apiKey.trim(),
          model,
          message: validation.message,
          history: validation.history,
          assessmentContext: validation.assessmentContext,
          fetchImpl,
        });

        if (!result.ok) {
          return jsonResponse(
            { ok: false, code: result.code, error: result.error },
            result.status,
            corsHeaders
          );
        }

        return jsonResponse(
          {
            ok: true,
            mode: 'gemini',
            model: result.model,
            text: result.text,
          },
          200,
          corsHeaders
        );
      } catch {
        return jsonResponse(
          { ok: false, code: 'UPSTREAM_ERROR', error: 'Failed to reach Gemini API.' },
          502,
          corsHeaders
        );
      }
    },
  };
}

export default createWorkerHandler();

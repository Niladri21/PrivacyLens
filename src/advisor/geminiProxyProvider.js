const REQUEST_TIMEOUT_MS = 12000;

/**
 * Builds a minimal, sanitized assessment summary for the Worker API.
 * Never transmits raw answers, timestamps, or unrelated LocalStorage data.
 */
export function buildSanitizedAssessmentPayload(assessment) {
  if (!assessment || typeof assessment !== 'object') return null;

  return {
    score: assessment.score,
    riskLevel: assessment.riskLevel,
    categories: Object.values(assessment.categories || {}).map((cat) => ({
      name: cat.name,
      score: cat.score,
      status: cat.status,
    })),
    risks: (assessment.risks || []).slice(0, 6).map((r) => ({
      title: r.title,
      category: r.category,
      severity: r.severity,
    })),
    recommendations: (assessment.recommendations || []).slice(0, 6).map((rec) => ({
      title: rec.title,
      category: rec.category,
      severity: rec.severity,
      suggestedAction: rec.suggestedAction,
    })),
  };
}

/**
 * Calls the Cloudflare Worker `POST /api/chat` proxy.
 */
export async function callGeminiWorker({
  endpoint,
  message,
  history = [],
  assessment = null,
  fetchImpl = fetch,
}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const sanitizedHistory = history
      .filter((m) => m && (m.role === 'user' || m.role === 'advisor' || m.role === 'model') && typeof m.text === 'string')
      .slice(-10)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        text: m.text.slice(0, 1200),
      }));

    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        history: sanitizedHistory,
        assessmentContext: buildSanitizedAssessmentPayload(assessment),
      }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 429 || data?.code === 'QUOTA_EXCEEDED') {
      return {
        ok: false,
        code: 'QUOTA_EXCEEDED',
        error: data?.error || 'Gemini API quota exceeded.',
      };
    }

    if (response.status === 400 || data?.code === 'VALIDATION_ERROR') {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: data?.error || 'Invalid message.',
      };
    }

    if (!response.ok || data?.ok !== true || data?.mode !== 'gemini' || typeof data?.text !== 'string' || data.text.trim().length === 0) {
      return {
        ok: false,
        code: data?.code || 'WORKER_ERROR',
        error: data?.error || `Advisor service returned status ${response.status}.`,
      };
    }

    return {
      ok: true,
      mode: data.mode,
      model: typeof data.model === 'string' && data.model.trim() ? data.model.trim() : 'gemini-3.5-flash-lite',
      text: data.text,
    };
  } catch (err) {
    return {
      ok: false,
      code: err?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
      error: 'Unable to reach the Gemini Worker endpoint.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

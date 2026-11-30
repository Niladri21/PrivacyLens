const MAX_MESSAGE_LENGTH = 600;
const MAX_HISTORY_ITEMS = 12;
const MAX_HISTORY_TEXT_LENGTH = 1200;

/**
 * Strips raw answers, timestamps, or unexpected fields so only
 * high-level, sanitized assessment summary data is sent to Gemini.
 */
export function sanitizeAssessmentContext(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const score =
    typeof raw.score === 'number' && Number.isFinite(raw.score)
      ? Math.max(0, Math.min(100, Math.round(raw.score)))
      : null;

  if (score === null) {
    return null;
  }

  const riskLevel = typeof raw.riskLevel === 'string' ? raw.riskLevel.slice(0, 60) : 'Unknown';

  const categories = [];
  if (raw.categories && typeof raw.categories === 'object') {
    const entries = Array.isArray(raw.categories)
      ? raw.categories
      : Object.values(raw.categories);

    for (const cat of entries.slice(0, 6)) {
      if (cat && typeof cat === 'object' && typeof cat.name === 'string') {
        categories.push({
          name: cat.name.slice(0, 60),
          score:
            typeof cat.score === 'number' && Number.isFinite(cat.score)
              ? Math.max(0, Math.min(100, Math.round(cat.score)))
              : 0,
          status: typeof cat.status === 'string' ? cat.status.slice(0, 40) : '',
        });
      }
    }
  }

  const risks = Array.isArray(raw.risks)
    ? raw.risks.slice(0, 6).map((r) => ({
        title: typeof r?.title === 'string' ? r.title.slice(0, 100) : '',
        category: typeof r?.category === 'string' ? r.category.slice(0, 60) : '',
        severity: typeof r?.severity === 'string' ? r.severity.slice(0, 20) : 'Medium',
      }))
    : [];

  const recommendations = Array.isArray(raw.recommendations)
    ? raw.recommendations.slice(0, 6).map((rec) => ({
        title: typeof rec?.title === 'string' ? rec.title.slice(0, 100) : '',
        category: typeof rec?.category === 'string' ? rec.category.slice(0, 60) : '',
        severity: typeof rec?.severity === 'string' ? rec.severity.slice(0, 20) : 'Medium',
        suggestedAction:
          typeof rec?.suggestedAction === 'string'
            ? rec.suggestedAction.slice(0, 220)
            : typeof rec?.description === 'string'
              ? rec.description.slice(0, 220)
              : '',
      }))
    : [];

  return {
    score,
    riskLevel,
    categories,
    risks,
    recommendations,
  };
}

/**
 * Validates incoming POST /api/chat payload.
 */
export function validateChatPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  if (typeof body.message !== 'string' || body.message.trim().length === 0) {
    return { valid: false, error: 'Message must be a non-empty string.' };
  }

  const message = body.message.trim();
  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      valid: false,
      error: `Message exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters.`,
    };
  }

  const history = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history)) {
      return { valid: false, error: 'History must be an array of turns.' };
    }

    const recent = body.history.slice(-MAX_HISTORY_ITEMS);
    for (const item of recent) {
      if (!item || typeof item !== 'object') {
        return { valid: false, error: 'Each history entry must be an object.' };
      }
      const role = item.role === 'advisor' || item.role === 'model' ? 'model' : item.role === 'user' ? 'user' : null;
      if (!role || typeof item.text !== 'string' || item.text.trim().length === 0) {
        return { valid: false, error: 'Each history entry must include a valid role and text.' };
      }
      history.push({
        role,
        text: item.text.trim().slice(0, MAX_HISTORY_TEXT_LENGTH),
      });
    }
  }

  const assessmentContext = sanitizeAssessmentContext(body.assessmentContext);

  return {
    valid: true,
    message,
    history,
    assessmentContext,
  };
}

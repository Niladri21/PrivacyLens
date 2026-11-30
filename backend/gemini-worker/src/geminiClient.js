const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

function buildSystemInstruction(assessmentContext) {
  const baseRules = [
    'You are PrivacyLens Companion, a calm, friendly, beginner-friendly personal digital privacy advisor.',
    'Scope: Answer only questions about digital privacy, personal cybersecurity habits, and PrivacyLens assessment results. Politely decline unrelated requests.',
    'Safety: NEVER ask the user for passwords, OTPs, PINs, recovery codes, or personal credentials.',
    'Honesty: NEVER claim to scan devices, access external accounts, or detect live data breaches. PrivacyLens is a self-assessment tool.',
    'Style: Be concise, practical, and clear. Use short paragraphs or numbered steps when helpful.',
  ];

  if (!assessmentContext) {
    baseRules.push(
      'Assessment Context: The user has NOT completed a PrivacyLens assessment yet. Do not invent any score or findings; invite them to take the audit for personalized results while still answering general privacy questions.'
    );
  } else {
    baseRules.push(
      `Assessment Context (sanitized): ${JSON.stringify(assessmentContext)}`
    );
    baseRules.push(
      'Ground score, risk, and 7-day plan answers strictly in the Assessment Context above.'
    );
  }

  return baseRules.join('\n\n');
}

export async function callGeminiApi({
  apiKey,
  model,
  message,
  history = [],
  assessmentContext = null,
  fetchImpl = fetch,
}) {
  const safeModel = model || 'gemini-3.5-flash-lite';
  const url = `${GEMINI_API_BASE}/${encodeURIComponent(safeModel)}:generateContent`;

  const contents = [
    ...history.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    })),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  const response = await fetchImpl(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: buildSystemInstruction(assessmentContext) }],
      },
      contents,
      generationConfig: {
        maxOutputTokens: 650,
      },
    }),
  });

  if (response.status === 429) {
    return {
      ok: false,
      status: 429,
      code: 'QUOTA_EXCEEDED',
      error: 'Gemini API quota or rate limit reached. Falling back to local advisor.',
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      status: 502,
      code: 'UPSTREAM_ERROR',
      error: `Gemini API returned status ${response.status}.`,
    };
  }

  const data = await response.json();
  const candidateText = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p?.text || '')
    .join('')
    .trim();

  if (!candidateText) {
    return {
      ok: false,
      status: 502,
      code: 'EMPTY_RESPONSE',
      error: 'Gemini API returned an empty response.',
    };
  }

  return {
    ok: true,
    status: 200,
    model: safeModel,
    text: candidateText,
  };
}

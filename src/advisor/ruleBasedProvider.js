import { CATEGORY_TO_CONCEPT, PRIVACY_CONCEPTS } from './knowledgeBase.js';

const SENSITIVE_REQUEST_PATTERNS = [
  /my password is/i,
  /here is my (password|otp|code|pin)/i,
  /check (my|this) password/i,
  /scan my (device|phone|computer|laptop)/i,
  /check if i was breached/i,
  /have i been pwned/i,
];

const OUT_OF_SCOPE_PATTERNS = [
  /\b(weather|forecast|temperature)\b/i,
  /\b(recipe|cook|pasta|dinner|pizza)\b/i,
  /\b(movie|song|lyrics|football|cricket|basketball|score of the game)\b/i,
  /\b(write a poem|tell a joke|homework|math problem|sort array|python script|leetcode)\b/i,
];

const SCORE_PHRASES = [
  'score',
  'how safe am i',
  'am i protected',
  'is my privacy good',
  'how secure',
  'how did i do',
  'my result',
  'overall status',
  'privacy posture',
  'how am i doing',
];

const RISK_PHRASES = [
  'risk',
  'weak',
  'weakest',
  'problem',
  'vulnerab',
  'expose',
  'danger',
  'gap',
  'concern',
  'worry',
];

const STRONGEST_PHRASES = ['strongest', 'best category', 'doing well', 'strength', 'good at'];

const PLAN_PHRASES = ['7-day', '7 day', 'plan', 'roadmap', 'schedule', 'step by step', 'week'];

const AMBIGUOUS_IMPROVE_PHRASES = [
  'how do i improve my security',
  'how can i be safer',
  'help me improve',
  'what should i fix',
  'how do i improve',
  'make me more secure',
  'where do i start',
];

function deterministicPick(variants, seed) {
  if (!Array.isArray(variants) || variants.length === 0) return '';
  return variants[Math.abs(seed) % variants.length];
}

function hashInput(str, turnCount = 0) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 33 + str.charCodeAt(i)) >>> 0;
  }
  return (h + turnCount) >>> 0;
}

function findBestConcept(lower) {
  let best = null;
  let bestHits = 0;
  for (const concept of PRIVACY_CONCEPTS) {
    const hits = concept.keywords.reduce(
      (count, kw) => (lower.includes(kw) ? count + 1 : count),
      0
    );
    if (hits > bestHits) {
      bestHits = hits;
      best = concept;
    }
  }
  return best;
}

function findCategoryFromText(lower) {
  if (/\b(password|passphrase|credential|reuse|manager)\b/.test(lower)) return 'password_practices';
  if (/\b(2fa|two-factor|two factor|mfa|authenticator|passkey|sms|otp)\b/.test(lower)) return 'two_factor_auth';
  if (/\b(social|profile|post|indexing|followers|friends)\b/.test(lower)) return 'social_media_privacy';
  if (/\b(app|permission|oauth|third-party|third party|tracker|cookie|browser)\b/.test(lower)) return 'app_permissions';
  if (/\b(location|gps|geotag|exif|photo)\b/.test(lower)) return 'location_sharing';
  if (/\b(wifi|wi-fi|hotspot|vpn|public network)\b/.test(lower)) return 'public_wifi_safety';
  return null;
}

function getSortedCategories(assessment) {
  if (!assessment || !assessment.categories) return [];
  return Object.values(assessment.categories).sort((a, b) => a.score - b.score);
}

function buildPlanSteps(assessment) {
  if (!assessment) {
    return [
      'Enable app-based 2FA on your primary email account.',
      'Set up a password manager and replace any reused passwords on banking or email.',
      'Review and revoke unused third-party "Sign in with Google/Apple" apps.',
      'Switch mobile app location permissions to "While Using" or "Never".',
      'Set social media posts to Friends-only and turn off search engine indexing.',
      'Enable strict tracker and third-party cookie blocking in your browser.',
      'Turn off public Wi-Fi Auto-Join and run the PrivacyLens Audit to get your baseline score.',
    ];
  }

  const recs = assessment.recommendations || [];
  const fallbackSteps = [
    'Double-check recovery email and offline backup codes for your core accounts.',
    'Turn on strict tracker and third-party cookie blocking in your browser.',
    'Check camera settings to ensure photo geotagging is turned off.',
    'Disable Auto-Join for open and public Wi-Fi networks.',
    'Review social profile visibility and disable phone/email lookup.',
    'Audit mobile app permissions for microphone, camera, and contacts.',
    'Retake the PrivacyLens Audit to see your updated score.',
  ];

  const steps = [];
  for (let i = 0; i < 7; i += 1) {
    if (recs[i]) {
      steps.push(`${recs[i].title} (${recs[i].severity}) — ${recs[i].suggestedAction}`);
    } else {
      steps.push(fallbackSteps[i]);
    }
  }
  return steps;
}

function buildScoreReply(assessment, seed) {
  if (!assessment) {
    return {
      text: "You haven't completed a PrivacyLens audit yet, so I don't have a real score for you yet. Once you answer the 14 quick questions, I can break down your strengths, weakest areas, and what to tackle first.",
      highlights: ['No assessment saved yet'],
      followUps: ['Create my 7-day privacy plan', 'Why is app-based 2FA safer than SMS?'],
      nextContext: { lastIntent: 'score', lastTopic: null, lastRiskId: null, lastPlanStep: 0 },
    };
  }

  const sorted = getSortedCategories(assessment);
  const weakest = sorted[0];
  const strongest = sorted[sorted.length - 1];
  const opener = deterministicPick(
    [
      `You're currently at ${assessment.score}/100, which puts you in the ${assessment.riskLevel} band.`,
      `Your latest privacy check landed at ${assessment.score}/100 (${assessment.riskLevel}).`,
      `Right now your digital privacy posture sits at ${assessment.score}/100 — ${assessment.riskLevel}.`,
    ],
    seed
  );

  const details = [];
  if (strongest) {
    details.push(`Your strongest area is ${strongest.name} (${strongest.score}%).`);
  }
  if (weakest && weakest.score < 100) {
    details.push(
      `The biggest opportunity to lift your score is ${weakest.name} at ${weakest.score}%.`
    );
  } else {
    details.push('Every category scored 100% — there are no weak spots flagged.');
  }

  return {
    text: `${opener}\n\n${details.join(' ')}`,
    highlights: [
      `Score: ${assessment.score}/100`,
      weakest ? `Weakest: ${weakest.name} (${weakest.score}%)` : 'All clear',
    ],
    followUps: weakest && weakest.score < 100
      ? ['Explain my weakest category', 'Show my strongest category', 'How can I improve my score?']
      : ['Show my strongest category', 'Create my 7-day privacy plan'],
    nextContext: {
      lastIntent: 'score',
      lastTopic: weakest?.id || null,
      lastRiskId: assessment.risks?.[0]?.id || null,
      lastPlanStep: 0,
    },
  };
}

function buildRiskReply(assessment, seed) {
  if (!assessment) {
    return {
      text: "Since you haven't run an audit yet, I can't see your personal risk profile. If you'd like, take the 14-question audit first — or tell me what worries you most (passwords, 2FA, social media, or app permissions).",
      highlights: ['No assessment saved yet'],
      followUps: ['Password security', 'Two-factor authentication', 'Application permissions'],
      nextContext: { lastIntent: 'risk', lastTopic: null, lastRiskId: null, lastPlanStep: 0 },
    };
  }

  const risks = assessment.risks || [];
  if (risks.length === 0) {
    return {
      text: "Good news — your latest assessment didn't flag any privacy weaknesses. Keep doing periodic checkups whenever you install new apps or sign up for new services.",
      highlights: ['0 risks flagged'],
      followUps: ['Show my strongest category', 'Create my 7-day privacy plan'],
      nextContext: { lastIntent: 'risk', lastTopic: null, lastRiskId: null, lastPlanStep: 0 },
    };
  }

  const topRisk = risks[0];
  const sorted = getSortedCategories(assessment);
  const weakestCat = sorted[0];
  const transition = deterministicPick(
    [
      "There's one thing I'd recommend fixing first.",
      "Here's the main gap standing out right now.",
      "Let's look at your highest-priority risk.",
    ],
    seed
  );

  const extraCount = risks.length > 1 ? ` (plus ${risks.length - 1} other finding${risks.length - 1 === 1 ? '' : 's'})` : '';

  return {
    text: `${transition}\n\nYour ${weakestCat?.name || topRisk.category} needs the most attention${extraCount}: [${topRisk.severity}] ${topRisk.title}. ${topRisk.explanation}`,
    highlights: [`${topRisk.severity}: ${topRisk.title}`],
    followUps: ['Why is this risky?', 'How do I fix it?', 'Show me an example'],
    nextContext: {
      lastIntent: 'risk',
      lastTopic: weakestCat?.id || null,
      lastRiskId: topRisk.id,
      lastPlanStep: 0,
    },
  };
}

function buildCategoryReply(categoryId, assessment, seed, depth = 'normal') {
  const conceptId = CATEGORY_TO_CONCEPT[categoryId] || 'passwords';
  const concept = PRIVACY_CONCEPTS.find((c) => c.id === conceptId) || PRIVACY_CONCEPTS[0];
  const catData = assessment?.categories?.[categoryId];
  const catRecs = (assessment?.recommendations || []).filter(
    (r) => r.category === catData?.name
  );

  const opener = deterministicPick(
    [
      "Let's break that down.",
      "Here's something worth knowing.",
      "That's actually a good area to focus on.",
    ],
    seed
  );

  const parts = [];
  if (catData) {
    parts.push(`${opener} In your assessment, ${catData.name} scored ${catData.score}% (${catData.status}).`);
  } else {
    parts.push(`${opener} ${concept.title}:`);
  }

  if (depth === 'why') {
    parts.push(concept.whyRisky);
  } else if (depth === 'example') {
    parts.push(concept.example);
  } else {
    parts.push(concept.summary);
  }

  if (catRecs.length > 0) {
    parts.push(`Recommended fix: ${catRecs[0].suggestedAction}`);
  } else if (depth !== 'example') {
    parts.push(`Practical step: ${concept.tips[0]}`);
  }

  return {
    text: parts.join('\n\n'),
    highlights: [catData ? `${catData.name}: ${catData.score}%` : concept.title],
    followUps:
      depth === 'example'
        ? ['Why is this risky?', 'Create my 7-day privacy plan']
        : ['Why is this risky?', 'Show me an example', 'How do I fix it?'],
    nextContext: {
      lastIntent: 'category',
      lastTopic: categoryId,
      lastRiskId: null,
      lastPlanStep: 0,
    },
  };
}

/**
 * Natural, context-aware rule-based privacy companion.
 * Preserves deterministic behavior and factual accuracy.
 */
export function generateRuleBasedReply(message, assessment = null, options = {}) {
  if (typeof message !== 'string' || message.trim().length === 0) {
    return {
      ok: false,
      error: 'Please enter a privacy question or pick one of the suggestions below.',
      text: '',
      highlights: [],
      followUps: [],
      context: options.context || {},
      mode: 'rule-based',
    };
  }

  const trimmed = message.trim();
  if (trimmed.length > 600) {
    return {
      ok: false,
      error: 'Please keep your question under 600 characters so I can answer clearly.',
      text: '',
      highlights: [],
      followUps: [],
      context: options.context || {},
      mode: 'rule-based',
    };
  }

  const lower = trimmed.toLowerCase();
  const prevCtx = options.context || {};
  const turnCount = Number(prevCtx.turnCount || 0) + 1;
  const seed = hashInput(lower, turnCount);

  // 1. Safety guardrails (never collect credentials or claim live scans)
  if (SENSITIVE_REQUEST_PATTERNS.some((re) => re.test(trimmed))) {
    return {
      ok: true,
      mode: 'rule-based',
      text: 'For your safety, please never share passwords, OTPs, PINs, or recovery codes here. PrivacyLens is a local self-assessment and rule-based advisor — it does not scan your device or check live data breaches.',
      highlights: ['Safety guardrail active'],
      followUps: ['Explain my privacy score', 'Create my 7-day privacy plan'],
      context: { ...prevCtx, turnCount },
    };
  }

  // 2. Scope guardrail for unrelated topics
  if (OUT_OF_SCOPE_PATTERNS.some((re) => re.test(trimmed))) {
    return {
      ok: true,
      mode: 'rule-based',
      text: "I'm focused specifically on helping you understand and improve your digital privacy and everyday cybersecurity. Ask me about your PrivacyLens score, passwords, 2FA, app permissions, location sharing, or a 7-day privacy plan!",
      highlights: ['Digital privacy scope'],
      followUps: ['Explain my privacy score', 'How do I improve my security?'],
      context: { ...prevCtx, turnCount },
    };
  }

  // 3. Follow-up resolution for plan steps ("Explain step 1", "Next step", "Make the plan easier")
  if (
    prevCtx.lastIntent === 'plan' &&
    (/\b(step\s*\d|next step|first step|easier|simpler)\b/i.test(lower))
  ) {
    const steps = buildPlanSteps(assessment);
    if (lower.includes('easier') || lower.includes('simpler')) {
      return {
        ok: true,
        mode: 'rule-based',
        text: `Let's simplify it to just 3 quick wins you can do in 10 minutes each:\n\n1. ${steps[0]}\n2. ${steps[1]}\n3. ${steps[3]}`,
        highlights: ['Simplified 3-step plan'],
        followUps: ['Explain step 1', 'Show the next step'],
        context: { ...prevCtx, lastIntent: 'plan', lastPlanStep: 0, turnCount },
      };
    }

    const stepMatch = lower.match(/step\s*(\d+)/);
    const requestedIdx = stepMatch
      ? Math.max(0, Math.min(6, Number(stepMatch[1]) - 1))
      : Math.min(6, Number(prevCtx.lastPlanStep || 0) + 1);

    return {
      ok: true,
      mode: 'rule-based',
      text: `Here is Day ${requestedIdx + 1} in more detail:\n\n${steps[requestedIdx]}\n\nTake this one change at a time — small consistent improvements add up quickly.`,
      highlights: [`Day ${requestedIdx + 1} of 7`],
      followUps: requestedIdx < 6 ? ['Show the next step', 'Make the plan easier'] : ['Explain my privacy score'],
      context: { ...prevCtx, lastIntent: 'plan', lastPlanStep: requestedIdx, turnCount },
    };
  }

  // 4. Follow-up anaphora resolution ("How do I fix that?", "Why is that risky?", "Show me an example")
  const isAnaphoraFollowUp =
    /\b(that|it|this)\b/.test(lower) &&
    /\b(fix|why|risky|example|more|explain|detail|how)\b/.test(lower);

  if (isAnaphoraFollowUp && prevCtx.lastTopic) {
    const depth = lower.includes('why')
      ? 'why'
      : lower.includes('example')
        ? 'example'
        : 'normal';
    const reply = buildCategoryReply(prevCtx.lastTopic, assessment, seed, depth);
    return {
      ok: true,
      mode: 'rule-based',
      text: reply.text,
      highlights: reply.highlights,
      followUps: reply.followUps,
      context: { ...reply.nextContext, turnCount },
    };
  }

  // 5. Explicit category match (supports context switching between categories)
  const matchedCategory = findCategoryFromText(lower);
  if (matchedCategory) {
    const depth = lower.includes('why')
      ? 'why'
      : lower.includes('example')
        ? 'example'
        : 'normal';
    const reply = buildCategoryReply(matchedCategory, assessment, seed, depth);
    return {
      ok: true,
      mode: 'rule-based',
      text: reply.text,
      highlights: reply.highlights,
      followUps: reply.followUps,
      context: { ...reply.nextContext, turnCount },
    };
  }

  // 6. Weakest category follow-up
  if (lower.includes('weakest category')) {
    if (!assessment) {
      return {
        ok: true,
        mode: 'rule-based',
        text: 'Complete a Privacy Audit first so I can identify your weakest category.',
        highlights: ['No assessment saved'],
        followUps: ['Create my 7-day privacy plan'],
        context: { ...prevCtx, turnCount },
      };
    }
    const weakest = getSortedCategories(assessment)[0];
    const reply = buildCategoryReply(weakest.id, assessment, seed, 'normal');
    return {
      ok: true,
      mode: 'rule-based',
      text: reply.text,
      highlights: reply.highlights,
      followUps: reply.followUps,
      context: { ...reply.nextContext, turnCount },
    };
  }

  // 7. Strongest category intent
  if (STRONGEST_PHRASES.some((p) => lower.includes(p))) {
    if (!assessment) {
      return {
        ok: true,
        mode: 'rule-based',
        text: "I don't have an assessment on file yet to highlight your strongest category. Once you complete the audit, I'll show where you're already well protected.",
        highlights: ['No assessment saved'],
        followUps: ['Password security', 'Two-factor authentication'],
        context: { ...prevCtx, turnCount },
      };
    }
    const sorted = getSortedCategories(assessment);
    const strongest = sorted[sorted.length - 1];
    return {
      ok: true,
      mode: 'rule-based',
      text: `Your strongest category right now is ${strongest.name} at ${strongest.score}% (${strongest.status}). Keep maintaining those habits — they form a solid foundation for the rest of your digital life.`,
      highlights: [`Strongest: ${strongest.name} (${strongest.score}%)`],
      followUps: ['Explain my weakest category', 'Create my 7-day privacy plan'],
      context: { ...prevCtx, lastIntent: 'strongest', lastTopic: strongest.id, turnCount },
    };
  }

  // 8. 7-day plan intent
  if (PLAN_PHRASES.some((p) => lower.includes(p))) {
    const steps = buildPlanSteps(assessment);
    const formatted = steps.map((s, idx) => `Day ${idx + 1}: ${s}`).join('\n');
    const intro = assessment
      ? `Here is a calm, practical 7-day plan tailored to your ${assessment.score}/100 assessment:`
      : "You haven't taken an assessment yet, so here is a foundational 7-day privacy plan to get started:";
    return {
      ok: true,
      mode: 'rule-based',
      text: `${intro}\n\n${formatted}`,
      highlights: [assessment ? 'Tailored 7-day plan' : 'Foundational 7-day plan'],
      followUps: ['Explain step 1', 'Show the next step', 'Make the plan easier'],
      context: { ...prevCtx, lastIntent: 'plan', lastPlanStep: 0, turnCount },
    };
  }

  // 9. Smart clarification for broad/ambiguous questions
  if (AMBIGUOUS_IMPROVE_PHRASES.some((p) => lower.includes(p))) {
    return {
      ok: true,
      mode: 'rule-based',
      text: 'We can approach that from a few directions. Which area are you most concerned about right now?\n\n• Password security\n• Two-factor authentication\n• Social media privacy\n• Application permissions\n• Location sharing',
      highlights: ['Clarification needed'],
      followUps: [
        'Password security',
        'Social media privacy',
        'Application permissions',
        'Location sharing',
      ],
      context: { ...prevCtx, lastIntent: 'clarify', turnCount },
    };
  }

  // 10. Score / safety posture intent (handles natural phrasings)
  if (SCORE_PHRASES.some((p) => lower.includes(p))) {
    const reply = buildScoreReply(assessment, seed);
    return {
      ok: true,
      mode: 'rule-based',
      text: reply.text,
      highlights: reply.highlights,
      followUps: reply.followUps,
      context: { ...reply.nextContext, turnCount },
    };
  }

  // 11. Risk / weakness intent
  if (RISK_PHRASES.some((p) => lower.includes(p))) {
    const reply = buildRiskReply(assessment, seed);
    return {
      ok: true,
      mode: 'rule-based',
      text: reply.text,
      highlights: reply.highlights,
      followUps: reply.followUps,
      context: { ...reply.nextContext, turnCount },
    };
  }

  // 12. General cybersecurity concept lookup (e.g. phishing)
  const concept = findBestConcept(lower);
  if (concept) {
    return {
      ok: true,
      mode: 'rule-based',
      text: `${concept.title}\n\n${concept.summary}\n\nPractical step: ${concept.tips[0]}`,
      highlights: [concept.title],
      followUps: ['Why is this risky?', 'Show me an example'],
      context: { ...prevCtx, lastIntent: 'concept', lastTopic: concept.categoryId || null, turnCount },
    };
  }

  // 13. Friendly conversational fallback
  return {
    ok: true,
    mode: 'rule-based',
    text: assessment
      ? `I'm here to help you make sense of your ${assessment.score}/100 privacy assessment and everyday security habits. Would you like me to explain your score, highlight your biggest risk, or build a 7-day plan?`
      : "I'm your local PrivacyLens companion. I can explain digital privacy topics like 2FA, password managers, app permissions, or photo geotags — or build a 7-day privacy plan while you get ready to take the audit.",
    highlights: [assessment ? `Context: ${assessment.score}/100` : 'Rule-based local companion'],
    followUps: assessment
      ? ['How safe am I?', 'What is my biggest risk?', 'Create my 7-day privacy plan']
      : ['How do I improve my security?', 'Create my 7-day privacy plan'],
    context: { ...prevCtx, turnCount },
  };
}

import { generateRuleBasedReply } from './ruleBasedProvider.js';
import { callGeminiWorker } from './geminiProxyProvider.js';

function logAdvisorInfo(label, payload) {
  try {
    if (import.meta.env?.DEV) {
      console.info(label, payload);
    }
  } catch {
    // Ignore in non-Vite environments
  }
}

export function getConfiguredWorkerUrl() {
  try {
    const url = import.meta.env.VITE_ADVISOR_API_URL;
    return typeof url === 'string' && url.trim().length > 0 ? url.trim() : '';
  } catch {
    return '';
  }
}

export const ADVISOR_INFO = {
  name: 'PrivacyLens Companion',
  ruleBasedBadge: 'Rule-Based Advisor · Local Knowledge Base',
  geminiBadge: 'Gemini AI · Cloudflare Worker',
  fallbackBadge: 'Rule-Based Fallback · Local Knowledge Base',
  description:
    'A calm, conversational digital privacy companion grounded in your saved PrivacyLens assessment.',
};

/**
 * Pure helper used by AdvisorPage and tests to resolve the active mode, badge, and diagnostic status.
 */
export function resolveAdvisorUiState({ hasWorkerEndpoint, reply = null }) {
  if (!reply) {
    const mode = hasWorkerEndpoint ? 'gemini' : 'rule-based';
    return {
      mode,
      badge: mode === 'gemini' ? ADVISOR_INFO.geminiBadge : ADVISOR_INFO.ruleBasedBadge,
      diagnosticStatus: hasWorkerEndpoint
        ? 'Gemini Worker configured (ready)'
        : 'Missing Worker URL (local mode)',
    };
  }

  if (reply.fallbackUsed) {
    return {
      mode: 'fallback',
      badge: ADVISOR_INFO.fallbackBadge,
      diagnosticStatus: `Local fallback activated (${reply.fallbackReason || 'WORKER_ERROR'})`,
    };
  }

  if (reply.ok && reply.mode === 'gemini') {
    const modelLabel = reply.model || 'gemini-3.5-flash-lite';
    return {
      mode: 'gemini',
      badge: ADVISOR_INFO.geminiBadge,
      diagnosticStatus: `Gemini connected (${modelLabel})`,
    };
  }

  if (reply.ok === false) {
    return {
      mode: hasWorkerEndpoint ? 'gemini' : 'rule-based',
      badge: hasWorkerEndpoint ? ADVISOR_INFO.geminiBadge : ADVISOR_INFO.ruleBasedBadge,
      diagnosticStatus: hasWorkerEndpoint
        ? 'Gemini request not completed (check input)'
        : 'Missing Worker URL (local mode)',
    };
  }

  return {
    mode: 'rule-based',
    badge: ADVISOR_INFO.ruleBasedBadge,
    diagnosticStatus: 'Missing Worker URL (local mode)',
  };
}

/**
 * Provider-agnostic entry point for PrivacyLens Advisor.
 * Uses the configured Cloudflare Worker Gemini proxy when available,
 * and automatically falls back to the local rule-based advisor on
 * quota limits, missing configuration, or network errors.
 */
export async function askPrivacyAdvisor(message, assessment = null, options = {}) {
  const endpoint = options.endpoint !== undefined ? options.endpoint : getConfiguredWorkerUrl();
  const requestedProvider = options.provider;
  const hasEndpoint = Boolean(endpoint);

  if (requestedProvider === 'rule-based' || !hasEndpoint) {
    logAdvisorInfo('[PrivacyLens Advisor] Provider selected:', {
      provider: 'rule-based',
      workerUrlConfigured: hasEndpoint,
      workerRequestAttempted: false,
    });

    if (requestedProvider && requestedProvider !== 'rule-based' && !hasEndpoint) {
      return {
        ok: false,
        error: `Provider "${requestedProvider}" is not configured.`,
        text: '',
        highlights: [],
        followUps: [],
        context: options.context || {},
        mode: requestedProvider,
      };
    }
    return generateRuleBasedReply(message, assessment, options);
  }

  logAdvisorInfo('[PrivacyLens Advisor] Provider selected:', {
    provider: 'gemini',
    workerUrlConfigured: true,
    workerRequestAttempted: true,
  });

  const workerReply = await callGeminiWorker({
    endpoint,
    message,
    history: options.history || [],
    assessment,
    fetchImpl: options.fetchImpl,
  });

  if (workerReply.ok) {
    logAdvisorInfo('[PrivacyLens Advisor] Gemini Worker succeeded:', {
      model: workerReply.model,
      fallbackActivated: false,
    });

    return {
      ok: true,
      mode: 'gemini',
      model: workerReply.model,
      text: workerReply.text,
      highlights: [`Gemini (${workerReply.model})`],
      followUps: ['What is my biggest risk?', 'Create my 7-day privacy plan', 'How can I improve my score?'],
      context: options.context || {},
      fallbackUsed: false,
    };
  }

  // Do not fall back on invalid user input (400 validation error)
  if (workerReply.code === 'VALIDATION_ERROR') {
    console.warn('[PrivacyLens Advisor] Worker rejected invalid input:', {
      code: workerReply.code,
    });
    return {
      ok: false,
      error: workerReply.error,
      text: '',
      highlights: [],
      followUps: [],
      context: options.context || {},
      mode: 'gemini',
    };
  }

  console.warn('[PrivacyLens Advisor] Gemini Worker failed; activating local fallback:', {
    reason: workerReply.code,
    fallbackActivated: true,
  });

  // Graceful fallback to rule-based local advisor on quota exceeded, 5xx, or network error
  const fallbackReply = generateRuleBasedReply(message, assessment, options);
  return {
    ...fallbackReply,
    fallbackUsed: true,
    fallbackReason: workerReply.code,
    fallbackMessage:
      workerReply.code === 'QUOTA_EXCEEDED'
        ? 'Gemini API quota reached — switched to the local rule-based advisor so you can continue without interruption.'
        : 'Gemini Worker is currently unreachable — switched to the local rule-based advisor.',
  };
}

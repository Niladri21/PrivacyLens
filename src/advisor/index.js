import { generateRuleBasedReply } from './ruleBasedProvider.js';

export const ADVISOR_INFO = {
  id: 'rule-based',
  name: 'PrivacyLens Companion',
  badge: 'Rule-Based Advisor · Local Knowledge Base',
  description:
    'A calm, conversational local privacy companion powered by curated rules and your saved assessment. Not a generative AI model — all processing stays in your browser.',
  isGenerativeAI: false,
};

/**
 * Provider-agnostic entry point for PrivacyLens Advisor.
 * Supports lightweight session context (`options.context`) for natural follow-ups,
 * while remaining modular for a future backend/serverless LLM proxy.
 */
export async function askPrivacyAdvisor(message, assessment = null, options = {}) {
  const provider = options.provider || 'rule-based';

  if (provider === 'rule-based') {
    return generateRuleBasedReply(message, assessment, options);
  }

  return {
    ok: false,
    error: `Provider "${provider}" is not configured in this static GitHub Pages build.`,
    text: '',
    highlights: [],
    followUps: [],
    context: options.context || {},
    mode: provider,
  };
}

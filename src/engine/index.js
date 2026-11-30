import { validateAnswers } from './validator.js';
import { calculatePrivacyScores } from './scoring.js';
import { analyzeRisks } from './riskAnalyzer.js';
import { generateRecommendations } from './recommendations.js';

export { ASSESSMENT_CATEGORIES, QUESTIONS } from './questions.js';
export { validateAnswers } from './validator.js';
export { classifyRiskLevel } from './scoring.js';

/**
 * Main PrivacyLens assessment entry point.
 * Validates answers, computes deterministic weighted score & category breakdown,
 * identifies privacy risks, and generates personalized recommendations.
 */
export function analyzePrivacy(answers) {
  const validation = validateAnswers(answers);

  if (!validation.valid) {
    const error = new Error(validation.errors[0] || 'Invalid or incomplete privacy assessment.');
    error.validation = validation;
    throw error;
  }

  const { score, riskLevel, categories } = calculatePrivacyScores(answers);
  const risks = analyzeRisks(answers);
  const recommendations = generateRecommendations(risks);

  return {
    score,
    riskLevel,
    categories,
    risks,
    recommendations,
  };
}

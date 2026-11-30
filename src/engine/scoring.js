import { ASSESSMENT_CATEGORIES, QUESTIONS } from './questions.js';

export function classifyRiskLevel(score) {
  if (score >= 80) return 'Strong Protection';
  if (score >= 60) return 'Moderate Protection';
  if (score >= 40) return 'Needs Improvement';
  return 'High Privacy Risk';
}

/**
 * Deterministic weighted scoring algorithm (0–100).
 * Higher scores represent stronger privacy practices.
 * Each category score is the arithmetic mean of its question option scores (0–100),
 * and the overall score is the weighted sum using ASSESSMENT_CATEGORIES weights.
 */
export function calculatePrivacyScores(answers) {
  const categories = {};
  let weightedTotal = 0;
  let totalWeight = 0;

  for (const category of ASSESSMENT_CATEGORIES) {
    const categoryQuestions = QUESTIONS.filter((q) => q.categoryId === category.id);
    let sum = 0;
    let answeredCount = 0;
    const questionBreakdown = [];

    for (const question of categoryQuestions) {
      const selectedValue = answers[question.id];
      const matchedOption = question.options.find((opt) => opt.value === selectedValue);
      const qScore = matchedOption ? matchedOption.score : 0;

      if (matchedOption) {
        answeredCount += 1;
      }
      sum += qScore;
      questionBreakdown.push({
        questionId: question.id,
        selectedValue: selectedValue ?? null,
        selectedLabel: matchedOption?.label ?? 'Unanswered',
        score: qScore,
      });
    }

    const normalizedCategoryScore =
      categoryQuestions.length > 0 ? Math.round(sum / categoryQuestions.length) : 0;

    weightedTotal += normalizedCategoryScore * category.weight;
    totalWeight += category.weight;

    categories[category.id] = {
      id: category.id,
      name: category.name,
      weight: category.weight,
      weightPercent: Math.round(category.weight * 100),
      score: normalizedCategoryScore,
      status: classifyRiskLevel(normalizedCategoryScore),
      answeredCount,
      totalQuestions: categoryQuestions.length,
      questions: questionBreakdown,
    };
  }

  const overallScore = totalWeight > 0 ? Math.round(weightedTotal / totalWeight) : 0;
  const clampedScore = Math.max(0, Math.min(100, overallScore));

  return {
    score: clampedScore,
    riskLevel: classifyRiskLevel(clampedScore),
    categories,
  };
}

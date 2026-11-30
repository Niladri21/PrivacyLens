import { QUESTIONS } from './questions.js';

const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));

/**
 * Validates submitted assessment answers against QUESTIONS.
 * Rejects non-object inputs, unknown question IDs, invalid option values,
 * and flags incomplete assessments.
 */
export function validateAnswers(answers) {
  const errors = [];
  const invalidEntries = [];
  const missingIds = [];

  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return {
      valid: false,
      isComplete: false,
      missingIds: QUESTIONS.map((q) => q.id),
      invalidEntries: [],
      errors: ['Answers must be a key-value map of questionId to selected option value.'],
    };
  }

  // Check for unknown keys or invalid option values
  for (const [questionId, value] of Object.entries(answers)) {
    const question = QUESTION_MAP.get(questionId);
    if (!question) {
      invalidEntries.push({ questionId, value, reason: 'Unknown question ID' });
      errors.push(`Unknown question ID: "${questionId}".`);
      continue;
    }

    if (value === undefined || value === null || value === '') {
      continue; // Handled as missing below
    }

    const isValidOption = question.options.some((opt) => opt.value === value);
    if (!isValidOption) {
      invalidEntries.push({ questionId, value, reason: 'Invalid option value' });
      errors.push(`Invalid option "${String(value)}" for question "${questionId}".`);
    }
  }

  // Check completeness across all required questions
  for (const question of QUESTIONS) {
    const val = answers[question.id];
    if (val === undefined || val === null || val === '') {
      missingIds.push(question.id);
    }
  }

  const isComplete = missingIds.length === 0;
  if (!isComplete) {
    errors.push(`Assessment is incomplete: ${missingIds.length} question(s) unanswered.`);
  }

  return {
    valid: invalidEntries.length === 0 && isComplete,
    isComplete,
    missingIds,
    invalidEntries,
    errors,
  };
}

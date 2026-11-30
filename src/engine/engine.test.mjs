import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePrivacy, QUESTIONS, validateAnswers } from './index.js';

const EXCELLENT_ANSWERS = {
  pwd_reuse: 'unique_all',
  pwd_storage: 'password_manager',
  pwd_breach_response: 'change_immediately',
  tfa_coverage: 'all_supported',
  tfa_method: 'app_or_key',
  social_visibility: 'private_friends',
  social_indexing: 'restricted',
  app_mobile_perms: 'least_privilege',
  app_oauth_audit: 'regular_audit',
  app_browser_trackers: 'strict_blocking',
  loc_app_access: 'while_using_or_never',
  loc_geotags: 'stripped',
  wifi_usage: 'avoid_or_vpn',
  wifi_autoconnect: 'disabled',
};

const POOR_ANSWERS = {
  pwd_reuse: 'same_everywhere',
  pwd_storage: 'no_system',
  pwd_breach_response: 'ignore',
  tfa_coverage: 'none',
  tfa_method: 'not_applicable',
  social_visibility: 'mostly_public',
  social_indexing: 'open',
  app_mobile_perms: 'allow_all',
  app_oauth_audit: 'never',
  app_browser_trackers: 'none_disabled',
  loc_app_access: 'all_allowed',
  loc_geotags: 'never_checked',
  wifi_usage: 'auto_connect',
  wifi_autoconnect: 'enabled',
};

const MIXED_ANSWERS = {
  pwd_reuse: 'unique_important',
  pwd_storage: 'browser_saved',
  pwd_breach_response: 'change_eventually',
  tfa_coverage: 'financial_only',
  tfa_method: 'sms_or_email',
  social_visibility: 'mixed',
  social_indexing: 'unsure',
  app_mobile_perms: 'sometimes_review',
  app_oauth_audit: 'rarely',
  app_browser_trackers: 'default_browser',
  loc_app_access: 'some_always',
  loc_geotags: 'sometimes',
  wifi_usage: 'https_only',
  wifi_autoconnect: 'partial',
};

test('Scenario 1: Excellent privacy practices yield 100 and Strong Protection', () => {
  const result = analyzePrivacy(EXCELLENT_ANSWERS);
  assert.equal(result.score, 100);
  assert.equal(result.riskLevel, 'Strong Protection');
  assert.equal(Object.keys(result.categories).length, 6);
  assert.equal(result.risks.length, 0);
  assert.equal(result.recommendations.length, 0);
});

test('Scenario 2: Poor privacy practices yield High Privacy Risk and Critical findings', () => {
  const result = analyzePrivacy(POOR_ANSWERS);
  assert.ok(result.score >= 0 && result.score <= 39, `Expected score <= 39, got ${result.score}`);
  assert.equal(result.riskLevel, 'High Privacy Risk');
  assert.ok(result.risks.some((r) => r.severity === 'Critical'));
  assert.equal(result.recommendations.length, QUESTIONS.length);
  for (const rec of result.recommendations) {
    assert.ok(rec.id && rec.title && rec.category && rec.severity && rec.explanation && rec.suggestedAction);
  }
});

test('Scenario 3: Mixed privacy practices yield Needs Improvement or Moderate Protection', () => {
  const result = analyzePrivacy(MIXED_ANSWERS);
  assert.ok(result.score >= 40 && result.score <= 79, `Expected 40..79, got ${result.score}`);
  assert.ok(
    result.riskLevel === 'Needs Improvement' || result.riskLevel === 'Moderate Protection',
    `Unexpected riskLevel: ${result.riskLevel}`
  );
  assert.ok(result.risks.length > 0);
  assert.equal(result.recommendations.length, result.risks.length);
});

test('Scenario 4: Incomplete assessment is rejected with missing question IDs', () => {
  const partial = { pwd_reuse: 'unique_all', tfa_coverage: 'all_supported' };
  const validation = validateAnswers(partial);
  assert.equal(validation.valid, false);
  assert.equal(validation.isComplete, false);
  assert.equal(validation.missingIds.length, QUESTIONS.length - 2);
  assert.throws(() => analyzePrivacy(partial), /incomplete/i);
});

test('Scenario 5: Invalid answers (unknown question ID, invalid option, non-object) are rejected', () => {
  const withUnknownKey = { ...EXCELLENT_ANSWERS, fake_question: 'abc' };
  assert.equal(validateAnswers(withUnknownKey).valid, false);
  assert.throws(() => analyzePrivacy(withUnknownKey), /Unknown question ID/);

  const withInvalidOption = { ...EXCELLENT_ANSWERS, pwd_reuse: 'invalid_option_xyz' };
  assert.equal(validateAnswers(withInvalidOption).valid, false);
  assert.throws(() => analyzePrivacy(withInvalidOption), /Invalid option/);

  assert.equal(validateAnswers(null).valid, false);
  assert.throws(() => analyzePrivacy('bad-input'), /key-value map/i);
});

test('Determinism: identical inputs always produce identical outputs', () => {
  const run1 = analyzePrivacy(MIXED_ANSWERS);
  const run2 = analyzePrivacy(MIXED_ANSWERS);
  assert.deepEqual(run1, run2);
});

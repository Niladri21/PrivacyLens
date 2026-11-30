import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePrivacy } from '../engine/index.js';
import {
  ADVISOR_HISTORY_STORAGE_KEY,
  PREFERENCES_STORAGE_KEY,
  buildDashboardData,
  clearAdvisorHistory,
  clearAssessmentState,
  clearPreferences,
  loadAssessmentState,
  saveAssessmentRun,
} from './assessmentStorage.js';

// Minimal in-memory localStorage mock for Node system testing
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};

const SAMPLE_ANSWERS = {
  pwd_reuse: 'unique_important',
  pwd_storage: 'password_manager',
  pwd_breach_response: 'change_immediately',
  tfa_coverage: 'all_supported',
  tfa_method: 'app_or_key',
  social_visibility: 'mixed',
  social_indexing: 'unsure',
  app_mobile_perms: 'least_privilege',
  app_oauth_audit: 'rarely',
  app_browser_trackers: 'strict_blocking',
  loc_app_access: 'while_using_or_never',
  loc_geotags: 'stripped',
  wifi_usage: 'avoid_or_vpn',
  wifi_autoconnect: 'disabled',
};

test('Storage & ViewModel: returns sample snapshot when empty, real data after save, and resets cleanly', () => {
  localStorage.clear();

  // 1. Initial empty state returns sample snapshot
  const emptyState = loadAssessmentState();
  assert.equal(emptyState.result, null);
  const sampleView = buildDashboardData();
  assert.equal(sampleView.isSample, true);

  // 2. Saving an assessment run updates dashboard view model with real scores
  const analysis = analyzePrivacy(SAMPLE_ANSWERS);
  saveAssessmentRun(SAMPLE_ANSWERS, analysis);

  const loaded = loadAssessmentState();
  assert.equal(loaded.result.score, analysis.score);
  assert.equal(loaded.history.length, 1);

  const liveView = buildDashboardData();
  assert.equal(liveView.isSample, false);
  assert.equal(liveView.overallScore, analysis.score);
  assert.equal(liveView.riskStatus.level, analysis.riskLevel);
  assert.equal(liveView.categories.length, 6);

  // 3. Clearing assessment restores initial empty state without touching unrelated keys
  localStorage.setItem('unrelated_app_key', 'keep-me');
  localStorage.setItem(ADVISOR_HISTORY_STORAGE_KEY, JSON.stringify({ messages: [{ id: '1', role: 'user', text: 'Hi' }] }));
  localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ sidebarExpanded: true }));

  clearAssessmentState();
  assert.equal(loadAssessmentState().result, null);
  assert.equal(buildDashboardData().isSample, true);
  assert.ok(localStorage.getItem(ADVISOR_HISTORY_STORAGE_KEY));
  assert.ok(localStorage.getItem(PREFERENCES_STORAGE_KEY));

  // 4. Clearing advisor history & preferences removes only their specific keys
  clearAdvisorHistory();
  assert.equal(localStorage.getItem(ADVISOR_HISTORY_STORAGE_KEY), null);

  clearPreferences();
  assert.equal(localStorage.getItem(PREFERENCES_STORAGE_KEY), null);

  // Unrelated browser storage remains intact
  assert.equal(localStorage.getItem('unrelated_app_key'), 'keep-me');
});

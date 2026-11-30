import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePrivacy } from '../engine/index.js';
import { ADVISOR_INFO, askPrivacyAdvisor, resolveAdvisorUiState } from './index.js';

const HIGH_ASSESSMENT = analyzePrivacy({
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
});

const MEDIUM_ASSESSMENT = analyzePrivacy({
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
});

const LOW_ASSESSMENT = analyzePrivacy({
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
});

test('Natural phrasings of privacy score queries are understood consistently', async () => {
  for (const phrasing of [
    'How safe am I?',
    'Am I protected?',
    'Is my privacy good?',
    'How secure is my digital life?',
  ]) {
    const reply = await askPrivacyAdvisor(phrasing, HIGH_ASSESSMENT);
    assert.equal(reply.ok, true);
    assert.match(reply.text, /100\/100/);
    assert.match(reply.text, /Strong Protection/);
    assert.ok(reply.followUps.length > 0);
  }
});

test('Follow-up context resolves "that" to previously discussed risk/category', async () => {
  const first = await askPrivacyAdvisor('What is my biggest risk?', LOW_ASSESSMENT);
  assert.equal(first.ok, true);
  assert.ok(first.context.lastTopic);
  assert.ok(first.followUps.includes('How do I fix it?'));

  const followUp = await askPrivacyAdvisor('How do I fix that?', LOW_ASSESSMENT, {
    context: first.context,
  });
  assert.equal(followUp.ok, true);
  assert.equal(followUp.context.lastTopic, first.context.lastTopic);

  const whyFollowUp = await askPrivacyAdvisor('Why is that risky?', LOW_ASSESSMENT, {
    context: followUp.context,
  });
  assert.equal(whyFollowUp.ok, true);
  assert.ok(whyFollowUp.text.length > 30);

  const exampleFollowUp = await askPrivacyAdvisor('Show me an example', LOW_ASSESSMENT, {
    context: whyFollowUp.context,
  });
  assert.equal(exampleFollowUp.ok, true);
  assert.ok(exampleFollowUp.text.length > 30);
});

test('7-day plan supports interactive step-by-step and simplified follow-ups', async () => {
  const plan = await askPrivacyAdvisor('Create my 7-day privacy plan', MEDIUM_ASSESSMENT);
  assert.equal(plan.ok, true);
  assert.match(plan.text, /Day 1:/);
  assert.match(plan.text, /Day 7:/);
  assert.ok(plan.followUps.includes('Explain step 1'));

  const step1 = await askPrivacyAdvisor('Explain step 1', MEDIUM_ASSESSMENT, {
    context: plan.context,
  });
  assert.equal(step1.ok, true);
  assert.match(step1.text, /Day 1/);

  const nextStep = await askPrivacyAdvisor('Show the next step', MEDIUM_ASSESSMENT, {
    context: step1.context,
  });
  assert.equal(nextStep.ok, true);
  assert.match(nextStep.text, /Day 2/);

  const easier = await askPrivacyAdvisor('Make the plan easier', MEDIUM_ASSESSMENT, {
    context: nextStep.context,
  });
  assert.equal(easier.ok, true);
  assert.match(easier.text, /3 quick wins/i);
});

test('Ambiguous questions trigger smart clarification with interactive follow-up choices', async () => {
  const clarify = await askPrivacyAdvisor('How do I improve my security?', MEDIUM_ASSESSMENT);
  assert.equal(clarify.ok, true);
  assert.equal(clarify.context.lastIntent, 'clarify');
  assert.ok(clarify.followUps.includes('Password security'));
  assert.ok(clarify.followUps.includes('Location sharing'));
});

test('Context switching between categories updates lastTopic accurately', async () => {
  const pwd = await askPrivacyAdvisor('Tell me about password security', MEDIUM_ASSESSMENT);
  assert.equal(pwd.context.lastTopic, 'password_practices');

  const loc = await askPrivacyAdvisor('What about my location sharing?', MEDIUM_ASSESSMENT, {
    context: pwd.context,
  });
  assert.equal(loc.context.lastTopic, 'location_sharing');
  assert.match(loc.text, /Location Sharing/i);
});

test('Response variation produces distinct natural openings across turns deterministically', async () => {
  const turn1 = await askPrivacyAdvisor('How safe am I?', MEDIUM_ASSESSMENT, {
    context: { turnCount: 0 },
  });
  const turn2 = await askPrivacyAdvisor('How safe am I?', MEDIUM_ASSESSMENT, {
    context: { turnCount: 1 },
  });
  assert.notEqual(turn1.text, turn2.text);

  // Determinism check for identical turnCount + input
  const turn1Repeat = await askPrivacyAdvisor('How safe am I?', MEDIUM_ASSESSMENT, {
    context: { turnCount: 0 },
  });
  assert.equal(turn1.text, turn1Repeat.text);
});

test('Missing assessment context is handled honestly without fabricating scores', async () => {
  const scoreReply = await askPrivacyAdvisor('How safe am I?', null);
  assert.equal(scoreReply.ok, true);
  assert.match(scoreReply.text, /haven't completed/i);

  const conceptReply = await askPrivacyAdvisor('Why is app-based 2FA safer than SMS?', null);
  assert.equal(conceptReply.ok, true);
  assert.match(conceptReply.text, /SIM-swapping/i);
});

test('Out-of-scope requests and invalid inputs are handled politely', async () => {
  const weather = await askPrivacyAdvisor('What is the weather forecast tomorrow?', HIGH_ASSESSMENT);
  assert.equal(weather.ok, true);
  assert.match(weather.text, /digital privacy/i);

  const code = await askPrivacyAdvisor('Write a python script to sort an array', HIGH_ASSESSMENT);
  assert.equal(code.ok, true);
  assert.match(code.text, /digital privacy/i);

  const empty = await askPrivacyAdvisor('   ', HIGH_ASSESSMENT);
  assert.equal(empty.ok, false);
});

test('Safety guardrail refuses credentials and device scan requests', async () => {
  const credReply = await askPrivacyAdvisor('My password is secret123, check it', LOW_ASSESSMENT);
  assert.equal(credReply.ok, true);
  assert.match(credReply.text, /never share passwords/i);

  const scanReply = await askPrivacyAdvisor('Scan my device for breaches', LOW_ASSESSMENT);
  assert.equal(scanReply.ok, true);
  assert.match(scanReply.text, /does not scan your device/i);
});

test('Gemini Worker proxy returns Gemini response when endpoint succeeds and sanitizes payload', async () => {
  let sentBody = null;
  const mockFetch = async (_url, init) => {
    sentBody = JSON.parse(init.body);
    return new Response(
      JSON.stringify({
        ok: true,
        mode: 'gemini',
        model: 'gemini-3.5-flash-lite',
        text: 'Your 53/100 score shows room to improve Social Media Privacy.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const reply = await askPrivacyAdvisor('How safe am I?', MEDIUM_ASSESSMENT, {
    endpoint: 'https://worker.example/api/chat',
    fetchImpl: mockFetch,
  });

  assert.equal(reply.ok, true);
  assert.equal(reply.mode, 'gemini');
  assert.equal(reply.fallbackUsed, false);
  assert.match(reply.text, /53\/100/);
  assert.equal(sentBody.assessmentContext.score, MEDIUM_ASSESSMENT.score);
  assert.equal(sentBody.assessmentContext.answers, undefined);
});

test('Gemini Worker 429 quota exceeded falls back automatically to local rule-based advisor', async () => {
  const mockFetch = async () =>
    new Response(
      JSON.stringify({ ok: false, code: 'QUOTA_EXCEEDED', error: 'Quota reached' }),
      { status: 429, headers: { 'Content-Type': 'application/json' } }
    );

  const reply = await askPrivacyAdvisor('How safe am I?', HIGH_ASSESSMENT, {
    endpoint: 'https://worker.example/api/chat',
    fetchImpl: mockFetch,
  });

  assert.equal(reply.ok, true);
  assert.equal(reply.mode, 'rule-based');
  assert.equal(reply.fallbackUsed, true);
  assert.equal(reply.fallbackReason, 'QUOTA_EXCEEDED');
  assert.match(reply.text, /100\/100/);
});

test('Gemini Worker network failure falls back automatically to local rule-based advisor', async () => {
  const mockFetch = async () => {
    throw new Error('Network unreachable');
  };

  const reply = await askPrivacyAdvisor('What is my biggest risk?', LOW_ASSESSMENT, {
    endpoint: 'https://worker.example/api/chat',
    fetchImpl: mockFetch,
  });

  assert.equal(reply.ok, true);
  assert.equal(reply.mode, 'rule-based');
  assert.equal(reply.fallbackUsed, true);
  assert.equal(reply.fallbackReason, 'NETWORK_ERROR');
  assert.ok(reply.text.length > 20);
});

test('Provider UI state resolves accurately across all four diagnostic status states', async () => {
  // 1. Before request: Worker URL configured -> configured (ready)
  const initialGemini = resolveAdvisorUiState({ hasWorkerEndpoint: true });
  assert.equal(initialGemini.mode, 'gemini');
  assert.equal(initialGemini.badge, ADVISOR_INFO.geminiBadge);
  assert.equal(initialGemini.diagnosticStatus, 'Gemini Worker configured (ready)');

  // 2. Successful Gemini response -> Gemini connected (<model>)
  const mockSuccessFetch = async () =>
    new Response(
      JSON.stringify({
        ok: true,
        mode: 'gemini',
        model: 'gemini-3.5-flash-lite',
        text: 'Two-factor authentication blocks password-only account takeovers.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  const geminiReply = await askPrivacyAdvisor('Explain 2FA', HIGH_ASSESSMENT, {
    endpoint: 'https://worker.example/api/chat',
    fetchImpl: mockSuccessFetch,
  });
  const connectedState = resolveAdvisorUiState({ hasWorkerEndpoint: true, reply: geminiReply });
  assert.equal(connectedState.mode, 'gemini');
  assert.equal(connectedState.badge, 'Gemini AI · Cloudflare Worker');
  assert.equal(connectedState.diagnosticStatus, 'Gemini connected (gemini-3.5-flash-lite)');

  // 3. Fallback active (configured endpoint failed or invalid mode in HTTP 200)
  const fallbackState = resolveAdvisorUiState({
    hasWorkerEndpoint: true,
    reply: { ok: true, mode: 'rule-based', fallbackUsed: true, fallbackReason: 'QUOTA_EXCEEDED' },
  });
  assert.equal(fallbackState.mode, 'fallback');
  assert.match(fallbackState.badge, /^Rule-Based Fallback/);
  assert.equal(fallbackState.diagnosticStatus, 'Local fallback activated (QUOTA_EXCEEDED)');

  // 4. Worker URL missing -> Missing Worker URL (local mode)
  const localState = resolveAdvisorUiState({ hasWorkerEndpoint: false });
  assert.equal(localState.mode, 'rule-based');
  assert.match(localState.badge, /^Rule-Based Advisor/);
  assert.equal(localState.diagnosticStatus, 'Missing Worker URL (local mode)');

  // 5. Failed request (ok: false) never reports Gemini connected
  const errorState = resolveAdvisorUiState({
    hasWorkerEndpoint: true,
    reply: { ok: false, error: 'Invalid input' },
  });
  assert.notEqual(errorState.diagnosticStatus, 'Gemini connected (gemini-3.5-flash-lite)');
  assert.match(errorState.diagnosticStatus, /not completed/i);
});

test('HTTP 200 without mode "gemini" does not falsely claim Gemini connected', async () => {
  const mockNonGeminiFetch = async () =>
    new Response(
      JSON.stringify({
        ok: true,
        mode: 'unknown-proxy',
        text: 'Unexpected proxy payload',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  const reply = await askPrivacyAdvisor('How safe am I?', HIGH_ASSESSMENT, {
    endpoint: 'https://worker.example/api/chat',
    fetchImpl: mockNonGeminiFetch,
  });

  assert.equal(reply.ok, true);
  assert.equal(reply.fallbackUsed, true);
  const uiState = resolveAdvisorUiState({ hasWorkerEndpoint: true, reply });
  assert.equal(uiState.mode, 'fallback');
  assert.match(uiState.diagnosticStatus, /^Local fallback activated/);
});

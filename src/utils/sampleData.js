export const SAMPLE_DASHBOARD_DATA = {
  isSample: true,
  lastUpdatedLabel: 'Sample Snapshot · Demo Mode',
  overallScore: 78,
  grade: 'B+',
  riskStatus: {
    level: 'Moderate Risk',
    tone: 'warning', // 'green' | 'warning' | 'danger'
    summary: '4 exposed signals across 28 assessed checkpoints',
    delta: '+6 pts vs baseline',
  },
  protectionOverview: [
    {
      id: 'identity',
      label: 'Identity Shield',
      value: '84%',
      detail: '2FA active on primary',
      tone: 'green',
    },
    {
      id: 'accounts',
      label: 'Account Hygiene',
      value: '72%',
      detail: '3 reused credentials',
      tone: 'warning',
    },
    {
      id: 'footprint',
      label: 'Public Footprint',
      value: '68%',
      detail: '2 indexed profiles',
      tone: 'warning',
    },
    {
      id: 'browser',
      label: 'Browser Privacy',
      value: '86%',
      detail: 'Strict tracker rules',
      tone: 'cyan',
    },
  ],
  categories: [
    {
      id: 'identity-accounts',
      title: 'Identity & Accounts',
      score: 84,
      status: 'Strong',
      tone: 'green',
      checksPassed: '11 / 13',
      highlight: 'Passkeys & app-based 2FA enabled on core accounts',
    },
    {
      id: 'social-exposure',
      title: 'Social & Data Exposure',
      score: 68,
      status: 'Moderate',
      tone: 'warning',
      checksPassed: '6 / 9',
      highlight: 'Public bio & legacy OAuth permissions need review',
    },
    {
      id: 'browser-tracking',
      title: 'Browser & Tracking',
      score: 81,
      status: 'Good',
      tone: 'cyan',
      checksPassed: '5 / 6',
      highlight: 'Third-party cookies blocked; DNS privacy active',
    },
  ],
  recommendations: [
    {
      id: 'rec-1',
      title: 'Enable App-Based 2FA',
      impact: '+9 pts',
      priority: 'High',
      tone: 'danger',
      category: 'Identity & Accounts',
      description: 'Replace SMS verification on banking and primary email.',
    },
    {
      id: 'rec-2',
      title: 'Revoke Stale OAuth Apps',
      impact: '+6 pts',
      priority: 'Medium',
      tone: 'warning',
      category: 'Social & Data Exposure',
      description: 'Remove 4 third-party apps with unread mailbox scopes.',
    },
    {
      id: 'rec-3',
      title: 'Lock Search Indexing',
      impact: '+4 pts',
      priority: 'Low',
      tone: 'cyan',
      category: 'Social & Data Exposure',
      description: 'Disable public search engine indexing on social handles.',
    },
  ],
  analyticsStats: {
    metrics: [
      { label: 'Checks Run', value: '28', tone: 'neutral' },
      { label: 'Passed', value: '22', tone: 'green' },
      { label: 'Flagged', value: '6', tone: 'warning' },
      { label: 'Critical', value: '1', tone: 'danger' },
      { label: '2FA Rate', value: '82%', tone: 'cyan' },
      { label: 'OAuth Apps', value: '11', tone: 'neutral' },
      { label: 'Trackers', value: 'Low', tone: 'green' },
      { label: 'Score Trend', value: '+6%', tone: 'purple' },
      { label: 'Coverage', value: '91%', tone: 'cyan' },
    ],
    trend: [
      { label: 'S1', score: 62 },
      { label: 'S2', score: 66 },
      { label: 'S3', score: 71 },
      { label: 'S4', score: 74 },
      { label: 'S5', score: 78 },
    ],
  },
};

const STORAGE_KEY = 'privacylens_preferences_v1';

export function loadPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { sidebarExpanded: false, showSampleBadge: true };
  } catch {
    return { sidebarExpanded: false, showSampleBadge: true };
  }
}

export function savePreferences(prefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

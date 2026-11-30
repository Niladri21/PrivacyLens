const RISK_RULES = [
  {
    id: 'risk_pwd_reuse',
    questionId: 'pwd_reuse',
    triggerValues: ['same_everywhere', 'few_variations'],
    category: 'Password Practices',
    title: 'Credential Reuse Across Accounts',
    severityFor: {
      same_everywhere: 'Critical',
      few_variations: 'High',
    },
    explanation:
      'Reusing passwords means a single data breach on a minor website can give attackers access to your email, banking, or cloud storage via automated credential stuffing.',
  },
  {
    id: 'risk_pwd_storage',
    questionId: 'pwd_storage',
    triggerValues: ['no_system', 'notes_or_memory'],
    category: 'Password Practices',
    title: 'Unsecured or Predictable Password Storage',
    severityFor: {
      no_system: 'Critical',
      notes_or_memory: 'High',
    },
    explanation:
      'Plaintext notes can be exposed if a device or cloud note is compromised, and memorized passwords tend to be shorter and easier to guess.',
  },
  {
    id: 'risk_pwd_breach',
    questionId: 'pwd_breach_response',
    triggerValues: ['ignore', 'change_eventually'],
    category: 'Password Practices',
    title: 'Delayed Response to Breach Alerts',
    severityFor: {
      ignore: 'High',
      change_eventually: 'Medium',
    },
    explanation:
      'Delaying password rotation after a breach leaves compromised credentials active for attackers to exploit.',
  },
  {
    id: 'risk_tfa_coverage',
    questionId: 'tfa_coverage',
    triggerValues: ['none', 'one_or_two', 'financial_only'],
    category: 'Two-Factor Authentication',
    title: 'Missing Two-Factor Authentication on Core Accounts',
    severityFor: {
      none: 'Critical',
      one_or_two: 'High',
      financial_only: 'Medium',
    },
    explanation:
      'Without 2FA on your primary email and cloud accounts, anyone who obtains your password can take over your identity and reset passwords on other services.',
  },
  {
    id: 'risk_tfa_method',
    questionId: 'tfa_method',
    triggerValues: ['not_applicable', 'sms_or_email'],
    category: 'Two-Factor Authentication',
    title: 'Reliance on Weak or Absent Second Factor',
    severityFor: {
      not_applicable: 'Critical',
      sms_or_email: 'Medium',
    },
    explanation:
      'SMS codes can be intercepted through SIM-swapping or carrier social engineering, whereas authenticator apps and hardware keys stay bound to your device.',
  },
  {
    id: 'risk_social_visibility',
    questionId: 'social_visibility',
    triggerValues: ['mostly_public', 'mixed'],
    category: 'Social Media Privacy',
    title: 'Broad Public Profile Visibility',
    severityFor: {
      mostly_public: 'High',
      mixed: 'Medium',
    },
    explanation:
      'Public posts, friend lists, and personal details can be harvested by data scrapers or used to craft convincing phishing and impersonation attacks.',
  },
  {
    id: 'risk_social_indexing',
    questionId: 'social_indexing',
    triggerValues: ['open', 'unsure'],
    category: 'Social Media Privacy',
    title: 'Discoverable Profiles via Search & Contact Lookup',
    severityFor: {
      open: 'High',
      unsure: 'Medium',
    },
    explanation:
      'Allowing search engines or phone/email lookups makes it trivial to link your real-world identity to multiple online profiles.',
  },
  {
    id: 'risk_app_perms',
    questionId: 'app_mobile_perms',
    triggerValues: ['allow_all', 'sometimes_review'],
    category: 'Application Permissions',
    title: 'Over-Privileged Mobile App Permissions',
    severityFor: {
      allow_all: 'High',
      sometimes_review: 'Medium',
    },
    explanation:
      'Granting blanket access to contacts, microphone, or storage allows apps to collect sensitive personal data unrelated to their core function.',
  },
  {
    id: 'risk_app_oauth',
    questionId: 'app_oauth_audit',
    triggerValues: ['never', 'rarely'],
    category: 'Application Permissions',
    title: 'Unreviewed Third-Party OAuth Connections',
    severityFor: {
      never: 'High',
      rarely: 'Medium',
    },
    explanation:
      'Forgotten third-party apps connected via single sign-on may still hold active tokens to read your profile, files, or contacts.',
  },
  {
    id: 'risk_browser_trackers',
    questionId: 'app_browser_trackers',
    triggerValues: ['none_disabled', 'default_browser'],
    category: 'Application Permissions',
    title: 'Cross-Site Browser Tracking Exposure',
    severityFor: {
      none_disabled: 'Medium',
      default_browser: 'Low',
    },
    explanation:
      'Unblocked third-party cookies and tracking scripts allow ad networks and data brokers to profile your browsing behavior across websites.',
  },
  {
    id: 'risk_loc_access',
    questionId: 'loc_app_access',
    triggerValues: ['all_allowed', 'some_always'],
    category: 'Location Sharing',
    title: 'Continuous Background Location Tracking',
    severityFor: {
      all_allowed: 'High',
      some_always: 'Medium',
    },
    explanation:
      'Always-on location permissions reveal your daily routines, home address, and frequent venues to apps and third-party SDKs.',
  },
  {
    id: 'risk_loc_geotags',
    questionId: 'loc_geotags',
    triggerValues: ['never_checked', 'sometimes'],
    category: 'Location Sharing',
    title: 'Embedded GPS Geotags in Shared Photos',
    severityFor: {
      never_checked: 'Medium',
      sometimes: 'Low',
    },
    explanation:
      'EXIF metadata in photos can expose exact latitude and longitude coordinates when shared outside platforms that strip metadata.',
  },
  {
    id: 'risk_wifi_usage',
    questionId: 'wifi_usage',
    triggerValues: ['auto_connect', 'https_only'],
    category: 'Public Wi-Fi Safety',
    title: 'Unprotected Public Wi-Fi Sessions',
    severityFor: {
      auto_connect: 'High',
      https_only: 'Low',
    },
    explanation:
      'Performing sensitive tasks on untrusted public networks increases exposure to rogue hotspots and local network interception.',
  },
  {
    id: 'risk_wifi_autoconnect',
    questionId: 'wifi_autoconnect',
    triggerValues: ['enabled', 'partial'],
    category: 'Public Wi-Fi Safety',
    title: 'Automatic Joining of Open Wi-Fi Networks',
    severityFor: {
      enabled: 'Medium',
      partial: 'Low',
    },
    explanation:
      'Auto-join lets your device connect silently to lookalike open SSIDs without your explicit confirmation.',
  },
];

const SEVERITY_ORDER = { Critical: 0, High: 1, Medium: 2, Low: 3 };

/**
 * Analyzes submitted answers to identify specific privacy weaknesses and assign severity.
 */
export function analyzeRisks(answers) {
  const risks = [];

  for (const rule of RISK_RULES) {
    const answer = answers[rule.questionId];
    if (rule.triggerValues.includes(answer)) {
      risks.push({
        id: rule.id,
        questionId: rule.questionId,
        title: rule.title,
        category: rule.category,
        severity: rule.severityFor[answer] || 'Medium',
        explanation: rule.explanation,
      });
    }
  }

  risks.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
  return risks;
}

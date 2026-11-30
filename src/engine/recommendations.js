const RECOMMENDATION_TEMPLATES = {
  risk_pwd_reuse: {
    id: 'rec_pwd_reuse',
    title: 'Eliminate Password Reuse',
    category: 'Password Practices',
    explanation: 'Unique passwords isolate every account so a single site breach cannot cascade into others.',
    suggestedAction: 'Replace reused passwords on your email, banking, and cloud accounts with unique 14+ character passphrases.',
  },
  risk_pwd_storage: {
    id: 'rec_pwd_storage',
    title: 'Adopt a Dedicated Password Manager',
    category: 'Password Practices',
    explanation: 'A reputable password manager generates random credentials and stores them encrypted instead of in plain notes.',
    suggestedAction: 'Move credentials out of notes/memory into a zero-knowledge password manager and enable auto-fill.',
  },
  risk_pwd_breach: {
    id: 'rec_pwd_breach',
    title: 'Rotate Credentials Immediately After Alerts',
    category: 'Password Practices',
    explanation: 'Fast rotation closes the window before leaked credentials are tested against your accounts.',
    suggestedAction: 'Set up a habit to immediately rotate any password flagged in a security or breach notification.',
  },
  risk_tfa_coverage: {
    id: 'rec_tfa_coverage',
    title: 'Enable 2FA on All Core Accounts',
    category: 'Two-Factor Authentication',
    explanation: 'Your primary email acts as the master key for password resets across all other services.',
    suggestedAction: 'Turn on Two-Factor Authentication for your primary email, banking, cloud storage, and social accounts.',
  },
  risk_tfa_method: {
    id: 'rec_tfa_method',
    title: 'Upgrade from SMS to App-Based 2FA',
    category: 'Two-Factor Authentication',
    explanation: 'Authenticator apps and passkeys cannot be hijacked through mobile carrier SIM-swapping.',
    suggestedAction: 'Switch critical accounts from SMS codes to an authenticator app (TOTP) or hardware security key.',
  },
  risk_social_visibility: {
    id: 'rec_social_visibility',
    title: 'Lock Down Social Profile Visibility',
    category: 'Social Media Privacy',
    explanation: 'Limiting who sees your posts and connections reduces scraping and targeted social engineering.',
    suggestedAction: 'Set posts, friend lists, and contact info to "Friends / Connections Only" across your social platforms.',
  },
  risk_social_indexing: {
    id: 'rec_social_indexing',
    title: 'Disable Search Engine & Contact Lookup',
    category: 'Social Media Privacy',
    explanation: 'Preventing phone/email lookup stops strangers from discovering your profiles via leaked contact lists.',
    suggestedAction: 'Disable "Allow search engines to link to your profile" and phone/email discoverability in privacy settings.',
  },
  risk_app_perms: {
    id: 'rec_app_perms',
    title: 'Enforce Least-Privilege App Permissions',
    category: 'Application Permissions',
    explanation: 'Apps only need permissions directly tied to the feature you are actively using.',
    suggestedAction: 'Audit phone settings and revoke unnecessary access to contacts, microphone, camera, and storage.',
  },
  risk_app_oauth: {
    id: 'rec_app_oauth',
    title: 'Revoke Stale Third-Party OAuth Apps',
    category: 'Application Permissions',
    explanation: 'Old "Sign in with Google/Apple" connections often keep persistent read access to your account.',
    suggestedAction: 'Open your Google/Apple/social security dashboard and remove third-party apps you no longer use.',
  },
  risk_browser_trackers: {
    id: 'rec_browser_trackers',
    title: 'Enable Strict Browser Tracker Blocking',
    category: 'Application Permissions',
    explanation: 'Blocking third-party cookies and tracking scripts limits cross-site behavioral profiling.',
    suggestedAction: 'Switch your browser privacy setting to "Strict" or block third-party cookies by default.',
  },
  risk_loc_access: {
    id: 'rec_loc_access',
    title: 'Restrict Background Location Access',
    category: 'Location Sharing',
    explanation: 'Few apps legitimately need your GPS coordinates when they are not open on screen.',
    suggestedAction: 'Change app location permissions from "Always" to "While Using the App" or "Never".',
  },
  risk_loc_geotags: {
    id: 'rec_loc_geotags',
    title: 'Strip Location Metadata from Photos',
    category: 'Location Sharing',
    explanation: 'Removing EXIF GPS tags prevents shared photos from revealing your home or workplace coordinates.',
    suggestedAction: 'Disable location tags in your camera settings or strip EXIF metadata before sharing images.',
  },
  risk_wifi_usage: {
    id: 'rec_wifi_usage',
    title: 'Use a Hotspot or VPN on Public Wi-Fi',
    category: 'Public Wi-Fi Safety',
    explanation: 'Untrusted public Wi-Fi networks can expose metadata or unencrypted traffic to nearby attackers.',
    suggestedAction: 'Use your mobile hotspot or a trusted VPN before logging into sensitive accounts on public Wi-Fi.',
  },
  risk_wifi_autoconnect: {
    id: 'rec_wifi_autoconnect',
    title: 'Disable Auto-Join for Open Wi-Fi',
    category: 'Public Wi-Fi Safety',
    explanation: 'Turning off auto-join prevents silent connections to rogue lookalike hotspots.',
    suggestedAction: 'Turn off "Auto-Join" for public hotspots and forget temporary cafe or airport networks after use.',
  },
};

/**
 * Generates personalized, deterministic recommendations based on identified risks.
 */
export function generateRecommendations(risks) {
  return risks
    .map((risk) => {
      const template = RECOMMENDATION_TEMPLATES[risk.id];
      if (!template) return null;
      return {
        id: template.id,
        title: template.title,
        category: template.category,
        severity: risk.severity,
        explanation: template.explanation,
        suggestedAction: template.suggestedAction,
      };
    })
    .filter(Boolean);
}

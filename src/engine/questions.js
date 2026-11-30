export const ASSESSMENT_CATEGORIES = [
  {
    id: 'password_practices',
    name: 'Password Practices',
    weight: 0.25,
    description: 'Password uniqueness, length, and credential storage habits.',
  },
  {
    id: 'two_factor_auth',
    name: 'Two-Factor Authentication',
    weight: 0.2,
    description: 'Use of second-factor verification on critical accounts.',
  },
  {
    id: 'social_media_privacy',
    name: 'Social Media Privacy',
    weight: 0.2,
    description: 'Profile visibility, search indexing, and personal info exposure.',
  },
  {
    id: 'app_permissions',
    name: 'Application Permissions',
    weight: 0.2,
    description: 'Mobile/browser permissions and third-party OAuth access.',
  },
  {
    id: 'location_sharing',
    name: 'Location Sharing',
    weight: 0.1,
    description: 'GPS access, geotagging, and background location tracking.',
  },
  {
    id: 'public_wifi_safety',
    name: 'Public Wi-Fi Safety',
    weight: 0.05,
    description: 'Protection habits when connecting to untrusted public networks.',
  },
];

export const QUESTIONS = [
  // 1. Password Practices (25%)
  {
    id: 'pwd_reuse',
    categoryId: 'password_practices',
    prompt: 'How do you manage passwords across your online accounts (email, banking, social media)?',
    helpText: 'Do not enter any actual passwords — just select the option that best describes your habit.',
    options: [
      { value: 'unique_all', label: 'Unique, strong password for every account', score: 100 },
      { value: 'unique_important', label: 'Unique for banking/email, reused on minor sites', score: 65 },
      { value: 'few_variations', label: 'A few variations of the same 2–3 passwords', score: 30 },
      { value: 'same_everywhere', label: 'Same password across most or all accounts', score: 0 },
    ],
  },
  {
    id: 'pwd_storage',
    categoryId: 'password_practices',
    prompt: 'How do you store and generate your passwords?',
    helpText: 'Consider whether your passwords are long, random, and stored securely.',
    options: [
      { value: 'password_manager', label: 'Dedicated password manager with generated passwords', score: 100 },
      { value: 'browser_saved', label: 'Built-in browser password manager', score: 70 },
      { value: 'notes_or_memory', label: 'Memorized or written in plain notes/documents', score: 25 },
      { value: 'no_system', label: 'Simple easy-to-remember words with no system', score: 0 },
    ],
  },
  {
    id: 'pwd_breach_response',
    categoryId: 'password_practices',
    prompt: 'When you hear a service you use had a data breach or suspicious login alert, what do you do?',
    helpText: 'Quick rotation prevents credential stuffing attacks.',
    options: [
      { value: 'change_immediately', label: 'Change that password immediately and check similar accounts', score: 100 },
      { value: 'change_eventually', label: 'Change it later if I notice unusual activity', score: 45 },
      { value: 'ignore', label: 'Usually ignore alerts unless locked out', score: 0 },
    ],
  },

  // 2. Two-Factor Authentication (20%)
  {
    id: 'tfa_coverage',
    categoryId: 'two_factor_auth',
    prompt: 'Which of your accounts have Two-Factor Authentication (2FA) enabled?',
    helpText: '2FA adds a second verification step beyond your password.',
    options: [
      { value: 'all_supported', label: 'All important accounts (email, banking, social, cloud)', score: 100 },
      { value: 'financial_only', label: 'Only banking or financial accounts', score: 55 },
      { value: 'one_or_two', label: 'Only 1 or 2 accounts by default', score: 25 },
      { value: 'none', label: 'None — I only use passwords', score: 0 },
    ],
  },
  {
    id: 'tfa_method',
    categoryId: 'two_factor_auth',
    prompt: 'What 2FA method do you primarily rely on?',
    helpText: 'Authenticator apps and passkeys/hardware keys resist SIM-swapping.',
    options: [
      { value: 'app_or_key', label: 'Authenticator app (TOTP), passkey, or hardware security key', score: 100 },
      { value: 'sms_or_email', label: 'SMS text codes or backup email codes', score: 55 },
      { value: 'not_applicable', label: 'I do not use 2FA', score: 0 },
    ],
  },

  // 3. Social Media Privacy (20%)
  {
    id: 'social_visibility',
    categoryId: 'social_media_privacy',
    prompt: 'Who can see your posts, friend lists, and personal details on your main social profiles?',
    helpText: 'Public profiles can be scraped for impersonation or social engineering.',
    options: [
      { value: 'private_friends', label: 'Private — restricted to approved friends/connections', score: 100 },
      { value: 'mixed', label: 'Mixed — some platforms private, others public', score: 55 },
      { value: 'mostly_public', label: 'Mostly public so anyone can view my profile', score: 15 },
    ],
  },
  {
    id: 'social_indexing',
    categoryId: 'social_media_privacy',
    prompt: 'Have you restricted search engines and phone/email lookup on your social accounts?',
    helpText: 'Lookup settings control whether strangers can find you via phone number or email.',
    options: [
      { value: 'restricted', label: 'Yes — search indexing and phone/email lookup are disabled', score: 100 },
      { value: 'unsure', label: 'Not sure — I kept the default platform settings', score: 40 },
      { value: 'open', label: 'No — my profiles are searchable by phone, email, or Google', score: 10 },
    ],
  },

  // 4. Application Permissions (20%)
  {
    id: 'app_mobile_perms',
    categoryId: 'app_permissions',
    prompt: 'How do you handle permission prompts (camera, microphone, contacts, storage) when installing apps?',
    helpText: 'Granting broad permissions lets apps collect data even when unnecessary.',
    options: [
      { value: 'least_privilege', label: 'Allow only what is needed, preferably "While using the app"', score: 100 },
      { value: 'sometimes_review', label: 'Allow most prompts, occasionally review later', score: 50 },
      { value: 'allow_all', label: 'Tap "Allow" on everything to finish setup quickly', score: 10 },
    ],
  },
  {
    id: 'app_oauth_audit',
    categoryId: 'app_permissions',
    prompt: 'How often do you review third-party apps connected via "Sign in with Google / Apple / Facebook"?',
    helpText: 'Old connected apps may retain read access to your email or profile.',
    options: [
      { value: 'regular_audit', label: 'Regularly — I remove unused connected apps every few months', score: 100 },
      { value: 'rarely', label: 'Rarely — I have several old apps still connected', score: 45 },
      { value: 'never', label: 'Never — I have never checked connected third-party apps', score: 10 },
    ],
  },
  {
    id: 'app_browser_trackers',
    categoryId: 'app_permissions',
    prompt: 'Do you use browser privacy controls (tracker blocking, third-party cookie blocking, or privacy extensions)?',
    helpText: 'Controls cross-site behavioral tracking.',
    options: [
      { value: 'strict_blocking', label: 'Yes — strict tracker and third-party cookie blocking enabled', score: 100 },
      { value: 'default_browser', label: 'Standard browser defaults only', score: 50 },
      { value: 'none_disabled', label: 'No blocking; all cookies and trackers allowed', score: 10 },
    ],
  },

  // 5. Location Sharing (10%)
  {
    id: 'loc_app_access',
    categoryId: 'location_sharing',
    prompt: 'How is location access configured for apps on your phone?',
    helpText: 'Background "Always" location tracking builds a detailed movement profile.',
    options: [
      { value: 'while_using_or_never', label: '"While Using" for maps/rideshare only, "Never" for others', score: 100 },
      { value: 'some_always', label: 'Several apps have "Always" location access', score: 40 },
      { value: 'all_allowed', label: 'Location is on and allowed for most apps', score: 10 },
    ],
  },
  {
    id: 'loc_geotags',
    categoryId: 'location_sharing',
    prompt: 'Do you check or strip location metadata (geotags) before sharing photos publicly?',
    helpText: 'Photos can embed exact GPS coordinates of your home or workplace.',
    options: [
      { value: 'stripped', label: 'Yes — camera geotagging is off or stripped on upload', score: 100 },
      { value: 'sometimes', label: 'Only for sensitive locations like home', score: 60 },
      { value: 'never_checked', label: 'Never checked — photos keep full location metadata', score: 15 },
    ],
  },

  // 6. Public Wi-Fi Safety (5%)
  {
    id: 'wifi_usage',
    categoryId: 'public_wifi_safety',
    prompt: 'How do you handle sensitive tasks (banking, logins) when on public Wi-Fi (cafes, airports, hotels)?',
    helpText: 'Unencrypted or spoofed public hotspots can expose unencrypted traffic.',
    options: [
      { value: 'avoid_or_vpn', label: 'Use cellular hotspot or a trusted VPN; avoid sensitive logins', score: 100 },
      { value: 'https_only', label: 'Connect normally and rely on HTTPS websites', score: 55 },
      { value: 'auto_connect', label: 'Auto-connect to open Wi-Fi and do any task', score: 10 },
    ],
  },
  {
    id: 'wifi_autoconnect',
    categoryId: 'public_wifi_safety',
    prompt: 'Is "Auto-Join" disabled for open/public Wi-Fi networks on your devices?',
    helpText: 'Prevents your device from silently connecting to rogue hotspots.',
    options: [
      { value: 'disabled', label: 'Yes — auto-join is off and I forget public networks after use', score: 100 },
      { value: 'partial', label: 'Disabled on some devices, enabled on others', score: 50 },
      { value: 'enabled', label: 'No — my devices auto-connect to known open networks', score: 10 },
    ],
  },
];

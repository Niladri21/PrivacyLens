export const PRIVACY_CONCEPTS = [
  {
    id: '2fa',
    categoryId: 'two_factor_auth',
    keywords: ['2fa', 'two-factor', 'two factor', 'mfa', 'authenticator', 'totp', 'passkey', 'sim swap', 'sms', 'second factor', 'verification code'],
    title: 'Two-Factor Authentication (2FA) & Passkeys',
    summary:
      '2FA adds a second lock beyond your password. Authenticator apps (like Aegis, Google Authenticator, or 1Password) and passkeys stay tied to your physical device, whereas SMS codes can be hijacked if someone tricks your mobile carrier (SIM-swapping).',
    whyRisky:
      'If an attacker guesses or leaks your password, a missing or SMS-based second factor (which can be intercepted via SIM-swapping) is often the only thing standing between them and your primary email or bank.',
    example:
      'For example, in your primary email security settings, switch 2-Step Verification from "Text message" to "Authenticator app" or "Passkey", and save the printed backup codes in a safe offline folder.',
    tips: [
      'Protect your primary email first — it can reset passwords on almost every other account.',
      'Use an authenticator app or passkey instead of SMS wherever supported.',
      'Keep offline backup codes so you never get locked out if you lose your phone.',
    ],
  },
  {
    id: 'passwords',
    categoryId: 'password_practices',
    keywords: ['password', 'passphrase', 'password manager', 'reuse', 'credential stuffing', 'breach', 'login', 'credentials'],
    title: 'Password Hygiene & Credential Stuffing',
    summary:
      'Most account takeovers happen through credential stuffing: attackers take leaked email-and-password pairs from one breached site and test them automatically on banking, email, and social accounts.',
    whyRisky:
      'Reusing even a strong password means one weak website leak puts your most important accounts at risk.',
    example:
      'Instead of reusing a familiar phrase, let a password manager generate something random for each site, or use a unique 4-word passphrase like "cedar-lantern-river-94" for your master vault.',
    tips: [
      'Give your email, banking, and cloud storage completely unique passwords.',
      'Use a dedicated password manager rather than plain notes or memory.',
      'Rotate a password right away if a service reports a breach.',
    ],
  },
  {
    id: 'oauth_permissions',
    categoryId: 'app_permissions',
    keywords: ['oauth', 'third-party', 'third party', 'permission', 'permissions', 'app access', 'sign in with', 'connected apps', 'microphone', 'camera', 'contacts'],
    title: 'App Permissions & Connected OAuth Apps',
    summary:
      'Whenever you tap "Sign in with Google/Apple" or grant mobile permissions, that app receives ongoing access to parts of your account or device — often long after you stop using it.',
    whyRisky:
      'Forgotten third-party apps can retain read access to your contacts, profile, or mailbox even if that app developer is later compromised.',
    example:
      'Open your Google or Apple account → Security → "Third-party apps & services", and remove old quizzes, games, or tools you haven’t opened in months.',
    tips: [
      'Choose "While Using the App" instead of "Always" for mobile permissions.',
      'Audit connected OAuth apps every few months and revoke unused ones.',
      'Deny contact or microphone access for apps that don’t genuinely need them.',
    ],
  },
  {
    id: 'social_privacy',
    categoryId: 'social_media_privacy',
    keywords: ['social media', 'public profile', 'indexing', 'scraping', 'facebook', 'instagram', 'linkedin', 'posts', 'followers', 'friends list'],
    title: 'Social Media Visibility & Search Indexing',
    summary:
      'Public social profiles make it easy for data scrapers and scammers to collect your photos, connections, workplace, and contact details.',
    whyRisky:
      'Attackers use public personal details to craft believable phishing messages or answer security-question prompts.',
    example:
      'In your main social account’s Privacy settings, set future and past posts to "Friends only" and turn off "Allow search engines outside this platform to link to your profile."',
    tips: [
      'Limit posts, friend lists, and contact info to approved connections.',
      'Disable phone number and email address lookup.',
    ],
  },
  {
    id: 'location_geotags',
    categoryId: 'location_sharing',
    keywords: ['location', 'gps', 'geotag', 'exif', 'tracking', 'background location', 'where i am', 'photos'],
    title: 'Location Sharing & Photo Geotags',
    summary:
      'Background location access maps your daily routine, while smartphone photos can embed exact GPS coordinates inside hidden EXIF metadata.',
    whyRisky:
      'Continuous GPS sharing and unstripped photo metadata can reveal your home address, workplace, and regular schedule.',
    example:
      'On iOS or Android, open Location Privacy settings and switch shopping, weather, and social apps from "Always" to "While Using" or "Never".',
    tips: [
      'Reserve "While Using" location for maps or rideshare apps only.',
      'Turn off camera location tags or strip EXIF metadata before sharing photos.',
    ],
  },
  {
    id: 'wifi_vpn',
    categoryId: 'public_wifi_safety',
    keywords: ['wifi', 'wi-fi', 'public network', 'vpn', 'hotspot', 'auto-join', 'cafe', 'airport', 'hotel'],
    title: 'Public Wi-Fi Safety & Auto-Join',
    summary:
      'Public hotspots in cafes or airports can be spoofed with lookalike network names. Disabling Auto-Join stops your phone or laptop from connecting silently.',
    whyRisky:
      'Automatic connections to open networks can expose unencrypted metadata or route your traffic through an untrusted hotspot.',
    example:
      'When you need to check banking at an airport, switch to your phone’s cellular hotspot instead of the free open Wi-Fi, and click "Forget This Network" afterward.',
    tips: [
      'Turn off "Auto-Join" for open and public Wi-Fi networks.',
      'Use a mobile hotspot or trusted VPN for sensitive logins away from home.',
    ],
  },
  {
    id: 'trackers_cookies',
    categoryId: 'app_permissions',
    keywords: ['tracker', 'trackers', 'cookie', 'cookies', 'browser', 'fingerprinting', 'ads', 'browsing'],
    title: 'Browser Trackers & Third-Party Cookies',
    summary:
      'Third-party cookies and tracking scripts follow your visits across different sites to build an advertising and behavioral profile.',
    whyRisky:
      'Cross-site tracking quietly aggregates your interests, health searches, and shopping habits across dozens of data brokers.',
    example:
      'In your browser’s Privacy & Security settings, switch Tracking Prevention to "Strict" or enable "Block third-party cookies."',
    tips: [
      'Enable strict tracker and third-party cookie blocking in your browser.',
      'Periodically clear cookies for sites you rarely use.',
    ],
  },
  {
    id: 'phishing',
    categoryId: null,
    keywords: ['phishing', 'scam', 'social engineering', 'suspicious link', 'spoof', 'fake email', 'text scam'],
    title: 'Phishing & Social Engineering',
    summary:
      'Phishing messages create fake urgency ("your account will be locked in 2 hours") to rush you into clicking a lookalike login page or sharing a verification code.',
    whyRisky:
      'Even strong passwords and 2FA can be bypassed if you are tricked into typing them into a fake site.',
    example:
      'If you get an urgent bank alert by text or email, ignore the link and open your bank’s official app or type its website address yourself.',
    tips: [
      'Open sensitive accounts from your own bookmarks instead of email or SMS links.',
      'Never share one-time codes with anyone who calls or texts you.',
    ],
  },
];

export const CATEGORY_TO_CONCEPT = {
  password_practices: 'passwords',
  two_factor_auth: '2fa',
  social_media_privacy: 'social_privacy',
  app_permissions: 'oauth_permissions',
  location_sharing: 'location_geotags',
  public_wifi_safety: 'wifi_vpn',
};

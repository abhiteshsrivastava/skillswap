export const APP_CONFIG = {
  appName: 'SkillSwap',
  tagline: 'Peer Skill Exchange & Time-Credit Platform',
  // Student roll number displayed on the landing page
  rollNumber: '2601070064',
  // Optional explicit live URL; when empty, automatically uses window.location.origin when deployed online
  deployedUrl: '',
  startingCredits: 10,
  maxActiveBookings: 3,
  cancellationWindowMs: 2 * 60 * 60 * 1000, // 2 hours
  storageKey: 'skillswap_state_v1',
  themeStorageKey: 'skillswap_theme_v1',
  rollStorageKey: 'skillswap_roll_number_v1',
  deployedUrlStorageKey: 'skillswap_deployed_url_v1',
};

export const CATEGORIES = [
  'Programming',
  'Design',
  'Music',
  'Languages',
  'Academics',
  'Career & Writing',
];

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const DURATIONS = [30, 60];

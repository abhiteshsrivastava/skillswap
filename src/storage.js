import { APP_CONFIG } from './config.js';
import { createSeedState } from './engine.js';

function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadState() {
  const storage = getStorage();
  if (!storage) {
    return createSeedState(Date.now());
  }
  try {
    const raw = storage.getItem(APP_CONFIG.storageKey);
    if (!raw) {
      const seeded = createSeedState(Date.now());
      saveState(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.ledger)
    ) {
      const seeded = createSeedState(Date.now());
      saveState(seeded);
      return seeded;
    }
    return parsed;
  } catch {
    const seeded = createSeedState(Date.now());
    saveState(seeded);
    return seeded;
  }
}

export function saveState(state) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(APP_CONFIG.storageKey, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetDemoState() {
  const seeded = createSeedState(Date.now());
  saveState(seeded);
  return seeded;
}

export function loadTheme() {
  const storage = getStorage();
  if (!storage) return 'light';
  const saved = storage.getItem(APP_CONFIG.themeStorageKey);
  return saved === 'dark' ? 'dark' : 'light';
}

export function saveTheme(theme) {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(APP_CONFIG.themeStorageKey, theme);
}

export function loadRollNumber() {
  if (APP_CONFIG.rollNumber && APP_CONFIG.rollNumber !== 'ROLL-NO-PENDING') {
    return APP_CONFIG.rollNumber;
  }
  const storage = getStorage();
  if (!storage) return APP_CONFIG.rollNumber;
  return storage.getItem(APP_CONFIG.rollStorageKey) || APP_CONFIG.rollNumber;
}

export function saveRollNumber(roll) {
  const storage = getStorage();
  if (!storage) return;
  const cleaned = String(roll || '').trim();
  if (cleaned) {
    storage.setItem(APP_CONFIG.rollStorageKey, cleaned);
  } else {
    storage.removeItem(APP_CONFIG.rollStorageKey);
  }
}

export function loadDeployedUrl() {
  if (APP_CONFIG.deployedUrl && APP_CONFIG.deployedUrl.trim()) {
    return APP_CONFIG.deployedUrl.trim();
  }
  try {
    const loc = window?.location;
    if (
      loc &&
      (loc.protocol === 'https:' || loc.protocol === 'http:') &&
      loc.hostname !== 'localhost' &&
      loc.hostname !== '127.0.0.1'
    ) {
      const cleanPath = (loc.pathname || '/').replace(/\/index\.html$/, '');
      return `${loc.origin}${cleanPath}`;
    }
  } catch {
    // ignore in non-browser contexts
  }
  const storage = getStorage();
  if (!storage) return '';
  return storage.getItem(APP_CONFIG.deployedUrlStorageKey) || '';
}

export function saveDeployedUrl(url) {
  const storage = getStorage();
  if (!storage) return;
  const cleaned = String(url || '').trim();
  if (cleaned) {
    storage.setItem(APP_CONFIG.deployedUrlStorageKey, cleaned);
  } else {
    storage.removeItem(APP_CONFIG.deployedUrlStorageKey);
  }
}

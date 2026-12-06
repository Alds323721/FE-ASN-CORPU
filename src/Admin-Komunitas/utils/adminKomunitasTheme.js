import { useSyncExternalStore } from 'react';

export const ADMIN_KOMUNITAS_THEME_STORAGE_KEY = 'admin_komunitas_theme';

const VALID_THEMES = new Set(['light', 'dark']);
const listeners = new Set();

let storageListenerRegistered = false;

const normalizeTheme = (value) => (VALID_THEMES.has(value) ? value : 'light');

export const getAdminKomunitasTheme = () => {
  if (typeof window === 'undefined') return 'light';
  try {
    return normalizeTheme(window.localStorage.getItem(ADMIN_KOMUNITAS_THEME_STORAGE_KEY));
  } catch {
    return 'light';
  }
};

const notifyListeners = () => {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore individual subscriber notification errors
    }
  });
};

const ensureStorageListener = () => {
  if (storageListenerRegistered || typeof window === 'undefined') return;
  storageListenerRegistered = true;
  window.addEventListener('storage', (event) => {
    if (event.key === ADMIN_KOMUNITAS_THEME_STORAGE_KEY || event.key === null) {
      notifyListeners();
    }
  });
};

export const setAdminKomunitasTheme = (nextTheme) => {
  const normalized = normalizeTheme(nextTheme);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ADMIN_KOMUNITAS_THEME_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }
  notifyListeners();
  return normalized;
};

export const toggleAdminKomunitasTheme = () => {
  const next = getAdminKomunitasTheme() === 'dark' ? 'light' : 'dark';
  return setAdminKomunitasTheme(next);
};

const subscribe = (listener) => {
  ensureStorageListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useAdminKomunitasTheme = () => {
  const theme = useSyncExternalStore(subscribe, getAdminKomunitasTheme, () => 'light');

  return {
    theme,
    isDark: theme === 'dark',
    isLight: theme === 'light',
    setTheme: setAdminKomunitasTheme,
    toggleTheme: toggleAdminKomunitasTheme,
  };
};

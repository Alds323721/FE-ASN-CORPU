import { useSyncExternalStore } from 'react';

export const ADMIN_BKPSDM_THEME_STORAGE_KEY = 'admin_bkpsdm_theme';

const VALID_THEMES = new Set(['dark', 'light']);
const listeners = new Set();

let storageListenerRegistered = false;

const normalizeTheme = (value) => (VALID_THEMES.has(value) ? value : 'dark');

export const getAdminBkpsdmTheme = () => {
  if (typeof window === 'undefined') return 'dark';
  try {
    return normalizeTheme(window.localStorage.getItem(ADMIN_BKPSDM_THEME_STORAGE_KEY));
  } catch {
    return 'dark';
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
    if (event.key === ADMIN_BKPSDM_THEME_STORAGE_KEY || event.key === null) {
      notifyListeners();
    }
  });
};

export const setAdminBkpsdmTheme = (nextTheme) => {
  const normalized = normalizeTheme(nextTheme);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ADMIN_BKPSDM_THEME_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }
  notifyListeners();
  return normalized;
};

export const toggleAdminBkpsdmTheme = () => {
  const next = getAdminBkpsdmTheme() === 'light' ? 'dark' : 'light';
  return setAdminBkpsdmTheme(next);
};

const subscribe = (listener) => {
  ensureStorageListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useAdminBkpsdmTheme = () => {
  const theme = useSyncExternalStore(subscribe, getAdminBkpsdmTheme, () => 'dark');

  return {
    theme,
    isLight: theme === 'light',
    isDark: theme === 'dark',
    setTheme: setAdminBkpsdmTheme,
    toggleTheme: toggleAdminBkpsdmTheme,
  };
};

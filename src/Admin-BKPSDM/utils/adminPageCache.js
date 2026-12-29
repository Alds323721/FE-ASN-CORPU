import { getActiveRole, getUser } from '../../utils/auth';

const pageCache = new Map();
const MAX_CACHE_AGE_MS = 60 * 1000;

const isTestEnvironment = () => {
  try {
    return import.meta?.env?.MODE === 'test' || Boolean(import.meta?.env?.VITEST);
  } catch {
    return false;
  }
};

const getScopedKey = (key) => {
  const user = getUser();
  const identity = user?.pengguna_id || user?.nip || 'anon';
  const role = getActiveRole() || 'none';
  return `${identity}:${role}:${key}`;
};

/**
 * Mengambil snapshot data halaman Admin BKPSDM dari cache memori sesi
 * agar perpindahan antarmenu tidak menampilkan skeleton penuh berulang kali.
 */
export const getCachedAdminData = (key, maxAgeMs = MAX_CACHE_AGE_MS) => {
  if (isTestEnvironment()) return null;
  const entry = pageCache.get(getScopedKey(key));
  if (!entry) return null;
  if (Date.now() - entry.timestamp > maxAgeMs) {
    pageCache.delete(getScopedKey(key));
    return null;
  }
  return entry.data;
};

/**
 * Menyimpan snapshot data halaman Admin BKPSDM ke cache memori sesi.
 */
export const setCachedAdminData = (key, data) => {
  if (isTestEnvironment()) return;
  pageCache.set(getScopedKey(key), {
    data,
    timestamp: Date.now(),
  });
};

/**
 * Menghapus sebagian atau seluruh cache Admin BKPSDM (mis. saat mutasi data atau logout).
 */
export const clearAdminPageCache = (keyPrefix) => {
  if (isTestEnvironment()) return;
  if (!keyPrefix) {
    pageCache.clear();
    return;
  }
  const user = getUser();
  const identity = user?.pengguna_id || user?.nip || 'anon';
  const role = getActiveRole() || 'none';
  const prefix = `${identity}:${role}:${keyPrefix}`;
  for (const existingKey of pageCache.keys()) {
    if (existingKey.startsWith(prefix)) {
      pageCache.delete(existingKey);
    }
  }
};

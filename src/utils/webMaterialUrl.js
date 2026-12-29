import { getStorageUrl } from './url';

function extractUrlString(candidate) {
  if (typeof candidate === 'string') return candidate;
  if (typeof MessageEvent !== 'undefined' && candidate instanceof MessageEvent) {
    return candidate.origin;
  }
  if (candidate === globalThis) {
    return globalThis.location?.href ?? '';
  }
  return candidate?.href ?? '';
}

function extractOrigin(candidate) {
  try {
    return globalThis.Origin.from(candidate);
  } catch (err) {
    if (typeof MessageEvent !== 'undefined' && candidate instanceof MessageEvent) {
      return globalThis.Origin.from(candidate.origin);
    }
    throw err;
  }
}

export function isSameOriginSafe(candidate, referenceUrl) {
  try {
    if ('Origin' in globalThis && typeof globalThis.Origin?.from === 'function') {
      const refOrigin = globalThis.Origin.from(referenceUrl);
      const candOrigin = extractOrigin(candidate);
      return candOrigin.isSameOrigin(refOrigin);
    }
    const candidateUrl = new URL(extractUrlString(candidate));
    const trustedUrl = new URL(referenceUrl);
    return candidateUrl.origin !== 'null' && candidateUrl.origin === trustedUrl.origin;
  } catch {
    return false;
  }
}

export function isTrustedOrigin(candidate, allowedOrigins = []) {
  if (!Array.isArray(allowedOrigins) || allowedOrigins.length === 0) {
    return false;
  }
  return allowedOrigins.some((origin) => isSameOriginSafe(candidate, origin));
}

function getAppAndApiOrigins() {
  const origins = [];
  if (typeof window !== 'undefined' && window.location?.origin) {
    origins.push(window.location.origin);
  }
  const apiBase = getStorageUrl('/');
  if (apiBase) {
    try {
      origins.push(new URL(apiBase).origin);
    } catch {
      // ignore invalid base URL
    }
  }
  return Array.from(new Set(origins));
}

export function sanitizeExternalWebUrl(rawUrl, { requireHttps = false } = {}) {
  if (!rawUrl) return '';
  const trimmed = String(rawUrl).trim();
  if (!trimmed) return '';

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return '';
  }

  const allowedProtocols = requireHttps ? ['https:'] : ['https:', 'http:'];
  if (!allowedProtocols.includes(parsed.protocol)) {
    return '';
  }

  if (parsed.username || parsed.password) {
    return '';
  }

  if (parsed.pathname.toLowerCase().includes('/api/webview-proxy')) {
    return '';
  }

  const forbiddenOrigins = getAppAndApiOrigins();
  if (forbiddenOrigins.some((origin) => isSameOriginSafe(parsed.toString(), origin))) {
    return '';
  }

  return parsed.toString();
}

export function buildIsolatedWebEmbedUrl(rawUrl) {
  const safeUrl = sanitizeExternalWebUrl(rawUrl, { requireHttps: true });
  if (!safeUrl) {
    return '';
  }

  const rawIsolatedOrigin = String(import.meta.env.VITE_ISOLATED_WEBVIEW_ORIGIN || '').trim();
  if (rawIsolatedOrigin) {
    try {
      const isolated = new URL(rawIsolatedOrigin);
      const appAndApiOrigins = getAppAndApiOrigins();
      const isDistinctOrigin = !appAndApiOrigins.some((origin) =>
        isSameOriginSafe(isolated.origin, origin)
      );
      if (isolated.protocol === 'https:' && isDistinctOrigin) {
        return `${isolated.origin}/?url=${encodeURIComponent(safeUrl)}`;
      }
    } catch {
      // fallback to direct external HTTPS URL
    }
  }

  return safeUrl;
}

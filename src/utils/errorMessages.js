const TECHNICAL_ERROR_PATTERN =
  /SQLSTATE|QueryException|PDOException|Connection:\s*(mysql|pgsql|sqlite|sqlsrv)|insert\s+into\s+`|update\s+`|delete\s+from\s+|select\s+.+\s+from\s+|Out\s+of\s+range\s+value|Integrity\s+constraint\s+violation|Duplicate\s+entry|Data\s+too\s+long|right\s+truncated/i;

export function sanitizeUserMessage(message, fallback) {
  const text = typeof message === 'string' ? message.trim() : '';
  if (!text) return fallback;

  if (/SQLSTATE\[22003\]|Out\s+of\s+range\s+value/i.test(text)) {
    return 'Nilai angka yang dimasukkan terlalu besar atau melebihi batas yang diperbolehkan. Silakan periksa kembali isian angka Anda.';
  }

  if (/SQLSTATE\[22001\]|Data\s+too\s+long|right\s+truncated/i.test(text)) {
    return 'Teks yang dimasukkan terlalu panjang. Silakan persingkat isian Anda.';
  }

  if (/SQLSTATE\[23000\]|Integrity\s+constraint\s+violation|Duplicate\s+entry/i.test(text)) {
    return 'Data tidak dapat disimpan karena bertentangan dengan data yang sudah ada atau masih terkait dengan data lain. Silakan periksa kembali isian Anda.';
  }

  if (TECHNICAL_ERROR_PATTERN.test(text)) {
    return fallback;
  }

  return text;
}

export function getFriendlyErrorMessage(
  error,
  fallback = 'Maaf, terjadi kendala saat memproses permintaan Anda. Silakan coba kembali beberapa saat lagi.'
) {
  const responseData = error?.response?.data;
  if (responseData?.errors && typeof responseData.errors === 'object') {
    const firstErrors = Object.values(responseData.errors)
      .flat()
      .filter((item) => typeof item === 'string' && item.trim())
      .map((item) => sanitizeUserMessage(item, fallback));
    if (firstErrors.length > 0) {
      return [...new Set(firstErrors)].join('\n');
    }
  }

  if (typeof responseData?.message === 'string' && responseData.message.trim()) {
    return sanitizeUserMessage(responseData.message, fallback);
  }

  return fallback;
}

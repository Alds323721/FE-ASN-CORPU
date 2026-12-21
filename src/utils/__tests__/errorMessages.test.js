import { describe, it, expect } from 'vitest';
import { getFriendlyErrorMessage, sanitizeUserMessage } from '../errorMessages';

describe('errorMessages helper', () => {
  it('replaces SQLSTATE[22003] numeric out of range leaks with friendly Indonesian guidance', () => {
    const rawSql =
      "SQLSTATE[22003]: Numeric value out of range: 1264 Out of range value for column 'durasi_menit' at row 1 (Connection: mysql, Host: 127.0.0.1, Port: 3306, Database: asn_corpu, SQL: insert into `materi` values (12, 15000000000))";

    const msg = getFriendlyErrorMessage({ response: { data: { message: rawSql } } });
    expect(msg).not.toMatch(/SQLSTATE|mysql|asn_corpu|insert into|durasi_menit/i);
    expect(msg).toContain('Nilai angka yang dimasukkan terlalu besar');
  });

  it('replaces SQLSTATE[22001] and SQLSTATE[23000] leaks with friendly Indonesian messages', () => {
    expect(sanitizeUserMessage('SQLSTATE[22001]: String data, right truncated', 'fallback')).toContain(
      'Teks yang dimasukkan terlalu panjang'
    );
    expect(sanitizeUserMessage('SQLSTATE[23000]: Integrity constraint violation: Duplicate entry', 'fallback')).toContain(
      'bertentangan dengan data yang sudah ada'
    );
  });

  it('falls back to caller message for any other raw SQL or query error', () => {
    const fallback = 'Maaf, terjadi kendala saat mengunggah materi pembelajaran.';
    expect(sanitizeUserMessage('QueryException: Connection: mysql SQL: select * from users', fallback)).toBe(fallback);
  });

  it('preserves friendly backend validation errors from errors bag and normal messages', () => {
    const err = {
      response: {
        data: {
          message: 'The given data was invalid.',
          errors: {
            durasi_menit: ['Estimasi durasi belajar maksimal 10.080 menit (7 hari). Silakan masukkan nilai yang lebih kecil.'],
          },
        },
      },
    };
    expect(getFriendlyErrorMessage(err)).toBe(
      'Estimasi durasi belajar maksimal 10.080 menit (7 hari). Silakan masukkan nilai yang lebih kecil.'
    );
    expect(
      getFriendlyErrorMessage({ response: { data: { message: 'Berkas PDF wajib diunggah.' } } })
    ).toBe('Berkas PDF wajib diunggah.');
  });
});

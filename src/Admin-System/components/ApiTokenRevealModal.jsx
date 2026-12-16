import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, Check, Copy, KeyRound, Terminal, X } from 'lucide-react';
import api from '../../api/axios';

const legacyCopy = (text) => {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
};

const ApiTokenRevealModal = ({
  isOpen,
  client = null,
  plainToken = '',
  isRegenerated = false,
  onClose,
}) => {
  const dialogRef = useRef(null);
  const titleId = useId();
  const tokenBlockId = useId();
  const curlBlockId = useId();

  const [tokenCopyState, setTokenCopyState] = useState('idle'); // 'idle' | 'copied' | 'failed'
  const [curlCopyState, setCurlCopyState] = useState('idle');
  const tokenTimerRef = useRef(null);
  const curlTimerRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && plainToken) {
      setTokenCopyState('idle');
      setCurlCopyState('idle');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, plainToken]);

  useEffect(() => {
    return () => {
      clearTimeout(tokenTimerRef.current);
      clearTimeout(curlTimerRef.current);
    };
  }, []);

  const handleCloseEvent = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    if (onClose) {
      onClose();
    }
  };

  const apiBaseUrl = (api?.defaults?.baseURL || 'http://localhost:8000/api').replace(/\/$/, '');
  const curlCommand = `curl -H "Authorization: Bearer ${plainToken}" "${apiBaseUrl}/integration/ping"`;

  const handleCopyText = async (text, setStatus, timerRef) => {
    if (!text) return;
    clearTimeout(timerRef.current);
    setStatus('idle');

    let ok = false;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      } else {
        ok = legacyCopy(text);
      }
    } catch {
      ok = legacyCopy(text);
    }

    setStatus(ok ? 'copied' : 'failed');
    timerRef.current = setTimeout(() => setStatus('idle'), 2200);
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="closerequest"
      aria-labelledby={titleId}
      onClose={handleCloseEvent}
      className="root-native-dialog"
    >
      {plainToken && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-h-[88dvh] flex flex-col overflow-hidden text-slate-800">
          {/* Header */}
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-white">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 id={titleId} className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  {isRegenerated ? 'Token API Baru Diterbitkan' : 'Client API Berhasil Didaftarkan'}
                </h1>
                <p className="text-xs text-slate-600 truncate">
                  {client?.nama_aplikasi || 'Aplikasi Client'}{' '}
                  {client?.kode_aplikasi ? (
                    <span className="font-mono text-slate-700">({client.kode_aplikasi})</span>
                  ) : null}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Tutup jendela token API"
              className="min-w-11 min-h-11 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-sm">
            {/* Peringatan Sekali Tampil */}
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-2.5 text-xs leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold">Simpan token ini sekarang.</p>
                <p className="mt-0.5 text-amber-900">
                  Demi keamanan, sistem hanya menyimpan hash SHA-256. Plaintext token tidak akan ditampilkan kembali setelah jendela ini ditutup.
                </p>
              </div>
            </div>

            {/* Kotak Plaintext Token */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                  Bearer Token Aplikasi Client
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyText(plainToken, setTokenCopyState, tokenTimerRef)}
                    className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  >
                    {tokenCopyState === 'copied' ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{tokenCopyState === 'copied' ? 'Tersalin' : 'Salin Token'}</span>
                  </button>
                  <span role="status" className="text-xs font-medium text-emerald-700">
                    {tokenCopyState === 'copied'
                      ? 'Token disalin ke papan klip'
                      : tokenCopyState === 'failed'
                      ? 'Gagal menyalin token'
                      : ''}
                  </span>
                </div>
              </div>

              <pre className="p-3.5 rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs break-all whitespace-pre-wrap select-all border border-slate-800">
                <code id={tokenBlockId}>{plainToken}</code>
              </pre>
            </div>

            {/* Contoh Pemanggilan cURL */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  <span>Contoh Uji Koneksi (cURL)</span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyText(curlCommand, setCurlCopyState, curlTimerRef)}
                    className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  >
                    {curlCopyState === 'copied' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{curlCopyState === 'copied' ? 'Tersalin' : 'Salin cURL'}</span>
                  </button>
                  <span role="status" className="text-xs font-medium text-emerald-700">
                    {curlCopyState === 'copied'
                      ? 'Perintah cURL disalin'
                      : curlCopyState === 'failed'
                      ? 'Gagal menyalin perintah'
                      : ''}
                  </span>
                </div>
              </div>

              <pre className="p-3.5 rounded-xl bg-slate-50 text-slate-800 font-mono text-xs break-all whitespace-pre-wrap border border-slate-200 select-all">
                <code id={curlBlockId}>{curlCommand}</code>
              </pre>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end">
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="min-h-11 px-5 py-2 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Saya Sudah Menyimpan Token
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
};

export default ApiTokenRevealModal;

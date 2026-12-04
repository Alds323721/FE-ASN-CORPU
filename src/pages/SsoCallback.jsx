import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import api from '../api/axios';
import { setAuth } from '../utils/auth';

const ssoCallbackRequests = new Map();

export function resetSsoCallbackCache() {
  ssoCallbackRequests.clear();
}

export default function SsoCallback({ onLoginSuccess, onBackToHome }) {
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error');
    const oauthErrorDescription = params.get('error_description');
    const code = params.get('code');
    const state = params.get('state');

    if (oauthError) {
      setStatus('error');
      setErrorMessage(
        oauthErrorDescription
          ? `Autentikasi SSO dibatalkan atau gagal: ${oauthErrorDescription}`
          : 'Autentikasi SSO dibatalkan atau ditolak oleh server SANG BULELENG.'
      );
      return;
    }

    if (!code || !state) {
      setStatus('error');
      setErrorMessage('Parameter otorisasi SSO (code/state) tidak ditemukan. Silakan ulangi login dari beranda.');
      return;
    }

    const requestKey = `${code}:${state}`;
    let requestPromise = ssoCallbackRequests.get(requestKey);
    if (!requestPromise) {
      requestPromise = api.post('/sso/callback', { code, state }).then((res) => res.data);
      ssoCallbackRequests.set(requestKey, requestPromise);
    }

    requestPromise
      .then((data) => {
        if (cancelled) return;
        if (!data?.access_token || !data?.user) {
          setStatus('error');
          setErrorMessage('Respons autentikasi SSO dari server tidak lengkap.');
          return;
        }

        setAuth(data.access_token, data.user, data.auth_source || 'sso');
        if (typeof onLoginSuccess === 'function') {
          onLoginSuccess();
        } else {
          window.location.replace('/dashboard');
        }
      })
      .catch((err) => {
        if (cancelled) return;
        const msg =
          err?.response?.data?.message ||
          'Gagal memverifikasi login SSO SANG BULELENG. Silakan coba kembali.';
        setStatus('error');
        setErrorMessage(msg);
      });

    return () => {
      cancelled = true;
    };
  }, [onLoginSuccess]);

  const handleBack = () => {
    if (typeof onBackToHome === 'function') {
      onBackToHome();
    } else {
      window.location.assign('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#E8EDF4] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-6 sm:p-8 text-center">
        {status === 'loading' ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1D315F] text-white flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-[#3FCDC1]" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-2 text-[#1D315F] font-bold text-lg">
              <Loader2 className="w-5 h-5 animate-spin text-[#006A63]" aria-hidden="true" />
              <h1>Memverifikasi Sesi SSO</h1>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sedang menghubungkan akun SSO SANG BULELENG Anda ke platform ASN CORPU. Mohon tunggu sebentar.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-center">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-lg font-bold text-[#1D315F]">Login SSO Tidak Berhasil</h1>
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3 w-full leading-relaxed">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={handleBack}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#1D315F] text-white font-semibold text-sm hover:bg-[#152747] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D315F] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Kembali ke Beranda
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

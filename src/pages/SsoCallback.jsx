import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import api from '../api/axios';
import { isAuthenticated, setAuth } from '../utils/auth';

const SSO_AUTO_LAUNCH_KEY = 'sso_auto_launch_ts';
const SSO_LOOP_GUARD_MS = 15_000;

const ssoCallbackRequests = new Map();
const ssoLoginUrlRequests = new Map();

export function resetSsoCallbackCache() {
  ssoCallbackRequests.clear();
  ssoLoginUrlRequests.clear();
}

function parseOAuthParams() {
  const searchParams = new URLSearchParams(window.location.search || '');
  const rawHash = window.location.hash || '';
  const strippedHash = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const hashQuery = strippedHash.includes('?')
    ? strippedHash.slice(strippedHash.indexOf('?') + 1)
    : strippedHash;
  const hashParams = new URLSearchParams(hashQuery.includes('=') ? hashQuery : '');

  return {
    oauthError: searchParams.get('error') || hashParams.get('error'),
    oauthErrorDescription: searchParams.get('error_description') || hashParams.get('error_description'),
    code: searchParams.get('code') || hashParams.get('code'),
    state: searchParams.get('state') || hashParams.get('state'),
  };
}

export default function SsoCallback({ mode = 'callback', onLoginSuccess, onBackToHome }) {
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    const { oauthError, oauthErrorDescription, code, state } = parseOAuthParams();

    if (oauthError) {
      sessionStorage.removeItem(SSO_AUTO_LAUNCH_KEY);
      setStatus('error');
      setErrorMessage(
        oauthErrorDescription
          ? `Autentikasi SSO dibatalkan atau gagal: ${oauthErrorDescription}`
          : 'Autentikasi SSO dibatalkan atau ditolak oleh layanan SANG BULELENG.'
      );
      return;
    }

    if (mode !== 'launch' && code && state) {
      sessionStorage.removeItem(SSO_AUTO_LAUNCH_KEY);
      setStatus('loading');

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
            setErrorMessage('Data masuk SSO yang diterima tidak lengkap. Silakan coba kembali.');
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
            'Gagal memverifikasi sesi masuk SSO SANG BULELENG. Silakan coba kembali.';
          setStatus('error');
          setErrorMessage(msg);
        });

      return () => {
        cancelled = true;
      };
    }

    if (isAuthenticated()) {
      if (typeof onLoginSuccess === 'function') {
        onLoginSuccess();
      } else {
        window.location.replace('/dashboard');
      }
      return;
    }

    const launchKey = `launch:${mode}:${window.location.pathname}`;
    let launchPromise = ssoLoginUrlRequests.get(launchKey);

    if (!launchPromise) {
      const lastLaunchRaw = sessionStorage.getItem(SSO_AUTO_LAUNCH_KEY);
      const lastLaunchTs = lastLaunchRaw ? Number(lastLaunchRaw) : 0;
      if (lastLaunchTs > 0 && Date.now() - lastLaunchTs < SSO_LOOP_GUARD_MS) {
        setStatus('error');
        setErrorMessage(
          'Sesi masuk SSO tidak valid atau sudah kedaluwarsa. Silakan ulangi masuk dari beranda.'
        );
        return;
      }

      sessionStorage.setItem(SSO_AUTO_LAUNCH_KEY, String(Date.now()));
      launchPromise = api.get('/sso/login-url').then((res) => res.data);
      ssoLoginUrlRequests.set(launchKey, launchPromise);
    }

    setStatus('redirecting');

    launchPromise
      .then((data) => {
        if (cancelled) return;
        if (!data?.url) {
          sessionStorage.removeItem(SSO_AUTO_LAUNCH_KEY);
          ssoLoginUrlRequests.delete(launchKey);
          setStatus('error');
          setErrorMessage('Tautan masuk SSO sedang tidak tersedia. Silakan ulangi masuk dari beranda.');
          return;
        }
        window.location.replace(data.url);
      })
      .catch((err) => {
        if (cancelled) return;
        sessionStorage.removeItem(SSO_AUTO_LAUNCH_KEY);
        ssoLoginUrlRequests.delete(launchKey);
        const msg =
          err?.response?.data?.message ||
          'Layanan SSO belum dapat diakses saat ini. Silakan ulangi masuk dari beranda.';
        setStatus('error');
        setErrorMessage(msg);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, onLoginSuccess]);

  const handleRetrySsoLogin = async () => {
    sessionStorage.removeItem(SSO_AUTO_LAUNCH_KEY);
    ssoLoginUrlRequests.clear();
    setErrorMessage('');
    setStatus('redirecting');

    try {
      sessionStorage.setItem(SSO_AUTO_LAUNCH_KEY, String(Date.now()));
      const res = await api.get('/sso/login-url');
      const targetUrl = res?.data?.url;
      if (!targetUrl) {
        throw new Error('Tautan masuk SSO tidak tersedia.');
      }
      window.location.replace(targetUrl);
    } catch (err) {
      sessionStorage.removeItem(SSO_AUTO_LAUNCH_KEY);
      const msg =
        err?.response?.data?.message ||
        'Layanan SSO belum dapat diakses saat ini. Silakan ulangi login dari beranda.';
      setStatus('error');
      setErrorMessage(msg);
    }
  };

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
        {status === 'loading' || status === 'redirecting' ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1D315F] text-white flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-[#3FCDC1]" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-2 text-[#1D315F] font-bold text-lg">
              <Loader2 className="w-5 h-5 animate-spin text-[#006A63]" aria-hidden="true" />
              <h1>
                {status === 'redirecting'
                  ? 'Mengarahkan ke SSO SANG BULELENG...'
                  : 'Memverifikasi Sesi SSO'}
              </h1>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {status === 'redirecting'
                ? 'Menghubungkan ke portal autentikasi SANG BULELENG. Mohon tunggu sebentar.'
                : 'Sedang menghubungkan akun SSO SANG BULELENG Anda ke Buleleng ASN Corpu. Mohon tunggu sebentar.'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-center">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-lg font-bold text-[#1D315F]">Masuk SSO Tidak Berhasil</h1>
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3 w-full leading-relaxed">
              {errorMessage}
            </p>
            <div className="w-full flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleRetrySsoLogin}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#1D315F] text-white font-semibold text-sm hover:bg-[#152747] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D315F] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4 text-[#3FCDC1]" aria-hidden="true" />
                Coba Masuk SSO Lagi
              </button>
              <button
                type="button"
                onClick={handleBack}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-white text-slate-700 border border-slate-300 font-semibold text-sm hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D315F] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Kembali ke Beranda
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

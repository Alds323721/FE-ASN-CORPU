import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { setAuth } from '../../utils/auth';
import logoImg from '../../assets/logo-pemkab-buleleng.webp';
import asnCorpuLogo from '../../assets/ASN-CORPU-logo.webp';
import { PasswordRequirementsList, validatePasswordStrict } from '../../components/PasswordRequirements';
import ReCaptcha from '../../components/ReCaptcha';
import {
  Clock,
  ChevronRight,
  Eye,
  EyeOff,
  User,
  Lock,
  Check,
  Mail,
  ShieldCheck,
  KeyRound,
  Loader2,
  AlertCircle
} from 'lucide-react';

export default function AuthModal({
  showAuth,
  setShowAuth,
  onLogin
}) {
  const [nip, setNip] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loginErrorType, setLoginErrorType] = useState('');
  const [loading, setLoading] = useState(false);
  const [ssoLoading, setSsoLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetStep, setResetStep] = useState('email');
  const [resetUniqueId, setResetUniqueId] = useState('');
  const [resetNip, setResetNip] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetErrorType, setResetErrorType] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
  const [serverMessage, setServerMessage] = useState('');
  const [resendCountdown, setResendCountdown] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const [lockoutCountdown, setLockoutCountdown] = useState(0);
  const [otpLockoutCountdown, setOtpLockoutCountdown] = useState(0);
  const [remainingAttempts, setRemainingAttempts] = useState(null);
  const [loginCaptchaToken, setLoginCaptchaToken] = useState('');
  const loginRecaptchaRef = useRef(null);
  const [resetCaptchaToken, setResetCaptchaToken] = useState('');
  const resetRecaptchaRef = useRef(null);
  const [nipCheckLoading, setNipCheckLoading] = useState(false);
  const [nipInfo, setNipInfo] = useState(null);
  const [nipLookupError, setNipLookupError] = useState('');

  useEffect(() => {
    const savedLockoutUntil = sessionStorage.getItem('bkpsdm_login_lockout_until');
    if (savedLockoutUntil) {
      const remaining = Math.ceil((parseInt(savedLockoutUntil, 10) - Date.now()) / 1000);
      if (remaining > 0) {
        setLockoutCountdown(remaining);
      } else {
        sessionStorage.removeItem('bkpsdm_login_lockout_until');
      }
    }

    // Bersihkan legacy un-scoped OTP lockout jika ada
    sessionStorage.removeItem('bkpsdm_otp_lockout_until');
  }, []);

  // Sinkronisasi status lockout / cooldown lupa kata sandi berbasis sesi / cookie browser
  useEffect(() => {
    const savedCooldownUntil = sessionStorage.getItem('bkpsdm_session_forgot_cooldown_until');
    if (savedCooldownUntil) {
      const remaining = Math.ceil((parseInt(savedCooldownUntil, 10) - Date.now()) / 1000);
      if (remaining > 0) {
        setOtpLockoutCountdown(remaining);
      } else {
        sessionStorage.removeItem('bkpsdm_session_forgot_cooldown_until');
        setOtpLockoutCountdown(0);
      }
    } else {
      setOtpLockoutCountdown(0);
    }
  }, []);

  useEffect(() => {
    let timer;
    if (lockoutCountdown > 0) {
      timer = setTimeout(() => {
        setLockoutCountdown((prev) => {
          if (prev <= 1) {
            sessionStorage.removeItem('bkpsdm_login_lockout_until');
            setRemainingAttempts(null);
            setError('');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [lockoutCountdown]);

  useEffect(() => {
    let timer;
    if (otpLockoutCountdown > 0) {
      timer = setTimeout(() => {
        setOtpLockoutCountdown((prev) => {
          if (prev <= 1) {
            sessionStorage.removeItem('bkpsdm_session_forgot_cooldown_until');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [otpLockoutCountdown]);

  const formatCountdown = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  useEffect(() => {
    let timer;
    if (resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown((prev) => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const fetchNipData = async (targetNip) => {
    const cleanedNip = (targetNip || '').trim();
    if (!cleanedNip || cleanedNip.length < 5) {
      setNipInfo(null);
      setNipLookupError('');
      return;
    }

    setNipCheckLoading(true);
    setNipLookupError('');
    try {
      const res = await api.post('/forgot-password/check-nip', { nip: cleanedNip });
      if (res.data?.status === 'success') {
        setNipInfo({
          nip: res.data.nip,
          nama_lengkap: res.data.nama_lengkap,
          has_email: Boolean(res.data.has_email),
          masked_email: res.data.masked_email,
        });
        setNipLookupError('');
      }
    } catch (err) {
      setNipInfo(null);
      const resData = err.response?.data;
      if (err.response?.status === 404) {
        setNipLookupError(resData?.message || 'NIP tidak terdaftar dalam pangkalan data pengguna.');
      } else if (err.response?.status === 403) {
        setNipLookupError(resData?.message || 'Akun dengan NIP ini sedang dinonaktifkan.');
      } else {
        setNipLookupError(resData?.message || 'Gagal memverifikasi NIP.');
      }
    } finally {
      setNipCheckLoading(false);
    }
  };

  useEffect(() => {
    const trimmed = resetNip.trim();
    if (!showForgotPassword || resetStep !== 'email') {
      return;
    }

    if (trimmed.length < 5) {
      setNipInfo(null);
      setNipLookupError('');
      return;
    }

    if (nipInfo && nipInfo.nip === trimmed) {
      return;
    }

    const timer = setTimeout(() => {
      fetchNipData(trimmed);
    }, 400);

    return () => clearTimeout(timer);
  }, [resetNip, showForgotPassword, resetStep]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (lockoutCountdown > 0) return;
    if (!nip.trim()) {
      setError('Silakan isi NIP Anda terlebih dahulu.');
      loginRecaptchaRef.current?.reset();
      setLoginCaptchaToken('');
      return;
    }
    if (!password) {
      setError('Silakan isi kata sandi Anda terlebih dahulu.');
      loginRecaptchaRef.current?.reset();
      setLoginCaptchaToken('');
      return;
    }
    if (!loginCaptchaToken) {
      setError('Silakan centang verifikasi "Saya bukan robot" terlebih dahulu.');
      loginRecaptchaRef.current?.reset();
      return;
    }
    setError('');
    setLoginErrorType('');
    setResetSuccess('');
    setLoading(true);
    try {
      const response = await api.post('/login', {
        nip,
        password,
        recaptcha_token: loginCaptchaToken,
      });
      if (!response.data?.user) {
        setError('Respons login tidak lengkap. Silakan coba kembali.');
        return;
      }
      sessionStorage.removeItem('bkpsdm_login_lockout_until');
      setRemainingAttempts(null);
      setAuth(response.data.user, 'local');
      onLogin();
    } catch (err) {
      loginRecaptchaRef.current?.reset();
      setLoginCaptchaToken('');
      const resData = err.response?.data;
      const status = err.response?.status;

      if (status === 429) {
        const retryAfter = Number(resData?.retry_after) || 180;
        setLockoutCountdown(retryAfter);
        sessionStorage.setItem('bkpsdm_login_lockout_until', String(Date.now() + retryAfter * 1000));
        setRemainingAttempts(0);
        setError(resData?.message || 'Terlalu banyak percobaan gagal (3 kali). Silakan tunggu sebelum mencoba kembali.');
        setLoginErrorType('');
      } else if (resData?.error_type === 'session_blocked') {
        setRemainingAttempts(null);
        setLoginErrorType('session_blocked');
        setError(resData?.message || 'Akses login pada perangkat/sesi ini telah diblokir karena telah mencapai batas 4 kali percobaan verifikasi lupa kata sandi. Silakan hubungi Administrator BKPSDM (untuk pergantian email).');
      } else if (status === 403 || resData?.error_type === 'account_inactive') {
        setRemainingAttempts(null);
        setLoginErrorType('account_inactive');
        setError(resData?.message || 'Akun Anda sedang dinonaktifkan oleh Administrator BKPSDM. Anda tidak dapat masuk ke sistem. Silakan hubungi BKPSDM Kabupaten Buleleng.');
      } else {
        setLoginErrorType('');
        if (typeof resData?.remaining_attempts === 'number') {
          setRemainingAttempts(resData.remaining_attempts);
        }
        setError(resData?.message || 'Gagal masuk. Periksa kembali NIP dan kata sandi Anda.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCountdown > 0 || resetLoading || resendCount >= 3 || otpLockoutCountdown > 0) return;
    setResetError('');
    setResetLoading(true);
    try {
      const response = await api.post('/forgot-password/resend', {
        unique_id: resetUniqueId,
        nip: resetNip,
      });
      if (response.data?.unique_id) {
        setResetUniqueId(response.data.unique_id);
      }
      if (typeof response.data?.resent === 'number') {
        setResendCount(response.data.resent);
      } else {
        setResendCount((prev) => prev + 1);
      }
      setServerMessage(response.data?.message || 'Kode OTP baru telah dikirim ke email Anda.');
      setResendCountdown(60);
    } catch (err) {
      const resData = err.response?.data;
      if (typeof resData?.resent === 'number') {
        setResendCount(resData.resent);
      }
      if (err.response?.status === 429) {
        const retryAfter = Number(resData?.retry_after) || 1800;
        setOtpLockoutCountdown(retryAfter);
        const cleanNip = resetNip.trim();
        if (cleanNip) {
          sessionStorage.setItem(`bkpsdm_otp_lockout_until_${cleanNip}`, String(Date.now() + retryAfter * 1000));
        }
        setResetError(resData?.message || 'Batas pengiriman ulang OTP telah tercapai (3 kali). Akses dibatasi selama 30 menit.');
      } else {
        setResetError(resData?.message || 'Gagal mengirim ulang kode OTP.');
      }
    } finally {
      setResetLoading(false);
    }
  };

  const handleSsoLogin = async () => {
    if (ssoLoading || loading) return;
    setError('');
    setLoginErrorType('');
    setResetSuccess('');
    setSsoLoading(true);
    try {
      const response = await api.get('/sso/login-url');
      const targetUrl = response.data?.url;
      if (!targetUrl) {
        throw new Error('URL login SSO tidak tersedia.');
      }
      window.location.assign(targetUrl);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Layanan SSO belum dapat diakses saat ini. Anda dapat masuk menggunakan akun lokal.'
      );
      setSsoLoading(false);
    }
  };

  if (!showAuth) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#E8EDF4]/80 backdrop-blur-sm p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div className="flex flex-col md:flex-row w-full max-w-[950px] bg-white rounded-2xl shadow-2xl overflow-hidden min-h-[auto] md:min-h-[520px] lg:min-h-[550px] m-auto">

        {/* Left Panel */}
        <div className="w-full md:w-[42%] bg-[#1D315F] p-6 sm:p-8 md:p-8 lg:p-10 flex flex-col justify-between text-white order-2 md:order-1">
          <div>
            <div className="flex items-center gap-2.5 mb-8">
              <img src={logoImg} alt="Logo BKPSDM" width={192} height={180} decoding="async" className="w-7 sm:w-8 h-7 sm:h-8 object-contain" />
              <img src={asnCorpuLogo} alt="Logo ASN Corpu" width={192} height={192} decoding="async" className="w-7 sm:w-8 h-7 sm:h-8 object-contain" />
              <span className="font-semibold text-sm sm:text-base">SI-BIJAK PATEN</span>
            </div>

            <div className="mb-6">
              <h3 className="text-[10px] sm:text-xs font-semibold tracking-widest text-white/60 uppercase mb-2">Visi Platform</h3>
              <p className="text-xs sm:text-sm leading-relaxed text-white/90 font-semibold">
                Mewujudkan ASN Buleleng yang kompeten dan inovatif melalui pembelajaran digital yang terhubung dengan data kepegawaian.
              </p>
            </div>

            <hr className="border-white/10 my-4" />

            <div>
              <h3 className="text-[10px] sm:text-xs font-semibold tracking-widest text-white/60 uppercase mb-3">Misi Utama</h3>
              <ul className="space-y-2.5 text-xs sm:text-sm font-semibold text-white/90">
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#3FCDC1] text-[#1D315F] flex items-center justify-center text-[9px] sm:text-[10px] font-semibold mt-0.5">1</span>
                  <span className="text-xs sm:text-sm">Menyediakan akses belajar fleksibel untuk seluruh ASN</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#3FCDC1] text-[#1D315F] flex items-center justify-center text-[9px] sm:text-[10px] font-semibold mt-0.5">2</span>
                  <span className="text-xs sm:text-sm">Mengintegrasikan data kompetensi dengan sistem kepegawaian</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#3FCDC1] text-[#1D315F] flex items-center justify-center text-[9px] sm:text-[10px] font-semibold mt-0.5">3</span>
                  <span className="text-xs sm:text-sm">Menerbitkan sertifikat pelatihan yang terverifikasi BKPSDM</span>
                </li>
              </ul>
            </div>
          </div>

          <hr className="border-white/10 mt-6 mb-3" />
          <p className="text-[10px] text-white/40">© 2026 BKPSDM. Hak Cipta Dilindungi.</p>
        </div>

        {/* Right Panel */}
        <div className="w-full md:w-[58%] p-6 sm:p-8 md:p-8 lg:p-12 flex flex-col justify-center order-1 md:order-2">
          <div className="animate-in fade-in duration-300 w-full">
            <h2 className="text-lg sm:text-xl md:text-2xl font-semibold mb-2 text-[#1D315F]">Masuk ke Akun Anda</h2>
            <p className="text-xs sm:text-sm mb-6 leading-relaxed font-semibold text-gray-500">
              Gunakan NIP dan kata sandi akun LMS Anda.
            </p>

            {resetSuccess && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-2.5 sm:p-3 rounded-lg text-xs sm:text-sm mb-5 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{resetSuccess}</span>
              </div>
            )}

            {lockoutCountdown > 0 && (
              <div className="bg-red-50 border border-red-300 text-red-700 p-3 sm:p-4 rounded-lg text-xs sm:text-sm mb-5 flex items-start gap-3 shadow-sm">
                <Clock className="w-5 h-5 text-red-600 shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <p className="font-bold text-red-800">Akun Dikunci Sementara</p>
                  <p className="mt-1 text-xs text-red-600 leading-relaxed">
                    Terlalu banyak percobaan login yang gagal. Silakan tunggu{' '}
                    <span className="font-mono font-bold text-red-800 text-sm">{formatCountdown(lockoutCountdown)}</span>{' '}
                    sebelum dapat mencoba kembali.
                  </p>
                </div>
              </div>
            )}

            {remainingAttempts !== null && remainingAttempts > 0 && !lockoutCountdown && (
              <div className="bg-amber-50 border border-amber-300 text-amber-800 p-2.5 sm:p-3 rounded-lg text-xs mb-5 flex items-start gap-2">
                <span className="font-bold text-amber-900">Perhatian:</span>
                <span>NIP atau kata sandi tidak cocok. Sisa kesempatan: <b className="text-amber-900">{remainingAttempts} kali</b> sebelum akun terkunci.</span>
              </div>
            )}

            {loading ? (
              <div className="space-y-4 sm:space-y-5">
                <div>
                  <div className="h-3 w-20 bg-gray-200 rounded animate-pulse mb-2"></div>
                  <div className="h-10 sm:h-11 w-full bg-gray-100 rounded-lg animate-pulse"></div>
                </div>
                <div>
                  <div className="h-3 w-20 bg-gray-200 rounded animate-pulse mb-2"></div>
                  <div className="h-10 sm:h-11 w-full bg-gray-100 rounded-lg animate-pulse"></div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-3 w-32 bg-gray-200 rounded animate-pulse"></div>
                </div>
                <div className="h-11 sm:h-12 w-full bg-[#3FCDC1]/30 rounded-lg animate-pulse flex items-center justify-center gap-2 mt-2">
                  <Loader2 className="w-4 h-4 text-[#006A63] animate-spin" />
                  <span className="text-sm font-semibold text-[#006A63]">Memproses...</span>
                </div>
                <div className="h-3 w-44 sm:w-56 bg-gray-100 rounded animate-pulse mt-2"></div>
              </div>
            ) : showForgotPassword ? (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="mb-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${resetStep === 'email' ? 'bg-[#1D315F] text-white' : 'bg-gray-100 text-gray-500'}`}>1. Verifikasi Akun</span>
                    <span className="text-gray-300 text-xs">&rarr;</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${resetStep === 'password' ? 'bg-[#1D315F] text-white' : 'bg-gray-100 text-gray-500'}`}>2. Kata Sandi Baru</span>
                  </div>
                  <h3 className="text-[#1D315F] font-bold text-lg mb-1">
                    {resetStep === 'email' && 'Aktivasi / Atur Ulang Kata Sandi'}
                    {resetStep === 'password' && 'Buat Kata Sandi Baru'}
                  </h3>
                  <p className="text-gray-500 text-xs font-semibold">
                    {resetStep === 'email' && 'Masukkan NIP dan alamat email terdaftar di data kepegawaian untuk verifikasi identitas akun.'}
                    {resetStep === 'password' && 'Buat kata sandi baru untuk akun LMS Buleleng ASN Corpu Anda.'}
                  </p>
                </div>

                {(() => {
                  const isEmailMismatch = resetErrorType === 'email_mismatch';
                  const isEmailError = isEmailMismatch || resetErrorType === 'email_taken' || resetErrorType === 'account_inactive' || resetErrorType === 'session_blocked' || (Boolean(resetError) && resetError.toLowerCase().includes('email'));
                  const isNipError = resetErrorType === 'nip_not_found' || (!isEmailError && Boolean(resetError) && (resetError.toLowerCase().includes('nip') || resetError.toLowerCase().includes('pangkalan data') || resetError.toLowerCase().includes('ditemukan')));

                  return (
                    <>
                      {/* Tampilkan pesan error ringkas hanya untuk Step 2 (OTP) dan Step 3 (Password). Di Step 1 (NIP & Email), error sudah ditampilkan rapi dan presisi di bawah field masing-masing. */}
                      {resetError && resetStep !== 'email' && (
                        <div className="p-3 rounded-xl text-xs mb-4 flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 animate-in fade-in duration-200 shadow-sm">
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                          <p className="font-medium leading-relaxed">{resetError}</p>
                        </div>
                      )}

                      {/* STEP 1: Input NIP & Email */}
                      {resetStep === 'email' && (
                        <form onSubmit={async (e) => {
                          e.preventDefault();
                          if (resetErrorType === 'account_inactive' || resetErrorType === 'session_blocked') {
                            setResetError(resetError || 'Akun Anda dinonaktifkan. Silakan hubungi Administrator BKPSDM (untuk pergantian email dan pengaktifan kembali).');
                            resetRecaptchaRef.current?.reset();
                            setResetCaptchaToken('');
                            return;
                          }
                          if (otpLockoutCountdown > 0) {
                            setResetError(`Akses lupa kata sandi sedang dibatasi selama 15 menit. Silakan tunggu ${formatCountdown(otpLockoutCountdown)}.`);
                            resetRecaptchaRef.current?.reset();
                            setResetCaptchaToken('');
                            return;
                          }
                          if (!resetNip.trim() || !resetEmail.trim()) {
                            setResetError('Silakan isi NIP dan email Anda terlebih dahulu.');
                            resetRecaptchaRef.current?.reset();
                            setResetCaptchaToken('');
                            return;
                          }
                          if (!resetCaptchaToken) {
                            setResetError('Silakan centang verifikasi "Saya bukan robot" terlebih dahulu.');
                            resetRecaptchaRef.current?.reset();
                            return;
                          }
                          setResetError('');
                          setResetErrorType('');
                          setResetLoading(true);
                          try {
                            const response = await api.post('/forgot-password', {
                              nip: resetNip,
                              email: resetEmail,
                              recaptcha_token: resetCaptchaToken,
                            });
                            if (!response.data?.unique_id) {
                              setResetError(response.data?.message || 'NIP tidak terdaftar dalam pangkalan data pengguna.');
                              setResetErrorType(response.data?.error_type || '');
                              resetRecaptchaRef.current?.reset();
                              setResetCaptchaToken('');
                              return;
                            }
                            setResetUniqueId(response.data.unique_id);
                            setServerMessage(response.data?.message || 'Email terdaftar berhasil diverifikasi. Silakan buat kata sandi baru Anda.');
                            setResetStep('password');
                            setResetError('');
                            setResetErrorType('');
                          } catch (err) {
                            resetRecaptchaRef.current?.reset();
                            setResetCaptchaToken('');
                            const resData = err.response?.data;
                            const errType = resData?.error_type || '';
                            setResetErrorType(errType);
                            if (err.response?.status === 429) {
                              const retryAfter = Number(resData?.retry_after) || 900;
                              setOtpLockoutCountdown(retryAfter);
                              sessionStorage.setItem('bkpsdm_session_forgot_cooldown_until', String(Date.now() + retryAfter * 1000));
                              setResetError(resData?.message || 'Batas percobaan verifikasi telah tercapai (3 kali). Akses pada sesi ini dibatasi selama 15 menit.');
                            } else if (errType === 'account_inactive' || errType === 'session_blocked' || err.response?.status === 403) {
                              setOtpLockoutCountdown(0);
                              sessionStorage.removeItem('bkpsdm_session_forgot_cooldown_until');
                              setResetError(resData?.message || 'Akun Anda telah dinonaktifkan secara otomatis karena mencapai batas maksimal 4 kali salah verifikasi. Silakan hubungi Administrator BKPSDM (untuk pergantian email dan pengaktifan kembali).');
                            } else {
                              setResetError(resData?.message || 'Terjadi kesalahan saat memproses permintaan.');
                            }
                          } finally {
                            setResetLoading(false);
                          }
                        }}>
                          {otpLockoutCountdown > 0 && (
                            <div className="bg-red-50 border border-red-300 text-red-700 p-3 rounded-lg text-xs mb-4 text-center font-medium flex flex-col items-center gap-1 shadow-sm">
                              <div className="flex items-center gap-1.5 font-bold text-red-800 text-xs sm:text-sm">
                                <Clock className="w-4 h-4 text-red-600 animate-pulse" />
                                <span>Akses Verifikasi Dibatasi (15 Menit)</span>
                              </div>
                              <p className="text-[11px] text-red-600">
                                Telah mencapai batas 3 kali salah verifikasi email terdaftar. Silakan tunggu:
                              </p>
                              <span className="font-mono text-base font-extrabold text-red-800 tracking-wider bg-red-100 px-3 py-0.5 rounded border border-red-300 mt-1">
                                {formatCountdown(otpLockoutCountdown)}
                              </span>
                            </div>
                          )}

                          <div className="mb-4">
                            <label className="block text-[#1D315F] text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2">NIP</label>
                            <div className="relative">
                              <div className={`absolute left-3 top-1/2 -translate-y-1/2 ${isNipError || nipLookupError ? 'text-red-500' : 'text-gray-400'}`}>
                                <User className="w-4 h-4 sm:w-5 sm:h-5" />
                              </div>
                              <input
                                type="text"
                                name="reset-nip"
                                autoComplete="username"
                                value={resetNip}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setResetNip(val);
                                  if (nipInfo && nipInfo.nip !== val.trim()) {
                                    setNipInfo(null);
                                  }
                                  if (nipLookupError) {
                                    setNipLookupError('');
                                  }
                                  if (isNipError) {
                                    setResetError('');
                                    setResetErrorType('');
                                  }
                                }}
                                onBlur={() => {
                                  const trimmed = resetNip.trim();
                                  if (trimmed.length >= 5 && (!nipInfo || nipInfo.nip !== trimmed)) {
                                    fetchNipData(trimmed);
                                  }
                                }}
                                required
                                disabled={resetLoading}
                                className={`w-full pl-10 sm:pl-12 pr-12 py-2.5 sm:py-3 border rounded-lg focus:outline-none focus:ring-2 text-sm text-gray-700 placeholder-gray-400 disabled:bg-gray-100 disabled:text-gray-400 transition-colors ${
                                  isNipError || nipLookupError
                                    ? 'border-red-400 focus:ring-red-300 focus:border-red-500 bg-red-50/20'
                                    : 'border-gray-300 focus:ring-[#3FCDC1] focus:border-[#3FCDC1]'
                                }`}
                                placeholder="Masukkan 18 digit NIP Anda"
                              />

                              {/* Status Indikator di dalam Input */}
                              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                                {nipCheckLoading && (
                                  <div className="flex items-center gap-1.5 text-xs text-teal-600 font-medium">
                                    <Loader2 className="w-4 h-4 animate-spin text-[#3FCDC1]" />
                                    <span className="text-[11px] hidden sm:inline">Mengecek...</span>
                                  </div>
                                )}
                                {!nipCheckLoading && nipInfo && (
                                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-600" title="NIP Ditemukan">
                                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Peringatan jika NIP tidak ditemukan */}
                            {(nipLookupError || isNipError) && (
                              <p className="text-red-600 text-xs mt-1.5 flex items-center gap-1 font-medium animate-in fade-in duration-150">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{nipLookupError || resetError}</span>
                              </p>
                            )}

                            {/* Kartu Petunjuk Email Terdaftar Berdasarkan NIP */}
                            {nipInfo && !nipCheckLoading && (
                              <div className="mt-3 p-3.5 rounded-xl border transition-all animate-in fade-in slide-in-from-top-2 duration-300 shadow-sm bg-gradient-to-br from-teal-50/80 via-blue-50/40 to-white border-teal-200">
                                <div className="flex items-start gap-2.5">
                                  <div className="p-1.5 bg-[#1D315F] text-white rounded-lg shadow-sm shrink-0 mt-0.5">
                                    <ShieldCheck className="w-4 h-4 text-[#3FCDC1]" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2 flex-wrap">
                                      <p className="text-xs font-bold text-[#1D315F] truncate">
                                        {nipInfo.nama_lengkap}
                                      </p>
                                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-300">
                                        NIP Terverifikasi
                                      </span>
                                    </div>

                                    {nipInfo.has_email && nipInfo.masked_email ? (
                                      <div className="mt-2 space-y-1.5">
                                        <p className="text-xs text-gray-700 font-medium leading-relaxed">
                                          Petunjuk Email Terdaftar: Masukkan alamat email lengkap yang sesuai dengan alamat email yang disamarkan berikut untuk memverifikasi identitas akun Anda:
                                        </p>
                                        
                                        <div className="p-2.5 bg-white rounded-lg border border-teal-300 shadow-xs flex items-center justify-between gap-2">
                                          <div className="flex items-center gap-2 overflow-hidden">
                                            <Mail className="w-4 h-4 text-teal-600 shrink-0" />
                                            <span className="font-mono text-xs sm:text-sm font-bold text-gray-800 tracking-wide select-all truncate">
                                              {nipInfo.masked_email}
                                            </span>
                                          </div>
                                          <span className="text-[10px] uppercase font-bold tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 shrink-0 flex items-center gap-1">
                                            <span>*</span> Disamarkan
                                          </span>
                                        </div>

                                        <p className="text-[11px] text-gray-500 leading-normal">
                                          Ketik alamat email lengkap yang sesuai dengan alamat email yang disamarkan di atas pada kolom di bawah.
                                        </p>
                                      </div>
                                    ) : (
                                      <div className="mt-2 p-2.5 bg-amber-50/90 rounded-lg border border-amber-200 text-amber-800 text-xs leading-relaxed">
                                        <p className="font-semibold text-amber-900 mb-0.5">
                                          Belum Ada Email Resmi Terdaftar
                                        </p>
                                        Akun ini belum memiliki email resmi di pangkalan data kepegawaian. Silakan hubungi Administrator BKPSDM untuk mendaftarkan email resmi Anda terlebih dahulu.
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="mb-5">
                            <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                              <label className="block text-[#1D315F] text-xs sm:text-sm font-semibold">
                                {nipInfo?.has_email ? 'Alamat Email Lengkap' : 'Alamat Email'}
                              </label>
                              {isEmailMismatch && (
                                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-100/90 px-2 py-0.5 rounded border border-rose-300">
                                  Email Tidak Cocok
                                </span>
                              )}
                            </div>
                            <div className="relative">
                              <div className={`absolute left-3 top-1/2 -translate-y-1/2 ${isEmailError ? 'text-rose-500' : 'text-gray-400'}`}>
                                <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
                              </div>
                              <input
                                type="email"
                                name="reset-email"
                                autoComplete="email"
                                value={resetEmail}
                                onChange={(e) => {
                                  setResetEmail(e.target.value);
                                  if (isEmailError) {
                                    setResetError('');
                                    setResetErrorType('');
                                  }
                                }}
                                required
                                disabled={resetLoading || otpLockoutCountdown > 0 || resetErrorType === 'account_inactive' || resetErrorType === 'session_blocked' || (nipInfo && !nipInfo.has_email)}
                                className={`w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 border rounded-lg focus:outline-none focus:ring-2 text-sm text-gray-700 placeholder-gray-400 disabled:bg-gray-100 disabled:text-gray-400 transition-colors ${
                                  isEmailError
                                    ? 'border-rose-400 focus:ring-rose-300 focus:border-rose-500 bg-rose-50/30'
                                    : 'border-gray-300 focus:ring-[#3FCDC1] focus:border-[#3FCDC1]'
                                }`}
                                placeholder={nipInfo?.has_email ? "Ketik email lengkap Anda sesuai petunjuk di atas" : "contoh: nama@bulelengkab.go.id"}
                              />
                            </div>
                            {isEmailError && (
                              <p className="text-rose-600 text-xs mt-1.5 flex items-center gap-1 font-medium animate-in fade-in duration-150">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{resetError}</span>
                              </p>
                            )}
                          </div>

                          {/* reCAPTCHA v2 Checkbox */}
                          <div className="mb-4 flex flex-col items-center justify-center">
                            <ReCaptcha
                              ref={resetRecaptchaRef}
                              onChange={setResetCaptchaToken}
                              onExpired={() => setResetCaptchaToken('')}
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={resetLoading || otpLockoutCountdown > 0 || resetErrorType === 'account_inactive' || resetErrorType === 'session_blocked' || (nipInfo && !nipInfo.has_email)}
                            className="w-full bg-[#1D315F] text-white font-semibold py-2.5 sm:py-3 rounded-lg hover:bg-[#152747] transition-colors text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md mb-3 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                          >
                            {resetLoading ? 'Memverifikasi...' : 'Verifikasi & Lanjut Buat Sandi'} <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowForgotPassword(false);
                              setResetError('');
                              setResetErrorType('');
                              setResetNip('');
                              setResetEmail('');
                              setNipInfo(null);
                              setNipLookupError('');
                              setNipCheckLoading(false);
                              setResetCaptchaToken('');
                              setLoginCaptchaToken('');
                              setOtpLockoutCountdown(0);
                              resetRecaptchaRef.current?.reset();
                              loginRecaptchaRef.current?.reset();
                            }}
                            className="w-full bg-white text-gray-600 border border-gray-300 font-semibold py-2.5 sm:py-3 rounded-lg hover:bg-gray-50 transition-colors text-xs sm:text-sm cursor-pointer"
                          >
                            Kembali ke Halaman Masuk
                          </button>
                        </form>
                      )}
                    </>
                  );
                })()}

                {/* STEP 2: Input Password Baru */}
                {resetStep === 'password' && (
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    setResetError('');

                    const check = validatePasswordStrict(newPassword, resetNip);
                    if (!check.isValid) {
                      setResetError(check.getFirstError() || 'Kata sandi belum memenuhi persyaratan keamanan.');
                      return;
                    }

                    if (newPassword !== resetConfirmPassword) {
                      setResetError('Konfirmasi kata sandi tidak cocok.');
                      return;
                    }

                    setResetLoading(true);
                    try {
                      const response = await api.post('/reset-password', {
                        unique_id: resetUniqueId,
                        nip: resetNip,
                        password_baru: newPassword,
                        password_baru_confirmation: resetConfirmPassword
                      });

                      const savedNip = resetNip.trim();
                      if (savedNip) {
                        sessionStorage.removeItem(`bkpsdm_otp_lockout_until_${savedNip}`);
                      }
                      sessionStorage.removeItem('bkpsdm_otp_lockout_until');
                      setOtpLockoutCountdown(0);
                      setResetSuccess(response.data?.message || 'Kata sandi berhasil dibuat. Silakan masuk dengan kata sandi baru Anda.');
                      setShowForgotPassword(false);
                      setResetStep('email');
                      setResetUniqueId('');
                      setResetEmail('');
                      setResetOtp('');
                      setNewPassword('');
                      setResetConfirmPassword('');
                      setNipInfo(null);
                      setNipLookupError('');
                      setNipCheckLoading(false);
                      setNip(savedNip);
                      setPassword('');
                    } catch (err) {
                      if (err.response?.status === 429) {
                        setResetError('Terlalu banyak percobaan. Coba lagi beberapa saat.');
                      } else if (err.response?.data?.errors) {
                        const firstErr = Object.values(err.response.data.errors).flat()[0];
                        setResetError(firstErr || 'Validasi kata sandi gagal.');
                      } else {
                        setResetError(err.response?.data?.message || 'Terjadi kesalahan saat membuat kata sandi.');
                      }
                    } finally {
                      setResetLoading(false);
                    }
                  }}>
                    <div className="mb-4">
                      <label className="block text-[#1D315F] text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2">Kata Sandi Baru</label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                          <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                        <input
                          type={showNewPassword ? 'text' : 'password'}
                          value={newPassword || ''}
                          onChange={(e) => setNewPassword(e.target.value)}
                          autoComplete="new-password"
                          required
                          className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3FCDC1] focus:border-[#3FCDC1] text-sm text-gray-700 placeholder-gray-400"
                          placeholder="Masukkan kata sandi baru"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                        </button>
                      </div>
                      <PasswordRequirementsList
                        password={newPassword}
                        nip={resetNip}
                        className="mt-2"
                      />
                    </div>
                    <div className="mb-5">
                      <label className="block text-[#1D315F] text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2">Konfirmasi Kata Sandi</label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                          <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={resetConfirmPassword || ''}
                          onChange={(e) => setResetConfirmPassword(e.target.value)}
                          autoComplete="new-password"
                          required
                          className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3FCDC1] focus:border-[#3FCDC1] text-sm text-gray-700 placeholder-gray-400"
                          placeholder="Konfirmasi kata sandi baru"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                        </button>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="w-full bg-[#36B1A0] text-white font-semibold py-2.5 sm:py-3 rounded-lg hover:bg-[#2A8F81] transition-colors text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md mb-3 disabled:opacity-50 cursor-pointer"
                    >
                      {resetLoading ? 'Menyimpan...' : 'Simpan Kata Sandi'} <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetStep('email');
                        setResetError('');
                        setResetErrorType('');
                      }}
                      className="w-full bg-white text-gray-600 border border-gray-300 font-semibold py-2.5 sm:py-3 rounded-lg hover:bg-gray-50 transition-colors text-xs sm:text-sm cursor-pointer"
                    >
                      Kembali ke Verifikasi Akun
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <>
                <div className="mb-5">
                  <button
                    type="button"
                    onClick={handleSsoLogin}
                    disabled={true}
                    aria-disabled="true"
                    className="w-full min-h-[44px] bg-[#1D315F] text-white font-semibold py-2.5 sm:py-3 px-4 rounded-lg hover:bg-[#152747] disabled:hover:bg-[#1D315F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D315F] transition-colors text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {ssoLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Mengarahkan ke SSO...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4 sm:w-5 sm:h-5 text-[#3FCDC1]" aria-hidden="true" />
                        <span>Masuk dengan SSO (Belum Tersedia)</span>
                      </>
                    )}
                  </button>

                  <div className="relative flex items-center my-4">
                    <div className="flex-grow border-t border-gray-200" />
                    <span className="mx-3 text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                      atau masuk dengan akun lokal
                    </span>
                    <div className="flex-grow border-t border-gray-200" />
                  </div>
                </div>

                <form onSubmit={handleLoginSubmit}>
                <div className="mb-4 sm:mb-5">
                  <label className="block text-[#1D315F] text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2">NIP</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                      <User className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <input
                      type="text"
                      name="nip"
                      autoComplete="username"
                      value={nip}
                      onChange={(e) => {
                        setNip(e.target.value);
                        if (error) { setError(''); setLoginErrorType(''); }
                      }}
                      required
                      disabled={lockoutCountdown > 0}
                      className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3FCDC1] focus:border-[#3FCDC1] text-sm text-gray-700 placeholder-gray-400 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="Masukkan 18 digit NIP Anda"
                    />
                  </div>
                </div>

                <div className="mb-4 sm:mb-5">
                  <label className="block text-[#1D315F] text-xs sm:text-sm font-semibold mb-1.5 sm:mb-2">Kata Sandi</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                      <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={password || ''}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) { setError(''); setLoginErrorType(''); }
                      }}
                      autoComplete="current-password"
                      required
                      disabled={lockoutCountdown > 0}
                      className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3FCDC1] focus:border-[#3FCDC1] text-sm text-gray-700 placeholder-gray-400 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="Masukkan kata sandi akun"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-5 sm:mb-6 gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div
                      onClick={() => setRemember(!remember)}
                      className={`w-4 h-4 sm:w-5 sm:h-5 rounded border flex items-center justify-center cursor-pointer transition-colors ${remember ? 'bg-[#1D315F] border-[#1D315F]' : 'border-gray-300 bg-white'}`}
                    >
                      {remember && <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" strokeWidth={3} />}
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-gray-600">Ingat sesi saya</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (nip) {
                        setResetNip(nip);
                        fetchNipData(nip);
                      } else {
                        setNipInfo(null);
                        setNipLookupError('');
                      }
                      setShowForgotPassword(true);
                      setResetStep('email');
                      setError('');
                      setResetSuccess('');
                      setLoginCaptchaToken('');
                      setResetCaptchaToken('');
                      loginRecaptchaRef.current?.reset();
                      resetRecaptchaRef.current?.reset();
                    }}
                    className="text-xs sm:text-sm text-[#1D315F] font-semibold hover:underline cursor-pointer"
                  >
                    Lupa Kata Sandi?
                  </button>
                </div>

                {lockoutCountdown > 0 ? (
                  <div className="bg-red-50 border border-red-300 text-red-800 p-3 rounded-lg text-xs mb-4 text-left shadow-sm">
                    <div className="flex items-center gap-1.5 font-bold text-red-700 mb-1">
                      <Clock className="w-4 h-4 text-red-600 animate-pulse" />
                      <span>Akun Dikunci Sementara (3x Gagal)</span>
                    </div>
                    <p className="text-gray-700 leading-relaxed">
                      Kesempatan 3 kali memasukkan kata sandi telah habis. Silakan tunggu{' '}
                      <span className="font-mono font-bold text-red-700 bg-red-100 px-1.5 py-0.5 rounded border border-red-200">
                        {formatCountdown(lockoutCountdown)}
                      </span>{' '}
                      sebelum dapat mencoba memasukkan kata sandi kembali.
                    </p>
                  </div>
                ) : remainingAttempts !== null && remainingAttempts > 0 ? (
                  <div className="bg-amber-50 border border-amber-300 text-amber-900 p-2.5 rounded-lg text-xs mb-4 flex items-center justify-between text-left">
                    <span className="font-medium">NIP atau kata sandi salah.</span>
                    <span className="font-bold bg-amber-200/80 px-2 py-0.5 rounded text-amber-950 shrink-0">
                      Sisa: {remainingAttempts}x kesempatan
                    </span>
                  </div>
                ) : loginErrorType === 'session_blocked' ? (
                  <div className="bg-rose-50 border border-rose-300 text-rose-900 p-3.5 rounded-xl text-xs mb-4 shadow-sm text-left animate-in fade-in duration-200">
                    <div className="flex items-start gap-2.5">
                      <div className="p-1.5 bg-rose-600 text-white rounded-lg shrink-0 mt-0.5">
                        <AlertCircle className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h5 className="font-bold text-rose-900 text-xs sm:text-sm">Akses Login Diblokir</h5>
                        <p className="text-rose-700 text-[11px] mt-1 leading-relaxed">
                          {error}
                        </p>
                        <div className="mt-2 p-1.5 bg-white rounded border border-rose-200 text-rose-800 text-[11px] font-medium">
                          Silakan hubungi <b>Administrator BKPSDM</b> (untuk pergantian email terdaftar).
                        </div>
                      </div>
                    </div>
                  </div>
                ) : error ? (
                  <div className="bg-red-50 border border-red-200 text-red-600 p-2.5 rounded-lg text-xs mb-4 text-center leading-relaxed font-medium">
                    {error}
                  </div>
                ) : null}

                {/* Google reCAPTCHA v2 Checkbox */}
                <div className="mb-4 flex flex-col items-center justify-center">
                  <ReCaptcha
                    ref={loginRecaptchaRef}
                    onChange={setLoginCaptchaToken}
                    onExpired={() => setLoginCaptchaToken('')}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || lockoutCountdown > 0 || loginErrorType === 'session_blocked'}
                  className="w-full bg-[#36B1A0] text-white font-semibold py-2.5 sm:py-3 rounded-lg hover:bg-[#2A8F81] transition-colors text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {lockoutCountdown > 0 ? (
                    <>
                      <Lock className="w-4 h-4" />
                      Tunggu ({formatCountdown(lockoutCountdown)})
                    </>
                  ) : loading ? (
                    'Memproses...'
                  ) : (
                    <>Masuk ke Platform<ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" /></>
                  )}
                </button>

                {/* Info Box untuk Pengguna Baru */}
                <div className="mt-4 p-3 bg-teal-50 border border-teal-200 rounded-lg text-xs text-teal-800 leading-relaxed text-left">
                  Pertama kali masuk? Klik <button type="button" onClick={() => { setShowForgotPassword(true); setError(''); setResetSuccess(''); setLoginCaptchaToken(''); setResetCaptchaToken(''); loginRecaptchaRef.current?.reset(); resetRecaptchaRef.current?.reset(); }} className="font-bold underline text-teal-900 hover:text-teal-700 cursor-pointer">Lupa Kata Sandi</button> untuk memverifikasi NIP dan email terdaftar, lalu buat kata sandi baru Anda.
                </div>

                <p className="text-[10px] sm:text-xs font-semibold text-gray-400 mt-4 sm:mt-5 text-center flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  Khusus Pegawai ASN & Tim Pembelajaran Terdaftar
                </p>
              </form>
              </>
            )}
          </div>

          <button
            onClick={() => {
              setShowAuth(false);
              setError('');
              setLoginErrorType('');
              setResetSuccess('');
              setNip('');
              setPassword('');
              setShowForgotPassword(false);
              setResetStep('email');
              setResetError('');
              setResetNip('');
              setResetEmail('');
              setResetOtp('');
              setNewPassword('');
              setResetConfirmPassword('');
              setNipInfo(null);
              setNipLookupError('');
              setNipCheckLoading(false);
            }}
            className="mt-3 sm:mt-4 text-xs font-semibold text-gray-400 hover:text-gray-600 text-center transition-colors cursor-pointer"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    </div>
  );
}

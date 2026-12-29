export const AUTH_KEYS = [
  'access_token',
  'token',
  'auth_session_active',
  'user',
  'active_role',
  'auth_source',
  'current_route',
  'userCourseId',
  'userModulId',
  'userActiveMateriId',
  'userActiveMateriCourseId',
  'userCompletedKuisModulId',
  'userCompletedKuisId',
  'userJustPassedKuis',
  'userJustCompletedPreTest',
  'userOpenCourseFeedback',
  'userKuisId',
  'postTestResult',
  'adminKomunitasCourseId',
  'filterKomunitasId',
  'reviewCourseId',
  'reviewCourseData',
  'login_timestamp'
];

/**
 * Token autentikasi disimpan hanya di cookie HttpOnly server,
 * sehingga tidak pernah diekspos ke JavaScript klien.
 */
export const getToken = () => {
  return null;
};

/**
 * Mengambil data objek user yang sedang login
 */
export const getUser = () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    return null;
  }
};

/**
 * Mengambil seluruh daftar role sah yang dimiliki pengguna (yang diatur Admin-BKPSDM)
 * @returns {Array<string>}
 */
export const getUserRoles = () => {
  const user = getUser();
  if (!user) return [];
  if (Array.isArray(user.roles) && user.roles.length > 0) {
    return user.roles;
  }
  return user.peran ? [user.peran] : [];
};

/**
 * Memeriksa apakah user memiliki lebih dari 1 role sah (sehingga berhak switch role)
 * @returns {boolean}
 */
export const canSwitchRole = () => {
  const roles = getUserRoles();
  return roles.length > 1;
};

/**
 * Mengambil peran (role) yang sedang aktif digunakan dalam sesi
 * @returns {string|null}
 */
export const getActiveRole = () => {
  const user = getUser();
  if (!user) return null;

  const roles = getUserRoles();
  const savedActiveRole = localStorage.getItem('active_role');

  // Pastikan active_role yang tersimpan benar-benar sah dimiliki pengguna
  if (savedActiveRole && roles.includes(savedActiveRole)) {
    return savedActiveRole;
  }

  // Fallback: gunakan user.active_role, user.peran, atau role pertama di daftar peran
  const initialRole = (user.active_role && roles.includes(user.active_role))
    ? user.active_role
    : (roles[0] || user.peran || 'peserta');

  localStorage.setItem('active_role', initialRole);
  return initialRole;
};

/**
 * Mengganti peran aktif sesi dengan validasi ketat
 * @param {string} targetRole
 * @returns {boolean}
 */
export const setActiveRole = (targetRole) => {
  const roles = getUserRoles();
  if (!roles.includes(targetRole)) {
    console.error(`Akses ditolak: User tidak memiliki hak untuk peran ${targetRole}`);
    return false;
  }

  localStorage.setItem('active_role', targetRole);

  // Sinkronkan juga pada objek user di localStorage
  const user = getUser();
  if (user) {
    user.active_role = targetRole;
    localStorage.setItem('user', JSON.stringify(user));
  }

  return true;
};

/**
 * Mengambil peran (role) aktif dari user yang sedang login (kompatibilitas backward)
 */
export const getUserRole = () => {
  return getActiveRole();
};

export const ROLE_DISPLAY_NAMES = {
  root: 'Admin System (Root)',
  admin_bkpsdm: 'Admin BKPSDM',
  admin_komunitas: 'Admin Komunitas',
  peserta: 'Peserta Pembelajaran',
};

/**
 * Mengembalikan label nama peran resmi sesuai peran yang sedang dipilih.
 * @param {string|null|undefined} role
 * @returns {string}
 */
export const getRoleLabel = (role) => {
  return ROLE_DISPLAY_NAMES[role] || role || 'Peserta Pembelajaran';
};

/**
 * Mengembalikan nama tampilan profil sesuai peran aktif.
 * Nama akun generik/kosong ("Admin Sistem") dipetakan ke nama peran yang sedang dipilih
 * agar label tidak tertukar ke peran lain (mis. tetap Admin BKPSDM saat berada di peran Peserta).
 * @param {string|null|undefined} role
 * @param {string|null|undefined} namaLengkap
 * @returns {string}
 */
export const getRoleAwareDisplayName = (role, namaLengkap) => {
  const trimmed = (namaLengkap || '').trim();
  if (!trimmed || trimmed.toLowerCase() === 'admin sistem') {
    return getRoleLabel(role);
  }
  return trimmed;
};

/**
 * Cek apakah user memiliki sesi login aktif (kredensial asli berada di cookie HttpOnly)
 */
export const isAuthenticated = () => {
  return Boolean(getUser()) && localStorage.getItem('auth_session_active') !== '0';
};

export const NEW_TAB_TIMEOUT_MS = 5 * 60 * 1000; // 5 menit

/**
 * Simpan metadata profil & peran sesi saat login berhasil.
 * Mendukung setAuth(user, authSource) maupun signature lama setAuth(_ignoredToken, user, authSource)
 * tanpa pernah menyimpan token ke localStorage/sessionStorage.
 */
export const setAuth = (tokenOrUser, maybeUser, maybeAuthSource = 'local') => {
  let user = null;
  let authSource = 'local';

  if (tokenOrUser && typeof tokenOrUser === 'object') {
    user = tokenOrUser;
    authSource = typeof maybeUser === 'string' ? maybeUser : 'local';
  } else {
    user = maybeUser || null;
    authSource = typeof maybeAuthSource === 'string' ? maybeAuthSource : 'local';
  }

  localStorage.removeItem('access_token');
  localStorage.removeItem('token');

  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
    const initialRole = user.active_role || (Array.isArray(user.roles) && user.roles[0]) || user.peran || 'peserta';
    localStorage.setItem('active_role', initialRole);
    localStorage.setItem('auth_session_active', '1');
  }
  localStorage.setItem('auth_source', authSource === 'sso' ? 'sso' : 'local');
  // Catat waktu login untuk faktor keamanan timeout pada tab baru
  localStorage.setItem('login_timestamp', Date.now().toString());
  sessionStorage.setItem('tab_session_initialized', 'true');
};

/**
 * Mengambil sumber autentikasi sesi saat ini ('sso' atau 'local')
 */
export const getAuthSource = () => {
  return localStorage.getItem('auth_source') || 'local';
};

/**
 * Memeriksa apakah sesi aktif berasal dari login SSO
 */
export const isSsoSession = () => {
  return getAuthSource() === 'sso';
};

/**
 * Membersihkan semua data auth dan session di localStorage
 */
export const clearAuth = () => {
  AUTH_KEYS.forEach(key => localStorage.removeItem(key));
  sessionStorage.removeItem('tab_session_initialized');
};

/**
 * Memeriksa apakah tab baru dibuka lebih dari 5 menit setelah login
 * @returns {boolean} true jika tab baru dan waktu login sudah lebih dari 5 menit
 */
export const checkNewTabTimeout = () => {
  // Tab yang sudah berjalan / reload di tab yang sama memiliki flag ini
  const isInitialized = sessionStorage.getItem('tab_session_initialized');
  if (isInitialized) {
    return false;
  }

  // Jika user sedang login dan membuka tab baru
  if (isAuthenticated()) {
    const loginTimeStr = localStorage.getItem('login_timestamp');

    // Jika tidak ada data login_timestamp, anggap sesi lama/kedaluwarsa demi keamanan
    if (!loginTimeStr) {
      return true;
    }

    const loginTime = parseInt(loginTimeStr, 10);
    const now = Date.now();

    if (now - loginTime > NEW_TAB_TIMEOUT_MS) {
      return true;
    }

    // Masih dalam batas 5 menit sejak login, tandai tab baru ini sebagai aktif
    sessionStorage.setItem('tab_session_initialized', 'true');
    return false;
  }

  // Jika belum login, tandai tab sudah siap
  sessionStorage.setItem('tab_session_initialized', 'true');
  return false;
};

let ssoLogoutDialogOpen = false;
let lmsExitDialogOpen = false;

/**
 * Menampilkan pilihan keluar di LMS:
 * 1) Pindah ke Portal Utama (sesi tetap aktif untuk akses KMS tanpa login ulang)
 * 2) Keluar Total (mencabut sesi LMS dan KMS)
 * @param {Object} handlers
 * @param {Function} [handlers.onSwitchToPortal]
 * @param {Function} [handlers.onTotalLogout]
 */
export const promptLmsExit = async ({ onSwitchToPortal, onTotalLogout } = {}) => {
  if (lmsExitDialogOpen) {
    return;
  }

  lmsExitDialogOpen = true;
  try {
    const { default: Swal } = await import('sweetalert2');
    const result = await Swal.fire({
      title: 'Keluar dari LMS?',
      text: 'Pilih pindah ke Portal Utama jika ingin membuka KMS tanpa login ulang, atau keluar total dari seluruh sesi.',
      icon: 'question',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: 'Pindah ke Portal (Tetap Login)',
      denyButtonText: 'Keluar Total (Logout)',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#1D315F',
      denyButtonColor: '#B91C1C',
      cancelButtonColor: '#4B5563',
      reverseButtons: false,
    });

    if (result.isConfirmed) {
      if (typeof onSwitchToPortal === 'function') {
        onSwitchToPortal();
      } else {
        window.history.pushState({ route: 'portal' }, '', '/');
      }
      return;
    }

    if (result.isDenied) {
      if (typeof onTotalLogout === 'function') {
        await onTotalLogout();
      } else {
        await logout();
      }
    }
  } finally {
    lmsExitDialogOpen = false;
  }
};

/**
 * Log out user secara menyeluruh (Single Source of Truth)
 * @param {Function} [navigateCallback] - fungsi navigasi (opsional)
 */
export const logout = async (navigateCallback) => {
  if (isSsoSession()) {
    if (ssoLogoutDialogOpen) {
      return;
    }

    ssoLogoutDialogOpen = true;
    try {
      const { default: Swal } = await import('sweetalert2');
      const result = await Swal.fire({
        title: 'Keluar dari Sesi SSO',
        text: 'Pilih keluar dari layanan CORPU saja atau keluar total dari seluruh layanan SSO SANG BULELENG.',
        icon: 'question',
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: 'Keluar Layanan Ini (Lokal)',
        denyButtonText: 'Keluar Total (Semua Layanan SSO)',
        cancelButtonText: 'Batal',
        confirmButtonColor: '#1D315F',
        denyButtonColor: '#B91C1C',
        cancelButtonColor: '#4B5563',
        reverseButtons: false,
      });

      if (!result.isConfirmed && !result.isDenied) {
        return;
      }

      const mode = result.isDenied ? 'global' : 'local';
      let redirectUrl = '/';

      try {
        const [{ default: api }, { removeCurrentFcmToken }] = await Promise.all([
          import('../api/axios'),
          import('../services/pushNotificationService'),
        ]);
        await removeCurrentFcmToken().catch(() => {});
        const response = await api.post('/sso/logout', { mode });
        if (response?.data?.redirect_url) {
          redirectUrl = response.data.redirect_url;
        }
      } catch (e) {
        redirectUrl = '/';
      }

      clearAuth();
      window.location.assign(redirectUrl || '/');
    } finally {
      ssoLogoutDialogOpen = false;
    }
    return;
  }

  // Opsional: Beritahu backend untuk revoke token secara fire-and-forget
  try {
    const [{ removeCurrentFcmToken }, { default: api }] = await Promise.all([
      import('../services/pushNotificationService'),
      import('../api/axios'),
    ]);
    removeCurrentFcmToken().catch(() => {});
    api.post('/logout').catch(() => {});
  } catch (e) {}

  // Bersihkan seluruh penyimpanan lokal
  clearAuth();

  // Reset URL browser ke root
  window.history.pushState({}, '', '/');

  // Trigger navigasi ke landing
  if (typeof navigateCallback === 'function') {
    navigateCallback('landing');
  } else {
    window.location.href = '/';
  }
};

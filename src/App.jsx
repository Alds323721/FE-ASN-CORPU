import { useState, useEffect, lazy, Suspense } from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import './index.css'
import LandingPage from './pages/LandingPage'
import LoadingSkeleton from './components/LoadingSkeleton'
import AdminLoadingSkeleton from './components/AdminLoadingSkeleton'
import CourseReviewSkeleton from './components/CourseReviewSkeleton'
import AdminKomunitasSkeleton from './Admin-Komunitas/AdminKomunitasSkeleton'
import { isAuthenticated, getUserRole, getUserRoles, getActiveRole, setActiveRole, logout, promptLmsExit, clearAuth, checkNewTabTimeout } from './utils/auth'
import api from './api/axios'

const UserDashboard = lazy(() => import('./pages/UserDashboard'))
const CourseCatalog = lazy(() => import('./pages/CourseCatalog'))
const MyCourses = lazy(() => import('./pages/MyCourses'))
const Community = lazy(() => import('./pages/Community'))
const CourseDetail = lazy(() => import('./pages/CourseDetail'))
const PostTest = lazy(() => import('./pages/PostTest'))
const Kuis = lazy(() => import('./pages/Kuis'))
const TestResult = lazy(() => import('./pages/TestResult'))
const HelpCenter = lazy(() => import('./pages/HelpCenter'))
const Certificates = lazy(() => import('./pages/Certificates'))
const PublicCertificateVerification = lazy(() => import('./pages/PublicCertificateVerification'))
const SsoCallback = lazy(() => import('./pages/SsoCallback'))
const KmsRouter = lazy(() => import('./kms/KmsRouter'))
const AdminDashboard = lazy(() => import('./Admin-BKPSDM/AdminDashboard'))
const UserManagement = lazy(() => import('./Admin-BKPSDM/UserManagement'))
const CommunityManagement = lazy(() => import('./Admin-BKPSDM/CommunityManagement'))
const CourseValidation = lazy(() => import('./Admin-BKPSDM/CourseValidation'))
const CourseReview = lazy(() => import('./Admin-BKPSDM/CourseReview'))
const MonitoringReports = lazy(() => import('./Admin-BKPSDM/MonitoringReports'))
const CategoryManagement = lazy(() => import('./Admin-BKPSDM/CategoryManagement'))
const FaqManagement = lazy(() => import('./Admin-BKPSDM/FaqManagement'))
const AdminKomunitasDashboard = lazy(() => import('./Admin-Komunitas/AdminKomunitasDashboard'))
const PelatihanSaya = lazy(() => import('./Admin-Komunitas/PelatihanSaya'))
const LaporanProgress = lazy(() => import('./Admin-Komunitas/LaporanProgress'))
const KatalogKursus = lazy(() => import('./Admin-Komunitas/KatalogKursus'))
const DetailKursus = lazy(() => import('./Admin-Komunitas/DetailKursus'))
const BankSoal = lazy(() => import('./Admin-Komunitas/BankSoal'))
const PusatBantuan = lazy(() => import('./Admin-Komunitas/PusatBantuan'))
const RootLayout = lazy(() => import('./Admin-System/components/RootLayout'))
const RootDashboard = lazy(() => import('./Admin-System/RootDashboard'))
const RootLogAktivitas = lazy(() => import('./Admin-System/RootLogAktivitas'))
const RootBackupDb = lazy(() => import('./Admin-System/RootBackupDb'))
const RootBackupSertifikatTte = lazy(() => import('./Admin-System/RootBackupSertifikatTte'))
const RootEFileManager = lazy(() => import('./Admin-System/RootEFileManager'))
const RootApiClients = lazy(() => import('./Admin-System/RootApiClients'))

const routePaths = {
  'portal': '/',
  'lms': '/LMS',
  'admin': '/admin',
  'user-management': '/admin/user-management',
  'community-management': '/admin/community-management',
  'category-management': '/admin/category-management',
  'course-validation': '/admin/course-validation',
  'course-review': '/admin/course-validation/review',
  'monitoring-reports': '/admin/monitoring-reports',
  'faq-management': '/admin/faq-management',
  'admin-komunitas': '/admin-komunitas',
  'pelatihan-saya': '/admin-komunitas/pelatihan-saya',
  'laporan-progress': '/admin-komunitas/laporan-progress',
  'katalog-kursus': '/admin-komunitas/katalog-kursus',
  'detail-kursus': '/admin-komunitas/detail-kursus',
  'bank-soal': '/admin-komunitas/bank-soal',
  'pusat-bantuan': '/admin-komunitas/pusat-bantuan',
  'admin-system': '/admin-system',
  'root-log-aktivitas': '/admin-system/log-aktivitas',
  'root-backup-db': '/admin-system/backup-db',
  'root-backup-sertifikat-tte': '/admin-system/backup-sertifikat-tte',
  'root-e-file': '/admin-system/e-file',
  'root-api-clients': '/admin-system/api-clients',
  'dashboard': '/dashboard',
  'catalog': '/catalog',
  'pelatihan': '/catalog',
  'my-courses': '/my-courses',
  'certificates': '/certificates',
  'community': '/community',
  'course-detail': '/course-detail',
  'post-test': '/post-test',
  'kuis': '/kuis',
  'test-result': '/test-result',
  'help-center': '/help-center',
  'validasi-sertifikat': '/validasi-sertifikat',
  'sso-callback': '/sso/callback',
  'sso-login': '/sso/login',
  'kms': '/kms',
};

function App() {
  const [currentRoute, setCurrentRoute] = useState(() => {
    const path = window.location.pathname;

    // Rute Callback & Auto-Launch SSO SANG BULELENG (harus dicek sebelum checkNewTabTimeout dan auth guard)
    if (path === '/sso/callback' || path.startsWith('/sso/callback/')) {
      return 'sso-callback';
    }
    if (path === '/sso/login' || path.startsWith('/sso/login/')) {
      return 'sso-login';
    }

    // Rute Publik Validasi Sertifikat (Bisa diakses siapa saja tanpa login saat scan QR Code)
    if (path.startsWith('/validasi-sertifikat') || path.startsWith('/verify-certificate')) {
      return 'validasi-sertifikat';
    }

    // Rute Publik & Terintegrasi Modul KMS (harus dicek sebelum checkNewTabTimeout & auth guard)
    if (path === '/kms' || path.startsWith('/kms/')) {
      return 'kms';
    }

    // Keamanan: Cek apakah tab baru dibuka lebih dari 5 menit setelah login
    if (checkNewTabTimeout()) {
      clearAuth();
      sessionStorage.setItem('session_timeout_alert', 'true');
      window.history.replaceState({ route: 'lms' }, '', '/');
      return 'lms';
    }

    // Root '/' sebagai Portal Utama, '/LMS' sebagai gerbang LMS
    if (path === '/' || path === '') {
      return 'portal';
    }
    if (path.toLowerCase() === '/lms' || path.toLowerCase() === '/lms/') {
      if (!isAuthenticated()) {
        return 'lms';
      }
    }

    // Jika belum login dan mengakses rute selain / atau /LMS, arahkan ke Landing Page
    if (!isAuthenticated()) {
      window.history.replaceState({ route: 'lms' }, '', '/');
      return 'lms';
    }

    const activeRole = getActiveRole();
    const userRoles = getUserRoles();

    // Rute LMS khusus (/LMS atau /lms) saat sudah login
    if (path.toLowerCase() === '/lms' || path.toLowerCase() === '/lms/') {
      let defaultRoute = 'dashboard';
      if (activeRole === 'root' && userRoles.includes('root')) defaultRoute = 'admin-system';
      else if (activeRole === 'admin_bkpsdm' && userRoles.includes('admin_bkpsdm')) defaultRoute = 'admin';
      else if (activeRole === 'admin_komunitas' && userRoles.includes('admin_komunitas')) defaultRoute = 'admin-komunitas';
      const targetPath = routePaths[defaultRoute] || '/dashboard';
      window.history.replaceState({ route: defaultRoute }, '', targetPath);
      return defaultRoute;
    }

    // Rute khusus Admin System / Root (path /admin-system atau /admin-system/*)
    if (path === '/admin-system' || path.startsWith('/admin-system/')) {
      if (!userRoles.includes('root')) {
        let fallbackRoute = 'dashboard';
        if (userRoles.includes('admin_bkpsdm')) fallbackRoute = 'admin';
        else if (userRoles.includes('admin_komunitas')) fallbackRoute = 'admin-komunitas';
        const fallbackPath = routePaths[fallbackRoute] || '/dashboard';
        window.history.replaceState({ route: fallbackRoute }, '', fallbackPath);
        return fallbackRoute;
      }
      if (activeRole !== 'root') {
        setActiveRole('root');
      }
      if (path === '/admin-system/log-aktivitas') return 'root-log-aktivitas';
      if (path === '/admin-system/backup-db') return 'root-backup-db';
      if (path === '/admin-system/backup-sertifikat-tte') return 'root-backup-sertifikat-tte';
      if (path === '/admin-system/e-file') return 'root-e-file';
      if (path === '/admin-system/api-clients') return 'root-api-clients';
      return 'admin-system';
    }

    // Rute khusus Admin Komunitas (path /admin-komunitas atau /admin-komunitas/*)
    if (path === '/admin-komunitas' || path.startsWith('/admin-komunitas/')) {
      if (!userRoles.includes('admin_komunitas')) {
        let fallbackRoute = 'dashboard';
        if (userRoles.includes('root')) fallbackRoute = 'admin-system';
        else if (userRoles.includes('admin_bkpsdm')) fallbackRoute = 'admin';
        const fallbackPath = routePaths[fallbackRoute] || '/dashboard';
        window.history.replaceState({ route: fallbackRoute }, '', fallbackPath);
        return fallbackRoute;
      }
      if (activeRole !== 'admin_komunitas') {
        setActiveRole('admin_komunitas');
      }
      if (path === '/admin-komunitas/pelatihan-saya') return 'pelatihan-saya';
      if (path === '/admin-komunitas/laporan-progress') return 'laporan-progress';
      if (path === '/admin-komunitas/katalog-kursus') return 'katalog-kursus';
      if (path === '/admin-komunitas/detail-kursus') return 'detail-kursus';
      if (path === '/admin-komunitas/bank-soal') return 'bank-soal';
      if (path === '/admin-komunitas/pusat-bantuan') return 'pusat-bantuan';
      return 'admin-komunitas';
    }

    // Rute khusus Admin BKPSDM (path /admin atau /admin/*)
    if (path === '/admin' || path.startsWith('/admin/')) {
      if (!userRoles.includes('admin_bkpsdm')) {
        let fallbackRoute = 'dashboard';
        if (userRoles.includes('root')) fallbackRoute = 'admin-system';
        else if (userRoles.includes('admin_komunitas')) fallbackRoute = 'admin-komunitas';
        const fallbackPath = routePaths[fallbackRoute] || '/dashboard';
        window.history.replaceState({ route: fallbackRoute }, '', fallbackPath);
        return fallbackRoute;
      }
      if (activeRole !== 'admin_bkpsdm') {
        setActiveRole('admin_bkpsdm');
      }
      if (path === '/admin/user-management') return 'user-management';
      if (path === '/admin/community-management') return 'community-management';
      if (path === '/admin/category-management') return 'category-management';
      if (path === '/admin/course-validation/review') return 'course-review';
      if (path === '/admin/course-validation') return 'course-validation';
      if (path === '/admin/monitoring-reports') return 'monitoring-reports';
      if (path === '/admin/faq-management') return 'faq-management';
      return 'admin';
    }

    // Rute peserta berdasarkan path URL
    if (path === '/dashboard') {
      if (activeRole === 'root' && userRoles.includes('root')) return 'admin-system';
      if (activeRole === 'admin_bkpsdm' && userRoles.includes('admin_bkpsdm')) return 'admin';
      if (activeRole === 'admin_komunitas' && userRoles.includes('admin_komunitas')) return 'admin-komunitas';
      return 'dashboard';
    }
    if (path === '/catalog' || path === '/pelatihan') return 'catalog';
    if (path === '/my-courses') return 'my-courses';
    if (path === '/certificates') return 'certificates';
    if (path === '/community') return 'community';
    if (path === '/course-detail') return 'course-detail';
    if (path === '/post-test') return 'post-test';
    if (path === '/kuis') return 'kuis';
    if (path === '/test-result') return 'test-result';
    if (path === '/help-center') return 'help-center';

    // Rute yang tersimpan di localStorage
    const adminSystemRoutes = ['admin-system', 'root-log-aktivitas', 'root-backup-db', 'root-backup-sertifikat-tte', 'root-e-file', 'root-api-clients'];
    const adminKomunitasRoutes = ['admin-komunitas', 'pelatihan-saya', 'laporan-progress', 'katalog-kursus', 'detail-kursus', 'bank-soal', 'pusat-bantuan'];
    const adminBkpsdmRoutes = ['admin', 'user-management', 'community-management', 'category-management', 'course-validation', 'course-review', 'monitoring-reports', 'faq-management'];

    const savedRoute = localStorage.getItem('current_route');

    if (savedRoute) {
      if (adminSystemRoutes.includes(savedRoute) && userRoles.includes('root') && activeRole === 'root') return savedRoute;
      if (adminBkpsdmRoutes.includes(savedRoute) && userRoles.includes('admin_bkpsdm') && activeRole === 'admin_bkpsdm') return savedRoute;
      if (adminKomunitasRoutes.includes(savedRoute) && userRoles.includes('admin_komunitas') && activeRole === 'admin_komunitas') return savedRoute;
      if (!adminSystemRoutes.includes(savedRoute) && !adminBkpsdmRoutes.includes(savedRoute) && !adminKomunitasRoutes.includes(savedRoute) && savedRoute !== 'landing') return savedRoute;
    }

    if (activeRole === 'root' && userRoles.includes('root')) return 'admin-system';
    if (activeRole === 'admin_bkpsdm' && userRoles.includes('admin_bkpsdm')) return 'admin';
    if (activeRole === 'admin_komunitas' && userRoles.includes('admin_komunitas')) return 'admin-komunitas';
    return 'dashboard';
  })
  const [kmsLocation, setKmsLocation] = useState(() => `${window.location.pathname}${window.location.search}`)
  const [isLoading, setIsLoading] = useState(() => !(currentRoute === 'portal' || (!isAuthenticated() && currentRoute === 'lms')))
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [showLoginSuccess, setShowLoginSuccess] = useState(false)
  const [sessionTimeoutAlert, setSessionTimeoutAlert] = useState(false)

  const adminSystemRoutes = ['admin-system', 'root-log-aktivitas', 'root-backup-db', 'root-backup-sertifikat-tte', 'root-e-file', 'root-api-clients'];
  const adminKomunitasRoutes = ['admin-komunitas', 'pelatihan-saya', 'laporan-progress', 'katalog-kursus', 'detail-kursus', 'bank-soal', 'pusat-bantuan'];
  const adminBkpsdmRoutes = ['admin', 'user-management', 'community-management', 'category-management', 'course-validation', 'course-review', 'monitoring-reports', 'faq-management'];

  useEffect(() => {
    // Bersihkan sisa token lama di localStorage (migrasi ke cookie HttpOnly)
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');

    // Validasi sesi cookie HttpOnly di latar belakang bila profil lokal masih tersimpan
    if (isAuthenticated()) {
      api.get('/me').catch(() => {});
    }

    // Tampilkan notifikasi jika tab baru dibuka setelah batas sesi kedaluwarsa
    if (sessionStorage.getItem('session_timeout_alert')) {
      sessionStorage.removeItem('session_timeout_alert');
      setSessionTimeoutAlert(true);
      const alertTimer = setTimeout(() => {
        setSessionTimeoutAlert(false);
      }, 7000);
    }

    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 40)

    // Logika Keamanan: Cegah tombol Back browser kembali ke halaman login saat sudah login
    const handlePopState = (event) => {
      const path = window.location.pathname;
      if (path === '/sso/callback' || path.startsWith('/sso/callback/')) {
        setCurrentRoute('sso-callback');
        return;
      }
      if (path === '/sso/login' || path.startsWith('/sso/login/')) {
        setCurrentRoute('sso-login');
        return;
      }
      if (path.startsWith('/validasi-sertifikat') || path.startsWith('/verify-certificate')) {
        setCurrentRoute('validasi-sertifikat');
        return;
      }
      if (path === '/kms' || path.startsWith('/kms/')) {
        setCurrentRoute('kms');
        setKmsLocation(`${window.location.pathname}${window.location.search}`);
        return;
      }

      if (path === '/' || path === '') {
        setCurrentRoute('portal');
        return;
      }

      if (path.toLowerCase() === '/lms' || path.toLowerCase() === '/lms/') {
        if (!isAuthenticated()) {
          setCurrentRoute('lms');
          return;
        }
      }

      if (isAuthenticated()) {
        const path = window.location.pathname;
        const activeRole = getActiveRole();
        const userRoles = getUserRoles();

        let defaultRoute = 'dashboard';
        if (activeRole === 'root' && userRoles.includes('root')) {
          defaultRoute = 'admin-system';
        } else if (activeRole === 'admin_bkpsdm' && userRoles.includes('admin_bkpsdm')) {
          defaultRoute = 'admin';
        } else if (activeRole === 'admin_komunitas' && userRoles.includes('admin_komunitas')) {
          defaultRoute = 'admin-komunitas';
        }
        const defaultPath = routePaths[defaultRoute] || '/dashboard';

        // Jika tombol Back ditekan menuju root '/' atau portal:
        if (path === '/' || event.state?.route === 'portal') {
          setCurrentRoute('portal');
        } else if (event.state?.route === 'lms') {
          window.history.pushState({ route: defaultRoute }, '', defaultPath);
          setCurrentRoute(defaultRoute);
          localStorage.setItem('current_route', defaultRoute);
        } else if (event.state?.route) {
          // Navigasi back/forward antar halaman internal yang valid
          setCurrentRoute(event.state.route);
          localStorage.setItem('current_route', event.state.route);
        } else {
          // Jika event.state kosong (mis. klik anchor '#' pada halaman yang sama), pertahankan rute sesuai URL path
          const matchedEntry = Object.entries(routePaths).find(([, p]) => p === path);
          const resolvedRoute = matchedEntry ? matchedEntry[0] : (localStorage.getItem('current_route') || defaultRoute);
          window.history.replaceState({ route: resolvedRoute }, '', routePaths[resolvedRoute] || path);
          setCurrentRoute(resolvedRoute);
        }
      } else {
        if (path.toLowerCase() === '/lms') {
          setCurrentRoute('lms');
        } else {
          setCurrentRoute('portal');
        }
      }
    };

    // Sinkronisasi pembersihan sesi antar tab
    const handleStorageChange = (event) => {
      if ((event.key === 'user' || event.key === 'auth_session_active') && !event.newValue) {
        clearAuth();
        window.history.replaceState({ route: 'portal' }, '', '/');
        setCurrentRoute('portal');
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [])

  const handleTotalLogout = () => {
    logout(() => {
      window.history.replaceState({ route: 'portal' }, '', '/');
      setCurrentRoute('portal');
    });
  };

  const handleLogout = () => {
    promptLmsExit({
      onSwitchToPortal: () => handleNavigate('portal'),
      onTotalLogout: handleTotalLogout,
    });
  };

  const handleLoginSuccess = (intendedRoute) => {
    setShowLoginSuccess(true);
    setSessionTimeoutAlert(false);
    sessionStorage.setItem('tab_session_initialized', 'true');
    setTimeout(() => setShowLoginSuccess(false), 3000);

    const savedKmsReturn = sessionStorage.getItem('kms_return_to');
    const kmsTarget = (typeof intendedRoute === 'string' && (intendedRoute === '/kms' || intendedRoute.startsWith('/kms/')))
      ? intendedRoute
      : ((savedKmsReturn && (savedKmsReturn === '/kms' || savedKmsReturn.startsWith('/kms/'))) ? savedKmsReturn : null);

    if (kmsTarget) {
      sessionStorage.removeItem('kms_return_to');
      window.history.replaceState({ route: 'kms' }, '', kmsTarget);
      setCurrentRoute('kms');
      setKmsLocation(kmsTarget);
      window.scrollTo(0, 0);
      return;
    }

    const activeRole = getActiveRole();
    const userRoles = getUserRoles();

    let target = 'dashboard';
    if (activeRole === 'root' && userRoles.includes('root')) {
      target = 'admin-system';
    } else if (activeRole === 'admin_bkpsdm' && userRoles.includes('admin_bkpsdm')) {
      target = 'admin';
    } else if (activeRole === 'admin_komunitas' && userRoles.includes('admin_komunitas')) {
      target = 'admin-komunitas';
    }

    const targetPath = routePaths[target] || '/dashboard';

    // Gantikan riwayat browser agar tombol back tidak mengarah ke form login
    window.history.replaceState({ route: target }, '', targetPath);
    window.history.pushState({ route: target }, '', targetPath);

    handleNavigate(target);
  };

  const handleNavigate = (route) => {
    if (route === 'logout') {
      handleLogout();
      return;
    }

    if (route === 'portal') {
      setIsTransitioning(false);
      setCurrentRoute('portal');
      window.history.pushState({ route: 'portal' }, '', '/');
      window.scrollTo(0, 0);
      return;
    }

    const activeRole = getActiveRole();
    const userRoles = getUserRoles();
    let targetRoute = route;

    if (route === 'lms' || route === 'landing') {
      if (isAuthenticated()) {
        let defaultRoute = 'dashboard';
        if (activeRole === 'root' && userRoles.includes('root')) defaultRoute = 'admin-system';
        else if (activeRole === 'admin_bkpsdm' && userRoles.includes('admin_bkpsdm')) defaultRoute = 'admin';
        else if (activeRole === 'admin_komunitas' && userRoles.includes('admin_komunitas')) defaultRoute = 'admin-komunitas';
        targetRoute = defaultRoute;
      } else {
        setIsTransitioning(false);
        setCurrentRoute('lms');
        window.history.pushState({ route: 'lms' }, '', '/LMS');
        window.scrollTo(0, 0);
        return;
      }
    }

    if (route === 'validasi-sertifikat') {
      setIsTransitioning(false);
      setCurrentRoute('validasi-sertifikat');
      window.scrollTo(0, 0);
      return;
    }

    if (route === 'kms' || (typeof route === 'string' && (route === '/kms' || route.startsWith('/kms/') || route.startsWith('/kms?')))) {
      const targetPath = (typeof route === 'string' && route.startsWith('/kms')) ? route : '/kms';
      setIsTransitioning(false);
      if (window.location.pathname + window.location.search !== targetPath) {
        window.history.pushState({ route: 'kms' }, '', targetPath);
      }
      setCurrentRoute('kms');
      setKmsLocation(targetPath);
      window.scrollTo(0, 0);
      return;
    }

    // Proteksi: jika belum login, arahkan ke portal
    if (!isAuthenticated()) {
      handleTotalLogout();
      setIsTransitioning(false);
      window.scrollTo(0, 0);
      return;
    }

    // Proteksi rute berbasis peran (Role-Based Access Control)
    if (adminSystemRoutes.includes(route)) {
      if (!userRoles.includes('root')) {
        targetRoute = userRoles.includes('admin_bkpsdm') ? 'admin' : (userRoles.includes('admin_komunitas') ? 'admin-komunitas' : 'dashboard');
      } else if (activeRole !== 'root') {
        setActiveRole('root');
      }
    } else if (adminBkpsdmRoutes.includes(route)) {
      if (!userRoles.includes('admin_bkpsdm')) {
        targetRoute = userRoles.includes('root') ? 'admin-system' : (userRoles.includes('admin_komunitas') ? 'admin-komunitas' : 'dashboard');
      } else if (activeRole !== 'admin_bkpsdm') {
        setActiveRole('admin_bkpsdm');
      }
    } else if (adminKomunitasRoutes.includes(route)) {
      if (!userRoles.includes('admin_komunitas')) {
        targetRoute = userRoles.includes('root') ? 'admin-system' : (userRoles.includes('admin_bkpsdm') ? 'admin' : 'dashboard');
      } else if (activeRole !== 'admin_komunitas') {
        setActiveRole('admin_komunitas');
      }
    } else if (route === 'dashboard') {
      if (activeRole === 'root' && userRoles.includes('root')) {
        targetRoute = 'admin-system';
      } else if (activeRole === 'admin_bkpsdm' && userRoles.includes('admin_bkpsdm')) {
        targetRoute = 'admin';
      } else if (activeRole === 'admin_komunitas' && userRoles.includes('admin_komunitas')) {
        targetRoute = 'admin-komunitas';
      }
    }

    const targetPath = routePaths[targetRoute] || '/dashboard';

    if (targetRoute === currentRoute) {
      window.history.replaceState({ route: targetRoute }, '', targetPath);
      window.scrollTo(0, 0);
      return;
    }

    setIsTransitioning(true)
    setCurrentRoute(targetRoute)
    localStorage.setItem('current_route', targetRoute);

    window.history.pushState({ route: targetRoute }, '', targetPath);

    setIsTransitioning(false)
    window.scrollTo(0, 0)
  }

  if (isLoading || isTransitioning) {
    if (adminSystemRoutes.includes(currentRoute)) {
      return <AdminLoadingSkeleton />
    }
    if (currentRoute === 'admin-komunitas' || currentRoute === 'pelatihan-saya' || currentRoute === 'laporan-progress' || currentRoute === 'katalog-kursus' || currentRoute === 'detail-kursus' || currentRoute === 'bank-soal' || currentRoute === 'pusat-bantuan') {
      return <AdminKomunitasSkeleton />
    }
    if (currentRoute === 'course-review') {
      return <CourseReviewSkeleton />
    }
    if (currentRoute === 'admin' || currentRoute === 'user-management' || currentRoute === 'community-management' || currentRoute === 'category-management' || currentRoute === 'course-validation' || currentRoute === 'monitoring-reports' || currentRoute === 'faq-management') {
      return <AdminLoadingSkeleton />
    }
    return <LoadingSkeleton />
  }

  const renderRoute = () => {
    // Rute Callback & Auto-Launch SSO SANG BULELENG
    if (currentRoute === 'sso-callback' || currentRoute === 'sso-login') {
      return (
        <SsoCallback
          mode={currentRoute === 'sso-login' ? 'launch' : 'callback'}
          onLoginSuccess={handleLoginSuccess}
          onBackToHome={() => {
            window.history.replaceState({ route: 'portal' }, '', '/');
            setCurrentRoute('portal');
          }}
        />
      );
    }

    // Rute Publik Validasi Sertifikat dapat diakses siapa pun tanpa login
    if (currentRoute === 'validasi-sertifikat') {
      const path = window.location.pathname;
      const pathParts = path.split('/');
      let initialCode = '';
      if (pathParts.length > 2 && (pathParts[1] === 'validasi-sertifikat' || pathParts[1] === 'verify-certificate')) {
        initialCode = decodeURIComponent(pathParts.slice(2).join('/'));
      }
      return <PublicCertificateVerification initialCode={initialCode} onNavigate={handleNavigate} />;
    }

    // Rute Publik & Terintegrasi Knowledge Management System (/kms dan /kms/*)
    if (currentRoute === 'kms') {
      return (
        <KmsRouter
          currentPath={kmsLocation}
          onNavigate={handleNavigate}
          onLoginSuccess={handleLoginSuccess}
          onLogout={handleTotalLogout}
        />
      );
    }

    // Rute Portal Utama (/): tetap dapat diakses baik sebelum maupun sesudah login
    if (currentRoute === 'portal') {
      return <LandingPage onLogin={handleLoginSuccess} onNavigate={handleNavigate} onLogout={handleTotalLogout} />;
    }

    // Rute Landing Page LMS (/LMS)
    if (currentRoute === 'lms' || currentRoute === 'landing') {
      if (!isAuthenticated()) {
        return <LandingPage onLogin={handleLoginSuccess} onNavigate={handleNavigate} onLogout={handleTotalLogout} />;
      }
    }

    // Jika tidak terautentikasi dan mencoba render rute lain, arahkan ke LandingPage
    if (!isAuthenticated()) {
      return <LandingPage onLogin={handleLoginSuccess} onNavigate={handleNavigate} onLogout={handleTotalLogout} />;
    }

    const activeRole = getActiveRole();
    const userRoles = getUserRoles();

    // KEAMANAN: Jika user sudah login dan mengakses rute 'lms' atau 'landing', langsung arahkan ke Dashboard
    if (isAuthenticated() && (currentRoute === 'lms' || currentRoute === 'landing')) {
      if (activeRole === 'root' && userRoles.includes('root')) {
        return (
          <RootLayout currentRoute="admin-system" onNavigate={handleNavigate} onLogout={handleLogout}>
            <RootDashboard onNavigate={handleNavigate} />
          </RootLayout>
        );
      }
      if (activeRole === 'admin_bkpsdm' && userRoles.includes('admin_bkpsdm')) {
        return <AdminDashboard onNavigate={handleNavigate} onLogout={handleLogout} />;
      }
      if (activeRole === 'admin_komunitas' && userRoles.includes('admin_komunitas')) {
        return <AdminKomunitasDashboard onNavigate={handleNavigate} onLogout={handleLogout} />;
      }
      return <UserDashboard onLogout={handleLogout} onNavigate={handleNavigate} />;
    }

    // Guard: Mencoba render rute Admin System tanpa wewenang sah root
    if (adminSystemRoutes.includes(currentRoute) && !userRoles.includes('root')) {
      return <UserDashboard onLogout={handleLogout} onNavigate={handleNavigate} />;
    }

    // Guard: Mencoba render rute BKPSDM tanpa wewenang sah dari Admin-BKPSDM
    if (adminBkpsdmRoutes.includes(currentRoute) && !userRoles.includes('admin_bkpsdm')) {
      return <UserDashboard onLogout={handleLogout} onNavigate={handleNavigate} />;
    }

    // Guard: Mencoba render rute Komunitas tanpa wewenang sah dari Admin-BKPSDM
    if (adminKomunitasRoutes.includes(currentRoute) && !userRoles.includes('admin_komunitas')) {
      return <UserDashboard onLogout={handleLogout} onNavigate={handleNavigate} />;
    }

    // Rute Admin System (Root)
    if (adminSystemRoutes.includes(currentRoute)) {
      return (
        <RootLayout currentRoute={currentRoute} onNavigate={handleNavigate} onLogout={handleLogout}>
          {currentRoute === 'admin-system' && <RootDashboard onNavigate={handleNavigate} />}
          {currentRoute === 'root-log-aktivitas' && <RootLogAktivitas />}
          {currentRoute === 'root-backup-db' && <RootBackupDb />}
          {currentRoute === 'root-backup-sertifikat-tte' && <RootBackupSertifikatTte />}
          {currentRoute === 'root-e-file' && <RootEFileManager />}
          {currentRoute === 'root-api-clients' && <RootApiClients />}
        </RootLayout>
      );
    }

    if (currentRoute === 'admin-komunitas') {
      return <AdminKomunitasDashboard onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'pelatihan-saya') {
      return <PelatihanSaya onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'laporan-progress') {
      return <LaporanProgress onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'katalog-kursus') {
      return <KatalogKursus onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'detail-kursus') {
      return <DetailKursus onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'bank-soal') {
      return <BankSoal onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'pusat-bantuan') {
      return <PusatBantuan onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'admin') {
      return <AdminDashboard onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'user-management') {
      return <UserManagement onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'community-management') {
      return <CommunityManagement onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'category-management') {
      return <CategoryManagement onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'course-validation') {
      return <CourseValidation onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'course-review') {
      return <CourseReview onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'monitoring-reports') {
      return <MonitoringReports onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'faq-management') {
      return <FaqManagement onNavigate={handleNavigate} onLogout={handleLogout} />
    }

    if (currentRoute === 'dashboard') {
      return <UserDashboard onLogout={handleLogout} onNavigate={handleNavigate} />
    }

    if (currentRoute === 'catalog' || currentRoute === 'pelatihan') {
      return <CourseCatalog onNavigate={handleNavigate} />
    }

    if (currentRoute === 'my-courses') {
      return <MyCourses onNavigate={handleNavigate} />
    }

    if (currentRoute === 'certificates') {
      return <Certificates onNavigate={handleNavigate} />
    }

    if (currentRoute === 'community') {
      return <Community onNavigate={handleNavigate} />
    }

    if (currentRoute === 'course-detail') {
      return <CourseDetail onNavigate={handleNavigate} onBack={() => handleNavigate('my-courses')} fromPage="dashboard" />
    }

    if (currentRoute === 'post-test') {
      return <PostTest onNavigate={handleNavigate} onBack={() => handleNavigate('course-detail')} />
    }

    if (currentRoute === 'kuis') {
      return <Kuis onNavigate={handleNavigate} onBack={() => handleNavigate('course-detail')} />
    }

    if (currentRoute === 'test-result') {
      return <TestResult onNavigate={handleNavigate} />
    }

    if (currentRoute === 'help-center') {
      return <HelpCenter onNavigate={handleNavigate} />
    }

    return <LandingPage onLogin={handleLoginSuccess} onNavigate={handleNavigate} onLogout={handleTotalLogout} />;
  };

  const renderSuspenseFallback = () => {
    if (adminSystemRoutes.includes(currentRoute)) {
      return <AdminLoadingSkeleton />
    }
    if (adminKomunitasRoutes.includes(currentRoute)) {
      return <AdminKomunitasSkeleton />
    }
    if (currentRoute === 'course-review') {
      return <CourseReviewSkeleton />
    }
    if (adminBkpsdmRoutes.includes(currentRoute)) {
      return <AdminLoadingSkeleton />
    }
    return <LoadingSkeleton />
  }

  return (
    <>
      {showLoginSuccess && (
        <div className="fixed top-6 right-6 z-[99999] bg-green-50 border-l-4 border-green-500 p-4 rounded-md shadow-xl flex items-start gap-3 animate-in slide-in-from-top-4 fade-in duration-300">
          <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" />
          <div>
            <h4 className="text-green-800 font-bold text-sm">Login Berhasil</h4>
            <p className="text-green-600 text-xs mt-1 font-semibold">Selamat datang kembali di platform Buleleng ASN CORPU!</p>
          </div>
        </div>
      )}
      {sessionTimeoutAlert && (
        <div className="fixed top-6 right-6 z-[99999] bg-amber-50 border-l-4 border-amber-500 p-4 rounded-md shadow-xl flex items-start gap-3 animate-in slide-in-from-top-4 fade-in duration-300 max-w-md">
          <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
          <div className="flex-1">
            <h4 className="text-amber-800 font-bold text-sm">Sesi Berakhir Demi Keamanan</h4>
            <p className="text-amber-700 text-xs mt-1 leading-relaxed">
              Tab baru dibuka lebih dari 5 menit setelah waktu login Anda. Demi faktor keamanan akun, Anda dipersilakan untuk login ulang.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSessionTimeoutAlert(false)}
            className="text-amber-500 hover:text-amber-700 text-xs font-bold ml-2 transition-colors"
          >
            ✕
          </button>
        </div>
      )}
      <Suspense fallback={renderSuspenseFallback()}>
        {renderRoute()}
      </Suspense>
    </>
  )
}

export default App

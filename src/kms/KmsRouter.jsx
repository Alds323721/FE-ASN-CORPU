import React, { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import AuthModal from '../pages/LandingPage/AuthModal';
import useKmsAuth from './hooks/useKmsAuth';
import KmsLayout from './components/KmsLayout';
import { KmsPageTransitionLoader } from './components/KmsStateFeedback';
import KmsHomePage from './pages/KmsHomePage';
import KmsRepositoryPage from './pages/KmsRepositoryPage';
import KmsKnowledgeDetailPage from './pages/KmsKnowledgeDetailPage';
import KmsGuidelinesPage from './pages/KmsGuidelinesPage';
import KmsContributePage from './pages/KmsContributePage';
import KmsMyContributionsPage from './pages/KmsMyContributionsPage';
import KmsReviewListPage from './pages/KmsReviewListPage';
import KmsReviewDetailPage from './pages/KmsReviewDetailPage';
import KmsAdminDashboardPage from './pages/admin/KmsAdminDashboardPage';
import KmsAdminSubmissionsPage from './pages/admin/KmsAdminSubmissionsPage';
import KmsAdminTaxonomyPage from './pages/admin/KmsAdminTaxonomyPage';
import KmsAdminGuidelinesPage from './pages/admin/KmsAdminGuidelinesPage';
import './styles/kms.css';

function parseKmsRoute(pathname) {
  const clean = (pathname || '/kms').replace(/\/+$/, '') || '/kms';

  if (clean === '/kms') {
    return { view: 'home', path: clean };
  }
  if (clean === '/kms/repository') {
    return { view: 'repository', path: clean };
  }
  if (clean.startsWith('/kms/knowledge/')) {
    const slug = decodeURIComponent(clean.slice('/kms/knowledge/'.length));
    return { view: 'detail', slug, path: clean };
  }
  if (clean === '/kms/guidelines') {
    return { view: 'guidelines', path: clean };
  }
  if (clean === '/kms/contribute') {
    return { view: 'contribute', knowledgeId: null, path: clean, requiresAuth: true, requiresContributor: true };
  }
  if (clean.startsWith('/kms/contributions/') && clean.endsWith('/edit')) {
    const knowledgeId = decodeURIComponent(
      clean.slice('/kms/contributions/'.length, -'/edit'.length)
    );
    return { view: 'contribute', knowledgeId, path: clean, requiresAuth: true, requiresContributor: true };
  }
  if (clean === '/kms/my-contributions') {
    return { view: 'my-contributions', path: clean, requiresAuth: true, requiresContributor: true };
  }
  if (clean === '/kms/review') {
    return { view: 'review-list', path: clean, requiresAuth: true };
  }
  if (clean.startsWith('/kms/review/')) {
    const reviewId = decodeURIComponent(clean.slice('/kms/review/'.length));
    return { view: 'review-detail', reviewId, path: clean, requiresAuth: true };
  }
  if (clean === '/kms/admin') {
    return { view: 'admin-dashboard', path: clean, requiresAuth: true, requiresAdmin: true };
  }
  if (clean === '/kms/admin/submissions') {
    return { view: 'admin-submissions', submissionId: null, path: clean, requiresAuth: true, requiresAdmin: true };
  }
  if (clean.startsWith('/kms/admin/submissions/')) {
    const submissionId = decodeURIComponent(clean.slice('/kms/admin/submissions/'.length));
    return { view: 'admin-submissions', submissionId, path: clean, requiresAuth: true, requiresAdmin: true };
  }
  if (clean === '/kms/admin/categories') {
    return { view: 'admin-categories', path: clean, requiresAuth: true, requiresAdmin: true };
  }
  if (clean === '/kms/admin/guidelines') {
    return { view: 'admin-guidelines', path: clean, requiresAuth: true, requiresAdmin: true };
  }

  return { view: 'home', path: '/kms' };
}

export default function KmsRouter({ currentPath, onNavigate, onLoginSuccess, onLogout }) {
  const auth = useKmsAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [intendedReturnPath, setIntendedReturnPath] = useState('/kms');
  const [isRouteLoading, setIsRouteLoading] = useState(false);

  const activeLocation = currentPath || `${window.location.pathname}${window.location.search}`;
  const [activePathname, activeSearch = ''] = activeLocation.split('?');
  const routeInfo = parseKmsRoute(activePathname);
  const prevPathRef = useRef(routeInfo.path);

  useEffect(() => {
    if (prevPathRef.current === routeInfo.path) {
      return undefined;
    }
    prevPathRef.current = routeInfo.path;

    if (import.meta.env.MODE === 'test') {
      return undefined;
    }

    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    setIsRouteLoading(true);
    const timer = setTimeout(() => {
      setIsRouteLoading(false);
    }, 340);

    return () => clearTimeout(timer);
  }, [routeInfo.path]);

  const openLoginModal = (returnPath = '/kms') => {
    const safeReturn = returnPath && returnPath.startsWith('/kms') ? returnPath : '/kms';
    setIntendedReturnPath(safeReturn);
    sessionStorage.setItem('kms_return_to', safeReturn);
    setShowAuth(true);
  };

  const handleSwitchRole = async (targetRole) => {
    if (typeof auth.switchRole !== 'function') return false;
    const ok = await auth.switchRole(targetRole);
    if (!ok) return false;

    if (
      (routeInfo.requiresAdmin && targetRole !== 'admin_bkpsdm') ||
      (routeInfo.requiresContributor && targetRole !== 'admin_komunitas')
    ) {
      onNavigate('/kms');
    }

    return true;
  };

  const renderPage = () => {
    if (routeInfo.requiresAuth && !auth.authenticated) {
      return (
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="max-w-md mx-auto rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#1D315F] text-white flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-[#1D315F]">Autentikasi LMS Diperlukan</h1>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Silakan masuk menggunakan akun LMS ASN CORPU Anda untuk mengakses fitur kontribusi, peninjauan, atau pengelolaan KMS.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openLoginModal(routeInfo.path)}
                className="min-h-[44px] px-5 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F]"
              >
                Masuk dengan Akun LMS
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/kms')}
                className="min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F]"
              >
                Kembali ke Beranda KMS
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (routeInfo.requiresContributor && !auth.loadingCapabilities && !auth.canContribute) {
      return (
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="max-w-md mx-auto rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#1D315F] text-white flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-[#1D315F]">Akses Terbatas Admin Komunitas</h1>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Pengajuan dan pengelolaan kontribusi pengetahuan KMS hanya tersedia bagi pengguna yang ditetapkan sebagai Admin Komunitas.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/kms')}
              className="min-h-[44px] px-5 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549]"
            >
              Kembali ke Beranda KMS
            </button>
          </div>
        </div>
      );
    }

    if (routeInfo.requiresAdmin && !auth.isAdminBkpsdm) {
      return (
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="max-w-md mx-auto rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#1D315F] text-white flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-[#1D315F]">Akses Terbatas Admin BKPSDM</h1>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Halaman pengelolaan KMS hanya dapat diakses oleh pengguna dengan peran Admin BKPSDM.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/kms')}
              className="min-h-[44px] px-5 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549]"
            >
              Kembali ke Beranda KMS
            </button>
          </div>
        </div>
      );
    }

    switch (routeInfo.view) {
      case 'home':
        return <KmsHomePage auth={auth} onNavigate={onNavigate} onOpenLogin={openLoginModal} />;
      case 'repository':
        return <KmsRepositoryPage key={activeSearch} onNavigate={onNavigate} />;
      case 'detail':
        return (
          <KmsKnowledgeDetailPage
            slug={routeInfo.slug}
            auth={auth}
            onNavigate={onNavigate}
            onOpenLogin={openLoginModal}
          />
        );
      case 'guidelines':
        return <KmsGuidelinesPage key={activeSearch} auth={auth} onNavigate={onNavigate} onOpenLogin={openLoginModal} />;
      case 'contribute':
        return <KmsContributePage knowledgeId={routeInfo.knowledgeId} auth={auth} onNavigate={onNavigate} />;
      case 'my-contributions':
        return <KmsMyContributionsPage onNavigate={onNavigate} />;
      case 'review-list':
        return <KmsReviewListPage auth={auth} onNavigate={onNavigate} />;
      case 'review-detail':
        return <KmsReviewDetailPage reviewId={routeInfo.reviewId} onNavigate={onNavigate} />;
      case 'admin-dashboard':
        return <KmsAdminDashboardPage auth={auth} onNavigate={onNavigate} />;
      case 'admin-submissions':
        return <KmsAdminSubmissionsPage submissionId={routeInfo.submissionId} onNavigate={onNavigate} />;
      case 'admin-categories':
        return <KmsAdminTaxonomyPage onNavigate={onNavigate} />;
      case 'admin-guidelines':
        return <KmsAdminGuidelinesPage onNavigate={onNavigate} />;
      default:
        return <KmsHomePage auth={auth} onNavigate={onNavigate} onOpenLogin={openLoginModal} />;
    }
  };

  return (
    <>
      <KmsLayout
        currentSubPath={routeInfo.path}
        auth={auth}
        onNavigate={onNavigate}
        onOpenLogin={openLoginModal}
        onSwitchRole={handleSwitchRole}
        onLogout={onLogout}
      >
        {renderPage()}
        {isRouteLoading && <KmsPageTransitionLoader />}
      </KmsLayout>

      <AuthModal
        showAuth={showAuth}
        setShowAuth={setShowAuth}
        onLogin={() => {
          setShowAuth(false);
          onLoginSuccess(intendedReturnPath);
        }}
      />
    </>
  );
}

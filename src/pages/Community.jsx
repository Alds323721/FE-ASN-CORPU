import { useState, useEffect, useRef } from 'react';
import Swal from 'sweetalert2';
import api from '../api/axios';
import logoImg from '../assets/logo-removebg-preview 1.png';
import asnCorpuLogo from '../assets/ASN-CORPU.png';
import hiasanImg from '../assets/Hiasan.png';
import ProfileDropdown from '../components/ProfileDropdown';
import LanguageDropdown from '../components/LanguageDropdown';
import Footer from '../components/Footer';
import { useLanguage } from '../context/LanguageContext';
import {
  ChevronDown, Menu, X,
  Mail, Phone, MapPin, Users, BookOpen,
  ArrowRight, ChevronLeft, ChevronRight, Check, Lock, Search
} from 'lucide-react';

/* ── Navbar ───────────────────────────────────── */
const CommunityNavbar = ({ onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <nav className="flex justify-between items-center py-4 px-6 md:px-12 bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="flex items-center gap-2 sm:gap-3">
        <img src={logoImg} alt="Logo BKPSDM" className="w-8 h-8 object-contain" />
        <img src={asnCorpuLogo} alt="Logo ASN Corpu" className="w-8 h-8 object-contain" />
        <span className="font-semibold text-xl text-[#1D315F]">Buleleng ASN Corpu</span>
      </div>

      {/* Desktop */}
      <div className="hidden md:flex items-center gap-8 text-[#1D315F] font-semibold text-sm">
        <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-[#006A63] transition-colors pb-1 cursor-pointer">{t('nav.dashboard')}</button>
        <button type="button" onClick={() => onNavigate('community')} className="text-[#006A63] border-b-2 border-[#006A63] pb-1 cursor-pointer">{t('nav.community')}</button>
        <button type="button" onClick={() => onNavigate('catalog')} className="hover:text-[#006A63] transition-colors pb-1 cursor-pointer">{t('nav.catalog')}</button>
        <button type="button" onClick={() => onNavigate('my-courses')} className="hover:text-[#006A63] transition-colors pb-1 cursor-pointer">{t('nav.myCourses')}</button>
        <button type="button" onClick={() => onNavigate('certificates')} className="hover:text-[#006A63] transition-colors pb-1 cursor-pointer">{t('nav.certificates')}</button>
        <button type="button" onClick={() => onNavigate('help-center')} className="hover:text-[#006A63] transition-colors pb-1 cursor-pointer">{t('nav.helpCenter')}</button>
        <div className="flex items-center gap-4 ml-4 border-l border-gray-200 pl-6">
          <LanguageDropdown />
          <ProfileDropdown onNavigate={onNavigate} />
        </div>
      </div>

      {/* Mobile button */}
      <div className="md:hidden flex items-center gap-3">
        <LanguageDropdown />
        <button onClick={() => setMobileOpen(!mobileOpen)} className="text-[#1D315F]">
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>
      {mobileOpen && (
        <div className="absolute top-full left-0 w-full bg-white border-b border-gray-100 shadow-md md:hidden flex flex-col py-4 px-6 gap-4 text-[#1D315F] font-semibold text-sm z-50">
          <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-[#006A63] cursor-pointer">{t('nav.dashboard')}</button>
          <button type="button" onClick={() => onNavigate('community')} className="text-[#006A63] cursor-pointer">{t('nav.community')}</button>
          <button type="button" onClick={() => onNavigate('catalog')} className="hover:text-[#006A63] cursor-pointer">{t('nav.catalog')}</button>
          <button type="button" onClick={() => onNavigate('my-courses')} className="hover:text-[#006A63] cursor-pointer">{t('nav.myCourses')}</button>
          <button type="button" onClick={() => onNavigate('certificates')} className="hover:text-[#006A63] cursor-pointer">{t('nav.certificates')}</button>
          <button type="button" onClick={() => onNavigate('help-center')} className="hover:text-[#006A63] cursor-pointer">{t('nav.helpCenter')}</button>
        </div>
      )}
    </nav>
  );
};

/* ── Page Header ──────────────────────────────── */
const PageHeader = () => {
  const { t } = useLanguage();
  return (
    <div className="bg-[#1D315F] py-10 px-6 md:px-12 relative overflow-hidden" style={{ backgroundImage: `url(${hiasanImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-[#1D315F] opacity-55"></div>
      <div className="max-w-7xl mx-auto relative z-10">
        <h1 className="text-white text-3xl md:text-4xl font-semibold">{t('community.title')}</h1>
      </div>
    </div>
  );
};

/* ── Community Card ───────────────────────────── */
const CommunityCard = ({ id, image, thumbnail_url, category, title, description, members, courses, isJoined, canJoin = true, is_umum = false, onJoin, onNavigate, nama_ketua }) => {
  const { t, language } = useLanguage();
  const isRestricted = !is_umum && (!isJoined && !canJoin);

  return (
    <div className={`bg-white border rounded-lg overflow-hidden flex flex-col transition-all duration-200 ${isRestricted
        ? 'border-gray-200 bg-gray-50/60'
        : 'border-[#BBC9C7] hover:shadow-lg hover:-translate-y-1'
      }`}>
      <div className="h-44 relative overflow-hidden">
        <img
          src={thumbnail_url || image || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop'}
          alt={title}
          className={`w-full h-full object-cover transition-transform duration-300 ${isRestricted ? 'opacity-80 grayscale-[25%]' : 'hover:scale-105'}`}
        />
        {is_umum ? (
          <div className="absolute top-3 left-3 bg-teal-600/95 backdrop-blur-sm text-white text-[11px] font-bold px-3 py-1 rounded shadow-sm">
            {t('community.general')}
          </div>
        ) : (
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-[#1D315F] text-[11px] font-bold px-3 py-1 rounded shadow-sm">
            {category}
          </div>
        )}
        {isRestricted && (
          <div className="absolute top-3 right-3 bg-gray-900/80 backdrop-blur-sm text-gray-200 text-[10px] font-semibold px-2.5 py-1 rounded shadow-sm flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>Beda Rumpun</span>
          </div>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <h3 className={`font-bold text-[20px] leading-snug mb-2 ${isRestricted ? 'text-gray-700' : 'text-[#1D315F]'}`}>
          {title}
        </h3>
        
        {nama_ketua && (
          <p className="text-[12px] text-teal-800 font-semibold mb-3 flex items-center gap-1.5 bg-teal-50 px-2.5 py-1 rounded-md w-fit">
            <span>Ketua:</span> {nama_ketua}
          </p>
        )}

        <p className="text-[13px] text-gray-500 leading-relaxed mb-5 flex-1 line-clamp-3">{description}</p>

        <div className="flex items-center gap-6 text-[13px] text-gray-600 font-semibold mb-6 border-t border-gray-100 pt-5">
          <span className="flex items-center gap-2"><Users className="w-4 h-4 text-[#006A63]" /> {(members ?? 0).toLocaleString(language === 'EN' ? 'en-US' : 'id-ID')} {t('community.members')}</span>
          <span className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-[#006A63]" /> {courses} {t('community.courses')}</span>
        </div>

        {isJoined ? (
          <button
            onClick={() => onNavigate('catalog')}
            className="w-full py-2.5 border-2 border-[#006A63] text-[#006A63] bg-white rounded-md text-[13px] font-bold hover:bg-[#EFF5F3] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {t('community.viewCommunity')} <ArrowRight className="w-4 h-4" />
          </button>
        ) : isRestricted ? (
          <div>
            <button
              type="button"
              disabled
              className="w-full py-2.5 bg-gray-200 text-gray-500 border border-gray-300 rounded-md text-[13px] font-bold cursor-not-allowed flex items-center justify-center gap-2 select-none shadow-none"
              title={`Komunitas ini khusus untuk pegawai rumpun jabatan ${category}`}
            >
              <Lock className="w-4 h-4 text-gray-400" />
              <span>Khusus Rumpun {category}</span>
            </button>
            <p className="text-[11px] text-gray-400 text-center mt-1.5 font-medium">
              Tidak dapat dipilih (beda rumpun jabatan)
            </p>
          </div>
        ) : (
          <button
            onClick={() => onJoin(id)}
            className="w-full py-2.5 bg-[#006A63] text-white rounded-md text-[13px] font-bold hover:bg-[#00534D] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {t('community.joinCommunity')} <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

/* ── Main Content ─────────────────────────────── */
const CommunityContent = ({ onNavigate }) => {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('Semua Kategori');
  const [communities, setCommunities] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  const contentTopRef = useRef(null);

  const [userRumpun, setUserRumpun] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}').rumpun_jabatan || '';
    } catch {
      return '';
    }
  });
  const [loading, setLoading] = useState(true);

  const categories = [
    { value: 'Semua Kategori', label: t('catalog.allCategories') },
    { value: 'JPT', label: 'JPT' },
    { value: 'JA', label: 'JA' },
    { value: 'JF', label: 'JF' },
    { value: 'JP', label: 'JP' },
    { value: 'UMUM', label: t('community.general') }
  ];

  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const res = await api.get('/user/komunitas');
        if (res.data?.data) {
          setCommunities(res.data.data);
        }
        if (res.data?.user_rumpun_jabatan) {
          setUserRumpun(res.data.user_rumpun_jabatan);
        }
      } catch (error) {
        console.error('Failed to fetch communities:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCommunities();
  }, []);

  const handleJoin = async (id, canJoin = true) => {
    if (!canJoin) {
      Swal.fire({
        icon: 'warning',
        title: 'Tidak Dapat Bergabung',
        text: 'Anda hanya dapat bergabung dengan komunitas yang sesuai dengan rumpun jabatan Anda.',
        confirmButtonColor: '#006A63'
      });
      return;
    }
    try {
      const res = await api.post(`/user/komunitas/${id}/join`);
      setCommunities(prev => prev.map(c =>
        c.id === id ? { ...c, is_joined: true, members: c.is_umum ? c.members : c.members + 1 } : c
      ));
      Swal.fire({
        icon: 'success',
        title: 'Berhasil Bergabung',
        text: res.data?.message || 'Anda berhasil bergabung dengan komunitas.',
        confirmButtonColor: '#006A63'
      });
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Bergabung',
        text: error.response?.data?.message || 'Gagal bergabung dengan komunitas.',
        confirmButtonColor: '#006A63'
      });
    }
  };

  const handleNavigateToCatalog = (komunitasId) => {
    localStorage.setItem('filterKomunitasId', komunitasId);
    onNavigate('catalog');
  };

  const handleCategorySelect = (val) => {
    setActiveCategory(val);
    setCurrentPage(1);
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setCurrentPage(1);
  };

  const filteredCommunities = communities.filter((c) => {
    const matchesCategory = activeCategory === 'Semua Kategori' || c.category === activeCategory;
    const communityName = (c.title || c.nama_komunitas || '').toLowerCase();
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = !query || communityName.includes(query);
    return matchesCategory && matchesSearch;
  });

  const totalPages = Math.ceil(filteredCommunities.length / itemsPerPage) || 1;

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    setCurrentPage(newPage);
    if (contentTopRef.current) {
      contentTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [];
    if (currentPage <= 4) {
      pages.push(1, 2, 3, 4, 5, '...', totalPages);
    } else if (currentPage >= totalPages - 3) {
      pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
    }
    return pages;
  };

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCommunities = filteredCommunities.slice(startIndex, startIndex + itemsPerPage);

  return (
    <section className="bg-[#F9FBFC] min-h-screen">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">

        {/* Sidebar */}
        <aside className="md:col-span-3">
          <div className="bg-white border border-[#BBC9C7] rounded-lg p-5">
            <h3 className="font-bold text-[#1D315F] text-[17px] mb-5">{t('community.jobFamily')}</h3>
            <div className="space-y-4">
              {categories.map((cat) => (
                <label
                  key={cat.value}
                  onClick={() => handleCategorySelect(cat.value)}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border transition-colors ${activeCategory === cat.value ? 'bg-[#006A63] border-[#006A63]' : 'bg-white border-gray-300'}`}>
                    {activeCategory === cat.value && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                  <span className={`text-[14px] font-semibold transition-colors ${activeCategory === cat.value ? 'text-[#006A63]' : 'text-[#1D315F]'}`}>{cat.label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Grid */}
        <div className="md:col-span-9" ref={contentTopRef}>
          {/* User Rumpun Jabatan Banner */}
          {userRumpun && (
            <div className="mb-6 bg-teal-50/70 border border-teal-200 rounded-lg p-3.5 sm:p-4 flex items-center gap-3.5 shadow-sm">
              <div className="w-9 h-9 rounded-full bg-teal-100 flex items-center justify-center text-[#006A63] flex-shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="text-[13px] sm:text-[14px] font-bold text-[#1D315F]">
                  Rumpun Jabatan Anda: <span className="text-[#006A63] bg-white border border-teal-300 px-2 py-0.5 rounded text-[12px] font-extrabold ml-1">{userRumpun}</span>
                </div>
                <p className="text-[12px] text-gray-600 mt-0.5 leading-snug">
                  Komunitas rumpun lain terkunci. Komunitas Umum terbuka untuk semua rumpun jabatan.
                </p>
              </div>
            </div>
          )}

          {/* Top bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <p className="text-[14px] font-medium text-gray-500 mb-2 sm:mb-0">
              {t('community.showing')}{' '}
              <span className="font-bold text-[#1D315F]">
                {filteredCommunities.length === 0
                  ? 0
                  : `${startIndex + 1} - ${Math.min(startIndex + itemsPerPage, filteredCommunities.length)}`}
              </span>{' '}
              {t('catalog.of')}{' '}
              <span className="font-bold text-[#1D315F]">{filteredCommunities.length}</span>{' '}
              {t('community.communities')}
              {filteredCommunities.length !== communities.length && (
                <span className="text-xs text-gray-400 ml-1.5 font-normal">
                  (total {communities.length})
                </span>
              )}
            </p>
            
            {/* Search Input & Button replacing Urutkan */}
            <form onSubmit={(e) => e.preventDefault()} className="flex items-center w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64 md:w-72">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={t('community.searchPlaceholder')}
                  className="w-full pl-9 pr-8 py-2 bg-white border border-gray-300 rounded-l-lg text-xs sm:text-sm text-[#1D315F] placeholder-gray-400 focus:outline-none focus:border-[#006A63] focus:ring-1 focus:ring-[#006A63] transition-all shadow-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
                    title={t('community.clearSearch')}
                    aria-label={t('community.clearSearch')}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 bg-[#006A63] text-white text-xs sm:text-sm font-semibold rounded-r-lg hover:bg-[#00534D] transition-colors border border-[#006A63] shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{t('community.searchButton')}</span>
              </button>
            </form>
          </div>

          {loading ? (
            <div className="text-center py-10 font-bold text-[#1D315F]">{t('community.loading')}</div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {paginatedCommunities.map((c) => (
                  <CommunityCard
                    key={c.id}
                    {...c}
                    canJoin={c.can_join}
                    isJoined={c.is_joined}
                    onJoin={() => handleJoin(c.id, c.can_join)}
                    onNavigate={() => handleNavigateToCatalog(c.id)}
                  />
                ))}
                {filteredCommunities.length === 0 && (
                  <div className="col-span-full text-center py-12 bg-white rounded-lg border border-dashed border-gray-300 p-6">
                    <Search className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-700 font-semibold text-base mb-1">
                      {searchQuery.trim()
                        ? `${t('community.noSearchResults')} "${searchQuery}"`
                        : t('community.empty')}
                    </p>
                    <p className="text-xs text-gray-500 mb-4">
                      {searchQuery.trim()
                        ? 'Coba gunakan kata kunci lain atau periksa kembali ejaan nama komunitas.'
                        : 'Belum ada komunitas yang tersedia pada kategori ini.'}
                    </p>
                    {searchQuery.trim() && (
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#006A63] bg-teal-50 border border-teal-200 rounded-md hover:bg-teal-100 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        {t('community.clearSearch')}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 pb-12 border-t border-gray-200">
                  <p className="text-xs sm:text-sm text-gray-500 font-medium order-2 sm:order-1">
                    {t('catalog.page') || 'Halaman'} <span className="font-bold text-[#1D315F]">{currentPage}</span> {t('catalog.of') || 'dari'} <span className="font-bold text-[#1D315F]">{totalPages}</span>
                  </p>

                  <div className="flex items-center gap-1.5 order-1 sm:order-2" role="navigation" aria-label="Navigasi Halaman Komunitas">
                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      aria-label="Halaman Sebelumnya"
                      className="min-w-[38px] h-[38px] px-2.5 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-[#006A63] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-[#006A63] focus:ring-offset-1 text-xs sm:text-sm font-semibold shadow-sm"
                    >
                      <ChevronLeft className="w-4 h-4 mr-0.5" />
                      <span className="hidden sm:inline">Sebelumnya</span>
                    </button>

                    {getPageNumbers().map((page, index) => {
                      if (page === '...') {
                        return (
                          <span
                            key={`ellipsis-${index}`}
                            className="w-8 h-8 flex items-center justify-center text-gray-400 font-bold select-none text-xs sm:text-sm"
                          >
                            ...
                          </span>
                        );
                      }
                      const isActive = currentPage === page;
                      return (
                        <button
                          key={page}
                          type="button"
                          onClick={() => handlePageChange(page)}
                          aria-label={`Halaman ${page}`}
                          aria-current={isActive ? 'page' : undefined}
                          className={`min-w-[38px] h-[38px] px-3 flex items-center justify-center rounded-lg text-xs sm:text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-[#006A63] focus:ring-offset-1 cursor-pointer ${
                            isActive
                              ? 'bg-[#006A63] text-white shadow-sm'
                              : 'bg-white border border-gray-200 text-gray-700 hover:bg-teal-50/50 hover:text-[#006A63]'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      aria-label="Halaman Selanjutnya"
                      className="min-w-[38px] h-[38px] px-2.5 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-[#006A63] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-[#006A63] focus:ring-offset-1 text-xs sm:text-sm font-semibold shadow-sm"
                    >
                      <span className="hidden sm:inline">Selanjutnya</span>
                      <ChevronRight className="w-4 h-4 ml-0.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};


/* ── Export ───────────────────────────────────── */
export default function Community({ onNavigate }) {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-white">
      <CommunityNavbar onNavigate={onNavigate} />
      <main className="flex-grow">
        <PageHeader />
        <CommunityContent onNavigate={onNavigate} />
      </main>
      <Footer onNavigate={onNavigate} />
    </div>
  );
}

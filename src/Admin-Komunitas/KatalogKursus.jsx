import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Swal from 'sweetalert2';
import logoImg from '../assets/logo-removebg-preview 1.png';
import AdminKomunitasProfile from '../components/AdminKomunitasProfile';
import {
  Users, BookOpen, Award, TrendingUp, TrendingDown,
  LayoutDashboard, LogOut, Bell, Settings, Search, Menu, X,
  FileText, RotateCcw, ChevronDown, CheckCircle2,
  PlayCircle, Edit, Edit2, Filter, ChevronLeft, ChevronRight, MoreHorizontal, Clock,
  BarChart2, Book, HelpCircle, GraduationCap, HeadphonesIcon, Check, Plus,
  Eye, Lock
} from 'lucide-react';

import AdminKomunitasShell from '../components/layout/AdminKomunitasShell';
import AnimatedNumber from './components/AnimatedCounter';
import { GlassCourseGridSkeleton } from './components/GlassSkeletons';

const CourseCard = ({ course, onNavigate }) => {
  const courseId = course.pembelajaran_id || course.id;
  const courseTitle = course.judul_pembelajaran || course.title || 'Pembelajaran';
  const category = course.kategori || course.category || 'Pengembangan Kompetensi';
  const jpl = course.jpl ?? 2;
  const modulesCount = course.modules_count ?? course.modules ?? (course.modul ? course.modul.length : 0);

  return (
    <div className="ui-clean-card hover:border-blue-200 transition-colors overflow-hidden flex flex-col h-full">
      {/* Cover Image */}
      <div className="h-40 bg-[#F4F6FA] relative w-full overflow-hidden shrink-0">
        <img
          src={course.thumbnail_url || course.gambar_sampul_url || course.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop&q=60'}
          alt={courseTitle}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-[8px] text-[11px] font-semibold uppercase ${course.status === 'dipublikasikan' ? 'bg-[#DCFCE7] text-[#15803D]' :
            course.status === 'menunggu_approval' ? 'bg-[#FEF3C7] text-[#B45309]' :
              course.status === 'ditolak' ? 'bg-[#FEE2E2] text-[#B91C1C]' :
                'bg-[#F4F6FA] text-[#475569]'
            }`}>
            {({
              dipublikasikan: 'Dipublikasikan',
              menunggu_approval: 'Menunggu Persetujuan',
              draft: 'Draf',
              ditolak: 'Ditolak',
            }[course.status || 'draft'] || (course.status || 'draft').replace('_', ' '))}
          </span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        {/* Category & Community */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-[8px] text-xs font-medium bg-[#EFF6FF] text-[#1D4ED8]">
            {category}
          </span>
          {course.komunitas?.nama_komunitas && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-[8px] text-xs font-medium bg-[#F4F6FA] text-[#475569]">
              {course.komunitas.nama_komunitas}
            </span>
          )}
          {(course.komunitas?.rumpun_jabatan === 'UMUM' || course.komunitas?.is_umum) && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-[8px] text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] uppercase">
              Umum
            </span>
          )}
          {course.butuh_persetujuan && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] text-[11px] font-semibold bg-indigo-50 text-indigo-700">
              <Lock className="w-3 h-3" aria-hidden="true" /> Perlu Persetujuan
            </span>
          )}
          {course.pending_request_count > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] text-[11px] font-semibold bg-[#FEF3C7] text-[#B45309]">
              <Users className="w-3 h-3" aria-hidden="true" /> {course.pending_request_count} Menunggu
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold text-[#1E293B] mb-4 line-clamp-2 leading-tight flex-1">
          {courseTitle}
        </h3>

        {/* Meta Info */}
        <div className="flex items-center gap-4 text-xs text-[#475569] mb-5 mt-auto">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#475569]" aria-hidden="true" />
            <span><AnimatedNumber value={jpl} /> JPL</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#475569]" aria-hidden="true" />
            <span><AnimatedNumber value={modulesCount} /> Modul</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#475569]" aria-hidden="true" />
            <span><AnimatedNumber value={course.total_peserta ?? course.peserta_count ?? 0} useLocale /> Peserta</span>
          </div>
        </div>

        {/* Action Button: Edit / Lihat Kursus */}
        <button
          type="button"
          onClick={() => {
            localStorage.setItem('adminKomunitasCourseId', courseId);
            onNavigate('detail-kursus');
          }}
          className="w-full py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[12px] text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer mt-auto min-h-[40px]"
          title={course.dapat_dikelola === false ? 'Buka detail kursus (mode baca)' : 'Buka detail kursus dan edit isi kursus'}
        >
          {course.dapat_dikelola === false ? <Eye className="w-4 h-4" aria-hidden="true" /> : <Edit className="w-4 h-4" aria-hidden="true" />}
          <span>{course.dapat_dikelola === false ? 'Lihat Kursus' : 'Edit Kursus'}</span>
        </button>
      </div>
    </div>
  );
};

/* ── Skeletons ───────────────────────────────────────── */
const CategorySkeleton = () => (
  <div className="space-y-3 py-1" aria-busy="true" aria-label="Memuat kategori kursus">
    {[80, 65, 85, 60, 75].map((w, i) => (
      <div key={i} className="flex items-center gap-3 animate-pulse">
        <div className="w-5 h-5 rounded-[6px] border border-white/85 bg-white/75 shrink-0" />
        <div className="h-3.5 bg-slate-200/80 rounded" style={{ width: `${w}%` }} />
      </div>
    ))}
  </div>
);

const KatalogKursus = ({ onNavigate, onLogout }) => {
  const [selectedCategory, setSelectedCategory] = useState('Semua Kategori');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('Terbaru');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [categories, setCategories] = useState([
    'Semua Kategori'
  ]);

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCatalogData = async () => {
      try {
        setLoading(true);
        const [resCourses, resCats] = await Promise.allSettled([
          api.get('/admin-komunitas/pembelajaran'),
          api.get('/kategori-kursus')
        ]);
        if (resCourses.status === 'fulfilled') {
          setCourses(resCourses.value.data?.data || resCourses.value.data || []);
        }
        if (resCats.status === 'fulfilled' && resCats.value.data?.data) {
          const catNames = resCats.value.data.data.map(c => c.nama_kategori);
          setCategories(['Semua Kategori', ...catNames]);
        }
      } catch (error) {
        console.error('Error fetching catalog data:', error);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalogData();
  }, []);

  // Filtering
  const filteredCourses = courses.filter((c) => {
    const title = (c.judul_pembelajaran || c.title || '').toLowerCase();
    const cat = (c.kategori || c.category || '').toLowerCase();
    const query = searchQuery.toLowerCase();

    const matchesCategory = selectedCategory === 'Semua Kategori' || cat === selectedCategory.toLowerCase();
    const matchesSearch = !query || title.includes(query) || cat.includes(query);

    return matchesCategory && matchesSearch;
  });

  // Sorting
  const sortedCourses = [...filteredCourses].sort((a, b) => {
    if (sortBy === 'A-Z') {
      const titleA = (a.judul_pembelajaran || a.title || '').toLowerCase();
      const titleB = (b.judul_pembelajaran || b.title || '').toLowerCase();
      return titleA.localeCompare(titleB);
    }
    if (sortBy === 'Terpopuler') {
      const pA = a.total_peserta ?? a.peserta_count ?? 0;
      const pB = b.total_peserta ?? b.peserta_count ?? 0;
      return pB - pA;
    }
    // Default: Terbaru
    const idA = a.pembelajaran_id || a.id || 0;
    const idB = b.pembelajaran_id || b.id || 0;
    return idB - idA;
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedCourses.length / itemsPerPage));
  const displayedCourses = sortedCourses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <AdminKomunitasShell
      activeMenu="katalog-kursus"
      onNavigate={onNavigate}
      onLogout={onLogout}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      searchPlaceholder="Cari judul atau kategori kursus..."
    >
      <div className="w-full">
        {/* Page Header */}
        <div className="ui-glass-banner ios-glass p-6 sm:py-7 sm:px-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[26px] font-bold text-[#1E293B] tracking-[-0.02em]">Katalog Kursus</h1>
            <p className="text-sm text-[#475569] mt-2 max-w-2xl">Kelola dan tinjau seluruh katalog pembelajaran di komunitas Anda.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onNavigate) onNavigate('pelatihan-saya');
            }}
            className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white px-4 py-2.5 rounded-[12px] text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 w-full sm:w-auto justify-center cursor-pointer min-h-[44px] shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Kursus Baru</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Left Sidebar Filters */}
          <div className="w-full lg:w-64 shrink-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 lg:gap-6 self-start">
            {/* Categories */}
            <div className="ui-clean-card p-5">
              <h3 className="font-semibold text-[#1E293B] mb-4">Kategori</h3>
              <div className="space-y-2.5">
                {loading ? (
                  <CategorySkeleton />
                ) : (
                  categories.map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setCurrentPage(1);
                      }}
                      className="w-full flex items-center gap-3 cursor-pointer group text-left py-1"
                    >
                      <div className={`w-5 h-5 rounded-[6px] border flex items-center justify-center shrink-0 transition-colors ${selectedCategory === cat
                        ? 'bg-[#1D4ED8] border-[#1D4ED8]'
                        : 'border-slate-300 group-hover:border-[#1D4ED8]'
                        }`}>
                        {selectedCategory === cat && <Check className="w-3.5 h-3.5 text-white" aria-hidden="true" />}
                      </div>
                      <span className={`text-sm ${selectedCategory === cat ? 'text-[#1E293B] font-semibold' : 'text-[#475569] group-hover:text-[#1E293B]'}`}>
                        {cat}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Sort */}
            <div className="ui-clean-card p-5">
              <label htmlFor="catalog-sort-select" className="block font-semibold text-[#1E293B] mb-3">Urutkan</label>
              <div className="relative">
                <select
                  id="catalog-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full appearance-none bg-white border border-[#E2E8F0] rounded-[12px] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1D4ED8] pr-10 text-[#1E293B] cursor-pointer min-h-[42px]"
                >
                  <option value="Terbaru">Terbaru</option>
                  <option value="Terpopuler">Terpopuler</option>
                  <option value="A-Z">A-Z</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#475569] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Course Grid */}
          <div className="flex-1 flex flex-col min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 mb-6">
              {loading ? (
                <GlassCourseGridSkeleton count={6} />
              ) : displayedCourses.length === 0 ? (
                <div className="col-span-full ui-clean-card text-center py-16 text-[#475569] font-medium text-sm">
                  Tidak ada kursus yang sesuai dengan filter atau pencarian Anda.
                </div>
              ) : (
                displayedCourses.map((course) => (
                  <CourseCard
                    key={course.pembelajaran_id || course.id}
                    course={course}
                    onNavigate={onNavigate}
                  />
                ))
              )}
            </div>

            {/* Pagination */}
            {sortedCourses.length > 0 && (
              <div className="mt-auto ui-clean-card p-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-[#475569]">
                  Menampilkan <span className="font-semibold text-[#1E293B]">{Math.min((currentPage - 1) * itemsPerPage + 1, sortedCourses.length)}</span> - <span className="font-semibold text-[#1E293B]">{Math.min(currentPage * itemsPerPage, sortedCourses.length)}</span> dari <span className="font-semibold text-[#1E293B]">{sortedCourses.length}</span> pembelajaran
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    aria-label="Halaman Sebelumnya"
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center border border-[#E2E8F0] text-[#475569] hover:bg-[#F4F6FA] disabled:opacity-40 rounded-[10px] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setCurrentPage(num)}
                      className={`min-w-[36px] min-h-[36px] px-2 flex items-center justify-center rounded-[10px] text-xs font-semibold transition-colors cursor-pointer ${currentPage === num
                        ? 'bg-[#1D4ED8] text-white'
                        : 'border border-[#E2E8F0] text-[#475569] hover:bg-[#F4F6FA]'
                        }`}
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    aria-label="Halaman Selanjutnya"
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center border border-[#E2E8F0] text-[#475569] hover:bg-[#F4F6FA] disabled:opacity-40 rounded-[10px] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminKomunitasShell>
  );
};

export default KatalogKursus;

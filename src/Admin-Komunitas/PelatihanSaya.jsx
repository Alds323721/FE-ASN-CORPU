import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Swal from 'sweetalert2';
import logoImg from '../assets/logo-removebg-preview 1.png';
import AdminKomunitasProfile from '../components/AdminKomunitasProfile';
import { 
  Users, BookOpen, Award, TrendingUp, TrendingDown,
  LayoutDashboard, LogOut, Bell, Settings, Search, Menu, X,
  FileText, RotateCcw, ChevronDown, CheckCircle2,
  PlayCircle, Edit, Filter, ChevronLeft, ChevronRight, MoreHorizontal, Clock,
  BarChart2, Book, HelpCircle, GraduationCap, HeadphonesIcon, Plus, MoreVertical, Trash2,
  Upload, Image as ImageIcon, Lock, Key, UserCheck
} from 'lucide-react';

import AdminKomunitasShell from '../components/layout/AdminKomunitasShell';
import SearchableCommunitySelect from '../components/SearchableCommunitySelect';
import { validateThumbnailFile } from '../utils/imageValidation';
import { useModalEscape } from '../utils/useModalEscape';
import { useAdminKomunitasTheme } from './utils/adminKomunitasTheme';
import AnimatedNumber from './components/AnimatedCounter';
import { GlassCourseGridSkeleton } from './components/GlassSkeletons';

const PelatihanSaya = ({ onNavigate, onLogout }) => {
  const { isDark } = useAdminKomunitasTheme();
  const [activeTab, setActiveTab] = useState('Aktif');
  const [toastMessage, setToastMessage] = useState('');

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [komunitasList, setKomunitasList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    komunitas_id: '',
    judul_pembelajaran: '',
    kategori_id: '',
    kategori: 'Pengembangan Kompetensi',
    capaian_pembelajaran: '',
    nilai_kelulusan: 70,
    butuh_persetujuan: false,
    memerlukan_tte: false
  });
  const [courseThumbnailFile, setCourseThumbnailFile] = useState(null);
  const [courseThumbnailPreview, setCourseThumbnailPreview] = useState('');

  useModalEscape(showCreateModal, () => {
    setShowCreateModal(false);
    setCourseThumbnailFile(null);
    setCourseThumbnailPreview('');
  });

  const handleCourseThumbnailChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isValid = validateThumbnailFile(file, e.target, () => {
      setCourseThumbnailFile(null);
      setCourseThumbnailPreview('');
    });
    if (!isValid) return;

    setCourseThumbnailFile(file);
    setCourseThumbnailPreview(URL.createObjectURL(file));
  };

  const handleRemoveCourseThumbnail = () => {
    setCourseThumbnailFile(null);
    setCourseThumbnailPreview('');
  };

  const tabs = ['Aktif', 'Draft', 'Menunggu Approval', 'Ditolak'];

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin-komunitas/pembelajaran');
      setCourses(response.data.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchKomunitas = async () => {
    try {
      const response = await api.get('/admin-komunitas/komunitas-saya');
      setKomunitasList(response.data.data);
      if (response.data.data.length > 0) {
        setFormData(prev => ({ ...prev, komunitas_id: response.data.data[0].komunitas_id }));
      }
    } catch (error) {
      console.error('Error fetching komunitas:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/kategori-kursus');
      const cats = response.data?.data || [];
      setCategories(cats);
      if (cats.length > 0) {
        setFormData(prev => ({
          ...prev,
          kategori_id: prev.kategori_id || cats[0].kategori_id,
          kategori: prev.kategori || cats[0].nama_kategori
        }));
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  useEffect(() => {
    fetchCourses();
    fetchKomunitas();
    fetchCategories();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();

    if (!formData.komunitas_id) {
      alert('Pilih komunitas penyelenggara terlebih dahulu.');
      return;
    }

    if (courseThumbnailFile && !validateThumbnailFile(courseThumbnailFile, null, () => {
      setCourseThumbnailFile(null);
      setCourseThumbnailPreview('');
    })) {
      return;
    }

    try {
      const data = new FormData();
      data.append('komunitas_id', formData.komunitas_id);
      data.append('judul_pembelajaran', formData.judul_pembelajaran);
      if (formData.kategori_id) {
        data.append('kategori_id', formData.kategori_id);
      }
      data.append('kategori', formData.kategori);
      data.append('capaian_pembelajaran', formData.capaian_pembelajaran);
      data.append('nilai_kelulusan', formData.nilai_kelulusan);
      data.append('butuh_persetujuan', formData.butuh_persetujuan ? 1 : 0);
      data.append('memerlukan_tte', formData.memerlukan_tte ? 1 : 0);
      data.append('deskripsi', '');
      if (courseThumbnailFile) {
        data.append('thumbnail', courseThumbnailFile);
      }

      const response = await api.post('/admin-komunitas/pembelajaran', data);
      
      setToastMessage('Draf pembelajaran berhasil dibuat!');
      setShowCreateModal(false);
      setCourseThumbnailFile(null);
      setCourseThumbnailPreview('');
      
      setTimeout(() => {
        setToastMessage('');
        localStorage.setItem('adminKomunitasCourseId', response.data.data.pembelajaran_id);
        if (onNavigate) onNavigate('detail-kursus');
      }, 1500);
    } catch (error) {
      console.error('Error creating course:', error);
      const errThumbnail = error.response?.data?.errors?.thumbnail?.[0];
      const errMsg = errThumbnail || error.response?.data?.message || 'Gagal membuat pembelajaran';

      if (errThumbnail || (errMsg && errMsg.toLowerCase().includes('2mb'))) {
        Swal.fire({
          icon: 'warning',
          title: 'Ukuran Gambar Melebihi 2 MB',
          html: `
            <div class="text-left text-xs sm:text-sm text-gray-600 space-y-2 pt-1">
              <p class="bg-red-50 text-red-800 p-2.5 rounded-lg border border-red-200">
                ${errMsg}
              </p>
              <p>Kompres gambar sampul kursus Anda terlebih dahulu hingga berukuran di bawah 2 MB sebelum mengunggah.</p>
            </div>
          `,
          confirmButtonColor: '#1D4ED8',
          confirmButtonText: 'Mengerti'
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Gagal Membuat Pelatihan',
          text: errMsg,
          confirmButtonColor: '#1D4ED8'
        });
      }
    }
  };

  const handleDeleteCourse = async (courseId, title) => {
    const result = await Swal.fire({
      title: 'Hapus Pelatihan?',
      text: `Apakah Anda yakin ingin menghapus "${title}"? Seluruh modul, materi, kuis, dan data terkait akan dihapus secara permanen.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Ya, Hapus Permanen',
      cancelButtonText: 'Batal',
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/admin-komunitas/pembelajaran/${courseId}`);
      setCourses(prev => prev.filter(c => c.pembelajaran_id !== courseId));
      Swal.fire({
        icon: 'success',
        title: 'Berhasil Dihapus',
        text: 'Pelatihan beserta seluruh kontennya berhasil dihapus.',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error) {
      console.error('Error deleting course:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menghapus',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menghapus pelatihan.'
      });
    }
  };

  const getFilteredCourses = () => {
    if (activeTab === 'Aktif') return courses.filter(c => c.status === 'dipublikasikan');
    if (activeTab === 'Draft') return courses.filter(c => c.status === 'draft');
    if (activeTab === 'Menunggu Approval') return courses.filter(c => c.status === 'menunggu_approval');
    if (activeTab === 'Ditolak') return courses.filter(c => c.status === 'ditolak');
    return courses;
  };

  const filteredCourses = getFilteredCourses();

  return (
    <AdminKomunitasShell
      activeMenu="pelatihan-saya"
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      {toastMessage && (
        <div className="fixed top-6 right-6 z-[100] bg-[#15803D] text-white px-5 py-3 rounded-[12px] shadow-xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          <span className="font-semibold text-sm">{toastMessage}</span>
        </div>
      )}

      <div className="w-full">
        {/* Page Header */}
        <div className="ui-glass-banner ios-glass p-6 sm:py-7 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-[26px] font-bold text-[#1E293B] tracking-[-0.02em]">Manajemen Pelatihan</h1>
            <p className="text-sm text-[#475569] mt-2 max-w-2xl">Kelola konten pelatihan dan pantau progres peserta di komunitas Anda.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCourseThumbnailFile(null);
              setCourseThumbnailPreview('');
              setShowCreateModal(true);
            }}
            className="flex items-center gap-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white px-4 py-2.5 rounded-[12px] text-xs sm:text-sm font-semibold transition-colors w-full sm:w-auto justify-center cursor-pointer min-h-[44px] shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Buat Pelatihan Baru</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-6 overflow-x-auto pb-1">
          <nav className="ui-glass-tabs p-1.5 inline-flex items-center gap-1.5 min-w-max" aria-label="Filter status pelatihan">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`
                  whitespace-nowrap py-2 px-4 rounded-[11px] border font-semibold text-sm cursor-pointer transition-all min-h-[38px]
                  ${activeTab === tab
                    ? 'bg-white border-blue-100 text-[#1D4ED8] shadow-[0_2px_8px_rgba(29,78,216,0.08)]'
                    : 'border-transparent text-[#475569] hover:text-[#1E293B] hover:bg-white/70'
                  }
                `}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Course Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
          {loading ? (
            <GlassCourseGridSkeleton count={6} />
          ) : filteredCourses.length === 0 ? (
            <div className="col-span-full ui-clean-card py-12 text-center text-[#475569] text-sm">
              Belum ada pelatihan untuk status {activeTab}.
            </div>
          ) : (
            filteredCourses.map((course) => (
              <div key={course.pembelajaran_id} className="ui-clean-card hover:border-blue-200 transition-colors overflow-hidden flex flex-col">
                {/* Card Cover / Thumbnail */}
                <div className="h-44 bg-[#F4F6FA] relative w-full overflow-hidden shrink-0">
                  <img
                    src={course.thumbnail_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop'}
                    alt={course.judul_pembelajaran}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {course.dapat_dikelola !== false && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(course.pembelajaran_id, course.judul_pembelajaran)}
                        title="Hapus Pelatihan"
                        aria-label={`Hapus Pelatihan ${course.judul_pembelajaran}`}
                        className="bg-white/95 hover:bg-white text-[#475569] hover:text-[#B91C1C] min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-[10px] shadow-sm transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-[8px] text-xs font-semibold bg-white/95 text-[#1D4ED8] shadow-xs">
                      {course.kategori || 'Pengembangan Kompetensi'}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  {/* Status Badges */}
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {course.komunitas?.rumpun_jabatan === 'UMUM' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-[8px] text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] uppercase">
                        Umum
                      </span>
                    )}
                    {course.status === 'dipublikasikan' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-[8px] text-[11px] font-semibold bg-[#DCFCE7] text-[#15803D] uppercase">
                        Aktif
                      </span>
                    )}
                    {course.status === 'draft' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-[8px] text-[11px] font-semibold bg-[#F4F6FA] text-[#475569] uppercase">
                        Draf
                      </span>
                    )}
                    {course.status === 'ditolak' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-[8px] text-[11px] font-semibold bg-[#FEE2E2] text-[#B91C1C] uppercase">
                        Ditolak
                      </span>
                    )}
                    {course.status === 'menunggu_approval' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-[8px] text-[11px] font-semibold bg-[#FEF3C7] text-[#B45309] uppercase">
                        Menunggu Persetujuan
                      </span>
                    )}
                    {course.butuh_persetujuan && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[8px] text-[11px] font-semibold bg-indigo-50 text-indigo-700">
                        <Lock className="w-3 h-3" aria-hidden="true" /> Perlu Persetujuan
                      </span>
                    )}
                    {(course.pending_request_count > 0) && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[8px] text-[11px] font-semibold bg-[#FEF3C7] text-[#B45309]">
                        <Users className="w-3 h-3" aria-hidden="true" /> {course.pending_request_count} Menunggu
                      </span>
                    )}
                  </div>

                  {/* Course Info */}
                  <div className="mb-4 flex-1">
                    <h3 className="text-base font-semibold text-[#1E293B] mb-2 line-clamp-2 leading-tight">
                      {course.judul_pembelajaran}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-[#475569]">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#475569]" aria-hidden="true" />
                        <span><AnimatedNumber value={course.nilai_kelulusan ?? 70} /> Min. Lulus</span>
                      </div>
                      <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                      <div className="flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#475569]" aria-hidden="true" />
                        <span><AnimatedNumber value={course.modules_count ?? course.modules ?? course.modul?.length ?? 0} /> Modul</span>
                      </div>
                    </div>

                    {/* Rejection Note Preview */}
                    {course.status === 'ditolak' && course.validasi?.catatan && (
                      <div className="mt-3 p-2.5 bg-[#FEE2E2]/60 rounded-[10px] text-xs text-[#B91C1C]">
                        <span className="font-semibold block mb-0.5">Catatan Penolakan:</span>
                        <p className="line-clamp-2 italic">"{course.validasi.catatan}"</p>
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between py-3 border-t border-b border-[#F1F5F9] mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#EFF6FF] flex items-center justify-center">
                        <Users className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-semibold text-[#1E293B]">
                        <AnimatedNumber value={course.total_peserta ?? course.peserta_count ?? 0} useLocale /> Peserta
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-[#475569] mb-0.5">Rata-rata Progres</p>
                      <p className="text-xs font-bold text-[#1D4ED8]">
                        <AnimatedNumber value={course.avg_progres ?? 0} suffix="%" />
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-auto">
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.setItem('adminKomunitasCourseId', course.pembelajaran_id);
                        if (onNavigate) onNavigate('detail-kursus');
                      }}
                      className="flex-1 px-3 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[12px] text-xs font-semibold transition-colors text-center flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px]"
                    >
                      <Edit className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{course.dapat_dikelola === false ? 'Lihat Detail (Hanya Baca)' : course.status === 'dipublikasikan' ? 'Kelola / Edit' : course.status === 'draft' || course.status === 'ditolak' ? 'Edit Konten' : 'Lihat Detail'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal Buat Pelatihan */}
      {showCreateModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Buat Pelatihan Baru"
          className="fixed inset-0 ui-glass-modal-backdrop z-50 flex items-center justify-center p-4"
        >
          <div className="ui-glass-modal max-w-lg w-full max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="shrink-0 px-6 py-4 border-b border-slate-200/80 flex justify-between items-center gap-3">
              <h2 className="text-lg font-bold text-[#1E293B]">Buat Pelatihan Baru</h2>
              <button 
                type="button"
                aria-label="Tutup modal"
                onClick={() => {
                  setShowCreateModal(false);
                  setCourseThumbnailFile(null);
                  setCourseThumbnailPreview('');
                }} 
                className="min-h-10 min-w-10 inline-flex items-center justify-center text-[#475569] hover:text-[#1E293B] hover:bg-white/70 rounded-[10px] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            
            <form onSubmit={handleCreateCourse} className="flex flex-col flex-1 min-h-0">
              <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-5 space-y-4 ${isDark ? 'ios-glass-scroll' : 'ios-glass-scroll-light'}`}>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Komunitas Penyelenggara <span className="text-red-500">*</span>
                  </label>
                  <SearchableCommunitySelect
                    komunitasList={komunitasList}
                    value={formData.komunitas_id}
                    theme={isDark ? 'dark' : 'light'}
                    onChange={(komunitasId) => {
                      const selected = komunitasList.find(k => String(k.komunitas_id) === String(komunitasId));
                      setFormData({
                        ...formData,
                        komunitas_id: komunitasId,
                        memerlukan_tte: selected?.memerlukan_tte ? true : formData.memerlukan_tte
                      });
                    }}
                    placeholder="Pilih atau cari komunitas..."
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Judul Pelatihan</label>
                  <input 
                    type="text" 
                    required
                    value={formData.judul_pembelajaran}
                    onChange={e => setFormData({...formData, judul_pembelajaran: e.target.value})}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500"
                    placeholder="Contoh: Etika Birokrasi Modern"
                  />
                </div>

                {/* Upload Thumbnail Kursus */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Gambar Sampul Kursus <span className="text-slate-500 text-xs font-normal">(Opsional, Maks. 2 MB)</span>
                  </label>
                  {courseThumbnailPreview ? (
                    <div className="relative rounded-lg overflow-hidden border border-gray-200 h-36 bg-gray-50 flex items-center justify-center">
                      <img 
                        src={courseThumbnailPreview} 
                        alt="Pratinjau gambar sampul" 
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveCourseThumbnail}
                        className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-md transition-colors cursor-pointer"
                        title="Hapus Gambar Sampul"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-4 cursor-pointer hover:border-teal-600 hover:bg-teal-50/30 transition-all text-center">
                      <Upload className="w-6 h-6 text-slate-500 mb-1" />
                      <span className="text-xs font-semibold text-gray-700">Unggah Gambar Sampul</span>
                      <span className="text-[11px] text-gray-500 mt-0.5">Format: JPG, PNG, WEBP (Maksimal 2 MB)</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        onChange={handleCourseThumbnailChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Kategori</label>
                  <select 
                    required
                    value={formData.kategori_id || formData.kategori}
                    onChange={e => {
                      const selectedVal = e.target.value;
                      const catObj = categories.find(c => String(c.kategori_id) === String(selectedVal) || c.nama_kategori === selectedVal);
                      setFormData({
                        ...formData,
                        kategori_id: catObj ? catObj.kategori_id : '',
                        kategori: catObj ? catObj.nama_kategori : selectedVal
                      });
                    }}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500"
                  >
                    {categories.length > 0 ? (
                      categories.map(c => (
                        <option key={c.kategori_id} value={c.kategori_id}>
                          {c.nama_kategori}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="Pengembangan Kompetensi">Pengembangan Kompetensi</option>
                        <option value="Pendidikan Antikorupsi (KPK)">Pendidikan Antikorupsi (KPK)</option>
                        <option value="Manajemen ASN">Manajemen ASN</option>
                        <option value="Teknologi Informasi">Teknologi Informasi</option>
                        <option value="Pelayanan Publik">Pelayanan Publik</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Capaian Pembelajaran (Target)</label>
                  <textarea 
                    required
                    rows="3"
                    value={formData.capaian_pembelajaran}
                    onChange={e => setFormData({...formData, capaian_pembelajaran: e.target.value})}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500"
                    placeholder="Tuliskan kompetensi yang dicapai peserta setelah menyelesaikan pelatihan"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Nilai Kelulusan (0-100)</label>
                  <input 
                    type="number" 
                    required
                    min="0" max="100"
                    value={formData.nilai_kelulusan}
                    onChange={e => setFormData({...formData, nilai_kelulusan: e.target.value})}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                {/* Opsi Request Akses */}
                <div className="bg-[#EFF6FF]/75 border border-blue-200/80 rounded-[14px] p-4 transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <label htmlFor="butuh_persetujuan" className="text-sm font-bold text-[#1E293B] cursor-pointer flex items-start gap-2">
                        <Lock className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Perlu Permintaan Akses</span>
                      </label>
                      <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                        Jika diaktifkan, peserta harus meminta akses ke kursus ini terlebih dahulu. Anda (Admin Komunitas) yang akan memvalidasi dan menyetujui sebelum peserta dapat membuka materi kursus.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-0.5">
                      <input 
                        id="butuh_persetujuan"
                        type="checkbox" 
                        checked={formData.butuh_persetujuan || false}
                        onChange={e => setFormData({...formData, butuh_persetujuan: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#1D4ED8] peer-focus-visible:ring-offset-2 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1D4ED8]"></div>
                    </label>
                  </div>
                </div>

                {/* Opsi Sertifikat Ber-TTE (BSrE & 2 Halaman) */}
                <div className="bg-[#EFF6FF]/75 border border-blue-200/80 rounded-[14px] p-4 transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <label htmlFor="memerlukan_tte" className="text-sm font-bold text-[#1E293B] cursor-pointer flex items-start gap-2">
                        <Award className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Sertifikat Ber-TTE Resmi B-Sign (2 Halaman &amp; Lampiran JP)</span>
                      </label>
                      <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                        Jika diaktifkan, sertifikat kelulusan kursus ini memiliki masa tunggu 3 hari untuk penandatanganan elektronik resmi B-Sign BSrE dan memuat rincian materi dan JP pada Halaman 2.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-0.5">
                      <input 
                        id="memerlukan_tte"
                        type="checkbox" 
                        checked={formData.memerlukan_tte || false}
                        onChange={e => setFormData({ ...formData, memerlukan_tte: e.target.checked })}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#1D4ED8] peer-focus-visible:ring-offset-2 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1D4ED8]"></div>
                    </label>
                  </div>
                </div>
              </div>

              <div className="shrink-0 px-6 py-4 border-t border-slate-200/80 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowCreateModal(false);
                    setCourseThumbnailFile(null);
                    setCourseThumbnailPreview('');
                  }}
                  className="flex-1 px-4 py-2.5 bg-white/75 border border-white/90 text-[#475569] rounded-[12px] hover:bg-white font-semibold text-sm cursor-pointer"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[12px] font-semibold text-sm cursor-pointer"
                >
                  Simpan Draf
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminKomunitasShell>
  );
};

export default PelatihanSaya;

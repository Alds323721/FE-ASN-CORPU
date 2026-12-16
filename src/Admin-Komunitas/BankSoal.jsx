import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Swal from 'sweetalert2';
import logoImg from '../assets/logo-removebg-preview 1.png';
import AdminKomunitasProfile from '../components/AdminKomunitasProfile';
import { 
  LayoutDashboard, LogOut, Bell, Settings, Search, Menu, X,
  FileText, RotateCcw, ChevronDown, CheckCircle, CheckCircle2,
  ChevronLeft, ChevronRight, BarChart2, Book, HelpCircle, 
  GraduationCap, HeadphonesIcon, ArrowLeft, Plus, Trash2, Edit3,
  Check, Filter, AlertCircle
} from 'lucide-react';

import AdminKomunitasShell from '../components/layout/AdminKomunitasShell';
import AnimatedNumber from './components/AnimatedCounter';
import { GlassQuestionListSkeleton } from './components/GlassSkeletons';
import { useModalEscape } from '../utils/useModalEscape';

const BankSoal = ({ onNavigate, onLogout }) => {
  const [activeFilter, setActiveFilter] = useState('semua'); // 'semua', 'pilihan_ganda', 'benar_salah'
  const [searchQuery, setSearchQuery] = useState('');
  const [questions, setQuestions] = useState([]);
  const [course, setCourse] = useState(null);
  const [postTest, setPostTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useModalEscape(isAddModalOpen, () => setIsAddModalOpen(false));
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Form State
  const [newType, setNewType] = useState('pilihan_ganda');
  const [newQuestion, setNewQuestion] = useState('');
  const [newCorrectAnswer, setNewCorrectAnswer] = useState('A');
  const [newOptions, setNewOptions] = useState({
    A: '',
    B: '',
    C: '',
    D: ''
  });

  const courseId = localStorage.getItem('adminKomunitasCourseId');

  const fetchData = async () => {
    if (!courseId) {
      if (onNavigate) onNavigate('katalog-kursus');
      return;
    }

    try {
      setLoading(true);
      const [resCourse, resPostTest] = await Promise.allSettled([
        api.get(`/admin-komunitas/pembelajaran/${courseId}`),
        api.get(`/admin-komunitas/pembelajaran/${courseId}/post-test`)
      ]);

      if (resCourse.status === 'fulfilled') {
        const cData = resCourse.value.data.data;
        setCourse(cData);
        if (cData && cData.dapat_dikelola === false) {
          Swal.fire({
            icon: 'warning',
            title: 'Akses Edit Ditolak',
            text: 'Anda tidak memiliki wewenang untuk mengubah Bank Soal pada pelatihan ini.',
            confirmButtonColor: '#1D4ED8'
          });
          if (onNavigate) onNavigate('detail-kursus');
          return;
        }
      } else {
        const status = resCourse.reason?.response?.status;
        if (status === 403 || status === 404) {
          localStorage.removeItem('adminKomunitasCourseId');
          Swal.fire({
            icon: 'warning',
            title: status === 403 ? 'Akses Ditolak' : 'Pelatihan Tidak Ditemukan',
            text:
              resCourse.reason?.response?.data?.message ||
              'Anda tidak memiliki wewenang untuk mengakses Bank Soal pelatihan komunitas lain.',
            confirmButtonColor: '#1D4ED8'
          });
          if (onNavigate) onNavigate('pelatihan-saya');
          return;
        }
      }

      if (resPostTest.status === 'fulfilled' && resPostTest.value.data.data) {
        const pt = resPostTest.value.data.data;
        setPostTest(pt);

        const rawList = pt.soal_post_test || [];
        const formatted = rawList.map((item) => {
          let opts = item.pilihan_jawaban_json;
          if (typeof opts === 'string') {
            try { opts = JSON.parse(opts); } catch (e) { opts = {}; }
          }

          let opsiArray = [];
          if (Array.isArray(opts)) {
            opsiArray = opts;
          } else if (typeof opts === 'object' && opts !== null) {
            opsiArray = Object.keys(opts).map(k => ({
              key: k,
              text: opts[k]
            }));
          }

          const isBenarSalah = opsiArray.length === 2 && 
            (opsiArray[0].text?.toLowerCase().includes('benar') || opsiArray[1].text?.toLowerCase().includes('salah'));

          return {
            id: item.soal_post_test_id,
            type: isBenarSalah ? 'benar_salah' : 'pilihan_ganda',
            pertanyaan: item.teks_soal,
            jawabanBenar: item.kunci_jawaban,
            bobotNilai: item.bobot_nilai || 1,
            opsi: opsiArray
          };
        });

        setQuestions(formatted);
      } else {
        setPostTest(null);
        setQuestions([]);
      }
    } catch (error) {
      console.error('Error fetching bank soal data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [courseId]);

  // Filter questions
  const filteredQuestions = questions.filter((q) => {
    const matchesFilter = 
      activeFilter === 'semua' || 
      (activeFilter === 'pilihan_ganda' && q.type === 'pilihan_ganda') ||
      (activeFilter === 'benar_salah' && q.type === 'benar_salah');
    
    const matchesSearch = 
      q.pertanyaan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.opsi.some(o => o.text && o.text.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesFilter && matchesSearch;
  });

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / itemsPerPage));
  const displayedQuestions = filteredQuestions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handleSavePostTestSettings = async () => {
    if (!courseId) return;
    try {
      const passingGrade = postTest?.nilai_kelulusan ?? course?.nilai_kelulusan ?? 70;
      const rawMaks = postTest?.maks_percobaan;
      const parsedMaks =
        rawMaks === '' || rawMaks === null || rawMaks === undefined
          ? 3
          : Math.max(0, parseInt(rawMaks, 10) || 0);
      const payload = {
        nilai_kelulusan: Number(passingGrade),
        maks_percobaan: parsedMaks,
        durasi_menit: Number(postTest?.durasi_menit) || 45
      };

      if (postTest && postTest.post_test_id) {
        await api.put(`/admin-komunitas/post-test/${postTest.post_test_id}`, payload);
      } else {
        await api.post(`/admin-komunitas/pembelajaran/${courseId}/post-test`, payload);
      }

      await Swal.fire({
        icon: 'success',
        title: 'Pengaturan Post Test Disimpan!',
        text:
          parsedMaks === 0
            ? 'Batas maksimal percobaan Post Test diatur tanpa batas.'
            : `Batas maksimal percobaan Post Test diatur ke ${parsedMaks} kali kesempatan.`,
        confirmButtonColor: '#1D4ED8',
        timer: 2000
      });
      fetchData();
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan Pengaturan',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menyimpan pengaturan Post Test.',
        confirmButtonColor: '#1D4ED8'
      });
    }
  };

  const handleAddQuestionSubmit = async (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Pertanyaan Diperlukan',
        text: 'Silakan isi pertanyaan terlebih dahulu.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    if (newType === 'pilihan_ganda' && (!newOptions.A?.trim() || !newOptions.B?.trim())) {
      Swal.fire({
        icon: 'warning',
        title: 'Pilihan Belum Lengkap',
        text: 'Pilihan Ganda memerlukan minimal Opsi A dan Opsi B.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    let pilihanPayload = {};
    if (newType === 'pilihan_ganda') {
      pilihanPayload = {
        A: newOptions.A || 'Pilihan A',
        B: newOptions.B || 'Pilihan B',
        C: newOptions.C || 'Pilihan C',
        D: newOptions.D || 'Pilihan D'
      };
    } else {
      pilihanPayload = {
        A: 'Benar',
        B: 'Salah'
      };
    }

    const newQuestionPayload = {
      teks_soal: newQuestion,
      kunci_jawaban: newCorrectAnswer,
      pilihan_jawaban_json: pilihanPayload,
      bobot_nilai: 1
    };

    try {
      if (postTest && postTest.post_test_id) {
        // Extract existing questions
        const existingSoal = (postTest.soal_post_test || []).map(s => {
          let opts = s.pilihan_jawaban_json;
          if (typeof opts === 'string') {
            try { opts = JSON.parse(opts); } catch (e) { opts = {}; }
          }
          return {
            teks_soal: s.teks_soal,
            kunci_jawaban: s.kunci_jawaban,
            pilihan_jawaban_json: opts,
            bobot_nilai: s.bobot_nilai || 1
          };
        });

        await api.put(`/admin-komunitas/post-test/${postTest.post_test_id}`, {
          soal: [...existingSoal, newQuestionPayload]
        });
      } else {
        // Create post test first
        const parsedMaks =
          postTest?.maks_percobaan === '' || postTest?.maks_percobaan === null || postTest?.maks_percobaan === undefined
            ? 3
            : Math.max(0, parseInt(postTest.maks_percobaan, 10) || 0);
        await api.post(`/admin-komunitas/pembelajaran/${courseId}/post-test`, {
          nilai_kelulusan: course?.nilai_kelulusan ?? 70,
          maks_percobaan: parsedMaks,
          durasi_menit: postTest?.durasi_menit || 45,
          soal: [newQuestionPayload]
        });
      }

      await Swal.fire({
        icon: 'success',
        title: 'Soal Berhasil Ditambahkan!',
        text: 'Butir soal baru berhasil disimpan ke Bank Soal Post Test.',
        confirmButtonColor: '#1D4ED8',
        timer: 2000,
        showConfirmButton: true
      });
      setIsAddModalOpen(false);
      setNewQuestion('');
      setNewOptions({ A: '', B: '', C: '', D: '' });
      setNewCorrectAnswer('A');
      fetchData();
    } catch (error) {
      console.error('Error saving new question:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan Soal',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menyimpan butir soal.',
        confirmButtonColor: '#1D4ED8'
      });
    }
  };

  const handleDeleteQuestion = async (id) => {
    const result = await Swal.fire({
      title: 'Hapus Butir Soal?',
      text: 'Apakah Anda yakin ingin menghapus butir soal ini dari Bank Soal?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    try {
      if (!postTest) return;

      const remainingSoal = (postTest.soal_post_test || [])
        .filter(s => s.soal_post_test_id !== id)
        .map(s => {
          let opts = s.pilihan_jawaban_json;
          if (typeof opts === 'string') {
            try { opts = JSON.parse(opts); } catch (e) { opts = {}; }
          }
          return {
            teks_soal: s.teks_soal,
            kunci_jawaban: s.kunci_jawaban,
            pilihan_jawaban_json: opts,
            bobot_nilai: s.bobot_nilai || 1
          };
        });

      await api.put(`/admin-komunitas/post-test/${postTest.post_test_id}`, {
        soal: remainingSoal
      });

      Swal.fire({
        icon: 'success',
        title: 'Soal Berhasil Dihapus',
        text: 'Butir pertanyaan telah dihapus dari Bank Soal.',
        timer: 1500,
        showConfirmButton: false
      });
      fetchData();
    } catch (error) {
      console.error('Error deleting question:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menghapus Soal',
        text: error.response?.data?.message || 'Gagal menghapus butir soal.',
        confirmButtonColor: '#1D4ED8'
      });
    }
  };

  return (
    <AdminKomunitasShell
      activeMenu="katalog-kursus"
      onNavigate={onNavigate}
      onLogout={onLogout}
      searchQuery={searchQuery}
      setSearchQuery={(val) => { setSearchQuery(val); setCurrentPage(1); }}
      searchPlaceholder="Cari butir soal..."
    >
      <div className="max-w-7xl mx-auto space-y-6 pb-8">
        {/* Page Title, Breadcrumb & Action Button */}
        <div className="ui-glass-banner ios-glass p-6 sm:py-7 sm:px-8 space-y-2.5">
          <div>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('detail-kursus')}
              className="inline-flex items-center gap-2 text-sm text-[#475569] hover:text-[#1D4ED8] font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Kembali ke Kelola Kursus
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-[26px] font-bold text-[#1E293B] tracking-[-0.02em] flex flex-wrap items-center gap-2">
                <span>Bank Soal:</span>
                {loading && !course ? (
                  <span className="inline-block h-7 w-56 bg-slate-200/80 rounded-[10px] animate-pulse align-middle" />
                ) : (
                  <span>{course?.judul_pembelajaran || 'Post Test'}</span>
                )}
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-2 max-w-2xl">
                Kelola daftar butir soal yang diujikan pada Post Test peserta.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold rounded-[12px] text-xs sm:text-sm transition-colors w-full sm:w-auto shrink-0 cursor-pointer min-h-[44px]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah Soal</span>
            </button>
          </div>
        </div>

        {/* Form Pengaturan Batas Maksimal Percobaan & Konfigurasi Post Test */}
        {loading ? (
          <div className="ui-clean-card p-5 sm:p-6 space-y-4 animate-pulse" aria-busy="true">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/75 pb-3.5">
              <div className="space-y-1.5">
                <div className="h-4 w-64 bg-slate-200/85 rounded" />
                <div className="h-3 w-80 max-w-full bg-slate-200/70 rounded" />
              </div>
              <div className="h-9 w-44 bg-blue-100/80 rounded-[10px]" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="h-3 w-36 bg-slate-200/80 rounded" />
                  <div className="h-10 w-full bg-white/75 rounded-[10px]" />
                </div>
              ))}
            </div>
          </div>
        ) : (
        <div className="ui-clean-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3.5">
            <div>
              <h2 className="text-sm font-semibold text-[#1E293B]">Pengaturan Batas Percobaan & Kelulusan Post Test</h2>
              <p className="text-xs text-[#475569]">
                Isi <b>0</b> untuk percobaan tanpa batas, atau masukkan jumlah batas percobaan.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSavePostTestSettings}
              className="px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold rounded-[10px] transition-colors cursor-pointer self-start sm:self-center min-h-[38px]"
            >
              Simpan Pengaturan Post Test
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Nilai Kelulusan (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={postTest?.nilai_kelulusan ?? course?.nilai_kelulusan ?? 70}
                onChange={(e) => {
                  const val = e.target.value === '' ? '' : Number(e.target.value);
                  setPostTest((prev) => (prev ? { ...prev, nilai_kelulusan: val } : { nilai_kelulusan: val, maks_percobaan: 3, durasi_menit: 45 }));
                }}
                className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Durasi Pengerjaan (Menit)
              </label>
              <input
                type="number"
                min="1"
                value={postTest?.durasi_menit ?? 45}
                onChange={(e) => {
                  const val = e.target.value === '' ? '' : Number(e.target.value);
                  setPostTest((prev) => (prev ? { ...prev, durasi_menit: val } : { durasi_menit: val, maks_percobaan: 3, nilai_kelulusan: course?.nilai_kelulusan ?? 70 }));
                }}
                className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#1E293B]">
                  Batas Maksimal Percobaan
                </label>
                <span
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded-[8px] ${
                    Number(postTest?.maks_percobaan ?? 3) === 0
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#EFF6FF] text-[#1D4ED8]'
                  }`}
                >
                  {Number(postTest?.maks_percobaan ?? 3) === 0
                    ? 'Tanpa Batas'
                    : `Maks. ${postTest?.maks_percobaan ?? 3} Kali`}
                </span>
              </div>
              <input
                type="number"
                min="0"
                placeholder="0 = Tanpa batas, atau masukkan angka"
                value={postTest?.maks_percobaan ?? 3}
                onChange={(e) => {
                  const val = e.target.value;
                  const nextVal = val === '' ? '' : Math.max(0, parseInt(val, 10) || 0);
                  setPostTest((prev) =>
                    prev
                      ? { ...prev, maks_percobaan: nextVal }
                      : { maks_percobaan: nextVal, nilai_kelulusan: course?.nilai_kelulusan ?? 70, durasi_menit: 45 }
                  );
                }}
                onBlur={(e) => {
                  if (e.target.value === '' || e.target.value === null) {
                    setPostTest((prev) => (prev ? { ...prev, maks_percobaan: 0 } : { maks_percobaan: 0 }));
                  }
                }}
                className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:border-[#1D4ED8]"
              />
              <div className="flex flex-wrap items-center gap-1 mt-1.5">
                {[
                  { label: '0 (Tanpa Batas)', val: 0 },
                  { label: '1x', val: 1 },
                  { label: '2x', val: 2 },
                  { label: '3x', val: 3 },
                  { label: '5x', val: 5 },
                  { label: '10x', val: 10 }
                ].map((p) => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() =>
                      setPostTest((prev) =>
                        prev
                          ? { ...prev, maks_percobaan: p.val }
                          : { maks_percobaan: p.val, nilai_kelulusan: course?.nilai_kelulusan ?? 70, durasi_menit: 45 }
                      )
                    }
                    className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold border cursor-pointer transition-colors ${
                      postTest?.maks_percobaan !== '' && Number(postTest?.maks_percobaan ?? 3) === p.val
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF] hover:border-blue-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Filter Tabs & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => { setActiveFilter('semua'); setCurrentPage(1); }}
              className={`px-4 py-2 rounded-[10px] text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                activeFilter === 'semua'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              Semua Soal (<AnimatedNumber value={questions.length} useLocale />)
            </button>
            <button
              type="button"
              onClick={() => { setActiveFilter('pilihan_ganda'); setCurrentPage(1); }}
              className={`px-4 py-2 rounded-[10px] text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                activeFilter === 'pilihan_ganda'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              Pilihan Ganda
            </button>
            <button
              type="button"
              onClick={() => { setActiveFilter('benar_salah'); setCurrentPage(1); }}
              className={`px-4 py-2 rounded-[10px] text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                activeFilter === 'benar_salah'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              Benar / Salah
            </button>
          </div>

          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder="Cari butir soal..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-[12px] text-xs text-[#1E293B] placeholder-[#475569] focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>
        </div>

        {/* Questions Card Container */}
        <div className="ui-clean-card overflow-hidden">
          <div className="p-5 sm:p-7 space-y-6">
            {loading ? (
              <GlassQuestionListSkeleton count={4} />
            ) : displayedQuestions.length === 0 ? (
              <div className="py-12 text-center">
                <AlertCircle className="w-10 h-10 text-[#475569] mx-auto mb-3" aria-hidden="true" />
                <p className="text-[#1E293B] font-semibold text-sm">Belum ada butir soal yang ditemukan.</p>
                <p className="text-xs text-[#475569] mt-1 mb-4">Tambahkan pertanyaan untuk melengkapi bank soal evaluasi akhir.</p>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[10px] text-xs font-semibold cursor-pointer"
                >
                  Tambah Soal Sekarang
                </button>
              </div>
            ) : (
              displayedQuestions.map((question, index) => {
                const globalIndex = (currentPage - 1) * itemsPerPage + index + 1;
                return (
                  <div key={question.id || index} className="group">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <h3 className="text-base font-semibold text-[#1E293B] leading-snug">
                        {globalIndex}. {question.pertanyaan}
                      </h3>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(question.id)}
                          title="Hapus Soal"
                          aria-label={`Hapus soal nomor ${globalIndex}`}
                          className="p-2 text-[#475569] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/70 rounded-[8px] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="border-l-2 border-[#E2E8F0] pl-3 sm:pl-5 space-y-2 my-3">
                      {question.opsi.map((opt) => {
                        const isCorrect = opt.key === question.jawabanBenar;

                        if (isCorrect) {
                          return (
                            <div
                              key={opt.key}
                              className="bg-[#DCFCE7]/60 border border-emerald-200 rounded-[10px] px-3.5 py-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-start gap-2.5 text-sm min-w-0 flex-1">
                                <span className="font-bold text-[#15803D] shrink-0">
                                  {opt.key}.
                                </span>
                                <span className="font-medium text-[#1E293B] leading-relaxed break-words">
                                  {opt.text}
                                </span>
                              </div>
                              <div className="shrink-0 flex items-center ml-2">
                                <CheckCircle className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={opt.key}
                            className="px-3.5 py-2 flex items-start gap-2.5 text-sm text-[#475569]"
                          >
                            <span className="font-semibold text-[#475569] shrink-0">
                              {opt.key}.
                            </span>
                            <span className="font-normal text-[#475569] leading-relaxed break-words">
                              {opt.text}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {index < displayedQuestions.length - 1 && (
                      <div className="h-px bg-[#F1F5F9] mt-6 mb-2"></div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Pagination Footer */}
          <div className="border-t border-white/75 px-5 sm:px-7 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/40">
            <span className="text-xs sm:text-sm text-[#475569]">
              Menampilkan {displayedQuestions.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}-
              {Math.min(currentPage * itemsPerPage, filteredQuestions.length)} dari {filteredQuestions.length} butir soal
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                aria-label="Halaman Sebelumnya"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-[10px] border border-white/90 bg-white/75 text-[#475569] hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="text-xs font-semibold px-2 text-[#475569]">
                Hal {currentPage} dari {totalPages}
              </span>
              <button
                type="button"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                aria-label="Halaman Selanjutnya"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-[10px] border border-white/90 bg-white/75 text-[#475569] hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Tambah Soal */}
      {isAddModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tambah Soal Post Test"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 ui-glass-modal-backdrop"
        >
          <div className="ui-glass-modal max-w-xl w-full p-6 overflow-hidden space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/75 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-[#1E293B]">Tambah Soal Post Test</h3>
                <p className="text-xs text-[#475569]">Tambahkan butir pertanyaan ke bank soal evaluasi akhir</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Tutup modal"
                className="p-2 text-[#475569] hover:text-[#1E293B] hover:bg-white/70 rounded-[10px] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddQuestionSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#475569] uppercase tracking-[0.04em] mb-2">
                  Tipe Soal
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => { setNewType('pilihan_ganda'); setNewCorrectAnswer('A'); }}
                    className={`py-2 px-3 text-xs font-semibold rounded-[10px] border text-center transition-colors cursor-pointer ${
                      newType === 'pilihan_ganda'
                        ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                        : 'border-[#E2E8F0] text-[#475569] hover:border-slate-300'
                    }`}
                  >
                    Pilihan Ganda
                  </button>
                  <button
                    type="button"
                    onClick={() => { setNewType('benar_salah'); setNewCorrectAnswer('A'); }}
                    className={`py-2 px-3 text-xs font-semibold rounded-[10px] border text-center transition-colors cursor-pointer ${
                      newType === 'benar_salah'
                        ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                        : 'border-[#E2E8F0] text-[#475569] hover:border-slate-300'
                    }`}
                  >
                    Benar / Salah
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] uppercase tracking-[0.04em] mb-2">
                  Pertanyaan
                </label>
                <textarea
                  rows="3"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Tuliskan teks pertanyaan di sini..."
                  required
                  className="w-full px-3.5 py-2.5 border border-[#E2E8F0] rounded-[12px] text-sm text-[#1E293B] focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              {newType === 'pilihan_ganda' ? (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-[#475569] uppercase tracking-[0.04em]">
                    Pilihan Jawaban (tandai tombol di kiri untuk jawaban benar)
                  </label>
                  {['A', 'B', 'C', 'D'].map((key) => (
                    <div key={key} className="flex items-center gap-3">
                      <input
                        type="radio"
                        id={`ans-${key}`}
                        name="correctAnswer"
                        checked={newCorrectAnswer === key}
                        onChange={() => setNewCorrectAnswer(key)}
                        className="w-4 h-4 accent-[#1D4ED8] cursor-pointer"
                      />
                      <label htmlFor={`ans-${key}`} className="font-bold text-sm text-[#1E293B] w-4">
                        {key}.
                      </label>
                      <input
                        type="text"
                        value={newOptions[key]}
                        onChange={(e) => setNewOptions({ ...newOptions, [key]: e.target.value })}
                        placeholder={`Teks jawaban pilihan ${key}`}
                        required
                        className="flex-1 px-3 py-2 border border-[#E2E8F0] rounded-[10px] text-sm text-[#1E293B] focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-[#475569] uppercase tracking-[0.04em]">
                    Kunci Jawaban Benar
                  </label>
                  <div className="flex gap-6 p-3 bg-[#F8FAFC] rounded-[10px] border border-[#F1F5F9]">
                    <label className="flex items-center gap-2 text-sm font-medium text-[#1E293B] cursor-pointer">
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={newCorrectAnswer === 'A'}
                        onChange={() => setNewCorrectAnswer('A')}
                        className="w-4 h-4 accent-[#1D4ED8]"
                      />
                      <span>A. Benar</span>
                    </label>
                    <label className="flex items-center gap-2 text-sm font-medium text-[#1E293B] cursor-pointer">
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={newCorrectAnswer === 'B'}
                        onChange={() => setNewCorrectAnswer('B')}
                        className="w-4 h-4 accent-[#1D4ED8]"
                      />
                      <span>B. Salah</span>
                    </label>
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-4 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="w-full sm:w-auto px-5 py-2.5 border border-[#E2E8F0] text-[#475569] font-semibold rounded-[12px] text-xs hover:bg-[#F4F6FA] transition-colors text-center cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold rounded-[12px] text-xs transition-colors text-center cursor-pointer"
                >
                  Simpan Soal ke Bank Soal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminKomunitasShell>
  );
};

export default BankSoal;

import React, { useState, useEffect, useRef } from 'react';
import AdminKomunitasSkeleton from './AdminKomunitasSkeleton';
import api from '../api/axios';
import Swal from 'sweetalert2';
import logoImg from '../assets/logo-removebg-preview 1.png';
import AdminKomunitasProfile from '../components/AdminKomunitasProfile';
import {
  Users, BookOpen, Award, TrendingUp, TrendingDown,
  LayoutDashboard, LogOut, Bell, Settings, Search, Menu, X,
  FileText, RotateCcw, ChevronDown, CheckCircle2,
  PlayCircle, Edit, Filter, ChevronLeft, ChevronRight, MoreHorizontal, Clock,
  BarChart2, Book, HelpCircle, GraduationCap, HeadphonesIcon,
  ArrowLeft, Upload, Plus, AlertCircle, File, Eye, Trash2, Edit2, Download,
  ExternalLink, Video, Check, Image as ImageIcon, Grid, RefreshCw,
  Star, MessageSquare, ThumbsUp, Package
} from 'lucide-react';
import { generateCrosswordLayout } from '../utils/crosswordGenerator';
import CrosswordBoard from '../components/CrosswordBoard';
import DragDropQuiz from '../components/DragDropQuiz';

import AdminKomunitasShell from '../components/layout/AdminKomunitasShell';
import { validateThumbnailFile } from '../utils/imageValidation';
import { getFriendlyErrorMessage } from '../utils/errorMessages';

const MAX_MATERI_DURASI_MENIT = 10080;

import CourseBasicInfoCard from './DetailKursus/components/CourseBasicInfoCard';
import CourseSyllabusSection from './DetailKursus/components/CourseSyllabusSection';
import CourseEvaluationSection from './DetailKursus/components/CourseEvaluationSection';
import CourseFeedbackConfigCard from './DetailKursus/components/CourseFeedbackConfigCard';
import SuratPernyataanCard from './DetailKursus/components/SuratPernyataanCard';
import CourseReviewsCard from './DetailKursus/components/CourseReviewsCard';
import ModuleModal from './DetailKursus/modals/ModuleModal';
import MaterialModal from './DetailKursus/modals/MaterialModal';
import QuizBuilderModal from './DetailKursus/modals/QuizBuilderModal';

const DetailKursus = ({ onNavigate, onLogout }) => {
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [postTest, setPostTest] = useState(null);
  const [openModuleIds, setOpenModuleIds] = useState({});
  const [loading, setLoading] = useState(true);

  // Course Thumbnail State
  const [courseThumbnailFile, setCourseThumbnailFile] = useState(null);
  const [courseThumbnailPreview, setCourseThumbnailPreview] = useState('');
  const [savingBasicInfo, setSavingBasicInfo] = useState(false);
  const [kuesionerQuestions, setKuesionerQuestions] = useState(null);

  // Modal State: Tambah & Edit Modul
  const [showAddModuleModal, setShowAddModuleModal] = useState(false);
  const [isEditingModule, setIsEditingModule] = useState(false);
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [moduleForm, setModuleForm] = useState({ judul_modul: '', deskripsi: '', jp_modul: '' });
  const [moduleThumbnailFile, setModuleThumbnailFile] = useState(null);
  const [moduleThumbnailPreview, setModuleThumbnailPreview] = useState('');

  // Modal State: Tambah Materi
  const [showAddMaterialModal, setShowAddMaterialModal] = useState(false);
  const [targetModuleId, setTargetModuleId] = useState(null);
  const [materialForm, setMaterialForm] = useState({
    judul_materi: '',
    deskripsi: '',
    tipe_materi: 'pdf',
    durasi_menit: 15,
    gunakan_tombol_selesai: true,
    waktu_muncul_tombol_menit: 15,
    tautan_atau_berkas_embed: '',
    file_pdf: null,
    file_scorm: null,
    file_video: null,
    scorm_mode: 'zip', // 'zip' | 'link'
    video_mode: 'file' // 'file' | 'link'
  });

  // Modal State: Edit Materi
  const [showEditMaterialModal, setShowEditMaterialModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [editMaterialForm, setEditMaterialForm] = useState({
    judul_materi: '',
    deskripsi: '',
    tipe_materi: 'pdf',
    durasi_menit: 15,
    gunakan_tombol_selesai: true,
    waktu_muncul_tombol_menit: 15,
    tautan_atau_berkas_embed: '',
    file_pdf: null,
    file_scorm: null,
    file_video: null,
    scorm_mode: 'zip',
    video_mode: 'file',
    apakah_wajib: true
  });

  // Modal State: Kuis & Pre-Test Modul
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [targetQuizModule, setTargetQuizModule] = useState(null);
  const [targetQuizType, setTargetQuizType] = useState('evaluasi_modul'); // 'evaluasi_modul' | 'pre_test'
  const [targetQuizMateri, setTargetQuizMateri] = useState(null);
  const [quizForm, setQuizForm] = useState({
    judul_kuis: '',
    durasi_menit: 15,
    nilai_kelulusan: 70,
    maks_percobaan: 3,
    soal: []
  });
  const [newQuizItem, setNewQuizItem] = useState({
    teks_soal: '',
    kunci_jawaban: 'A',
    opsiA: '',
    opsiB: '',
    opsiC: '',
    opsiD: '',
    bobot_nilai: 1
  });
  const [quizActiveTab, setQuizActiveTab] = useState('pilihan_ganda'); // 'pilihan_ganda' | 'tts' | 'drag_drop' | 'pilihan_berbobot'
  const [ttsInputWords, setTtsInputWords] = useState([]);
  const [newTtsItem, setNewTtsItem] = useState({ word: '', clue: '', bobot_nilai: 1 });
  const [ttsLayout, setTtsLayout] = useState(null);
  const [newDragDropItem, setNewDragDropItem] = useState({
    teks_soal: '',
    distractors: '',
    bobot_nilai: 1
  });
  const [newWeightedItem, setNewWeightedItem] = useState({
    teks_soal: '',
    opsiA: '',
    bobotA: 5,
    opsiB: '',
    bobotB: 4,
    opsiC: '',
    bobotC: 3,
    opsiD: '',
    bobotD: 2,
    opsiE: '',
    bobotE: 1,
    bobot_nilai: 5
  });

  // Surat Pernyataan State
  const [suratFile, setSuratFile] = useState(null);
  const [isUploadingSurat, setIsUploadingSurat] = useState(false);
  const [categories, setCategories] = useState([]);

  // Ulasan & Rating Peserta State
  const REVIEWS_PER_PAGE = 5;
  const [reviewsData, setReviewsData] = useState({
    statistik: {
      total_ulasan: 0,
      rata_rata: 0,
      distribusi: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    },
    ulasan: [],
    meta: {
      current_page: 1,
      last_page: 1,
      per_page: REVIEWS_PER_PAGE,
      total: 0,
      from: 0,
      to: 0
    }
  });
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [reviewsError, setReviewsError] = useState(null);
  const [selectedReviewStar, setSelectedReviewStar] = useState('all');
  const [reviewPage, setReviewPage] = useState(1);
  const reviewsRequestSeqRef = useRef(0);

  const fetchCourseData = async () => {
    const id = localStorage.getItem('adminKomunitasCourseId');
    if (!id) {
      if (onNavigate) onNavigate('katalog-kursus');
      return;
    }
    const initialReviewsSeq = ++reviewsRequestSeqRef.current;
    try {
      setLoading(true);
      setKuesionerQuestions(null);
      setSelectedReviewStar('all');
      setReviewPage(1);
      setReviewsError(null);
      const [resCourse, resModul, resPostTest, resKategori, resUlasan] = await Promise.allSettled([
        api.get(`/admin-komunitas/pembelajaran/${id}`),
        api.get(`/admin-komunitas/pembelajaran/${id}/modul`),
        api.get(`/admin-komunitas/pembelajaran/${id}/post-test`),
        api.get('/kategori-kursus'),
        api.get(`/admin-komunitas/pembelajaran/${id}/ulasan`, {
          params: { page: 1, per_page: REVIEWS_PER_PAGE, rating: 'all' }
        })
      ]);

      if (resKategori && resKategori.status === 'fulfilled') {
        setCategories(resKategori.value.data?.data || []);
      }

      if (resCourse.status === 'fulfilled') {
        const cData = resCourse.value.data.data;
        if (cData) {
          if (!cData.kategori) {
            cData.kategori = 'Pengembangan Kompetensi';
          }
          if (cData.deskripsi === '-') {
            cData.deskripsi = '';
          }
        }
        setCourse(cData);
        setCourseThumbnailPreview(cData?.thumbnail_url || '');
        setCourseThumbnailFile(null);
      } else {
        const status = resCourse.reason?.response?.status;
        if (status === 403 || status === 404) {
          localStorage.removeItem('adminKomunitasCourseId');
          Swal.fire({
            icon: 'warning',
            title: status === 403 ? 'Akses Ditolak' : 'Pelatihan Tidak Ditemukan',
            text:
              resCourse.reason?.response?.data?.message ||
              'Anda tidak memiliki wewenang untuk mengakses atau mengedit pelatihan dari komunitas lain.',
            confirmButtonColor: '#1D4ED8'
          });
          if (onNavigate) onNavigate('pelatihan-saya');
          return;
        }
      }
      if (resModul.status === 'fulfilled') {
        const modData = resModul.value.data.data || [];
        setModules(modData);
        if (modData.length > 0) {
          setOpenModuleIds(prev => ({ ...prev, [modData[0].modul_id]: true }));
        }
      }
      if (resPostTest.status === 'fulfilled') {
        setPostTest(resPostTest.value.data.data);
      }
      if (initialReviewsSeq === reviewsRequestSeqRef.current) {
        if (resUlasan && resUlasan.status === 'fulfilled') {
          const payload = resUlasan.value.data?.data || {
            statistik: { total_ulasan: 0, rata_rata: 0, distribusi: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
            ulasan: [],
            meta: { current_page: 1, last_page: 1, per_page: REVIEWS_PER_PAGE, total: 0, from: 0, to: 0 }
          };
          setReviewsData(payload);
          setReviewPage(payload.meta?.current_page || 1);
          setReviewsError(null);
        } else if (resUlasan && resUlasan.status === 'rejected') {
          setReviewsError(
            resUlasan.reason?.response?.data?.message || 'Gagal memuat ulasan peserta. Silakan coba lagi.'
          );
        }
      }
    } catch (error) {
      console.error('Error fetching course details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseReviews = async ({ page = 1, rating = 'all' } = {}) => {
    const id = localStorage.getItem('adminKomunitasCourseId') || course?.pembelajaran_id;
    if (!id) return;
    const requestSeq = ++reviewsRequestSeqRef.current;
    try {
      setLoadingReviews(true);
      setReviewsError(null);
      const res = await api.get(`/admin-komunitas/pembelajaran/${id}/ulasan`, {
        params: { page, per_page: REVIEWS_PER_PAGE, rating }
      });
      if (requestSeq !== reviewsRequestSeqRef.current) return;
      if (res.data?.data) {
        setReviewsData(res.data.data);
        setReviewPage(res.data.data.meta?.current_page || page);
      }
    } catch (err) {
      if (requestSeq !== reviewsRequestSeqRef.current) return;
      console.error('Error refreshing reviews:', err);
      setReviewsError(err.response?.data?.message || 'Gagal memuat ulasan peserta. Silakan coba lagi.');
    } finally {
      if (requestSeq === reviewsRequestSeqRef.current) {
        setLoadingReviews(false);
      }
    }
  };

  const handleSelectReviewStar = (star) => {
    setSelectedReviewStar(star);
    setReviewPage(1);
    fetchCourseReviews({ page: 1, rating: star });
  };

  const handleReviewPageChange = (nextPage) => {
    setReviewPage(nextPage);
    fetchCourseReviews({ page: nextPage, rating: selectedReviewStar });
  };

  const handleRefreshReviews = () => {
    fetchCourseReviews({ page: reviewPage, rating: selectedReviewStar });
  };

  useEffect(() => {
    fetchCourseData();
  }, []);

  const toggleModuleOpen = (modulId) => {
    setOpenModuleIds(prev => ({
      ...prev,
      [modulId]: !prev[modulId]
    }));
  };

  const handleCourseThumbnailChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isValid = validateThumbnailFile(file, e.target, () => {
      setCourseThumbnailFile(null);
    });
    if (!isValid) return;

    setCourseThumbnailFile(file);
    setCourseThumbnailPreview(URL.createObjectURL(file));
  };

  const handleRemoveCourseThumbnail = () => {
    setCourseThumbnailFile(null);
    setCourseThumbnailPreview(course?.thumbnail_url || '');
  };

  // Simpan seluruh perubahan kursus
  const handleUpdateBasicInfo = async () => {
    if (!course) return;

    // Double-check validasi ukuran thumbnail kursus
    if (courseThumbnailFile && !validateThumbnailFile(courseThumbnailFile, null, () => setCourseThumbnailFile(null))) {
      return;
    }

    if (course.wajib_kode_akses && (!course.kode_akses || !String(course.kode_akses).trim())) {
      Swal.fire({
        icon: 'warning',
        title: 'Kode Akses Belum Diisi',
        text: 'Silakan masukkan Kode Akses terlebih dahulu atau matikan opsi wajib kode akses.',
        confirmButtonColor: '#3D9F93'
      });
      return;
    }

    const wasPublished = course.status === 'dipublikasikan';
    try {
      setSavingBasicInfo(true);

      const passingGrade = course.nilai_kelulusan === '' ? 70 : (course.nilai_kelulusan ?? 70);
      const rawMaks = postTest?.maks_percobaan;
      const parsedMaks =
        rawMaks === '' || rawMaks === null || rawMaks === undefined
          ? 3
          : Math.max(0, parseInt(rawMaks, 10) || 0);

      // 1. Simpan Konfigurasi Post Test (Nilai Kelulusan, Batas Maksimal Percobaan, Durasi)
      const postTestPayload = {
        nilai_kelulusan: passingGrade,
        maks_percobaan: parsedMaks,
        durasi_menit: postTest?.durasi_menit || 45
      };

      if (postTest?.post_test_id) {
        await api.put(`/admin-komunitas/post-test/${postTest.post_test_id}`, postTestPayload);
      } else {
        await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}/post-test`, postTestPayload);
      }

      // 1b. Simpan Kuesioner Evaluasi Kursus (Feedback Peserta)
      const validKuesioner = (kuesionerQuestions || []).filter(
        (q) => q.pertanyaan && q.pertanyaan.trim() !== '' && Array.isArray(q.opsi_jawaban) && q.opsi_jawaban.length >= 2
      );
      if (Array.isArray(kuesionerQuestions)) {
        await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}/kuesioner`, {
          soal: validKuesioner
        });
      }

      // 2. Simpan Informasi Dasar, Thumbnail (jika ada), dan Surat Pernyataan PDF (jika ada)
      let res;
      const cleanDeskripsi = (course.deskripsi && course.deskripsi !== '-') ? course.deskripsi : '';

      if (courseThumbnailFile || suratFile) {
        const data = new FormData();
        data.append('judul_pembelajaran', course.judul_pembelajaran || '');
        data.append('deskripsi', cleanDeskripsi);
        if (course.kategori_id) {
          data.append('kategori_id', course.kategori_id);
        }
        data.append('kategori', course.kategori || 'Pengembangan Kompetensi');
        data.append('capaian_pembelajaran', course.capaian_pembelajaran || '');
        data.append('nilai_kelulusan', passingGrade);
        data.append('butuh_persetujuan', course.butuh_persetujuan ? 1 : 0);
        data.append('memerlukan_tte', (course.memerlukan_tte ?? course.requires_tte) ? 1 : 0);
        data.append('wajib_kode_akses', course.wajib_kode_akses ? 1 : 0);
        data.append('kode_akses', course.kode_akses ? String(course.kode_akses).trim() : '');
        data.append('komunitas_id', course.komunitas_id);
        if (courseThumbnailFile) {
          data.append('thumbnail', courseThumbnailFile);
        }
        if (suratFile) {
          data.append('surat_pernyataan', suratFile);
        }

        res = await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}`, data);
      } else {
        const payload = {
          judul_pembelajaran: course.judul_pembelajaran,
          deskripsi: cleanDeskripsi,
          kategori_id: course.kategori_id || null,
          kategori: course.kategori || 'Pengembangan Kompetensi',
          capaian_pembelajaran: course.capaian_pembelajaran || '',
          nilai_kelulusan: passingGrade,
          butuh_persetujuan: course.butuh_persetujuan ? 1 : 0,
          memerlukan_tte: (course.memerlukan_tte ?? course.requires_tte) ? 1 : 0,
          wajib_kode_akses: course.wajib_kode_akses ? 1 : 0,
          kode_akses: course.kode_akses ? String(course.kode_akses).trim() : '',
          komunitas_id: course.komunitas_id
        };
        res = await api.put(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}`, payload);
      }

      if (res.data?.data) {
        const updatedCourse = res.data.data;
        if (updatedCourse.deskripsi === '-') updatedCourse.deskripsi = '';
        setCourse(updatedCourse);
        if (updatedCourse.thumbnail_url) {
          setCourseThumbnailPreview(updatedCourse.thumbnail_url);
        }
        setCourseThumbnailFile(null);
      }
      if (suratFile) {
        setSuratFile(null);
      }

      if (wasPublished) {
        Swal.fire({
          icon: 'info',
          title: 'Status: Menunggu Approval',
          html: 'Seluruh perubahan kursus berhasil disimpan!<br/><span class="text-xs text-gray-600">Kursus otomatis berstatus <b>Menunggu Approval Admin BKPSDM</b> dan tetap tampil terkunci di katalog peserta sampai disetujui kembali.</span>',
          confirmButtonColor: '#1D4ED8'
        });
      } else {
        Swal.fire({
          icon: 'success',
          title: 'Perubahan Tersimpan!',
          text: 'Seluruh perubahan informasi kursus, konfigurasi batas percobaan Post Test, dan berkas berhasil disimpan.',
          timer: 1800,
          showConfirmButton: false
        });
      }
      fetchCourseData();
    } catch (error) {
      console.error('Error updating course:', error);
      const errThumbnail = error.response?.data?.errors?.thumbnail?.[0];
      const errMsg = errThumbnail || error.response?.data?.message || 'Gagal menyimpan perubahan.';

      if (errThumbnail || (errMsg && errMsg.toLowerCase().includes('2mb'))) {
        Swal.fire({
          icon: 'warning',
          title: 'Ukuran Foto Melebihi 2 MB',
          html: `
            <div class="text-left text-xs sm:text-sm text-gray-600 space-y-2 pt-1">
              <p class="bg-red-50 text-red-800 p-2.5 rounded-lg border border-red-200">
                ${errMsg}
              </p>
              <p>Kompres gambar sampul kursus agar berukuran di bawah 2 MB sebelum menyimpan.</p>
            </div>
          `,
          confirmButtonColor: '#1D4ED8',
          confirmButtonText: 'Mengerti'
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Gagal Menyimpan',
          text: errMsg
        });
      }
    } finally {
      setSavingBasicInfo(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (!course) return;
    const result = await Swal.fire({
      title: 'Hapus Pelatihan?',
      text: `Apakah Anda yakin ingin menghapus pelatihan "${course.judul_pembelajaran}"? Seluruh modul, materi, kuis, dan data terkait akan dihapus secara permanen.`,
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
      await api.delete(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}`);
      await Swal.fire({
        icon: 'success',
        title: 'Berhasil Dihapus',
        text: 'Pelatihan telah dihapus secara permanen.',
        timer: 1500,
        showConfirmButton: false
      });
      localStorage.removeItem('adminKomunitasCourseId');
      if (onNavigate) onNavigate('pelatihan-saya');
    } catch (error) {
      console.error('Error deleting course:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menghapus',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menghapus pelatihan.'
      });
    }
  };

  // Modul Handlers
  const handleOpenAddModuleModal = () => {
    setIsEditingModule(false);
    setEditingModuleId(null);
    setModuleForm({ judul_modul: '', deskripsi: '', jp_modul: '' });
    setModuleThumbnailFile(null);
    setModuleThumbnailPreview('');
    setShowAddModuleModal(true);
  };

  const handleOpenEditModuleModal = (modul) => {
    setIsEditingModule(true);
    setEditingModuleId(modul.modul_id);
    setModuleForm({
      judul_modul: modul.judul_modul || '',
      deskripsi: modul.deskripsi || modul.gambaran_umum || '',
      jp_modul: modul.jp_modul !== null && modul.jp_modul !== undefined ? modul.jp_modul : ''
    });
    setModuleThumbnailFile(null);
    setModuleThumbnailPreview(modul.thumbnail_url || '');
    setShowAddModuleModal(true);
  };

  const handleModuleThumbnailChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isValid = validateThumbnailFile(file, e.target, () => {
      setModuleThumbnailFile(null);
    });
    if (!isValid) return;

    setModuleThumbnailFile(file);
    setModuleThumbnailPreview(URL.createObjectURL(file));
  };

  const handleSaveModule = async (e) => {
    e.preventDefault();
    if (!moduleForm.judul_modul.trim()) return;

    // Double-check validasi ukuran thumbnail modul
    if (moduleThumbnailFile && !validateThumbnailFile(moduleThumbnailFile, null, () => setModuleThumbnailFile(null))) {
      return;
    }

    const desc = moduleForm.deskripsi?.trim() || `Gambaran umum modul ${moduleForm.judul_modul}`;
    const data = new FormData();
    data.append('judul_modul', moduleForm.judul_modul);
    data.append('gambaran_umum', desc);
    data.append('deskripsi', desc);
    data.append('evaluasi_deskripsi', 'Evaluasi pemahaman materi modul');
    if (moduleForm.jp_modul !== undefined && moduleForm.jp_modul !== '') {
      data.append('jp_modul', moduleForm.jp_modul);
    }
    if (moduleThumbnailFile) {
      data.append('thumbnail', moduleThumbnailFile);
    }

    try {
      if (isEditingModule && editingModuleId) {
        await api.post(`/admin-komunitas/modul/${editingModuleId}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        Swal.fire({
          icon: 'success',
          title: 'Berhasil Diperbarui',
          text: 'Modul berhasil diperbarui!',
          timer: 1500,
          showConfirmButton: false
        });
      } else {
        const res = await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}/modul`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        const newId = res.data?.data?.modul_id;
        if (newId) {
          setOpenModuleIds(prev => ({ ...prev, [newId]: true }));
        }
        Swal.fire({
          icon: 'success',
          title: 'Berhasil Ditambahkan',
          text: 'Modul baru berhasil ditambahkan!',
          timer: 1500,
          showConfirmButton: false
        });
      }
      setShowAddModuleModal(false);
      setModuleForm({ judul_modul: '', deskripsi: '', jp_modul: '' });
      setModuleThumbnailFile(null);
      setModuleThumbnailPreview('');
      fetchCourseData();
    } catch (error) {
      console.error('Error saving module:', error);
      const errThumbnail = error.response?.data?.errors?.thumbnail?.[0];
      const errMsg = errThumbnail || error.response?.data?.message || 'Gagal menyimpan modul.';

      if (errThumbnail || (errMsg && errMsg.toLowerCase().includes('2mb'))) {
        Swal.fire({
          icon: 'warning',
          title: 'Ukuran Foto Melebihi 2 MB',
          html: `
            <div class="text-left text-xs sm:text-sm text-gray-600 space-y-2 pt-1">
              <p class="bg-red-50 text-red-800 p-2.5 rounded-lg border border-red-200">
                ${errMsg}
              </p>
              <p>Kompres gambar sampul modul agar berukuran di bawah 2 MB sebelum menyimpan.</p>
            </div>
          `,
          confirmButtonColor: '#1D4ED8',
          confirmButtonText: 'Mengerti'
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Gagal Menyimpan',
          text: errMsg
        });
      }
    }
  };

  const handleDeleteModule = async (modulId, judulModul) => {
    const result = await Swal.fire({
      title: 'Hapus Modul?',
      text: `Apakah Anda yakin ingin menghapus modul "${judulModul}" beserta seluruh materi dan kuisnya?`,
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
      await api.delete(`/admin-komunitas/modul/${modulId}`);
      Swal.fire({
        icon: 'success',
        title: 'Berhasil Dihapus',
        text: 'Modul berhasil dihapus!',
        timer: 1500,
        showConfirmButton: false
      });
      fetchCourseData();
    } catch (error) {
      console.error('Error deleting module:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menghapus',
        text: error.response?.data?.message || 'Gagal menghapus modul.'
      });
    }
  };

  // Materi Handlers
  const handleOpenAddMaterialModal = (modulId) => {
    setTargetModuleId(modulId);
    setMaterialForm({
      judul_materi: '',
      deskripsi: '',
      tipe_materi: 'pdf',
      durasi_menit: 15,
      gunakan_tombol_selesai: true,
      waktu_muncul_tombol_menit: 15,
      tautan_atau_berkas_embed: '',
      file_pdf: null,
      file_scorm: null,
      file_h5p: null,
      file_video: null,
      scorm_mode: 'zip',
      video_mode: 'file',
      h5p_mode: 'file'
    });
    setShowAddMaterialModal(true);
  };

  const handleCreateMaterial = async (e) => {
    e.preventDefault();
    if (!materialForm.judul_materi.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Judul Diperlukan',
        text: 'Silakan isi judul materi terlebih dahulu.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    const rawCreateDurasi = materialForm.durasi_menit;
    const parsedCreateDurasi =
      rawCreateDurasi === '' || rawCreateDurasi === null || rawCreateDurasi === undefined
        ? 15
        : Number(rawCreateDurasi);
    if (!Number.isInteger(parsedCreateDurasi) || parsedCreateDurasi < 1 || parsedCreateDurasi > MAX_MATERI_DURASI_MENIT) {
      Swal.fire({
        icon: 'warning',
        title: 'Durasi Belajar Tidak Valid',
        text: 'Estimasi durasi belajar harus berupa angka bulat antara 1 sampai 10.080 menit (7 hari). Silakan periksa kembali isian Anda.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    try {
      const normalizedDurasi = parsedCreateDurasi;
      const formData = new FormData();
      formData.append('judul_materi', materialForm.judul_materi);
      formData.append('deskripsi', materialForm.deskripsi || '');
      formData.append('tipe_materi', materialForm.tipe_materi);
      formData.append('durasi_menit', normalizedDurasi);
      formData.append('gunakan_tombol_selesai', materialForm.gunakan_tombol_selesai !== false ? '1' : '0');
      formData.append('waktu_muncul_tombol_menit', normalizedDurasi);

      if (materialForm.tipe_materi === 'pdf') {
        if (!materialForm.file_pdf) {
          Swal.fire({
            icon: 'warning',
            title: 'File PDF Belum Dipilih',
            text: 'Silakan pilih file PDF yang ingin diunggah.',
            confirmButtonColor: '#1D4ED8'
          });
          return;
        }
        formData.append('file_pdf', materialForm.file_pdf);
      } else if (materialForm.tipe_materi === 'scorm') {
        if (materialForm.scorm_mode === 'zip') {
          if (!materialForm.file_scorm) {
            Swal.fire({
              icon: 'warning',
              title: 'Berkas SCORM (.zip) Belum Dipilih',
              text: 'Silakan pilih paket file ZIP SCORM yang ingin diunggah.',
              confirmButtonColor: '#1D4ED8'
            });
            return;
          }
          formData.append('file_scorm', materialForm.file_scorm);
        } else {
          if (!materialForm.tautan_atau_berkas_embed.trim()) {
            Swal.fire({
              icon: 'warning',
              title: 'Tautan SCORM Diperlukan',
              text: 'Silakan masukkan tautan player SCORM eksternal.',
              confirmButtonColor: '#1D4ED8'
            });
            return;
          }
          formData.append('tautan_atau_berkas_embed', materialForm.tautan_atau_berkas_embed);
        }
      } else if (materialForm.tipe_materi === 'h5p') {
        if ((materialForm.h5p_mode || 'file') === 'file') {
          if (!materialForm.file_h5p) {
            Swal.fire({
              icon: 'warning',
              title: 'Berkas H5P Belum Dipilih',
              text: 'Silakan pilih berkas video interaktif H5P (.h5p) yang ingin diunggah.',
              confirmButtonColor: '#1D4ED8'
            });
            return;
          }
          formData.append('file_h5p', materialForm.file_h5p);
        } else {
          if (!materialForm.tautan_atau_berkas_embed.trim()) {
            Swal.fire({
              icon: 'warning',
              title: 'Tautan H5P Diperlukan',
              text: 'Silakan masukkan tautan atau embed H5P.',
              confirmButtonColor: '#1D4ED8'
            });
            return;
          }
          formData.append('tautan_atau_berkas_embed', materialForm.tautan_atau_berkas_embed);
        }
      } else if (materialForm.tipe_materi === 'video_embed') {
        if ((materialForm.video_mode || 'file') === 'file') {
          if (!materialForm.file_video) {
            Swal.fire({
              icon: 'warning',
              title: 'Berkas Video Belum Dipilih',
              text: 'Silakan pilih berkas video MP4 yang ingin diunggah.',
              confirmButtonColor: '#1D4ED8'
            });
            return;
          }
          formData.append('file_video', materialForm.file_video);
        } else {
          if (!materialForm.tautan_atau_berkas_embed.trim()) {
            Swal.fire({
              icon: 'warning',
              title: 'Tautan Video Diperlukan',
              text: 'Silakan masukkan tautan video YouTube.',
              confirmButtonColor: '#1D4ED8'
            });
            return;
          }
          formData.append('tautan_atau_berkas_embed', materialForm.tautan_atau_berkas_embed);
        }
      } else if (materialForm.tipe_materi === 'tautan_web') {
        if (!materialForm.tautan_atau_berkas_embed.trim()) {
          Swal.fire({
            icon: 'warning',
            title: 'Tautan Materi Web Diperlukan',
            text: 'Silakan masukkan tautan web / artikel materi.',
            confirmButtonColor: '#1D4ED8'
          });
          return;
        }
        let urlWeb = materialForm.tautan_atau_berkas_embed.trim();
        if (!/^https?:\/\//i.test(urlWeb)) {
          urlWeb = `https://${urlWeb}`;
        }
        formData.append('tautan_atau_berkas_embed', urlWeb);
      } else {
        if (!materialForm.tautan_atau_berkas_embed.trim()) {
          Swal.fire({
            icon: 'warning',
            title: 'Tautan Materi Diperlukan',
            text: 'Silakan lengkapi tautan materi.',
            confirmButtonColor: '#1D4ED8'
          });
          return;
        }
        formData.append('tautan_atau_berkas_embed', materialForm.tautan_atau_berkas_embed);
      }

      Swal.fire({
        title: 'Mengunggah Materi...',
        text: 'Sedang mengunggah berkas materi ke server, mohon tunggu...',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      await api.post(`/admin-komunitas/modul/${targetModuleId}/materi`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      await Swal.fire({
        icon: 'success',
        title: 'Materi Berhasil Diunggah!',
        text: 'Materi pembelajaran baru berhasil ditambahkan ke modul.',
        confirmButtonColor: '#1D4ED8',
        timer: 2000,
        showConfirmButton: true
      });
      setShowAddMaterialModal(false);
      fetchCourseData();
    } catch (error) {
      console.error('Error creating material:', error);
      const errorMsg = getFriendlyErrorMessage(
        error,
        'Maaf, terjadi kendala saat mengunggah materi pembelajaran. Silakan periksa kembali isian Anda atau coba beberapa saat lagi.'
      );
      Swal.fire({
        icon: 'error',
        title: 'Gagal Mengunggah Materi',
        text: errorMsg,
        confirmButtonColor: '#1D4ED8'
      });
    }
  };

  const handleDeleteMaterial = async (materiId, judulMateri) => {
    const result = await Swal.fire({
      title: 'Hapus Materi?',
      text: `Apakah Anda yakin ingin menghapus materi "${judulMateri}"?`,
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
      await api.delete(`/admin-komunitas/materi/${materiId}`);
      Swal.fire({
        icon: 'success',
        title: 'Materi Berhasil Dihapus',
        text: 'Materi telah dihapus dari modul.',
        timer: 1500,
        showConfirmButton: false
      });
      fetchCourseData();
    } catch (error) {
      console.error('Error deleting material:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menghapus Materi',
        text: getFriendlyErrorMessage(
          error,
          'Maaf, terjadi kendala saat menghapus materi pembelajaran. Silakan coba kembali beberapa saat lagi.'
        ),
        confirmButtonColor: '#1D4ED8'
      });
    }
  };

  const handleOpenEditMaterialModal = (materi, modulId) => {
    setTargetModuleId(modulId);
    setEditingMaterial(materi);
    const isScormZip = materi.tipe_materi === 'scorm' && materi.tautan_atau_berkas && materi.tautan_atau_berkas.includes('/storage/scorm/');
    const isVideoFile = materi.tipe_materi === 'video_embed' && materi.tautan_atau_berkas && (materi.tautan_atau_berkas.includes('/storage/materi_video/') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(materi.tautan_atau_berkas));
    const isH5pFile = materi.tipe_materi === 'h5p' && materi.tautan_atau_berkas && materi.tautan_atau_berkas.includes('/storage/h5p/');
    const durasiMenit = Math.max(1, parseInt(materi.durasi_menit, 10) || 15);
    setEditMaterialForm({
      judul_materi: materi.judul_materi || '',
      deskripsi: materi.deskripsi || '',
      tipe_materi: materi.tipe_materi || 'pdf',
      durasi_menit: durasiMenit,
      gunakan_tombol_selesai: materi.gunakan_tombol_selesai !== undefined ? Boolean(materi.gunakan_tombol_selesai) : true,
      waktu_muncul_tombol_menit: Math.max(1, parseInt(materi.waktu_muncul_tombol_menit || durasiMenit, 10) || durasiMenit),
      tautan_atau_berkas_embed: (materi.tipe_materi !== 'pdf' && !isScormZip && !isVideoFile && !isH5pFile) ? (materi.tautan_atau_berkas || '') : '',
      file_pdf: null,
      file_scorm: null,
      file_h5p: null,
      file_video: null,
      scorm_mode: isScormZip ? 'zip' : (materi.tipe_materi === 'scorm' ? 'link' : 'zip'),
      video_mode: isVideoFile ? 'file' : 'link',
      h5p_mode: isH5pFile ? 'file' : 'link',
      apakah_wajib: materi.apakah_wajib !== undefined ? Boolean(materi.apakah_wajib) : true
    });
    setShowEditMaterialModal(true);
  };

  const handleUpdateMaterial = async (e) => {
    e.preventDefault();
    if (!editMaterialForm.judul_materi.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Judul Diperlukan',
        text: 'Silakan isi judul materi terlebih dahulu.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    const rawEditDurasi = editMaterialForm.durasi_menit;
    const parsedEditDurasi =
      rawEditDurasi === '' || rawEditDurasi === null || rawEditDurasi === undefined
        ? 15
        : Number(rawEditDurasi);
    if (!Number.isInteger(parsedEditDurasi) || parsedEditDurasi < 1 || parsedEditDurasi > MAX_MATERI_DURASI_MENIT) {
      Swal.fire({
        icon: 'warning',
        title: 'Durasi Belajar Tidak Valid',
        text: 'Estimasi durasi belajar harus berupa angka bulat antara 1 sampai 10.080 menit (7 hari). Silakan periksa kembali isian Anda.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    if (course?.status === 'dipublikasikan') {
      const confirmResult = await Swal.fire({
        title: 'Pembaruan Materi Katalog',
        html: `
          <div class="text-left text-sm text-gray-600 space-y-2">
            <p>Perubahan pada materi pembelajaran ini akan mengubah status kursus menjadi <b>Menunggu Approval Admin BKPSDM</b>.</p>
            <div class="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs font-semibold">
              Di katalog peserta, kursus akan terkunci sementara hingga diverifikasi dan disetujui kembali oleh Admin BKPSDM.
            </div>
            <p class="text-xs text-gray-500">Apakah Anda yakin ingin menyimpan perubahan materi ini?</p>
          </div>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#1D4ED8',
        cancelButtonColor: '#6B7280',
        confirmButtonText: 'Ya, Simpan & Ajukan Approval',
        cancelButtonText: 'Batal'
      });

      if (!confirmResult.isConfirmed) return;
    }

    try {
      const normalizedDurasi = parsedEditDurasi;
      const formData = new FormData();
      formData.append('judul_materi', editMaterialForm.judul_materi);
      formData.append('deskripsi', editMaterialForm.deskripsi || '');
      formData.append('tipe_materi', editMaterialForm.tipe_materi);
      formData.append('durasi_menit', normalizedDurasi);
      formData.append('gunakan_tombol_selesai', editMaterialForm.gunakan_tombol_selesai !== false ? '1' : '0');
      formData.append('waktu_muncul_tombol_menit', normalizedDurasi);
      formData.append('apakah_wajib', editMaterialForm.apakah_wajib ? '1' : '0');

      if (editMaterialForm.tipe_materi === 'pdf') {
        if (editMaterialForm.file_pdf) {
          formData.append('file_pdf', editMaterialForm.file_pdf);
        }
      } else if (editMaterialForm.tipe_materi === 'scorm') {
        if (editMaterialForm.scorm_mode === 'zip') {
          if (editMaterialForm.file_scorm) {
            formData.append('file_scorm', editMaterialForm.file_scorm);
          }
        } else {
          if (!editMaterialForm.tautan_atau_berkas_embed.trim()) {
            Swal.fire({
              icon: 'warning',
              title: 'Tautan SCORM Diperlukan',
              text: 'Silakan masukkan tautan player SCORM eksternal.',
              confirmButtonColor: '#1D4ED8'
            });
            return;
          }
          formData.append('tautan_atau_berkas_embed', editMaterialForm.tautan_atau_berkas_embed);
        }
      } else if (editMaterialForm.tipe_materi === 'h5p') {
        if ((editMaterialForm.h5p_mode || 'file') === 'file') {
          if (editMaterialForm.file_h5p) {
            formData.append('file_h5p', editMaterialForm.file_h5p);
          }
        } else {
          if (!editMaterialForm.tautan_atau_berkas_embed.trim()) {
            Swal.fire({
              icon: 'warning',
              title: 'Tautan H5P Diperlukan',
              text: 'Silakan masukkan tautan atau embed H5P.',
              confirmButtonColor: '#1D4ED8'
            });
            return;
          }
          formData.append('tautan_atau_berkas_embed', editMaterialForm.tautan_atau_berkas_embed);
        }
      } else if (editMaterialForm.tipe_materi === 'video_embed') {
        if ((editMaterialForm.video_mode || 'file') === 'file') {
          if (editMaterialForm.file_video) {
            formData.append('file_video', editMaterialForm.file_video);
          }
        } else {
          if (!editMaterialForm.tautan_atau_berkas_embed.trim()) {
            Swal.fire({
              icon: 'warning',
              title: 'Tautan Video Diperlukan',
              text: 'Silakan masukkan tautan video YouTube.',
              confirmButtonColor: '#1D4ED8'
            });
            return;
          }
          formData.append('tautan_atau_berkas_embed', editMaterialForm.tautan_atau_berkas_embed);
        }
      } else if (editMaterialForm.tipe_materi === 'tautan_web') {
        if (!editMaterialForm.tautan_atau_berkas_embed.trim()) {
          Swal.fire({
            icon: 'warning',
            title: 'Tautan Materi Web Diperlukan',
            text: 'Silakan masukkan tautan web / artikel materi.',
            confirmButtonColor: '#1D4ED8'
          });
          return;
        }
        let urlWeb = editMaterialForm.tautan_atau_berkas_embed.trim();
        if (!/^https?:\/\//i.test(urlWeb)) {
          urlWeb = `https://${urlWeb}`;
        }
        formData.append('tautan_atau_berkas_embed', urlWeb);
      } else {
        if (!editMaterialForm.tautan_atau_berkas_embed.trim()) {
          Swal.fire({
            icon: 'warning',
            title: 'Tautan Materi Diperlukan',
            text: 'Silakan lengkapi tautan materi.',
            confirmButtonColor: '#1D4ED8'
          });
          return;
        }
        formData.append('tautan_atau_berkas_embed', editMaterialForm.tautan_atau_berkas_embed);
      }

      Swal.fire({
        title: 'Menyimpan Materi...',
        text: 'Sedang memproses dan mengunggah berkas materi ke server, mohon tunggu...',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      await api.post(`/admin-komunitas/materi/${editingMaterial.materi_id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      await Swal.fire({
        icon: 'success',
        title: 'Materi Berhasil Diperbarui!',
        html: `
          <div class="text-sm text-gray-600 space-y-2">
            <p>Materi berhasil disimpan.</p>
            ${course?.status === 'dipublikasikan' ? '<p class="text-xs text-amber-700 font-medium">Status kursus kini <b>Menunggu Persetujuan Admin BKPSDM</b> dan terkunci sementara di katalog peserta hingga disetujui kembali.</p>' : ''}
          </div>
        `,
        confirmButtonColor: '#1D4ED8',
        timer: 2500,
        showConfirmButton: true
      });

      setShowEditMaterialModal(false);
      setEditingMaterial(null);
      fetchCourseData();
    } catch (error) {
      console.error('Error updating material:', error);
      const errorMsg = getFriendlyErrorMessage(
        error,
        'Maaf, terjadi kendala saat memperbarui materi pembelajaran. Silakan periksa kembali isian Anda atau coba beberapa saat lagi.'
      );
      Swal.fire({
        icon: 'error',
        title: 'Gagal Memperbarui Materi',
        text: errorMsg,
        confirmButtonColor: '#1D4ED8'
      });
    }
  };

  // Helper Kuis
  const getModulQuiz = (m, type = 'evaluasi_modul') => {
    if (!m) return null;
    if (type === 'kuis_berbobot') {
      if (m.kuis_berbobot) return m.kuis_berbobot;
      if (Array.isArray(m.semua_kuis)) {
        return m.semua_kuis.find(k => k.tipe_kuis === 'kuis_berbobot') || null;
      }
      if (Array.isArray(m.kuis)) {
        return m.kuis.find(k => k.tipe_kuis === 'kuis_berbobot') || null;
      }
      return null;
    }
    // Evaluasi Modul (default)
    if (Array.isArray(m.kuis)) {
      return m.kuis.find(k => k.tipe_kuis === 'evaluasi_modul' || !k.tipe_kuis) || (m.kuis.length > 0 && m.kuis[0].tipe_kuis !== 'kuis_berbobot' ? m.kuis[0] : null);
    }
    if (Array.isArray(m.semua_kuis)) {
      const q = m.semua_kuis.find(k => k.tipe_kuis === 'evaluasi_modul' || !k.tipe_kuis);
      if (q) return q;
    }
    return (m.kuis && m.kuis.tipe_kuis !== 'kuis_berbobot') ? m.kuis : null;
  };

  // Kuis Handlers
  const syncTtsLayoutToQuizForm = (layout, wordSource) => {
    if (!layout || layout.placedWords.length === 0) return;

    const sourceMap = {};
    (wordSource || []).forEach(w => {
      sourceMap[w.word] = Number(w.bobot_nilai) || 1;
    });

    const ttsSoalItems = layout.placedWords.map(w => ({
      tipe_soal: 'tts',
      teks_soal: w.clue,
      kunci_jawaban: w.word,
      arah: w.direction,
      nomor_urut: w.number,
      baris_mulai: w.row,
      kolom_mulai: w.col,
      pilihan_jawaban_json: null,
      bobot_nilai: sourceMap[w.word] || Number(w.bobot_nilai) || 1
    }));

    setQuizForm(prev => {
      const nonTts = prev.soal.filter(s => s.tipe_soal !== 'tts');
      return {
        ...prev,
        soal: [...nonTts, ...ttsSoalItems],
        grid_config_json: {
          rows: layout.rows,
          cols: layout.cols
        }
      };
    });
  };

  const handleOpenQuizModal = (modul, type = 'evaluasi_modul', materi = null) => {
    const freshModul = modules.find(m => m.modul_id === modul?.modul_id) || modul;
    setTargetQuizModule(freshModul);
    setTargetQuizType(type);
    setTargetQuizMateri(materi);

    if (type === 'kuis_berbobot') {
      setQuizActiveTab('pilihan_berbobot');
    } else {
      setQuizActiveTab('pilihan_ganda');
    }

    let existingQuiz = null;
    if (type === 'pre_test') {
      existingQuiz = materi?.pre_test || null;
    } else if (type === 'kuis_berbobot') {
      existingQuiz = getModulQuiz(freshModul, 'kuis_berbobot');
    } else {
      existingQuiz = getModulQuiz(freshModul, 'evaluasi_modul');
    }

    if (existingQuiz && existingQuiz.kuis_id) {
      const allSoal = (existingQuiz.soal_kuis || []).map(s => {
        let opts = s.pilihan_jawaban_json;
        if (typeof opts === 'string') {
          try { opts = JSON.parse(opts); } catch (e) { opts = {}; }
        }
        return {
          soal_kuis_id: s.soal_kuis_id,
          tipe_soal: s.tipe_soal || 'pilihan_ganda',
          teks_soal: s.teks_soal || '',
          kunci_jawaban: s.kunci_jawaban || 'A',
          pilihan_jawaban_json: opts || {},
          arah: s.arah || null,
          nomor_urut: s.nomor_urut || null,
          baris_mulai: s.baris_mulai || null,
          kolom_mulai: s.kolom_mulai || null,
          bobot_nilai: Number(s.bobot_nilai) || 1
        };
      });

      const ttsSoal = allSoal.filter(s => s.tipe_soal === 'tts');
      const initialTts = ttsSoal.map((s, idx) => ({
        id: s.soal_kuis_id ? `tts-${s.soal_kuis_id}` : `tts-init-${idx}`,
        word: s.kunci_jawaban || '',
        clue: s.teks_soal || '',
        bobot_nilai: Number(s.bobot_nilai) || 1
      }));

      setTtsInputWords(initialTts);

      let defaultTitle = `Kuis ${modul.judul_modul}`;
      if (type === 'pre_test') defaultTitle = `Pre-Test: ${materi?.judul_materi}`;
      if (type === 'kuis_berbobot') defaultTitle = `Kuis Berbobot: ${modul.judul_modul}`;

      setQuizForm({
        judul_kuis: existingQuiz.judul_kuis || defaultTitle,
        durasi_menit: existingQuiz.durasi_menit || 15,
        nilai_kelulusan: (type === 'pre_test' || type === 'kuis_berbobot') ? (existingQuiz.nilai_kelulusan ?? 0) : (existingQuiz.nilai_kelulusan ?? 70),
        maks_percobaan: existingQuiz.maks_percobaan ?? (type === 'pre_test' ? 1 : 3),
        soal: allSoal,
        grid_config_json: existingQuiz.grid_config_json || null
      });

      if (initialTts.length > 0) {
        const layout = generateCrosswordLayout(initialTts, 12);
        setTtsLayout(layout);
      } else {
        setTtsLayout(null);
      }
    } else {
      let defaultTitle = `Kuis ${modul.judul_modul}`;
      if (type === 'pre_test') defaultTitle = `Pre-Test: ${materi?.judul_materi}`;
      if (type === 'kuis_berbobot') defaultTitle = `Kuis Berbobot: ${modul.judul_modul}`;

      setQuizForm({
        judul_kuis: defaultTitle,
        durasi_menit: 15,
        nilai_kelulusan: (type === 'pre_test' || type === 'kuis_berbobot') ? 0 : 70,
        maks_percobaan: type === 'pre_test' ? 1 : 3,
        soal: [],
        grid_config_json: null
      });
      setTtsInputWords([]);
      setTtsLayout(null);
    }

    setNewQuizItem({
      teks_soal: '',
      kunci_jawaban: 'A',
      opsiA: '',
      opsiB: '',
      opsiC: '',
      opsiD: '',
      bobot_nilai: 1
    });
    setNewTtsItem({ word: '', clue: '', bobot_nilai: 1 });
    setNewDragDropItem({ teks_soal: '', distractors: '', bobot_nilai: 1 });
    setNewWeightedItem({
      teks_soal: '',
      opsiA: '',
      bobotA: 5,
      opsiB: '',
      bobotB: 4,
      opsiC: '',
      bobotC: 3,
      opsiD: '',
      bobotD: 2,
      opsiE: '',
      bobotE: 1,
      bobot_nilai: 5
    });
    setShowQuizModal(true);
  };

  const handleAddQuestionToQuiz = (e) => {
    e.preventDefault();
    if (!newQuizItem.teks_soal.trim() || !newQuizItem.opsiA.trim() || !newQuizItem.opsiB.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Butir Soal Belum Lengkap',
        text: 'Teks pertanyaan serta minimal opsi A dan B wajib diisi.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    const item = {
      tipe_soal: 'pilihan_ganda',
      teks_soal: newQuizItem.teks_soal,
      kunci_jawaban: newQuizItem.kunci_jawaban,
      pilihan_jawaban_json: {
        A: newQuizItem.opsiA,
        B: newQuizItem.opsiB,
        C: newQuizItem.opsiC || '-',
        D: newQuizItem.opsiD || '-'
      },
      bobot_nilai: Number(newQuizItem.bobot_nilai) || 1
    };

    setQuizForm(prev => ({
      ...prev,
      soal: [...prev.soal, item]
    }));

    setNewQuizItem({
      teks_soal: '',
      kunci_jawaban: 'A',
      opsiA: '',
      opsiB: '',
      opsiC: '',
      opsiD: '',
      bobot_nilai: 1
    });
  };

  const handleRemoveQuestionFromQuiz = (index) => {
    const pgQuestions = quizForm.soal.filter(s => s.tipe_soal === 'pilihan_ganda' || !s.tipe_soal);
    const targetItem = pgQuestions[index];
    if (!targetItem) return;

    setQuizForm(prev => ({
      ...prev,
      soal: prev.soal.filter(s => s !== targetItem)
    }));
  };

  const handleAddWeightedToQuiz = (e) => {
    e.preventDefault();
    if (!newWeightedItem.teks_soal.trim() || !newWeightedItem.opsiA.trim() || !newWeightedItem.opsiB.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Butir Soal Belum Lengkap',
        text: 'Teks pertanyaan serta minimal opsi A dan B beserta bobot nilainya wajib diisi.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    const options = {
      A: { teks: newWeightedItem.opsiA.trim(), bobot: Number(newWeightedItem.bobotA) || 0 },
      B: { teks: newWeightedItem.opsiB.trim(), bobot: Number(newWeightedItem.bobotB) || 0 }
    };

    if (newWeightedItem.opsiC.trim()) {
      options.C = { teks: newWeightedItem.opsiC.trim(), bobot: Number(newWeightedItem.bobotC) || 0 };
    }
    if (newWeightedItem.opsiD.trim()) {
      options.D = { teks: newWeightedItem.opsiD.trim(), bobot: Number(newWeightedItem.bobotD) || 0 };
    }
    if (newWeightedItem.opsiE.trim()) {
      options.E = { teks: newWeightedItem.opsiE.trim(), bobot: Number(newWeightedItem.bobotE) || 0 };
    }

    let maxBobot = 0;
    let bestKey = 'A';
    Object.entries(options).forEach(([k, v]) => {
      if (v.bobot > maxBobot) {
        maxBobot = v.bobot;
        bestKey = k;
      }
    });

    const item = {
      tipe_soal: 'pilihan_berbobot',
      teks_soal: newWeightedItem.teks_soal.trim(),
      kunci_jawaban: bestKey,
      pilihan_jawaban_json: options,
      bobot_nilai: Number(newWeightedItem.bobot_nilai) || (maxBobot > 0 ? maxBobot : 1)
    };

    setQuizForm(prev => ({
      ...prev,
      soal: [...prev.soal, item]
    }));

    setNewWeightedItem({
      teks_soal: '',
      opsiA: '',
      bobotA: 5,
      opsiB: '',
      bobotB: 4,
      opsiC: '',
      bobotC: 3,
      opsiD: '',
      bobotD: 2,
      opsiE: '',
      bobotE: 1,
      bobot_nilai: 5
    });
  };

  const handleRemoveWeightedFromQuiz = (index) => {
    const weightedQuestions = quizForm.soal.filter(s => s.tipe_soal === 'pilihan_berbobot');
    const targetItem = weightedQuestions[index];
    if (!targetItem) return;

    setQuizForm(prev => ({
      ...prev,
      soal: prev.soal.filter(s => s !== targetItem)
    }));
  };

  const handleAddDragDropToQuiz = (e) => {
    e.preventDefault();
    const rawText = newDragDropItem.teks_soal.trim();
    if (!rawText) {
      Swal.fire({
        icon: 'warning',
        title: 'Kalimat Soal Belum Diisi',
        text: 'Tuliskan kalimat soal dan apit kata kunci dengan tanda kurung siku [ ... ]',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    const regex = /\[([^\]]+)\]/g;
    const matches = [];
    let m;
    while ((m = regex.exec(rawText)) !== null) {
      const val = m[1].trim();
      if (val) matches.push(val);
    }

    if (matches.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Belum Ada Titik Kosong',
        text: 'Apit minimal 1 kata kunci dengan tanda kurung siku, contoh: Peserta wajib menyelesaikan [modul] sebelum mengikuti [ujian].',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    const blanks = matches.map((kunci, idx) => ({
      id: idx + 1,
      kunci: kunci
    }));

    const distractorList = newDragDropItem.distractors
      ? newDragDropItem.distractors.split(',').map(d => d.trim()).filter(Boolean)
      : [];

    const allOptions = Array.from(new Set([...matches, ...distractorList]));

    const item = {
      tipe_soal: 'drag_drop',
      teks_soal: rawText,
      kunci_jawaban: matches.join(', '),
      pilihan_jawaban_json: {
        blanks: blanks,
        distractors: distractorList,
        all_options: allOptions
      },
      bobot_nilai: Number(newDragDropItem.bobot_nilai) || 1
    };

    setQuizForm(prev => ({
      ...prev,
      soal: [...prev.soal, item]
    }));

    setNewDragDropItem({
      teks_soal: '',
      distractors: '',
      bobot_nilai: 1
    });
  };

  const handleRemoveDragDropFromQuiz = (index) => {
    const ddQuestions = quizForm.soal.filter(s => s.tipe_soal === 'drag_drop');
    const targetItem = ddQuestions[index];
    if (!targetItem) return;

    setQuizForm(prev => ({
      ...prev,
      soal: prev.soal.filter(s => s !== targetItem)
    }));
  };

  const handleAddTtsWord = (e) => {
    e.preventDefault();
    const cleanWord = (newTtsItem.word || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (cleanWord.length < 2) {
      Swal.fire({
        icon: 'warning',
        title: 'Kata Terlalu Pendek',
        text: 'Kata TTS harus terdiri dari minimal 2 huruf abjad (A-Z).',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }
    if (!newTtsItem.clue.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Petunjuk Wajib Diisi',
        text: 'Tuliskan petunjuk untuk kata ini.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    // Cek duplikasi kata
    if (ttsInputWords.some(w => w.word === cleanWord)) {
      Swal.fire({
        icon: 'warning',
        title: 'Kata Sudah Ada',
        text: `Kata "${cleanWord}" sudah ada dalam daftar TTS ini.`,
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    const updatedWords = [
      ...ttsInputWords,
      {
        id: `tts-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        word: cleanWord,
        clue: newTtsItem.clue.trim(),
        bobot_nilai: Number(newTtsItem.bobot_nilai) || 1
      }
    ];

    setTtsInputWords(updatedWords);
    setNewTtsItem({ word: '', clue: '', bobot_nilai: 1 });

    // Auto-generate layout TTS
    const layout = generateCrosswordLayout(updatedWords, 12);
    setTtsLayout(layout);
    syncTtsLayoutToQuizForm(layout, updatedWords);
  };

  const handleRemoveTtsWord = (id) => {
    const updatedWords = ttsInputWords.filter(w => w.id !== id);
    setTtsInputWords(updatedWords);

    if (updatedWords.length > 0) {
      const layout = generateCrosswordLayout(updatedWords, 12);
      setTtsLayout(layout);
      syncTtsLayoutToQuizForm(layout, updatedWords);
    } else {
      setTtsLayout(null);
      setQuizForm(prev => ({
        ...prev,
        soal: prev.soal.filter(s => s.tipe_soal !== 'tts'),
        grid_config_json: null
      }));
    }
  };

  const handleRegenerateTtsLayout = () => {
    if (ttsInputWords.length === 0) return;
    const shuffled = [...ttsInputWords].sort(() => Math.random() - 0.5);
    const layout = generateCrosswordLayout(shuffled, 12);
    setTtsLayout(layout);
    syncTtsLayoutToQuizForm(layout, ttsInputWords);
  };

  const handleSaveQuiz = async () => {
    if (!targetQuizModule) return;
    if (quizForm.soal.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Kuis Masih Kosong',
        text: 'Kuis harus memiliki minimal 1 butir pertanyaan sebelum disimpan.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    try {
      const isPreTest = targetQuizType === 'pre_test';
      const isWeighted = targetQuizType === 'kuis_berbobot';
      const rawMaksQuiz = quizForm.maks_percobaan;
      const parsedMaksQuiz =
        rawMaksQuiz === '' || rawMaksQuiz === null || rawMaksQuiz === undefined
          ? (isPreTest ? 1 : 3)
          : Math.max(0, parseInt(rawMaksQuiz, 10) || 0);
      const payload = {
        judul_kuis: quizForm.judul_kuis,
        durasi_menit: Number(quizForm.durasi_menit) || 15,
        tipe_kuis: targetQuizType,
        materi_id: isPreTest ? targetQuizMateri?.materi_id : null,
        nilai_kelulusan: (isPreTest || isWeighted) ? Number(quizForm.nilai_kelulusan || 0) : Number(quizForm.nilai_kelulusan),
        maks_percobaan: parsedMaksQuiz,
        grid_config_json: quizForm.grid_config_json,
        soal: quizForm.soal
      };

      let existingQuiz = null;
      if (isPreTest) {
        existingQuiz = targetQuizMateri?.pre_test;
      } else if (isWeighted) {
        existingQuiz = getModulQuiz(targetQuizModule, 'kuis_berbobot');
      } else {
        existingQuiz = getModulQuiz(targetQuizModule, 'evaluasi_modul');
      }

      if (existingQuiz && existingQuiz.kuis_id) {
        await api.put(`/admin-komunitas/kuis/${existingQuiz.kuis_id}`, payload);
      } else {
        await api.post(`/admin-komunitas/modul/${targetQuizModule.modul_id}/kuis`, payload);
      }

      const countPG = quizForm.soal.filter(s => s.tipe_soal === 'pilihan_ganda' || !s.tipe_soal).length;
      const countTTS = quizForm.soal.filter(s => s.tipe_soal === 'tts').length;
      const countDD = quizForm.soal.filter(s => s.tipe_soal === 'drag_drop').length;
      const countWeighted = quizForm.soal.filter(s => s.tipe_soal === 'pilihan_berbobot').length;

      const typeTitle = isPreTest ? 'Pre-Test' : (isWeighted ? 'Kuis Nilai Berbobot' : 'Kuis Evaluasi Modul');

      await Swal.fire({
        icon: 'success',
        title: `${typeTitle} Berhasil Disimpan!`,
        text: `${typeTitle} berhasil disimpan (${countPG} PG, ${countTTS} TTS, ${countDD} Drag & Drop, ${countWeighted} Berbobot). Durasi: ${payload.durasi_menit} menit.`,
        confirmButtonColor: '#1D4ED8',
        timer: 2500,
        showConfirmButton: true
      });
      setShowQuizModal(false);
      fetchCourseData();
    } catch (error) {
      console.error('Error saving quiz:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan Kuis',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menyimpan kuis.',
        confirmButtonColor: '#1D4ED8'
      });
    }
  };

  const handleDeleteQuiz = async (quizId, label = 'Kuis') => {
    const result = await Swal.fire({
      title: `Hapus ${label}?`,
      text: `Apakah Anda yakin ingin menghapus ${label} ini beserta seluruh butir soalnya?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal'
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/admin-komunitas/kuis/${quizId}`);
        Swal.fire({
          icon: 'success',
          title: 'Berhasil Dihapus',
          text: `${label} berhasil dihapus.`,
          confirmButtonColor: '#1D4ED8',
          timer: 2000
        });
        if (showQuizModal) setShowQuizModal(false);
        fetchCourseData();
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Gagal Menghapus',
          text: err.response?.data?.message || `Gagal menghapus ${label}.`,
          confirmButtonColor: '#1D4ED8'
        });
      }
    }
  };

  // Post Test Config Handlers
  const handleSavePostTestConfig = async () => {
    if (!course) return;
    try {
      const passingGrade = course.nilai_kelulusan === '' ? 70 : (course.nilai_kelulusan ?? 70);
      const rawMaks = postTest?.maks_percobaan;
      const parsedMaks =
        rawMaks === '' || rawMaks === null || rawMaks === undefined
          ? 3
          : Math.max(0, parseInt(rawMaks, 10) || 0);
      const payload = {
        nilai_kelulusan: passingGrade,
        maks_percobaan: parsedMaks,
        durasi_menit: postTest?.durasi_menit || 45
      };

      if (postTest?.post_test_id) {
        await api.put(`/admin-komunitas/post-test/${postTest.post_test_id}`, payload);
      } else {
        await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}/post-test`, payload);
      }
      await Swal.fire({
        icon: 'success',
        title: 'Konfigurasi Tersimpan!',
        text: 'Pengaturan Post Test berhasil diperbarui.',
        confirmButtonColor: '#1D4ED8',
        timer: 2000,
        showConfirmButton: true
      });
      fetchCourseData();
    } catch (error) {
      console.error('Error saving post test config:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan Post Test',
        text: error.response?.data?.message || 'Gagal menyimpan konfigurasi post test.',
        confirmButtonColor: '#1D4ED8'
      });
    }
  };

  // Surat Pernyataan Handlers
  const handleUploadSuratPernyataan = async () => {
    if (!suratFile) {
      Swal.fire({
        icon: 'warning',
        title: 'Berkas Belum Dipilih',
        text: 'Silakan pilih berkas PDF surat pernyataan terlebih dahulu.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }
    try {
      setIsUploadingSurat(true);
      const formData = new FormData();
      formData.append('surat_pernyataan', suratFile);

      await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}?_method=PUT`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      await Swal.fire({
        icon: 'success',
        title: 'Surat Berhasil Diunggah!',
        text: 'Surat pernyataan keabsahan berhasil disimpan.',
        confirmButtonColor: '#1D4ED8',
        timer: 2000,
        showConfirmButton: true
      });
      setSuratFile(null);
      fetchCourseData();
    } catch (error) {
      console.error('Error uploading surat pernyataan:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Mengunggah Surat',
        text: error.response?.data?.message || 'Gagal mengunggah surat pernyataan.',
        confirmButtonColor: '#1D4ED8'
      });
    } finally {
      setIsUploadingSurat(false);
    }
  };

  const handleRemoveSuratPernyataan = async () => {
    const confirm = await Swal.fire({
      title: 'Hapus Surat Keabsahan?',
      text: 'Berkas surat pernyataan keabsahan akan dihapus dari kursus ini. Kursus tetap dapat diajukan untuk approval publikasi.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal'
    });
    if (!confirm.isConfirmed) return;

    try {
      await api.delete(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}/surat-pernyataan`);
      setCourse(prev => ({ ...prev, surat_pernyataan_url: null }));
      Swal.fire({
        icon: 'success',
        title: 'Surat Dihapus',
        text: 'Berkas surat keabsahan berhasil dihapus. Anda tetap dapat mengajukan approval ke BKPSDM.',
        confirmButtonColor: '#1D4ED8'
      });
      fetchCourseData();
    } catch (error) {
      // Fallback update
      try {
        await api.put(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}`, {
          judul_pembelajaran: course.judul_pembelajaran,
          deskripsi: course.deskripsi,
          kategori: course.kategori,
          surat_pernyataan_url: null
        });
        setCourse(prev => ({ ...prev, surat_pernyataan_url: null }));
        fetchCourseData();
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Gagal Menghapus',
          text: 'Gagal menghapus berkas surat pernyataan.',
          confirmButtonColor: '#1D4ED8'
        });
      }
    }
  };

  // Ajukan Approval
  const handleAjukanApproval = async () => {
    if (!course) return;

    if (modules.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Pelatihan Belum Lengkap',
        text: 'Pelatihan belum memiliki modul. Harap tambahkan minimal 1 modul beserta materi dan kuisnya sebelum mengajukan approval.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    const totalMateri = modules.reduce((acc, m) => acc + (m.materi?.length || 0), 0);
    if (totalMateri === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Materi Belum Tersedia',
        text: 'Modul pelatihan belum memiliki materi pembelajaran. Harap unggah materi terlebih dahulu sebelum mengajukan approval.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    const confirmSubmit = await Swal.fire({
      title: 'Ajukan Approval Publikasi?',
      html: `
        <div class="text-left text-sm text-gray-600 space-y-3 pt-2">
          <p>Kursus <b>"${course.judul_pembelajaran}"</b> akan diajukan ke tim <b>BKPSDM</b> untuk proses peninjauan dan persetujuan publikasi.</p>
          <div class="bg-teal-50 border border-teal-200 rounded-lg p-3 text-xs text-teal-800 space-y-1">
            <div class="font-semibold">Kelengkapan Kursus Saat Ini:</div>
            <div>Jumlah Modul: <b>${modules.length}</b> modul</div>
            <div>Total Materi: <b>${totalMateri}</b> materi</div>
            <div>Bank Soal Post Test: <b>${postTest?.soal_post_test?.length || 0}</b> butir soal</div>
            <div>Surat Keabsahan: <b>${(course.surat_pernyataan_url || suratFile) ? 'Sudah Dilampirkan' : 'Tidak Dilampirkan (Opsional - Tetap Dapat Diajukan)'}</b></div>
          </div>
          <p class="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded border border-emerald-200">
            Catatan: Surat Keabsahan bersifat <b>opsional</b>. Kursus ini dapat langsung diajukan dan diverifikasi oleh Admin BKPSDM.
          </p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1D4ED8',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Ya, Ajukan Sekarang',
      cancelButtonText: 'Batal',
      reverseButtons: true
    });

    if (!confirmSubmit.isConfirmed) return;

    try {
      const passingGrade = course.nilai_kelulusan === '' ? 70 : (course.nilai_kelulusan ?? 70);
      const rawMaks = postTest?.maks_percobaan;
      const parsedMaks =
        rawMaks === '' || rawMaks === null || rawMaks === undefined
          ? 3
          : Math.max(0, parseInt(rawMaks, 10) || 0);

      // Pastikan konfigurasi Post Test (batas percobaan, nilai kelulusan, durasi) ikut tersimpan
      const postTestPayload = {
        nilai_kelulusan: passingGrade,
        maks_percobaan: parsedMaks,
        durasi_menit: postTest?.durasi_menit || 45
      };

      if (postTest?.post_test_id) {
        await api.put(`/admin-komunitas/post-test/${postTest.post_test_id}`, postTestPayload);
      } else {
        await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}/post-test`, postTestPayload);
      }

      // Pastikan konfigurasi Kuesioner Feedback Peserta ikut tersimpan
      const validKuesioner = (kuesionerQuestions || []).filter(
        (q) => q.pertanyaan && q.pertanyaan.trim() !== '' && Array.isArray(q.opsi_jawaban) && q.opsi_jawaban.length >= 2
      );
      if (Array.isArray(kuesionerQuestions)) {
        await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}/kuesioner`, {
          soal: validKuesioner
        });
      }

      // Pastikan informasi dasar dan thumbnail terbaru tersimpan sebelum diajukan
      if (courseThumbnailFile) {
        const formData = new FormData();
        formData.append('judul_pembelajaran', course.judul_pembelajaran);
        formData.append('deskripsi', course.deskripsi || '-');
        if (course.kategori_id) {
          formData.append('kategori_id', course.kategori_id);
        }
        formData.append('kategori', course.kategori || 'Pengembangan Kompetensi');
        formData.append('capaian_pembelajaran', course.capaian_pembelajaran || '-');
        formData.append('nilai_kelulusan', passingGrade);
        formData.append('butuh_persetujuan', course.butuh_persetujuan ? 1 : 0);
        formData.append('memerlukan_tte', (course.memerlukan_tte ?? course.requires_tte) ? 1 : 0);
        formData.append('wajib_kode_akses', course.wajib_kode_akses ? 1 : 0);
        formData.append('kode_akses', course.kode_akses ? String(course.kode_akses).trim() : '');
        formData.append('komunitas_id', course.komunitas_id);
        formData.append('thumbnail', courseThumbnailFile);
        await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setCourseThumbnailFile(null);
      } else {
        await api.put(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}`, {
          judul_pembelajaran: course.judul_pembelajaran,
          deskripsi: course.deskripsi,
          kategori_id: course.kategori_id || null,
          kategori: course.kategori || 'Pengembangan Kompetensi',
          capaian_pembelajaran: course.capaian_pembelajaran || '-',
          nilai_kelulusan: passingGrade,
          butuh_persetujuan: course.butuh_persetujuan ? 1 : 0,
          memerlukan_tte: (course.memerlukan_tte ?? course.requires_tte) ? 1 : 0,
          wajib_kode_akses: course.wajib_kode_akses ? 1 : 0,
          kode_akses: course.kode_akses ? String(course.kode_akses).trim() : '',
          komunitas_id: course.komunitas_id
        });
      }

      if (suratFile) {
        const formData = new FormData();
        formData.append('ringkasan_materi', course.deskripsi || 'Ringkasan materi kursus');
        formData.append('surat_pernyataan', suratFile);
        await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}/ajukan-approval`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setSuratFile(null);
      } else {
        const payload = {
          ringkasan_materi: course.deskripsi || 'Ringkasan materi kursus'
        };
        await api.post(`/admin-komunitas/pembelajaran/${course.pembelajaran_id}/ajukan-approval`, payload);
      }

      await Swal.fire({
        icon: 'success',
        title: 'Pengajuan Approval Berhasil!',
        html: 'Pengajuan approval kursus berhasil dikirimkan ke <b>Admin BKPSDM</b>.<br/><span class="text-sm text-gray-500">Status pelatihan kini sedang dalam peninjauan verifikator.</span>',
        confirmButtonColor: '#1D4ED8'
      });
      fetchCourseData();
    } catch (error) {
      console.error('Error submitting for approval:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Mengajukan Approval',
        text: error.response?.data?.message || 'Terjadi kesalahan saat mengajukan approval.',
        confirmButtonColor: '#1D4ED8'
      });
    }
  };

  if (loading) return <AdminKomunitasSkeleton variant="detail" />;
  if (!course) return null;

  const isReadOnly = course.dapat_dikelola === false;
  const totalJp = modules.reduce((acc, m) => acc + (parseFloat(m.jp_modul) || 0), 0);

  return (
    <AdminKomunitasShell
      activeMenu="katalog-kursus"
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="max-w-7xl mx-auto space-y-6 pb-4">
        {/* Top Header */}
        <div className="ui-glass-banner ios-glass p-6 sm:py-7 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('pelatihan-saya')}
              className="flex items-center gap-2 text-sm text-[#475569] hover:text-[#1D4ED8] mb-2.5 transition-colors font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Kembali ke Manajemen Pelatihan
            </button>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-[#1E293B] tracking-[-0.02em]">
                {course.judul_pembelajaran || 'Kursus Baru'}
              </h1>
              {course.status && (
                <span className={`px-3 py-1 text-xs font-semibold rounded-[8px] uppercase ${course.status === 'dipublikasikan'
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : course.status === 'menunggu_approval'
                      ? 'bg-[#FEF3C7] text-[#B45309]'
                      : course.status === 'ditolak'
                        ? 'bg-[#FEE2E2] text-[#B91C1C]'
                        : 'bg-[#F4F6FA] text-[#475569]'
                  }`}>
                  {({
                    dipublikasikan: 'Dipublikasikan',
                    menunggu_approval: 'Menunggu Persetujuan',
                    draft: 'Draf',
                    ditolak: 'Ditolak',
                  }[course.status] || course.status.replace('_', ' '))}
                </span>
              )}
              <span className="px-3 py-1 text-xs font-semibold rounded-[8px] bg-[#EFF6FF] text-[#1D4ED8]">
                Total: {totalJp % 1 === 0 ? totalJp : totalJp.toFixed(2)} JP
              </span>
            </div>
          </div>

          {!isReadOnly && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDeleteCourse}
                className="flex items-center gap-1.5 px-3.5 py-2 border border-red-200 bg-white/75 text-[#B91C1C] hover:bg-[#FEE2E2]/80 rounded-[10px] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" /> Hapus Pelatihan
              </button>
            </div>
          )}
        </div>

            {/* Section 1: Informasi Dasar */}
            <CourseBasicInfoCard
              course={course}
              setCourse={setCourse}
              categories={categories}
              totalJp={totalJp}
              courseThumbnailPreview={courseThumbnailPreview}
              courseThumbnailFile={courseThumbnailFile}
              handleCourseThumbnailChange={handleCourseThumbnailChange}
              handleRemoveCourseThumbnail={handleRemoveCourseThumbnail}
              handleUpdateBasicInfo={handleUpdateBasicInfo}
              savingBasicInfo={savingBasicInfo}
              isReadOnly={isReadOnly}
            />

            {/* Section 2: Modul & Materi */}
            <CourseSyllabusSection
              modules={modules}
              totalJp={totalJp}
              isReadOnly={isReadOnly}
              openModuleIds={openModuleIds}
              toggleModuleOpen={toggleModuleOpen}
              handleOpenAddModuleModal={handleOpenAddModuleModal}
              handleOpenEditModuleModal={handleOpenEditModuleModal}
              handleDeleteModule={handleDeleteModule}
              handleOpenAddMaterialModal={handleOpenAddMaterialModal}
              handleOpenEditMaterialModal={handleOpenEditMaterialModal}
              handleDeleteMaterial={handleDeleteMaterial}
              handleOpenQuizModal={handleOpenQuizModal}
            />

            {/* Section 3: Evaluasi & Post Test */}
            <CourseEvaluationSection
              modules={modules}
              course={course}
              setCourse={setCourse}
              postTest={postTest}
              setPostTest={setPostTest}
              getModulQuiz={getModulQuiz}
              handleOpenQuizModal={handleOpenQuizModal}
              handleSavePostTestConfig={handleSavePostTestConfig}
              isReadOnly={isReadOnly}
              onNavigate={onNavigate}
            />

            {/* Section 3B: Kuesioner Evaluasi Kursus (Feedback Peserta) */}
            <CourseFeedbackConfigCard
              courseId={course.pembelajaran_id}
              isReadOnly={isReadOnly}
              onQuestionsChange={setKuesionerQuestions}
            />

            {/* Section 4: Surat Pernyataan Keabsahan */}
            <SuratPernyataanCard
              course={course}
              suratFile={suratFile}
              setSuratFile={setSuratFile}
              isUploadingSurat={isUploadingSurat}
              handleUploadSuratPernyataan={handleUploadSuratPernyataan}
              handleRemoveSuratPernyataan={handleRemoveSuratPernyataan}
              isReadOnly={isReadOnly}
            />

            {/* Section 5: Ulasan & Rating Peserta */}
            <CourseReviewsCard
              reviewsData={reviewsData}
              loadingReviews={loadingReviews}
              reviewsError={reviewsError}
              handleRefreshReviews={handleRefreshReviews}
              selectedReviewStar={selectedReviewStar}
              setSelectedReviewStar={handleSelectReviewStar}
              reviewPage={reviewPage}
              onReviewPageChange={handleReviewPageChange}
              perPage={REVIEWS_PER_PAGE}
            />

            {/* Sticky Action Bar inside Shell */}
            <div className="ui-clean-card p-4 sm:px-6 sticky bottom-3 z-20 flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-3">
              {isReadOnly ? (
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs text-[#475569] font-medium flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-[#475569]" aria-hidden="true" /> Mode Hanya Baca: Kursus Komunitas Umum milik admin lain
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('katalog-kursus')}
                    className="px-5 py-2 bg-[#F4F6FA] hover:bg-slate-200/70 text-[#475569] rounded-[12px] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Kembali ke Katalog
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleDeleteCourse}
                    className="w-full sm:w-auto px-4 py-2.5 border border-red-200 text-[#B91C1C] hover:bg-[#FEE2E2]/60 rounded-[12px] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" /> Hapus Pelatihan
                  </button>
                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={handleUpdateBasicInfo}
                      disabled={savingBasicInfo}
                      className="w-full sm:w-auto px-5 py-2.5 border border-[#E2E8F0] bg-white text-[#475569] rounded-[12px] text-sm font-semibold hover:bg-[#F4F6FA] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {savingBasicInfo ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                    <button
                      type="button"
                      onClick={handleAjukanApproval}
                      className="w-full sm:w-auto px-6 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[12px] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Ajukan Approval Publikasi ke BKPSDM
                    </button>
                  </div>
                </>
              )}
            </div>
      </div>

      {/* MODAL: Tambah & Edit Modul */}
      <ModuleModal
        isOpen={showAddModuleModal}
        onClose={() => setShowAddModuleModal(false)}
        isEditing={isEditingModule}
        moduleForm={moduleForm}
        setModuleForm={setModuleForm}
        moduleThumbnailPreview={moduleThumbnailPreview}
        setModuleThumbnailPreview={setModuleThumbnailPreview}
        setModuleThumbnailFile={setModuleThumbnailFile}
        handleModuleThumbnailChange={handleModuleThumbnailChange}
        handleSaveModule={handleSaveModule}
      />

      {/* MODAL: Tambah Materi */}
      <MaterialModal
        isOpen={showAddMaterialModal}
        onClose={() => setShowAddMaterialModal(false)}
        isEdit={false}
        form={materialForm}
        setForm={setMaterialForm}
        onSubmit={handleCreateMaterial}
        courseStatus={course.status}
      />

      {/* MODAL: Edit Materi Pembelajaran */}
      <MaterialModal
        isOpen={showEditMaterialModal && !!editingMaterial}
        onClose={() => {
          setShowEditMaterialModal(false);
          setEditingMaterial(null);
        }}
        isEdit={true}
        form={editMaterialForm}
        setForm={setEditMaterialForm}
        onSubmit={handleUpdateMaterial}
        courseStatus={course.status}
        editingMaterial={editingMaterial}
      />

      {/* MODAL: Kelola Kuis Modul */}
      <QuizBuilderModal
        isOpen={showQuizModal && !!targetQuizModule}
        onClose={() => setShowQuizModal(false)}
        targetQuizModule={targetQuizModule}
        targetQuizType={targetQuizType}
        targetQuizMateri={targetQuizMateri}
        quizForm={quizForm}
        setQuizForm={setQuizForm}
        quizActiveTab={quizActiveTab}
        setQuizActiveTab={setQuizActiveTab}
        newQuizItem={newQuizItem}
        setNewQuizItem={setNewQuizItem}
        handleAddQuestionToQuiz={handleAddQuestionToQuiz}
        handleRemoveQuestionFromQuiz={handleRemoveQuestionFromQuiz}
        ttsInputWords={ttsInputWords}
        setTtsInputWords={setTtsInputWords}
        newTtsItem={newTtsItem}
        setNewTtsItem={setNewTtsItem}
        handleAddTtsWord={handleAddTtsWord}
        handleRemoveTtsWord={handleRemoveTtsWord}
        ttsLayout={ttsLayout}
        handleRegenerateTtsLayout={handleRegenerateTtsLayout}
        newDragDropItem={newDragDropItem}
        setNewDragDropItem={setNewDragDropItem}
        handleAddDragDropToQuiz={handleAddDragDropToQuiz}
        handleRemoveDragDropFromQuiz={handleRemoveDragDropFromQuiz}
        newWeightedItem={newWeightedItem}
        setNewWeightedItem={setNewWeightedItem}
        handleAddWeightedToQuiz={handleAddWeightedToQuiz}
        handleRemoveWeightedFromQuiz={handleRemoveWeightedFromQuiz}
        getModulQuiz={getModulQuiz}
        handleDeleteQuiz={handleDeleteQuiz}
        handleSaveQuiz={handleSaveQuiz}
      />
    </AdminKomunitasShell>
  );
};

export default DetailKursus;

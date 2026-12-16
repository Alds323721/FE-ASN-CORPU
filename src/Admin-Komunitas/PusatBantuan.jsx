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
  BarChart2, Book, HelpCircle, GraduationCap, HeadphonesIcon, Download, Eye,
  ArrowRight, Video, Mail, MessageSquare, Monitor, FileQuestion, PenTool, Bug, Send
} from 'lucide-react';

import AdminKomunitasShell from '../components/layout/AdminKomunitasShell';
import { GlassFaqListSkeleton } from './components/GlassSkeletons';

const PusatBantuan = ({ onNavigate, onLogout }) => {
  const [faqs, setFaqs] = useState([]);
  const [openFaqId, setOpenFaqId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingFaq, setLoadingFaq] = useState(true);
  const [faqError, setFaqError] = useState('');

  // Form keluhan
  const [subjek, setSubjek] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchFaqs = async () => {
    try {
      setLoadingFaq(true);
      setFaqError('');
      const res = await api.get('/admin-komunitas/faq');
      setFaqs(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (e) {
      console.error('Error fetching FAQ:', e);
      setFaqError('Gagal memuat daftar FAQ dari server.');
      setFaqs([]);
    } finally {
      setLoadingFaq(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const handleSubmitKeluhan = async (e) => {
    e.preventDefault();
    if (!subjek.trim() || !deskripsi.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Data Belum Lengkap',
        text: 'Subjek dan deskripsi keluhan wajib diisi.',
        confirmButtonColor: '#1D4ED8'
      });
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post('/admin-komunitas/tiket', {
        subjek,
        deskripsi
      });
      setSubjek('');
      setDeskripsi('');
      Swal.fire({
        icon: 'success',
        title: 'Tiket Berhasil Dikirim',
        text: 'Tiket bantuan berhasil dikirim ke tim teknis BKPSDM.',
        confirmButtonColor: '#1D4ED8',
        timer: 2500,
        timerProgressBar: true
      });
    } catch (error) {
      console.error('Error submitting tiket:', error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Mengirim Keluhan',
        text: error.response?.data?.message || 'Gagal mengirim keluhan.',
        confirmButtonColor: '#1D4ED8'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredFaqs = faqs.filter(f => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      f.pertanyaan?.toLowerCase().includes(q) ||
      f.jawaban?.toLowerCase().includes(q) ||
      f.kategori?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminKomunitasShell
      activeMenu="pusat-bantuan"
      onNavigate={onNavigate}
      onLogout={onLogout}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      searchPlaceholder="Cari pertanyaan atau kendala..."
    >
      {/* Header title */}
      <div className="ui-glass-banner ios-glass p-6 sm:py-7 sm:px-8 mb-6">
        <h1 className="text-2xl sm:text-[26px] font-bold text-[#1E293B] tracking-[-0.02em]">Pusat Bantuan Admin Komunitas</h1>
        <p className="text-sm text-[#475569] mt-2 max-w-2xl">Cari solusi, baca panduan operasional, atau sampaikan kendala teknis pengelolaan kursus.</p>
      </div>

      {/* Search Banner */}
      <div className="ui-clean-card p-6 md:p-8 mb-6 flex flex-col items-center justify-center text-center">
        <h2 className="text-lg md:text-xl font-semibold text-[#1E293B] mb-4">Bagaimana kami bisa membantu Anda?</h2>
        <div className="relative w-full max-w-2xl">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#475569]" aria-hidden="true" />
          <label htmlFor="faq-search-banner" className="sr-only">Cari pertanyaan atau kendala</label>
          <input
            id="faq-search-banner"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ketik kata kunci pertanyaan atau kendala..."
            className="w-full pl-12 pr-4 py-3 bg-white/80 border border-white/90 rounded-[12px] text-sm text-[#1E293B] placeholder-[#475569] focus:bg-white focus:outline-none focus:border-[#1D4ED8] transition-colors"
          />
        </div>
      </div>

      {/* Content Grid */}
      <div className="flex flex-col lg:flex-row gap-6 mb-8">
        {/* Left Column (Main Content) */}
        <div className="flex-1 flex flex-col gap-6 min-w-0">
          {/* Panduan Cepat */}
          <div>
            <div className="mb-4">
              <div className="ui-glass-tabs inline-flex items-center justify-between px-4 py-2.5">
                <h3 className="font-semibold text-[#1E293B] text-sm sm:text-base">Panduan Pengelolaan Pembelajaran</h3>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('pelatihan-saya')}
                className="ui-clean-card p-4 flex flex-col gap-2.5 hover:border-[#1D4ED8] transition-colors cursor-pointer group text-left"
              >
                <div className="w-9 h-9 rounded-[10px] bg-[#EFF6FF] flex items-center justify-center text-[#1D4ED8]">
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#1E293B] text-xs mb-1">Buat Kursus Baru</h4>
                  <p className="text-[11px] text-[#475569] line-clamp-2">Buat dan kelola draf awal pelatihan.</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('katalog-kursus')}
                className="ui-clean-card p-4 flex flex-col gap-2.5 hover:border-[#1D4ED8] transition-colors cursor-pointer group text-left"
              >
                <div className="w-9 h-9 rounded-[10px] bg-[#EFF6FF] flex items-center justify-center text-[#1D4ED8]">
                  <FileQuestion className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#1E293B] text-xs mb-1">Kelola Modul & Kuis</h4>
                  <p className="text-[11px] text-[#475569] line-clamp-2">Menyusun bab bacaan dan evaluasi pemahaman.</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('laporan-progress')}
                className="ui-clean-card p-4 flex flex-col gap-2.5 hover:border-[#1D4ED8] transition-colors cursor-pointer group text-left"
              >
                <div className="w-9 h-9 rounded-[10px] bg-[#EFF6FF] flex items-center justify-center text-[#1D4ED8]">
                  <Award className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#1E293B] text-xs mb-1">Pantau Progres Peserta</h4>
                  <p className="text-[11px] text-[#475569] line-clamp-2">Memantau tingkat kelulusan dan skor peserta.</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('bank-soal')}
                className="ui-clean-card p-4 flex flex-col gap-2.5 hover:border-[#1D4ED8] transition-colors cursor-pointer group text-left"
              >
                <div className="w-9 h-9 rounded-[10px] bg-[#EFF6FF] flex items-center justify-center text-[#1D4ED8]">
                  <PenTool className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#1E293B] text-xs mb-1">Bank Soal Post Test</h4>
                  <p className="text-[11px] text-[#475569] line-clamp-2">Manajemen butir soal ujian akhir.</p>
                </div>
              </button>
            </div>
          </div>

          {/* FAQ */}
          <div className="ui-clean-card p-6">
            <div className="flex items-center gap-3 mb-5">
              <MessageSquare className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
              <h3 className="font-semibold text-base text-[#1E293B]">Pertanyaan Sering Diajukan (FAQ)</h3>
            </div>
            <div className="space-y-3">
              {loadingFaq ? (
                <GlassFaqListSkeleton count={5} />
              ) : faqError ? (
                <div role="alert" className="p-4 bg-[#FEE2E2]/60 rounded-[12px] text-xs text-[#B91C1C] flex items-center justify-between gap-3">
                  <span>{faqError}</span>
                  <button
                    type="button"
                    onClick={fetchFaqs}
                    className="px-3 py-1.5 bg-[#B91C1C] text-white rounded-[8px] font-semibold hover:bg-red-800 transition-colors cursor-pointer"
                  >
                    Coba Lagi
                  </button>
                </div>
              ) : filteredFaqs.length === 0 ? (
                <p className="text-xs text-[#475569] py-3">
                  {searchQuery.trim()
                    ? 'Tidak ada FAQ yang cocok dengan kata kunci pencarian.'
                    : 'Belum ada FAQ yang tersedia saat ini.'}
                </p>
              ) : (
                filteredFaqs.map((item, idx) => {
                  const isOpen = openFaqId === (item.faq_id || idx);
                  return (
                    <div key={item.faq_id || idx} className="ui-glass-subcard rounded-[12px] overflow-hidden">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : (item.faq_id || idx))}
                        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/60 transition-colors font-semibold text-xs sm:text-sm text-[#1E293B] cursor-pointer"
                      >
                        <div className="pr-3">
                          {item.kategori && (
                            <span className="inline-block mb-1 px-2.5 py-0.5 rounded-[8px] text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8]">
                              {item.kategori}
                            </span>
                          )}
                          <span className="block">{item.pertanyaan}</span>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-[#475569] shrink-0 transition-transform ${isOpen ? 'rotate-180 text-[#1D4ED8]' : ''}`} aria-hidden="true" />
                      </button>
                      {isOpen && (
                        <div className="p-4 pt-3 bg-white/50 text-xs text-[#475569] leading-relaxed border-t border-white/75 whitespace-pre-line">
                          {item.jawaban}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Sampaikan Keluhan */}
          <div className="ui-clean-card p-6">
            <div className="flex items-center gap-3 mb-2">
              <HeadphonesIcon className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
              <h3 className="font-semibold text-base text-[#1E293B]">Sampaikan Keluhan / Tiket Bantuan</h3>
            </div>
            <p className="text-xs text-[#475569] mb-5">
              Sampaikan kendala teknis atau pertanyaan regulasi langsung ke admin pengelola BKPSDM.
            </p>

            <form onSubmit={handleSubmitKeluhan} className="space-y-4">
              <div>
                <label htmlFor="tiket-subjek" className="block text-xs font-semibold text-[#1E293B] mb-1.5">Subjek Kendala</label>
                <input
                  id="tiket-subjek"
                  type="text"
                  required
                  value={subjek}
                  onChange={(e) => setSubjek(e.target.value)}
                  placeholder="Contoh: Kendala unggah file PDF materi modul 2"
                  className="w-full px-3.5 py-2.5 bg-white/80 border border-white/90 rounded-[12px] text-xs text-[#1E293B] placeholder-[#475569] focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
                />
              </div>
              <div>
                <label htmlFor="tiket-deskripsi" className="block text-xs font-semibold text-[#1E293B] mb-1.5">Deskripsi Masalah</label>
                <textarea
                  id="tiket-deskripsi"
                  required
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Jelaskan detail kendala yang dialami serta pesan error yang muncul jika ada..."
                  rows={4}
                  className="w-full px-3.5 py-2.5 bg-white/80 border border-white/90 rounded-[12px] text-xs text-[#1E293B] placeholder-[#475569] focus:outline-none focus:bg-white focus:border-[#1D4ED8] resize-none"
                ></textarea>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-2 px-6 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[12px] text-xs font-semibold transition-colors w-full sm:w-auto disabled:opacity-50 cursor-pointer min-h-[42px]"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{isSubmitting ? 'Mengirimkan...' : 'Kirim Keluhan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column (Sidebar Info) */}
        <div className="w-full lg:w-80 flex flex-col gap-6 shrink-0">
          <div className="ui-clean-card p-6">
            <div className="flex items-center gap-3 mb-3">
              <HeadphonesIcon className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
              <h3 className="font-semibold text-sm text-[#1E293B]">Kontak Bantuan BKPSDM</h3>
            </div>
            <p className="text-xs text-[#475569] mb-5">Tim Teknis BKPSDM Kabupaten Buleleng siap membantu operasional platform.</p>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[#1D4ED8] shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-[#475569]">Email Helpdesk</p>
                  <p className="font-semibold text-[#1E293B] mt-0.5">bkpsdm@bulelengkab.go.id</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[#1D4ED8] shrink-0">
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-[#475569]">Layanan WhatsApp</p>
                  <p className="font-semibold text-[#1E293B] mt-0.5">Nomor WhatsApp belum dikonfigurasi</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[#1D4ED8] shrink-0">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-[#475569]">Jam Operasional</p>
                  <p className="font-semibold text-[#1E293B] mt-0.5">Senin - Jumat, 08:00 - 16:00 WITA</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminKomunitasShell>
  );
};

export default PusatBantuan;

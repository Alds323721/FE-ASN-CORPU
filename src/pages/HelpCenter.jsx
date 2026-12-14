import { useState, useRef, useEffect } from 'react';
import api from '../api/axios';
import logoImg from '../assets/logo-removebg-preview 1.png';
import asnCorpuLogo from '../assets/ASN-CORPU.png';
import hiasanImg from '../assets/Hiasan.png';
import ProfileDropdown from '../components/ProfileDropdown';
import LanguageDropdown from '../components/LanguageDropdown';
import Footer from '../components/Footer';
import { useLanguage } from '../context/LanguageContext';
import {
  Search,
  ChevronDown,
  Menu,
  X,
  User,
  BookOpen,
  Award,
  Wrench,
  MessageSquare,
  Mail,
  Phone,
  MapPin,
  Star,
  AlertCircle
} from 'lucide-react';

const HelpCenterNavbar = ({ onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <nav className="flex justify-between items-center py-4 px-6 md:px-12 bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="flex items-center gap-2 sm:gap-3">
        <img src={logoImg} alt="Logo BKPSDM" className="w-6 sm:w-8 h-6 sm:h-8 object-contain" />
        <img src={asnCorpuLogo} alt="Logo ASN Corpu" className="w-6 sm:w-8 h-6 sm:h-8 object-contain" />
        <span className="font-semibold text-base sm:text-xl text-[#1D315F]">Buleleng ASN Corpu</span>
      </div>

      <div className="hidden md:flex items-center gap-8 text-[#1D315F] font-semibold text-sm">
        <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-[#006A63] transition-colors pb-1 cursor-pointer">{t('nav.dashboard')}</button>
        <button type="button" onClick={() => onNavigate('community')} className="hover:text-[#006A63] transition-colors pb-1 cursor-pointer">{t('nav.community')}</button>
        <button type="button" onClick={() => onNavigate('catalog')} className="hover:text-[#006A63] transition-colors pb-1 cursor-pointer">{t('nav.catalog')}</button>
        <button type="button" onClick={() => onNavigate('my-courses')} className="hover:text-[#006A63] transition-colors pb-1 cursor-pointer">{t('nav.myCourses')}</button>
        <button type="button" onClick={() => onNavigate('certificates')} className="hover:text-[#006A63] transition-colors pb-1 cursor-pointer">{t('nav.certificates')}</button>
        <button type="button" onClick={() => onNavigate('help-center')} className="text-[#006A63] border-b-2 border-[#006A63] pb-1 cursor-pointer">{t('nav.helpCenter')}</button>

        <div className="flex items-center gap-4 ml-4 border-l border-gray-200 pl-6">
          <LanguageDropdown />
          <ProfileDropdown onLogout={() => onNavigate('landing')} />
        </div>
      </div>

      <div className="md:hidden flex items-center gap-3">
        <LanguageDropdown />
        <ProfileDropdown onLogout={() => onNavigate('landing')} />
        <button onClick={() => setMobileOpen(!mobileOpen)} className="text-[#1D315F] hover:text-[#006A63] focus:outline-none">
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="absolute top-full left-0 w-full bg-white border-b border-gray-100 shadow-md md:hidden flex flex-col py-4 px-6 gap-4 text-[#1D315F] font-semibold text-sm z-50">
          <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-[#006A63] transition-colors cursor-pointer">{t('nav.dashboard')}</button>
          <button type="button" onClick={() => onNavigate('community')} className="hover:text-[#006A63] transition-colors cursor-pointer">{t('nav.community')}</button>
          <button type="button" onClick={() => onNavigate('catalog')} className="hover:text-[#006A63] transition-colors cursor-pointer">{t('nav.catalog')}</button>
          <button type="button" onClick={() => onNavigate('my-courses')} className="hover:text-[#006A63] transition-colors cursor-pointer">{t('nav.myCourses')}</button>
          <button type="button" onClick={() => onNavigate('certificates')} className="hover:text-[#006A63] transition-colors cursor-pointer">{t('nav.certificates')}</button>
          <button type="button" onClick={() => onNavigate('help-center')} className="text-[#006A63] cursor-pointer">{t('nav.helpCenter')}</button>
        </div>
      )}
    </nav>
  );
};

const HeroSection = ({ searchQuery, onSearchChange }) => {
  const { t } = useLanguage();
  return (
    <div className="relative bg-[#1D315F] py-16 md:py-20 px-6 overflow-hidden" style={{ backgroundImage: `url(${hiasanImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-[#1D315F] opacity-55"></div>
      
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h1 className="text-3xl md:text-4xl font-semibold text-white mb-4">{t('helpCenter.heroTitle')}</h1>
        <p className="text-sm md:text-base text-white/90 font-semibold mb-8 max-w-2xl mx-auto">
          {t('helpCenter.heroSubtitle')}
        </p>
        
        <div className="max-w-2xl mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            placeholder={t('helpCenter.searchPlaceholder')}
            className="w-full py-3 md:py-4 pl-12 pr-4 rounded-lg border-none focus:ring-2 focus:ring-[#3FCDC1] outline-none text-sm md:text-base font-semibold bg-[#FFFFFF] text-[#1D315F] placeholder-[#6B7280]"
          />
        </div>
      </div>
    </div>
  );
};

const CategoryCard = ({ icon: Icon, title, description }) => (
  <div className="bg-white border border-[#BBC9C7] rounded-lg p-6 hover:shadow-lg hover:border-[#3FCDC1] transition-all cursor-pointer">
    <div className="w-12 h-12 bg-[#3FCDC1]/10 rounded-lg flex items-center justify-center mb-4">
      <Icon className="w-6 h-6 text-[#006A63]" />
    </div>
    <h3 className="font-semibold text-[#1D315F] text-lg mb-2">{title}</h3>
    <p className="text-sm text-gray-600 font-semibold leading-relaxed">{description}</p>
  </div>
);

const FAQItem = ({ question, answer, category }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white border border-[#BBC9C7] rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <div className="pr-4">
          {category && (
            <span className="inline-block mb-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#3FCDC1]/15 text-[#006A63]">
              {category}
            </span>
          )}
          <span className="block font-semibold text-[#1D315F] text-sm md:text-base">{question}</span>
        </div>
        <ChevronDown
          aria-hidden="true"
          className={`w-5 h-5 text-[#006A63] flex-shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
      {isOpen && (
        <div className="px-6 pb-4 pt-2 border-t border-gray-100">
          <p className="text-sm text-gray-600 font-semibold leading-relaxed whitespace-pre-line">{answer}</p>
        </div>
      )}
    </div>
  );
};

const ContactForm = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    type: '',
    description: '',
    rating: 0
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const typeRef = useRef(null);
  const descriptionRef = useRef(null);

  const validateForm = () => {
    const nextErrors = {};
    const trimmedDesc = formData.description.trim();

    if (!formData.type) {
      nextErrors.type = 'Silakan pilih jenis keluhan terlebih dahulu.';
    }

    if (!trimmedDesc) {
      nextErrors.description = 'Silakan isi deskripsi keluhan secara detail.';
    } else if (trimmedDesc.length < 10) {
      nextErrors.description = 'Deskripsi keluhan minimal 10 karakter agar tim kami dapat memahami kendala Anda.';
    }

    setErrors(nextErrors);

    if (nextErrors.type) {
      typeRef.current?.focus();
    } else if (nextErrors.description) {
      descriptionRef.current?.focus();
    }

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const subjekText = `${formData.type.toUpperCase()}: Tiket Keluhan Baru`;
      await api.post('/user/bantuan/tiket', {
        subjek: subjekText,
        deskripsi: formData.description.trim()
      });
      setSuccess(true);
      setErrors({});
      setFormData({ type: '', description: '', rating: 0 });
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      const serverErrors = error.response?.data?.errors;
      if (serverErrors) {
        const mapped = {};
        if (serverErrors.subjek) mapped.type = Array.isArray(serverErrors.subjek) ? serverErrors.subjek[0] : serverErrors.subjek;
        if (serverErrors.deskripsi) mapped.description = Array.isArray(serverErrors.deskripsi) ? serverErrors.deskripsi[0] : serverErrors.deskripsi;
        if (Object.keys(mapped).length > 0) {
          setErrors(mapped);
        }
      }
      setSubmitError(error.response?.data?.message || 'Gagal mengirim keluhan. Silakan periksa kembali data Anda dan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-[#BBC9C7] rounded-lg p-6 md:p-8">
      <div className="flex items-start gap-3 mb-6">
        <MessageSquare className="w-6 h-6 text-[#F59E0B] flex-shrink-0 mt-1" aria-hidden="true" />
        <div>
          <h3 className="font-semibold text-[#1D315F] text-lg mb-2">{t('helpCenter.formTitle')}</h3>
          <p className="text-sm text-gray-600 font-semibold">
            {t('helpCenter.formDesc')}
          </p>
        </div>
      </div>

      {success && (
        <div role="status" className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Award className="w-5 h-5 text-emerald-700 flex-shrink-0" aria-hidden="true" />
          <p className="text-sm text-emerald-800 font-semibold">{t('helpCenter.formSuccess')}</p>
        </div>
      )}

      {submitError && (
        <div role="alert" className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-red-700">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs sm:text-sm font-medium leading-relaxed">{submitError}</p>
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="help-complaint-type" className="block text-sm font-semibold text-[#1D315F] mb-2">
            {t('helpCenter.complaintType')} <span className="text-red-500">*</span>
          </label>
          <select
            id="help-complaint-type"
            ref={typeRef}
            value={formData.type}
            aria-invalid={Boolean(errors.type)}
            aria-describedby={errors.type ? 'help-complaint-type-error' : undefined}
            onChange={(e) => {
              const val = e.target.value;
              setFormData({ ...formData, type: val });
              if (errors.type && val) {
                setErrors((prev) => ({ ...prev, type: undefined }));
              }
              if (submitError) setSubmitError('');
            }}
            className={`w-full px-4 py-2.5 border rounded-md focus:ring-2 focus:border-transparent text-sm font-semibold cursor-pointer transition-colors ${
              errors.type
                ? 'border-red-400 bg-red-50/30 focus:ring-red-300'
                : 'border-gray-300 focus:ring-[#006A63]'
            }`}
          >
            <option value="">{t('helpCenter.complaintTypePlaceholder')}</option>
            <option value="akun">{t('helpCenter.cat1Title')}</option>
            <option value="kelas">{t('helpCenter.cat2Title')}</option>
            <option value="sertifikat">{t('helpCenter.cat3Title')}</option>
            <option value="teknis">{t('helpCenter.cat4Title')}</option>
          </select>
          {errors.type && (
            <p id="help-complaint-type-error" role="alert" className="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span>{errors.type}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="help-complaint-desc" className="block text-sm font-semibold text-[#1D315F] mb-2">
            {t('helpCenter.complaintDesc')} <span className="text-red-500">*</span>
          </label>
          <textarea
            id="help-complaint-desc"
            ref={descriptionRef}
            value={formData.description}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'help-complaint-desc-error' : undefined}
            onChange={(e) => {
              const val = e.target.value;
              setFormData({ ...formData, description: val });
              if (errors.description && val.trim().length >= 10) {
                setErrors((prev) => ({ ...prev, description: undefined }));
              }
              if (submitError) setSubmitError('');
            }}
            placeholder={t('helpCenter.complaintDescPlaceholder')}
            rows={5}
            className={`w-full px-4 py-3 border rounded-md focus:ring-2 focus:border-transparent text-sm font-semibold resize-none transition-colors ${
              errors.description
                ? 'border-red-400 bg-red-50/30 focus:ring-red-300'
                : 'border-gray-300 focus:ring-[#006A63]'
            }`}
          />
          {errors.description && (
            <p id="help-complaint-desc-error" role="alert" className="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span>{errors.description}</span>
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#1D315F] mb-3">
            {t('helpCenter.satisfaction')}
          </label>
          <div className="flex items-center gap-2" role="group" aria-label={t('helpCenter.satisfaction')}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`Beri penilaian ${star} dari 5 bintang`}
                aria-pressed={formData.rating === star}
                onClick={() => setFormData({ ...formData, rating: star })}
                className="p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006A63] transition-transform hover:scale-110 cursor-pointer"
              >
                <Star
                  aria-hidden="true"
                  className={`w-8 h-8 ${
                    star <= formData.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-6 py-3 bg-[#006A63] text-white font-semibold rounded-md hover:bg-[#00534D] transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? t('helpCenter.sending') : t('helpCenter.sendComplaint')}
        </button>

        <p className="text-xs text-gray-500 font-semibold text-center">
          {t('helpCenter.formNote')}
        </p>
      </form>
    </div>
  );
};

export default function HelpCenter({ onNavigate }) {
  const { t } = useLanguage();
  const [faqs, setFaqs] = useState([]);
  const [loadingFaq, setLoadingFaq] = useState(true);
  const [faqError, setFaqError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchFaqs = async () => {
    if (typeof api.get !== 'function') {
      setLoadingFaq(false);
      return;
    }
    try {
      setLoadingFaq(true);
      setFaqError('');
      const res = await api.get('/user/bantuan/faq');
      setFaqs(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (error) {
      console.error('Failed to fetch FAQs:', error);
      setFaqError('Gagal memuat daftar pertanyaan. Silakan coba lagi.');
    } finally {
      setLoadingFaq(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const categories = [
    {
      icon: User,
      title: t('helpCenter.cat1Title'),
      description: t('helpCenter.cat1Desc')
    },
    {
      icon: BookOpen,
      title: t('helpCenter.cat2Title'),
      description: t('helpCenter.cat2Desc')
    },
    {
      icon: Award,
      title: t('helpCenter.cat3Title'),
      description: t('helpCenter.cat3Desc')
    },
    {
      icon: Wrench,
      title: t('helpCenter.cat4Title'),
      description: t('helpCenter.cat4Desc')
    }
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredFaqs = faqs.filter((item) => {
    if (!normalizedQuery) return true;
    return (
      (item.pertanyaan && item.pertanyaan.toLowerCase().includes(normalizedQuery)) ||
      (item.jawaban && item.jawaban.toLowerCase().includes(normalizedQuery)) ||
      (item.kategori && item.kategori.toLowerCase().includes(normalizedQuery))
    );
  });

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#F9FBFC]">
      <HelpCenterNavbar onNavigate={onNavigate} />
      <HeroSection searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      
      <main className="flex-grow py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
          {/* Categories */}
          <section className="mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold text-[#1D315F] mb-8 text-center">
              {t('helpCenter.categoriesTitle')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((cat, idx) => (
                <CategoryCard key={idx} {...cat} />
              ))}
            </div>
          </section>

          {/* FAQ & Contact Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#1D315F] mb-6">
                {t('helpCenter.faqTitle')}
              </h2>
              <div className="space-y-4">
                {loadingFaq ? (
                  <div className="bg-white border border-[#BBC9C7] rounded-lg p-6 text-sm text-gray-500">
                    Memuat daftar pertanyaan...
                  </div>
                ) : faqError ? (
                  <div role="alert" className="bg-white border border-red-200 rounded-lg p-6 text-center space-y-2">
                    <p className="text-sm font-semibold text-red-700">{faqError}</p>
                    <button
                      type="button"
                      onClick={fetchFaqs}
                      className="px-4 py-2 bg-[#006A63] text-white text-xs font-semibold rounded-md hover:bg-[#00534D] transition-colors cursor-pointer"
                    >
                      Coba Lagi
                    </button>
                  </div>
                ) : filteredFaqs.length === 0 ? (
                  <div className="bg-white border border-[#BBC9C7] rounded-lg p-6 text-sm text-gray-600">
                    {normalizedQuery
                      ? 'Tidak ada pertanyaan yang cocok dengan kata kunci pencarian Anda.'
                      : 'Belum ada pertanyaan yang tersedia saat ini.'}
                  </div>
                ) : (
                  filteredFaqs.map((faq) => (
                    <FAQItem
                      key={faq.faq_id}
                      question={faq.pertanyaan}
                      answer={faq.jawaban}
                      category={faq.kategori}
                    />
                  ))
                )}
              </div>
            </div>
            
            <div className="lg:col-span-5">
              <ContactForm />
            </div>
          </div>
        </div>
      </main>
      
      <Footer onNavigate={onNavigate} />
    </div>
  );
}

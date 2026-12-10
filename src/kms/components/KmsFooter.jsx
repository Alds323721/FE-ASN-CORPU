import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import asnCorpuLogo from '../../assets/ASN-CORPU.png';
import pemkabLogo from '../../assets/logo-removebg-preview 1.png';
import lanRiLogo from '../../assets/logo-lan-ri.webp';
import { FacebookIcon, InstagramIcon, YoutubeIcon } from '../../components/Footer';

function buildRoleQuickLinks(auth, currentSubPath = '') {
  const isAuth = Boolean(auth?.authenticated);
  const isAdminBkpsdm = isAuth && Boolean(auth?.isAdminBkpsdm);
  const canContribute = isAuth && Boolean(auth?.canContribute);
  const isReviewer = isAuth && Boolean(auth?.isReviewer);

  if (isAdminBkpsdm) {
    const links = [
      { label: 'Dashboard & Audit KMS', path: '/kms/admin', href: '/kms/admin', active: currentSubPath === '/kms/admin' },
      { label: 'Pengajuan & Publikasi', path: '/kms/admin/submissions', href: '/kms/admin/submissions', active: currentSubPath.startsWith('/kms/admin/submissions') },
      { label: 'Kategori & Reviewer SME', path: '/kms/admin/categories', href: '/kms/admin/categories', active: currentSubPath.startsWith('/kms/admin/categories') },
      { label: 'Panduan & Pengaturan', path: '/kms/admin/guidelines', href: '/kms/admin/guidelines', active: currentSubPath.startsWith('/kms/admin/guidelines') },
      { label: 'Repository Pengetahuan', path: '/kms/repository', href: '/kms/repository', active: currentSubPath.startsWith('/kms/repository') || currentSubPath.startsWith('/kms/knowledge') },
    ];
    if (isReviewer) {
      links.splice(4, 0, {
        label: 'Penugasan Review SME',
        path: '/kms/review',
        href: '/kms/review',
        active: currentSubPath.startsWith('/kms/review'),
      });
    }
    return links;
  }

  if (canContribute) {
    const links = [
      { label: 'Beranda KMS', path: '/kms', href: '/kms', active: currentSubPath === '/kms' },
      { label: 'Repository Pengetahuan', path: '/kms/repository', href: '/kms/repository', active: currentSubPath.startsWith('/kms/repository') || currentSubPath.startsWith('/kms/knowledge') },
      { label: 'Kontribusi Saya', path: '/kms/my-contributions', href: '/kms/my-contributions', active: currentSubPath.startsWith('/kms/my-contributions') },
      { label: 'Ajukan Pengetahuan', path: '/kms/contribute', href: '/kms/contribute', active: currentSubPath.startsWith('/kms/contribute') },
      { label: 'Panduan Konten', path: '/kms/guidelines', href: '/kms/guidelines', active: currentSubPath.startsWith('/kms/guidelines') },
    ];
    if (isReviewer) {
      links.splice(4, 0, {
        label: 'Penugasan Review SME',
        path: '/kms/review',
        href: '/kms/review',
        active: currentSubPath.startsWith('/kms/review'),
      });
    }
    return links;
  }

  if (isReviewer) {
    return [
      { label: 'Beranda KMS', path: '/kms', href: '/kms', active: currentSubPath === '/kms' },
      { label: 'Penugasan Review SME', path: '/kms/review', href: '/kms/review', active: currentSubPath.startsWith('/kms/review') },
      { label: 'Repository Pengetahuan', path: '/kms/repository', href: '/kms/repository', active: currentSubPath.startsWith('/kms/repository') || currentSubPath.startsWith('/kms/knowledge') },
      { label: 'Panduan Konten', path: '/kms/guidelines', href: '/kms/guidelines', active: currentSubPath.startsWith('/kms/guidelines') },
      { label: 'Dashboard LMS', path: 'dashboard', href: '/dashboard', active: false },
    ];
  }

  if (isAuth) {
    return [
      { label: 'Beranda KMS', path: '/kms', href: '/kms', active: currentSubPath === '/kms' },
      { label: 'Repository Pengetahuan', path: '/kms/repository', href: '/kms/repository', active: currentSubPath.startsWith('/kms/repository') || currentSubPath.startsWith('/kms/knowledge') },
      { label: 'Panduan Konten', path: '/kms/guidelines', href: '/kms/guidelines', active: currentSubPath.startsWith('/kms/guidelines') },
      { label: 'Dashboard LMS', path: 'dashboard', href: '/dashboard', active: false },
      { label: 'Portal Utama', path: 'portal', href: '/', active: false },
    ];
  }

  return [
    { label: 'Beranda KMS', path: '/kms', href: '/kms', active: currentSubPath === '/kms' },
    { label: 'Repository Pengetahuan', path: '/kms/repository', href: '/kms/repository', active: currentSubPath.startsWith('/kms/repository') || currentSubPath.startsWith('/kms/knowledge') },
    { label: 'Panduan Konten', path: '/kms/guidelines', href: '/kms/guidelines', active: currentSubPath.startsWith('/kms/guidelines') },
    { label: 'Portal Utama', path: 'portal', href: '/', active: false },
  ];
}

export default function KmsFooter({ auth, currentSubPath = '', onNavigate }) {
  const quickLinks = buildRoleQuickLinks(auth, currentSubPath);

  const handleLinkClick = (e, targetPath) => {
    e.preventDefault();
    if (typeof onNavigate === 'function') {
      onNavigate(targetPath);
    }
  };

  return (
    <footer className="bg-[#EAEFF4] pt-14 pb-8 border-t border-[#CBD5E1] mt-14">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
        {/* Kolom 1: Profil & Brand KMS */}
        <div className="md:col-span-5 pr-0 md:pr-8">
          <div className="flex items-center gap-2.5 sm:gap-3 mb-5">
            <img
              src={lanRiLogo}
              alt="Logo LAN RI"
              width={32}
              height={32}
              className="w-7 sm:w-8 h-7 sm:h-8 object-contain shrink-0"
            />
            <img
              src={pemkabLogo}
              alt="Logo Pemkab Buleleng"
              width={36}
              height={36}
              className="w-8 sm:w-9 h-8 sm:h-9 object-contain shrink-0"
            />
            <img
              src={asnCorpuLogo}
              alt="Logo Buleleng ASN Corpu"
              width={36}
              height={36}
              className="w-8 sm:w-9 h-8 sm:h-9 object-contain shrink-0"
            />
            <span className="font-bold text-lg sm:text-xl text-[#1D315F] tracking-tight">
              KMS ASN Corpu
            </span>
          </div>
          <p className="text-[13px] text-[#4B5563] leading-relaxed mb-5 font-medium">
            Repository pengetahuan resmi Buleleng ASN Corpu untuk mendokumentasikan, memvalidasi, dan membagikan pengetahuan kerja ASN secara berkelanjutan.
          </p>
          <p className="text-[11px] text-[#4B5563] font-semibold">
            © 2026 BKPSDM Kabupaten Buleleng. Hak Cipta Dilindungi Undang-Undang. Platform Digital ASN.
          </p>
        </div>

        {/* Kolom 2: Tautan Cepat (Dinamis sesuai peran aktif) */}
        <div className="md:col-span-3">
          <h2 className="font-bold text-[#1D315F] text-[15px] mb-5">Tautan Cepat</h2>
          <nav aria-label="Tautan cepat KMS">
            <ul className="text-[13px] text-[#1D315F] space-y-2 font-semibold">
              {quickLinks.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.href}
                    aria-current={item.active ? 'page' : undefined}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className={`inline-flex items-center min-h-[36px] transition-colors ${
                      item.active
                        ? 'text-[#0369A1] underline decoration-2 underline-offset-4'
                        : 'text-[#1D315F] hover:text-[#0369A1]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Kolom 3: Kontak Kami & Media Sosial */}
        <div className="md:col-span-4">
          <h2 className="font-bold text-[#1D315F] text-[15px] mb-5">Kontak Kami</h2>
          <address className="not-italic">
            <ul className="text-[13px] text-[#4B5563] space-y-3.5">
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#0369A1] mt-0.5 shrink-0" aria-hidden="true" />
                <a
                  href="mailto:bkpsdm@bulelengkab.go.id"
                  className="font-semibold text-[#1D315F] hover:text-[#0369A1] transition-colors break-all"
                >
                  bkpsdm@bulelengkab.go.id
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#0369A1] mt-0.5 shrink-0" aria-hidden="true" />
                <a
                  href="tel:03623301891"
                  className="font-semibold text-[#1D315F] hover:text-[#0369A1] transition-colors"
                >
                  (0362) 3301891
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0369A1] mt-0.5 shrink-0" aria-hidden="true" />
                <span className="font-semibold text-[#1D315F] leading-relaxed">
                  Jln. Laksamana Baktiseraga (LC)
                </span>
              </li>
            </ul>
          </address>

          <div className="mt-5 pt-4 border-t border-[#CBD5E1]">
            <p className="text-xs font-bold text-[#1D315F] mb-3">Media Sosial</p>
            <div className="flex items-center gap-3">
              <a
                href="https://www.facebook.com/bkd.buleleng.5/"
                target="_blank"
                rel="noopener noreferrer"
                title="Facebook BKPSDM Buleleng"
                aria-label="Facebook BKPSDM Buleleng"
                className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-white border border-[#CBD5E1] flex items-center justify-center text-[#1D315F] hover:text-white hover:bg-[#1877F2] hover:border-[#1877F2] transition-colors"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/bkpsdm_buleleng/"
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram BKPSDM Buleleng"
                aria-label="Instagram BKPSDM Buleleng"
                className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-white border border-[#CBD5E1] flex items-center justify-center text-[#1D315F] hover:text-white hover:bg-[#C13584] hover:border-[#C13584] transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href="https://www.youtube.com/results?search_query=bkpsdm+buleleng"
                target="_blank"
                rel="noopener noreferrer"
                title="YouTube BKPSDM Buleleng"
                aria-label="YouTube BKPSDM Buleleng"
                className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-white border border-[#CBD5E1] flex items-center justify-center text-[#1D315F] hover:text-white hover:bg-[#DC2626] hover:border-[#DC2626] transition-colors"
              >
                <YoutubeIcon className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

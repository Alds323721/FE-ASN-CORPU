# DESIGN.md: Portal Admin BKPSDM (Dark Mode)

Dokumen arah desain resmi untuk tampilan Dark Mode pada modul `Admin-BKPSDM` di platform **Buleleng ASN Corpu** (`Test-FE-ELARNING-BKPSDM/src/Admin-BKPSDM`). Dokumen ini disusun langsung dari implementasi aktual antarmuka (`.admin-dashboard-container` dengan default `data-admin-theme="dark"`), utilitas `src/Admin-BKPSDM/utils/adminAlerts.js`, `src/Admin-BKPSDM/utils/adminBkpsdmTheme.js`, serta gaya CSS sistem di `src/index.css`, dan kompatibel sebagai acuan arah gaya (`DESIGN.md`) untuk filter `antislop`.

Untuk mode terang (Light Mode) yang diaktifkan lewat tombol pengalih `AdminBkpsdmThemeToggle`, lihat aturan terisolasi di `src/Admin-BKPSDM/admin-bkpsdm-light.css` dan acuan gaya Light Frosted Glassmorphism di `src/Admin-Komunitas/DESIGN.md`.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

---

## 1. Identitas, Kepribadian & Mood

- **Produk & Konteks:** Portal Admin BKPSDM, Buleleng ASN Corpu (BKPSDM Kabupaten Buleleng). Ruang kerja administrator pusat untuk memantau statistik pelatihan ASN, mengelola pengguna dan peran, menyetujui komunitas, mengelola kategori kursus, memvalidasi dan meninjau kursus, memantau laporan progres, ulasan, audit QR, aduan teknis, serta sertifikat TTE B-Sign, dan mengelola FAQ.
- **Kepribadian Visual:** Terstruktur, kontras tinggi, fokus pada pemantauan operasional intensif, dan modern dengan nuansa kaca gelap.
- **Bahasa Visual:** *Dark Frosted Glassmorphism* (gaya kaca gelap terinspirasi Apple iOS) di atas kanvas gelap `#060D1A` dan gambar latar teknologi gelap `src/assets/dashboard_bg.webp` (`width={1024}`, `height={571}`, `object-fill`).
- **Reading this as (Design Read):** Workspace dashboard admin pusat BKPSDM untuk tata kelola ekosistem pembelajaran ASN, dengan bahasa visual Dark Frosted Glassmorphism beraksen Teal di atas kanvas gelap `#060D1A`, Dial: ENERGY 2 / RHYTHM 2 / MOTION 2.

---

## 2. Three Dials & Liveliness Levers

- **ENERGY 2 (Balanced):** Kanvas gelap `#060D1A` dan panel kaca `bg-slate-900/65` menjadi dasar yang tenang bagi tampilan data padat, sementara aksen Teal (`#2DD4BF` / `#14B8A6`) menjadi jangkar aksi utama dan indikator aktif. Gradien kurva `#2DD4BF -> #38BDF8 -> #F59E0B` dibatasi hanya untuk grafik tren penerbitan sertifikat (`DynamicChart`).
- **RHYTHM 2 (Consistent with deliberate hierarchy breaks):** Komposisi delapan halaman mengikuti alur kerja nyata Admin BKPSDM tanpa templat seragam:
  - *Dashboard (`AdminDashboard.jsx`):* Banner subheader + kolom cari & tombol segarkan -> 4 kartu KPI (`lg:grid-cols-4`) -> Grid asimetris 2:1 (`lg:grid-cols-3`: grafik tren sertifikat `lg:col-span-2` + Top 3 aktivitas komunitas) -> Tabel pengajuan kursus terbaru.
  - *Manajemen Pengguna (`UserManagement.jsx`):* Baris kartu ringkasan -> Bar pencarian & tombol filter multi-peran (`Belum Aktivasi`, `Admin Komunitas`, `Admin BKPSDM`, `Admin System`) -> Tabel pengguna berpaginasi + modal tambah/edit (`.ios-glass-modal`).
  - *Manajemen Komunitas (`CommunityManagement.jsx`):* Baris kartu ringkasan -> Strip filter status (`menunggu_persetujuan`, `aktif`, `nonaktif`) -> Tabel komunitas + modal detail, tambah, dan edit termasuk pengaturan default sertifikat ber-TTE.
  - *Kategori Kursus (`CategoryManagement.jsx`):* Subheader + tombol tambah kategori -> Daftar/tabel kategori + modal tambah/edit kategori.
  - *Validasi Kursus (`CourseValidation.jsx`) & Tinjauan Kursus (`CourseReview.jsx`):* Antrean validasi -> Halaman tinjauan 2 kolom (`flex-col lg:flex-row`: informasi utama, deskripsi/capaian, format sertifikat & TTE, ulasan di kiri + kartu Surat Pernyataan `lg:w-80` di kanan) + footer aksi setujui/tolak serta modal pratinjau materi.
  - *Monitoring & Laporan (`MonitoringReports.jsx`):* Switcher 4 tab (`Laporan Progres Peserta`, `Ulasan & Evaluasi Mutu Pelatihan`, `Audit Validasi & Scan QR`, `Laporan Teknis`) -> Kartu metrik per tab -> Filter, ekspor CSV, ekspor ZIP TTE, dan impor ZIP TTE -> Tabel berpaginasi + modal ekspor batch, impor ZIP TTE, dan pratinjau PDF sertifikat.
  - *Kelola FAQ (`FaqManagement.jsx`):* Pencarian cepat pada header -> Filter kategori & tombol tambah -> Daftar/tabel FAQ + modal tambah/edit FAQ.
- **MOTION 2 (Purposeful transitions & data reveal):** Animasi dibatasi pada `.admin-motion-enter` (`300ms cubic-bezier(0.22, 1, 0.36, 1)` berjenjang via `--enter-delay`), `.admin-motion-header` (`240ms`), `AnimatedCounter` (`600ms easeOutCubic`), animasi gambar kurva `DynamicChart` (`1.6s`), dan transisi lebar sidebar (`300ms ease-out`), yang otomatis disederhanakan pada `@media (prefers-reduced-motion: reduce)`.
- **One Focal Point per Layar:** Setiap layar menempatkan satu aksi atau zona fokus utama, seperti CTA `Validasi`, tombol tambah data beraksen Teal, switcher 4 tab monitoring, atau bar keputusan setujui/tolak pada `CourseReview`.
- **Identity Motif:** Panel kaca gelap `bg-slate-900/65` (`rgba(15, 23, 42, 0.65)`) dengan `backdrop-blur-[16px]`, bingkai halus `1px solid rgba(255, 255, 255, 0.08)`, dan indikator aktif Teal (`#2DD4BF` / `#14B8A6`) di atas latar `#060D1A`.

---

## 3. Palet Warna (Color Tokens)

Didefinisikan pada komponen `Admin-BKPSDM/*.jsx` (`.admin-dashboard-container` dengan `data-admin-theme="dark"`) dan `src/index.css`:

### A. Latar Belakang & Permukaan (Surfaces)
| Token / Kelas | Nilai | Penggunaan |
| :--- | :--- | :--- |
| Canvas Base | `#060D1A` + `src/assets/dashboard_bg.webp` | Latar tetap (`fixed inset-0 z-0`) pada `AdminBkpsdmBackground` dan skeleton |
| Primary Glass Surface | `bg-slate-900/65` (hover `bg-slate-900/75`) | Sidebar floating, sticky header, banner, kartu KPI, grafik, dan kontainer tabel |
| Nested Subcard / Thead / Input | `bg-slate-950/45` hingga `bg-slate-950/55`, `bg-white/[0.04]` hingga `bg-white/[0.08]` | Header kolom tabel, item aktivitas komunitas, badge JPL, kolom input/select |
| Modal Surface (`.ios-glass-modal`) | `linear-gradient(165deg, rgba(30, 41, 59, 0.56) 0%, rgba(15, 23, 42, 0.68) 100%)` | Permukaan modal kaca gelap dengan `backdrop-filter: blur(28px) saturate(185%)` |
| Modal Backdrop | `bg-black/60`, `bg-black/70`, dan `rgba(2, 6, 23, 0.55)` | Lapisan backdrop modal kustom, drawer mobile, dan `.swal2-container` |
| Dropdown & Collapsed Tooltip | `bg-[#0f141d]/95`, `bg-slate-900/95` | Dropdown `AdminBkpsdmProfile`, tooltip grafik `DynamicChart`, tooltip sidebar collapsed |

### B. Teks (Typography Colors)
Rasio kontras dihitung terhadap permukaan dasar panel gelap Slate 900 (`#0F172A`) menggunakan `contrast-check.py`:

| Token / Kelas | Nilai Hex | Rasio pada `#0F172A` & Peran |
| :--- | :--- | :--- |
| Primary Text (`text-white`, `text-slate-100`) | `#FFFFFF` / `#F1F5F9` | `17.85:1` (`#FFFFFF`), judul halaman, angka KPI, nama item, judul tabel |
| Secondary Text (`text-slate-200`, `text-slate-300`) | `#E2E8F0` / `#CBD5E1` | `12.02:1` (`#CBD5E1`), subjudul, deskripsi, label kolom tabel, label form |
| Muted / Placeholder (`text-slate-400`) | `#94A3B8` | `6.96:1`, tanggal, metadata sekunder, placeholder input |
| Inverse Text on Bright Teal CTA (`text-slate-950`) | `#020617` | `10.84:1` pada `#2DD4BF` / `8.10:1` pada `#14B8A6`, teks tombol primer & tab aktif |

### C. Aksen Merek & Semantik
| Token / Peran | Nilai | Penggunaan & Rasio |
| :--- | :--- | :--- |
| Primary CTA (`from-teal-400/90 to-teal-500/90`, `bg-teal-500`) | `#2DD4BF` -> `#14B8A6`, teks `#020617` | Tombol tambah/simpan/impor, tab aktif di `MonitoringReports`, `.admin-swal-confirm` (`10.84:1` / `8.10:1`) |
| Secondary Solid CTA (`bg-teal-600`) | `#0D9488`, teks `#FFFFFF` | Tombol aksi `Validasi` pada tabel pengajuan kursus terbaru |
| Soft Brand Chip (`bg-teal-500/15` hingga `/30`) | Teks `text-teal-300` (`#5EEAD4`), Border `border-teal-400/30` hingga `/50` | Menu sidebar aktif, ikon KPI, chip kategori, tombol sekunder (`12.07:1` pada `#0F172A`) |
| Data Viz Gradient (`DynamicChart`) | Stroke `#2DD4BF -> #38BDF8 -> #F59E0B`, Area `#14B8A6 (40%) -> #06B6D4 (12%) -> 0%` | Khusus kurva dan area grafik tren sertifikat dengan filter `#bkpsdmChartGlow` |
| Success (`emerald`) | Bg `bg-emerald-500/15` atau `/20`, Text `text-emerald-300` (`#6EE7B7`), Border `border-emerald-400/30` | Status aktif, interaksi tinggi, tombol ekspor Excel, lulus (`11.71:1` pada `#0F172A`) |
| Warning / Pending (`amber`) | Bg `bg-amber-500/15` atau `/20`, Text `text-amber-300` (`#FCD34D`), Border `border-amber-400/35` | Antrean `Menunggu Tinjauan`, interaksi sedang, titik puncak grafik (`12.38:1` pada `#0F172A`) |
| Danger / Reject / Keluar (`rose`) | Bg `bg-rose-500/15` atau `/20`, Text `text-rose-300` (`#FDA4AF`), Border `border-rose-400/30`; solid `.admin-swal-confirm-danger` (`#F43F5E -> #E11D48`, teks `#FFFFFF`) | Penolakan kursus, interaksi rendah, aksi hapus/keluar (`9.44:1` dan `4.70:1`) |
| Info / Role / Modul (`indigo`, `sky`, `purple`) | `bg-indigo-500/20 text-indigo-300`, `bg-sky-500/20 text-sky-300`, `bg-purple-500/20 text-purple-300` | Badge peran `Admin System (Root)`, badge jumlah modul, kartu metrik pendukung |

---

## 4. Tipografi (Typography)

Pada `.admin-dashboard-container` di `src/index.css` (baris 59 hingga 94), sistem tipografi menetapkan tiga keluarga huruf:

- **Display Header Title (`.font-stretch-pro`):** `'Stretch Pro', 'StretchPro', 'StertchPro', 'Urbanist', sans-serif` dengan `letter-spacing: 0.04em` untuk judul utama `h1` pada sticky top header.
- **Heading, KPI, & Table Header (`h1` hingga `h6`, `.font-urbanist`, `.metric-value`, `.stat-number`, `th`):** `'Urbanist', 'Sk-Modernist', system-ui, -apple-system, sans-serif` dengan `letter-spacing: -0.015em`.
- **Body, Interface, & Input (`.font-sk-modernist`, `p`, `span`, `td`, `input`):** `'Sk-Modernist', 'Urbanist', system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
- **Monospace (`.font-mono`):** Dipakai pada tampilan NIP, tanggal tabel, dan kode verifikasi.

| Peran | Kelas / Ukuran | Weight | Tracking / Leading |
| :--- | :--- | :--- | :--- |
| Header Page Title (`h1`) | `text-[13px] sm:text-sm md:text-base` (atau `text-xs sm:text-sm md:text-base`) | `700` (Bold) | `tracking-wide sm:tracking-wider` (`.font-stretch-pro`) |
| KPI Value (`StatCard` `h2`) | `24px` (`text-2xl`) hingga `28px` (`sm:text-[28px]`) | `800` (ExtraBold) | `tracking-tight`, `leading-none` |
| Section Heading (`h2`) | `16px` (`text-base`) hingga `18px` (`sm:text-lg`) | `700` (Bold) | `tracking-tight` |
| Body / Table Cell | `12px` (`text-xs`) hingga `14px` (`text-sm`) | `400` / `600` | `leading-snug` / `leading-relaxed` |
| KPI / Table Header Label | `11px` (`text-[11px]`) | `700` (Bold) | `uppercase tracking-wider` |
| Micro Badge | `10px` (`text-[10px]`) | `600` / `700` | Ringkas, kontras tinggi |

---

## 5. Bentuk, Border & Elevasi (Shape & Elevation)

| Elemen | Radius | Border & Efek Kaca | Shadow |
| :--- | :--- | :--- | :--- |
| Sidebar Floating Dock (`aside`) | `rounded-r-3xl lg:rounded-3xl` (`24px`) | `backdrop-blur-[16px]`, `1px solid rgba(255, 255, 255, 0.08)` | `0 20px 50px rgba(0, 0, 0, 0.45)` |
| Sticky Top Header (`header`) | Rata penuh di atas konten | `backdrop-blur-[16px]`, `border-b border-white/[0.08]` | `shadow-sm` |
| Main Cards, Charts, & Tables | `rounded-2xl sm:rounded-3xl` (`16px` hingga `24px`) | `backdrop-blur-[16px]`, `border border-white/[0.08]` | `0 16px 40px rgba(0, 0, 0, 0.4)` / `0 20px 50px rgba(0, 0, 0, 0.45)` |
| Modal Kustom (`.ios-glass-modal`) | `rounded-[28px]` (`28px`) | `blur(28px) saturate(185%)`, `1px solid rgba(255, 255, 255, 0.14)` | `0 30px 70px -15px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.22)` |
| SweetAlert2 Popup (`.admin-swal-popup`) | `28px` (Toast `20px`) | `blur(28px) saturate(185%)`, `1px solid rgba(255, 255, 255, 0.14)` | `0 30px 70px -15px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.22)` |
| Subcard, Row, Tombol, & Input Modal | `rounded-xl` hingga `rounded-2xl` (`12px` hingga `16px`) | `border border-white/[0.08]` atau `[0.12]` | `shadow-md` / `shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]` pada input |
| Search Pill, Status Badge, & Toggle | `rounded-full` (`50%`) atau `rounded-lg`/`xl` pada badge | `border-white/[0.12]` atau border semantik `/30` | `shadow-sm` / `shadow-lg` |

---

## 6. Tata Letak & Komponen Utama

### A. App Shell & Latar Belakang (`AdminBkpsdmBackground.jsx`)
- Kontainer flex full-width (`min-h-screen overflow-x-hidden font-sk-modernist admin-dashboard-container`).
- Saat `data-admin-theme="dark"`, komponen `AdminBkpsdmBackground` merender latar `#060D1A` beserta `src/assets/dashboard_bg.webp` pada lapisan `fixed inset-0 pointer-events-none z-0` dengan `fetchPriority="high"`, `width={1024}`, `height={571}`.
- Kontainer konten utama (`z-10`) menyesuaikan margin kiri pada layar desktop: `lg:ml-28` saat sidebar collapsed dan `lg:ml-72` saat expanded (`transition-all duration-300 ease-out`), dengan lebar konten dibatasi `max-w-7xl mx-auto`.

### B. Floating Glass Dock Sidebar (`AdminSidebar`)
- Diposisikan `fixed left-0 top-0 lg:my-3 lg:ml-4 z-50 h-screen lg:h-[calc(100vh-1.5rem)]`.
- Default desktop berada pada mode ringkas (`isCollapsed = true`, `lg:w-20`) dan dapat dibuka ke `w-64` melalui tombol bulat `-right-3.5 top-1/2 -translate-y-1/2` (`bg-slate-900/80 border-white/30`).
- Pada mobile (`< lg`), tampil sebagai drawer geser dengan backdrop `bg-black/70 backdrop-blur-md` dan tombol tutup `X`.
- **Header Sidebar:** Menampilkan `AdminBkpsdmProfile variant="sidebar"`, atau ikon `LayoutDashboard` dalam kapsul `bg-teal-500/15 border-teal-500/30` saat collapsed di desktop.
- **Menu Navigasi (7 Rute):** `Dashboard` (`admin`), `Manajemen Pengguna` (`user-management`), `Manajemen Komunitas` (`community-management`), `Kategori Kursus` (`category-management`), `Validasi Kursus` (`course-validation`), `Monitoring & Laporan` (`monitoring-reports`), dan `Kelola FAQ` (`faq-management`). Item aktif memakai gradien lembut `from-teal-500/30 to-teal-500/15`, border `border-teal-400/50`, titik indikator `bg-teal-400`, dan tooltip melayang `bg-slate-900/95 border-teal-500/40` saat mode ringkas.
- **Footer Sidebar:** Tombol `Keluar` dengan hover aksen `rose` (`hover:text-rose-200 hover:bg-rose-500/20 border-rose-400/40`).

### C. Sticky Top Header (`AdminHeader`)
- Tinggi `min-h-16 sm:h-16`, `sticky top-0 z-30 backdrop-blur-[16px] bg-slate-900/65 border-b border-white/[0.08]`.
- Kiri: Tombol hamburger mobile (`Menu`, `min-h-11 min-w-11 lg:hidden`), judul halaman `.font-stretch-pro`, serta logo ganda Pemkab Buleleng (`logo-removebg-preview 1.png`) dan ASN CORPU (`ASN-CORPU.png`). Pada `FaqManagement.jsx`, kolom pencarian cepat (`Cari FAQ...`) ditempatkan pada sisi kanan header untuk layar `md` ke atas.
- Kanan: Tombol pengalih tema `AdminBkpsdmThemeToggle` (`Mode Terang` saat Dark Mode / `Mode Gelap` saat Light Mode) diikuti `AdminBkpsdmProfile variant="header"` yang memuat `NotificationBell` (`isDark={true}` saat Dark Mode) dan dropdown beralih peran + keluar.

### D. Kartu KPI (`StatCard`) & Grafik Tren (`DynamicChart`)
- **KPI Card (`StatCard`):** Grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`, angka menggunakan `AnimatedCounter`, ikon beraksen (`teal`, `indigo`, `amber`, `emerald`), titik indikator `bg-teal-400`, dan baris tren (`TrendingUp` `text-teal-300` / `TrendingDown` `text-rose-300`) atau subjudul `text-slate-300`.
- **Grafik Tren (`DynamicChart`):** Kurva cubic bezier SVG dengan area fill `#14B8A6 -> #06B6D4`, stroke `#2DD4BF -> #38BDF8 -> #F59E0B`, filter glow `#bkpsdmChartGlow`, garis bantu Y putus-putus `border-white/10`, titik data interaktif (titik puncak beraksen `border-amber-400`), dan tooltip melayang `bg-slate-900/95 border-teal-400/40`.

### E. Tabel, Formulir, Modal & SweetAlert2
- **Tabel Data:** Dibungkus `overflow-x-auto`, header `bg-slate-950/45 border-b border-white/[0.08]` berlabel `11px` uppercase `Urbanist`, pemisah baris `divide-y divide-white/[0.08]`, dan hover baris `hover:bg-white/[0.04]`.
- **Modal Kustom & Portal:** Menggunakan `.ios-glass-modal` (`rounded-[28px]`, `blur(28px) saturate(185%)`) dengan scrollbar tipis `.ios-glass-scroll`. Komponen `SearchableCommunitySelect` pada `UserManagement` disediakan untuk pencarian daftar komunitas di dalam modal tambah/edit pengguna.
- **SweetAlert2 (`utils/adminAlerts.js`):** Diselaraskan otomatis melalui `body:has(.admin-dashboard-container)` dan kelas kustom `.admin-swal-container`, `.admin-swal-popup`, `.admin-swal-toast`, `.admin-swal-confirm`, `.admin-swal-confirm-danger`, serta `.admin-swal-cancel` di `src/index.css` baris 883 hingga 1041.

---

## 7. State UI, Aksesibilitas, Responsivitas & Dual Theme

- **Kelengkapan State (R-27):**
  - *Loading:* `AdminLoadingSkeleton.jsx` untuk 7 halaman utama dan `CourseReviewSkeleton.jsx` (`aria-busy="true"`) untuk `CourseReview`, memakai `.admin-skeleton-shell` dan `.admin-skeleton-pulse`.
  - *Empty:* Tampilan tabel dan daftar kosong disertai ikon, judul, penjelasan penyebab, dan tombol reset filter bila pencarian/filter tidak menghasilkan data.
  - *Error:* Penanganan gagal ambil data disertai pesan jelas, toast/alert SweetAlert2, atau tombol muat ulang (`Coba Lagi` / `Segarkan`).
- **Aksesibilitas Keyboard & Fokus (R-32, R-39):**
  - Tombol kontrol menggunakan `<button type="button">` natif dengan `cursor: pointer` (`cursor: not-allowed` saat `disabled`), `aria-label` untuk tombol ikon, `aria-pressed` pada filter multi-peran dan `AdminBkpsdmThemeToggle`, serta ring fokus `focus-visible:ring-2 focus-visible:ring-teal-400`.
  - Target sentuh kontrol mobile pada header dan aksi tabel memakai `min-h-11` (`44px`).
- **Reduced Motion:** Aturan `@media (prefers-reduced-motion: reduce)` pada `src/index.css` baris 1110 hingga 1122 menyederhanakan animasi `.admin-motion-enter`, `.admin-motion-header`, `.admin-motion-tab`, dan `.admin-skeleton-shell` menjadi fade singkat dan memperlambat `.admin-skeleton-pulse`.
- **Dual Theme Architecture:** Root `.admin-dashboard-container` membawa atribut `data-admin-theme={theme}` (`'dark'` default, `'light'` saat pengguna memilih Mode Terang). Seluruh aturan warna Light Mode berada di `src/Admin-BKPSDM/admin-bkpsdm-light.css` sehingga Dark Mode tetap utuh tanpa kondisi bercabang di tiap kartu atau tabel.

---

## 8. Catatan Keselarasan Antislop (Purpose-Gate)

Bagian ini mendokumentasikan alasan setiap teknik visual pada Dark Mode `Admin-BKPSDM` agar konsisten dengan aturan *Purpose-Gate*:

1. **Dark Mode Default untuk Pusat Kendali (R-21):** Admin BKPSDM dipakai dalam durasi panjang untuk meninjau tabel peserta, audit QR, dan validasi kursus, sehingga kanvas `#060D1A` dengan teks `#FFFFFF`/`#CBD5E1` menjaga kontras tinggi sambil menyediakan tombol pengalih Light Mode (`AdminBkpsdmThemeToggle`) di header untuk preferensi pengguna.
2. **Dark Frosted Glassmorphism (R-10):** Panel kaca gelap `bg-slate-900/65` + `blur(16px)` memisahkan kartu kerja dari wallpaper `dashboard_bg.webp`, sementara modal dinaikkan ke `blur(28px) saturate(185%)` pada `.ios-glass-modal` untuk menegaskan lapis fokus teratas.
3. **Gradien & Glow Terbatas pada Grafik dan CTA (R-01, R-13):** Gradien kurva `#2DD4BF -> #38BDF8 -> #F59E0B` dan filter glow `#bkpsdmChartGlow` dibatasi pada `DynamicChart`, sedangkan tombol aksi primer memakai gradien `from-teal-400/90 to-teal-500/90` dengan teks gelap `#020617` (`10.84:1`) untuk memisahkan tombol utama dari tombol sekunder kaca.
4. **Hierarki Tiga Font (R-06):** `Stretch Pro` dipakai terbatas pada judul header utama, `Urbanist` untuk angka KPI, judul section, dan header tabel, serta `Sk-Modernist` untuk isi tabel dan input agar pemindaian data cepat tanpa mengorbankan keterbacaan.
5. **Ikon `lucide-react` (R-04):** Satu keluarga ikon garis tipis dipakai seragam di sidebar, kartu KPI, status validasi, dan aksi ekspor/impor dokumen agar mudah dikenali lintas halaman.
6. **Badge Status & Indikator Fungsional (R-09):** Badge dan titik warna hanya menandai status nyata (`Menunggu Tinjauan`, peran aktif, tingkat interaksi komunitas, jumlah modul/JPL, dan status kelulusan).

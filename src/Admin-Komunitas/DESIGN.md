# DESIGN.md: Portal Pengelola Komunitas (Admin Komunitas)

Dokumen arah desain resmi untuk modul `Admin-Komunitas` pada platform **Buleleng ASN Corpu** (`Test-BKPSDM/src/Admin-Komunitas`). Dokumen ini disusun langsung dari implementasi aktual antarmuka dan CSS sistem (`src/index.css`), serta kompatibel sebagai acuan arah gaya (`DESIGN.md`) untuk filter `antislop`.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

---

## 1. Identitas, Kepribadian & Mood

- **Produk & Konteks:** Portal Pengelola Komunitas, Buleleng ASN Corpu (BKPSDM). Ruang kerja pengelola pelatihan ASN untuk memantau metrik komunitas, menyetujui permintaan akses peserta, menyusun silabus dan kuis, mengelola bank soal, memantau progres peserta, dan mengakses pusat bantuan.
- **Kepribadian Visual:** Bersih, lapang (*airy*), informatif, dan berwibawa untuk layanan publik digital.
- **Bahasa Visual:** *Light Frosted Glassmorphism* di atas kanvas biru langit pucat (`#F6FCFE` hingga `#F0F9FD`) dengan ilustrasi latar teknologi terang (`src/assets/admin-komunitas-bg.webp`).
- **Reading this as (Design Read):** Workspace dashboard admin layanan publik untuk pengelola komunitas belajar ASN, dengan bahasa visual Light Frosted Glassmorphism yang tenang namun terstruktur, `Dial: ENERGY 2 / RHYTHM 2 / MOTION 2`.

---

## 2. Three Dials & Liveliness Levers

- **ENERGY 2 (Balanced):** Latar belakang dingin dan netral terang menjadi dasar yang tenang, sementara warna Royal Blue (`#1D4ED8`) menjadi jangkar aksi utama. Gradien biru-ungu (`#2563EB -> #6366F1 -> #A855F7`) hanya hadir sebagai aksen visualisasi data (grafik tren, progress bar KPI, dan indikator tooltip sidebar).
- **RHYTHM 2 (Consistent with deliberate hierarchy breaks):** Komposisi halaman mengikuti alur kerja admin tanpa template berulang:
  - *Dashboard:* Banner halaman penuh -> Baris KPI 4 kolom (`lg:grid-cols-4`) -> Grid asimetris 2:1 (`lg:grid-cols-3`: grafik tren `lg:col-span-2` + ringkasan aktivitas) -> Banner notifikasi kondisional (hanya muncul saat ada antrean pending) -> Tabel permintaan akses -> Tabel 5 pembelajaran terbaru.
  - *Pelatihan Saya:* Banner + CTA -> Strip tab status (`ui-glass-tabs`) -> Grid kartu 3 kolom (`xl:grid-cols-3`).
  - *Katalog Kursus:* Sidebar filter kategori + grid katalog berpaginasi.
  - *Detail Kursus & Bank Soal:* Banner breadcrumb + kartu informasi dasar + bagian silabus/evaluasi modular + modal formulir terfokus.
- **MOTION 2 (Purposeful transitions & data reveal):** Animasi dibatasi pada transisi struktural dan pengungkapan data (chart wipe/area reveal/bar grow, count-up `AnimatedNumber` 500ms `easeOutCubic`, transisi lebar sidebar `300ms ease-out`), dan otomatis dinonaktifkan saat `prefers-reduced-motion: reduce`.
- **One Focal Point per Layar:** Setiap halaman menempatkan satu aksi utama atau zona fokus yang jelas (mis. CTA `Kelola Pelatihan` / `Buat Pelatihan Baru` pada banner atas, atau kontrol `Kurva` / `Batang` pada grafik tren).
- **Identity Motif:** Panel kaca buram putih `rgba(255, 255, 255, 0.7)` berbingkai `1px solid rgba(255, 255, 255, 0.7)` dengan *top specular highlight* (`inset 0 1px 0 rgba(255, 255, 255, 0.85)`) di atas kanvas biru langit pucat.

---

## 3. Palet Warna (Color Tokens)

Didefinisikan pada `.admin-komunitas-shell` di `src/index.css`:

### A. Latar Belakang & Permukaan (Surfaces)
| Token | Nilai | Penggunaan |
| :--- | :--- | :--- |
| Canvas Gradient | `linear-gradient(to bottom, #F6FCFE, #F4FAFE, #F0F9FD)` | Latar utama halaman `.admin-komunitas-shell` bersama `admin-komunitas-bg.webp` |
| `--bg-glass-shell` | `rgba(255, 255, 255, 0.7)` | Sidebar, top header sticky, banner, dan kontainer `.ios-glass` |
| `--bg-card-solid` | `rgba(255, 255, 255, 0.7)` | Kartu konten utama (`.ui-clean-card`, `.ui-glass-banner`, `.ui-glass-tabs`) |
| `--bg-subtle` | `rgba(255, 255, 255, 0.65)` | Sub-kartu, kotak metrik ringkas, item aktivitas, dan skeleton (`.ui-glass-subcard`) |
| Modal Backdrop | `rgba(15, 23, 42, 0.28)` | Lapisan gelap di belakang modal (`.ui-glass-modal-backdrop` & SweetAlert2 non-toast) |
| Modal Surface | `linear-gradient(165deg, rgba(255, 255, 255, 0.86) 0%, rgba(248, 250, 252, 0.92) 100%)` | Permukaan modal `.ui-glass-modal` dengan `blur(24px) saturate(165%)` |

### B. Teks (Typography Colors)
| Token | Nilai | Rasio & Peran |
| :--- | :--- | :--- |
| `--text-primary` | `#1E293B` (Slate 800) | Judul halaman, angka KPI, nama item, label utama |
| `--text-secondary` | `#475569` (Slate 600) | Subjudul, deskripsi, label kolom tabel, metadata (dipilih untuk menjaga kontras WCAG AA >= 4.5:1 di atas kaca putih/70) |
| `--text-muted` | `#475569` (Slate 600) | Timestamp, placeholder input, teks bantuan |

### C. Aksen Merek & Semantik
| Token / Peran | Nilai | Penggunaan |
| :--- | :--- | :--- |
| `--color-primary` | `#1D4ED8` (Royal Blue) | Tombol aksi utama, menu sidebar aktif, indikator kiri menu aktif, tautan/ikon aktif |
| `--color-primary-hover` | `#1E40AF` | Hover state tombol primer |
| `--color-primary-soft` | `#EFF6FF` | Latar ikon KPI, tab/menu aktif, badge kategori |
| Data Viz Gradient | `#2563EB -> #6366F1 -> #A855F7` | Khusus untuk kurva/batang grafik `LineChartMockup`, progress bar utama `StatPill`, dan garis aksen tooltip sidebar |
| Success (`dipublikasikan` / naik) | Bg `#DCFCE7`, Text `#15803D` | Status aktif, tren naik, badge selesai |
| Warning (`menunggu_approval` / pending) | Bg `#FEF3C7`, Text `#B45309` | Status menunggu persetujuan, banner antrean request akses |
| Danger (`ditolak` / error / turun) | Bg `#FEE2E2`, Text `#B91C1C` | Status ditolak, banner error (`border-l-4 border-l-[#B91C1C]`), tren turun |
| Info Khusus (`butuh_persetujuan`) | Bg `bg-indigo-50`, Text `text-indigo-700` | Badge `Request Akses` pada kartu pelatihan/katalog |

---

## 4. Tipografi (Typography)

Pada `.admin-komunitas-shell`, sistem font melepaskan override global `Outfit` dan menetapkan:

- **Primary Sans:** `"Plus Jakarta Sans", "Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Monospace (Angka/Waktu/Tick):** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace` (digunakan via `.font-mono` pada tick sumbu Y grafik, persentase tabel, dan timestamp aktivitas).

| Peran | Kelas / Ukuran | Weight | Tracking / Leading |
| :--- | :--- | :--- | :--- |
| Page Title (`h1`) | `24px` (`text-2xl`) hingga `26px` (`sm:text-[26px]`) | `700` (Bold) | `tracking-[-0.02em]`, `leading-[1.2]` |
| KPI Value | `24px` hingga `26px` | `700` (Bold) | `tracking-[-0.02em]`, `leading-[1.15]` |
| Section Heading (`h2`) | `16px` (`text-base`) hingga `18px` (`sm:text-lg`) | `600` (SemiBold) | `tracking-[-0.01em]` |
| Card Title (`h3`) | `16px` (`text-base`) | `600` (SemiBold) | `leading-tight` |
| Body / Table Cell | `13px` (`text-[13px]`) hingga `14px` (`text-sm`) | `400` / `500` | `leading-snug` |
| KPI / Table Header Label | `11px` (`text-[11px]`) | `600` (SemiBold) | `uppercase tracking-[0.05em]` |
| Micro Badge / Eyebrow | `10px` hingga `12px` | `600` (SemiBold) | Ringkas, tanpa uppercase pada teks panjang |

---

## 5. Bentuk, Border & Elevasi (Shape & Elevation)

| Elemen | Radius | Border & Efek Kaca | Shadow |
| :--- | :--- | :--- | :--- |
| App Glass Shell (`.app-glass-shell`) | `28px` (mobile `20px`) | `backdrop-filter: blur(12px)`, `1px solid rgba(255,255,255,0.7)` | `--shadow-card` |
| Sidebar (`aside`) | `rounded-r-2xl` (mobile), `lg:rounded-2xl` (`16px`) | `.ios-glass` (`blur(12px)`) | `--shadow-card` |
| Card & Page Banner (`.ui-clean-card`, `.ui-glass-banner`) | `20px` (`--radius-card`) | `blur(12px)`, `1px solid rgba(255,255,255,0.7)` | `0 10px 30px -6px rgba(15,23,42,0.06), 0 4px 12px -2px rgba(15,23,42,0.03), inset 0 1px 0 rgba(255,255,255,0.85)` |
| Modal (`.ui-glass-modal`) | `24px` | `blur(24px) saturate(165%)`, `1px solid rgba(255,255,255,0.94)` | `0 24px 60px -12px rgba(15,23,42,0.18), inset 0 1px 0 rgba(255,255,255,0.96)` |
| Tab Strip (`.ui-glass-tabs`) | `16px` | `blur(12px)`, `1px solid rgba(255,255,255,0.7)` | `--shadow-card` |
| Subcard & List Row (`.ui-glass-subcard`) | `12px` hingga `16px` | `blur(12px)`, `1px solid rgba(255,255,255,0.7)` | `inset 0 1px 0 rgba(255,255,255,0.85)` |
| Tombol, Input, & Item Menu | `10px` hingga `12px` (`--radius-item: 12px`) | `1px solid` putih/slate halus pada kontrol sekunder | `shadow-2xs` pada menu aktif |
| Status Badge & Kategori | `8px` (`rounded-[8px]`) | Opsional `border-white/90` pada status `draft` | Minimal / tanpa shadow |
| Avatar / Icon Pill / Toggle | `rounded-full` (`50%`) | `border-white/80` pada pill ikon KPI | `shadow-sm` pada tombol collapse sidebar |

---

## 6. Tata Letak & Komponen Utama

### A. App Shell (`AdminKomunitasShell.jsx`)
- Kontainer flex full-width (`min-h-screen overflow-x-hidden`).
- Gambar latar `admin-komunitas-bg.webp` dipasang `fixed inset-0 z-0 pointer-events-none select-none` dengan `fetchPriority="high"`, `width={1024}`, `height={571}`.
- Area konten (`z-10`) menyesuaikan margin kiri di desktop sesuai kondisi sidebar: `lg:ml-28` saat collapsed dan `lg:ml-72` saat expanded (`transition-all duration-300 ease-out`).
- Padding `<main>`: `p-6 lg:p-8` (pada Dashboard dibatasi `max-w-7xl mx-auto`).

### B. Sidebar Navigasi (`AdminKomunitasSidebar.jsx`)
- Posisi `fixed left-0 top-0 lg:m-4 z-50`, tinggi `h-screen lg:h-[calc(100vh-2rem)]`.
- Default desktop dalam keadaan ringkas (`w-20`, `isCollapsed = true`) dan dapat diperluas menjadi `w-64` melalui tombol toggle bulat di tepi kanan.
- Pada mobile (`< lg`), tampil sebagai drawer geser dengan backdrop `bg-slate-900/35` yang bisa ditutup lewat klik backdrop, tombol `X`, atau tombol `Escape`.
- **Header Sidebar:** Logo ganda BKPSDM + ASN CORPU dalam kapsul putih (`rounded-[12px]`), label `Buleleng ASN Corpu` + `Admin Komunitas`, dan komponen `AdminKomunitasProfile`.
- **Item Menu:** 5 rute utama (`Dashboard`, `Pelatihan Saya`, `Laporan Progress`, `Katalog Kursus`, `Pusat Bantuan`). Item aktif memakai latar `#EFF6FF`, teks bold `#1D4ED8`, `aria-current="page"`, serta indikator garis vertikal `w-[3px] h-5 bg-[#1D4ED8] rounded-r-[4px]` di tepi kiri. Saat collapsed, hover/focus memunculkan tooltip melayang dengan judul dan ringkasan fungsi (`hint`).
- **Footer Sidebar:** Tombol `Bantuan Teknis` (`bg-[#EFF6FF] text-[#1D4ED8] border-blue-200/70`) dan tombol keluar.

### C. Sticky Top Header (`AdminKomunitasHeader.jsx`)
- Tinggi `min-h-[72px] sm:h-[72px]`, `sticky top-0 z-30 ios-glass border-x-0 border-t-0`.
- Kiri: Tombol drawer mobile (`Menu`, min-height `44px`) + search bar `.ios-glass rounded-[12px]` (`max-w-md`) dengan tombol clear (`X`) dan opsional `filterSlot` di sisi kanan input (mis. `<select>` filter status pada Dashboard). Jika halaman tidak menyediakan `setSearchQuery`, menampilkan label `Portal Pengelola Komunitas`.
- Kanan: Tombol pintasan `Pusat Bantuan` (`min-w-[44px] min-h-[44px]`) dan `NotificationBell`.

### D. Kartu KPI & Visualisasi Data (`AdminKomunitasDashboard.jsx`)
- **KPI Card (`StatPill`):** 4 kolom responsif (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`). Berisi ikon bulat `w-9 h-9 rounded-full bg-[#EFF6FF]/90 text-[#1D4ED8]`, label uppercase `11px`, angka utama `AnimatedNumber`, opsional progress bar `h-1`, dan subjudul atau indikator tren (`TrendingUp` `#15803D` / `TrendingDown` `#B91C1C`).
- **Grafik Tren (`LineChartMockup`):** Mendukung 2 mode yang dapat diganti via tombol grup (`Kurva` SVG cubic bezier + area fill, atau `Batang` bar vertikal). Titik data berbentuk `<button>` interaktif yang mendukung hover, fokus keyboard, dan pin klik (`aria-pressed`), menampilkan tooltip gelap `bg-[#1E293B]/95` dan strip 3 ringkasan metrik di bawah grafik (`Puncak Rasio`, `Total Lulus (6 Bln)`, dan bulan terbaru).

### E. Tabel, Kartu Kursus, Modal & Umpan Balik
- **Tabel Data:** Dibungkus kontainer `overflow-x-auto` dengan `tabIndex={0}` dan `role="region"` agar dapat digulir via keyboard. Header tabel `11px` uppercase `#475569` di atas `bg-white/45`, baris dipisah `divide-y divide-slate-200/50` tanpa zebra striping, hover `hover:bg-white/60`, dan footer tabel berupa tombol aksi penuh (`min-h-[44px]`) atau pagination (`TablePagination`).
- **Kartu Pelatihan / Katalog:** Gambar cover (`h-40` atau `h-44`) dengan fallback image, badge status/kategori `rounded-[8px]`, judul maksimal 2 baris (`line-clamp-2`), metadata (`JPL`, `Modul`, `Peserta`, `Min. Lulus`), dan tombol aksi primer `bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[12px]`.
- **Modal & SweetAlert2:** Modal custom menggunakan `.ui-glass-modal-backdrop` + `.ui-glass-modal`. Saat berada di dalam `.admin-komunitas-shell`, SweetAlert2 diselaraskan otomatis melalui selector `body:has(.admin-komunitas-shell)` di `src/index.css` agar popup memakai gaya kaca buram `radius: 24px` sementara toast tetap solid putih `#FFFFFF` (`radius: 14px`).

---

## 7. State UI, Aksesibilitas & Responsivitas

- **Kelengkapan State (R-27):**
  - *Loading:* Menggunakan skeleton khusus bernuansa kaca (`AdminKomunitasSkeleton` untuk halaman penuh dan detail, serta `GlassStatCardSkeleton`, `GlassTableRowsSkeleton`, `GlassCourseGridSkeleton`, `GlassQuestionListSkeleton` di `components/GlassSkeletons.jsx`), semuanya ditandai `aria-busy="true"`.
  - *Empty:* Kartu atau baris tabel dengan penjelasan kontekstual (membedakan antara data kosong vs hasil filter/pencarian kosong, disertai tombol reset bila relevan).
  - *Error:* Banner `role="alert"` beraksen merah `#B91C1C` dengan tombol `Coba Lagi`.
- **Aksesibilitas Keyboard & Fokus (R-32, R-39):**
  - Fokus terlihat secara global dalam `.admin-komunitas-shell` dengan `outline: 2px solid #1d4ed8; outline-offset: 2px`.
  - Elemen interaktif menggunakan `<button type="button">` / `<select>` / `<input>` natif dengan `cursor: pointer` (`cursor: not-allowed` saat `disabled`), `aria-label` untuk tombol ikon saja, dan `aria-hidden="true"` pada ikon dekoratif.
  - Target sentuh utama minimal `40px` hingga `44px` (`min-h-[44px]`, `min-w-[44px]`).
- **Reduced Motion:** `AnimatedNumber` dan aturan CSS `@media (prefers-reduced-motion: reduce)` menghentikan animasi dekoratif dan transisi saat pengguna memilih pengurangan gerak.

---

## 8. Catatan Keselarasan Antislop (Purpose-Gate)

Bagian ini mendokumentasikan alasan setiap teknik visual yang digunakan agar konsisten dengan aturan *Purpose-Gate* dan tidak dianggap slop saat pengembangan berikutnya:

1. **Glassmorphism Berlapis (R-10):** `Admin-Komunitas` sengaja menerapkan gaya *Light Frosted Glassmorphism* (`rgba(255,255,255,0.7)` + `blur(12px)`) pada shell, banner, kartu, dan subcard untuk menciptakan pemisahan kedalaman yang ringan di atas `admin-komunitas-bg.webp`, sementara modal naik ke `blur(24px) saturate(165%)`. Kontras teks dijaga dengan `#1E293B` dan `#475569`.
2. **Gradien Data Visualization (R-01):** Gradien biru-indigo-ungu (`#2563EB -> #6366F1 -> #A855F7`) dibatasi hanya untuk elemen metrik/grafik (`LineChartMockup`, `StatPill` progress bar, aksen tooltip), bukan sebagai latar halaman atau tombol CTA.
3. **Ikon `lucide-react` (R-04):** Dipilih sebagai satu set ikon garis tipis yang konsisten untuk kebutuhan navigasi dashboard, manajemen silabus, bank soal, dan kontrol tabel agar mudah dipindai secara cepat.
4. **Badge & Status Pill (R-09):** Hanya dipakai untuk data status dan atribut fungsional nyata (`Aktif`, `Draft`, `Menunggu Approval`, `Ditolak`, `Request Akses`, `Umum`, kategori, atau jumlah request pending), tanpa badge dekoratif atau dot berdenyut palsu.
5. **Label Uppercase `11px` (R-06):** Diterapkan terbatas pada header kolom tabel (`<th>`) dan judul metrik KPI (`tracking-[0.05em]`) untuk memisahkan label meta dari nilai data utama.

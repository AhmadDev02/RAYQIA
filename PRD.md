# Product Requirements Document (PRD)
# RAYQIA: Aplikasi Al-Quran Digital Berbasis Web (Responsif)

- **Versi Dokumen:** 1.1 (Fokus Web Next.js Responsif)
- **Tanggal:** 15 Desember 2026
- **Platform Target:** Web Responsif (**Next.js**, mendukung tampilan Mobile Web, Tablet, & Desktop)
- **Sumber Data Utama:** [EQuran.id Developer API v2](https://equran.id/apidev/v2) & [EQuran.id API](https://equran.id/apidev)
- **Aset Logo Referensi:** [`assets/logo.jpg`](./assets/logo.jpg)

---

## 1. Ringkasan Eksekutif & Visi Produk

**RAYQIA** adalah aplikasi web Al-Quran digital yang dirancang agar **modern, responsif di semua ukuran layar (ponsel, tablet, hingga desktop), nyaman dipandang (eye-friendly), dan mudah dipahami oleh semua kalangan pengguna**.

Aplikasi web ini memanfaatkan ekosistem **EQuran.id API (v2 & layanan pendukungnya)** sehingga menyediakan konten Islami lengkap dalam satu portal web:
1. **Al-Quran 114 Surat & 30 Juz** (Teks Arab, Transliterasi Latin, Terjemahan Bahasa Indonesia & opsi Bahasa Inggris).
2. **Tafsir Lengkap per Ayat** (format terstruktur dari EQuran.id v2).
3. **Murottal Audio 6 Qari Pilihan** (putar penuh per surat maupun per ayat).
4. **Kumpulan Doa & Dzikir Harian** (lengkap dengan filter grup & tag).
5. **Jadwal Shalat & Imsakiyah Bulanan** seluruh Indonesia (data Bimas Islam Kemenag RI).
6. **Pencarian Cerdas Berbasis Makna (AI Vector Search)** untuk mencari ayat, surat, tafsir, atau doa dengan bahasa natural (misalnya: *"ayat tentang sabar"*).

---

## 2. Status Token & Kebutuhan `.env`

> **Penting:** Seluruh layanan REST API publik dari **EQuran.id** (Al-Quran v1/v2, Tafsir, Doa, Jadwal Shalat, English Quran, dan Vector Search) **GRATIS dan TIDAK MEMERLUKAN API Key maupun Token autentikasi**.

- File konfigurasi environment sudah disiapkan di:
  - [`.env`](./.env) (siap pakai untuk lokal)
  - [`.env.example`](./.env.example) (template untuk repositori/tim)
- Seluruh variabel menggunakan prefix standar Next.js (`NEXT_PUBLIC_*`).
- **Kapan Token Dibutuhkan?**
  - **Untuk MVP Web:** Tidak ada token rahasia yang dibutuhkan.
  - **Untuk Fase Lanjutan (Opsional):** Jika nanti ingin menambahkan fitur **Login & Sinkronisasi Bookmark/Progres Baca di Cloud** atau **Analytics**, barulah dibutuhkan token pihak ketiga (misal Supabase).

---

## 3. Identitas Visual, Logo & Sistem Desain

### 3.1 Panduan Logo & Branding (Mengacu pada `assets/logo.jpg`)
Logo referensi menampilkan identitas visual yang tenang, sakral, sekaligus modern:
- **Latar Belakang:** Gradasi **Emerald Green** mendalam (`#065F46` ke `#044E3B`) dengan **pola geometris mandala Islami** bernuansa hijau lebih gelap beropasitas halus di bagian belakang.
- **Ikon Utama (Focal Mark):** Siluet **Mushaf Al-Quran terbuka** dengan halaman putih bersih (`#FAF8F2`), bingkai sampul & tulang buku berwarna **Warm Gold** (`#F4C453` / `#E9B44C`), pita pembatas (*bookmark ribbon*) emas di bagian bawah tengah, serta **3 kilau bintang empat sudut (*sparkles*)** berwarna emas di atas mushaf.

**Aturan Implementasi Logo di Web:**
1. **Favicon & App Icon (Web/PWA):** Gunakan komposisi logo (`assets/logo.jpg`) dengan sudut membulat.
2. **Navbar / Header:** Tampilkan ikon brand beserta wordmark **RAYQIA** secara jelas dan proporsional di desktop maupun mobile browser.
3. **Hero & Aksesoris Visual:** Terapkan pola geometris Islami tipis sebagai aksen latar pada kartu utama agar selaras dengan karakter logo tanpa mengganggu keterbacaan teks.

### 3.2 Palet Warna (Eye-Friendly & Modern)

| Token Warna | Light Mode (Default) | Warm Sepia Mode (Baca Lama) | Dark Mode (Malam) | Fungsi |
| :--- | :--- | :--- | :--- | :--- |
| **Primary** | `#065F46` (Emerald) | `#065F46` (Emerald) | `#10B981` (Emerald Bright) | Tombol utama, status aktif, header |
| **Accent / Gold** | `#B45309` / `#D99B26` | `#92400E` | `#F4C453` | Nomor ayat, bookmark, highlight |
| **Background** | `#F8FAF9` | `#F5EFE6` | `#0B1310` | Latar halaman utama |
| **Surface / Card** | `#FFFFFF` | `#FBF7F0` | `#121E19` | Kartu surat, panel ayat, modal |
| **Text Primary** | `#0F172A` | `#2D2418` | `#F1F5F9` | Teks Arab & judul utama |
| **Text Secondary** | `#475569` | `#5C4D3C` | `#94A3B8` | Terjemahan, latin, metadata |
| **Border / Divider** | `#E2E8F0` | `#E6DCCF` | `#1E2E27` | Pemisah antar ayat & kartu |

### 3.3 Tipografi & Kenyamanan Membaca
- **Teks Arab:** Font khusus Mushaf dengan harakat jelas dan tidak bertumpuk (mis. *Amiri* / *Scheherazade New*), rata kanan (*RTL*), ukuran dapat diatur pengguna (`24px` hingga `42px`), dan `line-height` lega (`2.1` hingga `2.4`).
- **Teks UI & Terjemahan:** *Plus Jakarta Sans* (`14px` hingga `18px`), bersih, hangat, dan mudah dipindai.
- **Prinsip "Mudah Dipahami":**
  - Gunakan label berbahasa Indonesia yang lugas (*"Lanjut Baca"*, *"Putar Murottal"*, *"Lihat Tafsir"*, *"Jadwal Shalat"*).
  - Kontras teks memenuhi standar WCAG AA (`>= 4.5:1` untuk teks normal, `>= 3:1` untuk teks besar & kontrol).

### 3.4 Prinsip Responsivitas Web (Mobile Browser, Tablet, Desktop)
- **Mobile Web (`< 640px`):** Navigasi bawah (*bottom bar*) atau menu drawer ringkas, tata letak 1 kolom penuh, target sentuh minimal `44x44px`, dan audio mini-player menempel rapi di bawah tanpa menutupi konten utama.
- **Tablet (`640px – 1024px`):** Grid 2 kolom untuk daftar surat & doa; kolom baca mushaf terpusat (`max-width: 720px`) agar baris teks nyaman diikuti mata.
- **Desktop (`> 1024px`):** Grid 3 kolom daftar surat; halaman baca mendukung **Split View** (area mushaf di kiri/tengah, panel Tafsir & daftar ayat cepat di samping tanpa perlu berpindah halaman).

---

## 4. Pemetaan API EQuran.id & Kontrak Data

Seluruh integrasi mengacu pada **EQuran.id API v2** sebagai standar utama (struktur JSON konsisten dengan wrapper `code`, `message`, `data` dan penamaan *camelCase*).

### 4.1 Daftar Endpoint yang Digunakan

| Modul Fitur | Method & Endpoint | Parameter Utama | Keterangan |
| :--- | :--- | :--- | :--- |
| **Daftar Surat** | `GET /api/v2/surat` | - | Mengembalikan 114 surat (nomor, `nama`, `namaLatin`, `jumlahAyat`, `tempatTurun`, `arti`, `deskripsi`, `audioFull`). |
| **Detail Surat & Ayat** | `GET /api/v2/surat/{id}` | `id` (`1`–`114`) | Teks Arab, teks Latin, terjemahan Indonesia, dan `audio` per ayat dari 6 qari. |
| **Tafsir Surat** | `GET /api/v2/tafsir/{id}` | `id` (`1`–`114`) | Tafsir lengkap per ayat dalam satu surat (format *enhanced*). |
| **Daftar Doa** | `GET /api/doa` | Opsional: `grup`, `tag` | Kumpulan doa harian (`id`, `nama`, `ar`, `tr`, `idn`, `tentang`, `grup`, `tag`). |
| **Detail Doa** | `GET /api/doa/{id}` | `id` (`1`–`228`) | Detail satu bacaan doa beserta sumber/keterangan. |
| **Provinsi Shalat** | `GET /api/v2/shalat/provinsi` | - | Daftar seluruh provinsi di Indonesia. |
| **Kab/Kota Shalat** | `GET /api/v2/shalat/kabkota` | Query: `provinsi` | Daftar kabupaten/kota sesuai provinsi terpilih. |
| **Jadwal Shalat & Imsakiyah** | `GET /api/v2/shalat` | Query: `provinsi`, `kabkota`, `bulan`, `tahun` | Jadwal shalat & imsak bulanan (Bimas Islam Kemenag RI). **Wajib pakai `GET`** (`POST` deprecated & nonaktif per 31 Jan 2027). |
| **Pencarian Semantik (AI)** | `POST /api/vector` | Body JSON: `cari`, `batas`, `tipe`, `skorMin` | Pencarian konteks/makna lintas surat, ayat, tafsir, dan doa. **Rate limit: 30 req/menit/IP** (cache ~5 menit). |
| **Quran Bahasa Inggris** | `GET /api/en` | Sesuai docs `/api/en` | Opsional untuk toggle terjemahan Inggris (Muhammad Asad). |

### 4.2 Daftar Qari Murottal (`01` – `06`)
- `01`: Abdullah Al-Juhany
- `02`: Abdul Muhsin Al-Qasim
- `03`: Abdurrahman as-Sudais
- `04`: Ibrahim Al-Dossari
- `05`: **Misyari Rasyid Al-Afasi** *(Default)*
- `06`: Yasser Al-Dosari

---

## 5. Spesifikasi Fitur Web

### 5.1 Beranda & Daftar Surat (`/`)
- **Kartu "Terakhir Dibaca":** Menyimpan surat & ayat terakhir di `localStorage` sehingga pengguna dapat melanjutkan bacaan dalam satu klik.
- **Ringkasan Jadwal Shalat Hari Ini:** Menampilkan lokasi terpilih (default dapat diubah pengguna) dan waktu shalat terdekat berikutnya.
- **Pencarian & Filter Surat:**
  - Cari instan berdasarkan nama surat, arti, atau nomor (`1–114`).
  - Filter berdasarkan tempat turun (`Semua`, `Makkiyah`, `Madaniyah`) serta filter `Bookmark`.
  - Shortcut ke surat yang sering dibaca (*Al-Fatihah, Yasin, Al-Kahfi, Al-Mulk, Ar-Rahman, Al-Waqi'ah*).

### 5.2 Halaman Baca Mushaf (`/surat/[id]`)
- **Header Surat:** Nama Arab & Latin, arti, jumlah ayat, tempat turun, deskripsi ringkas, dan tombol **Putar Surat Penuh**.
- **Pengaturan Baca Langsung:** Toggle **Latin**, Toggle **Terjemahan**, Slider **Ukuran Arab**, Pilihan **Tema Baca** (Terang / Sepia / Gelap), serta Pemilih **Qari (01–06)**.
- **Aksi Per Ayat:** Putar audio ayat, buka **Tafsir** (Drawer/Modal di layar kecil, Side Panel di desktop), **Bookmark**, **Tandai Terakhir Dibaca**, dan **Salin Ayat**.
- **Navigasi Cepat:** Lompat ke nomor ayat tertentu dan tombol *"Surat Sebelumnya"* / *"Surat Berikutnya"*.

### 5.3 Pemutar Audio Murottal (Sticky Player)
- Tetap aktif dan terlihat saat pengguna menggulir ayat.
- Kontrol: Play/Pause, Ayat Sebelumnya/Berikutnya, Repeat Ayat (untuk hafalan), dan progres durasi audio.

### 5.4 Doa & Dzikir Harian (`/doa`)
- Daftar doa dari `/api/doa` dengan filter berdasarkan **Grup** dan pencarian teks.
- Menampilkan teks Arab, transliterasi Latin, terjemahan Indonesia, dan referensi sumber (`tentang`), plus tombol salin.

### 5.5 Jadwal Shalat & Imsakiyah (`/jadwal-shalat`)
- Pemilih bertingkat **Provinsi** dan **Kabupaten/Kota** (tersimpan di `localStorage`).
- Highlight jadwal hari ini (Imsak, Subuh, Terbit, Dhuha, Dzuhur, Ashar, Maghrib, Isya) dan tabel lengkap 1 bulan penuh.

### 5.6 Pencarian Cerdas (`/cari`)
- Pencarian makna berbasis `POST /api/vector` melalui Next.js Route Handler (`/api/cari`) dengan *debounce* dan proteksi rate-limit (30 req/menit/IP).
- Hasil dikelompokkan jelas berdasarkan tipe (`Surat`, `Ayat`, `Tafsir`, `Doa`) dengan tautan langsung ke halaman terkait.

---

## 6. Arsitektur Teknis Web (Next.js)

```text
RAYQIA/
├── public/
│   └── images/logo.jpg      # Aset logo resmi
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Root layout, font, tema, header, audio provider
│   │   ├── page.tsx         # Beranda & daftar 114 surat
│   │   ├── surat/[id]/      # Halaman baca mushaf + tafsir
│   │   ├── doa/             # Halaman doa & dzikir harian
│   │   ├── jadwal-shalat/   # Halaman jadwal shalat & imsakiyah
│   │   ├── cari/            # Halaman pencarian cerdas (Vector Search)
│   │   └── api/cari/        # Route handler proxy & cache untuk /api/vector
│   ├── components/          # Komponen UI modular & responsif
│   ├── lib/                 # Client API EQuran.id, tipe TypeScript, storage helpers
│   └── context/             # Audio player & preferensi tema/bacaan
├── assets/
│   └── logo.jpg
├── PRD.md
├── .env
└── .env.example
```

- **Framework:** Next.js App Router + TypeScript + Tailwind CSS.
- **Caching:** Server Components dengan `fetch(..., { next: { revalidate: 86400 } })` untuk data Al-Quran & Tafsir agar pemuatan cepat dan hemat bandwidth.
- **Persistensi Lokal:** `localStorage` untuk Terakhir Dibaca, Bookmark, Lokasi Jadwal Shalat, Qari pilihan, Ukuran Font, dan Tema Baca.

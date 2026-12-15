# RAYQIA

<p align="center">
  <img src="./assets/logo.jpg" alt="Logo RAYQIA" width="120" />
</p>

**RAYQIA** adalah aplikasi web Al-Quran digital berbasis **Next.js (App Router + TypeScript + Tailwind CSS)** yang dirancang responsif untuk layar ponsel, tablet, hingga desktop, nyaman dibaca dalam jangka waktu lama, dan mudah dipahami.

Seluruh data Al-Quran, tafsir, audio murottal, doa harian, jadwal shalat, dan pencarian makna bersumber dari layanan publik **[EQuran.id API v2](https://equran.id/apidev/v2)** dan **[EQuran.id API](https://equran.id/apidev)**.

---

## Fitur Utama

- **Daftar 114 Surat & Pencarian Cepat:** Filter berdasarkan tempat turun (*Makkiyah* / *Madaniyah*), daftar ayat tersimpan (*Bookmark*), serta pintasan surat pilihan.
- **Kartu Terakhir Dibaca (*Last Read*):** Menyimpan posisi surat dan ayat terakhir secara otomatis di browser agar mudah dilanjutkan dalam satu klik.
- **Halaman Baca Mushaf Responsif (`/surat/[id]`):**
  - Teks Arab dengan font *Amiri*, transliterasi Latin (dapat disembunyikan/ditampilkan), dan terjemahan Bahasa Indonesia.
  - Pengaturan ukuran huruf Arab (`22px` hingga `44px`) dan **3 Tema Baca** (**Terang**, **Warm Sepia**, dan **Gelap**).
  - **Tafsir Kemenag RI per Ayat:** Tampil sebagai *side panel* berdampingan di layar desktop dan modal/drawer di layar kecil.
  - **Bookmark & Salin Ayat:** Simpan ayat favorit dan salin teks Arab beserta terjemahan ke clipboard.
- **Pemutar Audio Murottal (*Sticky Player*):**
  - Mendukung 6 pilihan Qari (`01` hingga `06`, default **Misyari Rasyid Al-Afasi**).
  - Putar penuh 1 surat atau per ayat secara berurutan dengan *auto-scroll*, *highlight* ayat aktif, dan mode ulang (*repeat*).
- **Doa & Dzikir Harian (`/doa`):** Kumpulan doa lengkap dengan filter kategori, pencarian kata kunci, teks Arab, Latin, terjemahan, dan sumbernya.
- **Jadwal Shalat & Imsakiyah (`/jadwal-shalat`):** Jadwal shalat dan imsak bulanan seluruh Provinsi dan Kabupaten/Kota di Indonesia (data Bimas Islam Kemenag RI).
- **Pencarian Makna Ayat & Doa (`/cari`):** Pencarian semantik berbasis bahasa natural (misalnya *"ayat tentang sabar"*) menggunakan endpoint Vector Search EQuran.id melalui Route Handler dengan caching.

---

## Kebutuhan Token & Environment (`.env`)

Seluruh endpoint publik **EQuran.id API** yang digunakan di aplikasi ini **gratis dan tidak memerlukan API Key maupun Token autentikasi**.

Salin file template environment bila belum tersedia:

```bash
cp .env.example .env
```

Daftar variabel di `.env.example`:
- `NEXT_PUBLIC_EQURAN_API_V2_URL=https://equran.id/api/v2`
- `NEXT_PUBLIC_EQURAN_API_V1_URL=https://equran.id/api`
- `NEXT_PUBLIC_EQURAN_DOA_URL=https://equran.id/api/doa`
- `NEXT_PUBLIC_EQURAN_SHALAT_URL=https://equran.id/api/v2/shalat`
- `NEXT_PUBLIC_EQURAN_VECTOR_URL=https://equran.id/api/vector`
- `NEXT_PUBLIC_EQURAN_EN_URL=https://equran.id/api/en`
- `NEXT_PUBLIC_DEFAULT_QARI=05`
- `NEXT_PUBLIC_APP_NAME=RAYQIA`

---

## Menjalankan Secara Lokal

Pastikan **Node.js 18+** (atau versi terbaru) sudah terpasang, lalu jalankan:

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser Anda.

Perintah lainnya:
```bash
npm run lint    # Cek aturan ESLint
npm run build   # Build versi produksi
npm run start   # Jalankan server produksi
```

---

## Struktur Proyek

```text
RAYQIA/
├── assets/
│   └── logo.jpg              # Logo referensi
├── public/images/
│   └── logo.jpg              # Aset logo web
├── src/
│   ├── app/
│   │   ├── api/cari/         # Route handler proxy + cache untuk pencarian makna
│   │   ├── api/shalat/       # Route handler proxy untuk daftar kota & jadwal shalat
│   │   ├── cari/             # Halaman pencarian makna ayat & doa
│   │   ├── doa/              # Halaman doa & dzikir harian
│   │   ├── jadwal-shalat/    # Halaman jadwal shalat & imsakiyah
│   │   ├── surat/[id]/       # Halaman baca mushaf, murottal, & tafsir
│   │   ├── globals.css       # Token warna 3 tema & motif geometris
│   │   ├── layout.tsx        # Root layout, font, header, dan audio provider
│   │   └── page.tsx          # Beranda & daftar 114 surat
│   ├── components/           # Komponen UI responsif
│   ├── context/              # State preferensi baca & pemutar audio
│   └── lib/                  # Client API EQuran.id, tipe TypeScript, & storage
├── PRD.md                    # Product Requirements Document
├── .env.example              # Template konfigurasi environment
└── package.json
```

---

## Dokumentasi Terkait

Lihat [PRD.md](./PRD.md) untuk spesifikasi lengkap desain, pemetaan endpoint API EQuran.id, dan panduan antarmuka pengguna.

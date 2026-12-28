# Petalia — Proyek Akhir Pemrograman Web Lanjut 2026

**Petalia** adalah aplikasi full-stack pemesanan buket (toko fiktif untuk tugas). Customer melihat katalog dan membuat pesanan; admin
mengelola kategori, produk, dan status pesanan.

## Anggota Kelompok

| Nama | NIM | GitHub |
|---|---|---|
| Muhammad Rifqy Habibi | F1D02410080 | [ripkiiuu](https://github.com/ripkiiuu) |
| Ade Ratu Safitri | F1D02410033 | [aderatusafitri](https://github.com/aderatusafitri) |
| Sri Zul'aini Ulya | F1D02410096 | [szanUly](https://github.com/szanUly) |

## Link Aplikasi

- Frontend: https://petalia-pink.vercel.app
- API: https://petalia-api-production.up.railway.app (cek: https://petalia-api-production.up.railway.app/api/health)
- Laporan PDF: [docs/Laporan-pwl26-petalia.pdf](docs/Laporan-pwl26-petalia.pdf)

Panduan deploy langkah demi langkah: [docs/DEPLOY.md](docs/DEPLOY.md)

## Teknologi

- **Backend:** Node.js 20, Express 5, Prisma 6, MySQL, Joi, bcrypt, JWT, helmet, express-rate-limit
- **Frontend:** Vue 3, Vue Router, Vite
- **Pengujian & CI:** node:test, Playwright, GitHub Actions
- **Deploy:** Railway (API + MySQL), Vercel (frontend)

Desain lengkap (ERD, endpoint, halaman): [docs/DESAIN.md](docs/DESAIN.md)

## Fitur

- **Publik:** katalog buket dengan filter kategori dan pencarian, register, login
- **Customer:** buat pesanan (checkout dengan transaksi database), lihat pesanan sendiri
- **Admin:** kelola kategori dan produk, kelola status pesanan
- **Keamanan:** password di-hash bcrypt, JWT, otorisasi per role (401/403), validasi Joi,
  `errorHandler` terpusat, header keamanan (helmet), batas percobaan login (rate limit)

## Halaman

| Route | Halaman | Akses |
|---|---|---|
| `/` | Katalog Buket | Publik |
| `/login` | Login | Belum login |
| `/register` | Daftar Akun | Belum login |
| `/pesan` | Buat Pesanan | CUSTOMER |
| `/pesanan-saya` | Pesanan Saya | CUSTOMER |
| `/admin/produk` | Kelola Produk & Kategori | ADMIN |
| `/admin/pesanan` | Kelola Pesanan | ADMIN |

Route lain menampilkan halaman 404.

## Cara Menjalankan (lokal)

Butuh Node.js 20+ dan MySQL (misalnya Laragon/XAMPP). Simpan proyek di path tanpa karakter
`&` (contoh `D:\pwl26-proyek-akhir`).

### Backend

```bash
git clone https://github.com/ripkiiuu/pwl26-proyek-akhir.git
cd pwl26-proyek-akhir/backend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
# isi DATABASE_URL dan JWT_SECRET di .env
npx prisma migrate dev      # membuat tabel dari folder prisma/migrations
npm run db:seed             # data contoh + akun contoh
npm run dev                 # http://localhost:3000/api/health
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173
```

## Tes Otomatis

### Backend (Unit & Regresi Keamanan)

```bash
cd backend
npm test
```

Berisi 19 tes otomatis: unit test middleware `requireAuth`/`requireRole`, unit test validasi,
dan tes regresi keamanan (role tidak bisa diselundupkan saat register, token palsu/`alg: none`
ditolak, customer tidak bisa mengakses fitur admin, total checkout dihitung ulang di server).
Contoh uji manual API ada di `backend/requests.http` dan `backend/requests-pesanan.http`.

### Frontend (End-to-End / Playwright)

```bash
cd frontend
npm run build
npx playwright install chromium   # cukup sekali di komputer baru
npm run test:e2e
```

Berisi pengujian end-to-end (`frontend/e2e/alur-utama.spec.js`) untuk alur utama customer:
buka katalog → filter kategori → validasi & login → buat pesanan (stok berkurang) → cek
halaman Pesanan Saya → verifikasi router guard menolak akses halaman admin, serta pengecekan
skip link dan halaman 404. Seluruh tes backend dan E2E frontend dijalankan otomatis oleh GitHub
Actions di setiap push dan Pull Request (`.github/workflows/ci.yml`).

## Hasil Audit Kualitas (Web Vitals & WCAG 2.2)

Pengukuran dilakukan langsung pada URL produksi (https://petalia-pink.vercel.app) menggunakan
**Lighthouse** dan **Playwright PerformanceObserver** sebelum dan sesudah perbaikan:

| Metrik / Audit | Sebelum | Sesudah | Kategori / Keterangan |
|---|---:|---:|---|
| Lighthouse Performance | 99 | **99** | Good |
| Lighthouse Accessibility (WCAG 2.2) | 93 *(2 gagal)* | **100** *(0 gagal)* | Good (semua audit lolos) |
| Lighthouse Best Practices | 100 | **100** | Good |
| Lighthouse SEO | 82 *(2 gagal)* | **100** *(0 gagal)* | Good (`meta description` + `robots.txt`) |
| **LCP** (Lighthouse Mobile / Real Browser) | 1,2 s / 2,56 s | **1,3 s / 1,80 s** | Good (< 2,5 s) |
| **INP** (Real Interaksi Filter & Cari) | 32 ms | **32 ms** *(16–32 ms)* | Good (< 200 ms) |
| **CLS** (Lighthouse / Real Browser) | 0 / 0 | **0 / 0,016** | Good (< 0,1) |
| Total Blocking Time (TBT) | 50 ms | **20 ms** | Turun 60% |
| Speed Index | 3,4 s | **2,7 s** | Lebih cepat 0,7 s |
| Rantai Request API Awal (Longest Chain) | 3.885 ms | **1.960 ms** | Turun ~50% (`preconnect` + fetch paralel) |

### Temuan yang Diperbaiki

- **WCAG 2.2 — 1.4.3 Contrast (Minimum) (Level AA):** Kontras teks `.muted` (`#777` di latar `#fff`) sebelumnya hanya `4,47:1` (< `4,5:1`) dan gagal di Lighthouse; digelapkan ke `#595959` (`7,0:1`) serta aksen tombol/link ke `#a3124b`.
- **WCAG 2.2 — 1.3.1 Info & Relationships (Level A):** Urutan heading di `KatalogView.vue` sebelumnya melompat `<h1>` → `<h3>` (gagal `heading-order`); diperbaiki menjadi `<h1>` → `<h2>`. Seluruh tabel ditambah `<caption class="visually-hidden">` dan `scope="col"`, serta seluruh `<label>` dihubungkan eksplisit dengan `for`/`id` dan `aria-describedby` untuk petunjuk password.
- **WCAG 2.2 — 2.4.1 Bypass Blocks & 2.4.2 Page Titled (Level A):** Ditambahkan skip link *Lewati ke konten utama* (`#konten-utama`), `aria-label="Utama"` pada `<nav>`, dan pembaruan `document.title` unik di setiap perpindahan route SPA.
- **WCAG 2.2 — 2.4.7 Focus Visible, 2.5.3 Label in Name, 2.5.8 Target Size, & 4.1.3 Status Messages (Level AA):** Indikator `:focus-visible` kontras tinggi (`outline: 3px solid #9c1449`), ukuran target interaktif minimal `24px` (`44px` di layar sentuh `@media (pointer: coarse)`), `aria-label` pembeda untuk tombol `Ubah`/`Hapus`/`Tandai Selesai` per baris, serta `role="alert"` pada semua pesan error.
- **Core Web Vitals & SEO:** Pemanggilan `/products` dan `/categories` diubah menjadi paralel (`Promise.all`), ditambah `<link rel="preconnect">` ke API Railway, route code-splitting dengan dynamic `import()`, `<meta name="description">`, dan `frontend/public/robots.txt`.

## Akun Contoh

| Role | Email | Password |
|---|---|---|
| ADMIN | admin@petalia.test | Admin123! |
| CUSTOMER | customer@petalia.test | Customer123! |

Akun ini dibuat oleh `npm run db:seed` dan hanya untuk demo.

## Pembagian Tugas

| Anggota | Backend | Frontend | Lainnya |
|---|---|---|---|
| Muhammad Rifqy Habibi | fondasi repo, auth, middleware auth + role, checkout (transaksi) | Login, Register, Buat Pesanan, router guard | deploy, CI |
| Ade Ratu Safitri | CRUD kategori + produk | Katalog, Admin Produk & Kategori | laporan PDF, tes audit |
| Sri Zul'aini Ulya | daftar/detail pesanan, ubah status | Pesanan Saya, Admin Pesanan | README.md, audit kualitas |

## Struktur Folder

```
backend/    API Express + Prisma
frontend/   aplikasi Vue
docs/       desain dan laporan PDF
.github/workflows/  CI GitHub Actions
```

## Pernyataan Penggunaan AI

AI digunakan sebagai alat bantu belajar. Setiap anggota mempelajari dan memeriksa hasilnya sesuai bagian masing-masing. Rincian per anggota juga ditulis di laporan PDF.

| Anggota | Alat AI yang dipakai | Dipakai untuk bagian apa | Yang dicek, diuji, atau diubah sendiri |
|---|---|---|---|
| Muhammad Rifqy Habibi | Claude, Antigravity (Gemini) | Penjelasan konsep dan referensi kode untuk auth, checkout, halaman terkait, konfigurasi deploy Railway & Vercel, tes E2E Playwright, CI, serta audit Web Vitals & WCAG 2.2 | Menjalankan 19 tes unit/regresi & 2 tes E2E, menguji login, hak akses, dan checkout; memeriksa hasil deploy live, pipeline CI hijau, serta pengukuran Lighthouse sebelum & sesudah perbaikan |
| Ade Ratu Safitri | Claude | Penjelasan konsep dan langkah pengerjaan, disertai contoh kode sebagai referensi untuk CRUD kategori dan produk; bantuan bahan laporan dan tes audit | Menguji tambah, ubah, dan hapus data; mencocokkan isi laporan dengan aplikasi |
| Sri Zul'aini Ulya | Claude | Penjelasan konsep dan langkah pengerjaan, disertai contoh kode sebagai referensi untuk fitur pesanan; bantuan menyusun README.md dan audit kualitas | Menguji daftar pesanan dan ubah status; mencocokkan README dengan kode |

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

Panduan deploy langkah demi langkah: [docs/DEPLOY.md](docs/DEPLOY.md)

## Teknologi

- **Backend:** Node.js 20, Express 5, Prisma 6, MySQL, Joi, bcrypt, JWT, helmet, express-rate-limit
- **Frontend:** Vue 3, Vue Router, Vite
- **Deploy:** Railway (API + MySQL), Vercel (frontend)

Desain lengkap (ERD, endpoint, halaman): [docs/DESAIN.md](docs/DESAIN.md)

## Fitur

- **Publik:** katalog buket dengan filter kategori dan pencarian, register, login
- **Customer:** buat pesanan (checkout dengan transaksi database), lihat pesanan sendiri
- **Admin:** kelola kategori dan produk, kelola status pesanan
- **Keamanan:** password di-hash bcrypt, JWT, otorisasi per role (401/403), validasi Joi,
  `errorHandler` terpusat, header keamanan (helmet), batas percobaan login (rate limit)

## Cara Menjalankan (lokal)

Butuh Node.js 20+ dan MySQL (misalnya Laragon/XAMPP). Simpan proyek di path tanpa karakter
`&` (contoh `D:\pwl26-proyek-akhir`).

### Backend

```bash
cd backend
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

```bash
cd backend
npm test
```

Berisi unit test middleware `requireAuth`/`requireRole`, unit test validasi, dan tes regresi
keamanan (role tidak bisa diselundupkan saat register, token palsu/`alg: none` ditolak, customer
tidak bisa mengakses fitur admin). Tes dijalankan otomatis oleh GitHub Actions di setiap push
dan Pull Request (`.github/workflows/ci.yml`). Contoh uji manual API ada di `backend/requests.http`.

## Akun Contoh

| Role | Email | Password |
|---|---|---|
| ADMIN | admin@petalia.test | Admin123! |
| CUSTOMER | customer@petalia.test | Customer123! |

Akun ini dibuat oleh `npm run db:seed` dan hanya untuk demo.

## Pembagian Tugas

| Anggota | Backend | Frontend | Lainnya |
|---|---|---|---|
| Muhammad Rifqy Habibi | fondasi repo, auth, middleware auth + role, checkout (transaksi) | Login, Register, Buat Pesanan, router guard | README |
| Ade Ratu Safitri | CRUD kategori + produk | Katalog, Admin Produk & Kategori | screenshot laporan |
| Sri Zul'aini Ulya | daftar/detail pesanan, ubah status | Pesanan Saya, Admin Pesanan | deploy, laporan PDF |

## Struktur Folder

```
backend/    API Express + Prisma
frontend/   aplikasi Vue
docs/       desain dan laporan PDF
.github/workflows/  CI GitHub Actions
```

## Pernyataan Penggunaan AI

Setiap anggota mengisi barisnya sendiri dengan jujur. Versi yang lebih rinci ada di laporan PDF.

| Anggota | Alat AI yang dipakai | Dipakai untuk bagian apa | Yang dicek, diuji, atau diubah sendiri |
|---|---|---|---|
| Muhammad Rifqy Habibi | _(diisi)_ | _(diisi)_ | _(diisi)_ |
| Ade Ratu Safitri | _(diisi)_ | _(diisi)_ | _(diisi)_ |
| Sri Zul'aini Ulya | _(diisi)_ | _(diisi)_ | _(diisi)_ |

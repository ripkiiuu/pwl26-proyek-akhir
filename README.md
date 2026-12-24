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

- Frontend: _(diisi setelah deploy)_
- API: _(diisi setelah deploy)_

## Teknologi

- **Backend:** Node.js 20, Express 5, Prisma 6, MySQL, Joi, bcrypt, JWT, helmet
- **Frontend:** Vue 3, Vue Router, Vite
- **Deploy:** Railway (API + MySQL), Vercel (frontend)

Desain lengkap (ERD, endpoint, halaman): [docs/DESAIN.md](docs/DESAIN.md)

## Cara Menjalankan (lokal)

Butuh Node.js 20+ dan MySQL (misalnya Laragon/XAMPP). Simpan proyek di path tanpa karakter
`&` (contoh `D:\pwl26-proyek-akhir`).

### Backend

```bash
cd backend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
# isi DATABASE_URL dan JWT_SECRET di .env
npx prisma migrate dev      # membuat tabel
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

_(diisi masing-masing anggota: alat AI apa yang dipakai, untuk bagian apa, dan apa yang
dicek/diubah sendiri. Versi lengkapnya ada di laporan PDF.)_

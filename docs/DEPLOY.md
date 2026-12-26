# Panduan Deploy Petalia

Urutan: **database → API → frontend → sambungkan CORS**. Semua konfigurasi lewat environment
variable. Jangan pernah menaruh password atau secret di repo.

Sebelum deploy, pastikan folder `backend/prisma/migrations` sudah ada di repo
(dibuat dengan `npx prisma migrate dev --name init` di laptop, lalu di-commit).

## 1. Database MySQL (Railway)

1. Login ke railway.com dengan akun GitHub, klik **New Project → Deploy MySQL**.
2. Buka service MySQL → tab **Variables**. Nilai `MYSQL_URL` nanti dipakai sebagai `DATABASE_URL`.

## 2. API / backend (Railway, project yang sama)

1. Di project yang sama: **New → GitHub Repo → `ripkiiuu/pwl26-proyek-akhir`**.
2. Buka service itu → **Settings**:
   - **Root Directory**: `backend`
   - **Start Command**: `npm run start:prod` (menjalankan migrasi lalu server). File
     `backend/railway.json` sudah mengatur ini; isi manual kalau tidak terbaca.
   - **Healthcheck Path**: `/api/health`
3. Tab **Variables**, tambahkan:

   | Nama | Nilai |
   |---|---|
   | `DATABASE_URL` | `${{MySQL.MYSQL_URL}}` (referensi ke service MySQL) |
   | `JWT_SECRET` | string acak panjang, buat dengan `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
   | `CORS_ORIGIN` | sementara `*`, nanti diganti URL Vercel (langkah 4) |

4. **Settings → Networking → Generate Domain**. Catat URL-nya, misalnya `https://petalia-api.up.railway.app`.
5. Cek di browser: `https://<url-api>/api/health` harus menampilkan `{"data":{"status":"ok"}}`.
6. Isi data awal (sekali saja). Di laptop, dari folder `backend`:
   ```powershell
   $env:DATABASE_URL="<isi MYSQL_PUBLIC_URL dari Railway>"; npm run db:seed
   ```
   Pakai `MYSQL_PUBLIC_URL` (bukan `MYSQL_URL`), karena laptop berada di luar jaringan Railway.

## 3. Frontend (Vercel)

1. Login ke vercel.com dengan akun GitHub → **Add New → Project** → pilih repo `pwl26-proyek-akhir`.
2. **Root Directory**: `frontend`. Framework terdeteksi otomatis sebagai **Vite**.
3. **Environment Variables**: `VITE_API_URL` = `https://<url-api>/api` (tanpa `/` di akhir).
4. Klik **Deploy**. Catat URL-nya, misalnya `https://petalia.vercel.app`.

`frontend/vercel.json` mengarahkan semua alamat ke `index.html`, supaya me-refresh halaman
seperti `/admin/produk` tidak menghasilkan 404.

> `VITE_API_URL` dibaca saat build. Kalau nilainya diubah, klik **Redeploy** di Vercel.

## 4. Sambungkan CORS

Kembali ke Railway → service API → Variables → ubah `CORS_ORIGIN` menjadi URL Vercel
(misalnya `https://petalia.vercel.app`, tanpa `/` di akhir). Railway akan restart otomatis.

## 5. Uji di URL publik

- [ ] Katalog tampil tanpa login
- [ ] Register akun baru, lalu login
- [ ] Customer: buat pesanan, cek di Pesanan Saya
- [ ] Admin (`admin@petalia.test` / `Admin123!`): tambah produk, tandai pesanan selesai
- [ ] Refresh di halaman `/admin/produk` tidak 404
- [ ] Buka dari HP (tampilan responsif)

Lalu isi kedua URL di bagian **Link Aplikasi** README.

## Masalah umum

| Gejala | Penyebab | Solusi |
|---|---|---|
| Frontend: "Tidak bisa terhubung ke server" | `VITE_API_URL` salah atau CORS belum diisi | cek variabel, lalu Redeploy |
| API crash saat start | `DATABASE_URL`/`JWT_SECRET` kosong | lengkapi Variables di Railway |
| Error `table does not exist` | folder migrations belum di-commit | jalankan `prisma migrate dev` di laptop, commit, push |
| Login admin gagal | seed belum dijalankan | jalankan langkah 2.6 |

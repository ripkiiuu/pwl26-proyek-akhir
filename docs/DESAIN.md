# Desain Aplikasi — Petalia (pwl26-proyek-akhir)

Petalia: aplikasi pemesanan buket sederhana (toko fiktif). Ada dua role:

- **ADMIN**: mengelola kategori, produk, dan status pesanan.
- **CUSTOMER**: melihat katalog, membuat pesanan, melihat pesanannya sendiri.

## 1. Arsitektur

```
[Browser: Vue 3 + Vite]  --fetch JSON + token JWT-->  [Express API]  --Prisma-->  [MySQL]
     (Vercel/Netlify)                                  (Railway)                 (Railway)
```

Alur satu request: `routes` → `middleware` (auth, role, validasi) → `controller` → `service` → Prisma → MySQL.
Kalau ada error di mana pun, semuanya dilempar ke `errorHandler` terpusat.

## 2. ERD (5 tabel)

```mermaid
erDiagram
    users ||--o{ orders : membuat
    categories ||--o{ products : berisi
    orders ||--|{ order_items : punya
    products ||--o{ order_items : dipesan_di

    users {
        int id PK
        string nama
        string email UK
        string password "hash bcrypt"
        enum role "ADMIN / CUSTOMER"
        datetime createdAt
    }
    categories {
        int id PK
        string nama UK
    }
    products {
        int id PK
        string nama
        int harga "rupiah"
        int stok
        int categoryId FK
        datetime createdAt
    }
    orders {
        int id PK
        int userId FK
        int total
        enum status "PENDING / SELESAI"
        datetime createdAt
    }
    order_items {
        int orderId PK,FK
        int productId PK,FK
        int qty
        int harga "harga saat dipesan"
    }
```

**Many-to-many:** `orders` ↔ `products` melalui tabel penghubung `order_items`.
Satu pesanan bisa berisi banyak produk, dan satu produk bisa muncul di banyak pesanan.

**Kenapa `order_items.harga` disimpan lagi?** Supaya total pesanan lama tidak ikut berubah
kalau admin mengubah harga produk nanti.

**Kenapa harga pakai `Int`, bukan `Decimal`?** Rupiah tidak punya sen, jadi `Int` cukup dan
lebih gampang (tidak perlu konversi Decimal ke angka di JSON).

## 3. Transaksi (checkout)

`POST /api/orders` menjalankan `prisma.$transaction`:

1. Cek setiap produk ada dan stoknya cukup.
2. Kurangi stok setiap produk (`products`).
3. Buat pesanan (`orders`) beserta item-itemnya (`order_items`).

Kalau satu langkah gagal (misalnya stok kurang), **semua dibatalkan (rollback)**.
Tidak ada stok yang berkurang tanpa pesanan, dan tidak ada pesanan tanpa pengurangan stok.

## 4. Daftar Endpoint

Prefix semua endpoint: `/api`. Format sukses: `{ "data": ... }`. Format error:
`{ "error": { "code": "...", "message": "...", "details": [...] } }`.

| Method | Endpoint | Akses | Keterangan | PIC |
|---|---|---|---|---|
| GET | `/health` | publik | cek API hidup | Rifqy |
| POST | `/auth/register` | publik | daftar akun (role otomatis CUSTOMER) | Rifqy |
| POST | `/auth/login` | publik | login, dapat token JWT | Rifqy |
| GET | `/auth/me` | login | data akun yang sedang login | Rifqy |
| GET | `/categories` | publik | daftar kategori | Ade |
| POST | `/categories` | ADMIN | tambah kategori | Ade |
| PUT | `/categories/:id` | ADMIN | ubah kategori | Ade |
| DELETE | `/categories/:id` | ADMIN | hapus kategori (ditolak jika masih ada produk) | Ade |
| GET | `/products?categoryId=&search=` | publik | daftar produk + filter | Ade |
| GET | `/products/:id` | publik | detail produk | Ade |
| POST | `/products` | ADMIN | tambah produk | Ade |
| PUT | `/products/:id` | ADMIN | ubah produk | Ade |
| DELETE | `/products/:id` | ADMIN | hapus produk | Ade |
| POST | `/orders` | CUSTOMER | checkout (**transaksi**) | Rifqy |
| GET | `/orders/me` | CUSTOMER | pesanan milik sendiri + item | Sri |
| GET | `/orders` | ADMIN | semua pesanan | Sri |
| GET | `/orders/:id` | login | detail pesanan (customer hanya miliknya) | Sri |
| PATCH | `/orders/:id/status` | ADMIN | ubah status jadi SELESAI | Sri |

Status code yang dipakai: `200` OK, `201` dibuat, `204` dihapus, `400` validasi gagal,
`401` belum login / token salah, `403` role tidak boleh, `404` tidak ditemukan,
`409` konflik (email dobel, stok kurang, kategori masih dipakai), `500` error server.

## 5. Halaman Frontend (7 halaman)

| # | Halaman | Route | Akses | Tabel yang tampil | PIC |
|---|---|---|---|---|---|
| 1 | Login | `/login` | publik | users | Rifqy |
| 2 | Register | `/register` | publik | users | Rifqy |
| 3 | Katalog | `/` | publik | products, categories | Ade |
| 4 | Buat Pesanan | `/pesan` | CUSTOMER | products, orders, order_items | Rifqy |
| 5 | Pesanan Saya | `/pesanan-saya` | CUSTOMER | orders, order_items | Sri |
| 6 | Admin: Produk & Kategori | `/admin/produk` | ADMIN | products, categories | Ade |
| 7 | Admin: Semua Pesanan | `/admin/pesanan` | ADMIN | orders, order_items, users | Sri |

Setiap halaman yang mengambil data wajib punya 3 keadaan: **loading**, **kosong**, dan **error**.

## 6. Pembagian Tugas

| Anggota | Backend | Frontend | Lainnya |
|---|---|---|---|
| Muhammad Rifqy Habibi (F1D02410080) | fondasi repo, auth (register/login/me), middleware `auth` + `role`, checkout transaksi | Login, Register, Buat Pesanan, router guard | README |
| Ade Ratu Safitri (F1D02410033) | CRUD categories + products, validasi produk | Katalog, Admin Produk & Kategori | screenshot halaman untuk laporan |
| Sri Zul'aini Ulya (F1D02410096) | daftar/detail pesanan, ubah status | Pesanan Saya, Admin Semua Pesanan | deploy (Railway + Vercel), laporan PDF |

Aturan kerja Git: setiap anggota bekerja di branch sendiri (`rifqy/auth`, `ade/produk`,
`sri/pesanan`), commit dengan akun GitHub sendiri, lalu buat Pull Request ke `main`.

// Mengisi data awal: 2 akun contoh, kategori, dan produk.
// Aman dijalankan berulang kali (pakai upsert, tidak membuat data dobel).
import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // --- Akun contoh (password khusus demo, bukan password asli siapa pun) ---
  const akun = [
    { nama: 'Admin Petalia', email: 'admin@petalia.test', password: 'Admin123!', role: 'ADMIN' },
    { nama: 'Customer Demo', email: 'customer@petalia.test', password: 'Customer123!', role: 'CUSTOMER' },
  ];
  for (const a of akun) {
    const hash = await bcrypt.hash(a.password, 10);
    await prisma.user.upsert({
      where: { email: a.email },
      update: {},
      create: { nama: a.nama, email: a.email, password: hash, role: a.role },
    });
  }

  // --- Kategori ---
  const namaKategori = ['Buket Bunga', 'Buket Wisuda', 'Buket Snack'];
  const kategori = {};
  for (const nama of namaKategori) {
    kategori[nama] = await prisma.category.upsert({
      where: { nama },
      update: {},
      create: { nama },
    });
  }

  // --- Produk (hanya ditambah kalau tabel produk masih kosong) ---
  const jumlahProduk = await prisma.product.count();
  if (jumlahProduk === 0) {
    await prisma.product.createMany({
      data: [
        { nama: 'Buket Mawar Merah', harga: 150000, stok: 10, categoryId: kategori['Buket Bunga'].id },
        { nama: 'Buket Tulip Pastel', harga: 175000, stok: 5, categoryId: kategori['Buket Bunga'].id },
        { nama: 'Buket Wisuda Mini', harga: 50000, stok: 20, categoryId: kategori['Buket Wisuda'].id },
        { nama: 'Buket Wisuda Sunflower', harga: 85000, stok: 12, categoryId: kategori['Buket Wisuda'].id },
        { nama: 'Buket Snack Coklat', harga: 120000, stok: 8, categoryId: kategori['Buket Snack'].id },
      ],
    });
  }

  console.log('Seed selesai.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

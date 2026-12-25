// Service: logika dan query database.
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

async function cariAtauGagal(id) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new AppError(404, 'KATEGORI_TIDAK_DITEMUKAN', 'Kategori tidak ditemukan');
  }
  return category;
}

export function getAll() {
  return prisma.category.findMany({ orderBy: { nama: 'asc' } });
}

export function create(data) {
  return prisma.category.create({ data });
}

export async function update(id, data) {
  await cariAtauGagal(id);
  return prisma.category.update({ where: { id }, data });
}

export async function remove(id) {
  await cariAtauGagal(id);
  const jumlahProduk = await prisma.product.count({ where: { categoryId: id } });
  if (jumlahProduk > 0) {
    throw new AppError(409, 'KATEGORI_MASIH_DIPAKAI', 'Kategori masih punya produk');
  }
  await prisma.category.delete({ where: { id } });
}

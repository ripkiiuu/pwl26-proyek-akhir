// Service: logika dan query database.
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

const denganKategori = { category: true }; // ikutkan data kategori di hasil query

async function pastikanKategoriAda(categoryId) {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    throw new AppError(404, 'KATEGORI_TIDAK_DITEMUKAN', 'Kategori tidak ditemukan');
  }
}

export function getAll({ categoryId, search }) {
  const where = {};
  if (categoryId) where.categoryId = categoryId;
  if (search) where.nama = { contains: search };

  return prisma.product.findMany({ where, include: denganKategori, orderBy: { nama: 'asc' } });
}

export async function getById(id) {
  const product = await prisma.product.findUnique({ where: { id }, include: denganKategori });
  if (!product) {
    throw new AppError(404, 'PRODUK_TIDAK_DITEMUKAN', 'Produk tidak ditemukan');
  }
  return product;
}

export async function create(data) {
  await pastikanKategoriAda(data.categoryId);
  return prisma.product.create({ data, include: denganKategori });
}

export async function update(id, data) {
  await getById(id);
  await pastikanKategoriAda(data.categoryId);
  return prisma.product.update({ where: { id }, data, include: denganKategori });
}

export async function remove(id) {
  await getById(id);
  const jumlahDipesan = await prisma.orderItem.count({ where: { productId: id } });
  if (jumlahDipesan > 0) {
    throw new AppError(409, 'PRODUK_MASIH_DIPAKAI', 'Produk sudah pernah dipesan, tidak bisa dihapus');
  }
  await prisma.product.delete({ where: { id } });
}

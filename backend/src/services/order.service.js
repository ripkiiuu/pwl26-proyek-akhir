// Logika pesanan.
// checkout: Rifqy. getMine, getAll, getById, updateStatus: Sri.
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

// Data yang ikut diambil bersama pesanan: item-itemnya + nama produk.
const denganItem = {
  items: { include: { product: { select: { id: true, nama: true } } } },
};

// Untuk admin: ikutkan juga siapa pemesannya (tanpa password).
const denganItemDanUser = {
  ...denganItem,
  user: { select: { id: true, nama: true, email: true } },
};

// Checkout = TRANSAKSI. Tiga hal harus berhasil semua, atau semuanya dibatalkan (rollback):
//   1. kurangi stok setiap produk          (tabel products)
//   2. buat pesanan                        (tabel orders)
//   3. simpan item-item pesanan            (tabel order_items)
// Kalau ada error di tengah jalan (misalnya stok kurang), Prisma membatalkan semua perubahan.
export async function checkout(userId, items) {
  return prisma.$transaction(async (tx) => {
    for (const { productId, qty } of items) {
      // Kurangi stok HANYA kalau stoknya masih cukup (stok >= qty).
      // Pengecekan dan pengurangan terjadi dalam satu query, jadi dua pembeli yang
      // checkout bersamaan tidak bisa membuat stok menjadi minus.
      const hasil = await tx.product.updateMany({
        where: { id: productId, stok: { gte: qty } },
        data: { stok: { decrement: qty } },
      });

      if (hasil.count === 0) {
        // Tidak ada baris yang berubah: produknya tidak ada, atau stoknya kurang.
        const produk = await tx.product.findUnique({ where: { id: productId } });
        if (!produk) {
          throw new AppError(404, 'PRODUK_TIDAK_DITEMUKAN', `Produk dengan ID ${productId} tidak ditemukan`);
        }
        throw new AppError(409, 'STOK_TIDAK_CUKUP', `Stok "${produk.nama}" tinggal ${produk.stok}`);
      }
    }

    // Ambil harga terbaru dari database, bukan dari klien (harga dari klien bisa dipalsukan).
    const produkList = await tx.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
    });
    const harga = new Map(produkList.map((p) => [p.id, p.harga]));

    const total = items.reduce((jumlah, i) => jumlah + harga.get(i.productId) * i.qty, 0);

    // Buat pesanan sekaligus item-itemnya (nested create).
    return tx.order.create({
      data: {
        userId,
        total,
        items: {
          create: items.map((i) => ({
            productId: i.productId,
            qty: i.qty,
            harga: harga.get(i.productId), // harga saat dipesan
          })),
        },
      },
      include: denganItem,
    });
  });
}

// Pesanan milik customer yang sedang login, terbaru di atas.
export function getMine(userId) {
  return prisma.order.findMany({
    where: { userId },
    include: denganItem,
    orderBy: { createdAt: 'desc' },
  });
}

// Semua pesanan (untuk admin), bisa difilter status: ?status=PENDING
export function getAll(status) {
  return prisma.order.findMany({
    where: status ? { status } : {},
    include: denganItemDanUser,
    orderBy: { createdAt: 'desc' },
  });
}

// Detail satu pesanan.
// Customer hanya boleh melihat pesanannya sendiri. Kalau bukan miliknya, kita jawab 404
// (bukan 403) supaya orang tidak bisa menebak-nebak ID pesanan milik orang lain.
export async function getById(id, user) {
  const order = await prisma.order.findUnique({ where: { id }, include: denganItemDanUser });
  if (!order || (user.role === 'CUSTOMER' && order.userId !== user.id)) {
    throw new AppError(404, 'PESANAN_TIDAK_DITEMUKAN', 'Pesanan tidak ditemukan');
  }
  return order;
}

// Ubah status pesanan (admin).
export async function updateStatus(id, status) {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    throw new AppError(404, 'PESANAN_TIDAK_DITEMUKAN', 'Pesanan tidak ditemukan');
  }
  return prisma.order.update({
    where: { id },
    data: { status },
    include: denganItemDanUser,
  });
}

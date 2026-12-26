// Logika pesanan.
// checkout: Rifqy. Fungsi daftar/detail/ubah status: Sri (ditambahkan di file ini).
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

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
      include: { items: { include: { product: { select: { id: true, nama: true } } } } },
    });
  });
}

// Controller pesanan.
// checkout: Rifqy. Fungsi lain (daftar/detail/ubah status): Sri.
import * as orderService from '../services/order.service.js';

export async function checkout(req, res) {
  // userId diambil dari token login, BUKAN dari body, supaya tidak bisa memesan atas nama orang lain.
  const order = await orderService.checkout(req.user.id, req.body.items);
  res.status(201).json({ data: order });
}

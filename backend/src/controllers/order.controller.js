// Controller pesanan.
// checkout: Rifqy. Fungsi lain (daftar/detail/ubah status): Sri.
import * as orderService from '../services/order.service.js';

export async function checkout(req, res) {
  // userId diambil dari token login, BUKAN dari body, supaya tidak bisa memesan atas nama orang lain.
  const order = await orderService.checkout(req.user.id, req.body.items);
  res.status(201).json({ data: order });
}

export async function getMine(req, res) {
  res.json({ data: await orderService.getMine(req.user.id) });
}

export async function getAll(req, res) {
  // req.validated diisi oleh validate(..., 'query'), contoh: { status: 'PENDING' }
  res.json({ data: await orderService.getAll(req.validated?.status) });
}

export async function getById(req, res) {
  res.json({ data: await orderService.getById(req.validated.id, req.user) });
}

export async function updateStatus(req, res) {
  res.json({ data: await orderService.updateStatus(req.validated.id, req.body.status) });
}

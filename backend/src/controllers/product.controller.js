// Controller: ambil data dari request, panggil service, kirim response.
import * as productService from '../services/product.service.js';

export async function getAll(req, res) {
  res.json({ data: await productService.getAll(req.validated) });
}

export async function getById(req, res) {
  res.json({ data: await productService.getById(req.validated.id) });
}

export async function create(req, res) {
  res.status(201).json({ data: await productService.create(req.body) });
}

export async function update(req, res) {
  res.json({ data: await productService.update(req.validated.id, req.body) });
}

export async function remove(req, res) {
  await productService.remove(req.validated.id);
  res.status(204).end();
}

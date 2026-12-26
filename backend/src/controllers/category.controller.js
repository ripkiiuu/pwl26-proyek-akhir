// Controller: ambil data dari request, panggil service, kirim response.
import * as categoryService from '../services/category.service.js';

export async function getAll(req, res) {
  res.json({ data: await categoryService.getAll() });
}

export async function create(req, res) {
  res.status(201).json({ data: await categoryService.create(req.body) });
}

export async function update(req, res) {
  res.json({ data: await categoryService.update(req.validated.id, req.body) });
}

export async function remove(req, res) {
  await categoryService.remove(req.validated.id);
  res.status(204).end();
}

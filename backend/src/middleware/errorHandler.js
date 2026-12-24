// errorHandler terpusat: SEMUA error berakhir di sini, jadi format respons error selalu sama.
// Express mengenali middleware error dari jumlah parameternya (4 parameter).
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/AppError.js';

// Untuk URL yang tidak punya route.
export function notFound(req, res, next) {
  next(new AppError(404, 'ROUTE_TIDAK_DITEMUKAN', `Route ${req.method} ${req.originalUrl} tidak ada`));
}

export function errorHandler(err, req, res, next) {
  // 1. Error yang kita lempar sendiri
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: { code: err.code, message: err.message, details: err.details },
    });
  }

  // 2. Error dari Prisma yang sering muncul
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: { code: 'DATA_DUPLIKAT', message: 'Data sudah ada' } });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ error: { code: 'TIDAK_DITEMUKAN', message: 'Data tidak ditemukan' } });
    }
    if (err.code === 'P2003') {
      return res.status(409).json({ error: { code: 'MASIH_DIPAKAI', message: 'Data masih dipakai data lain' } });
    }
  }

  // 3. Body JSON rusak
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'JSON_TIDAK_VALID', message: 'Body JSON tidak valid' } });
  }

  // 4. Selain itu: error tak terduga. Detailnya hanya dicatat di server, tidak dikirim ke klien.
  console.error(err);
  return res.status(500).json({ error: { code: 'ERROR_SERVER', message: 'Terjadi kesalahan pada server' } });
}

// Membatasi percobaan login supaya password tidak bisa ditebak terus-menerus (brute force).
// Materi 10: rate limiting.
import { rateLimit } from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  limit: 10, // maksimal 10 percobaan login per IP dalam 15 menit
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(
      new AppError(429, 'TERLALU_BANYAK_PERCOBAAN', 'Terlalu banyak percobaan login. Coba lagi 15 menit lagi.'),
    ),
});

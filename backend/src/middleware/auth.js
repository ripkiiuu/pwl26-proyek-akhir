// Middleware autentikasi (siapa kamu?) dan otorisasi (boleh atau tidak?).
//
// Pemakaian di route:
//   router.get('/me', requireAuth, controller.me)                         -> wajib login
//   router.post('/', requireAuth, requireRole('ADMIN'), controller.create) -> wajib login + ADMIN
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';

// 401: belum login / token tidak bisa dipercaya.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [jenis, token] = header.split(' ');

  if (jenis !== 'Bearer' || !token) {
    return next(new AppError(401, 'TOKEN_DIPERLUKAN', 'Silakan login terlebih dahulu'));
  }

  try {
    // verify mengecek tanda tangan token (dibuat dengan JWT_SECRET kita) dan masa berlakunya.
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError(401, 'TOKEN_KEDALUWARSA', 'Sesi habis, silakan login lagi'));
    }
    return next(new AppError(401, 'TOKEN_TIDAK_VALID', 'Token tidak valid'));
  }
}

// 403: sudah login, tapi role-nya tidak diizinkan.
// Harus dipasang SETELAH requireAuth, karena memakai req.user.
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return next(new AppError(403, 'AKSES_DITOLAK', 'Kamu tidak punya akses ke fitur ini'));
    }
    next();
  };
}

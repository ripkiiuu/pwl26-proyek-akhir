// Middleware validasi memakai skema Joi.
// Pemakaian di route: router.post('/', validate(skemaProduk), controller.tambah)
import { AppError } from '../utils/AppError.js';

export function validate(schema, sumber = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[sumber], {
      abortEarly: false, // kumpulkan semua kesalahan, bukan hanya yang pertama
      stripUnknown: true, // buang field yang tidak dikenal
    });

    if (error) {
      const details = error.details.map((d) => ({ field: d.path.join('.'), message: d.message }));
      return next(new AppError(400, 'VALIDASI_GAGAL', 'Data yang dikirim tidak valid', details));
    }

    if (sumber === 'body') req.body = value;
    else req.validated = value; // req.query tidak boleh ditimpa di Express 5
    next();
  };
}

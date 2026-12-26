// Aturan data untuk register dan login (dicek oleh middleware validate).
import Joi from 'joi';

// tlds: { allow: false } -> tidak mengecek daftar domain resmi, supaya email demo
// seperti admin@petalia.test tetap diterima (".test" bukan domain publik).
const email = Joi.string().trim().lowercase().email({ tlds: { allow: false } }).max(100).required().messages({
  'any.required': 'Email wajib diisi',
  'string.empty': 'Email wajib diisi',
  'string.email': 'Format email tidak valid',
  'string.max': 'Email maksimal 100 karakter',
});

export const registerSchema = Joi.object({
  nama: Joi.string().trim().min(2).max(100).required().messages({
    'any.required': 'Nama wajib diisi',
    'string.empty': 'Nama wajib diisi',
    'string.min': 'Nama minimal 2 karakter',
    'string.max': 'Nama maksimal 100 karakter',
  }),
  email,
  // bcrypt hanya membaca 72 byte pertama, jadi password dibatasi 72 karakter
  password: Joi.string().min(8).max(72).required().messages({
    'any.required': 'Password wajib diisi',
    'string.empty': 'Password wajib diisi',
    'string.min': 'Password minimal 8 karakter',
    'string.max': 'Password maksimal 72 karakter',
  }),
}).required();

export const loginSchema = Joi.object({
  email,
  password: Joi.string().required().messages({
    'any.required': 'Password wajib diisi',
    'string.empty': 'Password wajib diisi',
  }),
}).required();

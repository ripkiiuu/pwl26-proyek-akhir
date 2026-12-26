import Joi from 'joi';

const MAKS = 2147483647; // batas angka Int di database

const angka = (label, min) =>
  Joi.number().integer().min(min).max(MAKS).required().messages({
    'any.required': `${label} wajib diisi`,
    'number.base': `${label} harus berupa angka`,
    'number.integer': `${label} harus bilangan bulat`,
    'number.min': `${label} minimal ${min}`,
    'number.max': `${label} terlalu besar`,
  });

export const idSchema = Joi.object({
  id: angka('ID', 1),
});

export const querySchema = Joi.object({
  categoryId: Joi.number().integer().min(1).max(MAKS).messages({
    '*': 'categoryId harus berupa angka bulat positif',
  }),
  search: Joi.string().trim().allow('').max(150),
});

export const productSchema = Joi.object({
  nama: Joi.string().trim().max(150).required().messages({
    'any.required': 'Nama produk wajib diisi',
    'string.empty': 'Nama produk wajib diisi',
    'string.base': 'Nama produk harus berupa teks',
    'string.max': 'Nama produk maksimal 150 karakter',
  }),
  harga: angka('Harga', 1),
  stok: angka('Stok', 0),
  categoryId: angka('Kategori', 1),
}).required();

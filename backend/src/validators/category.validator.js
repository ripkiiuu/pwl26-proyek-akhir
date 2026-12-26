import Joi from 'joi';

export const idSchema = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    '*': 'ID harus berupa angka bulat positif',
  }),
});

export const categorySchema = Joi.object({
  nama: Joi.string().trim().max(100).required().messages({
    'any.required': 'Nama kategori wajib diisi',
    'string.empty': 'Nama kategori wajib diisi',
    'string.base': 'Nama kategori harus berupa teks',
    'string.max': 'Nama kategori maksimal 100 karakter',
  }),
}).required();

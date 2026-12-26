// Logika autentikasi: daftar akun, cek login, buat token JWT.
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

// Kolom yang boleh dikirim ke klien. Password (hash) TIDAK pernah ikut.
const kolomAman = { id: true, nama: true, email: true, role: true };

export async function register({ nama, email, password }) {
  const sudahAda = await prisma.user.findUnique({ where: { email } });
  if (sudahAda) {
    throw new AppError(409, 'EMAIL_SUDAH_TERDAFTAR', 'Email sudah terdaftar');
  }

  // Password disimpan sebagai hash bcrypt (cost 10), bukan teks asli.
  const hash = await bcrypt.hash(password, 10);

  // Role tidak diambil dari input. Semua akun baru otomatis CUSTOMER,
  // supaya orang tidak bisa mendaftar sebagai ADMIN.
  return prisma.user.create({
    data: { nama, email, password: hash, role: 'CUSTOMER' },
    select: kolomAman,
  });
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });

  // Pesan sengaja dibuat sama untuk "email tidak ada" dan "password salah",
  // supaya penyerang tidak bisa menebak email mana yang terdaftar.
  const cocok = user && (await bcrypt.compare(password, user.password));
  if (!cocok) {
    throw new AppError(401, 'LOGIN_GAGAL', 'Email atau password salah');
  }

  // Isi token: id user (sub) dan role. Token berlaku 1 hari.
  const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

  return {
    token,
    user: { id: user.id, nama: user.nama, email: user.email, role: user.role },
  };
}

export async function me(id) {
  const user = await prisma.user.findUnique({ where: { id }, select: kolomAman });
  if (!user) {
    throw new AppError(404, 'USER_TIDAK_DITEMUKAN', 'Akun tidak ditemukan');
  }
  return user;
}

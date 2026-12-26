// Satu fungsi untuk semua panggilan ke backend.
// - otomatis menambahkan token login (kalau ada)
// - kalau backend mengirim error, pesan error-nya dilempar supaya bisa ditampilkan di halaman
import { getToken, logout } from './auth.js';

const BASE_URL = import.meta.env.VITE_API_URL;

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Coba lagi nanti.');
  }

  if (res.status === 204) return null; // berhasil hapus, tidak ada isi

  const json = await res.json().catch(() => ({}));

  // Token kedaluwarsa/tidak valid: hapus status login supaya menu ikut berubah.
  if (res.status === 401 && token) logout();

  if (!res.ok) {
    const err = new Error(json.error?.message || 'Terjadi kesalahan');
    err.status = res.status;
    err.details = json.error?.details || [];
    throw err;
  }
  return json.data;
}

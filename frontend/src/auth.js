// Menyimpan status login di localStorage + ref() supaya tampilan ikut berubah.
// TODO (Rifqy): fungsi login/logout dipanggil dari halaman Login dan tombol Logout.
import { ref } from 'vue';

const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));

export function getToken() {
  return localStorage.getItem('token');
}

export function useAuth() {
  return { user };
}

export function simpanLogin(token, dataUser) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(dataUser));
  user.value = dataUser;
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  user.value = null;
}

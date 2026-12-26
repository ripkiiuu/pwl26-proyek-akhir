import { createRouter, createWebHistory } from 'vue-router';
import { useAuth } from '../auth.js';

import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import KatalogView from '../views/KatalogView.vue';
import PesanView from '../views/PesanView.vue';
import PesananSayaView from '../views/PesananSayaView.vue';
import AdminProdukView from '../views/AdminProdukView.vue';
import AdminPesananView from '../views/AdminPesananView.vue';
import NotFoundView from '../views/NotFoundView.vue';

// meta.role: halaman hanya untuk role tersebut. Tanpa meta.role = publik.
// meta.tamu: halaman khusus yang belum login (login/register).
const routes = [
  { path: '/', component: KatalogView },
  { path: '/login', component: LoginView, meta: { tamu: true } },
  { path: '/register', component: RegisterView, meta: { tamu: true } },
  { path: '/pesan', component: PesanView, meta: { role: 'CUSTOMER' } },
  { path: '/pesanan-saya', component: PesananSayaView, meta: { role: 'CUSTOMER' } },
  { path: '/admin/produk', component: AdminProdukView, meta: { role: 'ADMIN' } },
  { path: '/admin/pesanan', component: AdminPesananView, meta: { role: 'ADMIN' } },
  { path: '/:pathMatch(.*)*', component: NotFoundView },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Router guard: dijalankan sebelum pindah halaman.
// Catatan: ini hanya untuk kenyamanan tampilan. Keamanan sebenarnya tetap dicek di backend.
router.beforeEach((to) => {
  const { user } = useAuth();

  // Sudah login tapi membuka login/register -> arahkan ke halaman utama.
  if (to.meta.tamu && user.value) return '/';

  if (!to.meta.role) return true; // halaman publik

  // Belum login -> ke login, lalu kembali ke halaman ini setelah berhasil login.
  if (!user.value) return { path: '/login', query: { redirect: to.fullPath } };

  if (user.value.role !== to.meta.role) return '/'; // role tidak sesuai
  return true;
});

export default router;

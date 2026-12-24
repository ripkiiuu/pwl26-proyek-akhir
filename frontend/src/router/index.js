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
const routes = [
  { path: '/', component: KatalogView },
  { path: '/login', component: LoginView },
  { path: '/register', component: RegisterView },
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
  if (!to.meta.role) return true; // halaman publik
  if (!user.value) return '/login'; // belum login
  if (user.value.role !== to.meta.role) return '/'; // role tidak sesuai
  return true;
});

export default router;

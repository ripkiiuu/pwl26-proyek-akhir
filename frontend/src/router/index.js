import { createRouter, createWebHistory } from 'vue-router';
import { useAuth } from '../auth.js';

// Katalog di-load langsung agar LCP halaman utama cepat; halaman lain di-split per route.
import KatalogView from '../views/KatalogView.vue';

const LoginView = () => import('../views/LoginView.vue');
const RegisterView = () => import('../views/RegisterView.vue');
const PesanView = () => import('../views/PesanView.vue');
const PesananSayaView = () => import('../views/PesananSayaView.vue');
const AdminProdukView = () => import('../views/AdminProdukView.vue');
const AdminPesananView = () => import('../views/AdminPesananView.vue');
const NotFoundView = () => import('../views/NotFoundView.vue');

// meta.role: halaman hanya untuk role tersebut. Tanpa meta.role = publik.
// meta.tamu: halaman khusus yang belum login (login/register).
const routes = [
  { path: '/', component: KatalogView, meta: { title: 'Katalog Buket' } },
  { path: '/login', component: LoginView, meta: { tamu: true, title: 'Login' } },
  { path: '/register', component: RegisterView, meta: { tamu: true, title: 'Daftar Akun' } },
  { path: '/pesan', component: PesanView, meta: { role: 'CUSTOMER', title: 'Buat Pesanan' } },
  { path: '/pesanan-saya', component: PesananSayaView, meta: { role: 'CUSTOMER', title: 'Pesanan Saya' } },
  { path: '/admin/produk', component: AdminProdukView, meta: { role: 'ADMIN', title: 'Kelola Produk & Kategori' } },
  { path: '/admin/pesanan', component: AdminPesananView, meta: { role: 'ADMIN', title: 'Kelola Pesanan' } },
  { path: '/:pathMatch(.*)*', component: NotFoundView, meta: { title: 'Halaman Tidak Ditemukan' } },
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

// Perbarui judul tab browser di setiap perpindahan halaman (WCAG 2.4.2 Page Titled).
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | Petalia` : 'Petalia';
});

export default router;

// Pengujian end-to-end (E2E) alur utama customer di aplikasi Petalia:
// Katalog + filter -> Login (validasi + masuk) -> Buat Pesanan -> Pesanan Saya -> cek guard role.
// Request ke API di-mock secara stateful agar tes deterministik dan cepat dijalankan di CI.
import { test, expect } from '@playwright/test';

function buatMockApi() {
  const categories = [
    { id: 1, nama: 'Buket Bunga' },
    { id: 2, nama: 'Buket Wisuda' },
  ];
  const products = [
    { id: 1, nama: 'Buket Mawar Merah', harga: 150000, stok: 10, categoryId: 1, category: categories[0] },
    { id: 2, nama: 'Buket Wisuda Mini', harga: 50000, stok: 20, categoryId: 2, category: categories[1] },
  ];
  const orders = [];
  const demoUser = { id: 2, nama: 'Customer Demo', email: 'customer@petalia.test', role: 'CUSTOMER' };

  return async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.replace(/^.*\/api/, '');
    const method = req.method();

    const json = (status, payload) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(payload),
      });

    if (method === 'GET' && path === '/categories') {
      return json(200, { data: categories });
    }

    if (method === 'GET' && path === '/products') {
      const catId = Number(url.searchParams.get('categoryId') || 0);
      const search = (url.searchParams.get('search') || '').toLowerCase();
      const filtered = products.filter((p) => {
        if (catId && p.categoryId !== catId) return false;
        if (search && !p.nama.toLowerCase().includes(search)) return false;
        return true;
      });
      return json(200, { data: filtered });
    }

    if (method === 'POST' && path === '/auth/login') {
      const body = req.postDataJSON();
      if (body.email === demoUser.email && body.password === 'Customer123!') {
        return json(200, { data: { token: 'token-e2e-customer', user: demoUser } });
      }
      return json(401, { error: { code: 'LOGIN_GAGAL', message: 'Email atau password salah' } });
    }

    if (method === 'POST' && path === '/orders') {
      if (req.headers().authorization !== 'Bearer token-e2e-customer') {
        return json(401, { error: { code: 'TOKEN_DIPERLUKAN', message: 'Silakan login terlebih dahulu' } });
      }
      const { items } = req.postDataJSON();
      let total = 0;
      const orderItems = items.map(({ productId, qty }) => {
        const produk = products.find((p) => p.id === productId);
        produk.stok -= qty;
        total += produk.harga * qty;
        return { productId, qty, harga: produk.harga, product: { id: produk.id, nama: produk.nama } };
      });
      const order = {
        id: orders.length + 1,
        userId: demoUser.id,
        total,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        items: orderItems,
      };
      orders.unshift(order);
      return json(201, { data: order });
    }

    if (method === 'GET' && path === '/orders/me') {
      if (req.headers().authorization !== 'Bearer token-e2e-customer') {
        return json(401, { error: { code: 'TOKEN_DIPERLUKAN', message: 'Silakan login terlebih dahulu' } });
      }
      return json(200, { data: orders });
    }

    return json(404, { error: { code: 'ROUTE_TIDAK_DITEMUKAN', message: `Route ${method} ${path} tidak ada` } });
  };
}

test('alur utama customer: lihat katalog, filter, login, checkout, dan cek pesanan saya', async ({ page }) => {
  await page.route('**/api/**', buatMockApi());

  // 1. Katalog tampil tanpa login + filter kategori bekerja
  await page.goto('/');
  await expect(page).toHaveTitle('Katalog Buket | Petalia');
  await expect(page.getByRole('heading', { level: 1, name: 'Katalog Buket' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Buket Mawar Merah' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Buket Wisuda Mini' })).toBeVisible();

  await page.getByLabel('Kategori').selectOption('2');
  await expect(page.getByRole('heading', { level: 2, name: 'Buket Wisuda Mini' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Buket Mawar Merah' })).toHaveCount(0);

  // 2. Login: cek validasi form kosong lalu masuk sebagai customer
  await page.getByRole('link', { name: 'Login' }).click();
  await expect(page).toHaveTitle('Login | Petalia');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('alert')).toHaveText('Email wajib diisi');

  await page.getByLabel('Email').fill('customer@petalia.test');
  await page.getByLabel('Password').fill('Customer123!');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByRole('link', { name: 'Pesan', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Logout \(Customer Demo\)/ })).toBeVisible();

  // 3. Buat pesanan (checkout) dan pastikan stok berkurang
  await page.getByRole('link', { name: 'Pesan', exact: true }).click();
  await expect(page).toHaveTitle('Buat Pesanan | Petalia');
  await page.getByLabel('Jumlah Buket Mawar Merah').fill('2');
  await expect(page.getByText('Total: Rp 300.000')).toBeVisible();

  await page.getByRole('button', { name: 'Pesan Sekarang' }).click();
  await expect(page.getByRole('status')).toContainText('Pesanan #1 berhasil dibuat, total Rp 300.000.');
  await expect(page.locator('tr', { hasText: 'Buket Mawar Merah' })).toContainText('8');

  // 4. Cek halaman Pesanan Saya menampilkan pesanan baru
  await page.getByRole('link', { name: 'Lihat pesanan saya' }).click();
  await expect(page).toHaveTitle('Pesanan Saya | Petalia');
  await expect(page.getByRole('heading', { level: 2, name: 'Pesanan #1' })).toBeVisible();
  await expect(page.getByText('Buket Mawar Merah × 2 = Rp 300.000')).toBeVisible();
  await expect(page.getByText('Diproses')).toBeVisible();

  // 5. Router guard: customer tidak boleh mengakses halaman admin
  await page.goto('/admin/produk');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Katalog Buket' })).toBeVisible();
});

test('aksesibilitas dasar: skip link tersedia dan halaman 404 tampil jelas', async ({ page }) => {
  await page.route('**/api/**', buatMockApi());

  await page.goto('/');
  await expect(page.locator('a.skip-link[href="#konten-utama"]')).toBeAttached();
  await expect(page.locator('main#konten-utama')).toBeVisible();

  await page.goto('/halaman-tidak-ada');
  await expect(page).toHaveTitle('Halaman Tidak Ditemukan | Petalia');
  await expect(page.getByRole('heading', { level: 1, name: 'Halaman tidak ditemukan' })).toBeVisible();
});

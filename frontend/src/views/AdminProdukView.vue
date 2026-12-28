<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api.js';

const produk = ref([]);
const kategori = ref([]);
const loading = ref(true);
const menyimpan = ref(false);
const errorMuat = ref('');
const errorProduk = ref('');
const errorKategori = ref('');

const formKosong = () => ({ nama: '', harga: '', stok: '', categoryId: '' });
const form = ref(formKosong());
const editId = ref(null); // null = tambah, berisi angka = ubah

const namaKategori = ref('');
const editKategoriId = ref(null);

const rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID');

// Gabungkan pesan validasi dari backend menjadi satu kalimat.
const pesanError = (err) =>
  err.details?.length ? err.details.map((d) => d.message).join(', ') : err.message;

async function muatData() {
  errorMuat.value = '';
  try {
    [produk.value, kategori.value] = await Promise.all([api('/products'), api('/categories')]);
  } catch (err) {
    errorMuat.value = err.message;
  } finally {
    loading.value = false;
  }
}

function resetProduk() {
  form.value = formKosong();
  editId.value = null;
  errorProduk.value = '';
}

function ubahProduk(p) {
  editId.value = p.id;
  form.value = { nama: p.nama, harga: p.harga, stok: p.stok, categoryId: p.categoryId };
  errorProduk.value = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function simpanProduk() {
  errorProduk.value = '';
  const { nama, harga, stok, categoryId } = form.value;

  // Validasi di frontend (backend tetap memeriksa lagi)
  if (!nama.trim()) return (errorProduk.value = 'Nama produk wajib diisi');
  if (!Number.isInteger(harga) || harga < 1) return (errorProduk.value = 'Harga harus angka bulat minimal 1');
  if (!Number.isInteger(stok) || stok < 0) return (errorProduk.value = 'Stok harus angka bulat minimal 0');
  if (!categoryId) return (errorProduk.value = 'Pilih kategori');

  menyimpan.value = true;
  try {
    const path = editId.value ? `/products/${editId.value}` : '/products';
    await api(path, { method: editId.value ? 'PUT' : 'POST', body: form.value });
    resetProduk();
    await muatData();
  } catch (err) {
    errorProduk.value = pesanError(err);
  } finally {
    menyimpan.value = false;
  }
}

async function hapusProduk(p) {
  if (!confirm(`Hapus produk "${p.nama}"?`)) return;
  errorProduk.value = '';
  try {
    await api(`/products/${p.id}`, { method: 'DELETE' });
    if (editId.value === p.id) resetProduk();
    await muatData();
  } catch (err) {
    errorProduk.value = pesanError(err);
  }
}

function resetKategori() {
  namaKategori.value = '';
  editKategoriId.value = null;
  errorKategori.value = '';
}

function ubahKategori(k) {
  editKategoriId.value = k.id;
  namaKategori.value = k.nama;
  errorKategori.value = '';
}

async function simpanKategori() {
  errorKategori.value = '';
  if (!namaKategori.value.trim()) return (errorKategori.value = 'Nama kategori wajib diisi');

  menyimpan.value = true;
  try {
    const id = editKategoriId.value;
    await api(id ? `/categories/${id}` : '/categories', {
      method: id ? 'PUT' : 'POST',
      body: { nama: namaKategori.value },
    });
    resetKategori();
    await muatData();
  } catch (err) {
    errorKategori.value = pesanError(err);
  } finally {
    menyimpan.value = false;
  }
}

async function hapusKategori(k) {
  if (!confirm(`Hapus kategori "${k.nama}"?`)) return;
  errorKategori.value = '';
  try {
    await api(`/categories/${k.id}`, { method: 'DELETE' });
    if (editKategoriId.value === k.id) resetKategori();
    await muatData();
  } catch (err) {
    errorKategori.value = pesanError(err);
  }
}

onMounted(muatData);
</script>

<template>
  <section>
    <h1>Kelola Produk & Kategori</h1>

    <p v-if="loading">Memuat data...</p>
    <div v-else-if="errorMuat">
      <p class="error" role="alert">{{ errorMuat }}</p>
      <button type="button" @click="muatData">Coba lagi</button>
    </div>

    <template v-else>
      <h2>{{ editId ? 'Ubah Produk' : 'Tambah Produk' }}</h2>
      <form class="card" novalidate @submit.prevent="simpanProduk">
        <div class="field">
          <label for="produk-nama">Nama</label>
          <input id="produk-nama" v-model="form.nama" maxlength="150" required />
        </div>
        <div class="field">
          <label for="produk-harga">Harga</label>
          <input id="produk-harga" v-model.number="form.harga" type="number" min="1" required />
        </div>
        <div class="field">
          <label for="produk-stok">Stok</label>
          <input id="produk-stok" v-model.number="form.stok" type="number" min="0" required />
        </div>
        <div class="field">
          <label for="produk-kategori">Kategori</label>
          <select id="produk-kategori" v-model="form.categoryId" required>
            <option value="" disabled>Pilih kategori</option>
            <option v-for="k in kategori" :key="k.id" :value="k.id">{{ k.nama }}</option>
          </select>
        </div>
        <p v-if="errorProduk" class="error" role="alert">{{ errorProduk }}</p>
        <button type="submit" :disabled="menyimpan">{{ editId ? 'Simpan' : 'Tambah' }}</button>
        <button v-if="editId" type="button" class="link" @click="resetProduk">Batal</button>
      </form>

      <h2>Daftar Produk</h2>
      <p v-if="produk.length === 0" class="muted">Belum ada produk.</p>
      <table v-else>
        <caption class="visually-hidden">Daftar produk buket</caption>
        <thead>
          <tr><th scope="col">Nama</th><th scope="col">Kategori</th><th scope="col">Harga</th><th scope="col">Stok</th><th scope="col">Aksi</th></tr>
        </thead>
        <tbody>
          <tr v-for="p in produk" :key="p.id">
            <td>{{ p.nama }}</td>
            <td>{{ p.category.nama }}</td>
            <td>{{ rupiah(p.harga) }}</td>
            <td>Stok: {{ p.stok }}</td>
            <td>
              <button type="button" :aria-label="`Ubah ${p.nama}`" @click="ubahProduk(p)">Ubah</button>
              <button type="button" :aria-label="`Hapus ${p.nama}`" @click="hapusProduk(p)">Hapus</button>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>{{ editKategoriId ? 'Ubah Kategori' : 'Tambah Kategori' }}</h2>
      <form class="card" novalidate @submit.prevent="simpanKategori">
        <div class="field">
          <label for="kategori-nama">Nama kategori</label>
          <input id="kategori-nama" v-model="namaKategori" maxlength="100" required />
        </div>
        <p v-if="errorKategori" class="error" role="alert">{{ errorKategori }}</p>
        <button type="submit" :disabled="menyimpan">{{ editKategoriId ? 'Simpan' : 'Tambah' }}</button>
        <button v-if="editKategoriId" type="button" class="link" @click="resetKategori">Batal</button>
      </form>

      <p v-if="kategori.length === 0" class="muted">Belum ada kategori.</p>
      <table v-else>
        <caption class="visually-hidden">Daftar kategori produk</caption>
        <thead>
          <tr><th scope="col">Nama Kategori</th><th scope="col">Aksi</th></tr>
        </thead>
        <tbody>
          <tr v-for="k in kategori" :key="k.id">
            <td>{{ k.nama }}</td>
            <td>
              <button type="button" :aria-label="`Ubah kategori ${k.nama}`" @click="ubahKategori(k)">Ubah</button>
              <button type="button" :aria-label="`Hapus kategori ${k.nama}`" @click="hapusKategori(k)">Hapus</button>
            </td>
          </tr>
        </tbody>
      </table>
    </template>
  </section>
</template>

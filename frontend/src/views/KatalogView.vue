<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api.js';

const produk = ref([]);
const kategori = ref([]);
const categoryId = ref('');
const search = ref('');
const loading = ref(true);
const error = ref('');

const rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID');

async function muatProduk() {
  loading.value = true;
  error.value = '';
  try {
    const query = new URLSearchParams();
    if (categoryId.value) query.set('categoryId', categoryId.value);
    if (search.value.trim()) query.set('search', search.value.trim());
    produk.value = await api(`/products?${query}`);
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function muatKategori() {
  try {
    kategori.value = await api('/categories');
  } catch (err) {
    error.value = err.message;
  }
}

onMounted(async () => {
  await Promise.all([muatProduk(), muatKategori()]);
});
</script>

<template>
  <section>
    <h1>Katalog Buket</h1>

    <form @submit.prevent="muatProduk">
      <div class="field">
        <label for="filter-kategori">Kategori</label>
        <select id="filter-kategori" v-model="categoryId" @change="muatProduk">
          <option value="">Semua kategori</option>
          <option v-for="k in kategori" :key="k.id" :value="k.id">{{ k.nama }}</option>
        </select>
      </div>
      <div class="field">
        <label for="cari-produk">Cari produk</label>
        <input id="cari-produk" v-model="search" type="search" maxlength="150" placeholder="Nama buket" />
      </div>
      <button type="submit" :disabled="loading">Cari</button>
    </form>

    <p v-if="loading">Memuat produk...</p>
    <div v-else-if="error">
      <p class="error" role="alert">{{ error }}</p>
      <button type="button" @click="muatProduk">Coba lagi</button>
    </div>
    <p v-else-if="produk.length === 0" class="muted">Belum ada produk yang cocok.</p>
    <div v-else class="grid">
      <article v-for="p in produk" :key="p.id" class="card">
        <h2>{{ p.nama }}</h2>
        <p class="muted">{{ p.category.nama }}</p>
        <p><strong>{{ rupiah(p.harga) }}</strong></p>
        <p>{{ p.stok > 0 ? `Stok: ${p.stok}` : 'Stok habis' }}</p>
      </article>
    </div>
  </section>
</template>

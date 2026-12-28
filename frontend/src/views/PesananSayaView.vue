<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api.js';

const pesanan = ref([]);
const loading = ref(true);
const error = ref('');

const rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID');
const tanggal = (iso) =>
  new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

async function muat() {
  loading.value = true;
  error.value = '';
  try {
    pesanan.value = await api('/orders/me');
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

onMounted(muat);
</script>

<template>
  <section>
    <h1>Pesanan Saya</h1>

    <p v-if="loading">Memuat pesanan...</p>
    <div v-else-if="error">
      <p class="error" role="alert">{{ error }}</p>
      <button type="button" @click="muat">Coba lagi</button>
    </div>
    <div v-else-if="pesanan.length === 0" class="card">
      <p class="muted">Kamu belum punya pesanan.</p>
      <RouterLink to="/pesan">Buat pesanan pertama</RouterLink>
    </div>

    <div v-else class="daftar-pesanan">
      <article v-for="o in pesanan" :key="o.id" class="card">
        <header class="kepala-pesanan">
          <h2>Pesanan #{{ o.id }}</h2>
          <span :class="['status', o.status === 'SELESAI' ? 'status-selesai' : 'status-pending']">
            {{ o.status === 'SELESAI' ? 'Selesai' : 'Diproses' }}
          </span>
        </header>
        <p class="muted">{{ tanggal(o.createdAt) }}</p>
        <ul>
          <li v-for="i in o.items" :key="i.productId">
            {{ i.product.nama }} × {{ i.qty }} = {{ rupiah(i.harga * i.qty) }}
          </li>
        </ul>
        <p><strong>Total: {{ rupiah(o.total) }}</strong></p>
      </article>
    </div>
  </section>
</template>

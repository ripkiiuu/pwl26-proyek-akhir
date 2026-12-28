<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api.js';

const pesanan = ref([]);
const filter = ref('');
const loading = ref(true);
const error = ref('');
const errorAksi = ref('');
const memproses = ref(null);

const rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID');
const tanggal = (iso) =>
  new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

async function muat() {
  loading.value = true;
  error.value = '';
  try {
    const query = filter.value ? `?status=${filter.value}` : '';
    pesanan.value = await api(`/orders${query}`);
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function ubahStatus(o, status) {
  errorAksi.value = '';
  memproses.value = o.id;
  try {
    const hasil = await api(`/orders/${o.id}/status`, { method: 'PATCH', body: { status } });
    if (filter.value) await muat();
    else Object.assign(o, hasil);
  } catch (err) {
    errorAksi.value = `Pesanan #${o.id}: ${err.message}`;
  } finally {
    memproses.value = null;
  }
}

onMounted(muat);
</script>

<template>
  <section>
    <h1>Kelola Pesanan</h1>

    <div class="field filter">
      <label for="filter-status">Tampilkan</label>
      <select id="filter-status" v-model="filter" @change="muat">
        <option value="">Semua pesanan</option>
        <option value="PENDING">Belum selesai</option>
        <option value="SELESAI">Selesai</option>
      </select>
    </div>

    <p v-if="errorAksi" class="error" role="alert">{{ errorAksi }}</p>

    <p v-if="loading">Memuat pesanan...</p>
    <div v-else-if="error">
      <p class="error" role="alert">{{ error }}</p>
      <button type="button" @click="muat">Coba lagi</button>
    </div>
    <p v-else-if="pesanan.length === 0" class="muted">Tidak ada pesanan.</p>

    <table v-else>
      <caption class="visually-hidden">Daftar semua pesanan pelanggan</caption>
      <thead>
        <tr>
          <th scope="col">No.</th>
          <th scope="col">Pemesan</th>
          <th scope="col">Isi Pesanan</th>
          <th scope="col">Total</th>
          <th scope="col">Status</th>
          <th scope="col">Aksi</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="o in pesanan" :key="o.id">
          <td>#{{ o.id }}<br /><span class="muted">{{ tanggal(o.createdAt) }}</span></td>
          <td>{{ o.user.nama }}<br /><span class="muted">{{ o.user.email }}</span></td>
          <td>
            <div v-for="i in o.items" :key="i.productId">{{ i.product.nama }} × {{ i.qty }}</div>
          </td>
          <td>{{ rupiah(o.total) }}</td>
          <td>
            <span :class="['status', o.status === 'SELESAI' ? 'status-selesai' : 'status-pending']">
              {{ o.status === 'SELESAI' ? 'Selesai' : 'Diproses' }}
            </span>
          </td>
          <td>
            <button
              v-if="o.status === 'PENDING'"
              type="button"
              :disabled="memproses === o.id"
              :aria-label="`Tandai Selesai pesanan #${o.id}`"
              @click="ubahStatus(o, 'SELESAI')"
            >
              {{ memproses === o.id ? 'Menyimpan...' : 'Tandai Selesai' }}
            </button>
            <button
              v-else
              type="button"
              class="link"
              :disabled="memproses === o.id"
              :aria-label="`Batalkan selesai pesanan #${o.id}`"
              @click="ubahStatus(o, 'PENDING')"
            >
              Batalkan selesai
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

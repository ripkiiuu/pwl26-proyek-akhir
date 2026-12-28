<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../api.js';

const produk = ref([]);
const jumlah = ref({}); // { [productId]: qty }
const loading = ref(true);
const errorMuat = ref('');
const mengirim = ref(false);
const errorPesan = ref('');
const pesananBaru = ref(null);

const rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID');

async function muatProduk() {
  loading.value = true;
  errorMuat.value = '';
  try {
    produk.value = await api('/products');
  } catch (err) {
    errorMuat.value = err.message;
  } finally {
    loading.value = false;
  }
}

// Produk yang jumlahnya lebih dari 0 = isi pesanan.
const dipilih = computed(() =>
  produk.value
    .filter((p) => jumlah.value[p.id] > 0)
    .map((p) => ({ ...p, qty: jumlah.value[p.id] })),
);

// Total ini hanya perkiraan untuk tampilan. Total resmi dihitung ulang di backend.
const total = computed(() => dipilih.value.reduce((t, p) => t + p.harga * p.qty, 0));

async function pesan() {
  errorPesan.value = '';
  pesananBaru.value = null;

  if (dipilih.value.length === 0) return (errorPesan.value = 'Pilih minimal satu produk');
  const salah = dipilih.value.find((p) => !Number.isInteger(p.qty) || p.qty > p.stok);
  if (salah) return (errorPesan.value = `Jumlah "${salah.nama}" melebihi stok (${salah.stok})`);

  mengirim.value = true;
  try {
    pesananBaru.value = await api('/orders', {
      method: 'POST',
      body: { items: dipilih.value.map((p) => ({ productId: p.id, qty: p.qty })) },
    });
    jumlah.value = {};
    await muatProduk(); // stok sudah berubah, muat ulang
  } catch (err) {
    errorPesan.value = err.details?.length ? err.details.map((d) => d.message).join(', ') : err.message;
  } finally {
    mengirim.value = false;
  }
}

onMounted(muatProduk);
</script>

<template>
  <section>
    <h1>Buat Pesanan</h1>

    <div v-if="pesananBaru" class="card sukses" role="status">
      Pesanan #{{ pesananBaru.id }} berhasil dibuat, total {{ rupiah(pesananBaru.total) }}.
      <RouterLink to="/pesanan-saya">Lihat pesanan saya</RouterLink>
    </div>

    <p v-if="loading">Memuat produk...</p>
    <div v-else-if="errorMuat">
      <p class="error" role="alert">{{ errorMuat }}</p>
      <button type="button" @click="muatProduk">Coba lagi</button>
    </div>
    <p v-else-if="produk.length === 0" class="muted">Belum ada produk yang bisa dipesan.</p>

    <form v-else novalidate @submit.prevent="pesan">
      <table>
        <caption class="visually-hidden">Daftar produk buket untuk dipesan</caption>
        <thead>
          <tr><th scope="col">Produk</th><th scope="col">Harga</th><th scope="col">Stok</th><th scope="col">Jumlah</th></tr>
        </thead>
        <tbody>
          <tr v-for="p in produk" :key="p.id">
            <td>{{ p.nama }} <span class="muted">({{ p.category.nama }})</span></td>
            <td>{{ rupiah(p.harga) }}</td>
            <td>{{ p.stok > 0 ? p.stok : 'Habis' }}</td>
            <td>
              <input
                v-model.number="jumlah[p.id]"
                type="number"
                min="0"
                :max="p.stok"
                :disabled="p.stok === 0"
                :aria-label="`Jumlah ${p.nama}`"
                placeholder="0"
              />
            </td>
          </tr>
        </tbody>
      </table>

      <div class="card ringkasan">
        <p v-if="dipilih.length === 0" class="muted">Belum ada produk yang dipilih.</p>
        <ul v-else>
          <li v-for="p in dipilih" :key="p.id">{{ p.nama }} × {{ p.qty }} = {{ rupiah(p.harga * p.qty) }}</li>
        </ul>
        <p><strong>Total: {{ rupiah(total) }}</strong></p>
        <p v-if="errorPesan" class="error" role="alert">{{ errorPesan }}</p>
        <button type="submit" :disabled="mengirim">{{ mengirim ? 'Memproses...' : 'Pesan Sekarang' }}</button>
      </div>
    </form>
  </section>
</template>

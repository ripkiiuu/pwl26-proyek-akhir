<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../api.js';
import { simpanLogin } from '../auth.js';

const route = useRoute();
const router = useRouter();

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');

async function masuk() {
  error.value = '';

  // Validasi di frontend (backend tetap memeriksa lagi)
  if (!email.value.trim()) return (error.value = 'Email wajib diisi');
  if (!password.value) return (error.value = 'Password wajib diisi');

  loading.value = true;
  try {
    const data = await api('/auth/login', {
      method: 'POST',
      body: { email: email.value.trim(), password: password.value },
    });
    simpanLogin(data.token, data.user);

    // Kembali ke halaman yang tadi diminta (kalau ada), atau ke halaman utama sesuai role.
    const tujuan = route.query.redirect || (data.user.role === 'ADMIN' ? '/admin/produk' : '/');
    router.push(tujuan);
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="auth">
    <h1>Login</h1>

    <p v-if="route.query.daftar" class="sukses">Akun berhasil dibuat. Silakan login.</p>

    <form class="card" novalidate @submit.prevent="masuk">
      <div class="field">
        <label for="login-email">Email</label>
        <input id="login-email" v-model="email" type="email" autocomplete="email" required />
      </div>
      <div class="field">
        <label for="login-password">Password</label>
        <input id="login-password" v-model="password" type="password" autocomplete="current-password" required />
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button type="submit" :disabled="loading">{{ loading ? 'Memproses...' : 'Login' }}</button>
    </form>

    <p class="muted">Belum punya akun? <RouterLink to="/register">Daftar di sini</RouterLink></p>
  </section>
</template>

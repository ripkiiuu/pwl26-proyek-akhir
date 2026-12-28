<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../api.js';

const router = useRouter();

const form = ref({ nama: '', email: '', password: '', ulangi: '' });
const loading = ref(false);
const error = ref('');

// Validasi di frontend: mengembalikan pesan error pertama, atau '' kalau aman.
function cekForm() {
  const { nama, email, password, ulangi } = form.value;
  if (nama.trim().length < 2) return 'Nama minimal 2 karakter';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Format email tidak valid';
  if (password.length < 8) return 'Password minimal 8 karakter';
  if (password.length > 72) return 'Password maksimal 72 karakter';
  if (password !== ulangi) return 'Ulangi password tidak sama';
  return '';
}

async function daftar() {
  error.value = cekForm();
  if (error.value) return;

  loading.value = true;
  try {
    const { nama, email, password } = form.value;
    await api('/auth/register', {
      method: 'POST',
      body: { nama: nama.trim(), email: email.trim(), password },
    });
    router.push({ path: '/login', query: { daftar: '1' } });
  } catch (err) {
    // Kalau backend mengirim beberapa pesan validasi, gabungkan.
    error.value = err.details?.length ? err.details.map((d) => d.message).join(', ') : err.message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="auth">
    <h1>Daftar Akun</h1>

    <form class="card" novalidate @submit.prevent="daftar">
      <div class="field">
        <label for="register-nama">Nama</label>
        <input id="register-nama" v-model="form.nama" maxlength="100" autocomplete="name" required />
      </div>
      <div class="field">
        <label for="register-email">Email</label>
        <input id="register-email" v-model="form.email" type="email" maxlength="100" autocomplete="email" required />
      </div>
      <div class="field">
        <label for="register-password">Password</label>
        <span id="register-password-hint" class="muted field-hint">Minimal 8 karakter</span>
        <input
          id="register-password"
          v-model="form.password"
          type="password"
          autocomplete="new-password"
          aria-describedby="register-password-hint"
          required
        />
      </div>
      <div class="field">
        <label for="register-ulangi">Ulangi password</label>
        <input id="register-ulangi" v-model="form.ulangi" type="password" autocomplete="new-password" required />
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button type="submit" :disabled="loading">{{ loading ? 'Memproses...' : 'Daftar' }}</button>
    </form>

    <p class="muted">Sudah punya akun? <RouterLink to="/login">Login</RouterLink></p>
  </section>
</template>

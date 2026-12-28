<script setup>
import { useRouter } from 'vue-router';
import { useAuth, logout } from './auth.js';

const { user } = useAuth();
const router = useRouter();

function keluar() {
  logout();
  router.push('/login');
}
</script>

<template>
  <a href="#konten-utama" class="skip-link visually-hidden">Lewati ke konten utama</a>
  <header class="nav">
    <RouterLink to="/" class="brand">Petalia</RouterLink>
    <nav aria-label="Utama">
      <RouterLink to="/">Katalog</RouterLink>
      <template v-if="user?.role === 'CUSTOMER'">
        <RouterLink to="/pesan">Pesan</RouterLink>
        <RouterLink to="/pesanan-saya">Pesanan Saya</RouterLink>
      </template>
      <template v-if="user?.role === 'ADMIN'">
        <RouterLink to="/admin/produk">Kelola Produk</RouterLink>
        <RouterLink to="/admin/pesanan">Kelola Pesanan</RouterLink>
      </template>
      <RouterLink v-if="!user" to="/login">Login</RouterLink>
      <button v-else type="button" class="link" @click="keluar">Logout ({{ user.nama }})</button>
    </nav>
  </header>

  <main id="konten-utama" class="container">
    <RouterView />
  </main>
</template>

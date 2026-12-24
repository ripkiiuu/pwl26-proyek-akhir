// Titik masuk: cek konfigurasi wajib, lalu jalankan server.
import 'dotenv/config';
import { app } from './app.js';

for (const nama of ['DATABASE_URL', 'JWT_SECRET']) {
  if (!process.env[nama]) {
    console.error(`Environment variable ${nama} belum diisi. Salin .env.example menjadi .env.`);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API berjalan di http://localhost:${PORT}`);
});

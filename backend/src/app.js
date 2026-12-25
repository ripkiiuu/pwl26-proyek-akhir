// Menyusun aplikasi Express: middleware umum -> routes -> 404 -> errorHandler.
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import categoryRoutes from './routes/category.routes.js';
import productRoutes from './routes/product.routes.js';

export const app = express();

app.use(helmet()); // header keamanan (Materi 10)
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') ?? '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ data: { status: 'ok' } });
});

// TODO: daftarkan routes di sini saat modulnya sudah dibuat, misalnya:
// app.use('/api/auth', authRoutes);         // Rifqy
app.use('/api/categories', categoryRoutes); // Ade
app.use('/api/products', productRoutes); // Ade
// app.use('/api/orders', orderRoutes);       // Rifqy (checkout) + Sri (daftar/status)

app.use(notFound);
app.use(errorHandler); // harus paling akhir

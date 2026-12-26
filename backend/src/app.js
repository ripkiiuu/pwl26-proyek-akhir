// Menyusun aplikasi Express: middleware umum -> routes -> 404 -> errorHandler.
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import categoryRoutes from './routes/category.routes.js';
import productRoutes from './routes/product.routes.js';
import orderRoutes from './routes/order.routes.js';

export const app = express();

// Di Railway, request lewat 1 proxy. Ini supaya rate limit membaca IP asli pengguna.
app.set('trust proxy', 1);

app.use(helmet()); // header keamanan (Materi 10)
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') ?? '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ data: { status: 'ok' } });
});

app.use('/api/auth', authRoutes); // Rifqy
app.use('/api/categories', categoryRoutes); // Ade
app.use('/api/products', productRoutes); // Ade
app.use('/api/orders', orderRoutes); // Rifqy (checkout) + Sri (daftar/status)

app.use(notFound);
app.use(errorHandler); // harus paling akhir

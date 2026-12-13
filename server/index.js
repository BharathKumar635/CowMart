import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import medicineRoutes from './routes/medicineRoutes.js';
import productRoutes from './routes/productRoutes.js';
import milkProductRoutes from './routes/milkProductRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  })
);

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'CowMart API',
  });
});

app.use('/api/medicines', medicineRoutes);
app.use('/api/products', productRoutes);
app.use('/api/milk-products', milkProductRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    message: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 5055;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`CowMart server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
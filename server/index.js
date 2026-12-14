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

// Allow one or more comma-separated frontend origins (defaults to Vite dev server)
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
  })
);

app.use(express.json());

// Health check endpoint for verifying server availability
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'CowMart API',
  });
});

// Feature API routes
app.use('/api/medicines', medicineRoutes);
app.use('/api/products', productRoutes);
app.use('/api/milk-products', milkProductRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Return JSON for unknown API routes instead of HTML 404
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// Central error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 5055;

// Connect to MongoDB before accepting HTTP traffic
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

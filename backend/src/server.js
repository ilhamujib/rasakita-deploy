const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const pool = require('./config/db');
const apiRoutes = require('./routes/apiRoutes');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || true,
    credentials: true
  })
);
app.use(express.json());

// Health check
app.get('/api/v1/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.status(200).json({
      status: 'success',
      message: 'Server RasaKita dan koneksi MySQL aktif.'
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      message: 'Koneksi basis data gagal.'
    });
  }
});

// Mount seluruh endpoint REST API /api/v1
app.use('/api/v1', apiRoutes);

// Handler 404
app.use((req, res) => {
  return res.status(404).json({
    status: 'error',
    code: 'NOT_FOUND',
    message: 'Endpoint tidak ditemukan.'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  return res.status(500).json({
    status: 'error',
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Terjadi kesalahan pada server.'
  });
});

app.listen(PORT, () => {
  console.log(`Server backend RasaKita berjalan di http://localhost:${PORT}`);
});

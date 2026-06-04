// src/server.js
require('dotenv').config();

const express     = require('express');
const cors        = require('cors');
const helmet      = require('helmet');
const morgan      = require('morgan');
const rateLimit   = require('express-rate-limit');
const path        = require('path');
const { sequelize } = require('./models');
const routes      = require('./routes');

const app  = express();
const PORT = process.env.PORT || 3000;

// ============================
//  SECURITY
// ============================
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // izinkan static file (gambar) lintas origin
}));

// ============================
//  CORS
// ============================
const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').map(o => o.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      cb(null, true);
    } else {
      cb(new Error(`CORS: origin ${origin} tidak diizinkan`));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ============================
//  RATE LIMITING
// ============================
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Terlalu banyak permintaan. Silakan coba lagi nanti.' },
});
// Rate limit lebih ketat untuk pengiriman pengaduan
const pengaduanLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Terlalu banyak pengaduan dikirim. Silakan tunggu 1 jam.' },
});
app.use('/api', limiter);
app.use('/api/pengaduan', pengaduanLimiter);

// ============================
//  BODY PARSING
// ============================
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// ============================
//  LOGGING
// ============================
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ============================
//  STATIC FILES (uploads)
// ============================
const uploadPath = path.resolve(process.env.UPLOAD_PATH || './uploads');
app.use('/uploads', express.static(uploadPath));

// ============================
//  HEALTH CHECK
// ============================
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Backend API Desa Dawuan Barat',
    env: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ============================
//  API ROUTES
// ============================
app.use('/api', routes);

// ============================
//  404 HANDLER
// ============================
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan.' });
});

// ============================
//  GLOBAL ERROR HANDLER
// ============================
app.use((err, _req, res, _next) => {
  console.error('❌ Server error:', err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Terjadi kesalahan server.' : err.message,
  });
});

// ============================
//  START
// ============================
(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Koneksi database berhasil');
    // sync tanpa force agar data tidak hilang saat restart
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('✅ Model tersinkronisasi');
    app.listen(PORT, () => {
      console.log(`\n🚀 Server berjalan di http://localhost:${PORT}`);
      console.log(`📡 API: http://localhost:${PORT}/api`);
      console.log(`❤️  Health: http://localhost:${PORT}/health\n`);
    });
  } catch (err) {
    console.error('❌ Gagal memulai server:', err);
    process.exit(1);
  }
})();

module.exports = app;

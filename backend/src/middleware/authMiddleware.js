const path = require('path');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('Variabel lingkungan JWT_SECRET wajib diisi di backend/.env');
}

/**
 * Pembatasan percobaan login gagal (brute-force protection) sesuai Bab 7.3
 */
const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 30, // cukup longgar untuk demo presentasi, namun tetap aktif membatasi brute force
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    code: 'TOO_MANY_REQUESTS',
    message: 'Terlalu banyak percobaan login. Silakan coba lagi beberapa saat.'
  }
});

/**
 * Middleware autentikasi JWT (mendukung header Bearer dan query ?token= untuk SSE)
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.query && req.query.token) {
    token = String(req.query.token).trim();
  }

  if (!token) {
    return res.status(401).json({
      status: 'error',
      code: 'UNAUTHORIZED',
      message: 'Autentikasi diperlukan. Silakan login terlebih dahulu.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      status: 'error',
      code: 'INVALID_TOKEN',
      message: 'Sesi login tidak valid atau telah kedaluwarsa. Silakan login kembali.'
    });
  }
}

/**
 * Middleware otorisasi RBAC sesuai NFR-05 & Bab 7.3
 */
function authorizeRoles(allowedRoles, customForbiddenMessage = 'Akses ditolak untuk peran ini.') {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        code: 'FORBIDDEN',
        message: customForbiddenMessage
      });
    }
    return next();
  };
}

module.exports = {
  JWT_SECRET,
  loginRateLimiter,
  authenticateToken,
  authorizeRoles
};

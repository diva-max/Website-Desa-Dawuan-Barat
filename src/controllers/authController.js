// src/controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const generateToken = (user) => jwt.sign(
  { id: user.id, username: user.username, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username dan password wajib diisi.' });
    }
    const user = await User.findOne({ where: { username } });
    if (!user || !user.aktif) {
      return res.status(401).json({ success: false, message: 'Username atau password salah.' });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Username atau password salah.' });
    }
    const token = generateToken(user);
    res.json({
      success: true,
      message: 'Login berhasil.',
      data: { token, user: { id: user.id, nama: user.nama, username: user.username, role: user.role } },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.', error: err.message });
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  res.json({ success: true, data: req.user });
};

// PUT /api/auth/ganti-password
exports.gantiPassword = async (req, res) => {
  try {
    const { password_lama, password_baru } = req.body;
    if (!password_lama || !password_baru) {
      return res.status(400).json({ success: false, message: 'Password lama dan baru wajib diisi.' });
    }
    if (password_baru.length < 8) {
      return res.status(400).json({ success: false, message: 'Password baru minimal 8 karakter.' });
    }
    const user = await User.findByPk(req.user.id);
    const valid = await bcrypt.compare(password_lama, user.password);
    if (!valid) {
      return res.status(400).json({ success: false, message: 'Password lama tidak sesuai.' });
    }
    user.password = await bcrypt.hash(password_baru, 12);
    await user.save();
    res.json({ success: true, message: 'Password berhasil diubah.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.', error: err.message });
  }
};

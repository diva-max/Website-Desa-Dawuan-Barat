// src/controllers/beritaController.js
const { Berita, User } = require('../models');
const { Op } = require('sequelize');

const makeSlug = (judul) =>
  judul.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').slice(0, 270) + '-' + Date.now();

// GET /api/berita  (publik)
exports.list = async (req, res) => {
  try {
    const { kategori, q, page = 1, limit = 10 } = req.query;
    const where = { status: 'terbit' };
    if (kategori) where.kategori = kategori;
    if (q) where.judul = { [Op.like]: `%${q}%` };
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Berita.findAndCountAll({
      where,
      include: [{ model: User, as: 'author', attributes: ['nama'] }],
      order: [['tayang_at', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    res.json({
      success: true,
      data: rows,
      meta: { total: count, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(count / limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/berita/:slug  (publik)
exports.detail = async (req, res) => {
  try {
    const berita = await Berita.findOne({
      where: { slug: req.params.slug, status: 'terbit' },
      include: [{ model: User, as: 'author', attributes: ['nama'] }],
    });
    if (!berita) return res.status(404).json({ success: false, message: 'Berita tidak ditemukan.' });
    await berita.increment('views');
    res.json({ success: true, data: berita });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/berita  (admin)
exports.create = async (req, res) => {
  try {
    const { judul, kategori, isi, ringkasan, penulis, status, tayang_at } = req.body;
    if (!judul || !isi) return res.status(400).json({ success: false, message: 'Judul dan isi wajib diisi.' });
    const slug = makeSlug(judul);
    const thumbnail = req.file ? req.file.filename : null;
    const berita = await Berita.create({
      judul, slug, kategori, isi, ringkasan, thumbnail,
      penulis: penulis || req.user.nama,
      status: status || 'terbit',
      tayang_at: tayang_at || new Date(),
      user_id: req.user.id,
    });
    res.status(201).json({ success: true, message: 'Berita berhasil ditambahkan.', data: berita });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/berita/:id  (admin)
exports.update = async (req, res) => {
  try {
    const berita = await Berita.findByPk(req.params.id);
    if (!berita) return res.status(404).json({ success: false, message: 'Berita tidak ditemukan.' });
    const { judul, kategori, isi, ringkasan, penulis, status, tayang_at } = req.body;
    if (req.file) berita.thumbnail = req.file.filename;
    if (judul) { berita.judul = judul; berita.slug = makeSlug(judul); }
    if (kategori) berita.kategori = kategori;
    if (isi) berita.isi = isi;
    if (ringkasan !== undefined) berita.ringkasan = ringkasan;
    if (penulis) berita.penulis = penulis;
    if (status) berita.status = status;
    if (tayang_at) berita.tayang_at = tayang_at;
    await berita.save();
    res.json({ success: true, message: 'Berita berhasil diperbarui.', data: berita });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/admin/berita/:id  (admin)
exports.remove = async (req, res) => {
  try {
    const berita = await Berita.findByPk(req.params.id);
    if (!berita) return res.status(404).json({ success: false, message: 'Berita tidak ditemukan.' });
    await berita.destroy();
    res.json({ success: true, message: 'Berita berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/berita  (admin - semua status)
exports.listAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, kategori } = req.query;
    const where = {};
    if (status) where.status = status;
    if (kategori) where.kategori = kategori;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Berita.findAndCountAll({
      where,
      include: [{ model: User, as: 'author', attributes: ['nama'] }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });
    res.json({
      success: true,
      data: rows,
      meta: { total: count, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(count / limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

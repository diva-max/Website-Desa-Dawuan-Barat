// src/controllers/pengaduanController.js
const { Pengaduan, User } = require('../models');
const { Op } = require('sequelize');

const buatKode = () => {
  const ts   = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ADU-${ts}-${rand}`;
};

// POST /api/pengaduan  (publik)
exports.kirim = async (req, res) => {
  try {
    const { nama, nik, telepon, rt_rw, jenis, judul, isi } = req.body;
    if (!nama || !telepon || !jenis || !judul || !isi) {
      return res.status(400).json({ success: false, message: 'Field yang bertanda * wajib diisi.' });
    }
    if (telepon.replace(/\D/g, '').length < 9) {
      return res.status(400).json({ success: false, message: 'Nomor telepon tidak valid.' });
    }
    const kode = buatKode();
    const pengaduan = await Pengaduan.create({
      kode, nama, nik: nik || null, telepon, rt_rw: rt_rw || null, jenis, judul, isi,
      ip_address: req.ip || req.connection.remoteAddress,
    });
    res.status(201).json({
      success: true,
      message: `Pengaduan berhasil dikirim. Kode laporan Anda: ${kode}. Simpan kode ini untuk pelacakan.`,
      data: { kode, id: pengaduan.id },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/pengaduan/cek/:kode  (publik - cek status)
exports.cekStatus = async (req, res) => {
  try {
    const pengaduan = await Pengaduan.findOne({
      where: { kode: req.params.kode.toUpperCase() },
      attributes: ['kode', 'jenis', 'judul', 'status', 'catatan_admin', 'createdAt', 'updatedAt'],
    });
    if (!pengaduan) return res.status(404).json({ success: false, message: 'Kode laporan tidak ditemukan.' });
    res.json({ success: true, data: pengaduan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/pengaduan  (admin)
exports.listAdmin = async (req, res) => {
  try {
    const { status, jenis, q, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (jenis) where.jenis = jenis;
    if (q) where[Op.or] = [
      { nama: { [Op.like]: `%${q}%` } },
      { judul: { [Op.like]: `%${q}%` } },
      { kode: { [Op.like]: `%${q}%` } },
    ];
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Pengaduan.findAndCountAll({
      where, order: [['createdAt', 'DESC']], limit: parseInt(limit), offset,
    });
    res.json({
      success: true, data: rows,
      meta: { total: count, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(count / limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/pengaduan/:id
exports.detailAdmin = async (req, res) => {
  try {
    const pengaduan = await Pengaduan.findByPk(req.params.id);
    if (!pengaduan) return res.status(404).json({ success: false, message: 'Pengaduan tidak ditemukan.' });
    res.json({ success: true, data: pengaduan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/pengaduan/:id  (update status)
exports.updateStatus = async (req, res) => {
  try {
    const pengaduan = await Pengaduan.findByPk(req.params.id);
    if (!pengaduan) return res.status(404).json({ success: false, message: 'Pengaduan tidak ditemukan.' });
    const { status, catatan_admin } = req.body;
    const validStatus = ['masuk', 'diproses', 'selesai', 'ditolak'];
    if (status && !validStatus.includes(status)) {
      return res.status(400).json({ success: false, message: 'Status tidak valid.' });
    }
    if (status) pengaduan.status = status;
    if (catatan_admin !== undefined) pengaduan.catatan_admin = catatan_admin;
    pengaduan.admin_id = req.user.id;
    await pengaduan.save();
    res.json({ success: true, message: 'Status pengaduan diperbarui.', data: pengaduan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/pengaduan/statistik
exports.statistikPengaduan = async (req, res) => {
  try {
    const total   = await Pengaduan.count();
    const masuk   = await Pengaduan.count({ where: { status: 'masuk' } });
    const proses  = await Pengaduan.count({ where: { status: 'diproses' } });
    const selesai = await Pengaduan.count({ where: { status: 'selesai' } });
    const ditolak = await Pengaduan.count({ where: { status: 'ditolak' } });
    res.json({ success: true, data: { total, masuk, diproses: proses, selesai, ditolak } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

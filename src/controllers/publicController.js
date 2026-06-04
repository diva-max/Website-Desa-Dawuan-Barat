// src/controllers/publicController.js
// Menangani: Galeri, Perangkat, Statistik, Agenda, Info Desa, Pengumuman

const { Galeri, Perangkat, Statistik, Agenda, InfoDesa, Pengumuman } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');

// ===========================
// GALERI
// ===========================
exports.galeriList = async (req, res) => {
  try {
    const { kategori } = req.query;
    const where = { aktif: true };
    if (kategori) where.kategori = kategori;
    const data = await Galeri.findAll({ where, order: [['urutan', 'ASC'], ['createdAt', 'DESC']] });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.galeriCreate = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'File gambar wajib diunggah.' });
    const { judul, deskripsi, kategori, urutan } = req.body;
    if (!judul) return res.status(400).json({ success: false, message: 'Judul wajib diisi.' });
    const item = await Galeri.create({
      judul, deskripsi: deskripsi || null,
      file: req.file.filename,
      kategori: kategori || 'Umum',
      urutan: urutan ? parseInt(urutan) : 0,
    });
    res.status(201).json({ success: true, message: 'Foto galeri berhasil ditambahkan.', data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.galeriUpdate = async (req, res) => {
  try {
    const item = await Galeri.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item galeri tidak ditemukan.' });
    const { judul, deskripsi, kategori, urutan, aktif } = req.body;
    if (req.file) item.file = req.file.filename;
    if (judul) item.judul = judul;
    if (deskripsi !== undefined) item.deskripsi = deskripsi;
    if (kategori) item.kategori = kategori;
    if (urutan !== undefined) item.urutan = parseInt(urutan);
    if (aktif !== undefined) item.aktif = aktif === 'true' || aktif === true;
    await item.save();
    res.json({ success: true, message: 'Galeri diperbarui.', data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.galeriDelete = async (req, res) => {
  try {
    const item = await Galeri.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item tidak ditemukan.' });
    const filePath = path.join(process.env.UPLOAD_PATH || './uploads', 'galeri', item.file);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await item.destroy();
    res.json({ success: true, message: 'Foto galeri dihapus.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ===========================
// PERANGKAT DESA
// ===========================
exports.perangkatList = async (req, res) => {
  try {
    const data = await Perangkat.findAll({
      where: { aktif: true },
      order: [['urutan', 'ASC']],
    });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.perangkatCreate = async (req, res) => {
  try {
    const { nama, inisial, jabatan, seksi, urutan } = req.body;
    if (!nama || !jabatan) return res.status(400).json({ success: false, message: 'Nama dan jabatan wajib diisi.' });
    const foto = req.file ? req.file.filename : null;
    const item = await Perangkat.create({ nama, inisial, jabatan, seksi, foto, urutan: urutan ? parseInt(urutan) : 0 });
    res.status(201).json({ success: true, message: 'Perangkat desa ditambahkan.', data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.perangkatUpdate = async (req, res) => {
  try {
    const item = await Perangkat.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Perangkat tidak ditemukan.' });
    const { nama, inisial, jabatan, seksi, urutan, aktif } = req.body;
    if (req.file) item.foto = req.file.filename;
    if (nama) item.nama = nama;
    if (inisial !== undefined) item.inisial = inisial;
    if (jabatan) item.jabatan = jabatan;
    if (seksi !== undefined) item.seksi = seksi;
    if (urutan !== undefined) item.urutan = parseInt(urutan);
    if (aktif !== undefined) item.aktif = aktif === 'true' || aktif === true;
    await item.save();
    res.json({ success: true, message: 'Perangkat diperbarui.', data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.perangkatDelete = async (req, res) => {
  try {
    const item = await Perangkat.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Perangkat tidak ditemukan.' });
    await item.destroy();
    res.json({ success: true, message: 'Perangkat dihapus.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ===========================
// STATISTIK PENDUDUK
// ===========================
exports.statistikTerkini = async (req, res) => {
  try {
    const data = await Statistik.findOne({ order: [['tahun', 'DESC'], ['bulan', 'DESC']] });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.statistikRiwayat = async (req, res) => {
  try {
    const data = await Statistik.findAll({ order: [['tahun', 'DESC'], ['bulan', 'DESC']] });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.statistikCreate = async (req, res) => {
  try {
    const { total_penduduk, laki_laki, perempuan, kepala_keluarga, tahun, bulan, keterangan } = req.body;
    if (!total_penduduk || !tahun || !bulan) {
      return res.status(400).json({ success: false, message: 'Total penduduk, tahun, dan bulan wajib diisi.' });
    }
    const item = await Statistik.create({ total_penduduk, laki_laki, perempuan, kepala_keluarga, tahun, bulan, keterangan });
    res.status(201).json({ success: true, message: 'Data statistik ditambahkan.', data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.statistikUpdate = async (req, res) => {
  try {
    const item = await Statistik.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Data tidak ditemukan.' });
    await item.update(req.body);
    res.json({ success: true, message: 'Data statistik diperbarui.', data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ===========================
// AGENDA / KEGIATAN
// ===========================
exports.agendaList = async (req, res) => {
  try {
    const { mulai, akhir, kategori } = req.query;
    const where = { aktif: true };
    if (mulai || akhir) {
      where.tanggal = {};
      if (mulai) where.tanggal[Op.gte] = mulai;
      if (akhir) where.tanggal[Op.lte] = akhir;
    }
    if (kategori) where.kategori = kategori;
    const data = await Agenda.findAll({ where, order: [['tanggal', 'ASC']] });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.agendaMendatang = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const data = await Agenda.findAll({
      where: { aktif: true, tanggal: { [Op.gte]: today } },
      order: [['tanggal', 'ASC']],
      limit: 5,
    });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.agendaCreate = async (req, res) => {
  try {
    const { judul, deskripsi, tanggal, jam_mulai, jam_selesai, lokasi, kategori } = req.body;
    if (!judul || !tanggal) return res.status(400).json({ success: false, message: 'Judul dan tanggal wajib diisi.' });
    const item = await Agenda.create({ judul, deskripsi, tanggal, jam_mulai, jam_selesai, lokasi, kategori });
    res.status(201).json({ success: true, message: 'Agenda ditambahkan.', data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.agendaUpdate = async (req, res) => {
  try {
    const item = await Agenda.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Agenda tidak ditemukan.' });
    await item.update(req.body);
    res.json({ success: true, message: 'Agenda diperbarui.', data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.agendaDelete = async (req, res) => {
  try {
    const item = await Agenda.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Agenda tidak ditemukan.' });
    await item.destroy();
    res.json({ success: true, message: 'Agenda dihapus.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ===========================
// INFO DESA (profil/konfigurasi)
// ===========================
exports.infoDesaAll = async (req, res) => {
  try {
    const { grup } = req.query;
    const where = grup ? { grup } : {};
    const rows = await InfoDesa.findAll({ where, order: [['grup', 'ASC'], ['kunci', 'ASC']] });
    // Ubah array jadi object berdasarkan grup
    const result = {};
    rows.forEach(r => {
      if (!result[r.grup]) result[r.grup] = {};
      let val = r.nilai;
      try { val = JSON.parse(r.nilai); } catch (_) {}
      result[r.grup][r.kunci] = { label: r.label, nilai: val };
    });
    res.json({ success: true, data: result, raw: rows });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.infoDesaUpdate = async (req, res) => {
  try {
    const { kunci, nilai, label, grup } = req.body;
    if (!kunci || nilai === undefined) return res.status(400).json({ success: false, message: 'Kunci dan nilai wajib diisi.' });
    const [item, created] = await InfoDesa.findOrCreate({
      where: { kunci },
      defaults: { nilai: typeof nilai === 'object' ? JSON.stringify(nilai) : nilai, label, grup },
    });
    if (!created) {
      item.nilai = typeof nilai === 'object' ? JSON.stringify(nilai) : nilai;
      if (label) item.label = label;
      if (grup) item.grup = grup;
      await item.save();
    }
    res.json({ success: true, message: `Info desa "${kunci}" berhasil diperbarui.`, data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ===========================
// PENGUMUMAN / TICKER
// ===========================
exports.pengumumanList = async (req, res) => {
  try {
    const now = new Date();
    const where = { aktif: true, [Op.or]: [{ akhir_at: null }, { akhir_at: { [Op.gte]: now } }] };
    const data = await Pengumuman.findAll({ where, order: [['urutan', 'ASC'], ['createdAt', 'DESC']] });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.pengumumanCreate = async (req, res) => {
  try {
    const { isi, aktif, urutan, mulai_at, akhir_at } = req.body;
    if (!isi) return res.status(400).json({ success: false, message: 'Isi pengumuman wajib diisi.' });
    const item = await Pengumuman.create({ isi, aktif: aktif !== false, urutan: urutan || 0, mulai_at, akhir_at });
    res.status(201).json({ success: true, message: 'Pengumuman ditambahkan.', data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.pengumumanUpdate = async (req, res) => {
  try {
    const item = await Pengumuman.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Pengumuman tidak ditemukan.' });
    await item.update(req.body);
    res.json({ success: true, message: 'Pengumuman diperbarui.', data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.pengumumanDelete = async (req, res) => {
  try {
    const item = await Pengumuman.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Pengumuman tidak ditemukan.' });
    await item.destroy();
    res.json({ success: true, message: 'Pengumuman dihapus.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

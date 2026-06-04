// src/controllers/dashboardController.js
const { Berita, Pengaduan, Galeri, Perangkat, Statistik, User } = require('../models');

// GET /api/admin/dashboard
exports.summary = async (req, res) => {
  try {
    const [
      totalBerita, beritaTerbit, beritaDraft,
      totalPengaduan, pengaduanMasuk, pengaduanProses, pengaduanSelesai,
      totalGaleri, totalUser, statistik,
    ] = await Promise.all([
      Berita.count(),
      Berita.count({ where: { status: 'terbit' } }),
      Berita.count({ where: { status: 'draft' } }),
      Pengaduan.count(),
      Pengaduan.count({ where: { status: 'masuk' } }),
      Pengaduan.count({ where: { status: 'diproses' } }),
      Pengaduan.count({ where: { status: 'selesai' } }),
      Galeri.count({ where: { aktif: true } }),
      User.count({ where: { aktif: true } }),
      Statistik.findOne({ order: [['tahun', 'DESC'], ['bulan', 'DESC']] }),
    ]);

    // 5 berita terbaru
    const beritaTerbaru = await Berita.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
      attributes: ['id', 'judul', 'kategori', 'status', 'views', 'tayang_at'],
    });

    // 5 pengaduan terbaru
    const pengaduanTerbaru = await Pengaduan.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
      attributes: ['id', 'kode', 'nama', 'jenis', 'judul', 'status', 'createdAt'],
    });

    res.json({
      success: true,
      data: {
        berita:    { total: totalBerita, terbit: beritaTerbit, draft: beritaDraft },
        pengaduan: { total: totalPengaduan, masuk: pengaduanMasuk, diproses: pengaduanProses, selesai: pengaduanSelesai },
        galeri:    { total: totalGaleri },
        user:      { total: totalUser },
        penduduk:  statistik,
        berita_terbaru: beritaTerbaru,
        pengaduan_terbaru: pengaduanTerbaru,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

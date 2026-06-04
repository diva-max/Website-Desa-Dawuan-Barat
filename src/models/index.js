// src/models/index.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// =================== MODEL: USER (Admin) ===================
const User = sequelize.define('User', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nama:     { type: DataTypes.STRING(100), allowNull: false },
  username: { type: DataTypes.STRING(50),  allowNull: false, unique: true },
  email:    { type: DataTypes.STRING(120), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },
  role:     { type: DataTypes.ENUM('superadmin','admin','operator'), defaultValue: 'operator' },
  aktif:    { type: DataTypes.BOOLEAN, defaultValue: true },
});

// =================== MODEL: BERITA ===================
const Berita = sequelize.define('Berita', {
  id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  judul:     { type: DataTypes.STRING(255), allowNull: false },
  slug:      { type: DataTypes.STRING(280), allowNull: false, unique: true },
  kategori:  {
    type: DataTypes.ENUM('Pemerintahan','HUT RI','Digital','UMKM','Sejarah','Kesehatan','Sosial','Umum'),
    defaultValue: 'Umum',
  },
  thumbnail: { type: DataTypes.STRING(255), allowNull: true },
  isi:       { type: DataTypes.TEXT, allowNull: false },
  ringkasan: { type: DataTypes.STRING(500), allowNull: true },
  penulis:   { type: DataTypes.STRING(100), defaultValue: 'Admin Desa' },
  status:    { type: DataTypes.ENUM('draft','terbit'), defaultValue: 'terbit' },
  tayang_at: { type: DataTypes.DATE, allowNull: true },
  views:     { type: DataTypes.INTEGER, defaultValue: 0 },
});

// =================== MODEL: PENGUMUMAN / TICKER ===================
const Pengumuman = sequelize.define('Pengumuman', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  isi:      { type: DataTypes.TEXT, allowNull: false },
  aktif:    { type: DataTypes.BOOLEAN, defaultValue: true },
  urutan:   { type: DataTypes.INTEGER, defaultValue: 0 },
  mulai_at: { type: DataTypes.DATE, allowNull: true },
  akhir_at: { type: DataTypes.DATE, allowNull: true },
});

// =================== MODEL: PENGADUAN ===================
const Pengaduan = sequelize.define('Pengaduan', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  kode:        { type: DataTypes.STRING(20), allowNull: false, unique: true },
  nama:        { type: DataTypes.STRING(100), allowNull: false },
  nik:         { type: DataTypes.STRING(16), allowNull: true },
  telepon:     { type: DataTypes.STRING(20), allowNull: false },
  rt_rw:       { type: DataTypes.STRING(30), allowNull: true },
  jenis:       {
    type: DataTypes.ENUM(
      'Infrastruktur & Fasilitas Umum',
      'Administrasi & Pelayanan Desa',
      'Keamanan & Ketertiban Lingkungan',
      'Sosial & Kemasyarakatan',
      'Bantuan Sosial & BPJS',
      'Program & Kegiatan Desa',
      'Lainnya'
    ),
    allowNull: false,
  },
  judul:       { type: DataTypes.STRING(255), allowNull: false },
  isi:         { type: DataTypes.TEXT, allowNull: false },
  status:      {
    type: DataTypes.ENUM('masuk','diproses','selesai','ditolak'),
    defaultValue: 'masuk',
  },
  catatan_admin: { type: DataTypes.TEXT, allowNull: true },
  ip_address:  { type: DataTypes.STRING(45), allowNull: true },
});

// =================== MODEL: GALERI ===================
const Galeri = sequelize.define('Galeri', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  judul:    { type: DataTypes.STRING(200), allowNull: false },
  deskripsi:{ type: DataTypes.TEXT, allowNull: true },
  file:     { type: DataTypes.STRING(255), allowNull: false },
  kategori: { type: DataTypes.STRING(80), defaultValue: 'Umum' },
  urutan:   { type: DataTypes.INTEGER, defaultValue: 0 },
  aktif:    { type: DataTypes.BOOLEAN, defaultValue: true },
});

// =================== MODEL: PERANGKAT DESA ===================
const Perangkat = sequelize.define('Perangkat', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nama:     { type: DataTypes.STRING(100), allowNull: false },
  inisial:  { type: DataTypes.STRING(10), allowNull: true },
  jabatan:  { type: DataTypes.STRING(100), allowNull: false },
  seksi:    { type: DataTypes.STRING(100), allowNull: true },
  foto:     { type: DataTypes.STRING(255), allowNull: true },
  urutan:   { type: DataTypes.INTEGER, defaultValue: 0 },
  aktif:    { type: DataTypes.BOOLEAN, defaultValue: true },
});

// =================== MODEL: STATISTIK DESA ===================
const Statistik = sequelize.define('Statistik', {
  id:              { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  total_penduduk:  { type: DataTypes.INTEGER, defaultValue: 0 },
  laki_laki:       { type: DataTypes.INTEGER, defaultValue: 0 },
  perempuan:       { type: DataTypes.INTEGER, defaultValue: 0 },
  kepala_keluarga: { type: DataTypes.INTEGER, defaultValue: 0 },
  tahun:           { type: DataTypes.INTEGER, allowNull: false },
  bulan:           { type: DataTypes.INTEGER, allowNull: false },
  keterangan:      { type: DataTypes.TEXT, allowNull: true },
});

// =================== MODEL: AGENDA / KEGIATAN ===================
const Agenda = sequelize.define('Agenda', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  judul:       { type: DataTypes.STRING(200), allowNull: false },
  deskripsi:   { type: DataTypes.TEXT, allowNull: true },
  tanggal:     { type: DataTypes.DATEONLY, allowNull: false },
  jam_mulai:   { type: DataTypes.TIME, allowNull: true },
  jam_selesai: { type: DataTypes.TIME, allowNull: true },
  lokasi:      { type: DataTypes.STRING(200), allowNull: true },
  kategori:    { type: DataTypes.STRING(80), defaultValue: 'Umum' },
  aktif:       { type: DataTypes.BOOLEAN, defaultValue: true },
});

// =================== MODEL: INFO DESA (profil statis) ===================
const InfoDesa = sequelize.define('InfoDesa', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  kunci:    { type: DataTypes.STRING(80), allowNull: false, unique: true },
  nilai:    { type: DataTypes.TEXT, allowNull: false },
  grup:     { type: DataTypes.STRING(50), defaultValue: 'umum' },
  label:    { type: DataTypes.STRING(100), allowNull: true },
});

// =================== RELASI ===================
Berita.belongsTo(User, { foreignKey: 'user_id', as: 'author' });
User.hasMany(Berita, { foreignKey: 'user_id', as: 'beritaList' });

Pengaduan.belongsTo(User, { foreignKey: 'admin_id', as: 'adminProses', constraints: false });

module.exports = { sequelize, User, Berita, Pengumuman, Pengaduan, Galeri, Perangkat, Statistik, Agenda, InfoDesa };

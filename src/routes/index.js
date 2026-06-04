// src/routes/index.js
const express = require('express');
const router  = express.Router();
const { auth, roleGuard } = require('../middleware/auth');
const upload = require('../middleware/upload');

const authCtrl      = require('../controllers/authController');
const beritaCtrl    = require('../controllers/beritaController');
const pengaduanCtrl = require('../controllers/pengaduanController');
const pubCtrl       = require('../controllers/publicController');
const dashCtrl      = require('../controllers/dashboardController');

// ====================================================
//  AUTH
// ====================================================
router.post('/auth/login',           authCtrl.login);
router.get ('/auth/me',              auth, authCtrl.me);
router.put ('/auth/ganti-password',  auth, authCtrl.gantiPassword);

// ====================================================
//  PUBLIK – Berita
// ====================================================
router.get('/berita',          beritaCtrl.list);
router.get('/berita/:slug',    beritaCtrl.detail);

// ====================================================
//  PUBLIK – Pengumuman / Ticker
// ====================================================
router.get('/pengumuman', pubCtrl.pengumumanList);

// ====================================================
//  PUBLIK – Galeri
// ====================================================
router.get('/galeri', pubCtrl.galeriList);

// ====================================================
//  PUBLIK – Perangkat Desa
// ====================================================
router.get('/perangkat', pubCtrl.perangkatList);

// ====================================================
//  PUBLIK – Statistik Penduduk
// ====================================================
router.get('/statistik',         pubCtrl.statistikTerkini);
router.get('/statistik/riwayat', pubCtrl.statistikRiwayat);

// ====================================================
//  PUBLIK – Agenda / Kegiatan
// ====================================================
router.get('/agenda',           pubCtrl.agendaList);
router.get('/agenda/mendatang', pubCtrl.agendaMendatang);

// ====================================================
//  PUBLIK – Info Desa
// ====================================================
router.get('/info-desa', pubCtrl.infoDesaAll);

// ====================================================
//  PUBLIK – Pengaduan Warga
// ====================================================
router.post('/pengaduan',           pengaduanCtrl.kirim);
router.get ('/pengaduan/cek/:kode', pengaduanCtrl.cekStatus);

// ====================================================
//  ADMIN – Dashboard
// ====================================================
router.get('/admin/dashboard', auth, dashCtrl.summary);

// ====================================================
//  ADMIN – Berita
// ====================================================
(function beritaUpload(r) {
  r.get   ('', auth, beritaCtrl.listAdmin);
  r.post  ('', auth, roleGuard('admin','superadmin'), (req, res, next) => {
    req.uploadFolder = 'berita'; next();
  }, upload.single('thumbnail'), beritaCtrl.create);
  r.put   ('/:id', auth, roleGuard('admin','superadmin'), (req, res, next) => {
    req.uploadFolder = 'berita'; next();
  }, upload.single('thumbnail'), beritaCtrl.update);
  r.delete('/:id', auth, roleGuard('admin','superadmin'), beritaCtrl.remove);
  return r;
})(router.route('/admin/berita').stack ? router : (() => {
  const sub = express.Router();
  router.use('/admin/berita', sub);
  sub.get   ('/',    auth, beritaCtrl.listAdmin);
  sub.post  ('/',    auth, roleGuard('admin','superadmin'), (req,_,next)=>{ req.uploadFolder='berita'; next(); }, upload.single('thumbnail'), beritaCtrl.create);
  sub.put   ('/:id', auth, roleGuard('admin','superadmin'), (req,_,next)=>{ req.uploadFolder='berita'; next(); }, upload.single('thumbnail'), beritaCtrl.update);
  sub.delete('/:id', auth, roleGuard('admin','superadmin'), beritaCtrl.remove);
  return sub;
})());

// ====================================================
//  ADMIN – Pengaduan
// ====================================================
(() => {
  const sub = express.Router();
  router.use('/admin/pengaduan', sub);
  sub.get('/statistik',  auth, pengaduanCtrl.statistikPengaduan);
  sub.get('/',           auth, pengaduanCtrl.listAdmin);
  sub.get('/:id',        auth, pengaduanCtrl.detailAdmin);
  sub.put('/:id/status', auth, roleGuard('admin','superadmin','operator'), pengaduanCtrl.updateStatus);
})();

// ====================================================
//  ADMIN – Galeri
// ====================================================
(() => {
  const sub = express.Router();
  router.use('/admin/galeri', sub);
  sub.get   ('/',    auth, pubCtrl.galeriList);
  sub.post  ('/',    auth, roleGuard('admin','superadmin'), (req,_,next)=>{ req.uploadFolder='galeri'; next(); }, upload.single('file'), pubCtrl.galeriCreate);
  sub.put   ('/:id', auth, roleGuard('admin','superadmin'), (req,_,next)=>{ req.uploadFolder='galeri'; next(); }, upload.single('file'), pubCtrl.galeriUpdate);
  sub.delete('/:id', auth, roleGuard('admin','superadmin'), pubCtrl.galeriDelete);
})();

// ====================================================
//  ADMIN – Perangkat Desa
// ====================================================
(() => {
  const sub = express.Router();
  router.use('/admin/perangkat', sub);
  sub.get   ('/',    auth, pubCtrl.perangkatList);
  sub.post  ('/',    auth, roleGuard('admin','superadmin'), (req,_,next)=>{ req.uploadFolder='perangkat'; next(); }, upload.single('foto'), pubCtrl.perangkatCreate);
  sub.put   ('/:id', auth, roleGuard('admin','superadmin'), (req,_,next)=>{ req.uploadFolder='perangkat'; next(); }, upload.single('foto'), pubCtrl.perangkatUpdate);
  sub.delete('/:id', auth, roleGuard('admin','superadmin'), pubCtrl.perangkatDelete);
})();

// ====================================================
//  ADMIN – Statistik Penduduk
// ====================================================
(() => {
  const sub = express.Router();
  router.use('/admin/statistik', sub);
  sub.get   ('/',    auth, pubCtrl.statistikRiwayat);
  sub.post  ('/',    auth, roleGuard('admin','superadmin'), pubCtrl.statistikCreate);
  sub.put   ('/:id', auth, roleGuard('admin','superadmin'), pubCtrl.statistikUpdate);
})();

// ====================================================
//  ADMIN – Agenda
// ====================================================
(() => {
  const sub = express.Router();
  router.use('/admin/agenda', sub);
  sub.get   ('/',    auth, pubCtrl.agendaList);
  sub.post  ('/',    auth, roleGuard('admin','superadmin','operator'), pubCtrl.agendaCreate);
  sub.put   ('/:id', auth, roleGuard('admin','superadmin','operator'), pubCtrl.agendaUpdate);
  sub.delete('/:id', auth, roleGuard('admin','superadmin'), pubCtrl.agendaDelete);
})();

// ====================================================
//  ADMIN – Info Desa (konfigurasi)
// ====================================================
(() => {
  const sub = express.Router();
  router.use('/admin/info-desa', sub);
  sub.get('/', auth, pubCtrl.infoDesaAll);
  sub.put('/', auth, roleGuard('admin','superadmin'), pubCtrl.infoDesaUpdate);
})();

// ====================================================
//  ADMIN – Pengumuman
// ====================================================
(() => {
  const sub = express.Router();
  router.use('/admin/pengumuman', sub);
  sub.get   ('/',    auth, pubCtrl.pengumumanList);
  sub.post  ('/',    auth, roleGuard('admin','superadmin','operator'), pubCtrl.pengumumanCreate);
  sub.put   ('/:id', auth, roleGuard('admin','superadmin','operator'), pubCtrl.pengumumanUpdate);
  sub.delete('/:id', auth, roleGuard('admin','superadmin'), pubCtrl.pengumumanDelete);
})();

module.exports = router;

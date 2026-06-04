// src/config/seed.js
// Jalankan dengan: node src/config/seed.js
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Berita, Pengumuman, Perangkat, Statistik, Agenda, InfoDesa, Galeri } = require('../models');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('✅ Database di-sync ulang (force: true)');

    // ---- USERS ----
    const hash = await bcrypt.hash('admin123', 12);
    await User.bulkCreate([
      { nama: 'Super Admin',    username: 'superadmin', email: 'superadmin@dabar.id',    password: hash, role: 'superadmin' },
      { nama: 'Admin Desa',     username: 'admin',      email: 'admin@dabar.id',         password: hash, role: 'admin' },
      { nama: 'Operator Desa',  username: 'operator',   email: 'operator@dabar.id',      password: hash, role: 'operator' },
    ]);
    console.log('✅ Users seeded');

    // ---- BERITA ----
    const adminUser = await User.findOne({ where: { username: 'admin' } });
    await Berita.bulkCreate([
      {
        judul: 'Musyawarah Desa Khusus: Rencana Pembangunan Infrastruktur dan APBDes 2025',
        slug: 'musdes-khusus-infrastruktur-apbdes-2025',
        kategori: 'Pemerintahan',
        isi: '<p>Pemerintah Desa Dawuan Barat menggelar musyawarah desa khusus membahas rencana pembangunan infrastruktur jalan, fasilitas umum, dan penggunaan anggaran desa untuk tahun 2025. Musyawarah dihadiri oleh seluruh perangkat desa, tokoh masyarakat, dan perwakilan RT/RW.</p><p>Dalam musyawarah tersebut, beberapa poin penting yang dibahas antara lain:</p><ul><li>Rencana perbaikan jalan desa sepanjang 2 km</li><li>Pembangunan sarana olahraga warga</li><li>Program digitalisasi pelayanan desa</li><li>Penggunaan Dana Desa tahun 2025</li></ul>',
        ringkasan: 'Pemerintah Desa Dawuan Barat menggelar musyawarah desa khusus membahas rencana pembangunan infrastruktur dan anggaran desa tahun 2025.',
        penulis: 'Admin Desa',
        status: 'terbit',
        tayang_at: new Date('2025-05-21'),
        user_id: adminUser.id,
      },
      {
        judul: 'Persiapan HUT RI ke-80: Perlombaan dan Kegiatan Kemerdekaan di Dawuan Barat',
        slug: 'persiapan-hut-ri-ke-80-2025',
        kategori: 'HUT RI',
        isi: '<p>Dalam rangka menyambut Hari Ulang Tahun Republik Indonesia ke-80, Pemerintah Desa Dawuan Barat bersama seluruh warga mempersiapkan berbagai rangkaian kegiatan dan perlombaan yang meriah.</p>',
        ringkasan: 'Persiapan perlombaan dan kegiatan kemerdekaan untuk menyambut HUT RI ke-80 di Desa Dawuan Barat.',
        penulis: 'Admin Desa',
        status: 'terbit',
        tayang_at: new Date('2025-08-01'),
        user_id: adminUser.id,
      },
      {
        judul: 'Program Dawuan Barat Menuju Desa Digital Resmi Diluncurkan',
        slug: 'program-desa-digital-diluncurkan',
        kategori: 'Digital',
        isi: '<p>Program transformasi digital Desa Dawuan Barat resmi diluncurkan oleh Kepala Desa Ari Maulana, SKM., MM. Program ini bertujuan meningkatkan kualitas pelayanan publik berbasis teknologi informasi.</p>',
        ringkasan: 'Program Dawuan Barat Menuju Desa Digital resmi diluncurkan untuk meningkatkan pelayanan publik berbasis teknologi.',
        penulis: 'Admin Desa',
        status: 'terbit',
        tayang_at: new Date('2025-04-10'),
        user_id: adminUser.id,
      },
      {
        judul: 'Pelatihan Produk Kue Tradisional: Memberdayakan Pelaku UMKM Dawuan Barat',
        slug: 'pelatihan-umkm-kue-tradisional',
        kategori: 'UMKM',
        isi: '<p>Dinas terkait bersama Pemerintah Desa Dawuan Barat menggelar pelatihan pembuatan kue tradisional sebagai upaya pemberdayaan UMKM lokal. Kegiatan ini diikuti oleh 30 pelaku usaha dari berbagai RT.</p>',
        ringkasan: 'Pelatihan produk kue tradisional untuk memberdayakan pelaku UMKM Dawuan Barat.',
        penulis: 'Admin Desa',
        status: 'terbit',
        tayang_at: new Date('2025-03-01'),
        user_id: adminUser.id,
      },
      {
        judul: 'Sejarah Desa: Dawuan Barat Dimekarkan dari Desa Dawuan Sejak 1981',
        slug: 'sejarah-desa-dawuan-barat',
        kategori: 'Sejarah',
        isi: '<p>Desa Dawuan Barat merupakan desa hasil pemekaran dari Desa Dawuan pada tahun 1981. Nama "Dawuan" berasal dari kata "Dawuh" yang dalam bahasa Sunda berarti perkataan atau perintah dari orang yang dihormati.</p>',
        ringkasan: 'Sejarah berdirinya Desa Dawuan Barat yang dimekarkan dari Desa Dawuan sejak tahun 1981.',
        penulis: 'Admin Desa',
        status: 'terbit',
        tayang_at: new Date('2025-01-01'),
        user_id: adminUser.id,
      },
    ]);
    console.log('✅ Berita seeded');

    // ---- PENGUMUMAN ----
    await Pengumuman.bulkCreate([
      { isi: '📢 HUT RI ke-80 – Berbagai perlombaan dan kegiatan warga menyambut Hari Kemerdekaan', aktif: true, urutan: 1 },
      { isi: '🏘️ Program Dawuan Barat Menuju Desa Digital resmi diluncurkan', aktif: true, urutan: 2 },
      { isi: '📋 Musyawarah Desa Khusus telah dilaksanakan pada Rabu, 21 Mei 2025', aktif: true, urutan: 3 },
      { isi: '🍰 Produk Unggulan Dawuan Barat: Aneka Kue Tradisional', aktif: true, urutan: 4 },
      { isi: '🌿 Selamat datang di Website Resmi Desa Dawuan Barat, Kecamatan Cikampek, Kabupaten Karawang', aktif: true, urutan: 5 },
    ]);
    console.log('✅ Pengumuman seeded');

    // ---- PERANGKAT DESA ----
    await Perangkat.bulkCreate([
      { nama: 'Ari Maulana, SKM., MM', inisial: 'AM', jabatan: 'Kepala Desa',         seksi: '',                    urutan: 1 },
      { nama: 'E. Wahyu Adam',         inisial: 'EW', jabatan: 'Sekretaris Desa',     seksi: 'Sekretariat Desa',    urutan: 2 },
      { nama: 'Bendahara Desa',        inisial: 'BD', jabatan: 'Kaur Keuangan',       seksi: 'Urusan Keuangan',     urutan: 3 },
      { nama: 'Urusan Umum',           inisial: 'UU', jabatan: 'Kaur Umum',           seksi: 'Administrasi Umum',   urutan: 4 },
      { nama: 'Seksi Pemerintahan',    inisial: 'SP', jabatan: 'Kasi Pemerintahan',   seksi: 'Pelayanan Publik',    urutan: 5 },
      { nama: 'Badan Permusyawaratan Desa', inisial: 'BP', jabatan: 'Ketua BPD',     seksi: 'Dawuan Barat',        urutan: 6 },
      { nama: 'Seksi Kesejahteraan',   inisial: 'SK', jabatan: 'Kasi Kesra',          seksi: 'Sosial Kemasyarakatan', urutan: 7 },
    ]);
    console.log('✅ Perangkat desa seeded');

    // ---- STATISTIK ----
    await Statistik.create({
      total_penduduk: 13496,
      laki_laki: 7029,
      perempuan: 6467,
      kepala_keluarga: 3624,
      tahun: 2025,
      bulan: 5,
      keterangan: 'Data Kependudukan per Mei 2025',
    });
    console.log('✅ Statistik seeded');

    // ---- AGENDA ----
    await Agenda.bulkCreate([
      { judul: 'Pelaksanaan HUT RI ke-80',          tanggal: '2025-08-17', jam_mulai: '07:00', lokasi: 'Lapangan Desa Dawuan Barat',    kategori: 'HUT RI' },
      { judul: 'Musyawarah Perencanaan Desa 2026',  tanggal: '2025-10-15', jam_mulai: '09:00', lokasi: 'Aula Kantor Desa',              kategori: 'Musyawarah' },
      { judul: 'Posyandu Bulanan',                  tanggal: '2025-07-10', jam_mulai: '08:00', lokasi: 'Posyandu Dawuan Barat',         kategori: 'Kesehatan' },
      { judul: 'Pelatihan UMKM Gelombang II',       tanggal: '2025-07-20', jam_mulai: '09:00', lokasi: 'Balai Desa',                   kategori: 'UMKM' },
    ]);
    console.log('✅ Agenda seeded');

    // ---- INFO DESA ----
    await InfoDesa.bulkCreate([
      { kunci: 'nama_desa',        nilai: 'Dawuan Barat',           grup: 'identitas', label: 'Nama Desa' },
      { kunci: 'kecamatan',        nilai: 'Cikampek',               grup: 'identitas', label: 'Kecamatan' },
      { kunci: 'kabupaten',        nilai: 'Karawang',               grup: 'identitas', label: 'Kabupaten' },
      { kunci: 'provinsi',         nilai: 'Jawa Barat',             grup: 'identitas', label: 'Provinsi' },
      { kunci: 'kode_wilayah',     nilai: '32.15.07.2006',          grup: 'identitas', label: 'Kode Wilayah' },
      { kunci: 'kode_pos',         nilai: '41373',                  grup: 'identitas', label: 'Kode Pos' },
      { kunci: 'tahun_berdiri',    nilai: '1981',                   grup: 'identitas', label: 'Tahun Berdiri' },
      { kunci: 'kepala_desa',      nilai: 'Ari Maulana, SKM., MM', grup: 'pejabat',   label: 'Kepala Desa' },
      { kunci: 'periode',          nilai: '2023 – 2029',            grup: 'pejabat',   label: 'Periode' },
      { kunci: 'alamat_kantor',    nilai: 'Jl. Lapang Bola Babakan Bogor RT.001/005, Karawang 41373', grup: 'kontak', label: 'Alamat Kantor' },
      { kunci: 'website',          nilai: 'dabar.id',               grup: 'kontak',    label: 'Website' },
      { kunci: 'batas_utara',      nilai: 'Kec. Tirtamulya',        grup: 'batas',     label: 'Batas Utara' },
      { kunci: 'batas_selatan',    nilai: 'Kec. Klari',             grup: 'batas',     label: 'Batas Selatan' },
      { kunci: 'batas_barat',      nilai: 'Kec. Purwasari',         grup: 'batas',     label: 'Batas Barat' },
      { kunci: 'batas_timur',      nilai: 'Desa Dawuan Tengah',     grup: 'batas',     label: 'Batas Timur' },
      { kunci: 'ketinggian',       nilai: '25 m dpl',               grup: 'geografi',  label: 'Ketinggian' },
      { kunci: 'produk_unggulan',  nilai: 'Aneka Kue Tradisional',  grup: 'potensi',   label: 'Produk Unggulan' },
      { kunci: 'sektor_utama',     nilai: 'UMKM & Perdagangan',     grup: 'potensi',   label: 'Sektor Utama' },
      { kunci: 'program_desa',     nilai: 'Desa Digital',           grup: 'potensi',   label: 'Program Desa' },
      { kunci: 'visi',             nilai: 'Terwujudnya Desa Dawuan Barat yang Maju, Mandiri, dan Sejahtera Menuju Desa Digital', grup: 'visimisi', label: 'Visi' },
      { kunci: 'misi',             nilai: JSON.stringify([
        'Meningkatkan kualitas pelayanan publik yang cepat, transparan, dan akuntabel berbasis digital.',
        'Mendorong pemberdayaan ekonomi masyarakat melalui penguatan UMKM dan produk unggulan desa.',
        'Meningkatkan kualitas infrastruktur dan sarana prasarana desa demi kemudahan warga.',
        'Mewujudkan tata kelola pemerintahan desa yang bersih dan partisipatif bersama seluruh elemen masyarakat.',
        'Meningkatkan kualitas pendidikan, kesehatan, dan sosial budaya masyarakat Dawuan Barat.',
      ]), grup: 'visimisi', label: 'Misi' },
    ]);
    console.log('✅ Info Desa seeded');

    // ---- GALERI ----
    await Galeri.bulkCreate([
      { judul: 'Kantor Desa Dawuan Barat',        deskripsi: 'Gedung kantor desa',          file: 'placeholder-kantor.jpg',    kategori: 'Infrastruktur', urutan: 1 },
      { judul: 'Musyawarah Desa Khusus, Mei 2025',deskripsi: 'Musyawarah desa',             file: 'placeholder-musdes.jpg',    kategori: 'Kegiatan',      urutan: 2 },
      { judul: 'Produk UMKM Aneka Kue',           deskripsi: 'Kue tradisional lokal',       file: 'placeholder-umkm.jpg',      kategori: 'UMKM',          urutan: 3 },
      { judul: 'Infrastruktur Jalan Desa',        deskripsi: 'Jalan lingkungan desa',       file: 'placeholder-jalan.jpg',     kategori: 'Infrastruktur', urutan: 4 },
      { judul: 'Lomba HUT RI Ke-79, 2024',        deskripsi: 'Perlombaan kemerdekaan',      file: 'placeholder-hut.jpg',       kategori: 'HUT RI',        urutan: 5 },
      { judul: 'Sosialisasi Program Desa Digital',deskripsi: 'Sosialisasi teknologi',       file: 'placeholder-digital.jpg',   kategori: 'Digital',       urutan: 6 },
      { judul: 'Penghijauan dan Taman Desa',      deskripsi: 'Program penghijauan',         file: 'placeholder-taman.jpg',     kategori: 'Lingkungan',    urutan: 7 },
    ]);
    console.log('✅ Galeri seeded');

    console.log('\n🎉 Seeding selesai! Login dengan:');
    console.log('   username: admin | password: admin123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();

# Backend API – Website Desa Dawuan Barat
**Pemerintah Desa Dawuan Barat, Kecamatan Cikampek, Kabupaten Karawang**

---

## Teknologi

| Layer | Pilihan |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| ORM | Sequelize |
| Database | SQLite (bisa ganti ke MySQL/PostgreSQL) |
| Auth | JWT (JSON Web Token) |
| Upload | Multer |
| Security | Helmet, CORS, Rate Limiter |

---

## Instalasi & Menjalankan

```bash
# 1. Masuk ke folder
cd backend-desa-dawuan

# 2. Install dependensi
npm install

# 3. Isi data awal (sekali saja)
npm run seed

# 4. Jalankan server (development)
npm run dev

# 5. Jalankan server (production)
npm start
```

Server berjalan di: `http://localhost:3000`

**Akun default setelah seed:**
| Username | Password | Role |
|---|---|---|
| superadmin | admin123 | superadmin |
| admin | admin123 | admin |
| operator | admin123 | operator |

> ⚠️ **Ganti password setelah login pertama!**

---

## Struktur Folder

```
backend-desa-dawuan/
├── src/
│   ├── config/
│   │   ├── database.js       ← Konfigurasi Sequelize
│   │   └── seed.js           ← Data awal (jalankan sekali)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── beritaController.js
│   │   ├── pengaduanController.js
│   │   ├── publicController.js    ← galeri, perangkat, statistik, agenda, info, pengumuman
│   │   └── dashboardController.js
│   ├── middleware/
│   │   ├── auth.js           ← JWT auth + role guard
│   │   └── upload.js         ← Multer (foto/gambar)
│   ├── models/
│   │   └── index.js          ← Semua model Sequelize
│   ├── routes/
│   │   └── index.js          ← Semua routing
│   └── server.js             ← Entry point
├── uploads/                  ← File yang diupload
├── .env                      ← Environment variables
├── package.json
└── README.md
```

---

## Dokumentasi API

Base URL: `http://localhost:3000/api`

### Auth

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| POST | `/auth/login` | Publik | Login admin |
| GET | `/auth/me` | 🔒 Auth | Data user login |
| PUT | `/auth/ganti-password` | 🔒 Auth | Ganti password |

**Contoh login:**
```json
POST /api/auth/login
{
  "username": "admin",
  "password": "admin123"
}
```

Semua endpoint 🔒 wajib menyertakan header:
```
Authorization: Bearer <token>
```

---

### Berita

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/berita` | Publik | List berita terbit (`?kategori=&q=&page=&limit=`) |
| GET | `/berita/:slug` | Publik | Detail berita (views +1) |
| GET | `/admin/berita` | 🔒 Auth | List semua berita + draft |
| POST | `/admin/berita` | 🔒 Admin | Tambah berita (`multipart/form-data`, field `thumbnail`) |
| PUT | `/admin/berita/:id` | 🔒 Admin | Edit berita |
| DELETE | `/admin/berita/:id` | 🔒 Admin | Hapus berita |

**Kategori tersedia:** `Pemerintahan` `HUT RI` `Digital` `UMKM` `Sejarah` `Kesehatan` `Sosial` `Umum`

---

### Pengaduan Warga

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| POST | `/pengaduan` | Publik | Kirim pengaduan (max 5x/jam per IP) |
| GET | `/pengaduan/cek/:kode` | Publik | Cek status laporan |
| GET | `/admin/pengaduan` | 🔒 Auth | List pengaduan (`?status=&jenis=&q=`) |
| GET | `/admin/pengaduan/statistik` | 🔒 Auth | Ringkasan statistik |
| GET | `/admin/pengaduan/:id` | 🔒 Auth | Detail pengaduan |
| PUT | `/admin/pengaduan/:id/status` | 🔒 Auth | Update status + catatan |

**Contoh kirim pengaduan:**
```json
POST /api/pengaduan
{
  "nama": "Budi Santoso",
  "telepon": "08123456789",
  "rt_rw": "RT 003/RW 002",
  "jenis": "Infrastruktur & Fasilitas Umum",
  "judul": "Jalan di RT 003 berlubang",
  "isi": "Jalan sepanjang 50 meter di depan mushola berlubang dan berbahaya..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Pengaduan berhasil dikirim. Kode laporan Anda: ADU-XXXXX-YYYY. Simpan kode ini.",
  "data": { "kode": "ADU-XXXXX-YYYY", "id": 1 }
}
```

**Status pengaduan:** `masuk` → `diproses` → `selesai` / `ditolak`

---

### Galeri

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/galeri` | Publik | List foto (`?kategori=`) |
| POST | `/admin/galeri` | 🔒 Admin | Upload foto (`multipart`, field `file`) |
| PUT | `/admin/galeri/:id` | 🔒 Admin | Edit info foto |
| DELETE | `/admin/galeri/:id` | 🔒 Admin | Hapus foto (termasuk file) |

File foto diakses di: `http://localhost:3000/uploads/galeri/<filename>`

---

### Perangkat Desa

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/perangkat` | Publik | List perangkat aktif |
| POST | `/admin/perangkat` | 🔒 Admin | Tambah perangkat |
| PUT | `/admin/perangkat/:id` | 🔒 Admin | Edit |
| DELETE | `/admin/perangkat/:id` | 🔒 Admin | Hapus |

---

### Statistik Penduduk

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/statistik` | Publik | Data terkini |
| GET | `/statistik/riwayat` | Publik | Semua riwayat |
| POST | `/admin/statistik` | 🔒 Admin | Input data baru |
| PUT | `/admin/statistik/:id` | 🔒 Admin | Edit |

---

### Agenda / Kegiatan

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/agenda` | Publik | List agenda (`?mulai=&akhir=&kategori=`) |
| GET | `/agenda/mendatang` | Publik | 5 agenda ke depan |
| POST | `/admin/agenda` | 🔒 Auth | Tambah agenda |
| PUT | `/admin/agenda/:id` | 🔒 Auth | Edit |
| DELETE | `/admin/agenda/:id` | 🔒 Admin | Hapus |

---

### Info Desa (Profil / Konfigurasi)

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/info-desa` | Publik | Semua info (`?grup=identitas\|batas\|visimisi\|...`) |
| GET | `/admin/info-desa` | 🔒 Auth | Sama, untuk admin |
| PUT | `/admin/info-desa` | 🔒 Admin | Update satu field (`{ kunci, nilai, label?, grup? }`) |

**Grup info desa:** `identitas` `pejabat` `kontak` `batas` `geografi` `potensi` `visimisi`

---

### Pengumuman / Ticker

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/pengumuman` | Publik | List pengumuman aktif |
| POST | `/admin/pengumuman` | 🔒 Auth | Tambah |
| PUT | `/admin/pengumuman/:id` | 🔒 Auth | Edit |
| DELETE | `/admin/pengumuman/:id` | 🔒 Admin | Hapus |

---

### Dashboard Admin

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/admin/dashboard` | 🔒 Auth | Ringkasan semua data + berita & pengaduan terbaru |

---

## Role & Hak Akses

| Role | Hak Akses |
|---|---|
| `superadmin` | Full akses semua fitur |
| `admin` | CRUD berita, galeri, perangkat, statistik, pengumuman, agenda, info desa |
| `operator` | Baca semua data + update status pengaduan + tambah agenda & pengumuman |

---

## Environment Variables (.env)

```env
PORT=3000
JWT_SECRET=ganti_dengan_string_rahasia_panjang
JWT_EXPIRES_IN=7d
DB_DIALECT=sqlite
DB_STORAGE=./database.sqlite
UPLOAD_PATH=./uploads
UPLOAD_MAX_SIZE=5242880   # 5 MB
CORS_ORIGIN=http://localhost:8080,https://dabar.id
RATE_LIMIT_MAX=100
```

---

## Migrasi ke MySQL / PostgreSQL

Ganti `.env`:
```env
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=desa_dawuan
DB_USER=root
DB_PASS=password
```

Lalu update `src/config/database.js`:
```js
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT,
    port: process.env.DB_PORT,
  }
);
```

Install driver: `npm install mysql2` atau `npm install pg pg-hstore`

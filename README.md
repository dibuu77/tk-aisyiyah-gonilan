# Website TK Aisyiyah Gonilan

Website tugas kuliah dengan Django REST Framework sebagai API dan Next.js
sebagai frontend. Konten sekolah dikumpulkan dari informasi dan aset yang
diberikan untuk proyek ini. Jadwal agenda terverifikasi belum tersedia.

## Status data dan publikasi

- Pastikan angka, kontak, dan jadwal tetap akurat sebelum publikasi.
- Izin penggunaan logo/foto dan data yang belum dipublikasikan perlu didukung
  bukti tertulis. Lembar izin bertanda tangan dikumpulkan lewat Google
  Classroom, bukan diunggah ke repository.
- Deployment publik, domain, serta media permanen belum disiapkan.

## Identitas tugas

| Informasi | Status |
| --- | --- |
| Mata kuliah | Pemrograman Web berbasis Framework (TIF1336) |
| PRM/AUM yang dipilih | TK Aisyiyah Gonilan — konfirmasi pendaftaran ke dosen masih diperlukan |
| Jenis dan organisasi induk | AUM Pendidikan; PRA Gonilan Kartasura (verifikasi hierarki resmi masih diperlukan) |
| Anggota dan NIM | Faqih Indra Budiman — L200240024; Mada Kumba Avicenna — L200240057 |
| Pengurus pemberi izin | Tri Suprapti, S.Pd. (sesuai keterangan kelompok; bukti tertulis dikumpulkan lewat Classroom) |

Lengkapi tabel dengan informasi sebenarnya sebelum pengumpulan. Jangan
mengunggah lembar izin bertanda tangan ke repository.

## Sumber data dan izin

| Data/aset | Sumber | Tanggal diambil | Izin/kredit |
| --- | --- | --- | --- |
| Profil, sejarah, visi, misi, kontak, angka | TK Aisyiyah Gonilan melalui kontak WhatsApp | 2026-12-23 | Pihak TK mengonfirmasi 70 siswa aktif dan 8 guru aktif; pengurus pemberi izin: Tri Suprapti, S.Pd.; simpan bukti tertulis di Classroom |
| Pengurus, layanan/program, dan berita | Informasi serta bahan dari TK Aisyiyah Gonilan melalui WhatsApp | 2026-12-23 s.d. 2026-12-25 | Pastikan isi yang ditampilkan sesuai izin dan data terbaru |
| Alamat dan jam layanan | Google Maps TK Aisyiyah Gonilan | 2026-12-23 | Konfirmasikan perubahan jam kepada sekolah sebelum publikasi |
| Foto pengurus, kegiatan, dan layanan | Berkas foto yang diberikan untuk proyek; diklaim berasal dari TK Aisyiyah Gonilan | 2026-12-23 | Pastikan izin publikasi, terutama foto anak yang wajahnya dapat dikenali |
| Logo TK Aisyiyah Gonilan yang ditampilkan di situs | Berkas logo yang diberikan untuk proyek | 2026-12-25 | Izin penggunaan dikonfirmasi kelompok; simpan bukti tertulis di Classroom |
| Logo Muhammadiyah | [Wikimedia Commons — File:Muhammadiyah.svg](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg) | 2026-12-25 | K. H. Siradj Dahlan, vektor oleh Hibensis, lisensi CC BY-SA 4.0 (ditampilkan di footer tanpa diubah) |
| Situs PP Muhammadiyah | Situs resmi Muhammadiyah — <https://muhammadiyah.or.id/> | — | Tautan organisasi tingkat pusat; bukan tautan khusus PRA Gonilan |
| Instagram, YouTube, dan Google Maps | Profil Instagram TK Aisyiyah Gonilan dan Google Maps | 2026-12-23 | URL dicantumkan sebagai tautan terkait |
| Tautan resmi organisasi induk langsung | Belum diberikan atau dikonfirmasi pihak TK | — | Minta tautan resmi PRA/PDA/PWA dari pengurus; jangan menebak atau mengganti dengan tautan pusat |

## Kontribusi dan penggunaan ulang

- Draf pembagian kontribusi yang seimbang; cocokkan dan perbarui berdasarkan
  pekerjaan nyata sebelum dikumpulkan:

  | Anggota | Draf kontribusi |
  | --- | --- |
  | Faqih Indra Budiman | Backend Django/DRF, model/API/admin, dan tes backend |
  | Mada Kumba Avicenna | Frontend Next.js, integrasi API, dan tampilan responsif |
  | Bersama | Pengumpulan/verifikasi data, pengujian Docker, dokumentasi, dan presentasi |

  Riwayat Git sudah memuat commit dari kedua akun anggota: `dibu-969`
  (Faqih Indra Budiman) dan `mackz-624` (Mada Kumba Avicenna). Periksa kembali
  dan cocokkan tabel kontribusi dengan riwayat commit final sebelum
  pengumpulan.
- Kode Tugas 1 yang digunakan ulang: belum dicatat. Jika ada, cantumkan bagian
  dan repository asalnya; jangan mengklaim kode baru sebagai kode reuse.

## Arsitektur

```mermaid
flowchart LR
  Browser -->|HTTPS produksi / HTTP lokal| Frontend[Next.js]
  Frontend -->|REST API + JWT| Backend[Django REST Framework]
  Backend --> Database[(SQLite lokal / PostgreSQL produksi)]
  Backend --> Media[Media lokal / object storage produksi]
```

Platform, domain, DNS, PostgreSQL produksi, dan object storage belum dipilih.
Pilih dan catat setelah fitur serta data siap, tetapi sisakan waktu untuk
deploy, konfigurasi DNS/HTTPS, dan pengujian sebelum tenggat.

## Teknologi

- Backend: Django, Django REST Framework, JWT, PostgreSQL (SQLite lokal).
- Frontend: Next.js, React, Tailwind CSS.
- Container lokal: Docker Compose dengan PostgreSQL dan volume media.

## Menjalankan dengan Docker Compose

Perlu Docker Desktop dan Docker Compose.

1. Salin `.env.example` menjadi `.env`, lalu ubah `SECRET_KEY` dan
   `POSTGRES_PASSWORD` ke nilai acak milik sendiri. Jangan commit `.env`.
2. Dari root repository, jalankan:

   ```powershell
   docker compose up --build
   ```

3. Buka frontend di <http://localhost:3000>. API tersedia di
   <http://localhost:8000/api/> dan dokumentasi OpenAPI di
   <http://localhost:8000/api/docs/>.
4. Untuk mengisi database kosong dengan profil, pengurus, layanan, berita,
   foto, dan tautan:

   ```powershell
   docker compose exec api uv run python manage.py seed_data
   ```

   *(Di dalam container, `docker compose exec api python manage.py seed_data`
   juga dapat digunakan karena `/opt/venv` sudah aktif di `PATH`.)*

   Perintah seed menolak database yang sudah berisi konten agar tidak
   menimpanya. Untuk memperbarui konten impor pada database yang sudah diisi,
   jalankan `docker compose exec api uv run python manage.py import_school_content`.
   Perintah impor dapat dijalankan ulang untuk menyelaraskan data yang
   dikelolanya. Karena belum ada jadwal agenda yang dikonfirmasi, database
   seed tidak membuat agenda; halaman menampilkan status agenda belum tersedia.

   Buat akun staf untuk uji dashboard dengan
   `docker compose exec api uv run python manage.py createsuperuser`.
   Jangan menaruh username/password akun penilaian di repository; bagikan
   terpisah sesuai arahan dosen. Untuk menghentikan layanan, tekan `Ctrl+C`;
   data PostgreSQL dan media disimpan pada named volume.

Compose ditujukan untuk pengembangan lokal (`DEBUG=True`), bukan konfigurasi
produksi. Jangan gunakan nilai rahasia contoh pada layanan publik.

## Menjalankan tanpa Docker

### Backend

Pastikan Python 3.12+ dan `uv` tersedia.

```powershell
cd backend
uv sync --frozen
$env:DATABASE_URL = "sqlite:///db_demo.sqlite3"
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py runserver
```

Database `db_demo.sqlite3` terpisah dari `db.sqlite3` dan diabaikan Git.
`seed_data` mengisi database kosong dengan konten dan foto yang dikumpulkan.
Perintah ini berhenti jika database sudah berisi konten. Untuk memperbarui
konten impor yang sudah ada, jalankan `uv run python manage.py import_school_content`;
perintah impor dapat dijalankan ulang. Belum ada agenda terverifikasi, sehingga
beranda menampilkan keterangan bahwa agenda belum tersedia sampai sekolah
memberikan jadwal resmi.

### Frontend

Di terminal lain:

```powershell
cd frontend
npm ci
```

Buat `frontend/.env.local` dengan:

```dotenv
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
API_INTERNAL_URL=http://127.0.0.1:8000
```

Lalu jalankan:

```powershell
npm run dev
```

Buka <http://localhost:3000>. File `.env.local` tidak boleh dimasukkan ke Git.

## Fitur dan akses

- Halaman publik mengambil profil, layanan, berita terbit, pengurus, agenda,
  serta tautan dari REST API.
- Formulir kontak menyimpan pesan dan dilindungi validasi serta pembatasan
  permintaan.
- Endpoint pengelolaan berita/pesan dan autentikasi JWT hanya untuk pengguna
  staf. Buat akun staf secara lokal dengan `python manage.py createsuperuser`.
- Dashboard menyimpan token pada `sessionStorage` browser. Ini membatasi umur
  token ke sesi tab, tetapi tidak membuat penyimpanan tersebut tahan terhadap
  XSS. Access token berlaku 30 menit dan refresh token 1 hari; dashboard
  mencoba memperbarui access token, lalu mengarahkan pengguna ke login jika
  refresh gagal. Risiko XSS tetap perlu ditinjau sebelum autentikasi produksi.
- API publik: `/api/profil/`, `/api/pengurus/`, `/api/layanan/`,
  `/api/layanan/<slug>/`, `/api/berita/` (`?page=`, `?search=`),
  `/api/berita/<slug>/`, `/api/agenda/` (`?waktu=akan-datang` /
  `?waktu=selesai`), `/api/tautan/`, dan `POST /api/pesan/`.
- Dokumentasi API: `/api/schema/` (OpenAPI) dan `/api/docs/` (Swagger UI).
- Autentikasi dan kelola (khusus staf): `/api/auth/token/`,
  `/api/auth/token/refresh/`, `/api/auth/me/`, `/api/kelola/berita/`, dan
  `/api/kelola/pesan/` (termasuk aksi `POST /api/kelola/pesan/<id>/dibaca/`).

## Environment variables

| File/variabel | Fungsi |
| --- | --- |
| `backend/.env.example` | `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, CORS/CSRF, `DATABASE_URL`, dan konfigurasi opsional S3 (`AWS_STORAGE_BUCKET_NAME`, `AWS_S3_REGION_NAME`, `AWS_S3_ENDPOINT_URL`, `AWS_S3_CUSTOM_DOMAIN`, `AWS_S3_ADDRESSING_STYLE`, `AWS_S3_SIGNATURE_VERSION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) |
| `.env.example` | Variabel lokal Docker Compose: secret Django dan kredensial PostgreSQL; ganti placeholder sebelum dipakai |
| `frontend/.env.example` | `NEXT_PUBLIC_API_URL` untuk browser dan `API_INTERNAL_URL` untuk Next.js di jaringan Docker |
| `PORT` | Port Gunicorn; default `8000` |

Jangan commit `.env`, `.env.local`, password, token, atau access key. Untuk
produksi, isi `DEBUG=False`, secret yang kuat, host dan origin HTTPS yang tepat,
PostgreSQL, serta object storage persisten melalui environment platform.

## Checklist produksi dan pengumpulan

Bagian Docker lokal sudah diuji. Bagian deployment, domain, DNS, video, dan
slide di bawah ini **belum dikerjakan** dan perlu dilengkapi sebelum tenggat:

| Item tugas | Status/nilai yang akan diisi |
| --- | --- |
| Uji Docker lokal (`db`, `api`, `web`, `seed_data`, `createsuperuser`, `/admin/`) | Sudah diuji lokal (`DEBUG=True`); uji ulang sekali dengan `DEBUG=False` sebelum demo |
| Platform frontend/backend/database/media | Belum dipilih (rencana: Vercel, Render, Neon PostgreSQL, Supabase Storage / Cloudflare R2) |
| Domain frontend dan registrar | Belum didaftarkan |
| URL frontend, API, dan `/api/docs/` | Belum tersedia |
| Akun demo staf untuk dosen | Dibuat dan dikirim terpisah; jangan commit |
| Video demo 5–10 menit | Belum direkam |
| Slide PDF dan presentasi kelas | Belum disiapkan |

### Informasi domain dan DNS (isi setelah deploy)

- Registrar: *Belum didaftarkan*
- Nama domain: *Belum didaftarkan*

| Tipe | Name / Host | Value / Target | Keterangan |
| --- | --- | --- | --- |
| CNAME | *Belum diisi* | *Belum diisi* | Subdomain frontend |
| CNAME | *Opsional* | *Opsional* | Subdomain API (bonus) |

Video perlu memperlihatkan halaman publik/responsif, Swagger, login dashboard,
tambah berita bergambar, validasi/kirim pesan, Docker dari clone bersih, serta
konfigurasi domain/environment dengan rahasia disamarkan.

## Pengujian

```powershell
cd backend
uv run python manage.py test core
uv run python manage.py check
uv run python manage.py makemigrations --check --dry-run
```

```powershell
cd frontend
npm run lint
npm run build
```

CI menjalankan pemeriksaan backend dan frontend pada push serta pull request.

## Data tugas yang masih harus dilengkapi

- Konfirmasi pendaftaran objek ke dosen dan verifikasi organisasi induk.
- Verifikasi data/kontak yang ditampilkan dan simpan bukti izin tertulis di
  tempat yang diminta dosen (jangan unggah lembar bertanda tangan ke GitHub).
- Pastikan izin tertulis penggunaan logo TK dan foto anak/pengurus sudah ada.
- Tambahkan hingga tiga agenda mendatang setelah jadwalnya dikonfirmasi pihak
  sekolah; saat ini halaman menampilkan bahwa agenda terverifikasi belum tersedia.
- Pilih platform deployment, domain pribadi, DNS, PostgreSQL produksi, dan
  object storage; dokumentasikan URL produksinya.
- Uji ulang Docker dengan `DEBUG=False` serta persistensi volume setelah `down`/`up`,
  siapkan akun penilai secara terpisah, video demo, dan slide PDF.

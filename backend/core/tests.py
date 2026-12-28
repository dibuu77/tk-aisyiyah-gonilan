
from datetime import timedelta
from io import BytesIO
from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command, CommandError
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from .models import (
    Agenda,
    Berita,
    Layanan,
    LayananGambar,
    PesanMasuk,
    Pengurus,
    Profil,
    TautanTerkait,
)


class HealthCheckTest(APITestCase):
    def test_health_check(self):
        response = self.client.get("/api/health/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "success")


class ProfilAPITest(APITestCase):
    def test_profil_tidak_ditemukan(self):
        response = self.client.get("/api/profil/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_profil_berhasil_diambil(self):
        Profil.objects.create(
            nama="TK Aisyiyah Gonilan",
            nama_singkat="TK Aisyiyah",
            tagline="Sekolah Ramah Anak",
            tentang="Profil sekolah",
            sejarah="Sejarah sekolah",
            visi="Visi sekolah",
            misi="Misi sekolah",
            tujuan="Tujuan sekolah",
            alamat="Gonilan, Kartasura",
            telepon="08123456789",
            email="sekolah@example.com",
        )

        response = self.client.get("/api/profil/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["nama"], "TK Aisyiyah Gonilan")

    def test_profil_tidak_boleh_memiliki_baris_kedua(self):
        Profil.objects.create(nama="Profil pertama", nama_singkat="Pertama")

        with self.assertRaises(ValidationError):
            Profil.objects.create(nama="Profil kedua", nama_singkat="Kedua")


class LayananAPITest(APITestCase):
    def test_layanan_list(self):
        response = self.client.get("/api/layanan/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)

    def test_endpoint_publik_tidak_menerima_perubahan(self):
        response = self.client.post(
            "/api/layanan/",
            {"nama": "Tidak boleh ditambahkan"},
        )

        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def test_slug_layanan_terjaga_unik(self):
        first = Layanan.objects.create(
            nama="Program Contoh",
            ringkasan="Ringkasan",
            deskripsi="Deskripsi",
        )
        second = Layanan.objects.create(
            nama="Program Contoh",
            ringkasan="Ringkasan lain",
            deskripsi="Deskripsi lain",
        )

        self.assertNotEqual(first.slug, second.slug)

    def test_layanan_menyertakan_galeri_terurut(self):
        image_buffer = BytesIO()
        Image.new("RGB", (10, 10), color="green").save(image_buffer, format="PNG")
        layanan = Layanan.objects.create(
            nama="Program Galeri",
            ringkasan="Ringkasan",
            deskripsi="Deskripsi",
        )
        with TemporaryDirectory() as media_dir, override_settings(MEDIA_ROOT=media_dir):
            LayananGambar.objects.create(
                layanan=layanan,
                gambar=SimpleUploadedFile("b.png", image_buffer.getvalue(), content_type="image/png"),
                kredit_gambar="Dokumentasi sekolah",
                keterangan="Slide 2",
                urutan=2,
            )
            LayananGambar.objects.create(
                layanan=layanan,
                gambar=SimpleUploadedFile("a.png", image_buffer.getvalue(), content_type="image/png"),
                kredit_gambar="Dokumentasi sekolah",
                keterangan="Slide 1",
                urutan=1,
            )
            response = self.client.get(f"/api/layanan/{layanan.slug}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [item["keterangan"] for item in response.data["galeri"]],
            ["Slide 1", "Slide 2"],
        )


class BeritaAPITest(APITestCase):
    def test_berita_list(self):
        response = self.client.get("/api/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_berita_hanya_menampilkan_published(self):
        Berita.objects.create(
            judul="Berita Pengujian",
            ringkasan="Ringkasan pengujian",
            isi="Isi berita pengujian",
            tanggal_terbit=timezone.now() - timedelta(days=1),
            status="DRAFT",
        )

        response = self.client.get("/api/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 0)

    def test_berita_bertanggal_masa_depan_tidak_tampil(self):
        berita = Berita.objects.create(
            judul="Berita Masa Depan",
            ringkasan="Ringkasan",
            isi="Isi berita",
            tanggal_terbit=timezone.now() + timedelta(days=1),
            status="PUBLISHED",
        )

        list_response = self.client.get("/api/berita/")
        detail_response = self.client.get(f"/api/berita/{berita.slug}/")

        self.assertEqual(list_response.data["count"], 0)
        self.assertEqual(detail_response.status_code, status.HTTP_404_NOT_FOUND)

    def test_pencarian_berita_mencakup_isi(self):
        Berita.objects.create(
            judul="Judul Berbeda",
            ringkasan="Ringkasan",
            isi="Kata kunci ada di isi",
            tanggal_terbit=timezone.now() - timedelta(days=1),
            status="PUBLISHED",
        )

        response = self.client.get("/api/berita/?search=kunci")

        self.assertEqual(response.data["count"], 1)

    def test_pagination_berita_enam_per_halaman(self):
        for index in range(7):
            Berita.objects.create(
                judul=f"Berita {index}",
                ringkasan="Ringkasan",
                isi="Isi berita",
                tanggal_terbit=timezone.now() - timedelta(days=index + 1),
                status="PUBLISHED",
            )

        response = self.client.get("/api/berita/?page=1")

        self.assertEqual(response.data["count"], 7)
        self.assertEqual(len(response.data["results"]), 6)

    def test_url_gambar_berita_berbentuk_absolut(self):
        staff = get_user_model().objects.create_user(
            username="staff-gambar",
            password="test-password",
            is_staff=True,
        )
        self.client.force_authenticate(user=staff)
        image_buffer = BytesIO()
        Image.new("RGB", (1, 1), color="green").save(image_buffer, format="PNG")
        upload = SimpleUploadedFile(
            "sampul.png",
            image_buffer.getvalue(),
            content_type="image/png",
        )
        payload = {
            "judul": "Berita dengan Gambar",
            "ringkasan": "Ringkasan berita bergambar",
            "isi": "Isi berita bergambar untuk pengujian.",
            "tanggal_terbit": timezone.now().isoformat(),
            "status": "DRAFT",
            "gambar_sampul": upload,
            "kredit_gambar": "Dokumentasi internal untuk tes",
        }

        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                response = self.client.post(
                    "/api/kelola/berita/",
                    payload,
                    format="multipart",
                )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data["gambar_sampul"].startswith("http://testserver/"))


class AgendaAPITest(APITestCase):
    def test_agenda_list(self):
        response = self.client.get("/api/agenda/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_filter_agenda_akan_datang_dan_selesai(self):
        Agenda.objects.create(
            nama_kegiatan="Agenda lampau",
            waktu_mulai=timezone.now() - timedelta(days=1),
            tempat="Sekolah",
        )
        Agenda.objects.create(
            nama_kegiatan="Agenda mendatang",
            waktu_mulai=timezone.now() + timedelta(days=1),
            tempat="Sekolah",
        )

        upcoming = self.client.get("/api/agenda/?waktu=akan-datang")
        completed = self.client.get("/api/agenda/?waktu=selesai")

        self.assertEqual(len(upcoming.data), 1)
        self.assertEqual(upcoming.data[0]["nama_kegiatan"], "Agenda mendatang")
        self.assertEqual(len(completed.data), 1)
        self.assertEqual(completed.data[0]["nama_kegiatan"], "Agenda lampau")

    def test_filter_agenda_menolak_parameter_tidak_valid(self):
        response = self.client.get("/api/agenda/?waktu=tidak-valid")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class PesanAPITest(APITestCase):
    def setUp(self):
        cache.clear()

    def test_pesan_valid_tersimpan(self):
        response = self.client.post(
            "/api/pesan/",
            {
                "nama": "Pengunjung",
                "email": "pengunjung@example.com",
                "subjek": "Pertanyaan sekolah",
                "pesan": "Saya ingin bertanya mengenai pendaftaran.",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)

    def test_pesan_tidak_valid_ditolak_per_field(self):
        response = self.client.post(
            "/api/pesan/",
            {
                "nama": "Pengunjung",
                "email": "pengunjung@example.com",
                "subjek": "Pertanyaan",
                "pesan": "Pendek",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("pesan", response.data["errors"])

    def test_pesan_dibatasi_lima_per_jam(self):
        payload = {
            "nama": "Pengunjung",
            "email": "pengunjung@example.com",
            "subjek": "Pertanyaan sekolah",
            "pesan": "Saya ingin bertanya mengenai pendaftaran.",
        }

        for _ in range(5):
            response = self.client.post("/api/pesan/", payload)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        response = self.client.post("/api/pesan/", payload)

        self.assertEqual(response.status_code, status.HTTP_429_TOO_MANY_REQUESTS)


class StaffApiTest(APITestCase):
    def test_endpoint_kelola_memerlukan_staf(self):
        response = self.client.get("/api/kelola/berita/")

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_staf_dapat_membuat_berita(self):
        staff = get_user_model().objects.create_user(
            username="staff",
            password="test-password",
            is_staff=True,
        )
        token_response = self.client.post(
            "/api/auth/token/",
            {"username": "staff", "password": "test-password"},
        )
        self.assertEqual(token_response.status_code, status.HTTP_200_OK)
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {token_response.data['access']}"
        )

        response = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Baru",
                "ringkasan": "Ringkasan berita",
                "isi": "Isi berita lengkap",
                "tanggal_terbit": timezone.now().isoformat(),
                "status": "DRAFT",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Berita.objects.get().status, "DRAFT")

    def test_pengguna_non_staf_ditolak(self):
        user = get_user_model().objects.create_user(
            username="pengguna",
            password="test-password",
        )
        self.client.force_authenticate(user=user)

        response = self.client.get("/api/kelola/berita/")

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_login_token_hanya_untuk_staf(self):
        User = get_user_model()
        User.objects.create_user(
            username="staff-login",
            password="test-password",
            is_staff=True,
        )
        User.objects.create_user(
            username="pengguna-login",
            password="test-password",
        )

        staff_response = self.client.post(
            "/api/auth/token/",
            {"username": "staff-login", "password": "test-password"},
        )
        user_response = self.client.post(
            "/api/auth/token/",
            {"username": "pengguna-login", "password": "test-password"},
        )

        self.assertEqual(staff_response.status_code, status.HTTP_200_OK)
        self.assertIn("access", staff_response.data)
        self.assertEqual(user_response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_staff_dapat_menandai_pesan_dibaca(self):
        staff = get_user_model().objects.create_user(
            username="staff-pesan",
            password="test-password",
            is_staff=True,
        )
        pesan = PesanMasuk.objects.create(
            nama="Pengunjung",
            email="pengunjung@example.com",
            subjek="Pertanyaan",
            pesan="Saya ingin bertanya mengenai pendaftaran.",
        )
        self.client.force_authenticate(user=staff)

        response = self.client.post(
            f"/api/kelola/pesan/{pesan.pk}/dibaca/"
        )

        pesan.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(pesan.sudah_dibaca)


class PengurusAPITest(APITestCase):
    def test_pengurus_list(self):
        response = self.client.get("/api/pengurus/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)


class TautanAPITest(APITestCase):
    def test_tautan_list(self):
        response = self.client.get("/api/tautan/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)


class ApiDocumentationTest(APITestCase):
    def test_swagger_docs_tersedia_di_rute_tugas(self):
        response = self.client.get("/api/docs/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)


class SeedDataCommandTest(APITestCase):
    def test_seed_data_hanya_mengisi_database_kosong(self):
        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                call_command("seed_data")

                self.assertEqual(Profil.objects.count(), 1)
                self.assertEqual(Layanan.objects.count(), 4)
                self.assertEqual(Berita.objects.count(), 3)
                self.assertEqual(Pengurus.objects.count(), 2)
                self.assertEqual(Agenda.objects.count(), 2)
                self.assertEqual(TautanTerkait.objects.count(), 4)

                profile = Profil.objects.get()
                self.assertEqual(profile.nama, "TK Aisyiyah Gonilan")
                self.assertEqual(profile.statistik_1_label, "NSS")
                self.assertEqual(profile.statistik_3_label, "Siswa Aktif")
                self.assertEqual(profile.statistik_3_nilai, "70")
                self.assertEqual(profile.siswa_aktif, 70)
                self.assertEqual(profile.guru_aktif, 8)
                self.assertFalse(Profil.objects.filter(nama__contains="[DEMO]").exists())
                self.assertTrue(
                    TautanTerkait.objects.filter(
                        nama="PP Muhammadiyah",
                        url="https://muhammadiyah.or.id/",
                    ).exists()
                )
                self.assertTrue(
                    Pengurus.objects.get(jabatan="Kepala Sekolah").foto
                )
                self.assertTrue(
                    Layanan.objects.get(slug="kbm-dengan-ifp").gambar
                )
                self.assertTrue(
                    Berita.objects.get(
                        slug="manasik-haji-anak-di-donohudan"
                    ).gambar_sampul
                )
                self.assertFalse(
                    Layanan.objects.filter(nama__startswith="[DEMO]").exists()
                )
                self.assertFalse(
                    Berita.objects.filter(judul__startswith="[DEMO]").exists()
                )

    def test_seed_data_menolak_mengubah_data_yang_sudah_ada(self):
        Profil.objects.create(nama="Profil manual", nama_singkat="Manual")

        with self.assertRaises(CommandError):
            call_command("seed_data")

        self.assertEqual(Profil.objects.get().nama, "Profil manual")


class ImportSchoolContentCommandTest(APITestCase):
    def test_import_menghapus_agenda_contoh_dan_menjaga_agenda_resmi(self):
        now = timezone.now()
        Agenda.objects.create(
            nama_kegiatan="Contoh agenda mendatang: Hari Kreativitas dan Bermain",
            waktu_mulai=now + timedelta(days=30),
            tempat="TK Aisyiyah Gonilan",
        )
        Agenda.objects.create(
            nama_kegiatan="Contoh agenda selesai: Kegiatan Belajar dan Bermain",
            waktu_mulai=now - timedelta(days=30),
            tempat="TK Aisyiyah Gonilan",
        )
        verified_agenda = Agenda.objects.create(
            nama_kegiatan="Agenda terverifikasi",
            waktu_mulai=now + timedelta(days=60),
            tempat="TK Aisyiyah Gonilan",
        )

        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                call_command("import_school_content")

        self.assertFalse(
            Agenda.objects.filter(
                nama_kegiatan__startswith="Contoh agenda"
            ).exists()
        )
        self.assertTrue(Agenda.objects.filter(id=verified_agenda.id).exists())

    def test_import_konten_menyimpan_foto_dan_aman_diulang(self):
        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                call_command("seed_data")
                call_command("import_school_content")
                profile = Profil.objects.get()
                self.assertIn("lembaga pendidikan anak usia dini", profile.sejarah)
                self.assertEqual(
                    profile.tentang,
                    (
                        "Lembaga Pendidikan yang mencetak generasi taqwa. "
                        "Menuju Sekolah Ramah Anak."
                    ),
                )
                self.assertIn("generasi berbasis Al-Islam", profile.visi)
                self.assertIn("Membangun pondasi karakter", profile.misi)
                self.assertIn("layanan pendidikan anak usia dini", profile.tujuan)
                profile.sejarah = "Sejarah terkonfirmasi"
                profile.tentang = "Tentang terkonfirmasi"
                profile.visi = "Visi terkonfirmasi"
                profile.misi = "Misi terkonfirmasi"
                profile.tujuan = "Tujuan terkonfirmasi"
                profile.save()
                call_command("import_school_content")

        self.assertEqual(Pengurus.objects.count(), 2)
        self.assertEqual(Layanan.objects.count(), 4)
        self.assertEqual(Berita.objects.count(), 3)
        outbound = Berita.objects.get(slug="outbound-di-kampung-karet-karanganyar")
        self.assertEqual(outbound.galeri.count(), 1)
        self.assertEqual(Agenda.objects.count(), 2)
        self.assertTrue(
            Agenda.objects.filter(
                nama_kegiatan="Lomba memperingati isra' mi'raj"
            ).exists()
        )
        self.assertTrue(
            Agenda.objects.filter(nama_kegiatan="outbound new Rivermoon").exists()
        )
        profile = Profil.objects.get()
        self.assertEqual(profile.nama, "TK Aisyiyah Gonilan")
        self.assertEqual(profile.nama_singkat, "")
        self.assertEqual(profile.organisasi_induk, "PRA Gonilan Kartasura")
        self.assertEqual(profile.tagline, "")
        self.assertEqual(profile.tentang, "Tentang terkonfirmasi")
        self.assertEqual(profile.sejarah, "Sejarah terkonfirmasi")
        self.assertEqual(profile.visi, "Visi terkonfirmasi")
        self.assertEqual(profile.misi, "Misi terkonfirmasi")
        self.assertEqual(profile.tujuan, "Tujuan terkonfirmasi")
        self.assertEqual(
            profile.alamat,
            (
                "Geduren, Gonilan, Kecamatan Kartasura, Kabupaten Sukoharjo, "
                "Jawa Tengah 57169"
            ),
        )
        self.assertEqual(profile.telepon, "085803203603")
        self.assertEqual(profile.email, "tkaisygonilan@gmail.com")
        self.assertEqual(profile.jam_layanan, "07.30 - 12.30")
        self.assertEqual(profile.siswa_aktif, 70)
        self.assertEqual(profile.guru_aktif, 8)
        self.assertEqual(profile.statistik_1_nilai, "002031112044")
        self.assertEqual(profile.statistik_2_nilai, "20342397")
        self.assertEqual(profile.statistik_3_label, "Siswa Aktif")
        self.assertEqual(profile.statistik_3_nilai, "70")
        self.assertEqual(TautanTerkait.objects.count(), 4)
        self.assertFalse(
            Pengurus.objects.filter(nama__startswith="Pengurus Demo").exists()
        )
        self.assertFalse(
            Layanan.objects.filter(nama__startswith="[DEMO]").exists()
        )
        self.assertFalse(
            Berita.objects.filter(judul__startswith="[DEMO]").exists()
        )
        self.assertFalse(
            Agenda.objects.filter(nama_kegiatan__startswith="[DEMO]").exists()
        )
        self.assertTrue(Pengurus.objects.get(jabatan="Kepala Sekolah").foto)
        self.assertTrue(Layanan.objects.get(slug="kbm-dengan-ifp").gambar)
        self.assertIn(
            "tumbuh kembang ananda",
            Layanan.objects.get(slug="awalussanah").deskripsi,
        )
        self.assertIn(
            "2027/2028",
            Layanan.objects.get(
                slug="penerimaan-peserta-didik-baru"
            ).nama,
        )
        self.assertIn(
            "pembelajaran sambil bermain",
            Layanan.objects.get(
                slug="penerimaan-peserta-didik-baru"
            ).deskripsi,
        )
        self.assertNotIn(
            "Kuota pendaftaran",
            Layanan.objects.get(
                slug="penerimaan-peserta-didik-baru"
            ).ringkasan,
        )
        self.assertIn(
            "Papan Interaktif Digital",
            Layanan.objects.get(slug="pembelajaran-interaktif").deskripsi,
        )
        self.assertIn(
            "sampah organik dan",
            Layanan.objects.get(slug="kbm-dengan-ifp").deskripsi,
        )
        self.assertFalse(Layanan.objects.filter(slug="ekstrakurikuler").exists())
        self.assertTrue(
            Berita.objects.get(slug="manasik-haji-anak-di-donohudan").gambar_sampul
        )
        self.assertIn(
            "guru pendamping",
            Berita.objects.get(
                slug="manasik-haji-anak-di-donohudan"
            ).isi,
        )
        self.assertIn(
            "Outing Class",
            Berita.objects.get(
                slug="puncak-tema-di-balekambang-solo"
            ).ringkasan,
        )
        self.assertIn(
            "belajar kerja sama",
            Berita.objects.get(
                slug="outbound-di-kampung-karet-karanganyar"
            ).isi,
        )

    def test_import_memulihkan_file_foto_hilang_di_storage_lokal(self):
        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                call_command("seed_data")
                layanan = Layanan.objects.get(slug="awalussanah")
                berita = Berita.objects.get(
                    slug="outbound-di-kampung-karet-karanganyar"
                )
                gallery_item = berita.galeri.get(urutan=1)
                expected_paths = (
                    layanan.gambar.name,
                    berita.gambar_sampul.name,
                    gallery_item.gambar.name,
                )

                # Simulasi clone baru yang terhubung ke DB bersama tapi media lokal kosong
                layanan.gambar.storage.delete(layanan.gambar.name)
                berita.gambar_sampul.storage.delete(berita.gambar_sampul.name)
                gallery_item.gambar.storage.delete(gallery_item.gambar.name)
                self.assertFalse(layanan.gambar.storage.exists(layanan.gambar.name))
                self.assertFalse(
                    berita.gambar_sampul.storage.exists(berita.gambar_sampul.name)
                )
                self.assertFalse(
                    gallery_item.gambar.storage.exists(gallery_item.gambar.name)
                )

                call_command("import_school_content")

                layanan.refresh_from_db()
                berita.refresh_from_db()
                gallery_item.refresh_from_db()
                self.assertEqual(
                    (
                        layanan.gambar.name,
                        berita.gambar_sampul.name,
                        gallery_item.gambar.name,
                    ),
                    expected_paths,
                )
                self.assertTrue(layanan.gambar.storage.exists(layanan.gambar.name))
                self.assertTrue(
                    berita.gambar_sampul.storage.exists(berita.gambar_sampul.name)
                )
                self.assertTrue(
                    gallery_item.gambar.storage.exists(gallery_item.gambar.name)
                )

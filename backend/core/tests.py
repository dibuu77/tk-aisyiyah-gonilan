
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Profil, Berita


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
            alamat="Gonilan, Kartasura",
            telepon="08123456789",
            email="sekolah@example.com",
        )

        response = self.client.get("/api/profil/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["data"]["nama"], "TK Aisyiyah Gonilan")


class LayananAPITest(APITestCase):
    def test_layanan_list(self):
        response = self.client.get("/api/layanan/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "success")


class BeritaAPITest(APITestCase):
    def test_berita_list(self):
        response = self.client.get("/api/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_berita_hanya_menampilkan_published(self):
        Berita.objects.create(
            judul="Berita Pengujian",
            ringkasan="Ringkasan pengujian",
            isi="Isi berita pengujian",
            tanggal_terbit="2026-12-09",
            status="DRAFT",
        )

        response = self.client.get("/api/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["pagination"]["total_data"], 0)


class AgendaAPITest(APITestCase):
    def test_agenda_list(self):
        response = self.client.get("/api/agenda/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)


class PengurusAPITest(APITestCase):
    def test_pengurus_list(self):
        response = self.client.get("/api/pengurus/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)


class TautanAPITest(APITestCase):
    def test_tautan_list(self):
        response = self.client.get("/api/tautan/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

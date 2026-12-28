from datetime import datetime
from zoneinfo import ZoneInfo

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from core.models import (
    Agenda,
    Berita,
    BeritaGambar,
    Layanan,
    Pengurus,
    Profil,
    TautanTerkait,
)


CONTENT_ROOT = settings.BASE_DIR / "core" / "content_assets"
MAPS_ADDRESS = (
    "Geduren, Gonilan, Kecamatan Kartasura, Kabupaten Sukoharjo, "
    "Jawa Tengah 57169"
)
PREVIOUS_MAPS_ADDRESS = (
    "FQ27+2PJ, Geduren, Gonilan, Kecamatan Kartasura, Kabupaten Sukoharjo, "
    "Jawa Tengah 57169"
)
SCHOOL_HISTORY = (
    "TK Aisyiyah Gonilan merupakan lembaga pendidikan anak usia dini yang "
    "berlokasi di wilayah Gonilan, Kecamatan Kartasura, Kabupaten Sukoharjo. "
    "Sebagai bagian dari lembaga pendidikan Aisyiyah, TK Aisyiyah Gonilan "
    "berperan dalam memberikan layanan pendidikan bagi anak usia dini dengan "
    "memperhatikan perkembangan, pembentukan karakter, serta penanaman "
    "nilai-nilai keislaman. Dalam pelaksanaan pendidikannya, sekolah "
    "menyelenggarakan berbagai kegiatan pembelajaran, pembiasaan keagamaan, "
    "dan kegiatan pengembangan kreativitas anak."
)
SCHOOL_APPROACH = (
    "Berdasarkan gambaran dari penelitian UMS yang dibagikan:\n"
    "- Pembelajaran disesuaikan dengan perkembangan anak usia dini.\n"
    "- Mengembangkan karakter dan kegiatan keagamaan.\n"
    "- Membiasakan kegiatan seperti salat Dhuha berjamaah.\n"
    "- Menyelenggarakan kegiatan ekstrakurikuler dan peringatan hari besar.\n"
    "- Mengembangkan kemampuan anak melalui pembelajaran dan bermain."
)
SCHOOL_ABOUT = (
    "Lembaga Pendidikan yang mencetak generasi taqwa. "
    "Menuju Sekolah Ramah Anak."
)
SCHOOL_VISION = (
    "Terbentuknya generasi berbasis Al-Islam, Ke-’Aisyiyahan/Ke-Muhammadiyahan "
    "yang beriman, bertaqwa, berakhlak karimah, percaya diri, sehat, kreatif, "
    "inovatif, adaptif, dan responsif terhadap perkembangan zaman, serta "
    "menjunjung tinggi nilai nasional melalui pembelajaran mendalam yang "
    "menyenangkan dan bermakna."
)
PREVIOUS_SCHOOL_VISION = (
    "Terwujudnya generasi anak usia dini yang beriman, berakhlak mulia, "
    "mandiri, kreatif, dan memiliki semangat belajar melalui pendidikan "
    "yang menyenangkan dan berlandaskan nilai-nilai Islam."
)
SCHOOL_MISSION = (
    "Membangun pondasi karakter sesuai nilai-nilai Al-Islam, "
    "Ke-’Aisyiyahan/Ke-Muhammadiyahan.\n"
    "Menyelenggarakan pembelajaran yang mindful (sadar dan aktif), meaningful "
    "(bermakna), dan joyful (menyenangkan dan memotivasi).\n"
    "Mengembangkan peran guru sebagai fasilitator pembelajaran anak.\n"
    "Menjalin kolaborasi dengan orang tua dan komunitas."
)
PREVIOUS_SCHOOL_MISSION = (
    "Menanamkan nilai-nilai keislaman dan membiasakan perilaku berakhlak "
    "mulia sejak dini.\n"
    "Mengembangkan potensi anak sesuai tahap pertumbuhan dan perkembangannya.\n"
    "Menciptakan lingkungan belajar yang aman, nyaman, kreatif, dan "
    "menyenangkan.\n"
    "Menumbuhkan sikap mandiri, disiplin, percaya diri, dan bertanggung jawab.\n"
    "Membangun kerja sama antara sekolah, orang tua, dan masyarakat dalam "
    "mendukung perkembangan anak."
)
SCHOOL_GOALS = (
    "Memberikan layanan pendidikan anak usia dini yang berkualitas.\n"
    "Memberikan kurikulum yang bermuatan nilai-nilai Al-Islam, "
    "Ke-’Aisyiyahan/Ke-Muhammadiyahan.\n"
    "Mewujudkan anak usia dini yang beriman, bertakwa, berakhlak karimah, "
    "memiliki kesehatan fisik dan mental yang optimal, kreatif, inovatif, "
    "adaptif, dan responsif terhadap perkembangan zaman.\n"
    "Mempersiapkan kesiapan sekolah yang mencakup kemampuan akademik dasar, "
    "sosial-emosional, dan kemandirian yang diperlukan untuk melanjutkan "
    "pendidikan ke jenjang berikutnya."
)
PREVIOUS_ABOUT = "TK Aisyiyah Gonilan berada di bawah PRA Gonilan Kartasura."
MAPS_URL = (
    "https://www.google.com/maps/place/Tk+Aisyiyah+Gonilan/"
    "@-7.5499058,110.7642669,17z/data=!3m1!4b1!4m6!3m5!"
    "1s0x2e7a146097c1c56d:0x20e0b742458ba97e!8m2!3d-7.5499058!"
    "4d110.7642669!16s%2Fg%2F11gdm63bfy"
)


class Command(BaseCommand):
    help = "Impor foto dan konten TK Aisyiyah Gonilan yang telah dikumpulkan."

    @transaction.atomic
    def handle(self, *args, **options):
        profile = Profil.objects.filter(
            nama="TK Aisyiyah Gonilan — DATA DEMO"
        ).first()
        if not profile:
            profile = Profil.objects.filter(
                nama="TK Aisyiyah Gonilan"
            ).first()

        if not profile:
            profile = Profil.objects.create(
                nama="TK Aisyiyah Gonilan",
                nama_singkat="",
                jenis="AUM_PENDIDIKAN",
                organisasi_induk="PRA Gonilan Kartasura",
                tentang=SCHOOL_ABOUT,
                sejarah=SCHOOL_HISTORY,
                visi=SCHOOL_VISION,
                misi=SCHOOL_MISSION,
                tujuan=SCHOOL_GOALS,
                alamat=MAPS_ADDRESS,
                telepon="085803203603",
                email="tkaisygonilan@gmail.com",
                jam_layanan="07.30 - 12.30",
                siswa_aktif=70,
                guru_aktif=8,
                statistik_1_label="NSS",
                statistik_1_nilai="002031112044",
                statistik_2_label="NPSN",
                statistik_2_nilai="20342397",
            )

        profile.nama = "TK Aisyiyah Gonilan"
        profile.nama_singkat = ""
        profile.organisasi_induk = "PRA Gonilan Kartasura"
        profile.tagline = ""
        if not profile.tentang or profile.tentang in {
            SCHOOL_APPROACH,
            PREVIOUS_ABOUT,
            "[DEMO] Deskripsi profil sementara. Ganti setelah data resmi "
            "dikonfirmasi dan izin penggunaan diperoleh.",
        }:
            profile.tentang = SCHOOL_ABOUT
        if not profile.sejarah or profile.sejarah.startswith("[DEMO]"):
            profile.sejarah = SCHOOL_HISTORY
        if (
            not profile.visi
            or profile.visi.startswith("[DEMO]")
            or profile.visi == PREVIOUS_SCHOOL_VISION
        ):
            profile.visi = SCHOOL_VISION
        if (
            not profile.misi
            or profile.misi.startswith("[DEMO]")
            or profile.misi == PREVIOUS_SCHOOL_MISSION
        ):
            profile.misi = SCHOOL_MISSION
        if not profile.tujuan or profile.tujuan.startswith("[DEMO]"):
            profile.tujuan = SCHOOL_GOALS
        if profile.alamat in {
            "",
            "Tuwak RT 01/RW 02, Gonilan, Kartasura, Sukoharjo",
            PREVIOUS_MAPS_ADDRESS,
            MAPS_ADDRESS,
        }:
            profile.alamat = MAPS_ADDRESS
        profile.telepon = "085803203603"
        profile.email = "tkaisygonilan@gmail.com"
        profile.jam_layanan = "07.30 - 12.30"
        profile.siswa_aktif = 70
        profile.guru_aktif = 8
        if profile.statistik_1_label in {"", "Data demo", "NSS"}:
            profile.statistik_1_label = "NSS"
            profile.statistik_1_nilai = "002031112044"
        if profile.statistik_2_label in {"", "Data demo", "NPSN"}:
            profile.statistik_2_label = "NPSN"
            profile.statistik_2_nilai = "20342397"
        profile.statistik_3_label = "Siswa Aktif"
        profile.statistik_3_nilai = str(profile.siswa_aktif)
        profile.save()

        TautanTerkait.objects.update_or_create(
            nama="PP Muhammadiyah",
            defaults={
                "url": "https://muhammadiyah.or.id/",
                "urutan": 1,
            },
        )
        TautanTerkait.objects.update_or_create(
            nama="Instagram TK Aisyiyah Gonilan",
            defaults={
                "url": "https://www.instagram.com/tkaisyiyahgonilan/",
                "urutan": 2,
            },
        )
        TautanTerkait.objects.update_or_create(
            nama="YouTube TK Aisyiyah Gonilan",
            defaults={
                "url": "https://www.youtube.com/channel/UCBfurvTWCpt5IZSef1DVBmw",
                "urutan": 3,
            },
        )
        TautanTerkait.objects.update_or_create(
            nama="Lokasi TK Aisyiyah Gonilan",
            defaults={
                "url": MAPS_URL,
                "urutan": 4,
            },
        )

        Pengurus.objects.filter(nama__startswith="Pengurus Demo ").delete()
        Layanan.objects.filter(nama__startswith="[DEMO]").delete()
        Layanan.objects.filter(
            slug__in=(
                "kegiatan-belajar-mengajar",
                "pembiasaan-keagamaan",
                "ekstrakurikuler",
                "peringatan-hari-besar",
                "bakti-sosial-ramadan",
                "perpustakaan-mini",
                "taman-bermain",
                "ruang-kelas",
                "tempat-cuci-tangan",
            )
        ).delete()
        Berita.objects.filter(judul__startswith="[DEMO]").delete()
        Agenda.objects.filter(nama_kegiatan__startswith="[DEMO]").delete()
        Agenda.objects.filter(
            nama_kegiatan__in=(
                "Contoh agenda mendatang: Hari Kreativitas dan Bermain",
                "Contoh agenda selesai: Kegiatan Belajar dan Bermain",
            )
        ).delete()

        people = (
            {
                "nama": "Dwi Hastuti Mutmainnah, S.Ag., S.Pd.",
                "jabatan": "Kepala Sekolah",
                "periode": "Belum dicantumkan",
                "foto": "kepala-sekolah.jpeg",
                "urutan": 1,
            },
            {
                "nama": "Tri Suprapti, S.Pd.",
                "jabatan": "Sekretaris",
                "periode": "Belum dicantumkan",
                "foto": "sekretaris.jpeg",
                "urutan": 2,
            },
        )
        services = (
            {
                "slug": "awalussanah",
                "nama": "Pertemuan Awalussanah",
                "ringkasan": (
                    "Sinergi hangat antara sekolah dan orang tua di awal "
                    "tahun ajaran."
                ),
                "deskripsi": (
                    "Sinergi hangat antara sekolah dan orang tua di awal "
                    "tahun ajaran untuk menyamakan langkah mendampingi "
                    "tumbuh kembang ananda."
                ),
                "gambar": "layanan-awalussanah.jpeg",
                "urutan": 1,
            },
            {
                "slug": "penerimaan-peserta-didik-baru",
                "nama": "Info PPDB 2027/2028",
                "ringkasan": (
                    "Mewujudkan generasi yang berkemajuan, berakhlak mulia, "
                    "pintar, cerdas, dan keren."
                ),
                "deskripsi": (
                    "Mewujudkan generasi yang berkemajuan, berakhlak mulia, "
                    "pintar, cerdas, dan keren melalui pembiasaan adab islami "
                    "serta pembelajaran sambil bermain."
                ),
                "gambar": "layanan-ppdb.jpeg",
                "urutan": 2,
            },
            {
                "slug": "pembelajaran-interaktif",
                "nama": "Belajar Adab Berteman lewat PID",
                "ringkasan": (
                    "Pembiasaan adab islami dengan visual menarik melalui "
                    "Papan Interaktif Digital."
                ),
                "deskripsi": (
                    "Pembiasaan adab islami disampaikan dengan visual yang "
                    "menarik dan mudah dipahami anak melalui Papan Interaktif "
                    "Digital."
                ),
                "gambar": "layanan-pembelajaran-interaktif.jpeg",
                "urutan": 3,
            },
            {
                "slug": "kbm-dengan-ifp",
                "nama": "Gim Interaktif Memilah Sampah",
                "ringkasan": (
                    "Anak-anak belajar memilah sampah organik dan anorganik "
                    "melalui layar sentuh interaktif."
                ),
                "deskripsi": (
                    "Belajar peduli lingkungan jadi lebih seru. Anak-anak "
                    "mempraktikkan langsung cara memilah sampah organik dan "
                    "anorganik di layar sentuh interaktif."
                ),
                "gambar": "layanan-kbm-ifp.jpeg",
                "urutan": 4,
            },
        )
        news = (
            {
                "slug": "manasik-haji-anak-di-donohudan",
                "judul": "Manasik Haji Anak di Donohudan",
                "ringkasan": (
                    "Latihan sejak dini mengenal rukun Islam kelima dengan "
                    "tertib, rapi, dan penuh semangat."
                ),
                "isi": (
                    "Latihan sejak dini mengenal rukun Islam kelima dengan "
                    "tertib, rapi, dan penuh semangat bersama para guru "
                    "pendamping."
                ),
                "gambar": "berita-manasik-haji.jpeg",
            },
            {
                "slug": "puncak-tema-di-balekambang-solo",
                "judul": "Puncak Tema di Balekambang, Solo",
                "ringkasan": "Outing Class & Wisata Edukasi.",
                "isi": (
                    "Keceriaan belajar di alam terbuka untuk melatih "
                    "kemandirian, kekompakan, dan keberanian bersosialisasi."
                ),
                "gambar": "berita-puncak-tema.jpeg",
            },
            {
                "slug": "outbound-di-kampung-karet-karanganyar",
                "judul": "Outbound di Kampung Karet, Karanganyar",
                "ringkasan": (
                    "Momen seru outbound TK Aisyiyah Gonilan Kartasura di "
                    "Kampung Karet, Karanganyar."
                ),
                "isi": (
                    "Momen seru outbound TK Aisyiyah Gonilan Kartasura di "
                    "Kampung Karet, Karanganyar, belajar kerja sama lewat "
                    "aktivitas fisik di udara segar. Kegiatan dilaksanakan "
                    "pada 11 Desember 2024."
                ),
                "gambar": "berita-outbound.jpeg",
                "galeri": (
                    {
                        "gambar": "berita-outbound-2.jpg",
                        "kredit_gambar": "Dokumentasi sekolah",
                        "keterangan": (
                            "Kegiatan menanam bibit saat outbound di "
                            "Kampung Karet, Karanganyar."
                        ),
                        "urutan": 1,
                    },
                ),
            },
        )

        for data in people:
            obj, _ = Pengurus.objects.get_or_create(
                nama=data["nama"],
                defaults={
                    "jabatan": data["jabatan"],
                    "periode": data["periode"],
                    "urutan": data["urutan"],
                },
            )
            self._ensure_image(obj, "foto", data["foto"])

        for data in services:
            obj, _ = Layanan.objects.update_or_create(
                slug=data["slug"],
                defaults={
                    "nama": data["nama"],
                    "ringkasan": data["ringkasan"],
                    "deskripsi": data["deskripsi"],
                    "urutan": data["urutan"],
                },
            )
            if data.get("gambar"):
                self._ensure_image(obj, "gambar", data["gambar"])

        for data in news:
            obj, created = Berita.objects.get_or_create(
                slug=data["slug"],
                defaults={
                    "judul": data["judul"],
                    "ringkasan": data["ringkasan"],
                    "isi": data["isi"],
                    "tanggal_terbit": timezone.now(),
                    "status": "PUBLISHED",
                },
            )
            if not created:
                obj.judul = data["judul"]
                obj.ringkasan = data["ringkasan"]
                obj.isi = data["isi"]
                obj.save(update_fields=("judul", "ringkasan", "isi", "updated_at"))
            self._ensure_image(obj, "gambar_sampul", data["gambar"])
            for slide in data.get("galeri", ()):
                gallery_item = obj.galeri.filter(urutan=slide["urutan"]).first()
                if gallery_item is None:
                    gallery_item = BeritaGambar(
                        berita=obj,
                        kredit_gambar=slide["kredit_gambar"],
                        keterangan=slide["keterangan"],
                        urutan=slide["urutan"],
                    )
                    self._attach_image(gallery_item, "gambar", slide["gambar"])
                else:
                    self._ensure_image(gallery_item, "gambar", slide["gambar"])

        jakarta = ZoneInfo("Asia/Jakarta")
        agendas = (
            {
                "nama_kegiatan": "Lomba memperingati isra' mi'raj",
                "waktu_mulai": datetime(2027, 1, 8, 8, 0, tzinfo=jakarta),
                "tempat": "TK Aisyiyah Gonilan",
                "keterangan": "lomba untuk memperingati isra' mi'raj",
            },
            {
                "nama_kegiatan": "outbound new Rivermoon",
                "waktu_mulai": datetime(2026, 11, 26, 8, 0, tzinfo=jakarta),
                "tempat": "new Rivermoon",
                "keterangan": "kegiatan outbound new Rivermoon",
            },
        )
        for data in agendas:
            Agenda.objects.update_or_create(
                nama_kegiatan=data["nama_kegiatan"],
                defaults={
                    "waktu_mulai": data["waktu_mulai"],
                    "tempat": data["tempat"],
                    "keterangan": data["keterangan"],
                },
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Profil, tautan, pengurus, layanan, berita, dan agenda berhasil diimpor."
            )
        )

    def _ensure_image(self, instance, field_name, filename):
        field = getattr(instance, field_name)
        if not field:
            self._attach_image(instance, field_name, filename)
            return

        if field.storage.exists(field.name):
            return

        image_path = CONTENT_ROOT / filename
        if not image_path.is_file():
            raise CommandError(f"File foto tidak ditemukan: {image_path}")

        with image_path.open("rb") as image_file:
            field.storage.save(field.name, ContentFile(image_file.read()))

    def _attach_image(self, instance, field_name, filename):
        image_path = CONTENT_ROOT / filename
        if not image_path.is_file():
            raise CommandError(f"File foto tidak ditemukan: {image_path}")

        with image_path.open("rb") as image_file:
            field = getattr(instance, field_name)
            field.save(filename, ContentFile(image_file.read()), save=False)
        setattr(instance, "kredit_gambar", "Dokumentasi sekolah")
        instance.save()

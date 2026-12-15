
from django.db import models
from django.core.exceptions import ValidationError
from django.utils.text import slugify


def generate_unique_slug(instance, source):
    """Membuat slug unik berdasarkan nama atau judul."""
    value = slugify(source)
    model_class = instance.__class__
    slug = value
    number = 1

    queryset = model_class.objects.all()

    if instance.pk:
        queryset = queryset.exclude(pk=instance.pk)

    while queryset.filter(slug=slug).exists():
        slug = f"{value}-{number}"
        number += 1

    return slug


class Profil(models.Model):
    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=100)
    tagline = models.CharField(max_length=255, blank=True)

    tentang = models.TextField(blank=True)
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(blank=True)

    alamat = models.TextField(blank=True)
    telepon = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)

    gambar_utama = models.ImageField(
        upload_to="profil/",
        blank=True,
        null=True
    )

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Profil Sekolah"
        verbose_name_plural = "Profil Sekolah"

    def save(self, *args, **kwargs):
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Profil hanya boleh memiliki satu data.")
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=100)
    periode = models.CharField(max_length=50)

    foto = models.ImageField(
        upload_to="pengurus/",
        blank=True,
        null=True
    )

    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Pengurus"
        verbose_name_plural = "Pengurus"

    def __str__(self):
        return f"{self.nama} - {self.jabatan}"


class Layanan(models.Model):
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300)
    deskripsi = models.TextField()

    gambar = models.ImageField(
        upload_to="layanan/",
        blank=True,
        null=True
    )

    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Layanan / Program"
        verbose_name_plural = "Layanan / Program"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.nama)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class Berita(models.Model):
    STATUS_CHOICES = [
        ("DRAFT", "Draf"),
        ("PUBLISHED", "Terbit"),
    ]

    judul = models.CharField(max_length=250)
    slug = models.SlugField(max_length=270, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300)
    isi = models.TextField()

    gambar_sampul = models.ImageField(
        upload_to="berita/",
        blank=True,
        null=True
    )

    tanggal_terbit = models.DateTimeField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="DRAFT"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-tanggal_terbit"]
        verbose_name = "Berita"
        verbose_name_plural = "Berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.judul)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200)
    keterangan = models.TextField(blank=True)

    class Meta:
        ordering = ["waktu_mulai"]
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"

    def __str__(self):
        return self.nama_kegiatan


class PesanMasuk(models.Model):
    nama = models.CharField(max_length=150)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField()

    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim"]
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"

    def __str__(self):
        return f"{self.nama} - {self.subjek}"


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"

    def __str__(self):
        return self.nama

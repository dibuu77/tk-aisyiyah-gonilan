from django.contrib import admin
from .models import (
    Profil,
    Pengurus,
    Layanan,
    Berita,
    Agenda,
    PesanMasuk,
    TautanTerkait,
)


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "nama_singkat", "email", "updated_at")
    search_fields = ("nama", "nama_singkat")


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    search_fields = ("nama", "jabatan")
    list_editable = ("urutan",)


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "slug", "urutan")
    search_fields = ("nama",)
    prepopulated_fields = {"slug": ("nama",)}


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status", "tanggal_terbit")
    list_filter = ("status", "tanggal_terbit")
    search_fields = ("judul", "isi")
    prepopulated_fields = {"slug": ("judul",)}


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama_kegiatan", "waktu_mulai", "tempat")
    search_fields = ("nama_kegiatan", "tempat")


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ("nama", "email", "subjek", "sudah_dibaca", "waktu_kirim")
    list_filter = ("sudah_dibaca",)
    search_fields = ("nama", "email", "subjek")
    readonly_fields = ("waktu_kirim",)


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    search_fields = ("nama",)
    list_editable = ("urutan",)
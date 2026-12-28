from django.contrib import admin
from .models import (
    Profil,
    Pengurus,
    Layanan,
    LayananGambar,
    Berita,
    BeritaGambar,
    Agenda,
    PesanMasuk,
    TautanTerkait,
)

admin.site.site_header = "Admin Website TK Aisyiyah Gonilan"
admin.site.site_title = "Admin TK Aisyiyah Gonilan"
admin.site.index_title = "Pengelolaan Konten"


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "jenis", "organisasi_induk", "email", "updated_at")
    list_filter = ("jenis",)
    search_fields = ("nama", "nama_singkat", "organisasi_induk")

    def has_add_permission(self, request):
        return not Profil.objects.exists() and super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    search_fields = ("nama", "jabatan")
    list_editable = ("urutan",)


class LayananGambarInline(admin.TabularInline):
    model = LayananGambar
    extra = 1
    fields = ("gambar", "keterangan", "kredit_gambar", "urutan")


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "slug", "urutan")
    search_fields = ("nama",)
    prepopulated_fields = {"slug": ("nama",)}
    inlines = [LayananGambarInline]


class BeritaGambarInline(admin.TabularInline):
    model = BeritaGambar
    extra = 1
    fields = ("gambar", "keterangan", "kredit_gambar", "urutan")


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status", "tanggal_terbit")
    list_filter = ("status", "tanggal_terbit")
    search_fields = ("judul", "isi")
    date_hierarchy = "tanggal_terbit"
    prepopulated_fields = {"slug": ("judul",)}
    inlines = [BeritaGambarInline]


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama_kegiatan", "waktu_mulai", "tempat")
    search_fields = ("nama_kegiatan", "tempat")


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ("nama", "email", "subjek", "sudah_dibaca", "waktu_kirim")
    list_filter = ("sudah_dibaca",)
    search_fields = ("nama", "email", "subjek")
    readonly_fields = (
        "nama",
        "email",
        "subjek",
        "pesan",
        "waktu_kirim",
        "sudah_dibaca",
    )

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    search_fields = ("nama",)
    list_editable = ("urutan",)
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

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


class ProfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profil
        fields = "__all__"


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = "__all__"


class LayananGambarSerializer(serializers.ModelSerializer):
    class Meta:
        model = LayananGambar
        fields = ("id", "gambar", "kredit_gambar", "keterangan", "urutan")


class LayananSerializer(serializers.ModelSerializer):
    galeri = LayananGambarSerializer(many=True, read_only=True)

    class Meta:
        model = Layanan
        fields = "__all__"


class BeritaGambarSerializer(serializers.ModelSerializer):
    class Meta:
        model = BeritaGambar
        fields = ("id", "gambar", "kredit_gambar", "keterangan", "urutan")


class BeritaSerializer(serializers.ModelSerializer):
    galeri = BeritaGambarSerializer(many=True, read_only=True)

    class Meta:
        model = Berita
        fields = "__all__"

    def validate_gambar_sampul(self, value):
        if value.size > 4 * 1024 * 1024:
            raise serializers.ValidationError(
                "Ukuran gambar sampul maksimal 4 MB."
            )
        return value

    def validate(self, attrs):
        if attrs.get("gambar_sampul") and not attrs.get("kredit_gambar", "").strip():
            raise serializers.ValidationError({
                "kredit_gambar": "Kredit/sumber wajib diisi saat mengunggah gambar."
            })
        return attrs


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = "__all__"


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = "__all__"
        read_only_fields = ("id", "waktu_kirim", "sudah_dibaca")

    def validate_pesan(self, value):
        if len(value.strip()) < 20:
            raise serializers.ValidationError(
                "Pesan harus berisi minimal 20 karakter."
            )
        return value


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = "__all__"


class StaffTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        if not self.user.is_staff:
            raise AuthenticationFailed("Akun ini tidak memiliki akses staf.")
        return data
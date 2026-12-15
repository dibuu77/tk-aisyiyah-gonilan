from rest_framework import serializers

from .models import (
    Profil,
    Pengurus,
    Layanan,
    Berita,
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


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = "__all__"


class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = "__all__"


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = "__all__"


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = "__all__"
        read_only_fields = ("id", "waktu_kirim", "sudah_dibaca")


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = "__all__"
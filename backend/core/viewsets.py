from django.utils import timezone

from rest_framework import filters, mixins, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)
from .permissions import IsStaffUser
from .serializers import (
    AgendaSerializer,
    BeritaSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMasukSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
)


class ProfilViewSet(viewsets.GenericViewSet):
    queryset = Profil.objects.all()
    serializer_class = ProfilSerializer
    permission_classes = [AllowAny]

    def list(self, request):
        profil = self.get_queryset().first()
        if profil is None:
            raise NotFound("Data profil belum tersedia.")
        return Response(self.get_serializer(profil).data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.prefetch_related("galeri")
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


class BeritaPagination(PageNumberPagination):
    page_size = 6


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Berita.objects.none()
    serializer_class = BeritaSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]
    pagination_class = BeritaPagination

    def get_queryset(self):
        return (
            Berita.objects.published()
            .prefetch_related("galeri")
            .order_by("-tanggal_terbit")
        )


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Agenda.objects.all()
    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        waktu = self.request.query_params.get("waktu")
        queryset = super().get_queryset()

        if waktu == "akan-datang":
            return queryset.filter(waktu_mulai__gte=timezone.now()).order_by(
                "waktu_mulai"
            )
        if waktu == "selesai":
            return queryset.filter(waktu_mulai__lt=timezone.now()).order_by(
                "-waktu_mulai"
            )
        if waktu is not None:
            raise ValidationError({"waktu": "Gunakan 'akan-datang' atau 'selesai'."})
        return queryset.order_by("waktu_mulai")


class TautanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = [AllowAny]


class StaffBeritaViewSet(viewsets.ModelViewSet):
    queryset = Berita.objects.prefetch_related("galeri").order_by("-tanggal_terbit")
    serializer_class = BeritaSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [JSONParser, FormParser, MultiPartParser]


class StaffPesanViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    queryset = PesanMasuk.objects.all().order_by("-waktu_kirim")
    serializer_class = PesanMasukSerializer
    permission_classes = [IsStaffUser]

    @action(detail=True, methods=["post"], url_path="dibaca")
    def mark_read(self, request, pk=None):
        pesan = self.get_object()
        pesan.sudah_dibaca = True
        pesan.save(update_fields=["sudah_dibaca"])
        return Response({
            "status": "success",
            "message": "Pesan ditandai sudah dibaca.",
        })

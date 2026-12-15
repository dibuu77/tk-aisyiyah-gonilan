from django.shortcuts import get_object_or_404

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes

from .models import (
    Profil,
    Pengurus,
    Layanan,
    Berita,
    Agenda,
    PesanMasuk,
    TautanTerkait,
)

from .serializers import (
    ProfilSerializer,
    PengurusSerializer,
    LayananSerializer,
    BeritaSerializer,
    AgendaSerializer,
    PesanMasukSerializer,
    TautanTerkaitSerializer,
)



# =====================================
# HEALTH CHECK
# =====================================

@api_view(["GET"])
def health_check(request):
    return Response({
        "status": "success",
        "message": "API TK Aisyiyah Gonilan berjalan!",
    })


# =====================================
# PROFIL
# =====================================

@api_view(["GET"])
def profil_list(request):
    profil = Profil.objects.first()

    if not profil:
        return Response({
            "status": "error",
            "message": "Data profil belum tersedia.",
        }, status=status.HTTP_404_NOT_FOUND)

    serializer = ProfilSerializer(profil)

    return Response({
        "status": "success",
        "data": serializer.data,
    })


# =====================================
# PENGURUS
# =====================================

@api_view(["GET"])
def pengurus_list(request):
    pengurus = Pengurus.objects.all()
    serializer = PengurusSerializer(pengurus, many=True)

    return Response({
        "status": "success",
        "data": serializer.data,
    })


# =====================================
# LAYANAN
# =====================================

@api_view(["GET"])
def layanan_list(request):
    layanan = Layanan.objects.all()
    serializer = LayananSerializer(layanan, many=True)

    return Response({
        "status": "success",
        "data": serializer.data,
    })


# =====================================
# BERITA
# =====================================

@api_view(["GET"])
def berita_list(request):
    berita = Berita.objects.filter(
        status="PUBLISHED"
    ).order_by("-tanggal_terbit")

    search = request.query_params.get("search")

    if search:
        berita = berita.filter(judul__icontains=search)

    paginator = PageNumberPagination()
    paginator.page_size = 6

    result_page = paginator.paginate_queryset(berita, request)
    serializer = BeritaSerializer(result_page, many=True)

    return Response({
        "status": "success",
        "data": serializer.data,
        "pagination": {
            "total_data": paginator.page.paginator.count,
            "total_halaman": paginator.page.paginator.num_pages,
            "halaman_sekarang": paginator.page.number,
        }
    })


@api_view(["GET"])
def berita_detail(request, slug):
    berita = get_object_or_404(
        Berita,
        slug=slug,
        status="PUBLISHED",
    )

    serializer = BeritaSerializer(berita)

    return Response({
        "status": "success",
        "data": serializer.data,
    })


# =====================================
# AGENDA
# =====================================

@api_view(["GET"])
def agenda_list(request):
    agenda = Agenda.objects.all().order_by("waktu_mulai")
    serializer = AgendaSerializer(agenda, many=True)

    return Response({
        "status": "success",
        "data": serializer.data,
    })


# =====================================
# PESAN MASUK
# =====================================

@api_view(["POST"])
def pesan_create(request):
    serializer = PesanMasukSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()

        return Response({
            "status": "success",
            "message": "Pesan berhasil dikirim.",
            "data": serializer.data,
        }, status=status.HTTP_201_CREATED)

    return Response({
        "status": "error",
        "message": "Data pesan tidak valid.",
        "errors": serializer.errors,
    }, status=status.HTTP_400_BAD_REQUEST)


# =====================================
# TAUTAN TERKAIT
# =====================================

@api_view(["GET"])
def tautan_list(request):
    tautan = TautanTerkait.objects.all()
    serializer = TautanTerkaitSerializer(tautan, many=True)

    return Response({
        "status": "success",
        "data": serializer.data,
    })

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def auth_me(request):
    return Response({
        "status": "success",
        "message": "Autentikasi berhasil.",
        "user": {
            "id": request.user.id,
            "username": request.user.username,
            "email": request.user.email,
        }
    })

@api_view(["GET"])
def layanan_detail(request, slug):
    try:
        layanan = Layanan.objects.get(slug=slug)
    except Layanan.DoesNotExist:
        return Response(
            {
                "status": "error",
                "message": "Layanan tidak ditemukan."
            },
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = LayananSerializer(
        layanan,
        context={"request": request}
    )

    return Response({
        "status": "success",
        "data": serializer.data
    })
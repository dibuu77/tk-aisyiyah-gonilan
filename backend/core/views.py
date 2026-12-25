from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.throttling import SimpleRateThrottle
from rest_framework.decorators import permission_classes
from rest_framework_simplejwt.views import TokenObtainPairView

from .permissions import IsStaffUser
from .serializers import (
    PesanMasukSerializer,
    StaffTokenObtainPairSerializer,
)


class StaffTokenObtainPairView(TokenObtainPairView):
    serializer_class = StaffTokenObtainPairSerializer


@api_view(["GET"])
def health_check(request):
    return Response({
        "status": "success",
        "message": "API TK Aisyiyah Gonilan berjalan!",
    })


class ContactMessageThrottle(SimpleRateThrottle):
    scope = "contact"
    rate = "5/hour"

    def get_cache_key(self, request, view):
        return self.cache_format % {
            "scope": self.scope,
            "ident": self.get_ident(request),
        }


@api_view(["POST"])
@throttle_classes([ContactMessageThrottle])
def pesan_create(request):
    serializer = PesanMasukSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            {
                "status": "success",
                "message": "Pesan berhasil dikirim.",
                "data": serializer.data,
            },
            status=status.HTTP_201_CREATED,
        )

    return Response(
        {
            "status": "error",
            "message": "Data pesan tidak valid.",
            "errors": serializer.errors,
        },
        status=status.HTTP_400_BAD_REQUEST,
    )


@api_view(["GET"])
@permission_classes([IsStaffUser])
def auth_me(request):
    return Response({
        "status": "success",
        "message": "Autentikasi berhasil.",
        "user": {
            "id": request.user.id,
            "username": request.user.username,
            "email": request.user.email,
        },
    })

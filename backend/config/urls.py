from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from core.viewsets import (
    AgendaViewSet,
    BeritaViewSet,
    LayananViewSet,
    PengurusViewSet,
    ProfilViewSet,
    StaffBeritaViewSet,
    StaffPesanViewSet,
    TautanViewSet,
)
from core.views import (
    StaffTokenObtainPairView,
    auth_me,
    health_check,
    pesan_create,
)

router = DefaultRouter()
router.register("profil", ProfilViewSet, basename="profil")
router.register("pengurus", PengurusViewSet, basename="pengurus")
router.register("layanan", LayananViewSet, basename="layanan")
router.register("berita", BeritaViewSet, basename="berita")
router.register("agenda", AgendaViewSet, basename="agenda")
router.register("tautan", TautanViewSet, basename="tautan")
router.register("kelola/berita", StaffBeritaViewSet, basename="kelola-berita")
router.register("kelola/pesan", StaffPesanViewSet, basename="kelola-pesan")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="health-check"),
    path("api/pesan/", pesan_create, name="pesan-create"),
    path(
        "api/schema/",
        SpectacularAPIView.as_view(),
        name="schema",
    ),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
    path(
        "api/auth/token/",
        StaffTokenObtainPairView.as_view(),
        name="token_obtain_pair",
    ),
    path(
        "api/auth/token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),
    path("api/auth/me/", auth_me, name="auth-me"),
    path("api/", include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )

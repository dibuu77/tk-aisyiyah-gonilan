from django.contrib import admin
from django.urls import path

from core.views import (
    health_check,
    profil_list,
    pengurus_list,
    layanan_list,
    layanan_detail,
    berita_list,
    berita_detail,
    agenda_list,
    pesan_create,
    tautan_list,
    auth_me,
)

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
)

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),

    # Health Check
    path("api/health/", health_check),

    # Profil
    path("api/profil/", profil_list),

    # Pengurus
    path("api/pengurus/", pengurus_list),

    # Layanan
    path("api/layanan/", layanan_list),
   # Layanan
    path("api/layanan/", layanan_list, name="layanan-list"),
    path("api/layanan/<slug:slug>/", layanan_detail, name="layanan-detail"),

    # Berita    
    path("api/berita/", berita_list),
    path("api/berita/<slug:slug>/", berita_detail),

    # Agenda
    path("api/agenda/", agenda_list),

    # Pesan Masuk
    path("api/pesan/", pesan_create),

    # Tautan Terkait
    path("api/tautan/", tautan_list),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/auth/me/", auth_me),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
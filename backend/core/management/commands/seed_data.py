from django.core.management.base import BaseCommand, CommandError
from django.core.management import call_command
from django.db import transaction

from core.models import Agenda, Berita, Layanan, Pengurus, Profil, TautanTerkait


class Command(BaseCommand):
    help = "Isi database kosong dengan konten dan foto TK Aisyiyah Gonilan."

    @transaction.atomic
    def handle(self, *args, **options):
        models = (Profil, Pengurus, Layanan, Berita, Agenda, TautanTerkait)
        if any(model.objects.exists() for model in models):
            raise CommandError(
                "seed_data hanya berjalan pada database kosong; "
                "data yang sudah ada tidak diubah."
            )

        call_command("import_school_content")

        self.stdout.write(
            self.style.SUCCESS(
                "Data TK Aisyiyah Gonilan beserta foto berhasil dimuat."
            )
        )

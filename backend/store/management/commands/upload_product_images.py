import os
from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.files.storage import FileSystemStorage
from django.core.management.base import BaseCommand, CommandError

from store.models import Product


class Command(BaseCommand):
    help = "Upload existing product images to Cloudinary"

    def handle(self, *args, **options):

        if not settings.USE_CLOUDINARY:
            raise CommandError("Cloudinary is not enabled.")

        if not os.getenv("DATABASE_URL"):
            raise CommandError("Cloud database is not configured.")

        local_storage = FileSystemStorage(
            location=settings.MEDIA_ROOT
        )

        for product in Product.objects.all():

            if not product.image:
                continue

            old_name = product.image.name

            if not local_storage.exists(old_name):
                self.stdout.write(
                    f"Skipped: {product.name}"
                )
                continue

            try:
                with local_storage.open(old_name, "rb") as file:
                    product.image.save(
                        Path(old_name).name,
                        File(file),
                        save=True
                    )

                self.stdout.write(
                    self.style.SUCCESS(
                        f"Uploaded: {product.name}"
                    )
                )

            except Exception as error:
                self.stderr.write(
                    f"Failed: {product.name} - {error}"
                )
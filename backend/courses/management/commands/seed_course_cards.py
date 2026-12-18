import json
from pathlib import Path

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand

from courses.models import CourseCard, Teacher


class Command(BaseCommand):
    help = 'Create the class cards of the Classes page (skips cards that already exist).'

    def handle(self, *args, **options):
        data_file = Path(__file__).resolve().parents[2] / 'seed_data' / 'course_cards.json'
        cards = json.loads(data_file.read_text(encoding='utf-8'))
        pictures = settings.BASE_DIR.parent / 'frontend' / 'public' / 'images' / 'cards'
        created = 0
        for item in cards:
            if CourseCard.objects.filter(slug=item['slug']).exists():
                continue
            card = CourseCard(
                slug=item['slug'],
                category=item['category'],
                title=item['title'],
                title_fa=item['title_fa'],
                description=item['description'],
                description_fa=item['description_fa'],
                level=item['level'],
                duration=item['duration'],
                duration_fa=item['duration_fa'],
                class_names=','.join(item['class_names']),
                image_position=item['image_position'],
                order=item['order'],
                teacher=Teacher.objects.filter(full_name=item['teacher']).first() if item['teacher'] else None,
            )
            source = pictures / item['image'] if item['image'] else None
            if source and source.exists():
                card.image.save(source.name, ContentFile(source.read_bytes()), save=False)
            card.save()
            created += 1
            self.stdout.write(f'Class card created: {card.title}')
        self.stdout.write(self.style.SUCCESS(f'{created} class cards created.'))

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand, CommandError

from courses.models import BestStudent, Category, CourseName

# Sample entries. Photos are copied from frontend/public/images/teachers/ so they show up immediately.
# Replace or delete them in the admin once you add real students.
SAMPLES = [
    {
        'first_name': 'Sara', 'last_name': 'Rahimi',
        'category': Category.ENGLISH, 'course_name': CourseName.FILE_4, 'class_time': '3-4 PM',
        'photo': 'arezo-karimi.webp', 'note': 'Outstanding progress in speaking and grammar.',
    },
    {
        'first_name': 'Omid', 'last_name': 'Karimi',
        'category': Category.COMPUTER, 'course_name': CourseName.PYTHON, 'class_time': '10-11 AM',
        'photo': 'mahdi-haidari.webp', 'note': 'Top results in the Python course.',
    },
    {
        'first_name': 'Lena', 'last_name': 'Hashemi',
        'category': Category.GERMAN, 'course_name': CourseName.B1, 'class_time': '4-5 PM',
        'photo': 'fatima-ghulami.webp', 'note': 'Excellent German exam results.',
    },
]


class Command(BaseCommand):
    help = 'Create 3 sample Best Students (English, Computer, German). Safe to run more than once.'

    def add_arguments(self, parser):
        parser.add_argument('--reset', action='store_true', help='Delete the 3 sample students first and re-create them.')

    def handle(self, *args, **options):
        photos_dir = settings.BASE_DIR.parent / 'frontend' / 'public' / 'images' / 'teachers'
        for sample in SAMPLES:
            qs = BestStudent.objects.filter(first_name=sample['first_name'], last_name=sample['last_name'])
            if options['reset']:
                for obj in qs:
                    obj.delete()  # also removes the photo file
            elif qs.exists():
                self.stdout.write(f"Skipped (already exists): {sample['first_name']} {sample['last_name']}")
                continue

            source = photos_dir / sample['photo']
            if not source.exists():
                raise CommandError(f'Sample photo not found: {source}')

            student = BestStudent(
                first_name=sample['first_name'],
                last_name=sample['last_name'],
                category=sample['category'],
                course_name=sample['course_name'],
                class_time=sample['class_time'],
                is_featured=True,
                note=sample['note'],
            )
            student.photo.save(sample['photo'], ContentFile(source.read_bytes()), save=False)
            student.save()
            self.stdout.write(self.style.SUCCESS(f"Created: {student}"))

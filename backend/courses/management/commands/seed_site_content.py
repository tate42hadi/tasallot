import json
from pathlib import Path

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management import call_command
from django.core.management.base import BaseCommand

from courses.models import PageHero, SiteMedia, Teacher

S = SiteMedia.Section

TEACHER_META = {
    1: ('management', 3),
    2: ('english', 4),
    3: ('english', None),
    4: ('english', 1),
    5: ('english', 5),
    6: ('english', None),
    7: ('english', None),
    8: ('computer', None),
    17: ('english', 2),
    11: ('computer', None),
    12: ('english', None),
    13: ('english', None),
    14: ('english', None),
    15: ('english', None),
    16: ('english', None),
    9: ('english', None),
}

HERO_DEFAULT = '/images/gallery/graduation-2.webp'


class Command(BaseCommand):
    help = 'Seed teachers, page heroes and the website picture sections from the current static content.'

    def add_arguments(self, parser):
        parser.add_argument('--reset', action='store_true', help='Delete existing teachers, site pictures and hero pictures first.')

    def public_file(self, web_path):
        return settings.BASE_DIR.parent / 'frontend' / 'public' / web_path.lstrip('/')

    def attach(self, field, web_path):
        source = self.public_file(web_path)
        if not source.exists():
            self.stdout.write(self.style.WARNING(f'  picture not found, skipped: {source}'))
            return False
        field.save(Path(web_path).name, ContentFile(source.read_bytes()), save=False)
        return True

    def handle(self, *args, **options):
        data = json.loads((Path(__file__).resolve().parents[2] / 'seed_data' / 'content.json').read_text(encoding='utf-8'))

        if options['reset']:
            for model in (Teacher, SiteMedia, PageHero):
                for obj in model.objects.all():
                    obj.delete()
            self.stdout.write(self.style.WARNING('Existing teachers, site pictures and hero pictures deleted.'))

        self.seed_heroes()
        self.seed_teachers(data['teachers'])
        self.seed_slides(S.PROUD_MOMENTS, data['slides'])
        self.seed_slides(S.HIGHLIGHTS, data['highlights'])
        self.seed_milestones(data['milestones'])
        call_command('seed_course_cards')
        self.stdout.write(self.style.SUCCESS('Done. Open the admin to see everything.'))

    def seed_heroes(self):
        for page, label in PageHero.Page.choices:
            if PageHero.objects.filter(page=page).exists():
                continue
            hero = PageHero(page=page)
            if self.attach(hero.image, HERO_DEFAULT):
                hero.save()
                self.stdout.write(f'Page hero created: {label}')

    def seed_teachers(self, teachers):
        for index, t in enumerate(teachers):
            if Teacher.objects.filter(full_name=t['full_name']).exists():
                continue
            department, home_pos = TEACHER_META.get(t['id'], ('english', None))
            obj = Teacher(
                full_name=t['full_name'],
                full_name_fa=(t.get('full_nameFa') or '').strip(),
                department=department,
                role=(t.get('specialty') or '').strip(),
                role_fa=(t.get('specialtyFa') or '').strip(),
                years_experience=t.get('years_experience'),
                show_on_home=home_pos is not None,
                home_order=home_pos or 100,
                order=(index + 1) * 10,
            )
            if t.get('photo'):
                self.attach(obj.photo, t['photo'])
            obj.save()
            self.stdout.write(f'Teacher created: {obj.full_name}')

    def create_media(self, section, web_path=None, **fields):
        obj = SiteMedia(section=section, **fields)
        if web_path:
            self.attach(obj.image, web_path)
        obj.save()
        return obj

    def seed_slides(self, section, slides):
        if SiteMedia.objects.filter(section=section).exists():
            return
        for i, s in enumerate(slides):
            self.create_media(
                section, s['src'], order=(i + 1) * 10,
                title=s['title']['en'], title_fa=s['title']['fa'],
                caption=s['caption']['en'], caption_fa=s['caption']['fa'],
            )
        self.stdout.write(f'{section}: {len(slides)} pictures created')

    def seed_milestones(self, milestones):
        if SiteMedia.objects.filter(section=S.MILESTONES).exists():
            return
        for i, m in enumerate(milestones):
            self.create_media(
                S.MILESTONES, m['image'], order=(i + 1) * 10, year=m['year'],
                caption=m['description']['en'], caption_fa=m['description']['fa'],
                alt=m['alt']['en'], alt_fa=m['alt']['fa'],
            )
        self.stdout.write(f'milestones: {len(milestones)} created')


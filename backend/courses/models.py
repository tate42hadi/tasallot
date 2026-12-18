import calendar
import datetime

from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.conf import settings
from django.db import models
from django.db.models.signals import post_delete, pre_save, post_save
from django.dispatch import receiver
from django.utils.text import slugify


def add_months(value, months):
    month_index = value.month - 1 + months
    year = value.year + month_index // 12
    month = month_index % 12 + 1
    day = min(value.day, calendar.monthrange(year, month)[1])
    return datetime.date(year, month, day)


def hour_label(hour):
    suffix = 'AM' if hour < 12 else 'PM'
    return f"{hour % 12 or 12} {suffix}"


HOUR_CHOICES = [(h, hour_label(h)) for h in range(6, 23)]

class Category(models.TextChoices):
        ENGLISH = 'english', 'English'
        COMPUTER = 'computer', 'Computer'
        GERMAN = 'german', 'German'

class CourseName(models.TextChoices):
    FAMILY_STARTER = 'Family Starter', 'Family Starter'
    FAMILY_1 = 'Family 1', 'Family 1'
    FAMILY_2 = 'Family 2', 'Family 2'
    FAMILY_3 = 'Family 3', 'Family 3'
    FILE_STARTER = 'File Starter', 'File Starter'
    FILE_1 = 'File 1', 'File 1'
    FILE_2 = 'File 2', 'File 2'
    FILE_3 = 'File 3', 'File 3'
    FILE_4 = 'File 4', 'File 4'
    FILE_5 = 'File 5', 'File 5'
    INTERMEDIATE_SPEAKING = 'Intermediate Speaking', 'Intermediate Speaking'
    ADVANCED_SPEAKING = 'Advanced Speaking', 'Advanced Speaking'
    TOEFL_PREP = 'Toefl Prep', 'Toefl Prep'
    DUOLINGO = 'Duolingo', 'Duolingo'

    ICDL = 'ICDL', 'ICDL'
    PYTHON = 'Python', 'Python'
    WEB_DESIGNING = 'Web Designing', "Web Designing"

    A1 = 'A1', 'A1'
    A2 = 'A2', 'A2'
    B1 = 'B1', 'B1'
    B2 = 'B2', 'B2'
    C1 = 'C1', 'C1'
    C2 = 'C2', 'C2'

CATEGORY_CLASSES = {
     Category.ENGLISH: [
          CourseName.FAMILY_STARTER,
          CourseName.FAMILY_1,
          CourseName.FAMILY_2,
          CourseName.FAMILY_3,
          CourseName.FILE_STARTER,
          CourseName.FILE_1,
          CourseName.FILE_2,
          CourseName.FILE_3,
          CourseName.FILE_4,
          CourseName.FILE_5,
          CourseName.INTERMEDIATE_SPEAKING,
          CourseName.ADVANCED_SPEAKING,
          CourseName.TOEFL_PREP,
          CourseName.DUOLINGO
     ],
     Category.COMPUTER: [
          CourseName.ICDL,
          CourseName.PYTHON,
          CourseName.WEB_DESIGNING
     ],
     Category.GERMAN: [
          CourseName.A1,
          CourseName.A2,
          CourseName.B1,
          CourseName.B2,
          CourseName.C1,
          CourseName.C2,
     ]
}

class CoursePrice(models.Model):
     category = models.CharField(max_length=20, choices=Category.choices)
     course_name = models.CharField(max_length=50, choices=CourseName.choices, unique=True, verbose_name="Class")
     fees = models.DecimalField(max_digits=8, decimal_places=2)

     def __str__(self):
          return f"{self.get_category_display()} - {self.course_name} ({self.fees} Afs)"
     

class ClassItem(models.Model):
    category = models.CharField(
        max_length=20,
        choices=Category.choices,
        default=Category.ENGLISH,
    )
    course_name = models.CharField(
         max_length=50,
         choices=CourseName.choices,
         verbose_name="Class"
    )
    teacher_names = models.CharField(max_length=100, blank=True)
    start_date = models.DateField()
    fees = models.DecimalField(max_digits=8, decimal_places=2, blank=True, null=True, help_text="In Afs. Auto-fills from Course Prices if left blank",)
    gender = models.CharField(max_length=10, choices=[('boys', 'Boys'), ('girls', 'Girls')], default='boys')
    days = models.CharField(max_length=50, default='Sat,Sun,Mon,Tue,Wed', help_text="Class days, separated by commas. Example: Sat,Mon,Wed")
    start_hour = models.PositiveSmallIntegerField(choices=HOUR_CHOICES, default=8, verbose_name="Starts at")
    end_hour = models.PositiveSmallIntegerField(choices=HOUR_CHOICES, default=9, verbose_name="Ends at")
    end_date = models.DateField(null=True, blank=True, help_text="Leave empty for 3 months after the start date")
    capacity = models.PositiveIntegerField(default=20)
    enrolled = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = 'Available Class'
        verbose_name_plural = 'Available Classes'

    def clean(self):
        allowed = CATEGORY_CLASSES.get(self.category, [])
        if self.course_name not in allowed:
             raise ValidationError({
                  'course_name': f"'{self.course_name}' does not belong to {self.get_category_display()}"
             })
        if self.start_hour is not None and self.end_hour is not None and self.end_hour <= self.start_hour:
            raise ValidationError({'end_hour': 'The class must end after it starts.'})
        if self.end_date and self.start_date and self.end_date < self.start_date:
            raise ValidationError({'end_date': 'The end date cannot be before the start date.'})

    def save(self, *args, **kwargs):
         if self.fees is None:
              fees_obj = CoursePrice.objects.filter(course_name=self.course_name).first()
              if fees_obj:
                   self.fees = fees_obj.fees
         if self.end_date is None and self.start_date:
              self.end_date = add_months(self.start_date, 3)
         super().save(*args, **kwargs)

    def __str__(self):
         return f"{self.get_category_display()} - {self.course_name} ({self.teacher_names})"


class BestStudent(models.Model):

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.ENGLISH)
    course_name = models.CharField(max_length=50, choices=CourseName.choices, verbose_name="Class")
    class_time = models.CharField(max_length=50, help_text="For example: 3-4 PM")
    photo = models.ImageField(upload_to='best_students/')
    is_featured = models.BooleanField(
        default=False,
        help_text="Tick to show this student in the highlighted 'Top Performer' podium (the first 3 featured students are shown there).",
    )
    note = models.CharField(max_length=255, blank=True, help_text="Optional short achievement note")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-is_featured', '-created_at']
        verbose_name = 'Best Student'
        verbose_name_plural = 'Best Students'

    def clean(self):
        allowed = CATEGORY_CLASSES.get(self.category, [])
        if self.course_name not in allowed:
            raise ValidationError({
                'course_name': f"'{self.course_name}' does not belong to {self.get_category_display()}"
            })

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def __str__(self):
        return f"{self.full_name} - {self.course_name}"


@receiver(post_delete, sender=BestStudent)
def delete_best_student_photo(sender, instance, **kwargs):
    if instance.photo:
        instance.photo.delete(save=False)


class ContactMessage(models.Model):

    name = models.CharField(max_length=100)
    email = models.EmailField()
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Contact Message'
        verbose_name_plural = 'Contact Messages'

    def __str__(self):
        return f"{self.name} <{self.email}> ({self.created_at:%Y-%m-%d})"


class Feedback(models.Model):

    name = models.CharField(max_length=100, blank=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='feedback'
    )
    message = models.TextField(max_length=1000)
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Feedback'
        verbose_name_plural = 'Feedback'

    def __str__(self):
        who = self.name or (self.user.get_username() if self.user_id else 'Guest')
        return f"{who} - {self.rating}/5 ({self.created_at:%Y-%m-%d})"


def _delete_file(field_file):
    if field_file:
        field_file.delete(save=False)


def _cleanup_images(*models_, fields=('image',)):

    def on_pre_save(sender, instance, **kwargs):
        if not instance.pk:
            return
        old = sender._meta.concrete_model._default_manager.filter(pk=instance.pk).first()
        if not old:
            return
        for name in fields:
            old_file, new_file = getattr(old, name), getattr(instance, name)
            if old_file and old_file.name != (new_file.name if new_file else ''):
                old_file.delete(save=False)

    def on_post_delete(sender, instance, **kwargs):
        for name in fields:
            _delete_file(getattr(instance, name))

    for model in models_:
        pre_save.connect(on_pre_save, sender=model, weak=False)
        post_delete.connect(on_post_delete, sender=model, weak=False)


class PageHero(models.Model):

    class Page(models.TextChoices):
        HOME = 'home', 'Home'
        CLASSES = 'classes', 'Classes'
        ABOUT = 'about', 'About'
        ACHIEVEMENTS = 'achievements', 'Achievements'
        CONTACT = 'contact', 'Contact'

    page = models.CharField(max_length=20, choices=Page.choices, unique=True)
    image = models.ImageField(upload_to='page_heroes/', help_text="Wide landscape picture (at least 1600 px wide).")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['id']
        verbose_name = 'Page Hero Picture'
        verbose_name_plural = 'Page Hero Pictures'

    def __str__(self):
        return f"{self.get_page_display()} page hero"


class Teacher(models.Model):

    class Department(models.TextChoices):
        MANAGEMENT = 'management', 'Management'
        ENGLISH = 'english', 'English'
        COMPUTER = 'computer', 'Computer'
        GERMAN = 'german', 'German'

    full_name = models.CharField(max_length=100, verbose_name="Name (English)")
    full_name_fa = models.CharField(max_length=100, blank=True, verbose_name="Name (Farsi/Dari)")
    department = models.CharField(max_length=20, choices=Department.choices, default=Department.ENGLISH, verbose_name="Subject / department")
    role = models.CharField(max_length=120, blank=True, verbose_name="Role / subject (English)", help_text="Example: Grammar & File System")
    role_fa = models.CharField(max_length=120, blank=True, verbose_name="Role / subject (Farsi/Dari)")
    bio = models.TextField(blank=True, verbose_name="Short bio (English)")
    bio_fa = models.TextField(blank=True, verbose_name="Short bio (Farsi/Dari)")
    years_experience = models.PositiveSmallIntegerField(null=True, blank=True, help_text="Shown as a badge on the photo. Leave empty to hide it.")
    photo = models.ImageField(upload_to='teachers/', blank=True, help_text="Square or portrait photo. The face should be near the top.")
    show_on_home = models.BooleanField(default=False, help_text="Tick to show this teacher in the Home page spotlight (the first 5 ticked are shown).")
    home_order = models.PositiveIntegerField(default=100, help_text="Position in the Home spotlight (1 = first). The middle one is shown largest.")
    order = models.PositiveIntegerField(default=100, help_text="Lower numbers appear first.")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'id']
        verbose_name = 'Teacher'
        verbose_name_plural = 'Teachers'

    def __str__(self):
        return self.full_name


class SiteMedia(models.Model):

    class Section(models.TextChoices):
        PROUD_MOMENTS = 'proud_moments', 'Moments That Make Us Proud (Home slider)'
        HIGHLIGHTS = 'highlights', 'Highlights From Our Center (Achievements slider)'
        MILESTONES = 'milestones', 'Milestones Along the Way'

    section = models.CharField(max_length=20, choices=Section.choices, db_index=True)
    title = models.CharField(max_length=150, blank=True, verbose_name="Title (English)")
    title_fa = models.CharField(max_length=150, blank=True, verbose_name="Title (Farsi/Dari)")
    caption = models.TextField(blank=True, verbose_name="Text (English)")
    caption_fa = models.TextField(blank=True, verbose_name="Text (Farsi/Dari)")
    alt = models.CharField(max_length=200, blank=True, verbose_name="Picture description (English)", help_text="Optional, for screen readers. Defaults to the title.")
    alt_fa = models.CharField(max_length=200, blank=True, verbose_name="Picture description (Farsi/Dari)")
    year = models.PositiveSmallIntegerField(null=True, blank=True, help_text="Milestones only. Example: 2024")
    image = models.ImageField(upload_to='site_media/', blank=True)
    order = models.PositiveIntegerField(default=100, help_text="Lower numbers appear first.")
    is_active = models.BooleanField(default=True, help_text="Untick to hide it from the website without deleting it.")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['section', 'order', 'id']
        verbose_name = 'Site picture'
        verbose_name_plural = 'Site pictures'

    SECTION = None

    def clean(self):
        section = self.SECTION or self.section
        if not self.image:
            raise ValidationError({'image': 'Please upload a picture.'})
        if section == self.Section.MILESTONES and not self.year:
            raise ValidationError({'year': 'Please enter the year of this milestone.'})

    def save(self, *args, **kwargs):
        if self.SECTION:
            self.section = self.SECTION
        super().save(*args, **kwargs)

    def __str__(self):
        label = self.title or (str(self.year) if self.year else '') or f"#{self.pk}"
        return f"{self.get_section_display()}: {label}"


class _SectionManager(models.Manager):
    def __init__(self, section):
        super().__init__()
        self._section = section

    def get_queryset(self):
        return super().get_queryset().filter(section=self._section)


def _section_proxy(class_name, section, verbose_name, verbose_name_plural):
    meta = type('Meta', (), {
        'proxy': True,
        'app_label': 'courses',
        'verbose_name': verbose_name,
        'verbose_name_plural': verbose_name_plural,
        'ordering': ['order', 'id'],
    })
    return type(class_name, (SiteMedia,), {
        '__module__': __name__,
        'Meta': meta,
        'SECTION': section,
        'objects': _SectionManager(section),
    })


ProudMoment = _section_proxy('ProudMoment', SiteMedia.Section.PROUD_MOMENTS, 'Moments That Make Us Proud (Home slider)', 'Moments That Make Us Proud (Home slider)')
Highlight = _section_proxy('Highlight', SiteMedia.Section.HIGHLIGHTS, 'Highlights From Our Center (Achievements slider)', 'Highlights From Our Center (Achievements slider)')
Milestone = _section_proxy('Milestone', SiteMedia.Section.MILESTONES, 'Milestones Along the Way', 'Milestones Along the Way')

_cleanup_images(PageHero)
_cleanup_images(Teacher, fields=('photo',))
_cleanup_images(SiteMedia, ProudMoment, Highlight, Milestone)


class CourseCard(models.Model):
    class Level(models.TextChoices):
        BEGINNER = 'Beginner', 'Beginner'
        INTERMEDIATE = 'Intermediate', 'Intermediate'
        UPPER_INTERMEDIATE = 'Upper-Intermediate', 'Upper-Intermediate'
        ADVANCED = 'Advanced', 'Advanced'

    class ImagePosition(models.TextChoices):
        CENTER = 'center', 'Center'
        TOP = 'center top', 'Top'
        BOTTOM = 'center bottom', 'Bottom'

    category = models.CharField(max_length=20, choices=Category.choices, default=Category.ENGLISH, verbose_name="Department")
    title = models.CharField(max_length=150, verbose_name="Title (English)")
    title_fa = models.CharField(max_length=150, blank=True, verbose_name="Title (Farsi/Dari)")
    description = models.TextField(blank=True, verbose_name="Description (English)")
    description_fa = models.TextField(blank=True, verbose_name="Description (Farsi/Dari)")
    image = models.ImageField(upload_to='course_cards/', blank=True, verbose_name="Background picture", help_text="Optional. Shown faintly behind the card text.")
    image_position = models.CharField(max_length=20, choices=ImagePosition.choices, default=ImagePosition.CENTER, verbose_name="Picture focus", help_text="Which part of the picture stays visible when the card is cropped.")
    teacher = models.ForeignKey(Teacher, null=True, blank=True, on_delete=models.SET_NULL, related_name='course_cards', verbose_name="Teacher")
    level = models.CharField(max_length=30, choices=Level.choices, default=Level.BEGINNER)
    duration = models.CharField(max_length=80, blank=True, verbose_name="Duration (English)", help_text="Example: 8 weeks")
    duration_fa = models.CharField(max_length=80, blank=True, verbose_name="Duration (Farsi/Dari)")
    class_names = models.CharField(max_length=300, blank=True, verbose_name="Available classes shown by this card", help_text="The classes of this department whose sessions open from this card.")
    slug = models.SlugField(max_length=90, unique=True, blank=True, help_text="Used in the card's web address. Leave empty to create it from the English title.")
    order = models.PositiveIntegerField(default=100, help_text="Lower numbers appear first.")
    is_active = models.BooleanField(default=True, help_text="Untick to hide the card from the website without deleting it.")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'id']
        verbose_name = 'Class Card'
        verbose_name_plural = 'Class Cards'

    @property
    def class_name_list(self):
        return [name.strip() for name in self.class_names.split(',') if name.strip()]

    def clean(self):
        allowed = [str(item) for item in CATEGORY_CLASSES.get(self.category, [])]
        invalid = [name for name in self.class_name_list if name not in allowed]
        if invalid:
            raise ValidationError({'class_names': f"{', '.join(invalid)} do not belong to the {self.get_category_display()} department."})

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title) or 'card'
            slug, number = base, 2
            while CourseCard.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base}-{number}"
                number += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.get_category_display()} - {self.title}"


_cleanup_images(CourseCard)


class UserProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    mobile_number = models.CharField(max_length=20, blank=True)
    plain_password = models.CharField(max_length=128, blank=True)
    
    class Meta:
        verbose_name = 'User profile'
        verbose_name_plural = 'User profiles'

    def __str__(self):
        return f"{self.user.get_username()} ({self.mobile_number or 'no mobile number'})"

@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def keep_plain_password(sender, instance, **kwargs):
    raw = getattr(instance, '_password', None)
    if raw:
        UserProfile.objects.update_or_create(user=instance, defaults={'plain_password': raw})

from django.db import migrations, models


def hours_from_times(apps, schema_editor):
    """Old TimeField values (08:00:00) -> whole hours. A leftover minute rounds the END up to the next hour."""
    ClassItem = apps.get_model('courses', 'ClassItem')
    for item in ClassItem.objects.all():
        start = item.start_time
        end = item.end_time
        if start is not None:
            item.start_hour = min(max(start.hour, 6), 21)
        if end is not None:
            item.end_hour = min(max(end.hour + (1 if end.minute or end.second else 0), 7), 22)
        if item.end_hour <= item.start_hour:
            item.end_hour = min(item.start_hour + 1, 22)
        item.save(update_fields=['start_hour', 'end_hour'])


def times_from_hours(apps, schema_editor):
    import datetime

    ClassItem = apps.get_model('courses', 'ClassItem')
    for item in ClassItem.objects.all():
        item.start_time = datetime.time(item.start_hour, 0)
        item.end_time = datetime.time(item.end_hour, 0)
        item.save(update_fields=['start_time', 'end_time'])


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0006_classitem_capacity_classitem_days_classitem_end_date_and_more'),
    ]

    operations = [
        # --- Classes: hour-only times, no description / group name -------------------------
        migrations.AlterModelOptions(
            name='classitem',
            options={'verbose_name': 'Available Class', 'verbose_name_plural': 'Available Classes'},
        ),
        migrations.AddField(
            model_name='classitem',
            name='start_hour',
            field=models.PositiveSmallIntegerField(choices=[(6, '6 AM'), (7, '7 AM'), (8, '8 AM'), (9, '9 AM'), (10, '10 AM'), (11, '11 AM'), (12, '12 PM'), (13, '1 PM'), (14, '2 PM'), (15, '3 PM'), (16, '4 PM'), (17, '5 PM'), (18, '6 PM'), (19, '7 PM'), (20, '8 PM'), (21, '9 PM'), (22, '10 PM')], default=8, verbose_name="Starts at"),
        ),
        migrations.AddField(
            model_name='classitem',
            name='end_hour',
            field=models.PositiveSmallIntegerField(choices=[(6, '6 AM'), (7, '7 AM'), (8, '8 AM'), (9, '9 AM'), (10, '10 AM'), (11, '11 AM'), (12, '12 PM'), (13, '1 PM'), (14, '2 PM'), (15, '3 PM'), (16, '4 PM'), (17, '5 PM'), (18, '6 PM'), (19, '7 PM'), (20, '8 PM'), (21, '9 PM'), (22, '10 PM')], default=9, verbose_name="Ends at"),
        ),
        migrations.RunPython(hours_from_times, times_from_hours),
        migrations.RemoveField(model_name='classitem', name='start_time'),
        migrations.RemoveField(model_name='classitem', name='end_time'),
        migrations.RemoveField(model_name='classitem', name='description'),
        migrations.RemoveField(model_name='classitem', name='group_name'),
        migrations.AlterField(
            model_name='classitem',
            name='fees',
            field=models.DecimalField(max_digits=8, decimal_places=2, blank=True, null=True, help_text="In Afs. Auto-fills from Course Prices if left blank",),
        ),
        # --- Contact form: password (stored hashed) -----------------------------------------
        migrations.AddField(
            model_name='contactmessage',
            name='password',
            field=models.CharField(max_length=128, blank=True),
        ),
        # --- CMS ----------------------------------------------------------------------------
        migrations.CreateModel(
            name='PageHero',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('page', models.CharField(max_length=20, choices=[('home', 'Home'), ('classes', 'Classes'), ('about', 'About'), ('achievements', 'Achievements'), ('contact', 'Contact')], unique=True)),
                ('image', models.ImageField(upload_to='page_heroes/', help_text="Wide landscape picture (at least 1600 px wide).")),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
            options={
                'verbose_name': 'Page Hero Picture',
                'verbose_name_plural': 'Page Hero Pictures',
                'ordering': ['id'],
            },
        ),
        migrations.CreateModel(
            name='Teacher',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('full_name', models.CharField(max_length=100, verbose_name="Name (English)")),
                ('full_name_fa', models.CharField(max_length=100, blank=True, verbose_name="Name (Farsi/Dari)")),
                ('department', models.CharField(max_length=20, choices=[('management', 'Management'), ('english', 'English'), ('computer', 'Computer'), ('german', 'German')], default='english', verbose_name="Subject / department")),
                ('role', models.CharField(max_length=120, blank=True, verbose_name="Role / subject (English)", help_text="Example: Grammar & File System")),
                ('role_fa', models.CharField(max_length=120, blank=True, verbose_name="Role / subject (Farsi/Dari)")),
                ('bio', models.TextField(blank=True, verbose_name="Short bio (English)")),
                ('bio_fa', models.TextField(blank=True, verbose_name="Short bio (Farsi/Dari)")),
                ('years_experience', models.PositiveSmallIntegerField(null=True, blank=True, help_text="Shown as a badge on the photo. Leave empty to hide it.")),
                ('photo', models.ImageField(upload_to='teachers/', blank=True, help_text="Square or portrait photo. The face should be near the top.")),
                ('show_on_home', models.BooleanField(default=False, help_text="Tick to show this teacher in the Home page spotlight (the first 5 ticked are shown).")),
                ('home_order', models.PositiveIntegerField(default=100, help_text="Position in the Home spotlight (1 = first). The middle one is shown largest.")),
                ('order', models.PositiveIntegerField(default=100, help_text="Lower numbers appear first.")),
                ('created_at', models.DateTimeField(auto_now_add=True)),
            ],
            options={
                'verbose_name': 'Teacher',
                'verbose_name_plural': 'Teachers',
                'ordering': ['order', 'id'],
            },
        ),
        migrations.CreateModel(
            name='SiteMedia',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('section', models.CharField(max_length=20, choices=[('proud_moments', 'Moments That Make Us Proud (Home slider)'), ('fields_main', 'Our Fields of Activity - main image'), ('fields', 'Our Fields of Activity - entries'), ('highlights', 'Highlights From Our Center (Achievements slider)'), ('milestones', 'Milestones Along the Way'), ('gallery', 'Moments We Are Proud Of (Achievements gallery)')], db_index=True)),
                ('title', models.CharField(max_length=150, blank=True, verbose_name="Title (English)")),
                ('title_fa', models.CharField(max_length=150, blank=True, verbose_name="Title (Farsi/Dari)")),
                ('caption', models.TextField(blank=True, verbose_name="Text (English)")),
                ('caption_fa', models.TextField(blank=True, verbose_name="Text (Farsi/Dari)")),
                ('alt', models.CharField(max_length=200, blank=True, verbose_name="Picture description (English)", help_text="Optional, for screen readers. Defaults to the title.")),
                ('alt_fa', models.CharField(max_length=200, blank=True, verbose_name="Picture description (Farsi/Dari)")),
                ('year', models.PositiveSmallIntegerField(null=True, blank=True, help_text="Milestones only. Example: 2024")),
                ('category', models.CharField(max_length=20, choices=[('english', 'English'), ('computer', 'Computer'), ('german', 'German')], blank=True, help_text="Fields of Activity entries only: picks the icon.")),
                ('image', models.ImageField(upload_to='site_media/', blank=True)),
                ('order', models.PositiveIntegerField(default=100, help_text="Lower numbers appear first.")),
                ('is_active', models.BooleanField(default=True, help_text="Untick to hide it from the website without deleting it.")),
                ('created_at', models.DateTimeField(auto_now_add=True)),
            ],
            options={
                'verbose_name': 'Site picture',
                'verbose_name_plural': 'Site pictures',
                'ordering': ['section', 'order', 'id'],
            },
        ),
        migrations.CreateModel(
            name='ProudMoment',
            fields=[],
            options={
                'verbose_name': 'Moments That Make Us Proud (Home slider)',
                'verbose_name_plural': 'Moments That Make Us Proud (Home slider)',
                'ordering': ['order', 'id'],
                'proxy': True,
                'indexes': [],
                'constraints': [],
            },
            bases=('courses.sitemedia',),
        ),
        migrations.CreateModel(
            name='FieldsMainImage',
            fields=[],
            options={
                'verbose_name': 'Our Fields of Activity - main image',
                'verbose_name_plural': 'Our Fields of Activity - main image',
                'ordering': ['order', 'id'],
                'proxy': True,
                'indexes': [],
                'constraints': [],
            },
            bases=('courses.sitemedia',),
        ),
        migrations.CreateModel(
            name='FieldOfActivity',
            fields=[],
            options={
                'verbose_name': 'Our Fields of Activity - entry',
                'verbose_name_plural': 'Our Fields of Activity - entries',
                'ordering': ['order', 'id'],
                'proxy': True,
                'indexes': [],
                'constraints': [],
            },
            bases=('courses.sitemedia',),
        ),
        migrations.CreateModel(
            name='Highlight',
            fields=[],
            options={
                'verbose_name': 'Highlights From Our Center (Achievements slider)',
                'verbose_name_plural': 'Highlights From Our Center (Achievements slider)',
                'ordering': ['order', 'id'],
                'proxy': True,
                'indexes': [],
                'constraints': [],
            },
            bases=('courses.sitemedia',),
        ),
        migrations.CreateModel(
            name='Milestone',
            fields=[],
            options={
                'verbose_name': 'Milestones Along the Way',
                'verbose_name_plural': 'Milestones Along the Way',
                'ordering': ['order', 'id'],
                'proxy': True,
                'indexes': [],
                'constraints': [],
            },
            bases=('courses.sitemedia',),
        ),
        migrations.CreateModel(
            name='GalleryMoment',
            fields=[],
            options={
                'verbose_name': 'Moments We Are Proud Of (Achievements gallery)',
                'verbose_name_plural': 'Moments We Are Proud Of (Achievements gallery)',
                'ordering': ['order', 'id'],
                'proxy': True,
                'indexes': [],
                'constraints': [],
            },
            bases=('courses.sitemedia',),
        ),
    ]

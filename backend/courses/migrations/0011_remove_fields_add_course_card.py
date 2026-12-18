import django.db.models.deletion
from django.db import migrations, models


def delete_fields_section(apps, schema_editor):
    SiteMedia = apps.get_model('courses', 'SiteMedia')
    for row in SiteMedia.objects.filter(section__in=['fields_main', 'fields']):
        if row.image:
            row.image.delete(save=False)
        row.delete()


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0010_feedback'),
    ]

    operations = [
        migrations.RunPython(delete_fields_section, migrations.RunPython.noop),
        migrations.CreateModel(
            name='CourseCard',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('category', models.CharField(choices=[('english', 'English'), ('computer', 'Computer'), ('german', 'German')], default='english', max_length=20, verbose_name='Department')),
                ('title', models.CharField(max_length=150, verbose_name='Title (English)')),
                ('title_fa', models.CharField(blank=True, max_length=150, verbose_name='Title (Farsi/Dari)')),
                ('description', models.TextField(blank=True, verbose_name='Description (English)')),
                ('description_fa', models.TextField(blank=True, verbose_name='Description (Farsi/Dari)')),
                ('image', models.ImageField(blank=True, help_text='Optional. Shown faintly behind the card text.', upload_to='course_cards/', verbose_name='Background picture')),
                ('image_position', models.CharField(choices=[('center', 'Center'), ('center top', 'Top'), ('center bottom', 'Bottom')], default='center', help_text='Which part of the picture stays visible when the card is cropped.', max_length=20, verbose_name='Picture focus')),
                ('level', models.CharField(choices=[('Beginner', 'Beginner'), ('Intermediate', 'Intermediate'), ('Upper-Intermediate', 'Upper-Intermediate'), ('Advanced', 'Advanced')], default='Beginner', max_length=30)),
                ('duration', models.CharField(blank=True, help_text='Example: 8 weeks', max_length=80, verbose_name='Duration (English)')),
                ('duration_fa', models.CharField(blank=True, max_length=80, verbose_name='Duration (Farsi/Dari)')),
                ('class_names', models.CharField(blank=True, help_text='The classes of this department whose sessions open from this card.', max_length=300, verbose_name='Available classes shown by this card')),
                ('slug', models.SlugField(blank=True, help_text="Used in the card's web address. Leave empty to create it from the English title.", max_length=90, unique=True)),
                ('order', models.PositiveIntegerField(default=100, help_text='Lower numbers appear first.')),
                ('is_active', models.BooleanField(default=True, help_text='Untick to hide the card from the website without deleting it.')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('teacher', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='course_cards', to='courses.teacher', verbose_name='Teacher')),
            ],
            options={
                'verbose_name': 'Class Card',
                'verbose_name_plural': 'Class Cards',
                'ordering': ['order', 'id'],
            },
        ),
        migrations.DeleteModel(
            name='FieldOfActivity',
        ),
        migrations.DeleteModel(
            name='FieldsMainImage',
        ),
        migrations.RemoveField(
            model_name='sitemedia',
            name='category',
        ),
        migrations.AlterField(
            model_name='sitemedia',
            name='section',
            field=models.CharField(choices=[('proud_moments', 'Moments That Make Us Proud (Home slider)'), ('highlights', 'Highlights From Our Center (Achievements slider)'), ('milestones', 'Milestones Along the Way'), ('gallery', 'Moments We Are Proud Of (Achievements gallery)')], db_index=True, max_length=20),
        ),
    ]

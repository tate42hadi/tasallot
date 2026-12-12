from django.db import migrations, models
import courses.models


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0003_remove_classitem_schedule'),
    ]

    operations = [
        migrations.CreateModel(
            name='BestStudent',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('first_name', models.CharField(max_length=100)),
                ('last_name', models.CharField(max_length=100)),
                ('category', models.CharField(choices=courses.models.Category.choices, default='english', max_length=20)),
                ('course_name', models.CharField(choices=courses.models.CourseName.choices, max_length=50, verbose_name='Class')),
                ('class_time', models.CharField(help_text='For example: 3-4 PM', max_length=50)),
                ('photo', models.ImageField(upload_to='best_students/')),
                ('is_featured', models.BooleanField(default=False, help_text="Tick to show this student in the highlighted 'Top Performer' podium (the first 3 featured students are shown there).")),
                ('note', models.CharField(blank=True, help_text='Optional short achievement note', max_length=255)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
            ],
            options={
                'verbose_name': 'Best Student',
                'verbose_name_plural': 'Best Students',
                'ordering': ['-is_featured', '-created_at'],
            },
        ),
    ]

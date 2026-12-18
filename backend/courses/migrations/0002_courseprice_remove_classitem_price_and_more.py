import django.utils.timezone
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='CoursePrice',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('category', models.CharField(choices=[('english', 'English'), ('computer', 'Computer'), ('german', 'German')], max_length=20)),
                ('course_name', models.CharField(choices=[('Family Starter', 'Family Starter'), ('Family 1', 'Family 1'), ('Family 2', 'Family 2'), ('Family 3', 'Family 3'), ('File Starter', 'File Starter'), ('File 1', 'File 1'), ('File 2', 'File 2'), ('File 3', 'File 3'), ('File 4', 'File 4'), ('File 5', 'File 5'), ('Intermediate Speaking', 'Intermediate Speaking'), ('Advanced Speaking', 'Advanced Speaking'), ('Toefl Prep', 'Toefl Prep'), ('Duolingo', 'Duolingo'), ('ICDL', 'ICDL'), ('Python', 'Python'), ('Web Designing', 'Web Designing'), ('A1', 'A1'), ('A2', 'A2'), ('B1', 'B1'), ('B2', 'B2'), ('C1', 'C1'), ('C2', 'C2')], max_length=50, unique=True, verbose_name='Class')),
                ('fees', models.DecimalField(decimal_places=2, max_digits=8)),
            ],
        ),
        migrations.RemoveField(
            model_name='classitem',
            name='price',
        ),
        migrations.RemoveField(
            model_name='classitem',
            name='started_at',
        ),
        migrations.RemoveField(
            model_name='classitem',
            name='title',
        ),
        migrations.AddField(
            model_name='classitem',
            name='course_name',
            field=models.CharField(choices=[('Family Starter', 'Family Starter'), ('Family 1', 'Family 1'), ('Family 2', 'Family 2'), ('Family 3', 'Family 3'), ('File Starter', 'File Starter'), ('File 1', 'File 1'), ('File 2', 'File 2'), ('File 3', 'File 3'), ('File 4', 'File 4'), ('File 5', 'File 5'), ('Intermediate Speaking', 'Intermediate Speaking'), ('Advanced Speaking', 'Advanced Speaking'), ('Toefl Prep', 'Toefl Prep'), ('Duolingo', 'Duolingo'), ('ICDL', 'ICDL'), ('Python', 'Python'), ('Web Designing', 'Web Designing'), ('A1', 'A1'), ('A2', 'A2'), ('B1', 'B1'), ('B2', 'B2'), ('C1', 'C1'), ('C2', 'C2')], default='Family Starter', max_length=50, verbose_name='Class'),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='classitem',
            name='fees',
            field=models.DecimalField(blank=True, decimal_places=2, help_text='Auto-fills from Course Prices if left blank', max_digits=8, null=True),
        ),
        migrations.AddField(
            model_name='classitem',
            name='start_date',
            field=models.DateField(default=django.utils.timezone.now),
            preserve_default=False,
        ),
        migrations.AlterField(
            model_name='classitem',
            name='schedule',
            field=models.CharField(help_text='Sat-Mon-Wed: Grammar, Sun-Tue-Thu: Book', max_length=100),
        ),
    ]

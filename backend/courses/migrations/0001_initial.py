from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
    ]

    operations = [
        migrations.CreateModel(
            name='ClassItem',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=200)),
                ('category', models.CharField(choices=[('english', 'English'), ('computer', 'Computer'), ('german', 'German')], default='english', max_length=20)),
                ('description', models.TextField(blank=True)),
                ('teacher_names', models.CharField(blank=True, max_length=100)),
                ('schedule', models.CharField(blank=True, max_length=100)),
                ('price', models.DecimalField(decimal_places=2, default=0, max_digits=8)),
                ('started_at', models.DateField(auto_now_add=True)),
            ],
        ),
    ]

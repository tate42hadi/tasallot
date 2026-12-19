from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0012_remove_gallery_section'),
    ]

    operations = [
        migrations.AlterField(
            model_name='sitemedia',
            name='section',
            field=models.CharField(choices=[('proud_moments', 'Moments That Make Us Proud (Home slider)'), ('highlights', 'Highlights From Our Center (Achievements slider)'), ('milestones', 'Milestones Along the Way')], db_index=True, max_length=20),
        ),
    ]

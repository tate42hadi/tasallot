from django.db import migrations, models


def delete_gallery_section(apps, schema_editor):
    SiteMedia = apps.get_model('courses', 'SiteMedia')
    for row in SiteMedia.objects.filter(section='gallery'):
        if row.image:
            row.image.delete(save=False)
        row.delete()


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0011_remove_fields_add_course_card'),
    ]

    operations = [
        migrations.RunPython(delete_gallery_section, migrations.RunPython.noop),
        migrations.DeleteModel(
            name='GalleryMoment',
        ),
        migrations.AlterField(
            model_name='sitemedia',
            name='section',
            field=models.CharField(choices=[('proud_moments', 'Moments That Make Us Proud (Home slider)'), ('highlights', 'Highlights From Our ...')], max_length=30),
        ),
    ]
from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0002_courseprice_remove_classitem_price_and_more'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='classitem',
            name='schedule',
        ),
    ]

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0005_contactmessage'),
    ]

    operations = [
        migrations.AddField(
            model_name='classitem',
            name='capacity',
            field=models.PositiveIntegerField(default=20),
        ),
        migrations.AddField(
            model_name='classitem',
            name='days',
            field=models.CharField(default='Sat,Sun,Mon,Tue,Wed', help_text='Class days, separated by commas. Example: Sat,Mon,Wed', max_length=50),
        ),
        migrations.AddField(
            model_name='classitem',
            name='end_date',
            field=models.DateField(blank=True, help_text='Leave empty for 3 months after the start date', null=True),
        ),
        migrations.AddField(
            model_name='classitem',
            name='end_time',
            field=models.TimeField(default='09:00'),
        ),
        migrations.AddField(
            model_name='classitem',
            name='enrolled',
            field=models.PositiveIntegerField(default=0),
        ),
        migrations.AddField(
            model_name='classitem',
            name='gender',
            field=models.CharField(choices=[('boys', 'Boys'), ('girls', 'Girls')], default='boys', max_length=10),
        ),
        migrations.AddField(
            model_name='classitem',
            name='group_name',
            field=models.CharField(blank=True, help_text='Optional, for example: Group A', max_length=50),
        ),
        migrations.AddField(
            model_name='classitem',
            name='start_time',
            field=models.TimeField(default='08:00'),
        ),
    ]

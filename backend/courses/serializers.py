import re

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import RegexValidator
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from .models import BestStudent, ClassItem, ContactMessage, CourseCard, Feedback, PageHero, SiteMedia, Teacher, UserProfile


def absolute_url(serializer, file_field):
    if not file_field:
        return None
    request = serializer.context.get('request')
    return request.build_absolute_uri(file_field.url) if request else file_field.url


class ClassItemSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    price = serializers.DecimalField(source='fees', max_digits=8, decimal_places=2, read_only=True, allow_null=True)

    class Meta:
        model = ClassItem
        fields = [
            'id', 'category', 'category_display', 'course_name', 'teacher_names',
            'start_date', 'price',
            'gender', 'days', 'start_hour', 'end_hour', 'end_date', 'capacity', 'enrolled',
        ]


class BestStudentSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    photo = serializers.SerializerMethodField()

    class Meta:
        model = BestStudent
        fields = [
            'id',
            'first_name',
            'last_name',
            'category',
            'category_display',
            'course_name',
            'class_time',
            'photo',
            'is_featured',
            'note',
            'created_at',
        ]

    def get_photo(self, obj):
        return absolute_url(self, obj.photo)


class ContactMessageSerializer(serializers.ModelSerializer):

    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'message', 'created_at']
        read_only_fields = ['id', 'created_at']
        extra_kwargs = {
            'name': {'min_length': 2, 'max_length': 100},
            'message': {'min_length': 10, 'max_length': 2000},
        }


class FeedbackCreateSerializer(serializers.ModelSerializer):

    class Meta:
        model = Feedback
        fields = ['id', 'name', 'message', 'rating', 'created_at']
        read_only_fields = ['id', 'created_at']
        extra_kwargs = {
            'name': {'required': False, 'allow_blank': True, 'max_length': 100},
            'message': {'min_length': 2, 'max_length': 1000},
        }


class FeedbackSerializer(serializers.ModelSerializer):

    sender = serializers.SerializerMethodField()
    username = serializers.SerializerMethodField()

    class Meta:
        model = Feedback
        fields = ['id', 'sender', 'username', 'name', 'message', 'rating', 'is_read', 'created_at']
        read_only_fields = fields

    def get_username(self, obj):
        return obj.user.get_username() if obj.user_id else ''

    def get_sender(self, obj):
        return obj.name or self.get_username(obj)


User = get_user_model()


class UserSerializer(serializers.ModelSerializer):

    mobile_number = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id',
            'username',
            'email',
            'first_name',
            'last_name',
            'is_staff',
            'is_superuser',
            'mobile_number',]

    def get_mobile_number(self, obj):
        profile = getattr(obj, 'profile', None)
        return profile.mobile_number if profile else ''


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(
        min_length=3,
        max_length=30,
        validators=[RegexValidator(r'^[\w.@+-]+$', 'Use only letters, numbers and . @ + - _')],
    )
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(write_only=True, min_length=8, max_length=128, trim_whitespace=False, style={'input_type': 'password'})
    mobile_number = serializers.CharField(max_length=20)

    def validate_username(self, value):
        value = value.strip()
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError('This username is already taken.')
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value

    def validate_mobile_number(self, value):
        value = value.strip()
        digits = re.sub(r'\D', '', value)
        if not re.fullmatch(r'\+?[0-9\s\-()]+', value) or not 7 <= len(digits) <= 15:
            raise serializers.ValidationError('Enter a valid mobile number (7 to 15 digits, for example +93 700 000 000).')
        return value

    def validate(self, attrs):
        try:
            validate_password(attrs['password'], user=User(username=attrs['username'], email=attrs['email']))
        except DjangoValidationError as exc:
            raise serializers.ValidationError({'password': list(exc.messages)})
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
        )
        user.last_login = timezone.now()
        user.save(update_fields=['last_login'])
        UserProfile.objects.update_or_create(
            user=user,
            defaults={'mobile_number': validated_data['mobile_number'], 'plain_password': validated_data['password']},
        )
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=254)
    password = serializers.CharField(max_length=128, trim_whitespace=False, write_only=True)


class PageHeroSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = PageHero
        fields = ['page', 'image', 'updated_at']

    def get_image(self, obj):
        return absolute_url(self, obj.image)


class TeacherSerializer(serializers.ModelSerializer):
    photo = serializers.SerializerMethodField()
    department_display = serializers.CharField(source='get_department_display', read_only=True)

    class Meta:
        model = Teacher
        fields = [
            'id', 'full_name', 'full_name_fa', 'department', 'department_display',
            'role', 'role_fa', 'bio', 'bio_fa', 'years_experience', 'photo', 'show_on_home', 'home_order', 'order',
        ]

    def get_photo(self, obj):
        return absolute_url(self, obj.photo)


class SiteMediaSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = SiteMedia
        fields = [
            'id', 'section', 'title', 'title_fa', 'caption', 'caption_fa',
            'alt', 'alt_fa', 'year', 'image', 'order',
        ]

    def get_image(self, obj):
        return absolute_url(self, obj.image)


class CourseCardSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    teacher = serializers.SerializerMethodField()
    class_names = serializers.SerializerMethodField()

    class Meta:
        model = CourseCard
        fields = [
            'id', 'slug', 'category', 'title', 'title_fa', 'description', 'description_fa',
            'level', 'duration', 'duration_fa', 'image', 'image_position', 'teacher', 'class_names', 'order',
        ]

    def get_image(self, obj):
        return absolute_url(self, obj.image)

    def get_teacher(self, obj):
        if not obj.teacher:
            return None
        return {'id': obj.teacher.id, 'full_name': obj.teacher.full_name, 'full_name_fa': obj.teacher.full_name_fa}

    def get_class_names(self, obj):
        return obj.class_name_list


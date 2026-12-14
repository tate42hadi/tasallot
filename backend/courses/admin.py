import json
import secrets

from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from django.utils.text import Truncator

from .models import (
    CATEGORY_CLASSES,
    BestStudent,
    ClassItem,
    ContactMessage,
    CoursePrice,
    Feedback,
    FieldOfActivity,
    FieldsMainImage,
    GalleryMoment,
    Highlight,
    Milestone,
    PageHero,
    ProudMoment,
    Teacher,
    hour_label,
)

admin.site.site_header = 'Tasallot administration'
admin.site.site_title = 'Tasallot admin'


def _thumb(image, size=48, radius=8):
    if not image:
        return '-'
    return format_html(
        '<img src="{}" style="width:{}px;height:{}px;object-fit:cover;object-position:top;border-radius:{}px;" />',
        image.url, size, size, radius,
    )


def _inject_class_map(form, with_prices=False):
    """Hands the department -> classes (and prices) map to courses/dymanic_class.js."""
    mapping = {k: [str(item) for item in v] for k, v in CATEGORY_CLASSES.items()}
    script = f"window.CATEGORY_CLASSES = {json.dumps(mapping)};"
    if with_prices:
        prices = {k: float(v) for k, v in CoursePrice.objects.values_list('course_name', 'fees')}
        script += f" window.COURSE_PRICES = {json.dumps(prices)};"
    form.fields['category'].help_text = mark_safe(f"<script>{script}</script>")


# -----------------------------------------------------------------------------
# Classes
# -----------------------------------------------------------------------------
@admin.register(ClassItem)
class ClassItemAdmin(admin.ModelAdmin):
    fields = (
        'category',
        'course_name',
        'teacher_names',
        'gender',
        'days',
        ('start_hour', 'end_hour'),
        'start_date',
        'end_date',
        'capacity',
        'enrolled',
        'fees',
    )
    list_display = ('category', 'course_name', 'teacher_names', 'gender', 'hours', 'start_date', 'end_date', 'capacity', 'enrolled', 'fees')
    list_filter = ('category', 'gender', 'course_name')
    list_editable = ('enrolled', 'fees')
    search_fields = ('course_name', 'teacher_names')

    class Media:
        js = ('courses/dymanic_class.js',)

    @admin.display(description='Time')
    def hours(self, obj):
        return f"{hour_label(obj.start_hour)} - {hour_label(obj.end_hour)}"

    def render_change_form(self, request, context, *args, **kwargs):
        _inject_class_map(context['adminform'].form, with_prices=True)
        return super().render_change_form(request, context, *args, **kwargs)


@admin.register(CoursePrice)
class CoursePriceAdmin(admin.ModelAdmin):
    list_display = ('category', 'course_name', 'fees_afs')
    list_filter = ('category',)

    @admin.display(description='Fees (Afs)', ordering='fees')
    def fees_afs(self, obj):
        return f"{obj.fees:g} Afs"


# -----------------------------------------------------------------------------
# Best students
# -----------------------------------------------------------------------------
@admin.register(BestStudent)
class BestStudentAdmin(admin.ModelAdmin):
    fields = (
        'first_name',
        'last_name',
        'category',
        'course_name',
        'class_time',
        'photo',
        'photo_preview',
        'is_featured',
        'note',
    )
    readonly_fields = ('photo_preview',)
    list_display = ('thumb', 'full_name', 'category', 'course_name', 'class_time', 'is_featured', 'created_at')
    list_display_links = ('thumb', 'full_name')
    list_editable = ('is_featured',)
    list_filter = ('category', 'is_featured', 'course_name')
    search_fields = ('first_name', 'last_name', 'note')

    class Media:
        # Re-uses the existing category -> class filtering script.
        js = ('courses/dymanic_class.js',)

    @admin.display(description='Photo')
    def thumb(self, obj):
        return _thumb(obj.photo)

    @admin.display(description='Preview')
    def photo_preview(self, obj):
        if not obj or not obj.photo:
            return 'Upload a photo and save to see a preview.'
        return _thumb(obj.photo, 160, 12)

    @admin.display(description='Name', ordering='first_name')
    def full_name(self, obj):
        return obj.full_name

    def render_change_form(self, request, context, *args, **kwargs):
        # Only show the classes that belong to the selected department.
        _inject_class_map(context['adminform'].form)
        return super().render_change_form(request, context, *args, **kwargs)


# -----------------------------------------------------------------------------
# Contact messages
# -----------------------------------------------------------------------------
@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'short_message', 'created_at', 'is_read')
    list_editable = ('is_read',)
    list_filter = ('is_read', 'created_at')
    search_fields = ('name', 'email', 'message')
    date_hierarchy = 'created_at'
    ordering = ('-created_at',)
    readonly_fields = ('name', 'email', 'message', 'created_at')
    fields = ('name', 'email', 'message', 'created_at', 'is_read')
    actions = ['mark_as_read', 'mark_as_unread']

    def has_add_permission(self, request):
        return False  # messages only arrive through the website form

    @admin.display(description='Message')
    def short_message(self, obj):
        return Truncator(obj.message).chars(80)

    @admin.action(description='Mark selected messages as read')
    def mark_as_read(self, request, queryset):
        queryset.update(is_read=True)

    @admin.action(description='Mark selected messages as unread')
    def mark_as_unread(self, request, queryset):
        queryset.update(is_read=False)


# -----------------------------------------------------------------------------
# Feedback (the website's "Rate Us" chat widget)
# -----------------------------------------------------------------------------
@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ('sender_display', 'stars', 'short_message', 'created_at', 'is_read')
    list_editable = ('is_read',)
    list_filter = ('is_read', 'rating', 'created_at')
    search_fields = ('name', 'message', 'user__username')
    date_hierarchy = 'created_at'
    ordering = ('-created_at',)
    list_select_related = ('user',)
    readonly_fields = ('name', 'user', 'rating', 'message', 'created_at')
    fields = ('name', 'user', 'rating', 'message', 'created_at', 'is_read')
    actions = ['mark_as_read', 'mark_as_unread']

    def has_add_permission(self, request):
        return False  # feedback only arrives through the website widget

    @admin.display(description='From')
    def sender_display(self, obj):
        return obj.name or (obj.user.get_username() if obj.user_id else 'Guest')

    @admin.display(description='Rating', ordering='rating')
    def stars(self, obj):
        return f"{'★' * obj.rating}{'☆' * (5 - obj.rating)}  ({obj.rating}/5)"

    @admin.display(description='Message')
    def short_message(self, obj):
        return Truncator(obj.message).chars(80)

    @admin.action(description='Mark selected feedback as read')
    def mark_as_read(self, request, queryset):
        queryset.update(is_read=True)

    @admin.action(description='Mark selected feedback as unread')
    def mark_as_unread(self, request, queryset):
        queryset.update(is_read=False)


# -----------------------------------------------------------------------------
# CMS: page hero pictures
# -----------------------------------------------------------------------------
@admin.register(PageHero)
class PageHeroAdmin(admin.ModelAdmin):
    fields = ('page', 'image', 'preview')
    readonly_fields = ('preview',)
    list_display = ('preview_small', 'page', 'updated_at')
    list_display_links = ('preview_small', 'page')

    @admin.display(description='Picture')
    def preview_small(self, obj):
        if not obj.image:
            return '-'
        return format_html('<img src="{}" style="width:140px;height:70px;object-fit:cover;border-radius:8px;" />', obj.image.url)

    @admin.display(description='Preview')
    def preview(self, obj):
        if not obj or not obj.image:
            return 'Upload a picture and save to see a preview.'
        return format_html('<img src="{}" style="max-width:420px;width:100%;height:auto;border-radius:12px;" />', obj.image.url)

    def has_add_permission(self, request):
        return PageHero.objects.count() < len(PageHero.Page.choices)

    def formfield_for_choice_field(self, db_field, request, **kwargs):
        if db_field.name == 'page':
            # Adding: only offer pages that don't have a hero picture yet. Editing keeps its page.
            object_id = request.resolver_match.kwargs.get('object_id') if request.resolver_match else None
            if not object_id:
                used = set(PageHero.objects.values_list('page', flat=True))
                kwargs['choices'] = [c for c in PageHero.Page.choices if c[0] not in used]
        return super().formfield_for_choice_field(db_field, request, **kwargs)


# -----------------------------------------------------------------------------
# CMS: teachers
# -----------------------------------------------------------------------------
@admin.register(Teacher)
class TeacherAdmin(admin.ModelAdmin):
    fieldsets = (
        ('Who', {'fields': ('full_name', 'full_name_fa', 'department', 'role', 'role_fa')}),
        ('Photo', {'fields': ('photo', 'photo_preview')}),
        ('More', {'fields': ('bio', 'bio_fa', 'years_experience')}),
        ('Website', {'fields': ('show_on_home', 'home_order', 'order')}),
    )
    readonly_fields = ('photo_preview',)
    list_display = ('thumb', 'full_name', 'department', 'role', 'years_experience', 'show_on_home', 'home_order', 'order')
    list_display_links = ('thumb', 'full_name')
    list_editable = ('show_on_home', 'home_order', 'order')
    list_filter = ('department', 'show_on_home')
    search_fields = ('full_name', 'full_name_fa', 'role', 'bio')

    @admin.display(description='Photo')
    def thumb(self, obj):
        return _thumb(obj.photo)

    @admin.display(description='Preview')
    def photo_preview(self, obj):
        if not obj or not obj.photo:
            return 'Upload a photo and save to see a preview.'
        return _thumb(obj.photo, 160, 12)


# -----------------------------------------------------------------------------
# CMS: the website's picture sections (one admin page per section)
# -----------------------------------------------------------------------------
class SiteSectionAdmin(admin.ModelAdmin):
    list_display = ('thumb', 'label', 'order', 'is_active')
    list_display_links = ('thumb', 'label')
    list_editable = ('order', 'is_active')
    readonly_fields = ('photo_preview',)
    ordering = ('order', 'id')

    @admin.display(description='Picture')
    def thumb(self, obj):
        return _thumb(obj.image, 64, 8)

    @admin.display(description='Preview')
    def photo_preview(self, obj):
        if not obj or not obj.image:
            return 'Upload a picture and save to see a preview.'
        return format_html('<img src="{}" style="max-width:420px;width:100%;height:auto;border-radius:12px;" />', obj.image.url)

    @admin.display(description='Title')
    def label(self, obj):
        return obj.title or Truncator(obj.caption).chars(60) or f"#{obj.pk}"


@admin.register(ProudMoment)
class ProudMomentAdmin(SiteSectionAdmin):
    """Home page slider. Add as many pictures as you like (5 or more works fine)."""

    fields = ('title', 'title_fa', 'caption', 'caption_fa', 'image', 'photo_preview', 'order', 'is_active')


@admin.register(Highlight)
class HighlightAdmin(SiteSectionAdmin):
    """Achievements page slider."""

    fields = ('title', 'title_fa', 'caption', 'caption_fa', 'image', 'photo_preview', 'order', 'is_active')


@admin.register(GalleryMoment)
class GalleryMomentAdmin(SiteSectionAdmin):
    """Achievements page gallery: picture + title + the text shown when a visitor opens it."""

    fields = ('title', 'title_fa', 'caption', 'caption_fa', 'image', 'photo_preview', 'order', 'is_active')


@admin.register(Milestone)
class MilestoneAdmin(SiteSectionAdmin):
    fields = ('year', 'caption', 'caption_fa', 'alt', 'alt_fa', 'image', 'photo_preview', 'order', 'is_active')
    list_display = ('thumb', 'year', 'label', 'order', 'is_active')
    list_display_links = ('thumb', 'year')
    ordering = ('order', 'year', 'id')


@admin.register(FieldOfActivity)
class FieldOfActivityAdmin(SiteSectionAdmin):
    """The English / Computer / German cards. The picture is optional (shown at the top of the card)."""

    fields = ('category', 'title', 'title_fa', 'caption', 'caption_fa', 'image', 'photo_preview', 'order', 'is_active')
    list_display = ('thumb', 'label', 'category', 'order', 'is_active')


@admin.register(FieldsMainImage)
class FieldsMainImageAdmin(SiteSectionAdmin):
    """The large background picture behind "Our Fields of Activity". Only one is needed."""

    fields = ('image', 'photo_preview', 'is_active')
    list_display = ('thumb', 'label', 'is_active')
    list_editable = ('is_active',)

    def has_add_permission(self, request):
        return not FieldsMainImage.objects.exists()

    @admin.display(description='Section')
    def label(self, obj):
        return 'Main background picture'


# -----------------------------------------------------------------------------
# Website accounts: Django's Users page, plus the mobile number entered at Sign Up
# -----------------------------------------------------------------------------
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .models import UserProfile

_User = get_user_model()


class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False
    extra = 0
    verbose_name_plural = 'Mobile number'
    exclude = ('plain_password',)


class UserAdmin(DjangoUserAdmin):
    # Passwords are stored hashed (that is how Django works) and are NOT shown. To help a user who forgot theirs:
    # tick them in the list and run "Give a new temporary password", or use the "this form" link on their page.
    inlines = [UserProfileInline]
    readonly_fields = ('plain_password_display',)
    fieldsets = ((None, {'fields': ('username', 'password', 'plain_password_display')}),) + DjangoUserAdmin.fieldsets[1:]
    list_display = ('username', 'email', 'plain_password_display', 'mobile_number', 'date_joined', 'last_login', 'is_staff')
    list_filter = ('is_staff', 'is_superuser', 'is_active')
    search_fields = ('username', 'email', 'profile__mobile_number')
    ordering = ('-date_joined',)
    actions = ['give_temporary_password']

    @admin.display(description='Password (plain text)')
    def plain_password_display(self, obj):
        profile = getattr(obj, 'profile', None)
        if profile and profile.plain_password:
            return profile.plain_password
        return '- (not known yet: it is saved the next time this user logs in, or when you set a new password)'
    
    @admin.display(description='Mobile number')
    def mobile_number(self, obj):
        profile = getattr(obj, 'profile', None)
        return profile.mobile_number if profile else '-'

    @admin.action(description='Give a new temporary password (shown once)')
    def give_temporary_password(self, request, queryset):
        for user in queryset:
            password = secrets.token_urlsafe(9)
            user.set_password(password)
            user.save(update_fields=['password'])
            self.message_user(request, f"New password for {user.get_username()}: {password}  (tell the user to change it)")


admin.site.unregister(_User)
admin.site.register(_User, UserAdmin)


import os
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path
from courses.auth_views import AdminTicketView, LoginView, LogoutView, MeView, RegisterView, SessionView, admin_enter
from courses.views import (
    BestStudentListView,
    ClassItemListView,
    ContactMessageCreateView,
    CourseCardListView,
    FeedbackMarkReadView,
    FeedbackView,
    PageHeroListView,
    SiteMediaListView,
    TeacherListView,
)

admin.site.site_url = os.environ.get('FRONTEND_URL', 'http://localhost:3000')

urlpatterns = [
    path('t3ZcmY35xBQw8z/', admin.site.urls),
    path('api/classes/', ClassItemListView.as_view(), name='class-list'),
    path('api/course-cards/', CourseCardListView.as_view(), name='course-card-list'),
    path('api/best-students/', BestStudentListView.as_view(), name='best-student-list'),
    path('api/contact/', ContactMessageCreateView.as_view(), name='contact-create'),
    path('api/feedback/', FeedbackView.as_view(), name='feedback'),
    path('api/feedback/mark-read/', FeedbackMarkReadView.as_view(), name='feedback-mark-read'),
    path('api/auth/register/', RegisterView.as_view(), name='auth-register'),
    path('api/auth/login/', LoginView.as_view(), name='auth-login'),
    path('api/auth/logout/', LogoutView.as_view(), name='auth-logout'),
    path('api/auth/me/', MeView.as_view(), name='auth-me'),
    path('api/auth/session/', SessionView.as_view(), name='auth-session'),
    path('api/auth/admin-ticket/', AdminTicketView.as_view(), name='auth-admin-ticket'),
    path('api/auth/admin-enter/', admin_enter, name='auth-admin-enter'),
    path('api/page-heroes/', PageHeroListView.as_view(), name='page-hero-list'),
    path('api/teachers/', TeacherListView.as_view(), name='teacher-list'),
    path('api/site-media/', SiteMediaListView.as_view(), name='site-media-list'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
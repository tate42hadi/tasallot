from django.shortcuts import render
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from .models import ClassItem, BestStudent, ContactMessage, PageHero, SiteMedia, Teacher
from .serializers import (
    BestStudentSerializer,
    ClassItemSerializer,
    ContactMessageSerializer,
    PageHeroSerializer,
    SiteMediaSerializer,
    TeacherSerializer,
)

class ClassItemListView(generics.ListAPIView):
    queryset = ClassItem.objects.all().order_by('-start_date')
    serializer_class = ClassItemSerializer


class PageHeroListView(generics.ListAPIView):
    """GET /api/page-heroes/ - the hero picture of every page that has one."""

    queryset = PageHero.objects.all()
    serializer_class = PageHeroSerializer
    pagination_class = None


class TeacherListView(generics.ListAPIView):
    """GET /api/teachers/ - every teacher, in the order set in the admin. Deleted teachers disappear."""

    queryset = Teacher.objects.all()
    serializer_class = TeacherSerializer
    pagination_class = None


class SiteMediaListView(generics.ListAPIView):
    """GET /api/site-media/ - pictures of all the website's picture sections (filter with ?section=...)."""

    serializer_class = SiteMediaSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = SiteMedia.objects.filter(is_active=True).order_by('section', 'order', 'id')
        section = self.request.query_params.get('section')
        return queryset.filter(section=section) if section else queryset


class BestStudentListView(generics.ListAPIView):
    # Featured students first, then newest first (see BestStudent.Meta.ordering).
    queryset = BestStudent.objects.all()
    serializer_class = BestStudentSerializer
    pagination_class = None


class ContactRateThrottle(AnonRateThrottle):
    scope = 'contact'
    rate = '10/hour'  # per visitor IP, protects the form from spam


class ContactMessageCreateView(generics.CreateAPIView):
    """POST /api/contact/ — public endpoint used by the website's contact form."""

    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    authentication_classes = []  # anonymous visitors: no session, so no CSRF token is needed
    permission_classes = [AllowAny]
    throttle_classes = [ContactRateThrottle]

    def create(self, request, *args, **kwargs):
        # Hidden "website" field: real visitors never fill it, bots do. Pretend success and drop it.
        if request.data.get('website'):
            return Response({'detail': 'ok'}, status=status.HTTP_201_CREATED)
        return super().create(request, *args, **kwargs)


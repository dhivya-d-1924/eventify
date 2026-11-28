import django_filters as df
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, BasePermission
from rest_framework.response import Response
from .models import Category, Event
from .serializers import CategorySerializer, EventSerializer
PUBLIC = ("list", "retrieve", "by_slug", "featured", "upcoming")
class IsManager(BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and u.is_manager)
class EventFilter(df.FilterSet):
    category = df.CharFilter(field_name="category__slug")
    technology = df.CharFilter(field_name="technologies__name", lookup_expr="iexact")
    date = df.DateFilter(field_name="event_date")
    class Meta:
        model = Event
        fields = ["category", "technology", "date", "event_format", "status"]
class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    filterset_class = EventFilter
    search_fields = ["title", "summary", "description", "technologies__name", "organizer"]
    ordering_fields = ["event_date", "created_at"]
    def _manage(self):  # dashboard mode: authenticated managers see drafts too
        return self.action not in PUBLIC or self.request.query_params.get("manage") == "1"
    def get_permissions(self):
        return [IsManager()] if self._manage() else [AllowAny()]
    def get_queryset(self):
        qs = Event.objects.select_related("category").prefetch_related("technologies").distinct()
        if self._manage():
            u = self.request.user
            return qs if u.role == "admin" else qs.filter(owner=u)
        return qs.filter(status="published", event_date__gte=timezone.localdate())
    def perform_create(self, s):
        s.save(owner=self.request.user)
    @action(detail=False, url_path=r"slug/(?P<slug>[-\w]+)")
    def by_slug(self, request, slug=None):
        return Response(self.get_serializer(get_object_or_404(self.get_queryset(), slug=slug)).data)
    @action(detail=False)
    def featured(self, request):
        return Response(self.get_serializer(self.get_queryset().filter(is_featured=True)[:6], many=True).data)
    @action(detail=False)
    def upcoming(self, request):
        return Response(self.get_serializer(self.get_queryset()[:6], many=True).data)
    @action(detail=False)
    def stats(self, request):
        qs = self.get_queryset()
        return Response({"total": qs.count(), "published": qs.filter(status="published").count(),
            "draft": qs.filter(status="draft").count(),
            "upcoming": qs.filter(status="published", event_date__gte=timezone.localdate()).count()})
    def _set(self, status):
        s = self.get_serializer(self.get_object(), data={"status": status}, partial=True)
        s.is_valid(raise_exception=True)
        s.save()
        return Response(s.data)
    @action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        return self._set("published")
    @action(detail=True, methods=["post"])
    def unpublish(self, request, pk=None):
        return self._set("draft")
class CategoryList(ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    pagination_class = None
    filter_backends = []

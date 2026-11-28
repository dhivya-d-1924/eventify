from django.urls import path
from rest_framework.routers import DefaultRouter
from .chat import ChatView
from .views import CategoryList, EventViewSet
router = DefaultRouter()
router.register("events", EventViewSet, basename="event")
urlpatterns = [path("chat/", ChatView.as_view()), path("categories/", CategoryList.as_view())] + router.urls

from django.contrib import admin
from .models import Category, Event, Technology
admin.site.register([Category, Technology, Event])

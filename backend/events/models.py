import uuid
from django.conf import settings
from django.core.validators import FileExtensionValidator
from django.db import models
from django.utils.text import slugify
class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(unique=True, blank=True)
    description = models.TextField(blank=True)
    class Meta:
        verbose_name_plural = "categories"
        ordering = ["name"]
    def save(self, *a, **k):
        self.slug = self.slug or slugify(self.name)
        super().save(*a, **k)
    def __str__(self):
        return self.name
class Technology(models.Model):
    name = models.CharField(max_length=50, unique=True)
    def __str__(self):
        return self.name
class Event(models.Model):
    FORMATS = [("online", "Online"), ("in_person", "In-person")]
    STATUS = [("draft", "Draft"), ("published", "Published")]
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=230, unique=True, blank=True)
    summary = models.CharField(max_length=300)
    description = models.TextField()
    banner_url = models.URLField(max_length=500, blank=True)
    banner_image = models.ImageField(upload_to="banners/", blank=True, null=True,
        validators=[FileExtensionValidator(["jpg", "jpeg", "png", "webp"])])
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="events")
    technologies = models.ManyToManyField(Technology, blank=True, related_name="events")
    event_date = models.DateField(db_index=True)
    start_time = models.TimeField()
    end_time = models.TimeField()
    event_format = models.CharField(max_length=12, choices=FORMATS, default="in_person", db_index=True)
    venue = models.CharField(max_length=300, blank=True)
    online_link = models.URLField(blank=True)
    target_audience = models.CharField(max_length=200, blank=True)
    registration_url = models.URLField(blank=True)
    organizer = models.CharField(max_length=120, blank=True)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="events")
    status = models.CharField(max_length=10, choices=STATUS, default="draft", db_index=True)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        ordering = ["event_date", "start_time"]
        indexes = [models.Index(fields=["status", "event_date"])]
        constraints = [models.CheckConstraint(condition=models.Q(end_time__gt=models.F("start_time")),
            name="end_after_start")]
    def save(self, *a, **k):
        if not self.slug:
            self.slug = f"{slugify(self.title)[:200]}-{uuid.uuid4().hex[:6]}"
        super().save(*a, **k)
    def __str__(self):
        return self.title

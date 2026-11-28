from django.utils import timezone
from rest_framework import serializers
from .models import Category, Event, Technology
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description"]
class TechField(serializers.ListField):
    def get_attribute(self, obj):
        return [t.name for t in obj.technologies.all()]
class EventSerializer(serializers.ModelSerializer):
    technologies = TechField(child=serializers.CharField(max_length=50), required=False)
    category_name = serializers.CharField(source="category.name", read_only=True)
    banner = serializers.SerializerMethodField()
    class Meta:
        model = Event
        fields = ["id", "title", "slug", "summary", "description", "banner_url", "banner_image", "banner",
            "category", "category_name", "technologies", "event_date", "start_time", "end_time",
            "event_format", "venue", "online_link", "target_audience", "registration_url", "organizer",
            "status", "is_featured", "created_at", "updated_at"]
        read_only_fields = ["slug", "created_at", "updated_at"]
        extra_kwargs = {"banner_image": {"write_only": True}}
    def get_banner(self, o):
        if o.banner_image:
            req = self.context.get("request")
            return req.build_absolute_uri(o.banner_image.url) if req else o.banner_image.url
        return o.banner_url
    def validate_banner_image(self, f):
        if f and f.size > 2 * 1024 * 1024:
            raise serializers.ValidationError("Image must be 2 MB or smaller.")
        return f
    def validate(self, attrs):
        def g(k):
            return attrs[k] if k in attrs else (getattr(self.instance, k, None) if self.instance else None)
        start, end, date, errors = g("start_time"), g("end_time"), g("event_date"), {}
        if start and end and end <= start:
            errors["end_time"] = "End time must be after start time."
        if g("status") == "published":
            if date and date < timezone.localdate():
                errors["event_date"] = "Published events cannot be in the past."
            if g("event_format") == "online" and not g("online_link"):
                errors["online_link"] = "Online events need a meeting URL to publish."
            if g("event_format") == "in_person" and not g("venue"):
                errors["venue"] = "In-person events need a venue to publish."
            if not (g("organizer") or "").strip():
                errors["organizer"] = "Organizer name is required to publish."
            if not g("registration_url"):
                errors["registration_url"] = "A registration URL is required to publish."
        for k in ("registration_url", "online_link", "banner_url"):
            v = g(k)
            if v and not v.lower().startswith(("http://", "https://")):
                errors[k] = "Only http(s) URLs are allowed."
        if errors:
            raise serializers.ValidationError(errors)
        return attrs
    def _tech(self, event, names):
        if names is not None:
            event.technologies.set([Technology.objects.get_or_create(name=n.strip())[0]
                for n in names if n.strip()])
    def create(self, data):
        names = data.pop("technologies", None)
        event = super().create(data)
        self._tech(event, names)
        return event
    def update(self, inst, data):
        names = data.pop("technologies", None)
        event = super().update(inst, data)
        self._tech(event, names)
        return event

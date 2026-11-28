from datetime import datetime
from django.utils import timezone
from rest_framework import serializers
from .models import Category, Event, Technology
def _span(o):
    tz = timezone.get_current_timezone()
    return (timezone.make_aware(datetime.combine(o.event_date, o.start_time), tz),
            timezone.make_aware(datetime.combine(o.event_date, o.end_time), tz))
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
    time_status = serializers.SerializerMethodField()
    days_until = serializers.SerializerMethodField()
    registration_open = serializers.SerializerMethodField()
    class Meta:
        model = Event
        fields = ["id", "title", "slug", "summary", "description", "banner_url", "banner_image", "banner",
            "category", "category_name", "technologies", "event_date", "start_time", "end_time",
            "event_format", "venue", "online_link", "target_audience", "registration_url", "organizer",
            "status", "is_featured", "time_status", "days_until", "registration_open", "created_at", "updated_at"]
        read_only_fields = ["slug", "created_at", "updated_at"]
        extra_kwargs = {"banner_image": {"write_only": True}}
    def get_time_status(self, o):
        now, (st, en) = timezone.now(), _span(o)
        if now > en: return "ended"
        if now >= st: return "live"
        return "today" if o.event_date == timezone.localdate() else "upcoming"
    def get_days_until(self, o):
        return (o.event_date - timezone.localdate()).days
    def get_registration_open(self, o):
        return o.status == "published" and timezone.now() <= _span(o)[1]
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
        req = self.context.get("request")
        if "is_featured" in attrs and not (req and req.user.is_authenticated and req.user.role == "admin"):
            errors["is_featured"] = "Only admins can feature events."
        if g("status") == "published" and g("event_format") == "in_person" and (g("venue") or "").strip() and date and start and end:
            clash = Event.objects.filter(status="published", event_format="in_person", venue__iexact=g("venue").strip(),
                event_date=date, start_time__lt=end, end_time__gt=start)
            if self.instance: clash = clash.exclude(pk=self.instance.pk)
            if clash.exists():
                errors["venue"] = f"This venue is already booked for \"{clash.first().title}\" at that time."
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

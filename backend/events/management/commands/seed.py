import os, secrets
from datetime import time, timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from accounts.models import User
from events.models import Category, Event, Technology
SAMPLES = [
 ("Python Full Stack Developer Workshop", "Workshop", ["Python", "Django", "React"], "in_person", 12, True),
 ("AI and Machine Learning Conference", "Conference", ["AI", "Python"], "in_person", 20, True),
 ("React.js Developer Meetup", "Meetup", ["React", "JavaScript"], "online", 7, True),
 ("Cloud Computing and DevOps Summit", "Conference", ["AWS", "DevOps"], "online", 30, False),
 ("Generative AI Hackathon", "Hackathon", ["AI", "Python"], "in_person", 45, True),
 ("Cybersecurity Awareness Workshop", "Workshop", ["Security"], "online", 15, False)]
U = "https://images.unsplash.com/photo-%s?auto=format&fit=crop&w=1200&q=70"
IMAGES = [U % "1517694712202-14dd9538aa97", U % "1677442136019-21780ecad995", U % "1531482615713-2afd69097998",
          U % "1451187580459-43490279c0fa", U % "1504384308090-c894fdcc538d", U % "1550751827-4bd374c3f58b"]
class Command(BaseCommand):
    help = "Seed categories, organizer accounts and sample events"
    def handle(self, *a, **k):
        pw = os.environ.get("SEED_PASSWORD") or secrets.token_urlsafe(12)
        admin, _ = User.objects.get_or_create(username="admin", defaults={"email": "admin@eventify.local",
            "role": "admin", "is_staff": True, "is_superuser": True})
        org, _ = User.objects.get_or_create(username="organizer", defaults={"email": "organizer@eventify.local"})
        for u in (admin, org):
            u.set_password(pw); u.save()
        for name in ("Workshop", "Conference", "Meetup", "Hackathon"):
            Category.objects.get_or_create(name=name)
        for i, (t, cat, techs, fmt, days, feat) in enumerate(SAMPLES):
            if Event.objects.filter(title=t).exists():
                Event.objects.filter(title=t).update(banner_url=IMAGES[i]); continue
            e = Event.objects.create(title=t, summary=f"Talks, live demos and networking: {t}.",
                description=f"{t}\n\nJoin industry mentors for sessions, hands-on labs and Q&A.",
                banner_url=IMAGES[i], category=Category.objects.get(name=cat),
                event_date=timezone.localdate() + timedelta(days=days), start_time=time(10), end_time=time(16),
                event_format=fmt, venue="Chennai Trade Centre" if fmt == "in_person" else "",
                online_link="https://meet.example.com/eventify" if fmt == "online" else "",
                target_audience="Students and developers", registration_url="https://example.com/register",
                organizer="Eventify Team", owner=admin, status="published", is_featured=feat)
            e.technologies.set([Technology.objects.get_or_create(name=n)[0] for n in techs])
        self.stdout.write(self.style.SUCCESS(f"Seeded. Users: admin, organizer  Password: {pw}"))

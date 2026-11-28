from datetime import timedelta
from django.utils import timezone
from rest_framework.test import APITestCase
from accounts.models import User
from .models import Category, Event
class EventAPITests(APITestCase):
    def setUp(self):
        User.objects.create_user("a", "a@x.com", "pass-12345", role="admin")
        self.cat = Category.objects.create(name="Tech")
        self.future = (timezone.localdate() + timedelta(days=5)).isoformat()
    def payload(self, **kw):
        d = dict(title="Py Meetup", summary="s", description="d", category=self.cat.id, event_date=self.future,
            start_time="10:00", end_time="12:00", event_format="online", online_link="https://m.example.com",
            registration_url="https://r.example.com", organizer="Org", status="published", technologies=["Python"])
        d.update(kw); return d
    def login(self):
        r = self.client.post("/api/auth/login/", {"username": "a", "password": "pass-12345"})
        self.assertEqual(r.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION="Bearer " + r.data["access"])
    def test_login_and_unauthorized_create(self):
        self.assertEqual(self.client.post("/api/events/", self.payload(), format="json").status_code, 401)
        self.login()
        self.assertEqual(self.client.post("/api/events/", self.payload(), format="json").status_code, 201)
    def test_listing_detail_search_filters_draft_hidden(self):
        self.login()
        self.client.post("/api/events/", self.payload(), format="json")
        self.client.post("/api/events/", self.payload(title="Hidden", status="draft"), format="json")
        self.client.credentials()
        r = self.client.get("/api/events/")
        self.assertEqual(r.data["count"], 1)
        self.assertEqual(self.client.get("/api/events/?search=python").data["count"], 1)
        self.assertEqual(self.client.get("/api/events/?event_format=in_person").data["count"], 0)
        self.assertEqual(self.client.get(f"/api/events/?date={self.future}&technology=python").data["count"], 1)
        self.assertEqual(self.client.get(f"/api/events/slug/{r.data['results'][0]['slug']}/").status_code, 200)
        self.assertEqual(self.client.get(f"/api/events/{Event.objects.get(title='Hidden').id}/").status_code, 404)
    def test_validation(self):
        self.login()
        post = lambda **kw: self.client.post("/api/events/", self.payload(**kw), format="json").status_code
        self.assertEqual(post(end_time="09:00"), 400)
        self.assertEqual(post(registration_url="nope"), 400)
        self.assertEqual(post(event_date=(timezone.localdate() - timedelta(days=1)).isoformat()), 400)
        self.assertEqual(post(registration_url="", status="draft"), 201)
    def test_edit_publish_delete(self):
        self.login()
        eid = self.client.post("/api/events/", self.payload(status="draft"), format="json").data["id"]
        self.assertEqual(self.client.patch(f"/api/events/{eid}/", {"title": "New"}, format="json").data["title"], "New")
        self.assertEqual(self.client.post(f"/api/events/{eid}/publish/").data["status"], "published")
        self.assertEqual(self.client.delete(f"/api/events/{eid}/").status_code, 204)
class ChatTests(EventAPITests):
    def test_chat_answers_from_db_only(self):
        self.login()
        self.client.post("/api/events/", self.payload(), format="json")
        self.client.post("/api/events/", self.payload(title="Secret Draft", status="draft"), format="json")
        self.client.credentials()
        r = self.client.post("/api/chat/", {"message": "When is the Py Meetup?"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertIn("Py Meetup", r.data["reply"]); self.assertEqual(len(r.data["events"]), 1)
        r = self.client.post("/api/chat/", {"message": "Tell me about Secret Draft"}, format="json")
        self.assertNotIn("Secret Draft", r.data["reply"])
        self.assertEqual(self.client.post("/api/chat/", {"message": " "}, format="json").status_code, 400)
import io
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
class FormValidationTests(EventAPITests):
    def post(self, fmt="json", **kw):
        self.login()
        return self.client.post("/api/events/", self.payload(**kw), format=fmt)
    def png(self, size=(10, 10)):
        b = io.BytesIO(); Image.new("RGB", size).save(b, "PNG"); return b.getvalue()
    def test_required_fields_block_even_drafts(self):
        for f in ("title", "summary", "description", "category", "event_date", "start_time", "end_time"):
            r = self.post(status="draft", **{f: ""})
            self.assertEqual(r.status_code, 400, f); self.assertIn(f, r.data["errors"], f)
    def test_whitespace_only_rejected(self):
        self.assertEqual(self.post(title="   ").status_code, 400)
    def test_draft_without_optional_fields_allowed(self):
        r = self.post(status="draft", organizer="", registration_url="", online_link="", venue="", target_audience="")
        self.assertEqual(r.status_code, 201, r.data)
    def test_publish_requires_organizer_and_registration(self):
        self.assertIn("organizer", self.post(organizer="").data["errors"])
    def test_publish_format_specific(self):
        self.assertIn("venue", self.post(event_format="in_person", venue="").data["errors"])
        self.assertIn("online_link", self.post(event_format="online", online_link="").data["errors"])
    def test_bad_urls(self):
        for k in ("registration_url", "online_link", "banner_url"):
            for bad in ("nope", "javascript:alert(1)", "ftp://x.com/a"):
                self.assertEqual(self.post(**{k: bad}).status_code, 400, (k, bad))
    def test_bad_dates_times(self):
        for kw in ({"event_date": "2026-13-45"}, {"start_time": "25:00"}, {"end_time": "10:00"}, {"end_time": "09:00"}):
            self.assertEqual(self.post(**kw).status_code, 400, kw)
    def test_unknown_category_and_format(self):
        self.assertEqual(self.post(category=9999).status_code, 400)
        self.assertEqual(self.post(event_format="hybrid").status_code, 400)
        self.assertEqual(self.post(status="archived").status_code, 400)
    def test_length_limits(self):
        self.assertEqual(self.post(title="x" * 201).status_code, 400)
        self.assertEqual(self.post(summary="x" * 301).status_code, 400)
    def test_publish_toggle_validates_existing_event(self):
        self.login()
        eid = self.client.post("/api/events/", self.payload(status="draft", registration_url=""), format="json").data["id"]
        self.assertEqual(self.client.post(f"/api/events/{eid}/publish/").status_code, 400)
    def test_patch_cannot_break_end_after_start(self):
        self.login()
        eid = self.client.post("/api/events/", self.payload(), format="json").data["id"]
        self.assertEqual(self.client.patch(f"/api/events/{eid}/", {"end_time": "09:00"}, format="json").status_code, 400)
    def test_image_upload(self):
        ok = SimpleUploadedFile("a.png", self.png(), "image/png")
        self.assertEqual(self.post("multipart", banner_image=ok, technologies=["A"]).status_code, 201)
        bad_ext = SimpleUploadedFile("a.gif", self.png(), "image/gif")
        self.assertEqual(self.post("multipart", banner_image=bad_ext).status_code, 400)
        fake = SimpleUploadedFile("a.png", b"<script>alert(1)</script>", "image/png")
        self.assertEqual(self.post("multipart", banner_image=fake).status_code, 400)
        big = SimpleUploadedFile("a.png", self.png() + b"0" * (2 * 1024 * 1024), "image/png")
        self.assertEqual(self.post("multipart", banner_image=big).status_code, 400)

class BusinessRuleTests(EventAPITests):
    def test_venue_double_booking_blocked(self):
        self.login()
        mk = lambda **kw: self.client.post("/api/events/", self.payload(event_format="in_person", venue="Hall A", online_link="", **kw), format="json")
        self.assertEqual(mk().status_code, 201)
        self.assertEqual(mk(title="B", start_time="11:00", end_time="13:00").status_code, 400)
        self.assertEqual(mk(title="C", start_time="12:00", end_time="14:00").status_code, 201)
        self.assertEqual(mk(title="D", status="draft", start_time="10:00", end_time="12:00").status_code, 201)
    def test_featured_admin_only(self):
        User.objects.create_user("o", "o@x.com", "pass-12345", role="organizer")
        self.login(); eid = self.client.post("/api/events/", self.payload(), format="json").data["id"]
        self.assertEqual(self.client.patch(f"/api/events/{eid}/", {"is_featured": True}, format="json").status_code, 200)
        self.client.credentials(); r = self.client.post("/api/auth/login/", {"username": "o", "password": "pass-12345"})
        self.client.credentials(HTTP_AUTHORIZATION="Bearer " + r.data["access"])
        mine = self.client.post("/api/events/", self.payload(title="Mine"), format="json").data["id"]
        self.assertEqual(self.client.patch(f"/api/events/{mine}/", {"is_featured": True}, format="json").status_code, 400)
        self.assertEqual(self.client.patch(f"/api/events/{eid}/", {"title": "x"}, format="json").status_code, 404)
    def test_time_status_fields(self):
        self.login(); d = self.client.post("/api/events/", self.payload(), format="json").data
        self.assertEqual((d["time_status"], d["days_until"], d["registration_open"]), ("upcoming", 5, True))

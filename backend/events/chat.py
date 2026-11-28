"""Event Q&A chatbot. Answers ONLY from published, upcoming events in the database.
Uses the Anthropic API when ANTHROPIC_API_KEY is set; otherwise a rule-based answerer."""
import json, os, re, urllib.request
from django.utils import timezone
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Event
STOP = set("the a an and or of for to in on at is are what when where who how can do does about tell me i you event events any is there which with".split())
def _fmt(t):
    return t.strftime("%I:%M %p").lstrip("0")
def _facts(e):
    where = "Online" if e.event_format == "online" else (e.venue or "In-person")
    return {"title": e.title, "slug": e.slug, "category": e.category.name, "summary": e.summary,
        "date": e.event_date.strftime("%a, %d %b %Y"), "time": f"{_fmt(e.start_time)} to {_fmt(e.end_time)}",
        "format": e.event_format, "where": where, "online_link": e.online_link, "audience": e.target_audience,
        "technologies": [t.name for t in e.technologies.all()], "organizer": e.organizer,
        "registration_url": e.registration_url}
def _score(f, tokens):
    hay = " ".join([f["title"], f["summary"], f["category"], f["organizer"], f["where"], " ".join(f["technologies"])]).lower()
    return sum(3 if t in f["title"].lower() else 1 for t in tokens if t in hay)
def rule_answer(msg, facts):
    m = msg.lower()
    tokens = [w for w in re.findall(r"[a-z0-9.+#]+", m) if w not in STOP and len(w) > 1]
    ranked = sorted(((_score(f, tokens), f) for f in facts), key=lambda x: -x[0])
    hits = [f for s, f in ranked if s > 0][:3]
    ref = lambda fs: [{"title": f["title"], "slug": f["slug"]} for f in fs]
    if hits:
        f = hits[0]
        if re.search(r"\b(where|venue|location|address|link|join)\b", m):
            r = f"{f['title']} is online. Join here: {f['online_link']}" if f["format"] == "online" else f"{f['title']} takes place at {f['where']}."
        elif re.search(r"\b(when|date|time|start|end|schedule)\b", m):
            r = f"{f['title']} is on {f['date']}, {f['time']}."
        elif re.search(r"\b(register|sign ?up|ticket|book|enrol)", m):
            r = f"Register for {f['title']} here: {f['registration_url']}"
        elif re.search(r"\b(who|organi[sz]er|host)", m):
            r = f"{f['title']} is organized by {f['organizer']}."
        elif re.search(r"\b(audience|for whom|suitable)", m):
            r = f"{f['title']} is meant for: {f['audience'] or 'everyone interested'}."
        else:
            r = f"{f['title']} ({f['category']}): {f['summary']} It runs on {f['date']}, {f['time']}, {f['where'].lower() if f['format']=='online' else 'at ' + f['where']}."
        if len(hits) > 1:
            r += " Related: " + ", ".join(h["title"] for h in hits[1:]) + "."
        return r, ref(hits)
    pick = None
    if "online" in m or "virtual" in m: pick = [f for f in facts if f["format"] == "online"]
    elif "in-person" in m or "in person" in m or "offline" in m: pick = [f for f in facts if f["format"] == "in_person"]
    elif re.search(r"\b(upcoming|list|all|events|available|next|soon)\b", m): pick = facts
    if pick:
        pick = pick[:5]
        return "Here is what I found:\n" + "\n".join(f"• {f['title']} – {f['date']}" for f in pick), ref(pick)
    return "I couldn't find that in the published events. Try asking about an event name, technology, date, venue or how to register.", []
def llm_answer(msg, history, facts):
    body = {"model": os.environ.get("CHAT_MODEL", "claude-haiku-4-5"), "max_tokens": 400,
        "system": "You are Eventify's assistant. Answer ONLY using the events JSON below. If the answer is not there, say you don't know. Be brief; mention event titles exactly.\n" + json.dumps(facts),
        "messages": [*history[-6:], {"role": "user", "content": msg}]}
    req = urllib.request.Request("https://api.anthropic.com/v1/messages", json.dumps(body).encode(),
        {"content-type": "application/json", "x-api-key": os.environ["ANTHROPIC_API_KEY"], "anthropic-version": "2023-06-01"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return "".join(b.get("text", "") for b in json.load(r)["content"])
class ChatView(APIView):
    permission_classes = [AllowAny]
    throttle_scope = "chat"
    def post(self, request):
        msg = str(request.data.get("message", "")).strip()[:500]
        if not msg:
            return Response({"error": "Message is required.", "errors": {}}, status=400)
        qs = Event.objects.filter(status="published", event_date__gte=timezone.localdate()) \
            .select_related("category").prefetch_related("technologies")[:30]
        facts = [_facts(e) for e in qs]
        history = [h for h in request.data.get("history", []) if isinstance(h, dict) and h.get("role") in ("user", "assistant") and isinstance(h.get("content"), str)]
        reply, refs = rule_answer(msg, facts)
        if os.environ.get("ANTHROPIC_API_KEY"):
            try:
                reply = llm_answer(msg, history, facts)
                refs = [{"title": f["title"], "slug": f["slug"]} for f in facts if f["title"].lower() in reply.lower()][:3]
            except Exception:
                pass  # fall back to rule-based answer
        return Response({"reply": reply, "events": refs})

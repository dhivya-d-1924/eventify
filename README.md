# EVENTIFY – Event Promotion & Discovery Platform
React (Vite, Tailwind, Framer Motion) + Django REST Framework + PostgreSQL, JWT auth.

## Features
Public listing with backend search/filters (category, date, technology, online/in-person), sorting, pagination; event detail at `/events/:slug`; share (Web Share API + copy-link fallback); organizer dashboard (stats, create, edit, delete with confirm, publish/unpublish, draft); client + server validation; loading/empty/error/success states; 3D-tilt cards, animated gradient, parallax, reduced-motion support; responsive mobile-first layout.

## Setup
Prerequisites: Python 3.12+, Node 18+, PostgreSQL 14+.
```bash
createdb -U postgres eventify          # or in psql:  CREATE DATABASE eventify;
cp .env.example .env                   # set DB_USER / DB_PASSWORD / DJANGO_SECRET_KEY
cd backend && pip install -r requirements.txt
python manage.py migrate
python manage.py seed                  # categories, admin + organizer users, 6 events (set SEED_PASSWORD first, or note the printed one)
python manage.py runserver
cd ../frontend && npm install && npm run dev   # http://localhost:5173
```
Windows: if `psql`/`createdb` are not recognised, create the `eventify` database in **pgAdmin** (right-click Databases → Create → Database) instead.
No Postgres handy? Set `DB_ENGINE=sqlite` in `.env`. On Render/Heroku just set `DATABASE_URL`.
Extra admin: `python manage.py createsuperuser`, then set its role to `admin` in /admin.

## Environment variables
DJANGO_SECRET_KEY, DJANGO_DEBUG, ALLOWED_HOSTS, CORS_ALLOWED_ORIGINS, DB_ENGINE (postgres|sqlite), DATABASE_URL (optional), DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, SEED_PASSWORD, VITE_API_URL

## API
| Method | Path | Notes |
|---|---|---|
| POST | /api/auth/login/ · refresh/ · logout/ | JWT (logout blacklists refresh) |
| GET | /api/events/ | public; `search, category, technology, event_format, date, ordering, page` |
| GET | /api/events/{id}/ · /slug/{slug}/ | published only |
| GET | /api/events/featured/ · upcoming/ · /api/categories/ | public |
| POST/PUT/PATCH/DELETE | /api/events/[{id}/] | organizer/admin; organizers touch only their own events |
| POST | /api/events/{id}/publish/ · unpublish/ | validated |
| GET | /api/events/?manage=1 · /stats/ | dashboard (auth) incl. drafts |

## Tests
`cd backend && python manage.py test` (login, authz, create/edit/delete, draft visibility, filters, validation).

## Assumptions & limitations
Past events are hidden from the public listing. Uploaded banners are stored locally (`media/`), 2 MB max. Tokens are in localStorage. No frontend tests or screenshots included yet.
Production: HTTPS, S3/CDN media, httpOnly-cookie tokens, rate limiting, Gunicorn + Nginx, CI.

## Event chatbot
Floating assistant (bottom-right) backed by `POST /api/chat/` `{message, history}` → `{reply, events}`. It only sees published, upcoming events from the database, so drafts never leak. Without `ANTHROPIC_API_KEY` it uses a built-in keyword/intent answerer (dates, venue, registration, organizer, lists). Set `ANTHROPIC_API_KEY` (and optionally `CHAT_MODEL`) in `.env` to get natural-language answers from Claude grounded on the same data, with automatic fallback on errors. Rate limited to 30 requests/min per client.

## Quick run (two terminals)
```bash
# Terminal 1 – backend (http://localhost:8000)
cd backend && pip install -r requirements.txt && python manage.py migrate && python manage.py seed && python manage.py runserver
# Terminal 2 – frontend (http://localhost:5173)
cd frontend && npm install && npm run dev
```

## Business rules
- **Venue double-booking:** two published in-person events cannot overlap at the same venue and time (drafts are exempt).
- **Featured events:** only admins can feature an event (star button on the dashboard); organizers cannot.
- **Organizers** only see and edit their own events; admins see all.
- **Live status:** every event gets `time_status` (upcoming / today / live / ended), `days_until` and `registration_open`. Registration closes when the event ends. The UI shows badges (In 7 days, Today, Live now).
- **Publishing:** needs date not in the past, start < end, registration URL, organizer, and a venue (in-person) or meeting URL (online).

## Images
Sample events use Unsplash photo URLs (needs internet). If a banner fails to load, a themed illustration (💻 🤖 🚀 ☁️ 🔐 🎤) is shown instead. Organizers can use any image URL or upload (jpg/png/webp, max 2 MB). Run `python manage.py seed` again to refresh the sample images on existing events.

## Deploy
See render.yaml (backend + Postgres on Render) and frontend/vercel.json (Vercel).

# Elimak Poet website

Website for **Elinest Makori (Elimak Poet)**: voiceover artist, spoken word poet, MC and digital creator.

- `backend/`: Django + Django REST Framework API (services, works, contact form, admin)
- `frontend/`: React (Vite) single-page site

## Run it locally

Open two terminals.

**1. Backend**

```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed                # loads starter services and works
python manage.py seed --demo         # optional: also adds a placeholder poem to preview the Poems section
python manage.py createsuperuser     # for the admin panel
python manage.py runserver           # http://127.0.0.1:8000
```

**2. Frontend**

```bash
cd frontend
npm install
npm run dev                          # http://localhost:5173
```

In development Vite forwards `/api` and `/media` to Django, so no extra setup is needed.

## Managing content

Go to `http://127.0.0.1:8000/admin/` and sign in:

- **Services**: add, edit and reorder what Elimak offers
- **Works**: add videos and audio projects. Paste a normal YouTube video link (`youtube.com/watch?v=...`, `youtu.be/...` or a Shorts link) and the site shows a click-to-play player automatically. Channel links (`youtube.com/@name`) can't be embedded, so those show an "open" link instead.
  - Leave **Title** blank when you paste a YouTube link and the video's real title is fetched when you save (needs an internet connection).
  - Add many at once: `python manage.py add_videos LINK1 LINK2 ...`. Duplicates and tracking parameters (`&pp=...`, `&t=...`) are cleaned up. If titles show as "YouTube video xxxx" because you were offline, run `python manage.py add_videos --refresh` later.
  - **Sorting:** when a title is fetched, the video is sorted into a category by keywords in the title (Spoken Word, Teachings & Sermons, Conversations & Testimonies, Music & Launches, Motivational, or More Videos). The Work section then shows filter tabs for the categories in use. It is a best guess from the title, so change **Kind** in the admin when it's wrong. A category you set by hand is never overwritten. To change the keywords, edit `KIND_KEYWORDS` in `backend/portfolio/models.py`, then run `python manage.py add_videos --reclassify` to re-sort videos still in "More Videos".
  - The seed loads 11 ELIMAK SPACE videos with their titles fetched at that moment, so run `seed` while online. To reload the list on an existing database, run `python manage.py seed --reset-works` once.
  - The channel numbers (104 videos, 1.1K subscribers) are typed in `PROFILE` in `backend/portfolio/views.py`. Update them occasionally.
- **Poems**: add a title, a short excerpt and the poem text. Line breaks are kept exactly as typed. Untick "published" to hide a poem. Visitors read each poem in a pop-up.
- **Contact messages**: everything sent from the website form, with a "handled" tick box

The bio, phone number and social links live in `backend/portfolio/views.py` (`PROFILE`).

## Add the portrait

Save a photo as `frontend/public/images/elimak.jpg`. Until then a monogram placeholder is shown.

## Deploying

1. Backend: set `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=0`, `DJANGO_ALLOWED_HOSTS=api.yourdomain.com` and `CORS_ALLOWED_ORIGINS=https://yourdomain.com`. Run `gunicorn config.wsgi` behind a host such as Render or Railway (switch to PostgreSQL for production).
2. Frontend: set `VITE_API_URL=https://api.yourdomain.com`, run `npm run build`, and upload `frontend/dist` to Netlify, Vercel or any static host.

## Notes

- If the API is unreachable, the site falls back to built-in content so it never looks broken.
- The contact form is rate limited to 10 messages per hour per visitor.

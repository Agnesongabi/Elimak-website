import re

from django.db import models
from django.utils.text import slugify

_YT_RE = re.compile(r"(?:youtube\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/)|youtu\.be/)([A-Za-z0-9_-]{11})")


def youtube_id(url):
    """Return the 11-character YouTube video id in a URL, or ''. Channel links return ''."""
    m = _YT_RE.search(url or "")
    return m.group(1) if m else ""


PLACEHOLDER_PREFIX = "YouTube video "


def fetch_youtube_title(video_id, timeout=5):
    """Ask YouTube's public oEmbed endpoint for a video's title. Returns '' on any failure."""
    import json
    import urllib.parse
    import urllib.request

    watch = f"https://www.youtube.com/watch?v={video_id}"
    api = "https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote(watch, safe="")
    try:
        with urllib.request.urlopen(api, timeout=timeout) as resp:
            return (json.load(resp).get("title") or "").strip()
    except Exception:
        return ""


# Keyword rules, checked in order against a lower-cased title. This is a best guess
# from the title alone, so anything it gets wrong can be changed in the admin.
KIND_KEYWORDS = [
    ("spoken_word", ["spoken word", "spoken-word", "poem", "poetry", "no script", "lyrical"]),
    ("album", ["album", "launch", "single", "official audio", "music video", "song"]),
    ("interview", ["interview", "conversion story", "testimony", "my story", "conversation", "q&a", "podcast", "chat with", "meets"]),
    ("teaching", ["sermon", "parable", "matthew", "mark ", "luke", "john ", "genesis", "psalm", "proverbs", "romans", "bible", "gospel", "scripture", "chapter", "devotion", "teaching", "bible study"]),
    ("motivational", ["addiction", "motivat", "inspir", "purpose", "overcome", "mindset", "adulthood", "life lesson", "self-discipline"]),
]


def classify_kind(title):
    """Guess a category from a video title. Returns 'video' when nothing matches."""
    t = (title or "").lower()
    for kind, words in KIND_KEYWORDS:
        if any(w in t for w in words):
            return kind
    return "video"


def canonical_youtube_url(url):
    """https://www.youtube.com/watch?v=ID for any YouTube video link, else the url unchanged."""
    vid = youtube_id(url)
    return f"https://www.youtube.com/watch?v={vid}" if vid else url


class Service(models.Model):
    """A service Elimak offers (voiceovers, MC, spoken word, ...)."""

    CATEGORY_CHOICES = [
        ("voice", "Voiceover"),
        ("poetry", "Poetry & Spoken Word"),
        ("media", "Media & Content"),
        ("events", "Events"),
        ("tech", "Cyber & Tech"),
    ]

    title = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default="voice")
    icon = models.CharField(
        max_length=40, blank=True, help_text="Short icon keyword used by the frontend, e.g. mic"
    )
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title


class Work(models.Model):
    """A piece of work: poem, video, audio project, album, etc."""

    KIND_CHOICES = [
        ("spoken_word", "Spoken Word"),
        ("teaching", "Teachings & Sermons"),
        ("interview", "Conversations & Testimonies"),
        ("album", "Music & Launches"),
        ("motivational", "Motivational"),
        ("voiceover", "Voiceover"),
        ("video", "More Videos"),
    ]

    title = models.CharField(
        max_length=160,
        blank=True,
        help_text="Leave blank for a YouTube link and the video's own title is fetched when you save",
    )
    kind = models.CharField(max_length=20, choices=KIND_CHOICES, default="video")
    description = models.TextField(blank=True)
    url = models.URLField(blank=True, help_text="Link to YouTube / audio / social post")
    thumbnail = models.ImageField(upload_to="works/", blank=True, null=True)
    featured = models.BooleanField(default=False)
    published_on = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["-featured", "-published_on", "-id"]

    def save(self, *args, **kwargs):
        vid = youtube_id(self.url)
        if vid:
            self.url = canonical_youtube_url(self.url)  # drops tracking and time parameters
        if not self.title or self.title.startswith(PLACEHOLDER_PREFIX):
            # Blank (or an earlier offline placeholder): try to fetch the real title.
            fetched = fetch_youtube_title(vid) if vid else ""
            self.title = fetched or (f"{PLACEHOLDER_PREFIX}{vid}" if vid else "Untitled")
            if fetched and self.kind == "video":
                # Only unsorted videos are auto-sorted, so a category you set by hand is kept.
                self.kind = classify_kind(fetched)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Poem(models.Model):
    """A poem or spoken word piece published on the site."""

    title = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    excerpt = models.CharField(max_length=240, blank=True, help_text="Short teaser shown on the card")
    body = models.TextField(help_text="Line breaks are kept exactly as typed")
    published = models.BooleanField(default=True)
    published_on = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["-published_on", "-id"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title) or "poem"
            slug, n = base, 2
            while Poem.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug, n = f"{base}-{n}", n + 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class ContactMessage(models.Model):
    """Message sent from the website contact form."""

    name = models.CharField(max_length=120)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30, blank=True)
    service = models.CharField(max_length=120, blank=True)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    handled = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} - {self.created_at:%Y-%m-%d}"

from datetime import date

from django.core.management.base import BaseCommand

from portfolio.models import Poem, Service, Work

SERVICES = [
    ("Voiceovers", "voice", "mic", "Commercials, narrations, explainer videos, audiobooks and announcements delivered in a warm, clear voice."),
    ("Commercials", "voice", "megaphone", "Punchy, memorable ad reads that make your brand stick."),
    ("Narrations & Audiobooks", "voice", "book", "Story-driven narration for documentaries, audiobooks and e-learning."),
    ("Explainer Videos", "media", "play", "Voice and script support that makes complex ideas simple."),
    ("Spoken Word", "poetry", "feather", "Live and recorded spoken word poetry, from motivational to faith-based."),
    ("Lyrical Videos", "media", "film", "Lyric and poetry videos that turn words into visuals."),
    ("Content Creation", "media", "spark", "Digital content for social media, campaigns and personal brands."),
    ("MC Services", "events", "stage", "Energetic, professional emceeing for events, launches and ceremonies."),
    ("Cyber Services", "tech", "laptop", "Everyday digital services through Elimak Hub Solutions."),
]

# Featured video, with a hand-written title and description.
FEATURED = ("Kibali Album Launch", "The Kibali album launch with Samsoni Sermonette. 30 minutes.", "HbiDUZ8Kjxg")

# The rest are ELIMAK SPACE links supplied for the site. Their titles are fetched
# from YouTube when seeded (this needs an internet connection; if it is offline,
# run `python manage.py add_videos --refresh` later). Listed in display order.
VIDEO_IDS = [
    "vmWb9l8561Y", "wT2wdtEW1z8", "J9QlSXYBQXI", "QqBTxjRp-jg", "5BTOvzsm810",
    "UIdND2vK0yg", "2dAXpvKTTPU", "-328flGopoI", "ZP4goS7cW70", "UC6x4Z25BC8",
]


class Command(BaseCommand):
    help = "Load starter services and works (add --demo for a placeholder poem)"

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset-works",
            action="store_true",
            help="Delete all works and reload the starter list (use once to refresh old seed data)",
        )
        parser.add_argument(
            "--demo",
            action="store_true",
            help="Also create a clearly labelled placeholder poem to preview the Poems section",
        )

    def handle(self, *args, **options):
        if options["demo"] and not Poem.objects.exists():
            Poem.objects.create(
                title="Sample poem (replace me)",
                excerpt="Placeholder text. Delete this in the admin and add real poems.",
                body="This is placeholder text.\nEach line break you type in the admin\nis kept exactly as written.\n\nDelete this poem and add Elimak's own.",
                published_on=date.today(),
            )
        if not Service.objects.exists():
            for i, (title, cat, icon, desc) in enumerate(SERVICES):
                Service.objects.create(title=title, category=cat, icon=icon, description=desc, order=i)
        if options["reset_works"]:
            Work.objects.all().delete()
        if not Work.objects.exists():
            # Newest id is listed first, so insert in reverse to keep the order above.
            for vid in reversed(VIDEO_IDS):
                Work.objects.create(url=f"https://www.youtube.com/watch?v={vid}", kind="video")
            title, desc, vid = FEATURED
            Work.objects.create(
                title=title, description=desc, kind="album", featured=True,
                url=f"https://www.youtube.com/watch?v={vid}",
            )
        self.stdout.write(self.style.SUCCESS("Seeded services and works."))

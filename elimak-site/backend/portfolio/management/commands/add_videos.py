from django.core.management.base import BaseCommand

from portfolio.models import PLACEHOLDER_PREFIX, Work, classify_kind, youtube_id


class Command(BaseCommand):
    help = (
        "Add YouTube videos to the Work section from links. Titles are fetched from YouTube. "
        "Example: python manage.py add_videos URL1 URL2 ...   "
        "Use --refresh to retry titles that could not be fetched earlier."
    )

    def add_arguments(self, parser):
        parser.add_argument("urls", nargs="*", help="YouTube video links (extra tracking parameters are fine)")
        parser.add_argument(
            "--reclassify",
            action="store_true",
            help="Re-sort every video still marked 'More Videos' using its title",
        )
        parser.add_argument(
            "--refresh",
            action="store_true",
            help="Retry fetching titles for videos currently named 'YouTube video <id>'",
        )

    def handle(self, *args, **options):
        seen, added = set(), 0
        existing = {youtube_id(w.url) for w in Work.objects.exclude(url="")}

        # Insert in reverse so the first link given is listed first on the site.
        ids = []
        for url in options["urls"]:
            vid = youtube_id(url)
            if not vid:
                self.stderr.write(f"Skipped (not a YouTube video link): {url}")
            elif vid not in seen:
                seen.add(vid)
                ids.append(vid)
        for vid in reversed(ids):
            if vid in existing:
                self.stdout.write(f"Already added: {vid}")
                continue
            work = Work.objects.create(url=f"https://www.youtube.com/watch?v={vid}", kind="video")
            added += 1
            self.stdout.write(f"Added: {work.title}")

        if options["refresh"]:
            for work in Work.objects.filter(title__startswith=PLACEHOLDER_PREFIX):
                work.save()  # save() retries the title fetch
                state = "still offline" if work.title.startswith(PLACEHOLDER_PREFIX) else "renamed"
                self.stdout.write(f"{state}: {work.title}")

        if options["reclassify"]:
            for work in Work.objects.filter(kind="video").exclude(title__startswith=PLACEHOLDER_PREFIX):
                kind = classify_kind(work.title)
                if kind != "video":
                    Work.objects.filter(pk=work.pk).update(kind=kind)
                    self.stdout.write(f"{kind}: {work.title}")

        self.stdout.write(self.style.SUCCESS(f"Done. {added} video(s) added."))

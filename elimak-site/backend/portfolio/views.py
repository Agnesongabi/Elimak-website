from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .models import Poem, Service, Work
from .serializers import (
    ContactMessageSerializer,
    PoemDetailSerializer,
    PoemListSerializer,
    ServiceSerializer,
    WorkSerializer,
)

PROFILE = {
    "name": "Elinest Makori",
    "stage_name": "Elimak Poet",
    "brand": "Elimak Hub Solutions",
    "handle": "VOICE_OF_ELI",
    "tagline": "A voice to bring your brand to life.",
    "phone": "+254790953764",
    "whatsapp": "254790953764",
    "bio": (
        "Elinest Makori is a Kenyan digital creator, poet, spoken word artist and "
        "voiceover artist. Elinest creates spoken word poetry, religious and motivational "
        "content, and audio projects, and lends a warm, clear voice to brands, "
        "stories and events."
    ),
    # YouTube channel numbers as of Oct 2026. Update these by hand now and then.
    "channel": {
        "name": "ELIMAK SPACE",
        "tagline": "Poet. Author. Speaker.",
        "url": "https://www.youtube.com/@Elimakspace",
        "videos": 104,
        "subscribers": "1.1K",
        "since": 2019,
    },
    "socials": {
        "youtube": "https://www.youtube.com/@Elimakspace",
        "facebook": "https://www.facebook.com/elinest.makori.9/",
        "instagram": "https://www.instagram.com/elinestmakori/",
        "linkedin": "https://ke.linkedin.com/in/elinest-makori-0205381a7",
    },
}


class ProfileView(APIView):
    def get(self, request):
        return Response(PROFILE)


class ServiceListView(generics.ListAPIView):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    pagination_class = None


class WorkListView(generics.ListAPIView):
    queryset = Work.objects.all()
    serializer_class = WorkSerializer
    pagination_class = None


class PoemListView(generics.ListAPIView):
    queryset = Poem.objects.filter(published=True)
    serializer_class = PoemListSerializer
    pagination_class = None


class PoemDetailView(generics.RetrieveAPIView):
    queryset = Poem.objects.filter(published=True)
    serializer_class = PoemDetailSerializer
    lookup_field = "slug"


class ContactThrottle(AnonRateThrottle):
    rate = "10/hour"


class ContactCreateView(generics.CreateAPIView):
    serializer_class = ContactMessageSerializer
    throttle_classes = [ContactThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"detail": "Thank you! Your message has been received."},
            status=status.HTTP_201_CREATED,
        )

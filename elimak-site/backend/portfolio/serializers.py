from rest_framework import serializers

from .models import ContactMessage, Poem, Service, Work, youtube_id


class PoemListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Poem
        fields = ["id", "title", "slug", "excerpt", "published_on"]


class PoemDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Poem
        fields = ["id", "title", "slug", "excerpt", "body", "published_on"]


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ["id", "title", "description", "category", "icon"]


class WorkSerializer(serializers.ModelSerializer):
    kind_label = serializers.CharField(source="get_kind_display", read_only=True)
    youtube_id = serializers.SerializerMethodField()

    def get_youtube_id(self, obj):
        return youtube_id(obj.url)

    class Meta:
        model = Work
        fields = [
            "id",
            "title",
            "kind",
            "kind_label",
            "description",
            "url",
            "youtube_id",
            "thumbnail",
            "featured",
            "published_on",
        ]


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["name", "email", "phone", "service", "message"]

    def validate(self, attrs):
        if not attrs.get("email") and not attrs.get("phone"):
            raise serializers.ValidationError("Please provide an email or a phone number.")
        return attrs

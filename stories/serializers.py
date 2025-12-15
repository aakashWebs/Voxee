from rest_framework import serializers
from .models import Story, StoryView

class StorySerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    view_count = serializers.ReadOnlyField()
    is_expired = serializers.ReadOnlyField()
    
    class Meta:
        model = Story
        fields = ['id', 'username', 'content', 'image', 'created_at', 'expires_at', 'view_count', 'is_expired']
        read_only_fields = ['id', 'created_at', 'expires_at']

class StoryViewSerializer(serializers.ModelSerializer):
    viewer_username = serializers.CharField(source='viewer.username', read_only=True)
    
    class Meta:
        model = StoryView
        fields = ['id', 'viewer_username', 'viewed_at']
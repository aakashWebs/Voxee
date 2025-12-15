from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from .models import Story, StoryView
from .serializers import StorySerializer

class StoryListCreateView(generics.ListCreateAPIView):
    serializer_class = StorySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Story.objects.filter(expires_at__gt=timezone.now())
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def view_story(request, story_id):
    try:
        story = Story.objects.get(id=story_id, expires_at__gt=timezone.now())
        view, created = StoryView.objects.get_or_create(
            story=story,
            viewer=request.user
        )
        return Response({'viewed': True, 'view_count': story.view_count})
    except Story.DoesNotExist:
        return Response({'error': 'Story not found'}, status=404)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def story_viewers(request, story_id):
    try:
        story = Story.objects.get(id=story_id, user=request.user)
        viewers = StoryView.objects.filter(story=story).select_related('viewer')
        data = [{'username': view.viewer.username, 'viewed_at': view.viewed_at} for view in viewers]
        return Response({'viewers': data, 'count': len(data)})
    except Story.DoesNotExist:
        return Response({'error': 'Story not found'}, status=404)
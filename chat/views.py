from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db import models
from .models import ChatRoom, Message
from .serializers import ChatRoomSerializer, MessageSerializer
from accounts.models import User

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def chat_rooms(request):
    rooms = ChatRoom.objects.filter(
        models.Q(user1=request.user) | models.Q(user2=request.user)
    ).order_by('-created_at')
    return Response(ChatRoomSerializer(rooms, many=True).data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def chat_messages(request, room_id):
    room = get_object_or_404(ChatRoom, id=room_id)
    if request.user not in [room.user1, room.user2]:
        return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
    
    messages = room.messages.all()
    return Response(MessageSerializer(messages, many=True).data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_chat(request):
    user_id = request.data.get('user_id')
    if not user_id:
        return Response({'error': 'user_id required'}, status=status.HTTP_400_BAD_REQUEST)
    
    other_user = get_object_or_404(User, id=user_id)
    if other_user == request.user:
        return Response({'error': 'Cannot chat with yourself'}, status=status.HTTP_400_BAD_REQUEST)
    
    room = ChatRoom.get_or_create_room(request.user, other_user)
    return Response(ChatRoomSerializer(room).data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_file_message(request, room_id):
    room = get_object_or_404(ChatRoom, id=room_id)
    if request.user not in [room.user1, room.user2]:
        return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
    
    file = request.FILES.get('file')
    text = request.data.get('text', '')
    
    if not file and not text:
        return Response({'error': 'File or text required'}, status=status.HTTP_400_BAD_REQUEST)
    
    message = Message.objects.create(
        chat_room=room,
        sender=request.user,
        message_text=text,
        file_attachment=file
    )
    
    return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_messages_read(request, room_id):
    room = get_object_or_404(ChatRoom, id=room_id)
    if request.user not in [room.user1, room.user2]:
        return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
    
    # Mark all unread messages as read for current user
    Message.objects.filter(
        chat_room=room,
        is_read=False
    ).exclude(sender=request.user).update(is_read=True)
    
    return Response({'success': True})
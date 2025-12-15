from django.urls import path
from . import views

urlpatterns = [
    path('rooms/', views.chat_rooms, name='chat_rooms'),
    path('rooms/<int:room_id>/messages/', views.chat_messages, name='chat_messages'),
    path('create/', views.create_chat, name='create_chat'),
    path('rooms/<int:room_id>/send-file/', views.send_file_message, name='send_file_message'),
    path('rooms/<int:room_id>/mark-read/', views.mark_messages_read, name='mark_messages_read'),
]
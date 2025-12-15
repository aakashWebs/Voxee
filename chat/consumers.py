import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from .models import ChatRoom, Message
from accounts.models import User

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f'chat_{self.room_id}'
        self.user = self.scope['user']
        
        # Check if user is authenticated
        if isinstance(self.user, AnonymousUser):
            await self.close()
            return
        
        # Check if user has access to this room
        has_access = await self.check_room_access()
        if not has_access:
            await self.close()
            return
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
    
    async def disconnect(self, close_code):
        # Leave room group
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )
    
    async def receive(self, text_data):
        try:
            print(f"Received message: {text_data}")
            data = json.loads(text_data)
            message_text = data.get('message', '').strip()
            
            if not message_text:
                print("Empty message, ignoring")
                return
            
            print(f"Saving message: '{message_text}' from user: {self.user.username}")
            # Save message to database
            message = await self.save_message(message_text)
            
            if message:
                print(f"Message saved with ID: {message.id}")
                # Send message to room group
                await self.channel_layer.group_send(
                    self.room_group_name,
                    {
                        'type': 'chat_message',
                        'message': {
                            'id': message.id,
                            'message_text': message.message_text,
                            'sender': {
                                'id': message.sender.id,
                                'username': message.sender.username
                            },
                            'timestamp': message.timestamp.isoformat()
                        }
                    }
                )
            else:
                print("Failed to save message")
        except json.JSONDecodeError as e:
            print(f"JSON decode error: {e}")
        except Exception as e:
            print(f"Error in receive: {e}")
    
    async def chat_message(self, event):
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'message': event['message']
        }))
    
    @database_sync_to_async
    def check_room_access(self):
        try:
            room = ChatRoom.objects.get(id=self.room_id)
            return self.user in [room.user1, room.user2]
        except ChatRoom.DoesNotExist:
            return False
    
    @database_sync_to_async
    def save_message(self, message_text):
        try:
            room = ChatRoom.objects.get(id=self.room_id)
            print(f"Found room: {room.id}, users: {room.user1.username}, {room.user2.username}")
            
            if self.user in [room.user1, room.user2]:
                message = Message.objects.create(
                    chat_room=room,
                    sender=self.user,
                    message_text=message_text
                )
                print(f"Created message: {message.id} - {message.message_text}")
                return message
            else:
                print(f"User {self.user.username} not authorized for room {room.id}")
        except ChatRoom.DoesNotExist:
            print(f"Room {self.room_id} does not exist")
        except Exception as e:
            print(f"Error saving message: {e}")
        return None
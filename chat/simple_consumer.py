import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import ChatRoom, Message
from accounts.models import User

class SimpleConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f'chat_{self.room_id}'
        
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()
        print(f"WebSocket connected to room {self.room_id}")
    
    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        print(f"WebSocket disconnected from room {self.room_id}")
    
    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            message_type = data.get('type', 'message')
            
            if message_type == 'typing':
                await self.channel_layer.group_send(
                    self.room_group_name,
                    {
                        'type': 'typing_indicator',
                        'user_id': data.get('user_id'),
                        'is_typing': data.get('is_typing', False)
                    }
                )
                return
            
            message_text = data.get('message', '').strip()
            user_id = data.get('user_id', 1)
            
            if message_text:
                message = await self.save_message(message_text, user_id)
                if message:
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
        except Exception as e:
            print(f"Error in receive: {e}")
    
    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'message',
            'message': event['message']
        }))
    
    async def typing_indicator(self, event):
        await self.send(text_data=json.dumps({
            'type': 'typing',
            'user_id': event['user_id'],
            'is_typing': event['is_typing']
        }))
    
    @database_sync_to_async
    def save_message(self, message_text, user_id):
        try:
            user = User.objects.get(id=user_id)
            room = ChatRoom.objects.get(id=self.room_id)
            
            message = Message.objects.create(
                chat_room=room,
                sender=user,
                message_text=message_text
            )
            print(f"Saved message: {message.id} - {message.message_text}")
            return message
        except Exception as e:
            print(f"Error saving message: {e}")
            return None
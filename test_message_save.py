import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from accounts.models import User
from chat.models import ChatRoom, Message

# Test message saving
def test_message_save():
    try:
        # Get users
        user1 = User.objects.get(username='john_doe')
        user2 = User.objects.get(username='jane_smith')
        
        print(f"Found users: {user1.username}, {user2.username}")
        
        # Create or get chat room
        room = ChatRoom.get_or_create_room(user1, user2)
        print(f"Room ID: {room.id}")
        
        # Create test message
        message = Message.objects.create(
            chat_room=room,
            sender=user1,
            message_text="Test message from script"
        )
        
        print(f"Created message: {message.id} - {message.message_text}")
        print(f"Total messages in room: {room.messages.count()}")
        
        return True
        
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == "__main__":
    success = test_message_save()
    print(f"Test {'PASSED' if success else 'FAILED'}")
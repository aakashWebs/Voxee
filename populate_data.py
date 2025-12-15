import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from accounts.models import User
from chat.models import ChatRoom, Message
from django.utils import timezone
import random

# Sample user data
users_data = [
    {'username': 'john_doe', 'email': 'john@example.com', 'first_name': 'John', 'last_name': 'Doe'},
    {'username': 'jane_smith', 'email': 'jane@example.com', 'first_name': 'Jane', 'last_name': 'Smith'},
    {'username': 'mike_wilson', 'email': 'mike@example.com', 'first_name': 'Mike', 'last_name': 'Wilson'},
    {'username': 'sarah_jones', 'email': 'sarah@example.com', 'first_name': 'Sarah', 'last_name': 'Jones'},
    {'username': 'david_brown', 'email': 'david@example.com', 'first_name': 'David', 'last_name': 'Brown'},
    {'username': 'lisa_davis', 'email': 'lisa@example.com', 'first_name': 'Lisa', 'last_name': 'Davis'},
    {'username': 'tom_miller', 'email': 'tom@example.com', 'first_name': 'Tom', 'last_name': 'Miller'},
    {'username': 'emma_garcia', 'email': 'emma@example.com', 'first_name': 'Emma', 'last_name': 'Garcia'},
    {'username': 'alex_martinez', 'email': 'alex@example.com', 'first_name': 'Alex', 'last_name': 'Martinez'},
    {'username': 'olivia_lopez', 'email': 'olivia@example.com', 'first_name': 'Olivia', 'last_name': 'Lopez'},
    {'username': 'ryan_taylor', 'email': 'ryan@example.com', 'first_name': 'Ryan', 'last_name': 'Taylor'},
    {'username': 'sophia_white', 'email': 'sophia@example.com', 'first_name': 'Sophia', 'last_name': 'White'},
    {'username': 'james_harris', 'email': 'james@example.com', 'first_name': 'James', 'last_name': 'Harris'},
    {'username': 'ava_clark', 'email': 'ava@example.com', 'first_name': 'Ava', 'last_name': 'Clark'},
    {'username': 'noah_lewis', 'email': 'noah@example.com', 'first_name': 'Noah', 'last_name': 'Lewis'},
    {'username': 'mia_walker', 'email': 'mia@example.com', 'first_name': 'Mia', 'last_name': 'Walker'},
    {'username': 'lucas_hall', 'email': 'lucas@example.com', 'first_name': 'Lucas', 'last_name': 'Hall'},
    {'username': 'zoe_allen', 'email': 'zoe@example.com', 'first_name': 'Zoe', 'last_name': 'Allen'},
    {'username': 'ethan_young', 'email': 'ethan@example.com', 'first_name': 'Ethan', 'last_name': 'Young'},
    {'username': 'chloe_king', 'email': 'chloe@example.com', 'first_name': 'Chloe', 'last_name': 'King'},
    {'username': 'mason_wright', 'email': 'mason@example.com', 'first_name': 'Mason', 'last_name': 'Wright'},
    {'username': 'grace_green', 'email': 'grace@example.com', 'first_name': 'Grace', 'last_name': 'Green'},
    {'username': 'logan_adams', 'email': 'logan@example.com', 'first_name': 'Logan', 'last_name': 'Adams'},
    {'username': 'lily_baker', 'email': 'lily@example.com', 'first_name': 'Lily', 'last_name': 'Baker'},
    {'username': 'jacob_nelson', 'email': 'jacob@example.com', 'first_name': 'Jacob', 'last_name': 'Nelson'},
    {'username': 'aria_carter', 'email': 'aria@example.com', 'first_name': 'Aria', 'last_name': 'Carter'},
    {'username': 'owen_mitchell', 'email': 'owen@example.com', 'first_name': 'Owen', 'last_name': 'Mitchell'},
    {'username': 'ella_perez', 'email': 'ella@example.com', 'first_name': 'Ella', 'last_name': 'Perez'},
    {'username': 'liam_roberts', 'email': 'liam@example.com', 'first_name': 'Liam', 'last_name': 'Roberts'},
    {'username': 'maya_turner', 'email': 'maya@example.com', 'first_name': 'Maya', 'last_name': 'Turner'},
]

# Sample messages
sample_messages = [
    "Hey! How are you doing?",
    "Good morning! Hope you have a great day!",
    "Did you see the latest news?",
    "Let's catch up soon!",
    "Thanks for your help yesterday",
    "What are your plans for the weekend?",
    "The weather is amazing today!",
    "Just finished my work, finally!",
    "Want to grab coffee sometime?",
    "Happy birthday! 🎉",
    "How was your meeting?",
    "I'm running a bit late",
    "See you tomorrow!",
    "That's awesome news!",
    "Can you send me that file?",
    "The project is going well",
    "Let me know when you're free",
    "Thanks for the update",
    "Have a safe trip!",
    "Looking forward to it",
]

def create_users():
    print("Creating users...")
    created_users = []
    
    for user_data in users_data:
        user, created = User.objects.get_or_create(
            username=user_data['username'],
            defaults={
                'email': user_data['email'],
                'first_name': user_data['first_name'],
                'last_name': user_data['last_name'],
                'is_online': random.choice([True, False]),
                'role': random.choice(['user', 'user', 'user', 'moderator'])  # Most users are regular users
            }
        )
        if created:
            user.set_password('password123')
            user.save()
            created_users.append(user)
            print(f"Created user: {user.username}")
        else:
            created_users.append(user)
    
    return created_users

def create_chat_rooms_and_messages(users):
    print("Creating chat rooms and messages...")
    
    # Create 15 random chat rooms
    for i in range(15):
        user1, user2 = random.sample(users, 2)
        
        # Get or create chat room
        room = ChatRoom.get_or_create_room(user1, user2)
        
        # Add 3-8 random messages to each room
        num_messages = random.randint(3, 8)
        for j in range(num_messages):
            sender = random.choice([user1, user2])
            message_text = random.choice(sample_messages)
            
            Message.objects.create(
                chat_room=room,
                sender=sender,
                message_text=message_text,
                is_read=random.choice([True, False])
            )
        
        print(f"Created chat room between {user1.username} and {user2.username} with {num_messages} messages")

def main():
    print("Starting data population...")
    
    # Create users
    users = create_users()
    print(f"Total users in database: {User.objects.count()}")
    
    # Create chat rooms and messages
    create_chat_rooms_and_messages(users)
    print(f"Total chat rooms: {ChatRoom.objects.count()}")
    print(f"Total messages: {Message.objects.count()}")
    
    print("Data population completed!")
    print("\nSample login credentials:")
    print("Username: john_doe, Password: password123")
    print("Username: jane_smith, Password: password123")
    print("Admin: username: admin, Password: admin123")

if __name__ == '__main__':
    main()
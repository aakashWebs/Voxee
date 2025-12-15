# WhatsApp Clone - Chat Application

A real-time chat application built with Django REST Framework and React.

## Features

- User authentication (JWT)
- Real-time messaging (WebSockets)
- One-to-one chat
- Online/offline status
- Django Admin panel for user management
- Role-based access control

## Setup Instructions

### Backend Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

3. Create superuser:
```bash
python manage.py createsuperuser
```

4. Start Redis server (required for WebSockets):
```bash
redis-server
```

5. Start Django development server:
```bash
python manage.py runserver
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start React development server:
```bash
npm start
```

## API Endpoints

### Authentication
- POST `/api/auth/register/` - User registration
- POST `/api/auth/login/` - User login
- GET `/api/auth/profile/` - Get user profile
- GET `/api/auth/users/` - List all users

### Chat
- GET `/api/chat/rooms/` - Get user's chat rooms
- GET `/api/chat/rooms/<id>/messages/` - Get messages for a chat room
- POST `/api/chat/create/` - Create new chat room

### WebSocket
- `ws://localhost:8000/ws/chat/<room_id>/` - Real-time messaging

## Admin Panel

Access Django Admin at `http://localhost:8000/admin/` to:
- Manage users and roles
- View chat rooms and messages
- Block/activate users

## Technology Stack

**Backend:**
- Django 5.1.3
- Django REST Framework
- Django Channels (WebSockets)
- Redis
- SQLite (default)

**Frontend:**
- React 18
- Axios
- WebSocket API

## Project Structure

```
DjangoProject/
├── backend/
│   ├── settings.py
│   ├── urls.py
│   └── asgi.py
├── accounts/
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   └── admin.py
├── chat/
│   ├── models.py
│   ├── views.py
│   ├── consumers.py
│   ├── routing.py
│   └── admin.py
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   └── services/
    └── public/
```
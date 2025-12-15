# Troubleshooting Guide

## WebSocket Message Issues

### Problem: Messages not sending/receiving between users

**Solution Steps:**

1. **Check Django Server is Running**
   ```bash
   python manage.py runserver
   ```
   Should show: `Starting development server at http://127.0.0.1:8000/`

2. **Check Redis Server (Required for WebSockets)**
   ```bash
   redis-server
   ```
   If Redis is not installed:
   - Windows: Download from https://github.com/microsoftarchive/redis/releases
   - Or use Docker: `docker run -d -p 6379:6379 redis`

3. **Verify JWT Token in Browser**
   - Open browser DevTools (F12)
   - Go to Application/Storage → Local Storage
   - Check if `access_token` exists

4. **Check WebSocket Connection**
   - In browser DevTools → Network tab
   - Look for WebSocket connections (WS)
   - Should show connection to `ws://localhost:8000/ws/chat/[room_id]/?token=[jwt_token]`

5. **Test WebSocket Manually**
   ```bash
   python test_websocket.py
   ```

### Common Issues:

1. **"WebSocket disconnected immediately"**
   - Check if user is authenticated
   - Verify JWT token is valid
   - Ensure user has access to the chat room

2. **"Messages not appearing in real-time"**
   - Check Redis server is running
   - Verify WebSocket connection in DevTools
   - Check browser console for errors

3. **"Cannot connect to WebSocket"**
   - Ensure Django server is running on port 8000
   - Check CORS settings in Django
   - Verify token is being passed correctly

### Debug Steps:

1. **Check Django Logs**
   - Look for WebSocket connection logs
   - Check for authentication errors

2. **Browser Console**
   - Open DevTools → Console
   - Look for WebSocket errors
   - Check network requests

3. **Test API Endpoints**
   ```bash
   # Test login
   curl -X POST http://localhost:8000/api/auth/login/ \
        -H "Content-Type: application/json" \
        -d '{"username": "john_doe", "password": "password123"}'
   
   # Test chat creation (replace TOKEN)
   curl -X POST http://localhost:8000/api/chat/create/ \
        -H "Authorization: Bearer TOKEN" \
        -H "Content-Type: application/json" \
        -d '{"user_id": 2}'
   ```

## Quick Fix Commands:

```bash
# Restart everything
python manage.py runserver &
cd frontend && npm start &

# Reset database (if needed)
python manage.py flush
python populate_data.py

# Check WebSocket test
python test_websocket.py
```

## Login Credentials:
- Username: `john_doe`, Password: `password123`
- Username: `jane_smith`, Password: `password123`
- Admin: `admin`, Password: `admin123`
from channels.middleware import BaseMiddleware
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.tokens import UntypedToken
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from django.conf import settings
from accounts.models import User
from urllib.parse import parse_qs
import jwt

@database_sync_to_async
def get_user(user_id):
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        return AnonymousUser()

class JWTAuthMiddleware(BaseMiddleware):
    def __init__(self, inner):
        super().__init__(inner)

    async def __call__(self, scope, receive, send):
        try:
            query_string = scope.get('query_string', b'').decode()
            query_params = parse_qs(query_string)
            token = query_params.get('token', [None])[0]
            
            if token:
                try:
                    # Decode JWT token
                    decoded_data = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
                    user = await get_user(decoded_data["user_id"])
                    scope['user'] = user
                    print(f"WebSocket authenticated user: {user.username}")
                except jwt.InvalidTokenError as e:
                    print(f"Invalid token: {e}")
                    scope['user'] = AnonymousUser()
            else:
                print("No token provided")
                scope['user'] = AnonymousUser()
        except Exception as e:
            print(f"Auth middleware error: {e}")
            scope['user'] = AnonymousUser()
        
        return await super().__call__(scope, receive, send)
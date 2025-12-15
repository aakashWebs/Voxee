from django.urls import re_path
from . import consumers, simple_consumer

websocket_urlpatterns = [
    re_path(r'ws/chat/(?P<room_id>\w+)/$', simple_consumer.SimpleConsumer.as_asgi()),
]
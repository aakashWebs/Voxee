from django.contrib import admin
from .models import Story, StoryView

@admin.register(Story)
class StoryAdmin(admin.ModelAdmin):
    list_display = ['user', 'content', 'created_at', 'expires_at', 'view_count']
    list_filter = ['created_at', 'expires_at']
    search_fields = ['user__username', 'content']
    readonly_fields = ['created_at', 'view_count']

@admin.register(StoryView)
class StoryViewAdmin(admin.ModelAdmin):
    list_display = ['story', 'viewer', 'viewed_at']
    list_filter = ['viewed_at']
    search_fields = ['story__user__username', 'viewer__username']
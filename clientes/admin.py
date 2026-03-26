from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User

from .models import Cliente


@admin.register(Cliente)
class ClienteAdmin(admin.ModelAdmin):
    list_display = ("id", "nome", "email", "tipo", "ativo", "criado_em")
    search_fields = ("nome", "email")
    list_filter = ("tipo", "ativo")


admin.site.unregister(User)


@admin.register(User)
class UsuarioAdmin(UserAdmin):
    list_display = ("username", "is_active", "date_joined")
    list_filter = ("is_active",)

from django.urls import path

from . import views

urlpatterns = [
    path("", views.listar_clientes, name="listar_clientes"),
    path("<int:pk>/", views.detalhar_cliente, name="detalhar_cliente"),
    path("<int:pk>/inativar/", views.inativar_cliente, name="inativar_cliente"),
    path("<int:pk>/reativar/", views.reativar_cliente, name="reativar_cliente"),
]

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from django.shortcuts import get_object_or_404

from .models import Cliente
from .serializers import ClienteSerializer


@api_view(["GET"])
@permission_classes([AllowAny])
def listar_clientes(request):
    filtro_ativo = request.query_params.get("ativo")

    if filtro_ativo == "todos":
        clientes = Cliente.objects.all()
    elif filtro_ativo == "false":
        clientes = Cliente.objects.inativos()
    else:
        # Default (sem param) e "true" retornam apenas ativos
        clientes = Cliente.objects.ativos()

    serializer = ClienteSerializer(clientes, many=True)
    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([AllowAny])
def inativar_cliente(request, pk):
    cliente = get_object_or_404(Cliente, pk=pk)
    if not cliente.ativo:
        return Response(
            {"erro": "Cliente ja esta inativo."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    cliente.ativo = False
    cliente.save(update_fields=["ativo"])
    serializer = ClienteSerializer(cliente)
    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([AllowAny])
def reativar_cliente(request, pk):
    cliente = get_object_or_404(Cliente, pk=pk)
    if cliente.ativo:
        return Response(
            {"erro": "Cliente ja esta ativo."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    cliente.ativo = True
    cliente.save(update_fields=["ativo"])
    serializer = ClienteSerializer(cliente)
    return Response(serializer.data)

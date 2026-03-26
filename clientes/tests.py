from django.contrib.admin.sites import AdminSite
from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse

from rest_framework.test import APIClient

from .admin import ClienteAdmin
from .models import Cliente, TipoCliente


class ClienteModelTests(TestCase):
    def test_cliente_ativo_default_true(self):
        cliente = Cliente.objects.create(
            nome="Teste Default",
            email="default@email.com",
            tipo=TipoCliente.PESSOA_FISICA,
        )
        self.assertTrue(cliente.ativo)

    def test_queryset_ativos_retorna_apenas_ativos(self):
        Cliente.objects.create(nome="Ativo", email="ativo@email.com", tipo=TipoCliente.PESSOA_FISICA, ativo=True)
        Cliente.objects.create(nome="Inativo", email="inativo@email.com", tipo=TipoCliente.PESSOA_FISICA, ativo=False)
        ativos = Cliente.objects.ativos()
        self.assertEqual(ativos.count(), 1)
        self.assertEqual(ativos.first().email, "ativo@email.com")

    def test_queryset_inativos_retorna_apenas_inativos(self):
        Cliente.objects.create(nome="Ativo", email="ativo2@email.com", tipo=TipoCliente.PESSOA_FISICA, ativo=True)
        Cliente.objects.create(nome="Inativo", email="inativo2@email.com", tipo=TipoCliente.PESSOA_FISICA, ativo=False)
        inativos = Cliente.objects.inativos()
        self.assertEqual(inativos.count(), 1)
        self.assertEqual(inativos.first().email, "inativo2@email.com")


class ClienteAdminTests(TestCase):
    def test_admin_exibe_campo_ativo(self):
        admin = ClienteAdmin(Cliente, AdminSite())
        self.assertIn("ativo", admin.list_display)
        self.assertIn("ativo", admin.list_filter)


class ClienteApiTests(TestCase):
    def setUp(self):
        self.api_client = APIClient()
        self.ativo = Cliente.objects.create(
            nome="Ana",
            email="ana@test.com",
            tipo=TipoCliente.PESSOA_FISICA,
            ativo=True,
        )
        self.inativo = Cliente.objects.create(
            nome="Bob",
            email="bob@test.com",
            tipo=TipoCliente.PESSOA_JURIDICA,
            ativo=False,
        )

    def test_listagem_exibe_apenas_clientes_ativos(self):
        response = self.api_client.get(reverse("listar_clientes"))
        self.assertEqual(response.status_code, 200)
        nomes = [c["nome"] for c in response.data]
        self.assertIn("Ana", nomes)
        self.assertNotIn("Bob", nomes)

    def test_listagem_com_filtro_exibe_todos(self):
        response = self.api_client.get(reverse("listar_clientes"), {"ativo": "todos"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 2)

    def test_inativar_cliente(self):
        response = self.api_client.post(reverse("inativar_cliente", args=[self.ativo.pk]))
        self.assertEqual(response.status_code, 200)
        self.ativo.refresh_from_db()
        self.assertFalse(self.ativo.ativo)

    def test_reativar_cliente(self):
        response = self.api_client.post(reverse("reativar_cliente", args=[self.inativo.pk]))
        self.assertEqual(response.status_code, 200)
        self.inativo.refresh_from_db()
        self.assertTrue(self.inativo.ativo)

    def test_inativar_cliente_inexistente_retorna_404(self):
        response = self.api_client.post(reverse("inativar_cliente", args=[9999]))
        self.assertEqual(response.status_code, 404)

    def test_listagem_filtra_apenas_inativos(self):
        response = self.api_client.get(reverse("listar_clientes"), {"ativo": "false"})
        self.assertEqual(response.status_code, 200)
        nomes = [c["nome"] for c in response.data]
        self.assertIn("Bob", nomes)
        self.assertNotIn("Ana", nomes)

    def test_listagem_ativos_explicito(self):
        response = self.api_client.get(reverse("listar_clientes"), {"ativo": "true"})
        self.assertEqual(response.status_code, 200)
        nomes = [c["nome"] for c in response.data]
        self.assertIn("Ana", nomes)
        self.assertNotIn("Bob", nomes)

    def test_listagem_parametro_invalido_retorna_ativos(self):
        response = self.api_client.get(reverse("listar_clientes"), {"ativo": "xyz"})
        self.assertEqual(response.status_code, 200)
        nomes = [c["nome"] for c in response.data]
        self.assertIn("Ana", nomes)
        self.assertNotIn("Bob", nomes)


class SeedClientesCommandTests(TestCase):
    def test_seed_cria_clientes_e_eh_idempotente(self):
        call_command("seed_clientes")
        count_inicial = Cliente.objects.count()
        self.assertGreaterEqual(count_inicial, 20)

        call_command("seed_clientes")
        self.assertEqual(Cliente.objects.count(), count_inicial)

    def test_seed_inclui_clientes_ativos_e_inativos(self):
        call_command("seed_clientes")
        self.assertGreater(Cliente.objects.ativos().count(), 0)
        self.assertGreater(Cliente.objects.inativos().count(), 0)

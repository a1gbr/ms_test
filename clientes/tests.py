from django.contrib.admin.sites import AdminSite
from django.contrib.auth.models import User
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
        self.user = User.objects.create_user(
            username="testuser",
            password="testpass123",
        )
        self.api_client = APIClient()
        self.api_client.force_authenticate(user=self.user)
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


class AuthTests(TestCase):
    def test_registro_cria_usuario(self):
        response = self.client.post(
            "/_allauth/app/v1/auth/signup",
            data={"username": "novouser", "password": "senha12345"},
            content_type="application/json",
        )
        # allauth com ACCOUNT_LOGIN_ON_SIGNUP nao definido: usuario criado mas sem sessao.
        # Codigo de status varia conforme versao do allauth (200 ou 401).
        self.assertIn(response.status_code, [200, 401])
        self.assertTrue(User.objects.filter(username="novouser").exists())

    def test_login_cria_sessao(self):
        User.objects.create_user(username="loginuser", password="senha12345")
        response = self.client.post(
            "/_allauth/app/v1/auth/login",
            data={"username": "loginuser", "password": "senha12345"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("data", data)

    def test_login_credenciais_invalidas_retorna_400(self):
        User.objects.create_user(username="loginuser2", password="senha12345")
        response = self.client.post(
            "/_allauth/app/v1/auth/login",
            data={"username": "loginuser2", "password": "senhaerrada"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)

    def test_acesso_sem_token_retorna_401(self):
        client = APIClient()
        response = client.get(reverse("listar_clientes"))
        # DRF retorna 401 ou 403 dependendo da classe de autenticacao configurada.
        # O importante e que o acesso seja bloqueado para usuarios nao autenticados.
        self.assertIn(response.status_code, [401, 403])


class ClienteCrudTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser", password="testpass123"
        )
        self.api_client = APIClient()
        self.api_client.force_authenticate(user=self.user)
        self.cliente = Cliente.objects.create(
            nome="Ana", email="ana@crud.com", tipo=TipoCliente.PESSOA_FISICA,
        )

    def test_criar_cliente(self):
        response = self.api_client.post(
            reverse("listar_clientes"),
            data={"nome": "Novo Cliente", "email": "novo@test.com", "tipo": "PJ"},
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["nome"], "Novo Cliente")
        self.assertTrue(response.data["ativo"])

    def test_criar_cliente_email_duplicado_retorna_400(self):
        response = self.api_client.post(
            reverse("listar_clientes"),
            data={"nome": "Duplicado", "email": "ana@crud.com", "tipo": "PF"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("email", response.data)

    def test_criar_cliente_ignora_campo_ativo(self):
        response = self.api_client.post(
            reverse("listar_clientes"),
            data={
                "nome": "Tentativa Inativo",
                "email": "tentativa@test.com",
                "tipo": "PF",
                "ativo": False,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.data["ativo"])

    def test_detalhe_cliente(self):
        response = self.api_client.get(
            reverse("detalhar_cliente", args=[self.cliente.pk])
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["nome"], "Ana")
        self.assertEqual(response.data["email"], "ana@crud.com")

    def test_atualizar_cliente(self):
        response = self.api_client.put(
            reverse("detalhar_cliente", args=[self.cliente.pk]),
            data={"nome": "Ana Atualizada", "email": "ana_nova@test.com", "tipo": "VIP"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.cliente.refresh_from_db()
        self.assertEqual(self.cliente.nome, "Ana Atualizada")
        self.assertEqual(self.cliente.email, "ana_nova@test.com")
        self.assertEqual(self.cliente.tipo, "VIP")

    def test_atualizar_cliente_inexistente_retorna_404(self):
        response = self.api_client.put(
            reverse("detalhar_cliente", args=[9999]),
            data={"nome": "Fantasma", "email": "fantasma@test.com", "tipo": "PF"},
            format="json",
        )
        self.assertEqual(response.status_code, 404)

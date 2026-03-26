from django.core.management.base import BaseCommand

from clientes.models import Cliente, TipoCliente

CLIENTES_INICIAIS = [
    {"nome": "Ana Souza", "email": "ana.souza@email.com", "tipo": TipoCliente.PESSOA_FISICA, "ativo": True},
    {"nome": "Bruno Ferreira", "email": "bruno.ferreira@email.com", "tipo": TipoCliente.PESSOA_JURIDICA, "ativo": True},
    {"nome": "Carla Mendes", "email": "carla.mendes@email.com", "tipo": TipoCliente.PESSOA_FISICA, "ativo": True},
    {"nome": "Daniel Oliveira", "email": "daniel.oliveira@email.com", "tipo": TipoCliente.PESSOA_JURIDICA, "ativo": True},
    {"nome": "Elaine Costa", "email": "elaine.costa@email.com", "tipo": TipoCliente.VIP, "ativo": True},
    {"nome": "Felipe Almeida", "email": "felipe.almeida@email.com", "tipo": TipoCliente.PESSOA_FISICA, "ativo": True},
    {"nome": "Gabriela Santos", "email": "gabriela.santos@email.com", "tipo": TipoCliente.PESSOA_JURIDICA, "ativo": False},
    {"nome": "Hugo Pereira", "email": "hugo.pereira@email.com", "tipo": TipoCliente.PESSOA_FISICA, "ativo": True},
    {"nome": "Isabela Lima", "email": "isabela.lima@email.com", "tipo": TipoCliente.VIP, "ativo": True},
    {"nome": "Joao Barbosa", "email": "joao.barbosa@email.com", "tipo": TipoCliente.PESSOA_FISICA, "ativo": False},
    {"nome": "Karen Ribeiro", "email": "karen.ribeiro@email.com", "tipo": TipoCliente.PESSOA_JURIDICA, "ativo": True},
    {"nome": "Lucas Martins", "email": "lucas.martins@email.com", "tipo": TipoCliente.PESSOA_FISICA, "ativo": True},
    {"nome": "Mariana Cardoso", "email": "mariana.cardoso@email.com", "tipo": TipoCliente.VIP, "ativo": False},
    {"nome": "Nicolas Araujo", "email": "nicolas.araujo@email.com", "tipo": TipoCliente.PESSOA_JURIDICA, "ativo": True},
    {"nome": "Olivia Nascimento", "email": "olivia.nascimento@email.com", "tipo": TipoCliente.PESSOA_FISICA, "ativo": True},
    {"nome": "Paulo Goncalves", "email": "paulo.goncalves@email.com", "tipo": TipoCliente.PESSOA_JURIDICA, "ativo": False},
    {"nome": "Rafaela Teixeira", "email": "rafaela.teixeira@email.com", "tipo": TipoCliente.PESSOA_FISICA, "ativo": True},
    {"nome": "Samuel Correia", "email": "samuel.correia@email.com", "tipo": TipoCliente.VIP, "ativo": True},
    {"nome": "Tatiana Rocha", "email": "tatiana.rocha@email.com", "tipo": TipoCliente.PESSOA_FISICA, "ativo": False},
    {"nome": "Vinicius Dias", "email": "vinicius.dias@email.com", "tipo": TipoCliente.PESSOA_JURIDICA, "ativo": True},
    {"nome": "Yasmin Moreira", "email": "yasmin.moreira@email.com", "tipo": TipoCliente.PESSOA_FISICA, "ativo": False},
    {"nome": "Wagner Campos", "email": "wagner.campos@email.com", "tipo": TipoCliente.VIP, "ativo": True},
]


class Command(BaseCommand):
    help = "Cria clientes iniciais para ambiente de desenvolvimento."

    def handle(self, *args, **options):
        created_count = 0
        updated_count = 0

        for item in CLIENTES_INICIAIS:
            cliente, created = Cliente.objects.get_or_create(
                email=item["email"],
                defaults={
                    "nome": item["nome"],
                    "tipo": item["tipo"],
                    "ativo": item["ativo"],
                },
            )

            if created:
                created_count += 1
                continue

            fields_to_update = []
            if cliente.nome != item["nome"]:
                cliente.nome = item["nome"]
                fields_to_update.append("nome")
            if cliente.tipo != item["tipo"]:
                cliente.tipo = item["tipo"]
                fields_to_update.append("tipo")
            if cliente.ativo != item["ativo"]:
                cliente.ativo = item["ativo"]
                fields_to_update.append("ativo")

            if fields_to_update:
                cliente.save(update_fields=fields_to_update)
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed finalizado. Criados: {created_count} | Atualizados: {updated_count}"
            )
        )

# Teste Prático — Desenvolvedor(a) Júnior Python/Django

## 1. Objetivo do teste

Este teste tem como objetivo avaliar sua capacidade de realizar uma pequena evolução em um projeto Django já existente, de forma funcional, organizada e coerente.

No dia a dia do MB, grande parte do trabalho envolve:
- entender requisitos simples de negócio
- alterar código existente
- ajustar models, views, templates e queries
- implementar mudanças com cuidado
- validar o comportamento da funcionalidade
- explicar com clareza o que foi feito

Este teste foi pensado para simular esse tipo de cenário de forma objetiva e justa.

---

## 2. Contexto

Você recebeu um projeto Django base já funcional com um módulo de clientes.

Atualmente:
- existe um model `Cliente`
- existe uma listagem de clientes
- os clientes cadastrados aparecem normalmente na tela

Precisamos evoluir esse projeto para permitir a **inativação e reativação de clientes**, além de ajustar a listagem para respeitar essa regra.

---

## 3. Desafio

Implementar a funcionalidade de **inativação de clientes**, fazendo com que clientes inativos não apareçam na listagem padrão.

---

## 4. Requisitos obrigatórios

### 4.1. Alteração no model
1. Adicionar ao model `Cliente` o campo `ativo`
2. Exibir apenas clientes ativos por padrão
3. Permitir visualizar todos os clientes com filtro opcional
4. Criar forma de inativar e reativar clientes
5. Criar pelo menos 2 testes automatizados
6. Atualizar o `seed_clientes` para gerar uma massa de dados
7. Separe o backend do frontend, para boas práticas de desenvolvimento:
- O frontend será feito em um novo projeto que irá acessar as informações deste projeto;
- O frontend deve ser feito em Angular e consumir endpoints do backend;
- Pode utilizar no backend o DRF (Django Rest Framework) para criação dos endpoints;
8. A melhor solução para este teste não é a mais complexa e sim:
- a mais simples;
- a mais clara;
- a mais funcional;
- a mais organizada;
9. Ao final, atualize este README com uma seção chamada "O que foi implementado", descrevendo brevemente:
- o que você fez;
- eventuais decisões tomadas;
- qualquer observação importante sobre sua implementação;
- como rodar o projeto completo, dividido em backend e frontend.
10. Você pode utilizar IA como apoio no desenvolvimento, porém esperamos que você:
- entenda o que implementou
- consiga explicar suas escolhas
- consiga responder perguntas simples sobre o próprio código
11. Junto com a entrega faça um vídeo de no máximo 10 minutos explicando o que foi feito, junto com as envidências do software rodando.

---

## 5. Como rodar o projeto

```bash
python -m venv .venv
source .venv/bin/activate
pip install django
python manage.py migrate
python manage.py runserver
```

---

## 6. O que foi implementado

### Funcionalidades

- Campo `ativo` no model `Cliente` com `BooleanField(default=True)`
- QuerySet customizado com metodos `ativos()` e `inativos()`
- API REST com Django Rest Framework:
  - Listagem de clientes ativos por padrao
  - Filtro `?ativo=todos` para exibir todos
  - Endpoints dedicados para inativar e reativar
- Frontend Angular consumindo a API:
  - Tabela com listagem de clientes
  - Filtro por status (Ativos / Todos / Inativos)
  - Botoes de inativar/reativar por linha
  - Badge visual de status (ativo/inativo)
  - Indicador de carregamento
- 11 testes automatizados cobrindo model, admin, API e seed

### Decisoes tomadas

- Campo `ativo` com `BooleanField(default=True)`
- Endpoints dedicados `/inativar/` e `/reativar/`
- Sem paginacao
- `AllowAny` nos endpoints

### Observacoes

- Python 3.14, Django 6.0, DRF 3.17, Angular 21
- SQLite como banco padrao para desenvolvimento local (zero config)
- Node 18.19+ necessario para o Angular CLI
- 11 testes automatizados (model, admin, API, seed) executando em ~0.06s

### Endpoints da API

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| GET | `/api/clientes/` | Lista clientes ativos |
| GET | `/api/clientes/?ativo=todos` | Lista todos os clientes |
| GET | `/api/clientes/?ativo=false` | Lista clientes inativos |
| POST | `/api/clientes/{id}/inativar/` | Inativa um cliente |
| POST | `/api/clientes/{id}/reativar/` | Reativa um cliente |

### Como rodar

**Backend:**

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_clientes
python manage.py runserver
```

Acesse: http://localhost:8000/api/clientes/

> Para usar PostgreSQL, defina a variavel `DATABASE_URL` (ex: `postgres://user:pass@localhost:5432/ms_test`). Sem ela, o projeto usa SQLite automaticamente.

**Frontend:**

```bash
cd frontend
npm install
npm start
```

Acesse: http://localhost:4200

**Testes:**

```bash
python manage.py test -v2
```

<!-- END SECTION 6 -->

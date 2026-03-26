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

**Backend**

- Campo `ativo` no model `Cliente` com `BooleanField(default=True)`
- QuerySet customizado com metodos `ativos()` e `inativos()`
- Autenticacao via `django-allauth[headless]`: login, cadastro e logout retornam/invalidam um session token
- Todos os endpoints de clientes protegidos com `IsAuthenticated` no DRF
- CRUD completo de clientes: listar, criar, detalhar, atualizar, inativar e reativar
- Filtros na listagem: `?ativo=todos` e `?ativo=false`
- 24 testes automatizados cobrindo model, admin, API, seed, autenticacao e CRUD

**Frontend Angular**

- Tela de login e tela de cadastro com validacao de campos e tratamento de erros do backend
- Guard de rotas: redireciona para `/login` se nao autenticado
- Interceptor HTTP: adiciona o session token automaticamente em todas as requisicoes
- Lista de clientes com topbar (logout), skeleton loading e estado de erro
- Formulario de cliente reutilizavel nos modos criar e editar
- Sistema de toast para feedback de acoes (sucesso e erro)

### Decisoes tomadas

- **Session token no header `x-session-token`**: o `django-allauth[headless]` emite um token por sessao que o Angular intercepta e envia em cada requisicao; sem cookies, sem CSRF
- **`IsAuthenticated` global no DRF**: aplicado via `DEFAULT_PERMISSION_CLASSES` para proteger todos os endpoints sem repetir a anotacao em cada view
- **Guard retorna `UrlTree`**: padrao recomendado pelo Angular — evita efeitos colaterais de chamar `router.navigate()` dentro do guard
- **Formulario unico para criar e editar**: `FormClienteComponent` detecta o `id` na rota para escolher entre POST (criar) e PUT (editar)
- **`SessionTokenAuthentication`**: subclasse de `XSessionTokenAuthentication` do allauth que sobrescreve apenas `authenticate_header()` para forcar HTTP 401 em vez de 403 para clientes nao autenticados

### Observacoes

- Python 3.14, Django 6.0, DRF 3.17, django-allauth 65.15, Angular 21
- SQLite como banco padrao para desenvolvimento local (zero config)
- Node 18.19+ necessario para o Angular CLI
- 24 testes automatizados executando em ~0.1s

### Endpoints da API

| Metodo | Endpoint | Autenticacao | Descricao |
|--------|----------|--------------|-----------|
| POST | `/_allauth/app/v2/auth/login` | — | Login (retorna session token) |
| POST | `/_allauth/app/v2/auth/signup` | — | Cadastro |
| GET | `/_allauth/app/v2/auth/session` | token | Sessao atual |
| DELETE | `/_allauth/app/v2/auth/session` | token | Logout |
| GET | `/api/clientes/` | token | Lista clientes ativos |
| GET | `/api/clientes/?ativo=todos` | token | Lista todos os clientes |
| GET | `/api/clientes/?ativo=false` | token | Lista clientes inativos |
| POST | `/api/clientes/` | token | Cria novo cliente |
| GET | `/api/clientes/{id}/` | token | Detalha um cliente |
| PUT | `/api/clientes/{id}/` | token | Atualiza um cliente |
| POST | `/api/clientes/{id}/inativar/` | token | Inativa um cliente |
| POST | `/api/clientes/{id}/reativar/` | token | Reativa um cliente |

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

**PostgreSQL (opcional):**

Por padrao o projeto usa SQLite (zero config). Para usar PostgreSQL, crie o banco e defina `DATABASE_URL`:

```bash
# Criar banco no PostgreSQL
psql -U postgres -c "CREATE DATABASE ms_test;"

# Definir variavel de ambiente (ou adicionar no .env)
export DATABASE_URL=postgres://postgres:senha@localhost:5432/ms_test

# Rodar migracoes e seed normalmente
python manage.py migrate
python manage.py seed_clientes
python manage.py runserver
```

> Sem `DATABASE_URL`, o projeto usa SQLite automaticamente.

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

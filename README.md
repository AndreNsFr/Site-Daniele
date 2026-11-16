# Studio Daniele Ferreira — Sistema de Agendamento

Sistema web para gerenciamento de agendamentos de serviços de lash designer (extensão de cílios).

## Stack Tecnológica

- **Backend**: Node.js 20 + Express
- **Banco de Dados**: PostgreSQL 16
- **Template Engine**: EJS (Server-Side Rendering)
- **Frontend**: HTML5 + CSS3 + JavaScript Vanilla (ES Modules)
- **Autenticação**: Sessões server-side (express-session + bcrypt)
- **Email**: Nodemailer (SMTP)
- **Containerização**: Docker + Docker Compose
- **Testes**: Vitest (unit/integration) + Playwright (E2E)

## Estrutura do Projeto

```
studio-danielle-ferreira/
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── package.json
├── openapi.yaml
├── src/
│   ├── app.js              # Express setup
│   ├── server.js           # Entry point
│   ├── config/             # Configurações (db, session, email)
│   ├── db/                 # Schema, migrações, seeds, queries
│   ├── middleware/         # Auth, validation, CSRF, rate-limit, security
│   ├── routes/             # Rotas públicas e admin
│   ├── services/           # Lógica de negócio
│   ├── utils/              # Helpers (date, validation, security)
│   ├── jobs/               # Workers (email, cleanup)
│   └── views/              # Templates EJS
├── public/
│   ├── css/                # Design tokens + componentes
│   ├── js/                 # JS vanilla (ES Modules)
│   └── images/
├── scripts/                # Migrações, seed, backup, restore
└── tests/                  # Unit, integration, E2E
```

## Desenvolvimento Local

### Pré-requisitos

- Docker Desktop
- Docker Compose v2
- Node.js 20+ (para scripts locais)

### Iniciar

```bash
# 1. Clone e entre no diretório
cd studio-danielle-ferreira

# 2. Configure variáveis de ambiente
cp .env.example .env
# Edite .env com suas configurações

# 3. Suba os containers
docker compose up -d

# 4. Acesse
# App: http://localhost:3000
# Admin: http://localhost:3000/admin/login
```

### Comandos Úteis

```bash
# Ver logs
docker compose logs -f app

# Rodar migrações manualmente
docker compose exec app node scripts/migrate.js

# Rodar seed (admin + configs)
docker compose exec app node scripts/seed.js

# Backup do banco
docker compose exec app bash scripts/backup.sh

# Restaurar backup
docker compose exec app bash scripts/restore.sh

# Reset completo (dev only)
docker compose down -v && docker compose up -d
```

## Variáveis de Ambiente

| Variável | Descrição | Obrigatória |
|----------|-----------|-------------|
| `SESSION_SECRET` | Chave secreta para sessões (32+ chars) | Sim |
| `DB_PASSWORD` | Senha do PostgreSQL | Sim |
| `SMTP_HOST` | Host SMTP (ex: smtp.gmail.com) | Para emails |
| `SMTP_PORT` | Porta SMTP (587) | Para emails |
| `SMTP_USER` | Usuário SMTP | Para emails |
| `SMTP_PASS` | Senha SMTP (app password) | Para emails |
| `ADMIN_USER` | Login do admin | Sim |
| `ADMIN_PASS` | Senha do admin | Sim |
| `GA4_MEASUREMENT_ID` | ID do GA4 (G-XXXXXXXXXX) | Opcional |

## Funcionalidades

### Público
- Home com apresentação do estúdio
- Lista de serviços com preços e duração
- Agendamento online com validação de horários
- Confirmação automática por email
- Página de avaliações publicadas

### Admin (área protegida)
- Dashboard com agendamentos do dia/semana
- CRUD completo de serviços
- Gestão de horários de funcionamento e datas bloqueadas
- Gerenciamento de agendamentos (status, observações)
- Cadastro e moderação de feedbacks
- Configurações globais (horários, intervalos, emails)
- LGPD: exportação e exclusão de dados de clientes

## Regras de Negócio

- **Confirmação automática**: agendamento é confirmado na hora
- **Conflito de horários**: impedido por constraint única no banco
- **Horários**: configuráveis por dia da semana + datas bloqueadas (fixas/recorrentes)
- **Intervalo**: padrão 15min + intervalo específico por serviço
- **Antecedência máxima**: 90 dias (configurável)
- **Feedback**: email automático 24h após serviço concluído

## Testes

```bash
# Unitários + Integração
npm test

# E2E (requer app rodando)
npm run test:e2e

# Acessibilidade
npm run test:a11y
```

## Deploy Produção

1. Configure DNS (A record → IP do servidor)
2. Configure reverse proxy (Caddy/Nginx/Traefik) com Let's Encrypt
3. Defina variáveis de ambiente fortes no `.env`
4. Execute:
   ```bash
   docker compose build --no-cache
   docker compose up -d
   ```
5. Verifique healthcheck: `curl https://seu-dominio.com/health`
6. Agende backup diário no host:
   ```bash
   0 3 * * * docker exec studio_app /app/scripts/backup.sh
   ```

## Licença

MIT — Studio Daniele Ferreira
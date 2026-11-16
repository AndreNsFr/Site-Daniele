#!/usr/bin/env bash
set -euo pipefail

echo "[dev-reset] Resetando ambiente de desenvolvimento..."

# Para containers e remove volumes
docker compose down -v

# Remove node_modules e package-lock
rm -rf node_modules package-lock.json

# Reinstala dependências
npm ci

# Sobe containers
docker compose up -d

# Aguarda healthcheck do banco
echo "[dev-reset] Aguardando banco ficar saudável..."
sleep 5

# Roda migrações e seed
docker compose exec app node scripts/migrate.js
docker compose exec app node scripts/seed.js

echo "[dev-reset] Ambiente resetado com sucesso!"
echo "Acesse: http://localhost:3000"
echo "Admin:  http://localhost:3000/admin/login"
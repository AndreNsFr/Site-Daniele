#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/app/data/backups"
LATEST=$(ls -t "$BACKUP_DIR"/studio_*.dump 2>/dev/null | head -1)

if [[ -z "$LATEST" ]]; then
  echo "[restore] Nenhum backup encontrado em $BACKUP_DIR"
  exit 1
fi

echo "[restore] Restaurando: $LATEST"
pg_restore -h db -U studio -d studio --clean --if-exists "$LATEST"

if [ $? -eq 0 ]; then
  echo "[restore] Restauração concluída com sucesso"
else
  echo "[restore] ERRO: Falha na restauração"
  exit 1
fi
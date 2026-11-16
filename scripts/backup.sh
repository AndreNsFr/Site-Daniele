#!/usr/bin/env bash
set -euo pipefail

DATE=$(date +%F_%H-%M)
BACKUP_DIR="/app/data/backups"
mkdir -p "$BACKUP_DIR"

echo "[backup] Iniciando backup: $DATE"
pg_dump -h db -U studio -d studio -Fc -f "$BACKUP_DIR/studio_$DATE.dump"

if [ $? -eq 0 ]; then
  echo "[backup] Backup salvo: $BACKUP_DIR/studio_$DATE.dump"
  
  # Retenção: 30 dias
  find "$BACKUP_DIR" -name "studio_*.dump" -mtime +30 -delete
  echo "[backup] Limpeza de backups antigos (>30 dias) concluída"
else
  echo "[backup] ERRO: Falha no pg_dump"
  exit 1
fi
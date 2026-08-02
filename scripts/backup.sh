#!/bin/bash
set -e

# ZOOMA Database Backup Script
# Usage: ./backup.sh

BACKUP_DIR="./.backups"
TIMESTAMP=$(date +"%Y%m%d%H%M%S")
FILENAME="zooma_db_backup_${TIMESTAMP}.sql"
DB_CONTAINER="zooma-postgres-1"
DB_USER="zooma"
DB_NAME="zooma_db"

mkdir -p "$BACKUP_DIR"

echo "Starting backup of database ${DB_NAME}..."
docker exec -t "$DB_CONTAINER" pg_dump -U "$DB_USER" "$DB_NAME" -F p > "${BACKUP_DIR}/${FILENAME}"

echo "Backup completed successfully: ${BACKUP_DIR}/${FILENAME}"

#!/bin/bash
set -e

# ZOOMA Database Restore Script
# Usage: ./restore.sh <backup-file.sql>

if [ -z "$1" ]; then
  echo "Usage: $0 <backup-file.sql>"
  exit 1
fi

BACKUP_FILE="$1"
DB_CONTAINER="zooma-postgres-1"
DB_USER="zooma"
DB_NAME="zooma_db"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Error: File $BACKUP_FILE does not exist."
  exit 1
fi

echo "WARNING: This will drop all existing connections and overwrite the database ${DB_NAME}!"
read -p "Are you sure you want to proceed? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo "Restore aborted."
  exit 1
fi

echo "Restoring database from ${BACKUP_FILE}..."
# Drop and recreate database to ensure clean state
docker exec -t "$DB_CONTAINER" psql -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS ${DB_NAME} WITH (FORCE);"
docker exec -t "$DB_CONTAINER" psql -U "$DB_USER" -d postgres -c "CREATE DATABASE ${DB_NAME};"

cat "$BACKUP_FILE" | docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d "$DB_NAME"

echo "Restore completed successfully."

#!/bin/bash
set -e

DB_CONTAINER="zooma-postgres-1"
DB_USER="zooma"
TEST_DB="zooma_test"

echo "Setting up test database..."
# Drop and recreate zooma_test
docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS ${TEST_DB};"
docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d postgres -c "CREATE DATABASE ${TEST_DB};"

# Run migrations against the test DB
DATABASE_URL="postgresql://${DB_USER}:zooma_password@localhost:5432/${TEST_DB}?schema=public" npx prisma migrate deploy

# Seed the test DB
DATABASE_URL="postgresql://${DB_USER}:zooma_password@localhost:5432/${TEST_DB}?schema=public" npx tsx prisma/seed.ts

echo "Test database setup complete."

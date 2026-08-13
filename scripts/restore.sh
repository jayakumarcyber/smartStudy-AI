#!/bin/bash
set -euo pipefail

if [ $# -lt 1 ]; then
    echo "Usage: $0 <backup-file.sql.gz>"
    echo "List available backups:"
    ls -lh "$(dirname "$0")/../database/backups/"*.sql.gz 2>/dev/null || echo "No backups found."
    exit 1
fi

BACKUP_FILE="$1"
DB_NAME="smartstudy_ai"
DB_USER="postgres"

if [ ! -f "$BACKUP_FILE" ]; then
    echo "Error: Backup file not found: $BACKUP_FILE"
    exit 1
fi

echo "WARNING: This will DROP the existing database and restore from backup."
read -p "Are you sure you want to continue? (y/N): " CONFIRM
if [ "$CONFIRM" != "y" ] && [ "$CONFIRM" != "Y" ]; then
    echo "Restore cancelled."
    exit 0
fi

echo "=== SmartStudy AI Database Restore ==="
echo "Backup file: $BACKUP_FILE"

if command -v docker &> /dev/null && docker ps --format '{{.Names}}' | grep -q "smartstudy-postgres"; then
    echo "Restoring via Docker..."
    gunzip -c "$BACKUP_FILE" | docker exec -i smartstudy-postgres psql -U "$DB_USER" "$DB_NAME"
elif command -v psql &> /dev/null; then
    echo "Restoring via local psql..."
    gunzip -c "$BACKUP_FILE" | PGPASSWORD="${PGPASSWORD:-postgres}" psql -U "$DB_USER" -h localhost "$DB_NAME"
else
    echo "Error: No PostgreSQL client found."
    exit 1
fi

echo "Restore completed successfully."

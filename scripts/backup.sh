#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
BACKUP_DIR="$PROJECT_DIR/database/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DB_NAME="smartstudy_ai"
DB_USER="postgres"
RETENTION_DAYS=7

mkdir -p "$BACKUP_DIR"

echo "=== SmartStudy AI Database Backup ==="
echo "Timestamp: $TIMESTAMP"

if command -v docker &> /dev/null && docker ps --format '{{.Names}}' | grep -q "smartstudy-postgres"; then
    echo "Creating backup via Docker..."
    docker exec smartstudy-postgres pg_dump -U "$DB_USER" "$DB_NAME" | gzip > "$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.sql.gz"
elif command -v pg_dump &> /dev/null; then
    echo "Creating backup via local pg_dump..."
    PGPASSWORD="${PGPASSWORD:-}" pg_dump -U "$DB_USER" -h localhost "$DB_NAME" | gzip > "$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.sql.gz"
else
    echo "Error: No PostgreSQL client found."
    exit 1
fi

BACKUP_FILE="$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.sql.gz"
BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
echo "Backup created: $BACKUP_FILE ($BACKUP_SIZE)"

echo "Cleaning up backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "${DB_NAME}_*.sql.gz" -type f -mtime +$RETENTION_DAYS -delete
echo "Cleanup complete."

echo "Backup summary:"
echo "  File: $BACKUP_FILE"
echo "  Size: $BACKUP_SIZE"
echo "  Database: $DB_NAME"

#!/usr/bin/env bash
# Same as ILM's scripts/backup-production-db.sh, for the wedding database: reuses its bucket and age recipient.
set -euo pipefail

APP_DIR="${APP_DIR:-/home/deploy/wedding-website/api}"
BACKUP_CONFIG="${BACKUP_CONFIG:-/home/deploy/.config/ilm/backup.env}"

set -a
source "$APP_DIR/.env"
source "$BACKUP_CONFIG"
set +a

timestamp="$(date -u +%Y-%m-%dT%H-%M-%SZ)"
day_of_week="$(date -u +%u)"
temporary_file="$(mktemp --suffix=.dump.age)"
trap 'rm -f "$temporary_file"' EXIT

pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL" \
  | age --encrypt --recipient "$AGE_RECIPIENT" --output "$temporary_file"

aws s3 cp "$temporary_file" "s3://$BACKUP_BUCKET/daily/wedding-$timestamp.dump.age" \
  --region "$BACKUP_REGION" --only-show-errors

if [[ "$day_of_week" == "7" ]]; then
  aws s3 cp "$temporary_file" "s3://$BACKUP_BUCKET/weekly/wedding-$timestamp.dump.age" \
    --region "$BACKUP_REGION" --only-show-errors
fi

echo "Uploaded encrypted wedding PostgreSQL backup: $timestamp"

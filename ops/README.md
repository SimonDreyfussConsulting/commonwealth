# Ops Notes

## Local Development

Start Postgres:
[LOCAL] docker compose up -d

Run migrations:
[LOCAL] npm run db:migrate

Seed filler data:
[LOCAL] npm run db:seed

Start dev server:
[LOCAL] npm run dev

## Docker Compose

Postgres runs on port 5440 (host) mapped to 5432 (container). Credentials match DATABASE_URL in .env.example. Port 5432 and 5433 are reserved for any local Postgres installations on this machine.
Data is persisted in the postgres_data Docker volume.

To reset the database:
[LOCAL] docker compose down -v && docker compose up -d

## Future: EC2 Deployment

[EC2] sudo apt-get update && sudo apt-get install -y nodejs npm docker.io docker-compose
[EC2] git clone <repo> commonwealth && cd commonwealth
[EC2] cp .env.example .env.local (then fill in real values from AWS Secrets Manager)
[EC2] docker compose up -d
[EC2] npm install && npm run db:migrate && npm run db:seed
[EC2] npm run build && npm run start

## Backup

Cron placeholder (Phase 2):
[EC2] 0 2 * * * pg_dump $DATABASE_URL | gzip > /backups/commonwealth_$(date +%Y%m%d).sql.gz

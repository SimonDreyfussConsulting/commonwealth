# Commonwealth

Private household financial concierge. Read-only. Deterministic numbers. No money movement.
Main Street, not Wall Street.

## Quick Start (filler mode - no real credentials needed)

Prerequisites: Docker Desktop, Node.js 18+.

Step 1 - Start Postgres:
[LOCAL] docker compose up -d

Step 2 - Install dependencies:
[LOCAL] npm install

Step 3 - Copy env file:
[LOCAL] cp .env.example .env.local

Step 4 - Run migrations:
[LOCAL] npm run db:migrate

Step 5 - Seed filler data (Simon and Laurie household, 6 months):
[LOCAL] npm run db:seed

Step 6 - Start dev server:
[LOCAL] npm run dev

Open http://localhost:3000 - the app loads on seeded filler data. No external calls are made.

## Drill-down path

From the dashboard: Overview, then Spending by Category, then a category row, then a merchant,
then a transaction, and finally grocery line items for Whole Foods and Trader Joe's transactions.

## Architecture

DATA_MODE=filler (default): FillerConnector reads from the seeded database. Zero external calls.
DATA_MODE=live: recognized but inert in Phase 1. All live connectors throw "not configured."

All LLM calls route through src/gateway only. No vendor SDK is imported anywhere else.
Every figure on screen is the result of a SQL query.

## Phase Map

Phase 1 (current): Scaffold, schema, connectors (filler active), seed data, drill-down dashboard.
Phase 2: Live connectors (Plaid, SimpleFin, Teller), mailbox parser, document ingestion.
Phase 3: Policy Engine, macro-news engine, LLM-powered advisor narrative.

## Repo Map

    src/app            Next.js App Router pages and API routes
    src/components     UI components (shadcn, Tremor)
    src/db             Drizzle schema, migrations, seed, db client
    src/ingestion      Connectors (filler active; rest stubbed)
    src/normalization  Canonical ledger record mapping
    src/gateway        Model-agnostic LLM router (only place a vendor SDK may live)
    src/intelligence   Policy Engine and macro-news stubs
    src/advisor        Persona Layer and conversational agent stubs
    src/lib            Config loader, secrets provider interface
    ops                Provisioning notes, docker-compose, backup placeholders
    docs               Project documentation

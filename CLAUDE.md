# Commonwealth - Claude Session Context

## Product Identity

Product name: Commonwealth Main. Domain: commonwealthmain.com. DBA and short name: Commonwealth.
Thesis: full financial services once reserved for the wealthy, now private and accessible to a normal household. Main Street, not Wall Street.
Users: a two-adult household (Simon and Laurie). Single tenant, not multi-user SaaS.
This is decision support, not a licensed advisor. Read-only. No money movement.

## Hard Rules (Never Violate)

1. Read-only core. No transfers, payments, or trade execution. No write credentials to any account. No money-movement code anywhere.
2. Deterministic numbers. Every figure shown in the UI comes from a database query. No number is computed or estimated in a component, and no LLM ever produces a displayed number. LLMs narrate only.
3. Model-agnostic gateway. All LLM calls route through one internal gateway module at /src/gateway. No vendor SDK is imported anywhere outside that module. Swapping models is a config change.
4. One canonical ledger. Every connector emits canonical ledger records and nothing else. No connector leaks its raw vendor shape past the normalization layer.
5. Secrets are never in code or committed. No real API keys or tokens. Use .env.example with placeholder names only.
6. Human in the loop. Open a PR. Do not merge to main.

## Conventions

- No em dashes in any file, comment, doc, or commit message. Use commas, semicolons, colons, or periods.
- No "POC" or "pilot" language. Work is Phases and Tasks.
- Shell commands in docs are plain text labeled [EC2] or [LOCAL], not in code fences.
- Branch discipline: all work on a feature branch, delivered as a PR. Never push to main.

## Stack (Locked)

- Next.js 14 (App Router, TypeScript strict mode) at the repository root.
- Tailwind CSS, shadcn/ui for components, Tremor for charts and dashboard primitives.
- PostgreSQL with Drizzle ORM and SQL migrations.
- Node/tsx scripts for seeding and migrations.
- Docker Compose to run Postgres locally with one command.

## Repository Map

    /src/app             Next.js routes: dashboard pages and API routes
    /src/components      shadcn and Tremor UI components
    /src/db              Drizzle schema, migrations, seed scripts, db client
    /src/ingestion       Connectors: filler, plaid, simplefin, teller, mailbox, document, scraper, manual
    /src/normalization   Maps connector output into canonical ledger records
    /src/gateway         Model-agnostic LLM router (only place a model SDK may live)
    /src/intelligence    Stubs: deterministic Policy Engine, market-macro-news engine
    /src/advisor         Stubs: Persona Layer, conversational agent
    /src/lib             Shared config loader, secrets provider interface
    /ops                 Provisioning notes, docker-compose, backup and cron placeholders
    /docs                Project documentation

## DATA_MODE

DATA_MODE=filler (default): uses FillerConnector and seed data, no external calls.
DATA_MODE=live: recognized but inert in Phase 1. All live connectors throw "not configured."

## Schema Contract

The Drizzle schema in /src/db/schema.ts is the canonical ledger contract.
Later phases extend it only by additive migration. Never modify existing column names or types.
Tables reserved for later phases (do not create until their phase):
  macro_series, market_prices, news_items, proposals, advisor_state

## Phase Log

Phase 1: Scaffold. Tooling, schema, connectors (filler active, rest stubbed), normalization,
  seed data (Simon and Laurie household, six months of filler transactions), drill-down dashboard.

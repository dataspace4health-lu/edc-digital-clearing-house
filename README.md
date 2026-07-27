# EDC Digital Clearing House

A lightweight **Node.js + Express.js + TypeScript** REST API that logs and audits all transaction events between EDC participants — covering both contract negotiations and data transfers — into a **PostgreSQL** database.

## Overview

The Digital Clearing House acts as an immutable audit log for the EDC dataspace. Every time two participants interact (negotiate a contract or transfer data), the dashboard calls this service to record the event. Operators can then query the full history via the REST API or view it directly in the EDC Federator Dashboard.

## Architecture

```
EDC Dashboard (Angular)
     │
     │  POST /api/clearing-house/entries
     ▼
Digital Clearing House (Express API)
     │
     ▼
PostgreSQL (clearing_entries table)
```

## Data Model

Each clearing entry captures:

| Field | Type | Description |
|---|---|---|
| `id` | UUID | Auto-generated primary key |
| `dataUser` | string | Consumer participant (DID or connector URL) |
| `dataHolder` | string | Provider participant (DID or connector URL) |
| `action` | enum | Transaction event type (see below) |
| `transactionId` | string | EDC negotiation ID or transfer process ID |
| `assetId` | string? | Data product / asset being shared |
| `contractId` | string? | Contract agreement ID |
| `status` | string? | EDC state (e.g. `FINALIZED`, `COMPLETED`) |
| `timestamp` | ISO 8601 | When the event occurred |
| `metadata` | JSON? | Any additional context |

### Supported Actions

| Action | Phase |
|---|---|
| `NEGOTIATION_REQUESTED` | Negotiation |
| `NEGOTIATION_AGREED` | Negotiation |
| `NEGOTIATION_FINALIZED` | Negotiation |
| `NEGOTIATION_TERMINATED` | Negotiation |
| `TRANSFER_REQUESTED` | Transfer |
| `TRANSFER_STARTED` | Transfer |
| `TRANSFER_COMPLETED` | Transfer |
| `TRANSFER_SUSPENDED` | Transfer |
| `TRANSFER_TERMINATED` | Transfer |

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Health + DB connectivity check |
| `POST` | `/api/clearing-house/entries` | Log a new transaction event |
| `GET` | `/api/clearing-house/entries` | List entries (with filters & pagination) |
| `GET` | `/api/clearing-house/entries/:id` | Get a single entry by UUID |
| `GET` | `/api/clearing-house/transactions/:transactionId` | Full event trail for one transaction |

### POST /api/clearing-house/entries

```json
{
  "dataUser":      "did:web:consumer.example.com",
  "dataHolder":    "did:web:provider.example.com",
  "action":        "NEGOTIATION_FINALIZED",
  "transactionId": "cn-abc123",
  "assetId":       "asset-42",
  "contractId":    "ca-xyz789",
  "status":        "FINALIZED",
  "timestamp":     "2026-07-20T14:30:00.000Z",
  "metadata":      { "policyId": "policy-1" }
}
```

### GET /api/clearing-house/entries — Query Parameters

| Parameter | Type | Description |
|---|---|---|
| `dataUser` | string | Filter by consumer |
| `dataHolder` | string | Filter by provider |
| `action` | string | Filter by action type |
| `transactionId` | string | Filter by transaction ID |
| `assetId` | string | Filter by asset |
| `from` | ISO 8601 | Start of time range |
| `to` | ISO 8601 | End of time range |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20, max: 100) |

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 14+

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy and configure environment variables
cp .env.example .env
# Edit .env with your DB credentials

# 3. Start the development server (auto-reload on changes)
npm run dev
```

### Build & Run (Production)

```bash
npm run build
npm start
```

### Docker

```bash
docker build -t edc-digital-clearing-house .
docker run -p 3010:3010 \
  -e DB_HOST=postgres \
  -e DB_NAME=clearing_house \
  -e DB_USER=clearing_house \
  -e DB_PASSWORD=secret \
  edc-digital-clearing-house
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3010` | HTTP port |
| `ALLOWED_ORIGINS` | `*` | Comma-separated CORS origins |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `clearing_house` | Database name |
| `DB_USER` | `clearing_house` | Database user |
| `DB_PASSWORD` | _(empty)_ | Database password |
| `DB_POOL_MAX` | `10` | Max DB connection pool size |

## Kubernetes Deployment

See the Helm chart at `helm-edc-mdc/components/digital-clearing-house/`.

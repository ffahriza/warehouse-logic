# Inventory Stock API

Public-safe Express/MySQL example for inventory stock-in and stock-out logic.

This folder was extracted from a larger inventory app and intentionally contains no real inventory rows, credentials, user password hashes, company data, or private environment files.

## Included

- `GET /api/catalog`
- `GET /api/catalog/available`
- `GET /api/stock-in`
- `POST /api/stock-in`
- `GET /api/stock-in/po-numbers`
- `GET /api/stock-in/do-numbers`
- `GET /api/stock-out`
- `POST /api/stock-out`
- `GET /api/health`
- Sanitized MySQL schema and stored procedures
- Optional JWT auth middleware with a local demo mode

## Not Included

- Real `.env` files
- Real inventory data
- Admin passwords or password hashes
- Frontend code
- Build output
- `node_modules`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create your local environment file:

```bash
cp .env.example .env
```

3. Update `.env` with your local MySQL values.

For quick local testing without JWT, set:

```env
MOCK_AUTH=true
```

4. Create the database objects:

```bash
mysql -u root -p < sql/schema.example.sql
mysql -u root -p < sql/procedures.sql
```

5. Start the API:

```bash
npm run dev
```

The API defaults to `http://localhost:4000`.

## Request Examples

### Stock In

```bash
curl -X POST http://localhost:4000/api/stock-in \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-06-21",
    "code": "ITEM-001",
    "name": "Example Item",
    "brand": "Example Brand",
    "qty": 10,
    "poNumber": "PO-DEMO-001",
    "doNumber": "DO-DEMO-001",
    "project": "Demo Project",
    "supplier": "Demo Supplier",
    "materialType": "main",
    "unit": "Pcs"
  }'
```

### Stock Out

```bash
curl -X POST http://localhost:4000/api/stock-out \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-06-21",
    "catalogId": 1,
    "qty": 2,
    "project": "Demo Project"
  }'
```

## Auth Notes

When `MOCK_AUTH=false`, requests must include:

```http
Authorization: Bearer <jwt>
```

The JWT payload should include at least a user `id`, because stored procedures use `req.user.id` for `created_by` and activity logging.

## Public Publishing Checklist

Before publishing to GitHub:

- Confirm `.env` is not present.
- Confirm there are no SQL `INSERT` rows with real data.
- Confirm `node_modules/` is not committed.
- Confirm any screenshots or docs do not reveal private inventory, supplier, project, or user data.

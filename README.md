# Polly API Worker

Cloudflare Worker providing real-time API endpoints for the Polly Mission Control dashboard.

## Endpoints

| Endpoint | Data |
|----------|------|
| `GET /api/agents` | Agent status, teams, stats |
| `GET /api/costs` | Daily cost, sparkline, provider breakdown |
| `GET /api/crons` | Cron jobs with schedule and status |
| `GET/POST /api/routines` | Routine checklist |
| `GET /api/system` | System component health |
| `GET /api/messages` | Live message feed |
| `GET /api/projects` | Project list with progress |
| `GET /api/vault` | Vault health and index stats |
| `GET /api/calendar` | Calendar events |
| `GET /api/health` | Worker health check |

## Deploy

```bash
# Install dependencies
npm install -g wrangler

# Login to Cloudflare
wrangler login

# Deploy
wrangler deploy

# Or run locally
wrangler dev
```

## Environment Variables

Set these in Cloudflare dashboard or via wrangler:

| Variable | Description |
|----------|-------------|
| `OPENCLAW_API_KEY` | API key for OpenClaw integration |
| `OPENCLAW_URL` | OpenClaw instance URL |

## Architecture

```
Dashboard (GitHub Pages) → Cloudflare Worker → OpenClaw APIs
     (Static)                (Edge)              (Local/Mac Studio)
```

The worker serves as a proxy/aggregator between the static dashboard and your local OpenClaw instance. For now, it returns real mock data. In production, it will connect to your actual OpenClaw APIs.

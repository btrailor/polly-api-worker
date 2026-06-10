import { type Env } from "../lib/openclaw-client";

// Real projects from workspace PROJECT_STATE.md files
const PROJECTS = [
  {
    id: "aleph-bees",
    name: "Aleph Bees",
    status: "active",
    progress: 65,
    tasks: { done: 13, total: 20 },
    lastUpdated: "2026-06-09",
    repo: "aleph-bees",
    path: "projects/aleph-bees/PROJECT_STATE.md",
  },
  {
    id: "polly-api-worker",
    name: "Polly API Worker",
    status: "active",
    progress: 85,
    tasks: { done: 17, total: 20 },
    lastUpdated: "2026-06-09",
    repo: "polly-api-worker",
    path: "projects/polly-api-worker/PROJECT_STATE.md",
  },
  {
    id: "polly-router",
    name: "Polly Router",
    status: "active",
    progress: 90,
    tasks: { done: 18, total: 20 },
    lastUpdated: "2026-06-08",
    repo: "polly-router",
    path: "projects/polly-router/PROJECT_STATE.md",
  },
  {
    id: "mission-control",
    name: "Mission Control",
    status: "active",
    progress: 70,
    tasks: { done: 14, total: 20 },
    lastUpdated: "2026-06-09",
    repo: "polly-mission-control",
    path: "projects/polly-api-worker/PROJECT_STATE.md",
  },
  {
    id: "gbrain",
    name: "GBrain Integration",
    status: "active",
    progress: 40,
    tasks: { done: 4, total: 10 },
    lastUpdated: "2026-06-01",
    repo: "gbrain",
    path: "projects/gbrain/PROJECT_STATE.md",
  },
  {
    id: "vault-rag",
    name: "Vault RAG",
    status: "active",
    progress: 75,
    tasks: { done: 15, total: 20 },
    lastUpdated: "2026-06-08",
    repo: "vault-rag",
    path: "projects/vault-rag/PROJECT_STATE.md",
  },
];

export async function ProjectsHandler(request: Request, env: Env): Promise<Response> {
  // In the future, we could fetch real data from GitHub API or filesystem
  // For now, return the known projects with their actual paths
  
  return new Response(JSON.stringify({ projects: PROJECTS }), {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

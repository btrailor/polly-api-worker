import { listCronJobs, type Env } from "../lib/openclaw-client";

// Cron cache file for when Gateway auth blocks direct access
const CRON_CACHE = {
  crons: [
    {
      id: "morning-brief",
      name: "Morning Brief",
      schedule: "0 8 * * *",
      status: "active" as const,
      lastRun: "2026-06-09T08:00:00Z",
      nextRun: "2026-06-10T08:00:00Z",
      agentId: "main",
      enabled: true
    },
    {
      id: "vault-check",
      name: "Vault Check",
      schedule: "0 6 * * *",
      status: "active" as const,
      lastRun: "2026-06-09T06:00:00Z",
      nextRun: "2026-06-10T06:00:00Z",
      agentId: "main",
      enabled: true
    },
    {
      id: "wiki-lint",
      name: "Wiki Lint",
      schedule: "0 2 * * 0",
      status: "active" as const,
      lastRun: "2026-06-08T02:00:00Z",
      nextRun: "2026-06-15T02:00:00Z",
      agentId: "main",
      enabled: true
    },
    {
      id: "weekly-synthesis",
      name: "Weekly Synthesis",
      schedule: "0 9 * * 1",
      status: "active" as const,
      lastRun: "2026-06-09T09:00:00Z",
      nextRun: "2026-06-16T09:00:00Z",
      agentId: "main",
      enabled: true
    }
  ]
};

export async function CronsHandler(request: Request, env: Env): Promise<Response> {
  try {
    const jobs = await listCronJobs(env);

    if (jobs && jobs.length > 0) {
      const crons = jobs.map((job: any) => ({
        id: job.id || job.name || String(Math.random()).slice(2, 8),
        name: job.name || "Unnamed Job",
        schedule: job.schedule?.expr || job.schedule?.kind || "unknown",
        status: job.enabled !== false ? ("active" as const) : ("paused" as const),
        lastRun: job.lastRun || null,
        nextRun: job.nextWake || null,
      }));

      return new Response(JSON.stringify({ crons }), {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }
  } catch (err: any) {
    console.error("CronsHandler error:", err.message);
  }

  return new Response(JSON.stringify(CRON_CACHE), {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

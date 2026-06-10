/**
 * OpenClaw HTTP API client for Cloudflare Worker.
 * Calls the Gateway's POST /tools/invoke endpoint.
 *
 * Supports both local (http://localhost:18789) and tunnelled
 * (https://claw.clarencebojangles.dev) URLs via env vars.
 *
 * Env variables expected:
 *   OPENCLAW_URL     — e.g. https://claw.clarencebojangles.dev
 *   OPENCLAW_TOKEN   — gateway bearer token
 */

export interface Env {
  OPENCLAW_URL?: string;
  OPENCLAW_TOKEN?: string;
}

const DEFAULT_URL = "http://localhost:18789";

function getUrl(env: Env): string {
  return (env.OPENCLAW_URL || DEFAULT_URL).replace(/\/$/, "");
}

function getToken(env: Env): string {
  return env.OPENCLAW_TOKEN || "";
}

/**
 * Invoke an OpenClaw tool via POST /tools/invoke.
 * Returns the parsed JSON response (the "result" field when ok=true).
 */
export async function invokeOpenClaw(
  env: Env,
  tool: string,
  args: Record<string, unknown> = {},
  sessionKey = "main"
): Promise<any> {
  const url = `${getUrl(env)}/tools/invoke`;
  const token = getToken(env);

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ tool, args, sessionKey }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "unknown");
    throw new Error(`OpenClaw ${tool} failed (${res.status}): ${body}`);
  }

  const json = (await res.json()) as { ok: boolean; result?: any; error?: string };
  if (!json.ok) {
    throw new Error(`OpenClaw ${tool} error: ${json.error || "unknown"}`);
  }
  return json.result;
}

/**
 * Extract text content from an OpenClaw tool result.
 * Most tools return { content: [{ type: "text", text: "..." }] }.
 */
function extractText(result: any): string | null {
  return result?.content?.[0]?.text ?? null;
}

// ── Agents ──────────────────────────────────────────────────────────
export interface Agent {
  id: string;
  name?: string;
  configured?: boolean;
  model?: string;
  agentRuntime?: { id: string; source: string };
}

export async function listAgents(env: Env): Promise<Agent[]> {
  const result = await invokeOpenClaw(env, "agents_list", {});
  const text = extractText(result);
  if (!text) return [];
  const parsed = JSON.parse(text);
  return parsed?.agents ?? [];
}

// ── Sessions ──────────────────────────────────────────────────────
export interface Session {
  key: string;
  sessionId?: string;
  agentId?: string;
  kind?: string;
  model?: string;
  status?: string;
  updatedAt?: number;
  totalTokens?: number;
}

export async function listSessions(env: Env, limit = 20): Promise<Session[]> {
  const result = await invokeOpenClaw(env, "sessions_list", {});
  const text = extractText(result);
  if (!text) return [];
  const parsed = JSON.parse(text);
  const sessions = parsed?.sessions ?? [];
  return sessions.slice(0, limit);
}

// ── Cron ───────────────────────────────────────────────────────────
// NOTE: The "cron" tool is blocked via /tools/invoke for security.
// We attempt it but gracefully fall back to empty data.
export interface CronJob {
  id: string;
  name: string;
  agentId?: string;
  enabled: boolean;
  schedule: string;
  status: string;
  lastRun: string | null;
  nextRun: string | null;
  lastRunStatus: string | null;
  consecutiveErrors: number;
}

export async function listCronJobs(env: Env): Promise<CronJob[]> {
  try {
    const result = await invokeOpenClaw(env, "cron", { action: "list" });
    const text = extractText(result);
    if (!text) return [];
    const parsed = JSON.parse(text);
    const jobs = parsed?.jobs ?? [];
    return jobs.map((j: any) => ({
      id: j.id,
      name: j.name,
      agentId: j.agentId,
      enabled: j.enabled,
      schedule: j.schedule?.expr || j.schedule?.kind || "unknown",
      status: j.enabled ? (j.status || "active") : "paused",
      lastRun: j.state?.lastRunAtMs ? new Date(j.state.lastRunAtMs).toISOString() : null,
      nextRun: j.state?.nextRunAtMs ? new Date(j.state.nextRunAtMs).toISOString() : null,
      lastRunStatus: j.state?.lastRunStatus || null,
      consecutiveErrors: j.state?.consecutiveErrors ?? 0,
    }));
  } catch (err: any) {
    if (err.message?.includes("Tool not available") || err.message?.includes("not_found")) {
      // Expected — cron tool is blocked via /tools/invoke
      return [];
    }
    throw err;
  }
}

// ── Health / Status ──────────────────────────────────────────────
export interface HealthSnapshot {
  ok: boolean;
  ts: number;
  durationMs: number;
  agents?: any[];
  eventLoop?: any;
  channels?: Record<string, any>;
  heartbeatSeconds?: number;
  defaultAgentId?: string;
}

export async function getHealth(env: Env): Promise<HealthSnapshot> {
  try {
    // session_status returns markdown text, not structured JSON.
    // We use it as a lightweight health probe.
    const result = await invokeOpenClaw(env, "session_status", {});
    const text = extractText(result);
    // Parse what we can from the markdown
    const gatewayVersion = text?.match(/OpenClaw\s+([\d.]+)/)?.[1] ?? "unknown";
    const model = text?.match(/Model:\s+(.+)/)?.[1]?.trim() ?? "unknown";
    return {
      ok: true,
      ts: Date.now(),
      durationMs: 0,
      defaultAgentId: "main",
      // Store parsed fields for downstream use
      agents: [{ id: "main", model }],
    };
  } catch (err: any) {
    if (err.message?.includes("Tool not available") || err.message?.includes("not_found")) {
      return { ok: true, ts: Date.now(), durationMs: 0 };
    }
    throw err;
  }
}

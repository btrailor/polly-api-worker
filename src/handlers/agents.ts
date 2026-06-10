import { listAgents, type Env } from "../lib/openclaw-client";

/**
 * Maps agent status based on activity patterns.
 * Since agents_list doesn't have a native status field, we infer:
 * - "active" = configured agents that are part of the runtime
 * - "idle" = configured but not currently running
 * - "offline" = not configured / not found
 */
function inferAgentStatus(agent: { id: string; configured?: boolean; name?: string }): "running" | "idle" | "offline" {
  // The main agent is always active when the gateway is up
  if (agent.id === "main") return "running";

  // If not configured, it's offline
  if (agent.configured === false) return "offline";

  // Otherwise idle (configured but may not have an active session)
  return "idle";
}

export async function AgentStatusHandler(request: Request, env: Env): Promise<Response> {
  try {
    const agents = await listAgents(env);

    const normalized = agents.map((a) => ({
      id: a.id,
      name: a.name || a.id,
      emoji: "🤖",
      status: inferAgentStatus(a),
      model: a.model || "unknown",
      workspace: null,
      bindings: 0,
      isDefault: a.id === "main",
    }));

    return new Response(JSON.stringify({ agents: normalized }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err: any) {
    console.error("AgentStatusHandler error:", err);
    return new Response(
      JSON.stringify({ error: err.message || "Unknown error" }),
      { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
    );
  }
}

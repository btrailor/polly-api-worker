import { listAgents, listSessions, getHealth, type Env } from "../lib/openclaw-client";

export async function AttentionHandler(request: Request, env: Env): Promise<Response> {
  const items: any[] = [];
  
  try {
    // Check for agents with issues
    const agents = await listAgents(env);
    const offlineAgents = agents.filter((a: any) => a.configured === false);
    
    if (offlineAgents.length > 0) {
      items.push({
        id: "agents-offline",
        title: `${offlineAgents.length} agents offline`,
        description: `${offlineAgents.map((a: any) => a.name || a.id).join(", ")} are not configured`,
        domain: "agents",
        severity: offlineAgents.length > 5 ? "high" : "medium",
        ageMinutes: 0,
        source: "agent-status",
        actionable: true,
        action: "Check agent configuration",
      });
    }
    
    // Check for high-cost alerts
    const sessions = await listSessions(env, 10);
    const highTokenSessions = sessions.filter((s: any) => (s.totalTokens || 0) > 50000);
    
    if (highTokenSessions.length > 0) {
      items.push({
        id: "high-tokens",
        title: `${highTokenSessions.length} high-token sessions`,
        description: `Sessions using >50k tokens detected`,
        domain: "infrastructure",
        severity: "medium",
        ageMinutes: 0,
        source: "cost-tracker",
        actionable: false,
      });
    }
    
    // Check system health
    const health = await getHealth(env);
    if (!health.ok) {
      items.push({
        id: "health-check",
        title: "System health check failed",
        description: "Gateway or components reporting issues",
        domain: "infrastructure",
        severity: "critical",
        ageMinutes: 0,
        source: "system-monitor",
        actionable: true,
        action: "Check gateway logs",
      });
    }
    
  } catch (err: any) {
    console.error("AttentionHandler error:", err);
    // Return empty items on error rather than fake data
  }

  return new Response(JSON.stringify({ items, generatedAt: new Date().toISOString() }), {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

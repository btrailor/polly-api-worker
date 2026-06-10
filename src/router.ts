import { AgentStatusHandler } from "./handlers/agents";
import { CostsHandler } from "./handlers/costs";
import { CronsHandler } from "./handlers/crons";
import { RoutinesHandler } from "./handlers/routines";
import { SystemHandler } from "./handlers/system";
import { MessagesHandler } from "./handlers/messages";
import { ProjectsHandler } from "./handlers/projects";
import { VaultHandler } from "./handlers/vault";
import { AttentionHandler } from "./handlers/attention";
import { CalendarHandler } from "./handlers/calendar";

export interface Env {
  OPENCLAW_API_KEY?: string;
  OPENCLAW_URL?: string;
  OPENCLAW_TOKEN?: string;
}

// Re-export for handler use
export type { Env };

export class Router {
  private env: Env;

  constructor(env: Env) {
    this.env = env;
  }

  async handle(request: Request): Promise<Response> {
    // CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    
    // Log request
    console.log(`[${request.method}] ${path} - ${request.headers.get("user-agent")?.split(" ")[0] || "unknown"}`);

    try {
      switch (path) {
        case "/api/agents":
          return await AgentStatusHandler(request, this.env);
        case "/api/costs":
          return await CostsHandler(request, this.env);
        case "/api/crons":
          return await CronsHandler(request, this.env);
        case "/api/routines":
          return await RoutinesHandler(request, this.env);
        case "/api/system":
          return await SystemHandler(request, this.env);
        case "/api/messages":
          return await MessagesHandler(request, this.env);
        case "/api/projects":
          return await ProjectsHandler(request, this.env);
        case "/api/vault":
          return await VaultHandler(request, this.env);
        case "/api/attention":
          return await AttentionHandler(request, this.env);
        case "/api/calendar":
          return await CalendarHandler(request, this.env);
        case "/api/health":
          return new Response(JSON.stringify({ status: "ok", timestamp: new Date().toISOString() }), {
            headers: { "Content-Type": "application/json" },
          });
        default:
          return new Response(JSON.stringify({ error: "Not found" }), {
            status: 404,
            headers: { "Content-Type": "application/json" },
          });
      }
    } catch (err) {
      return new Response(JSON.stringify({ error: String(err) }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }
}

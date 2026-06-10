import { Router } from "./router";

export interface Env {
  OPENCLAW_API_KEY?: string;
  OPENCLAW_URL?: string;
  OPENCLAW_TOKEN?: string;
}

// Re-export for handler use
export type { Env };

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const router = new Router(env);
    return router.handle(request);
  },
};

import { listSessions, type Env } from "../lib/openclaw-client";

export async function MessagesHandler(request: Request, env: Env): Promise<Response> {
  try {
    const sessions = await listSessions(env, 10);

    const messages = sessions.map((s) => ({
      id: s.sessionId || s.key,
      agentId: s.agentId || "unknown",
      status: s.status || "unknown",
      model: s.model || "unknown",
      tokens: s.totalTokens ?? 0,
      updatedAt: s.updatedAt ? new Date(s.updatedAt).toISOString() : new Date().toISOString(),
    }));

    return new Response(JSON.stringify({ messages }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err: any) {
    console.error("MessagesHandler error:", err);
    return new Response(
      JSON.stringify({ error: err.message || "Unknown error" }),
      { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
    );
  }
}

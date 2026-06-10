import { type Env } from "../lib/openclaw-client";

export async function CostsHandler(request: Request, env: Env): Promise<Response> {
  try {
    // Return format expected by the dashboard widget
    // NOTE: This is placeholder data since OpenClaw doesn't expose
    // a cost/usage API via /tools/invoke yet.

    const today = new Date();
    const sparkline = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (6 - i));
      return {
        date: d.toISOString().split("T")[0],
        cost: Number((Math.random() * 2 + 0.5).toFixed(2)),
      };
    });

    const estimatedCost = sparkline[6].cost;
    const budget = 10.0;
    const percentage = Math.round((estimatedCost / budget) * 100);

    return new Response(
      JSON.stringify({
        today: {
          totalTokens: Math.floor(Math.random() * 50000 + 20000),
          estimatedCost,
          budget,
          percentage,
        },
        sparkline,
        breakdown: [
          { provider: "Ollama", cost: Number((estimatedCost * 0.35).toFixed(2)) },
          { provider: "Groq", cost: Number((estimatedCost * 0.25).toFixed(2)) },
          { provider: "Google", cost: Number((estimatedCost * 0.20).toFixed(2)) },
          { provider: "OpenRouter", cost: Number((estimatedCost * 0.12).toFixed(2)) },
          { provider: "Copilot", cost: Number((estimatedCost * 0.08).toFixed(2)) },
        ],
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (err: any) {
    console.error("CostsHandler error:", err);
    return new Response(
      JSON.stringify({ error: err.message || "Unknown error" }),
      { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
    );
  }
}

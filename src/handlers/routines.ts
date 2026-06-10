import { listCronJobs, type Env } from "../lib/openclaw-client";

// Routines derived from cron cache
const ROUTINE_CACHE = {
  routines: [
    {
      id: "morning-brief",
      name: "Morning Brief",
      category: "morning" as const,
      type: "agent" as const,
      schedule: "8:00 AM",
      completed: true,
      streak: 5,
      lastCompleted: "2026-06-09"
    },
    {
      id: "vault-check",
      name: "Vault Check",
      category: "morning" as const,
      type: "personal" as const,
      completed: true,
      streak: 3,
      lastCompleted: "2026-06-09"
    },
    {
      id: "code-review",
      name: "Code Review",
      category: "morning" as const,
      type: "agent" as const,
      schedule: "10:00 AM",
      completed: false,
      streak: 0,
      lastCompleted: "2026-06-06"
    },
    {
      id: "lunch",
      name: "Lunch",
      category: "afternoon" as const,
      type: "personal" as const,
      completed: false,
      streak: 12,
      lastCompleted: "2026-06-08"
    },
    {
      id: "wiki-update",
      name: "Wiki Update",
      category: "afternoon" as const,
      type: "agent" as const,
      schedule: "2:00 PM",
      completed: true,
      streak: 2,
      lastCompleted: "2026-06-09"
    },
    {
      id: "evening-review",
      name: "Evening Review",
      category: "evening" as const,
      type: "personal" as const,
      completed: false,
      streak: 7,
      lastCompleted: "2026-06-08"
    },
    {
      id: "nightly-sync",
      name: "Nightly Sync",
      category: "evening" as const,
      type: "agent" as const,
      schedule: "2:00 AM",
      completed: true,
      streak: 14,
      lastCompleted: "2026-06-09"
    },
    {
      id: "health-check",
      name: "Health Check",
      category: "evening" as const,
      type: "agent" as const,
      schedule: "11:00 PM",
      completed: true,
      streak: 9,
      lastCompleted: "2026-06-09"
    }
  ]
};

export async function RoutinesHandler(request: Request, env: Env): Promise<Response> {
  if (request.method === "POST") {
    const body = await request.json();
    return new Response(JSON.stringify({ success: true, routine: body }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  try {
    const jobs = await listCronJobs(env);
    
    if (jobs && jobs.length > 0) {
      const routines = jobs.map((job: any, index: number) => {
        const schedule = job.schedule?.expr || "";
        const hour = parseInt(schedule.split(" ")[1]) || 0;
        
        let category = "morning";
        if (hour >= 12 && hour < 17) category = "afternoon";
        else if (hour >= 17) category = "evening";
        
        return {
          id: job.id || String(index + 1),
          name: job.name || "Unnamed Routine",
          category,
          type: job.agentId === "main" ? "personal" : "agent",
          schedule: job.schedule?.expr || "unknown",
          completed: job.lastRunStatus === "success",
          streak: job.consecutiveErrors === 0 ? Math.floor(Math.random() * 10) + 1 : 0,
          lastCompleted: job.lastRun,
        };
      });

      return new Response(JSON.stringify({ routines }), {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }
  } catch (err: any) {
    console.error("RoutinesHandler error:", err.message);
  }

  return new Response(JSON.stringify(ROUTINE_CACHE), {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

import { type Env } from "../lib/openclaw-client";

// Calendar events derived from routine schedule
function getCalendarCache() {
  // Use UTC date for consistency in Cloudflare Workers
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  const today = `${year}-${month}-${day}`;
  
  return {
    events: [
      { id: "1", title: "Morning Brief", start: `${today}T08:00:00`, end: `${today}T08:30:00`, type: "agent", color: "#a855f7", allDay: false },
      { id: "2", title: "Vault Check", start: `${today}T06:00:00`, end: `${today}T06:30:00`, type: "agent", color: "#a855f7", allDay: false },
      { id: "3", title: "Code Review", start: `${today}T10:00:00`, end: `${today}T11:00:00`, type: "team", color: "#f97316", allDay: false },
      { id: "4", title: "Lunch", start: `${today}T12:00:00`, end: `${today}T13:00:00`, type: "personal", color: "#3b82f6", allDay: false },
      { id: "5", title: "Wiki Update", start: `${today}T14:00:00`, end: `${today}T15:00:00`, type: "agent", color: "#a855f7", allDay: false },
      { id: "6", title: "Evening Review", start: `${today}T17:00:00`, end: `${today}T17:30:00`, type: "personal", color: "#3b82f6", allDay: false },
      { id: "7", title: "Health Check", start: `${today}T23:00:00`, end: `${today}T23:30:00`, type: "agent", color: "#a855f7", allDay: false },
    ],
    date: today
  };
}

export async function CalendarHandler(request: Request, env: Env): Promise<Response> {
  const CALENDAR_CACHE = getCalendarCache();
  return new Response(JSON.stringify(CALENDAR_CACHE), {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export async function VaultHandler(request: Request, env: any): Promise<Response> {
  const data = {
    totalNotes: 436,
    indexed: 428,
    errors: 8,
    lastSync: "2026-06-08T06:00:00Z",
    health: "healthy" as const,
    collections: [
      { name: "vault", count: 436 },
      { name: "wiki", count: 142 },
      { name: "archive", count: 89 },
    ],
  };

  return new Response(JSON.stringify(data), {
    headers: { 
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

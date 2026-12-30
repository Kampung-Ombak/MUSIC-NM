// MUSIC NM — SunoAPI.org callback acknowledgement worker
// This endpoint does not store API keys, callback payloads, or generated audio.
// MUSIC NM retrieves the result separately through SunoAPI.org record-info polling.
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== "/callback") {
      return new Response("Not found", { status: 404 });
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { Allow: "POST" },
      });
    }
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return new Response("Expected application/json", { status: 415 });
    }
    try {
      const payload = await request.json();
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return new Response("Invalid callback payload", { status: 400 });
      }
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    } catch {
      return new Response("Invalid JSON", { status: 400 });
    }
  },
};

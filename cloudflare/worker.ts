export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  PROPERTY_MEDIA: R2Bucket;
  PRIVATE_DOCUMENTS: R2Bucket;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/v1/health") {
      try {
        await env.DB.prepare("SELECT 1 AS ok").first();
        return Response.json({
          status: "HEALTHY",
          service: "TrustNest Cloudflare API (migration scaffold)",
          database: "connected",
          propertyMedia: Boolean(env.PROPERTY_MEDIA),
          privateDocuments: Boolean(env.PRIVATE_DOCUMENTS),
          apiMigration: "in-progress",
          timestamp: new Date().toISOString()
        }, {
          headers: { "Cache-Control": "no-store" }
        });
      } catch {
        return Response.json({
          status: "DEGRADED",
          service: "TrustNest Cloudflare API (migration scaffold)",
          database: "unavailable"
        }, { status: 503, headers: { "Cache-Control": "no-store" } });
      }
    }

    if (url.pathname.startsWith("/api/v1/")) {
      return Response.json({
        error: "API_MIGRATION_IN_PROGRESS",
        message: "This endpoint is not enabled on the Cloudflare backend yet."
      }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }

    return env.ASSETS.fetch(request);
  }
} satisfies ExportedHandler<Env>;

import "dotenv/config";

import { randomUUID } from "node:crypto";
import Fastify, { type FastifyReply, type FastifyRequest } from "fastify";
import { PrismaClient, type AppRole } from "@prisma/client";

const prisma = process.env.DATABASE_URL ? new PrismaClient() : null;
const supabaseUrl = process.env.SUPABASE_URL?.replace(/\\/$/, "");
const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? "info",
    redact: ["req.headers.authorization", "req.headers.cookie"]
  },
  requestIdHeader: "x-request-id",
  genReqId: () => randomUUID()
});

type AuthenticatedUser = {
  id: string;
  email: string | null;
  role: AppRole;
};

type SupabaseUserResponse = {
  id?: unknown;
  email?: unknown;
};

app.addHook("onClose", async () => {
  if (prisma) await prisma.$disconnect();
});

async function resolveAuthenticatedUser(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<AuthenticatedUser | null> {
  const authorization = request.headers.authorization;
  const tokenMatch = typeof authorization === "string"
    ? authorization.match(/^Bearer\\s+(.+)$/i)
    : null;

  if (!tokenMatch) {
    await reply.code(401).send({ error: "authentication_required" });
    return null;
  }

  if (!supabaseUrl || !supabasePublishableKey) {
    await reply.code(503).send({ error: "authentication_not_configured" });
    return null;
  }

  if (!prisma) {
    await reply.code(503).send({ error: "database_not_configured" });
    return null;
  }

  try {
    // Ask Supabase Auth to validate the access token; never trust decoded client claims.
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: supabasePublishableKey,
        authorization: `Bearer ${tokenMatch[1]}`
      },
      signal: AbortSignal.timeout(5_000)
    });

    if (response.status === 401 || response.status === 403) {
      await reply.code(401).send({ error: "invalid_or_expired_session" });
      return null;
    }

    if (!response.ok) {
      app.log.warn({ statusCode: response.status }, "Supabase Auth validation unavailable");
      await reply.code(503).send({ error: "authentication_provider_unavailable" });
      return null;
    }

    const user = await response.json() as SupabaseUserResponse;
    if (typeof user.id !== "string") {
      await reply.code(401).send({ error: "invalid_authentication_response" });
      return null;
    }

    // A first-seen identity receives USER. Existing roles are never overwritten here.
    const profile = await prisma.userProfile.upsert({
      where: { authUserId: user.id },
      create: { authUserId: user.id, role: "USER" },
      update: {}
    });

    return {
      id: user.id,
      email: typeof user.email === "string" ? user.email : null,
      role: profile.role
    };
  } catch (error) {
    app.log.warn({ err: error }, "Authentication request failed");
    await reply.code(503).send({ error: "authentication_temporarily_unavailable" });
    return null;
  }
}

app.get("/health", async () => ({
  status: "ok",
  service: "plata-api",
  version: "0.3.0",
  timestamp: new Date().toISOString()
}));

app.get("/ready", async (_request, reply) => {
  if (!prisma) {
    return reply.code(503).send({
      status: "not_ready",
      dependencies: { database: "not_configured" }
    });
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return { status: "ready", dependencies: { database: "connected" } };
  } catch (error) {
    app.log.error({ err: error }, "Database readiness check failed");
    return reply.code(503).send({
      status: "not_ready",
      dependencies: { database: "unavailable" }
    });
  }
});

// Read-only registry endpoint. Asset creation and issuance are intentionally not exposed yet.
app.get("/v1/assets", async (_request, reply) => {
  if (!prisma) {
    return reply.code(503).send({ error: "database_not_configured" });
  }

  try {
    const assets = await prisma.asset.findMany({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        slug: true,
        name: true,
        symbol: true,
        assetClass: true,
        description: true,
        createdAt: true
      }
    });

    return { data: assets, pagination: { limit: 100, returned: assets.length } };
  } catch (error) {
    app.log.error({ err: error }, "Asset registry query failed");
    return reply.code(503).send({ error: "asset_registry_unavailable" });
  }
});

app.get("/v1/me", async (request, reply) => {
  const user = await resolveAuthenticatedUser(request, reply);
  if (!user) return;
  return { data: user };
});

app.get("/v1/admin/access-check", async (request, reply) => {
  const user = await resolveAuthenticatedUser(request, reply);
  if (!user) return;

  if (user.role !== "ADMIN") {
    return reply.code(403).send({ error: "insufficient_permissions" });
  }

  return { data: { access: "granted", role: user.role } };
});

const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? "0.0.0.0";

async function start(): Promise<void> {
  try {
    await app.listen({ port, host });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

void start();

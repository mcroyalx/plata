import "dotenv/config";

import { randomUUID } from "node:crypto";
import Fastify from "fastify";
import { PrismaClient } from "@prisma/client";

const prisma = process.env.DATABASE_URL ? new PrismaClient() : null;

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? "info",
    redact: ["req.headers.authorization", "req.headers.cookie"]
  },
  requestIdHeader: "x-request-id",
  genReqId: () => randomUUID()
});

app.addHook("onClose", async () => {
  if (prisma) await prisma.$disconnect();
});

app.get("/health", async () => ({
  status: "ok",
  service: "plata-api",
  version: "0.2.0",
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
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        slug: true,
        name: true,
        symbol: true,
        assetClass: true,
        status: true,
        description: true,
        issuerName: true,
        jurisdiction: true,
        legalTermsUrl: true,
        transferRestricted: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return { data: assets, pagination: { limit: 100, returned: assets.length } };
  } catch (error) {
    app.log.error({ err: error }, "Asset registry query failed");
    return reply.code(503).send({ error: "asset_registry_unavailable" });
  }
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

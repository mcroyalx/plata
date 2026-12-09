import { randomUUID } from "node:crypto";
import Fastify from "fastify";

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? "info",
    redact: ["req.headers.authorization", "req.headers.cookie"]
  },
  requestIdHeader: "x-request-id",
  genReqId: () => randomUUID()
});

app.get("/health", async () => ({
  status: "ok",
  service: "plata-api",
  version: "0.1.0",
  timestamp: new Date().toISOString()
}));

app.get("/ready", async (_request, reply) => {
  // Extend this check when real dependencies (database, cache) are introduced.
  return reply.code(200).send({ status: "ready" });
});

const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? "0.0.0.0";

try {
  await app.listen({ port, host });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

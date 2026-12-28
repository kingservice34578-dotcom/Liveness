import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();
const port = Number(process.env.PORT || 4000);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: false }));
app.use(express.json({ limit: "32kb" }));
app.use(express.static("public"));

const plans = [
  { code: "WEEKLY", name: "7 days", days: 7, pricePkr: 1500 },
  { code: "MONTHLY", name: "1 month", days: 30, pricePkr: 3000 },
  { code: "YEARLY", name: "1 year", days: 365, pricePkr: 10000 }
];

function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_TOKEN;
  const supplied = req.header("authorization")?.replace(/^Bearer\\s+/i, "");
  if (!expected || !supplied || supplied !== expected) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/plans", (_req, res) => res.json({ plans }));

app.get("/api/admin/clients", requireAdmin, async (_req, res, next) => {
  try {
    const clients = await prisma.client.findMany({
      include: { subscriptions: { include: { payments: true }, orderBy: { createdAt: "desc" } } },
      orderBy: { createdAt: "desc" }
    });
    res.json({ clients });
  } catch (error) { next(error); }
});

app.post("/api/admin/clients", requireAdmin, async (req, res, next) => {
  try {
    const { name, clientCode, planCode } = req.body ?? {};
    const plan = plans.find((item) => item.code === planCode);
    if (!name?.trim() || !clientCode?.trim() || !plan) {
      return res.status(400).json({ error: "name, clientCode and a valid planCode are required" });
    }
    const client = await prisma.client.create({
      data: {
        name: name.trim(),
        clientCode: clientCode.trim(),
        subscriptions: { create: {
          planCode: plan.code, pricePkr: plan.pricePkr, status: "PENDING",
          payments: { create: { amountPkr: plan.pricePkr, status: "PENDING" } }
        } }
      },
      include: { subscriptions: { include: { payments: true } } }
    });
    res.status(201).json({ client, message: "Client created. Confirm payment before activation." });
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ error: "That client ID already exists" });
    next(error);
  }
});

app.post("/api/admin/payments/:paymentId/confirm", requireAdmin, async (req, res, next) => {
  try {
    const payment = await prisma.payment.findUnique({ where: { id: req.params.paymentId } });
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    if (payment.status === "CONFIRMED") return res.status(409).json({ error: "Payment already confirmed" });
    const now = new Date();
    const updated = await prisma.$transaction(async (tx) => {
      const confirmed = await tx.payment.update({
        where: { id: payment.id }, data: { status: "CONFIRMED", confirmedAt: now }
      });
      const subscription = await tx.subscription.findUnique({ where: { id: payment.subscriptionId } });
      const duration = plans.find((p) => p.code === subscription?.planCode)?.days;
      if (!duration) throw new Error("Unknown subscription plan");
      await tx.subscription.update({
        where: { id: subscription.id },
        data: { status: "ACTIVE", startsAt: now, expiresAt: new Date(now.getTime() + duration * 86400000) }
      });
      return confirmed;
    });
    res.json({ payment: updated, message: "Payment confirmed and subscription activated." });
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

const server = app.listen(port, "127.0.0.1", () => {
  console.log(`Liveness app running at http://localhost:${port}`);
  console.log("Admin dashboard: http://localhost:" + port + "/admin.html");
  console.log("Client photo page: http://localhost:" + port + "/selfie.html");
});

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

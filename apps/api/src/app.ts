import fs from "node:fs";
import path from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./env";
import { asyncHandler, errorHandler } from "./lib/middleware";
import { prisma } from "./lib/prisma";
import authRoutes from "./routes/auth";
import contractRoutes from "./routes/contracts";
import addressProofRoutes from "./routes/addressProof";
import customerRoutes from "./routes/customers";
import dashboardRoutes from "./routes/dashboard";
import employeeRoutes from "./routes/employees";
import motorcycleRoutes from "./routes/motorcycles";
import packageRoutes from "./routes/packages";
import planRoutes from "./routes/plans";
import publicRoutes from "./routes/public";
import reportRoutes from "./routes/reports";
import settingsRoutes from "./routes/settings";

export function createApp() {
  const app = express();
  if (env.NODE_ENV === "production") app.set("trust proxy", 1);

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors({ origin: env.APP_PUBLIC_URL, credentials: true }));
  app.use(express.json({ limit: "10mb" }));
  app.use(cookieParser());

  app.get(
    "/api/health",
    asyncHandler(async (_req, res) => {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ ok: true, service: "eletrorent", environment: env.APP_ENV });
    }),
  );

  app.use("/api/auth", authRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/reports", reportRoutes);
  app.use("/api/customers", customerRoutes);
  app.use("/api/motorcycles", motorcycleRoutes);
  app.use("/api/packages", packageRoutes);
  app.use("/api/plans", planRoutes);
  app.use("/api/contracts", contractRoutes);
  app.use("/api/address-proof", addressProofRoutes);
  app.use("/api/employees", employeeRoutes);
  app.use("/api/settings", settingsRoutes);
  app.use("/api/public", publicRoutes);

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Recurso não encontrado." } });
  });

  const webDist = path.resolve(__dirname, "../../web/dist");
  const indexFile = path.join(webDist, "index.html");
  if (fs.existsSync(indexFile)) {
    app.use(express.static(webDist));
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        next();
        return;
      }
      res.sendFile(indexFile, (error) => {
        if (error) next(error);
      });
    });
  }

  app.use(errorHandler);
  return app;
}

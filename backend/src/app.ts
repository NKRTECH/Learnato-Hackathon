import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import { StatusCodes } from "http-status-codes";
import { ZodError } from "zod";

import { env } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { router } from "./routes/index.js";
import { HttpError, ValidationError } from "./errors/http-error.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_ORIGIN ?? "*",
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req: Request, res: Response) => {
  res.status(StatusCodes.OK).json({ status: "ok" });
});

app.use("/api", router);

app.use((req: Request, res: Response) => {
  res.status(StatusCodes.NOT_FOUND).json({
    error: "NotFoundError",
    message: `Route ${req.method} ${req.path} not found`
  });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.code, message: err.message, details: err.details });
    return;
  }

  if (err instanceof ZodError) {
    const zodError = err as ZodError;
    const details = zodError.flatten();
    const validationError = new ValidationError("Validation failed", { details });

    res.status(validationError.status).json({
      error: validationError.code,
      message: validationError.message,
      details: validationError.details
    });
    return;
  }

  const fallbackError = err instanceof Error ? err : new Error("Unknown error");
  logger.error({ err: fallbackError }, "Unhandled error");
  res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    error: "InternalServerError",
    message: fallbackError.message
  });
});

export { app };

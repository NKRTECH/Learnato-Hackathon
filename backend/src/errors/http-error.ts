import { StatusCodes } from "http-status-codes";

interface ErrorMeta {
  code?: string;
  details?: unknown;
}

export class HttpError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, message: string, meta: ErrorMeta = {}) {
    super(message);
    this.status = status;
    this.code = meta.code ?? "HTTP_ERROR";
    this.details = meta.details;
  }
}

export class NotFoundError extends HttpError {
  constructor(message = "Resource not found", meta: ErrorMeta = {}) {
    super(StatusCodes.NOT_FOUND, message, { ...meta, code: meta.code ?? "NOT_FOUND" });
  }
}

export class ValidationError extends HttpError {
  constructor(message = "Validation failed", meta: ErrorMeta = {}) {
    super(StatusCodes.BAD_REQUEST, message, { ...meta, code: meta.code ?? "VALIDATION_ERROR" });
  }
}

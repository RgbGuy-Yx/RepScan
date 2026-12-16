import { AsyncLocalStorage } from "node:async_hooks";
import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const requestIdStorage = new AsyncLocalStorage<string>();

/**
 * Return the correlation request ID bound to the current async execution context.
 */
export function getRequestId(): string {
  return requestIdStorage.getStore() ?? "-";
}

/**
 * Bind an incoming X-Request-Id (or generate a fresh 12-char ID) for cross-service tracing.
 */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.header("x-request-id")?.trim();
  const requestId = incoming && incoming.length <= 64 ? incoming : crypto.randomUUID().slice(0, 12);

  res.setHeader("X-Request-Id", requestId);
  requestIdStorage.run(requestId, next);
}

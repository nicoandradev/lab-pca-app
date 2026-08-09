import type { NextFunction, Request, Response } from 'express';
import { ApiError, fail } from '../lib/http.js';
import { logger } from '../lib/logger.js';

export function notFound(_req: Request, res: Response) {
  return fail(res, 404, 'NOT_FOUND', 'Recurso no encontrado.');
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    return fail(res, err.status, err.code, err.message);
  }

  logger.error('Error no controlado', {
    path: req.path,
    method: req.method,
    err: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
  });

  return fail(res, 500, 'INTERNAL_ERROR', 'Error interno del servidor.');
}

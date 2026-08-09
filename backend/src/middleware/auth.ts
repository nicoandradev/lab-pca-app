import type { NextFunction, Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '../lib/config.js';
import { fail } from '../lib/http.js';

export interface AuthedRequest extends Request {
  userId?: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
}

export function signToken(payload: JwtPayload): string {
  // El cast es necesario: jwtExpiresIn viene de una env var (string),
  // pero los tipos esperan el literal template de `ms` ("7d", "1h", …).
  const options: SignOptions = { expiresIn: config.jwtExpiresIn as SignOptions['expiresIn'] };
  return jwt.sign(payload, config.jwtSecret, options);
}

/**
 * Auth por JWT en el header Authorization.
 * Sin estado en memoria a propósito: cualquier réplica atiende cualquier request,
 * que es lo que permite escalar horizontal sin session affinity.
 */
export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ')) {
    return fail(res, 401, 'UNAUTHORIZED', 'Falta el token de autenticación.');
  }

  try {
    const decoded = jwt.verify(header.slice(7), config.jwtSecret) as JwtPayload;
    req.userId = decoded.sub;
    return next();
  } catch {
    return fail(res, 401, 'INVALID_TOKEN', 'El token es inválido o expiró.');
  }
}

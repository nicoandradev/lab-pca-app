import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { fail } from '../lib/http.js';
import { logger } from '../lib/logger.js';
import { prisma } from '../lib/prisma.js';
import { signToken } from '../middleware/auth.js';

export const authRouter = Router();

const credentialsSchema = z.object({
  email: z.string().email('Email inválido.'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
});

authRouter.post('/register', async (req, res, next) => {
  try {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      return fail(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0].message);
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return fail(res, 409, 'EMAIL_TAKEN', 'Ese email ya está registrado.');
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await prisma.user.create({
      data: { email, passwordHash },
      select: { id: true, email: true, createdAt: true },
    });

    logger.info('Usuario registrado', { userId: user.id });
    return res.status(201).json({
      token: signToken({ sub: user.id, email: user.email }),
      user,
    });
  } catch (err) {
    return next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      return fail(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0].message);
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    // Mismo mensaje para usuario inexistente y contraseña mala:
    // no filtrar qué emails existen.
    const ok = user ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;
    if (!user || !ok) {
      return fail(res, 401, 'INVALID_CREDENTIALS', 'Email o contraseña incorrectos.');
    }

    return res.json({
      token: signToken({ sub: user.id, email: user.email }),
      user: { id: user.id, email: user.email, createdAt: user.createdAt },
    });
  } catch (err) {
    return next(err);
  }
});

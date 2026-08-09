import { Router } from 'express';
import { z } from 'zod';
import { fail } from '../lib/http.js';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthedRequest } from '../middleware/auth.js';

export const todosRouter = Router();

todosRouter.use(requireAuth);

const createSchema = z.object({
  title: z.string().trim().min(1, 'El título no puede estar vacío.').max(500),
});

const updateSchema = z
  .object({
    title: z.string().trim().min(1).max(500).optional(),
    done: z.boolean().optional(),
  })
  .refine((data) => data.title !== undefined || data.done !== undefined, {
    message: 'Nada que actualizar.',
  });

todosRouter.get('/', async (req: AuthedRequest, res, next) => {
  try {
    const todos = await prisma.todo.findMany({
      where: { userId: req.userId },
      orderBy: [{ done: 'asc' }, { createdAt: 'desc' }],
    });
    return res.json(todos);
  } catch (err) {
    return next(err);
  }
});

todosRouter.post('/', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      return fail(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0].message);
    }

    const todo = await prisma.todo.create({
      data: { title: parsed.data.title, userId: req.userId! },
    });
    return res.status(201).json(todo);
  } catch (err) {
    return next(err);
  }
});

todosRouter.patch('/:id', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      return fail(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0].message);
    }

    // updateMany filtrando por userId evita el IDOR: no se puede tocar
    // un todo ajeno aunque se adivine el id.
    const result = await prisma.todo.updateMany({
      where: { id: req.params.id, userId: req.userId },
      data: parsed.data,
    });

    if (result.count === 0) {
      return fail(res, 404, 'NOT_FOUND', 'Tarea no encontrada.');
    }

    const todo = await prisma.todo.findUnique({ where: { id: req.params.id } });
    return res.json(todo);
  } catch (err) {
    return next(err);
  }
});

todosRouter.delete('/:id', async (req: AuthedRequest, res, next) => {
  try {
    const result = await prisma.todo.deleteMany({
      where: { id: req.params.id, userId: req.userId },
    });

    if (result.count === 0) {
      return fail(res, 404, 'NOT_FOUND', 'Tarea no encontrada.');
    }

    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

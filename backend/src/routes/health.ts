import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const healthRouter = Router();

/**
 * Liveness: ¿el proceso está vivo? No toca dependencias.
 * Si esto falla, el orquestador debe reiniciar el contenedor.
 */
healthRouter.get('/healthz', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

/**
 * Readiness: ¿puede atender tráfico? Verifica la DB.
 * Si esto falla, el orquestador saca la réplica del balanceador
 * pero NO la reinicia — la DB puede estar volviendo sola.
 *
 * Separar liveness de readiness es la diferencia entre un rolling update
 * limpio y una cascada de reinicios. Pregunta recurrente del PCA.
 */
healthRouter.get('/readyz', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ready' });
  } catch {
    res.status(503).json({ status: 'not-ready', reason: 'database-unreachable' });
  }
});

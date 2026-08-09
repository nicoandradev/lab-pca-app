import cors from 'cors';
import express from 'express';
import { config } from './lib/config.js';
import { logger } from './lib/logger.js';
import { prisma } from './lib/prisma.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { authRouter } from './routes/auth.js';
import { healthRouter } from './routes/health.js';
import { todosRouter } from './routes/todos.js';

const app = express();

app.disable('x-powered-by');
// Detrás de Cloud Run / GKE Ingress / GLB siempre hay un proxy.
// Sin esto, req.ip y req.protocol mienten.
app.set('trust proxy', true);

app.use(express.json({ limit: '100kb' }));
app.use(
  cors({
    origin: config.corsOrigins.includes('*') ? true : config.corsOrigins,
    credentials: false,
  }),
);

app.use(healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/todos', todosRouter);

app.use(notFound);
app.use(errorHandler);

const server = app.listen(config.port, () => {
  logger.info('Servidor arriba', { port: config.port, env: config.nodeEnv });
});

/**
 * Shutdown ordenado. Cloud Run y Kubernetes mandan SIGTERM y dan
 * un plazo antes del SIGKILL. Cerrar bien evita requests cortados
 * a mitad durante cada deploy.
 */
async function shutdown(signal: string) {
  logger.info('Cerrando', { signal });
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

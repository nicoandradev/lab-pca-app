/**
 * Toda la configuración viene de variables de entorno.
 * El mismo artefacto tiene que correr en local, Cloud Run, GKE y App Engine
 * sin recompilar. Cualquier constante hardcodeada rompe esa premisa.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno requerida: ${name}`);
  }
  return value;
}

export const config = {
  // Cloud Run y App Engine inyectan PORT. No asumir 8080 fijo.
  port: Number(process.env.PORT ?? 8080),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  nodeEnv: process.env.NODE_ENV ?? 'development',
} as const;

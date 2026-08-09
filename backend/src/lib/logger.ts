/**
 * Logs estructurados en JSON a stdout.
 * Cloud Logging parsea JSON automáticamente y respeta el campo `severity`,
 * así que esto da logs consultables sin agente ni librería extra.
 */

type Severity = 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR';

function emit(severity: Severity, message: string, fields: Record<string, unknown> = {}) {
  const entry = {
    severity,
    message,
    timestamp: new Date().toISOString(),
    ...fields,
  };
  const line = JSON.stringify(entry);
  if (severity === 'ERROR' || severity === 'WARNING') {
    process.stderr.write(line + '\n');
  } else {
    process.stdout.write(line + '\n');
  }
}

export const logger = {
  debug: (message: string, fields?: Record<string, unknown>) => emit('DEBUG', message, fields),
  info: (message: string, fields?: Record<string, unknown>) => emit('INFO', message, fields),
  warn: (message: string, fields?: Record<string, unknown>) => emit('WARNING', message, fields),
  error: (message: string, fields?: Record<string, unknown>) => emit('ERROR', message, fields),
};

# Experimentos de despliegue

La misma app, desplegada de formas distintas. Cada experimento responde una pregunta concreta de la cola. Ninguno se hace "porque sí".

Regla: la hipótesis se escribe **antes** de aplicar el Terraform. Sin eso, el cerebro racionaliza cualquier resultado a posteriori y no se aprende nada.

---

## 01 — Cloud Run + Cloud SQL

**Pregunta:** ¿cuánto cuesta realmente el escalado a cero, y cómo se conecta un servicio serverless a una DB privada?

Qué medir: cold start con y sin min-instances, latencia p50/p95, conexión vía conector serverless VPC contra socket unix, comportamiento del connection pool de Prisma cuando el número de instancias sube.

Trampa esperada: cada instancia abre su propio pool. Cloud SQL tiene un límite de conexiones. Ahí está el problema real.

## 02 — GKE Autopilot + Cloud SQL Proxy sidecar

**Pregunta:** ¿qué pasa en un rolling update si liveness y readiness apuntan al mismo endpoint?

Qué medir: requests perdidos durante el deploy con probes bien y mal configuradas, efecto de `requests`/`limits` en el scheduling de Autopilot, Workload Identity vs. key de service account.

Aquí es donde el `/healthz` y `/readyz` separados del backend se ganan el sueldo.

## 03 — App Engine Standard vs Flex

**Pregunta:** ¿cuándo App Engine sigue siendo la respuesta correcta en el examen?

Qué medir: tiempo de deploy, límites de runtime, costo en reposo, qué se pierde respecto a Cloud Run.

## 04 — Frontend en GCS + Cloud CDN, backend en Cloud Run

**Pregunta:** ¿cómo se parte una app en estáticos y API sin romper el mismo origen?

Qué medir: configuración del backend bucket, CORS, invalidación de caché tras un deploy, costo de egress vs. servir desde el contenedor.

## 05 — Multi-región con Global Load Balancer

**Pregunta:** ¿qué cuesta de verdad la alta disponibilidad multi-región?

Qué medir: failover real (apagando una región a mano), latencia desde distintos puntos, replicación de Cloud SQL, costo mensual proyectado.

---

## Ejercicio transversal: migrar el state de Terraform a GCS

El bootstrap arranca con state local porque el bucket todavía no existe. Migrarlo a un backend GCS después del primer apply es en sí mismo un tema de examen (locking, versionado, quién puede leer el state y por qué importa).

Hacerlo en la semana 2, no antes.

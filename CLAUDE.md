# lab-pca-app

App deliberadamente simple (login + todo list) que existe con un solo propósito: **ser desplegada de formas distintas en GCP** para preparar la certificación Professional Cloud Architect.

La app no es el proyecto. El proyecto es la comparación entre arquitecturas de despliegue. Si alguna vez te ves agregando features a la app, estás procrastinando.

---

## Contexto: plan PCA de 6 semanas

**Examen:** Professional Cloud Architect (GCP), apuntado a la semana del **21 de septiembre de 2026**.
**Plan:** 10 de agosto – 20 de septiembre de 2026. Vive en Notion, base "Marca personal": ["Plan 6 semanas — Certificación PCA de GCP"](https://app.notion.com/p/3b6d66ee77a48129896cc01cd494be65)

**Restricción real de tiempo:** 45–60 min al día, seis días por semana, más un bloque de 2 h el sábado. ~33–35 horas totales. El diseño de este repo asume eso: cada sesión debe caber en 45 minutos.

**Checkpoint obligatorio: sábado 5 de septiembre de 2026.** Simulacro completo. Si da bajo 70%, la fecha del examen se mueve dos semanas. No se negocia con uno mismo.

### Método de aprendizaje

- **Un dominio activo a la vez**, en bloques de ~6 semanas. Nada en paralelo.
- **Cola de preguntas, no temario.** Las preguntas se generaron de una vez desde el exam guide oficial. La cola se rellena sola con cada pregunta de simulacro fallada y cada rotura del lab. Nunca se decide el día anterior qué estudiar — se saca lo siguiente de la cola.
- **Laboratorio desechable.** Proyecto GCP aislado `lab-pca`, budget USD 50 con alertas. Todo en Terraform, con `destroy` al final de cada sesión. **Nunca toca la infra de Veltis.**
- **Formato del "tomo del día"** (hábito de Notion): *creía X → probé Y → resultó Z*. Si no se puede escribir esa frase, no hubo aprendizaje. Es también la materia prima de los newsletters.

### Después del PCA

En orden: datos → AWS → negocios en paralelo.

---

## Reglas del repo

1. **La app se congela.** Login + todo list. No se agregan features. Los cambios permitidos son los que sirven para comparar despliegues (health checks, readiness probes, config por env vars, structured logging, etc.).
2. **Toda la infra es Terraform.** Nada creado a mano en la consola sobrevive. Si lo hiciste en la consola, o lo pasas a Terraform o no existe.
3. **`terraform destroy` al final de cada sesión.** Sin excepciones. El budget de USD 50 es el techo de todo el bloque de 6 semanas.
4. **Un experimento por carpeta.** Cada variante de despliegue vive en `terraform/experiments/<nombre>/` y tiene su propio `README.md` con la hipótesis y el resultado.
5. **Cada sesión deja un registro** en `docs/bitacora/YYYY-MM-DD.md` con el formato *creía / probé / resultó*.

---

## Arquitectura de la app

```
frontend/   React 18 + Vite + TypeScript. SPA. Consume la API por REST.
backend/    Node 20 + Express + TypeScript. Auth JWT, CRUD de todos.
            Prisma como ORM contra Postgres.
terraform/  Bootstrap del proyecto lab-pca + experimentos de despliegue.
docs/       Bitácora de sesiones y notas de comparación.
```

**Por qué este stack:** stateless en el backend (JWT, sin sesiones en memoria) para que escale horizontalmente sin trucos, y estado real en Postgres para que Cloud SQL, conexiones, IAM y networking sean problemas reales y no simulados. Es lo mínimo que hace interesante la comparación entre Cloud Run, GKE y App Engine.

### Modelo de datos

```
User  id, email (unique), passwordHash, createdAt
Todo  id, title, done, userId → User, createdAt, updatedAt
```

### Endpoints

```
POST   /api/auth/register   { email, password }        → { token, user }
POST   /api/auth/login      { email, password }        → { token, user }
GET    /api/todos                                      → Todo[]
POST   /api/todos           { title }                  → Todo
PATCH  /api/todos/:id       { title?, done? }          → Todo
DELETE /api/todos/:id                                  → 204
GET    /healthz                                        → 200 (liveness)
GET    /readyz                                         → 200 si la DB responde
```

`/healthz` y `/readyz` están separados a propósito: es la diferencia entre liveness y readiness probes en GKE, y una pregunta recurrente del examen.

---

## Comandos

```bash
# Local completo (Postgres + backend + frontend)
docker compose up --build

# Backend solo
cd backend && npm install && npx prisma migrate dev && npm run dev

# Frontend solo
cd frontend && npm install && npm run dev

# Infra
cd terraform && terraform init && terraform plan
cd terraform && terraform destroy   # ← al final de CADA sesión
```

---

## Experimentos de despliegue planificados

La misma app, desplegada de formas distintas. La comparación **es** el experimento.

| # | Variante | Qué se aprende |
|---|----------|----------------|
| 1 | Cloud Run + Cloud SQL (conector serverless VPC) | Cold starts, escalado a cero, conectividad privada a Cloud SQL |
| 2 | GKE Autopilot + Cloud SQL Proxy sidecar | Probes, requests/limits, Workload Identity |
| 3 | App Engine Flex vs Standard | Cuándo cada uno, límites reales |
| 4 | Frontend en GCS + Cloud CDN, backend en Cloud Run | Split de estáticos, CORS, cache invalidation |
| 5 | Multi-región con Global Load Balancer | Failover, latencia, costo |

Cada uno responde una pregunta concreta de la cola. Ninguno se hace "porque sí".

---

## Convenciones de código

- TypeScript en todo. `strict: true`.
- Config **siempre** por variables de entorno, nunca hardcodeada — el mismo artefacto tiene que correr en local y en cinco despliegues distintos.
- Logs estructurados en JSON a stdout (Cloud Logging los parsea solo).
- Sin secretos en el repo. `.env.example` documenta, `.env` se ignora.
- Errores de la API con forma consistente: `{ error: { code, message } }`.

## Contexto del autor

Nicolás Andrade — desarrollador (GKE, Node.js, Supabase/Postgres, digital signage), fundador de Veltis. Este repo alimenta contenido de LinkedIn y el newsletter en nicolasandrade.cl. Todo lo que se construye, se publica.

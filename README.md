# lab-pca-app

App de login + todo list. Existe para ser desplegada de formas distintas en GCP mientras preparo la certificación Professional Cloud Architect.

La app está congelada a propósito. **La comparación entre despliegues es el experimento; construir features no lo es.**

## Stack

- **Frontend** — React 18 + Vite + TypeScript, servido por nginx en producción
- **Backend** — Node 20 + Express + TypeScript, auth JWT, Prisma
- **DB** — Postgres (local con Docker, Cloud SQL en GCP)
- **Infra** — Terraform

## Arrancar en local

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

- Frontend: http://localhost:8081
- API: http://localhost:8080
- Postgres: `localhost:5432` (`labpca` / `labpca`)

Primera vez, crear la migración inicial:

```bash
cd backend
npm install
npx prisma migrate dev --name init
```

### Sin Docker

```bash
# terminal 1 — solo la DB
docker compose up db

# terminal 2
cd backend && npm install && npx prisma migrate dev && npm run dev

# terminal 3
cd frontend && npm install && npm run dev   # http://localhost:5173
```

## API

| Método | Ruta | Auth | Respuesta |
|--------|------|------|-----------|
| POST | `/api/auth/register` | — | `{ token, user }` |
| POST | `/api/auth/login` | — | `{ token, user }` |
| GET | `/api/todos` | Bearer | `Todo[]` |
| POST | `/api/todos` | Bearer | `Todo` |
| PATCH | `/api/todos/:id` | Bearer | `Todo` |
| DELETE | `/api/todos/:id` | Bearer | `204` |
| GET | `/healthz` | — | liveness |
| GET | `/readyz` | — | readiness (verifica DB) |

Errores siempre con la forma `{ error: { code, message } }`.

## Infra

Ver [`terraform/README.md`](terraform/README.md). Resumen: el bootstrap se corre una vez y crea el proyecto aislado con budget de USD 50; cada experimento de despliegue se aplica y **se destruye en la misma sesión**.

## Bitácora

Cada sesión deja un registro en `docs/bitacora/` con el formato *creía / probé / resultó*. Plantilla en [`docs/bitacora/PLANTILLA.md`](docs/bitacora/PLANTILLA.md).

---

Contexto completo del plan de estudio en [`CLAUDE.md`](CLAUDE.md).

# terraform/

## Bootstrap (una sola vez, al inicio del bloque)

```bash
cp terraform.tfvars.example terraform.tfvars   # rellenar billing_account
terraform init
terraform plan
terraform apply
```

Crea el proyecto `lab-pca-<sufijo>`, habilita APIs, deja un Artifact Registry y arma el budget de USD 50 con alertas al 50%, 90%, 100% y proyección.

**Esto NO se destruye entre sesiones.** Habilitar APIs tarda minutos y el registro de imágenes ahorra rebuilds. Lo que se destruye es lo de `experiments/`.

## Experimentos (cada sesión)

Cada variante de despliegue vive en su propia carpeta:

```
experiments/
  01-cloud-run/
  02-gke-autopilot/
  03-app-engine/
  04-gcs-cdn/
  05-multiregion-glb/
```

Flujo de una sesión:

```bash
cd terraform/experiments/01-cloud-run
terraform init && terraform apply
# ...probar, romper, medir, anotar en docs/bitacora/
terraform destroy          # ← SIEMPRE
```

Cada carpeta lleva su `README.md` con:

1. **Hipótesis** — qué crees que va a pasar, escrito *antes* de aplicar.
2. **Qué se midió** — cold start, latencia p50/p95, costo estimado, pasos de deploy.
3. **Resultado** — lo que efectivamente pasó, incluida la parte donde te equivocaste.

Sin la hipótesis escrita antes, el experimento no cuenta: el cerebro racionaliza cualquier resultado a posteriori.

## Cierre del bloque

```bash
terraform destroy   # desde terraform/, borra el proyecto entero
```

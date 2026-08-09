/**
 * Bootstrap del laboratorio desechable.
 *
 * Crea el proyecto aislado `lab-pca`, habilita las APIs que van a hacer falta
 * en los experimentos, y pone un budget con alertas para que un error de
 * configuración no se convierta en una factura.
 *
 * Esto es lo único que sobrevive entre sesiones. Todo lo demás
 * (Cloud Run, GKE, Cloud SQL) vive en terraform/experiments/ y se destruye
 * al final de cada sesión.
 */

resource "random_id" "suffix" {
  byte_length = 3
}

resource "google_project" "lab" {
  name            = "Lab PCA"
  project_id      = "${var.project_id}-${random_id.suffix.hex}"
  billing_account = var.billing_account
  org_id          = var.org_id != "" ? var.org_id : null

  # Si el proyecto se borra, que se lleve todo con él.
  deletion_policy = "DELETE"

  labels = {
    proposito = "certificacion"
    efimero   = "true"
    dueno     = "nicolas"
  }
}

# APIs que usan los experimentos. Habilitarlas es lento (minutos),
# por eso van en el bootstrap y no en cada experimento.
resource "google_project_service" "apis" {
  for_each = toset([
    "cloudresourcemanager.googleapis.com",
    "compute.googleapis.com",
    "run.googleapis.com",
    "container.googleapis.com",
    "sqladmin.googleapis.com",
    "artifactregistry.googleapis.com",
    "cloudbuild.googleapis.com",
    "secretmanager.googleapis.com",
    "vpcaccess.googleapis.com",
    "servicenetworking.googleapis.com",
    "monitoring.googleapis.com",
    "logging.googleapis.com",
    "iam.googleapis.com",
    "cloudbilling.googleapis.com",
    "billingbudgets.googleapis.com",
  ])

  project = google_project.lab.project_id
  service = each.value

  # No deshabilitar al destruir: rompe recursos y tarda una eternidad
  # en volver a habilitarse.
  disable_on_destroy = false
}

# Registro de imágenes. Persiste entre sesiones — reconstruir y subir
# la imagen cada vez es tiempo de estudio perdido.
resource "google_artifact_registry_repository" "images" {
  project       = google_project.lab.project_id
  location      = var.region
  repository_id = "lab-pca"
  format        = "DOCKER"
  description   = "Imágenes de la app del laboratorio PCA"

  depends_on = [google_project_service.apis]
}

# ---------------------------------------------------------------------------
# Control de gasto. El techo del bloque completo de 6 semanas.
# ---------------------------------------------------------------------------

resource "google_monitoring_notification_channel" "email" {
  project      = google_project.lab.project_id
  display_name = "Alertas de presupuesto lab-pca"
  type         = "email"

  labels = {
    email_address = var.alert_email
  }

  depends_on = [google_project_service.apis]
}

resource "google_billing_budget" "lab" {
  billing_account = var.billing_account
  display_name    = "Budget lab-pca"

  budget_filter {
    projects = ["projects/${google_project.lab.number}"]
  }

  amount {
    specified_amount {
      currency_code = "USD"
      units         = tostring(var.budget_amount)
    }
  }

  # 50% avisa, 90% preocupa, 100% significa que algo quedó encendido.
  dynamic "threshold_rules" {
    for_each = [0.5, 0.9, 1.0]
    content {
      threshold_percent = threshold_rules.value
      spend_basis       = "CURRENT_SPEND"
    }
  }

  # Proyección: avisa antes de gastarlo, no después.
  threshold_rules {
    threshold_percent = 1.0
    spend_basis       = "FORECASTED_SPEND"
  }

  all_updates_rule {
    monitoring_notification_channels = [google_monitoring_notification_channel.email.id]
    disable_default_iam_recipients   = false
  }

  depends_on = [google_project_service.apis]
}

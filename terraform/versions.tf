terraform {
  required_version = ">= 1.6"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }

  # State local a propósito durante el bootstrap: el bucket de state
  # todavía no existe. Migrar a GCS después del primer apply es, de hecho,
  # uno de los ejercicios (ver docs/experimentos.md).
}

provider "google" {
  project = var.project_id
  region  = var.region
  zone    = var.zone
}

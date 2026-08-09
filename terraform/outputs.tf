output "project_id" {
  description = "ID real del proyecto del lab (lleva sufijo aleatorio)."
  value       = google_project.lab.project_id
}

output "project_number" {
  description = "Número del proyecto. Lo piden varias bindings de IAM."
  value       = google_project.lab.number
}

output "region" {
  value = var.region
}

output "artifact_registry" {
  description = "Host del registro para taggear imágenes."
  value       = "${var.region}-docker.pkg.dev/${google_project.lab.project_id}/lab-pca"
}

variable "project_id" {
  description = "ID del proyecto GCP del laboratorio. Aislado de Veltis."
  type        = string
  default     = "lab-pca"
}

variable "billing_account" {
  description = "ID de la cuenta de facturación (formato XXXXXX-XXXXXX-XXXXXX)."
  type        = string
}

variable "org_id" {
  description = "ID de la organización. Vacío si la cuenta es personal sin org."
  type        = string
  default     = ""
}

variable "region" {
  description = "Región principal del lab."
  type        = string
  default     = "us-central1"
}

variable "zone" {
  description = "Zona por defecto dentro de la región."
  type        = string
  default     = "us-central1-a"
}

variable "budget_amount" {
  description = "Techo de gasto del bloque completo de 6 semanas, en USD."
  type        = number
  default     = 50
}

variable "alert_email" {
  description = "Email para las alertas de presupuesto."
  type        = string
  default     = "nicoandradev8@gmail.com"
}

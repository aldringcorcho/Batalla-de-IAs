// Tipos y reglas del debate, compartidos por el servidor y el navegador
import type { Emotions } from "@/lib/emotions"
import type { ProfileId } from "@/lib/profiles"

export const MAX_QUESTION_LENGTH = 500
export const ROUNDS = 2

export const PARTICIPANTS = [
  { proveedor: "openai", nombre: "Atlas", assistantId: "openai" },
  { proveedor: "mistral", nombre: "Brisa", assistantId: "mistral" },
] as const

export const MODERATOR = {
  proveedor: "ollama",
  nombre: "Nova",
  assistantId: "deepseek",
} as const

export type ParticipantId = (typeof PARTICIPANTS)[number]["proveedor"]

export type DebateConfig = {
  pregunta: string
  perfiles: Record<ParticipantId, ProfileId>
}

export type Turn = {
  orden: number
  participante: string
  proveedor: ParticipantId
  perfil: ProfileId
  texto: string
}

export type Synthesis = {
  acuerdos: string[]
  desacuerdos: string[]
  cuestionAbierta: string
}

export type Moderation = {
  nombre: string
  proveedor: "ollama"
  sintesis: Synthesis
}

export type DebateResult = DebateConfig & {
  id: string
  turnos: Turn[]
  moderadora: Moderation
}

export type DebateError = {
  parte: "entrada" | "servidor" | ParticipantId | "ollama"
  codigo:
    | "entrada_invalida"
    | "falta_clave"
    | "tiempo_agotado"
    | "no_disponible"
    | "error_proveedor"
    | "respuesta_invalida"
    | "error_interno"
  mensaje: string
}

// Eventos del modo en directo (una línea JSON por evento)
export type DebateEvent =
  | { tipo: "turno"; turno: Turn }
  | { tipo: "texto"; orden: number; fragmento: string }
  // Cómo se sienten el autor del turno y quien lo escucha
  | ({ tipo: "emocion"; orden: number } & Emotions)
  | { tipo: "moderando" }
  | { tipo: "sintesis"; moderadora: Moderation }
  | { tipo: "error"; error: DebateError }

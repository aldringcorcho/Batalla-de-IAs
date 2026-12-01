// Síntesis de la moderadora, compartida por el servidor y el navegador
import type { Message } from "@/lib/chat"
import { MODERATOR, type Synthesis, type Turn } from "@/lib/debate"

export const SYNTHESIS_PROMPT = `Eres ${MODERATOR.nombre}, la moderadora imparcial de un debate. No apoyas a nadie ni añades opiniones propias.
Basándote solo en las intervenciones que recibes, devuelve un JSON en español con:
- "acuerdos": lista de puntos en los que coinciden. Si no hay ninguno, dilo en un único elemento.
- "desacuerdos": lista de puntos en los que chocan.
- "cuestionAbierta": una pregunta que haya quedado sin resolver.
Usa frases breves.`

export const SYNTHESIS_SCHEMA = {
  type: "object",
  properties: {
    acuerdos: { type: "array", items: { type: "string" }, minItems: 1 },
    desacuerdos: { type: "array", items: { type: "string" }, minItems: 1 },
    cuestionAbierta: { type: "string" },
  },
  required: ["acuerdos", "desacuerdos", "cuestionAbierta"],
}

export const SYNTHESIS_ERROR =
  "DeepSeek no devolvió una síntesis con el formato esperado"

export function synthesisMessages(pregunta: string, turnos: Turn[]): Message[] {
  const dialogue = turnos
    .map(({ participante, texto }) => `${participante}: ${texto}`)
    .join("\n\n")

  return [
    { role: "user", content: `Pregunta: ${pregunta}\n\nDiálogo:\n${dialogue}` },
  ]
}

function isTextList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === "string" && item.trim() !== "")
  )
}

// Devuelve la síntesis, o null si la respuesta no tiene el formato esperado
export function parseSynthesis(text: string): Synthesis | null {
  try {
    const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)
    const { acuerdos, desacuerdos, cuestionAbierta } = JSON.parse(json)
    if (
      isTextList(acuerdos) &&
      isTextList(desacuerdos) &&
      typeof cuestionAbierta === "string" &&
      cuestionAbierta.trim()
    ) {
      return { acuerdos, desacuerdos, cuestionAbierta }
    }
  } catch {
    // La respuesta no es un JSON válido
  }

  return null
}

// Estado del debate en pantalla y cómo se recorre
import {
  MODERATOR,
  PARTICIPANTS,
  type DebateConfig,
  type DebateEvent,
  type Moderation,
  type Turn,
} from "@/lib/debate"
import type { Emotions } from "@/lib/emotions"

export type ShownTurn = Turn & { emociones?: Emotions }

export type Debate = DebateConfig & {
  turnos: ShownTurn[]
  // Turno cuya reacción se está mostrando ahora
  reaccionando?: number
  moderando: boolean
  moderadora?: Moderation
  error?: string
}

export const FILTERS = [
  { id: "todos", label: "Todos" },
  ...PARTICIPANTS.map(({ proveedor, nombre }) => ({
    id: proveedor,
    label: nombre,
  })),
  { id: MODERATOR.proveedor, label: MODERATOR.nombre },
]

// Cada paso del recorrido: una intervención o la síntesis final
export type Step =
  { id: string; turno: ShownTurn } | { id: string; moderadora: Moderation }

export function stepsOf(debate: Debate | undefined, filter: string): Step[] {
  if (!debate) return []

  const steps: Step[] = debate.turnos
    .filter((turno) => filter === "todos" || turno.proveedor === filter)
    .map((turno) => ({ id: `turno-${turno.orden}`, turno }))

  if (
    debate.moderadora &&
    (filter === "todos" || filter === MODERATOR.proveedor)
  ) {
    steps.push({ id: "sintesis", moderadora: debate.moderadora })
  }

  return steps
}

export function applyEvent(debate: Debate, event: DebateEvent): Debate {
  switch (event.tipo) {
    case "turno":
      return {
        ...debate,
        reaccionando: undefined,
        turnos: [...debate.turnos, event.turno],
      }
    case "texto":
      return {
        ...debate,
        turnos: debate.turnos.map((turno) =>
          turno.orden === event.orden
            ? { ...turno, texto: turno.texto + event.fragmento }
            : turno
        ),
      }
    case "emocion":
      return {
        ...debate,
        reaccionando: event.orden,
        turnos: debate.turnos.map((turno) =>
          turno.orden === event.orden
            ? {
                ...turno,
                emociones: { autor: event.autor, oyente: event.oyente },
              }
            : turno
        ),
      }
    case "moderando":
      return { ...debate, reaccionando: undefined, moderando: true }
    case "sintesis":
      return { ...debate, moderando: false, moderadora: event.moderadora }
    case "error":
      return { ...debate, moderando: false, error: event.error.mensaje }
  }
}

import {
  MODERATOR,
  type DebateConfig,
  type DebateEvent,
  type Turn,
} from "@/lib/debate"
import { showEvent } from "@/lib/debate-pace"
import { streamOllama } from "@/lib/stream-reply"
import {
  parseSynthesis,
  SYNTHESIS_ERROR,
  SYNTHESIS_PROMPT,
  SYNTHESIS_SCHEMA,
  synthesisMessages,
} from "@/lib/synthesis"

// Pide los turnos a /api/debate y la síntesis al Ollama local, y avisa de cada
// evento según llega
export async function streamDebate(
  config: DebateConfig,
  onEvent: (event: DebateEvent) => void,
  signal: AbortSignal
) {
  const response = await fetch("/api/debate?moderacion=navegador", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/x-ndjson",
    },
    body: JSON.stringify(config),
    signal,
  })

  if (!response.ok || !response.body) {
    const detail = await response.json().catch(() => null)
    throw new Error(detail?.error?.mensaje ?? "No se pudo iniciar el debate")
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  const turnos: Turn[] = []
  let buffer = ""
  let moderating = false
  let failed = false

  while (true) {
    const { value, done } = await reader.read()
    if (done) break

    buffer += value
    const lines = buffer.split("\n")
    buffer = lines.pop() ?? ""
    for (const line of lines) {
      const event: DebateEvent = JSON.parse(line)
      if (event.tipo === "turno") turnos.push({ ...event.turno })
      if (event.tipo === "texto") {
        turnos[event.orden - 1].texto += event.fragmento
      }
      moderating ||= event.tipo === "moderando"
      failed ||= event.tipo === "error"
      await showEvent(event, onEvent, signal)
    }
  }

  if (failed) return
  if (!moderating) throw new Error("El debate se interrumpió")

  const dialogue = turnos.map((turno) => ({
    ...turno,
    texto: turno.texto.trim(),
  }))
  let answer = ""
  for await (const text of streamOllama(
    SYNTHESIS_PROMPT,
    synthesisMessages(config.pregunta, dialogue),
    { signal, format: SYNTHESIS_SCHEMA }
  )) {
    answer += text
  }

  const sintesis = parseSynthesis(answer)
  if (!sintesis) throw new Error(SYNTHESIS_ERROR)

  onEvent({
    tipo: "sintesis",
    moderadora: {
      nombre: MODERATOR.nombre,
      proveedor: MODERATOR.proveedor,
      sintesis,
    },
  })
}

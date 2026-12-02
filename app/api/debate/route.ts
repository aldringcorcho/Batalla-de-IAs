// POST /api/debate
// Cuerpo: { "pregunta": "...", "perfiles": { "openai": "...", "mistral": "..." } }
// Responde con JSON. Con "Accept: application/x-ndjson" envía el debate en directo.
// En directo, "?moderacion=navegador" termina tras los turnos: la síntesis la
// pide el navegador a su propio Ollama.
import type { DebateError, DebateEvent, Turn } from "@/lib/debate"
import { runDebate, runTurns, validateConfig } from "@/lib/server/debate"
import { ProviderError } from "@/lib/server/providers"

export const maxDuration = 300

const STATUS: Partial<Record<DebateError["codigo"], number>> = {
  falta_clave: 500,
  error_interno: 500,
  no_disponible: 503,
  tiempo_agotado: 504,
}

function toDebateError(cause: unknown): DebateError {
  if (cause instanceof ProviderError) {
    return { parte: cause.parte, codigo: cause.codigo, mensaje: cause.message }
  }

  console.error("Error inesperado en el debate:", cause)
  return {
    parte: "servidor",
    codigo: "error_interno",
    mensaje: "Error interno del servidor",
  }
}

export async function POST(request: Request) {
  const id = crypto.randomUUID().slice(0, 8)
  const result = validateConfig(await request.json().catch(() => null))

  if ("mensaje" in result) {
    console.log(
      `[debate ${id}] petición rechazada sin llamar a los modelos: ${result.mensaje}`
    )
    const error: DebateError = {
      parte: "entrada",
      codigo: "entrada_invalida",
      mensaje: result.mensaje,
    }
    return Response.json({ error }, { status: 400 })
  }

  if (!request.headers.get("accept")?.includes("application/x-ndjson")) {
    // Si algo falla, se devuelven también los turnos ya generados
    const turnos: Turn[] = []

    try {
      const debate = await runDebate(result.config, {
        id,
        signal: request.signal,
        onEvent(event) {
          if (event.tipo === "turno") turnos.push(event.turno)
          if (event.tipo === "texto") {
            turnos[event.orden - 1].texto += event.fragmento
          }
        },
      })
      return Response.json(debate)
    } catch (cause) {
      const error = toDebateError(cause)
      return Response.json(
        { id, error, turnos: turnos.filter(({ texto }) => texto) },
        { status: STATUS[error.codigo] ?? 502 }
      )
    }
  }

  const browserModerates =
    new URL(request.url).searchParams.get("moderacion") === "navegador"
  const abort = new AbortController()
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: DebateEvent) => {
        if (!abort.signal.aborted) {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`))
        }
      }

      try {
        const options = {
          id,
          signal: AbortSignal.any([request.signal, abort.signal]),
          onEvent: send,
        }
        if (browserModerates) {
          // La interfaz pide además la emoción que provoca cada turno
          await runTurns(result.config, options, { evaluate: true })
          send({ tipo: "moderando" })
        } else {
          await runDebate(result.config, options)
        }
      } catch (cause) {
        send({ tipo: "error", error: toDebateError(cause) })
      }
      if (!abort.signal.aborted) controller.close()
    },
    cancel() {
      abort.abort()
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  })
}

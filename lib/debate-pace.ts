// Ritmo del debate en pantalla, para que se vean los gestos de los rostros.
// Edita estos tiempos (en milisegundos) para ir más rápido o más despacio.
import type { DebateEvent } from "@/lib/debate"

const THINKING_MS = 2000 // pensando antes de empezar a hablar
const LETTER_MS = 35 // por cada letra escrita
const REACTION_MS = 5000 // mostrando la emoción al terminar el turno
const LETTERS_PER_STEP = 3

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    const abort = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort)
      resolve()
    }, ms)
    signal.addEventListener("abort", abort, { once: true })
  })
}

// Entrega un evento a la interfaz con las pausas que le correspondan
export async function showEvent(
  event: DebateEvent,
  onEvent: (event: DebateEvent) => void,
  signal: AbortSignal
) {
  if (event.tipo === "texto") {
    const letters = Array.from(event.fragmento)
    for (let i = 0; i < letters.length; i += LETTERS_PER_STEP) {
      const fragmento = letters.slice(i, i + LETTERS_PER_STEP).join("")
      onEvent({ ...event, fragmento })
      await sleep(fragmento.length * LETTER_MS, signal)
    }
    return
  }

  onEvent(event)
  if (event.tipo === "turno") await sleep(THINKING_MS, signal)
  if (event.tipo === "emocion") await sleep(REACTION_MS, signal)
}

import type { DebateConfig, DebateEvent } from "@/lib/debate"

// Pide un debate a /api/debate y avisa de cada evento según llega
export async function streamDebate(
  config: DebateConfig,
  onEvent: (event: DebateEvent) => void,
  signal: AbortSignal
) {
  const response = await fetch("/api/debate", {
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
  let buffer = ""
  let finished = false

  while (true) {
    const { value, done } = await reader.read()
    if (done) break

    buffer += value
    const lines = buffer.split("\n")
    buffer = lines.pop() ?? ""
    for (const line of lines) {
      const event: DebateEvent = JSON.parse(line)
      finished ||= event.tipo === "sintesis" || event.tipo === "error"
      onEvent(event)
    }
  }

  if (!finished) throw new Error("El debate se interrumpió")
}

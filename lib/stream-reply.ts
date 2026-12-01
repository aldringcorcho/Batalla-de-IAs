// Respuestas de los modelos en streaming (se ejecuta en el navegador)
import type { Message } from "@/lib/chat"
import { DEEPSEEK_PERSONALITY } from "@/lib/deepseek-personality"

export type ChatProvider = "ollama" | "openai" | "mistral"

// Variables públicas: se incrustan en el JavaScript del navegador al compilar
const OLLAMA_URL = (
  process.env.NEXT_PUBLIC_OLLAMA_URL || "http://localhost:11434"
).replace(/\/+$/, "")
const OLLAMA_MODEL = process.env.NEXT_PUBLIC_OLLAMA_MODEL || "deepseek-r1:8b"

// Devuelve el texto de la respuesta fragmento a fragmento
export async function* streamReply(
  provider: ChatProvider,
  messages: Message[],
  signal?: AbortSignal
): AsyncGenerator<string> {
  if (provider === "ollama") {
    yield* streamOllama(DEEPSEEK_PERSONALITY, messages, { signal })
  } else {
    // OpenAI y Mistral pasan por el servidor para no exponer sus claves
    yield* streamServer(provider, messages, signal)
  }
}

async function* readText(body: NonNullable<Response["body"]>) {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader()

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) return
      yield value
    }
  } finally {
    reader.cancel().catch(() => {})
  }
}

// Une los trozos recibidos y los entrega línea a línea
async function* readLines(body: NonNullable<Response["body"]>) {
  let buffer = ""

  for await (const text of readText(body)) {
    buffer += text
    const lines = buffer.split("\n")
    buffer = lines.pop() ?? ""
    yield* lines
  }
  yield buffer
}

async function* streamServer(
  provider: "openai" | "mistral",
  messages: Message[],
  signal?: AbortSignal
) {
  const response = await fetch(`/api/${provider}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  })

  if (!response.ok || !response.body) {
    const detail = await response.json().catch(() => null)
    throw new Error(detail?.error ?? "No se pudo obtener respuesta")
  }

  yield* readText(response.body)
}

function connectionHelp() {
  return [
    `No se pudo conectar con Ollama en ${OLLAMA_URL}. Revisa que:`,
    "1. Ollama esté abierto en este mismo equipo.",
    `2. OLLAMA_ORIGINS incluya ${window.location.origin} y hayas reiniciado Ollama.`,
    "3. El navegador tenga permiso para acceder a la red local de este sitio.",
    "4. No estés usando Safari, que bloquea esta conexión desde páginas HTTPS.",
  ].join("\n")
}

// Llama directamente al Ollama del equipo de quien usa la web
export async function* streamOllama(
  system: string,
  messages: Message[],
  // format: esquema JSON que debe cumplir la respuesta
  { signal, format }: { signal?: AbortSignal; format?: object } = {}
) {
  let response: Response
  try {
    response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [{ role: "system", content: system }, ...messages],
        stream: true,
        format,
      }),
      signal,
    })
  } catch (cause) {
    if (signal?.aborted) throw cause
    // El navegador no distingue entre Ollama apagado, CORS o permiso denegado
    throw new Error(connectionHelp())
  }

  if (response.status === 404) {
    throw new Error(
      `Ollama no encuentra el modelo ${OLLAMA_MODEL}. Descárgalo con: ollama pull ${OLLAMA_MODEL}`
    )
  }
  if (!response.ok || !response.body) {
    const detail = await response.json().catch(() => null)
    throw new Error(
      detail?.error ?? `Ollama devolvió un error (${response.status})`
    )
  }

  // NDJSON: un objeto JSON por línea
  let finished = false
  for await (const line of readLines(response.body)) {
    if (!line.trim()) continue

    const chunk = JSON.parse(line)
    if (chunk.error) throw new Error(chunk.error)
    // El razonamiento (message.thinking) no se muestra
    if (chunk.message?.content) yield chunk.message.content as string
    finished ||= chunk.done === true
  }

  if (!finished) throw new Error("La respuesta de Ollama se interrumpió")
}

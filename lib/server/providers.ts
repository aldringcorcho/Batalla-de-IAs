// Llamadas a los modelos. Solo se ejecuta en el servidor: aquí se leen las claves.
import type { Message } from "@/lib/chat"
import type { DebateError } from "@/lib/debate"

export type ProviderId = "openai" | "mistral" | "ollama"

type Options = {
  system: string
  messages: Message[]
  signal: AbortSignal
  timeoutMs?: number
  // Esquema JSON que debe cumplir la respuesta (solo Ollama)
  format?: object
}

export class ProviderError extends Error {
  constructor(
    readonly parte: ProviderId,
    readonly codigo: DebateError["codigo"],
    mensaje: string
  ) {
    super(mensaje)
  }
}

function seconds(value: string | undefined, fallback: number) {
  const number = Number(value)
  return number > 0 ? number : fallback
}

const PROVIDERS = {
  openai: {
    label: "OpenAI",
    model: () => "gpt-4o-mini",
    timeout: () => seconds(process.env.OPENAI_TIMEOUT_SECONDS, 30),
  },
  mistral: {
    label: "Mistral",
    model: () => process.env.MISTRAL_MODEL ?? "mistral-small-latest",
    timeout: () => seconds(process.env.MISTRAL_TIMEOUT_SECONDS, 30),
  },
  ollama: {
    label: "Ollama",
    model: () => process.env.OLLAMA_MODEL ?? "deepseek-r1:8b",
    // El modelo local puede tardar bastante en cargar y razonar
    timeout: () => seconds(process.env.OLLAMA_TIMEOUT_SECONDS, 180),
  },
}

export function modelOf(provider: ProviderId) {
  return PROVIDERS[provider].model()
}

function requireKey(provider: ProviderId, key: string | undefined) {
  if (key) return key

  throw new ProviderError(
    provider,
    "falta_clave",
    `Falta la API key de ${PROVIDERS[provider].label} en el servidor`
  )
}

function buildRequest(
  provider: ProviderId,
  options: Options
): { url: string; headers: Record<string, string>; body: object } {
  const { system, messages, format } = options
  const model = modelOf(provider)
  const withSystem = [{ role: "system", content: system }, ...messages]

  if (provider === "openai") {
    const key = requireKey(
      provider,
      process.env.OPENAI_API_KEY ?? process.env.openai_api_key
    )
    return {
      url: "https://api.openai.com/v1/responses",
      headers: { Authorization: `Bearer ${key}` },
      body: {
        model,
        instructions: system,
        input: messages,
        stream: true,
        store: false,
      },
    }
  }

  if (provider === "mistral") {
    const key = requireKey(provider, process.env.MISTRAL_API_KEY)
    return {
      url: "https://api.mistral.ai/v1/chat/completions",
      headers: { Authorization: `Bearer ${key}` },
      body: { model, messages: withSystem, stream: true },
    }
  }

  const base = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434"
  return {
    url: `${base}/api/chat`,
    headers: {},
    body: { model, messages: withSystem, stream: true, format },
  }
}

// Interpreta una línea de la respuesta de cada proveedor
function parseLine(
  provider: ProviderId,
  line: string
): { text?: string; done?: boolean } {
  if (provider === "ollama") {
    // Un JSON por línea. El razonamiento (message.thinking) se omite
    const chunk = JSON.parse(line)
    if (chunk.error) throw new Error(chunk.error)
    return { text: chunk.message?.content, done: chunk.done === true }
  }

  // OpenAI y Mistral usan eventos "data: {...}"
  if (!line.startsWith("data:")) return {}
  const data = line.slice(5).trim()
  if (data === "[DONE]") return { done: true }
  const event = JSON.parse(data)

  if (provider === "openai") {
    if (event.type === "error" || event.type === "response.failed") {
      throw new Error("OpenAI informó de un error")
    }
    if (event.type === "response.output_text.delta") {
      return { text: event.delta }
    }
    return {
      done:
        event.type === "response.completed" ||
        event.type === "response.incomplete",
    }
  }

  if (event.error) throw new Error("Mistral informó de un error")
  const content = event.choices?.[0]?.delta?.content
  return { text: typeof content === "string" ? content : undefined }
}

// Devuelve el texto del modelo fragmento a fragmento. Cualquier fallo se
// convierte en un ProviderError que indica qué proveedor ha fallado.
export async function* streamProvider(provider: ProviderId, options: Options) {
  const { label, timeout } = PROVIDERS[provider]
  const request = buildRequest(provider, options)
  const limit = options.timeoutMs ?? timeout() * 1000
  const timeoutSignal = AbortSignal.timeout(limit)
  let connected = false

  try {
    const response = await fetch(request.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...request.headers },
      body: JSON.stringify(request.body),
      signal: AbortSignal.any([options.signal, timeoutSignal]),
    })
    connected = true

    // El cuerpo del error no se reenvía: puede contener parte de la clave
    if (!response.ok || !response.body) {
      throw new ProviderError(
        provider,
        "error_proveedor",
        `${label} devolvió un error (${response.status})`
      )
    }

    const reader = response.body
      .pipeThrough(new TextDecoderStream())
      .getReader()
    let buffer = ""
    let received = false
    let finished = false

    try {
      while (!finished) {
        const { value, done } = await reader.read()
        buffer += value ?? ""
        const lines = buffer.split("\n")
        buffer = done ? "" : (lines.pop() ?? "")

        for (const line of lines) {
          if (!line.trim()) continue
          const chunk = parseLine(provider, line.trim())
          if (chunk.text) {
            received ||= chunk.text.trim() !== ""
            yield chunk.text
          }
          finished ||= chunk.done === true
        }
        if (done) break
      }
    } finally {
      reader.cancel().catch(() => {})
    }

    if (!finished || !received) {
      throw new ProviderError(
        provider,
        "respuesta_invalida",
        `${label} envió una respuesta vacía o incompleta`
      )
    }
  } catch (cause) {
    if (cause instanceof ProviderError) throw cause
    if (timeoutSignal.aborted) {
      throw new ProviderError(
        provider,
        "tiempo_agotado",
        `${label} superó el tiempo de espera (${limit / 1000} s)`
      )
    }
    throw connected
      ? new ProviderError(
          provider,
          "error_proveedor",
          `La respuesta de ${label} se interrumpió`
        )
      : new ProviderError(
          provider,
          "no_disponible",
          `${label} no está disponible`
        )
  }
}

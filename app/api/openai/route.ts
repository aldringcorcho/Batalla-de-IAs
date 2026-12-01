import { readChatRequest, toTextStream } from "@/lib/chat"
import { DEBATE_PERSONALITIES } from "@/lib/debate-personalities"
import { OPENAI_PERSONALITY } from "@/lib/openai-personality"

// Modelo fijo: este endpoint solo usa GPT-4o mini
const OPENAI_MODEL = "gpt-4o-mini"

// OpenAI responde con eventos del tipo "data: {...}"
function getText(line: string): string | undefined {
  if (!line.startsWith("data:")) return

  const event = JSON.parse(line.slice(5))
  if (event.type === "error" || event.type === "response.failed") {
    throw new Error(
      event.message ?? event.response?.error?.message ?? "Error de OpenAI"
    )
  }
  if (event.type === "response.output_text.delta") return event.delta
}

export async function POST(request: Request) {
  // La clave solo se lee en el servidor: nunca llega al navegador
  const apiKey = process.env.OPENAI_API_KEY ?? process.env.openai_api_key

  if (!apiKey) {
    return Response.json(
      { error: "Falta la API key de OpenAI en .env.local" },
      { status: 500 }
    )
  }

  const chat = await readChatRequest(request)

  if (!chat) {
    return Response.json({ error: "Mensajes no válidos" }, { status: 400 })
  }

  const { messages, debate } = chat
  const personality = debate ? DEBATE_PERSONALITIES.openai : OPENAI_PERSONALITY

  let response: Response
  try {
    response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        instructions: personality,
        input: messages,
        stream: true,
        store: false,
      }),
      signal: request.signal,
    })
  } catch {
    return Response.json(
      { error: "No se pudo conectar con OpenAI" },
      { status: 502 }
    )
  }

  if (!response.ok || !response.body) {
    const detail = await response.json().catch(() => null)
    // El detalle puede incluir parte de la clave, así que solo va al log
    console.error("OpenAI:", response.status, detail?.error?.code)
    return Response.json(
      { error: `OpenAI devolvió un error (${response.status})` },
      { status: 502 }
    )
  }

  return new Response(toTextStream(response.body, getText), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}

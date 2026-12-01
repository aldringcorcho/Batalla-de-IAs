import { readChatRequest, toTextStream } from "@/lib/chat"
import { DEBATE_PERSONALITIES } from "@/lib/debate-personalities"
import { MISTRAL_PERSONALITY } from "@/lib/mistral-personality"

const MISTRAL_MODEL = process.env.MISTRAL_MODEL ?? "mistral-small-latest"

// Mistral responde con eventos del tipo "data: {...}" y termina con [DONE]
function getText(line: string): string | undefined {
  if (!line.startsWith("data:")) return

  const data = line.slice(5).trim()
  if (data === "[DONE]") return

  const content = JSON.parse(data).choices?.[0]?.delta?.content
  if (typeof content === "string") return content
}

export async function POST(request: Request) {
  // La clave solo se lee en el servidor: nunca llega al navegador
  const apiKey = process.env.MISTRAL_API_KEY

  if (!apiKey) {
    return Response.json(
      { error: "Falta la API key de Mistral en .env.local" },
      { status: 500 }
    )
  }

  const chat = await readChatRequest(request)

  if (!chat) {
    return Response.json({ error: "Mensajes no válidos" }, { status: 400 })
  }

  const { messages, debate } = chat
  const personality = debate
    ? DEBATE_PERSONALITIES.mistral
    : MISTRAL_PERSONALITY

  let response: Response
  try {
    response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MISTRAL_MODEL,
        messages: [{ role: "system", content: personality }, ...messages],
        stream: true,
      }),
      signal: request.signal,
    })
  } catch {
    return Response.json(
      { error: "No se pudo conectar con Mistral" },
      { status: 502 }
    )
  }

  if (!response.ok || !response.body) {
    console.error("Mistral:", response.status)
    return Response.json(
      { error: `Mistral devolvió un error (${response.status})` },
      { status: 502 }
    )
  }

  return new Response(toTextStream(response.body, getText), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}

import { readChatRequest, toTextStream } from "@/lib/chat"
import { DEBATE_PERSONALITIES } from "@/lib/debate-personalities"
import { DEEPSEEK_PERSONALITY } from "@/lib/deepseek-personality"

const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434"
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "deepseek-r1:8b"

// Ollama responde con un JSON por línea
function getText(line: string): string | undefined {
  const chunk = JSON.parse(line)
  if (chunk.error) throw new Error(chunk.error)
  // El razonamiento de DeepSeek llega en message.thinking y se omite
  return chunk.message?.content
}

export async function POST(request: Request) {
  const chat = await readChatRequest(request)

  if (!chat) {
    return Response.json({ error: "Mensajes no válidos" }, { status: 400 })
  }

  const { messages, debate } = chat
  const personality = debate
    ? DEBATE_PERSONALITIES.deepseek
    : DEEPSEEK_PERSONALITY

  let response: Response
  try {
    response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [{ role: "system", content: personality }, ...messages],
        stream: true,
      }),
      signal: request.signal,
    })
  } catch {
    return Response.json(
      { error: `No se pudo conectar con Ollama en ${OLLAMA_URL}` },
      { status: 502 }
    )
  }

  if (!response.ok || !response.body) {
    const detail = await response.json().catch(() => null)
    return Response.json(
      { error: detail?.error ?? "Ollama devolvió un error" },
      { status: 502 }
    )
  }

  return new Response(toTextStream(response.body, getText), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}

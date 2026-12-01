// Utilidades compartidas por el chat y los endpoints de cada IA

export type Message = { role: "user" | "assistant"; content: string }

function isMessage(value: unknown): value is Message {
  const message = value as Message | null
  return (
    (message?.role === "user" || message?.role === "assistant") &&
    typeof message.content === "string"
  )
}

// Devuelve los datos de la petición, o null si los mensajes no son válidos
export async function readChatRequest(request: Request) {
  const body = await request.json().catch(() => null)
  const messages: unknown = body?.messages

  return Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every(isMessage)
    ? {
        messages: messages.map(({ role, content }) => ({ role, content })),
        debate: body.debate === true,
      }
    : null
}

// Convierte una respuesta por líneas en texto plano. `getText` extrae el
// fragmento de cada línea y lanza un error si la IA informa de un fallo.
export function toTextStream(
  source: ReadableStream<Uint8Array>,
  getText: (line: string) => string | undefined
) {
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  let buffer = ""

  function emit(
    line: string,
    controller: TransformStreamDefaultController<Uint8Array>
  ) {
    if (!line.trim()) return

    const text = getText(line.trim())
    if (text) controller.enqueue(encoder.encode(text))
  }

  return source.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(bytes, controller) {
        buffer += decoder.decode(bytes, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""
        for (const line of lines) emit(line, controller)
      },
      flush(controller) {
        emit(buffer + decoder.decode(), controller)
      },
    })
  )
}

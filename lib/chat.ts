// Mensajes de los chats individuales

export type Message = { role: "user" | "assistant"; content: string }

function isMessage(value: unknown): value is Message {
  const message = value as Message | null
  return (
    (message?.role === "user" || message?.role === "assistant") &&
    typeof message.content === "string" &&
    message.content.trim() !== ""
  )
}

// Devuelve los mensajes de la petición, o null si no son válidos
export async function readMessages(request: Request) {
  const body = await request.json().catch(() => null)
  const messages: unknown = body?.messages

  return Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every(isMessage)
    ? messages.map(({ role, content }) => ({ role, content }))
    : null
}

// Respuesta en streaming para los chats individuales
import { readMessages } from "@/lib/chat"
import { ProviderError, streamProvider, type ProviderId } from "./providers"

export async function chatResponse(
  provider: ProviderId,
  system: string,
  request: Request
) {
  const messages = await readMessages(request)

  if (!messages) {
    return Response.json({ error: "Mensajes no válidos" }, { status: 400 })
  }

  const chunks = streamProvider(provider, {
    system,
    messages,
    signal: request.signal,
    timeoutMs: 300_000,
  })
  const encoder = new TextEncoder()

  // Se espera el primer fragmento para poder devolver un error con su estado
  let next: IteratorResult<string>
  try {
    next = await chunks.next()
  } catch (cause) {
    const error =
      cause instanceof ProviderError ? cause.message : "Error del servidor"
    console.error(`[chat] ${provider}: ${error}`)
    return Response.json({ error }, { status: 502 })
  }

  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (next.done) return controller.close()

      controller.enqueue(encoder.encode(next.value))
      next = await chunks.next()
    },
    async cancel() {
      await chunks.return()
    },
  })

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}

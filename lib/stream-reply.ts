import type { Message } from "@/lib/chat"

// Pide una respuesta a un endpoint y avisa con el texto acumulado según llega
export async function streamReply(
  endpoint: string,
  messages: Message[],
  onText: (text: string) => void,
  { signal, debate }: { signal?: AbortSignal; debate?: boolean } = {}
) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, debate }),
    signal,
  })

  if (!response.ok || !response.body) {
    const detail = await response.json().catch(() => null)
    throw new Error(detail?.error ?? "No se pudo obtener respuesta")
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let answer = ""

  while (true) {
    const { value, done } = await reader.read()
    if (done) return answer

    answer += value
    onText(answer)
  }
}

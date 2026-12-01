"use client"

import * as React from "react"

import { NeuInput } from "@/components/ui/neu-input"
import type { Message } from "@/lib/chat"
import { streamReply, type ChatProvider } from "@/lib/stream-reply"
import { useStickToBottom } from "@/lib/use-stick-to-bottom"
import { cn } from "@/lib/utils"

function Chat({ provider, name }: { provider: ChatProvider; name: string }) {
  const [messages, setMessages] = React.useState<Message[]>([])
  const [input, setInput] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const { ref: listRef, onScroll, follow } = useStickToBottom(messages, error)
  const abortRef = React.useRef<AbortController | null>(null)

  React.useEffect(() => () => abortRef.current?.abort(), [])

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const content = input.trim()
    if (!content || isLoading) return

    const history: Message[] = [...messages, { role: "user", content }]
    setMessages(history)
    setInput("")
    setError(null)
    setIsLoading(true)
    follow()

    const controller = new AbortController()
    abortRef.current = controller

    try {
      let answer = ""
      for await (const text of streamReply(
        provider,
        history,
        controller.signal
      )) {
        answer += text
        setMessages([...history, { role: "assistant", content: answer }])
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error desconocido")
    } finally {
      setIsLoading(false)
    }
  }

  const isThinking = isLoading && messages.at(-1)?.role === "user"

  return (
    <>
      <div
        ref={listRef}
        onScroll={onScroll}
        aria-live="polite"
        className="mb-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-2"
      >
        {messages.map((message, index) => (
          <p
            key={index}
            className={cn(
              "max-w-[85%] rounded-2xl px-4 py-3 text-sm wrap-break-word whitespace-pre-wrap",
              message.role === "user"
                ? "self-end shadow-neu-inset"
                : "self-start shadow-neu-sm"
            )}
          >
            {message.content.trim()}
          </p>
        ))}
        {isThinking && (
          <p className="animate-pulse text-sm text-muted-foreground">
            Pensando...
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="text-sm wrap-break-word whitespace-pre-line text-destructive"
          >
            {error}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <NeuInput
          aria-label="Mensaje"
          placeholder={`Escribe a ${name}...`}
          autoComplete="off"
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
      </form>
    </>
  )
}

export { Chat }

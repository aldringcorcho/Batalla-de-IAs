"use client"

import * as React from "react"

import { AiFace, type FaceState } from "@/components/ai-face"
import { CardGlow } from "@/components/card-glow"
import { MessageRow } from "@/components/message-row"
import { NeuInput } from "@/components/ui/neu-input"
import type { Assistant } from "@/lib/assistants"
import type { Message } from "@/lib/chat"
import { streamReply } from "@/lib/stream-reply"
import { useStickToBottom } from "@/lib/use-stick-to-bottom"
import { cn } from "@/lib/utils"

function Chat({ assistant }: { assistant: Assistant }) {
  const { provider, name } = assistant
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

  const face: FaceState = isThinking
    ? "waiting"
    : isLoading
      ? assistant.emocion
      : error
        ? "failure"
        : "idle"

  return (
    <>
      <CardGlow color={isLoading ? assistant.color : undefined} />

      <div
        ref={listRef}
        onScroll={onScroll}
        aria-live="polite"
        className="mb-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-2"
      >
        {messages.length === 0 && (
          <AiFace assistant={assistant} size={128} className="m-auto" />
        )}
        {messages.map((message, index) => {
          const bubble = (
            <p
              className={cn(
                "w-fit max-w-[85%] rounded-2xl px-4 py-3 text-sm wrap-break-word whitespace-pre-wrap",
                message.role === "user"
                  ? "ml-auto shadow-neu-inset"
                  : "max-w-full shadow-neu-sm"
              )}
            >
              {message.content.trim()}
            </p>
          )

          return message.role === "user" ? (
            <React.Fragment key={index}>{bubble}</React.Fragment>
          ) : (
            // Solo el último mensaje anima su rostro
            <MessageRow
              key={index}
              assistant={assistant}
              state={index === messages.length - 1 && !error ? face : "idle"}
            >
              {bubble}
            </MessageRow>
          )
        })}
        {isThinking && (
          <MessageRow assistant={assistant} state={face}>
            <p className="mt-9 animate-pulse text-sm text-muted-foreground">
              Pensando...
            </p>
          </MessageRow>
        )}
        {error && (
          <MessageRow assistant={assistant} state={face}>
            <p
              role="alert"
              className="mt-2 text-sm wrap-break-word whitespace-pre-line text-destructive"
            >
              {error}
            </p>
          </MessageRow>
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

"use client"

import * as React from "react"

import { AiLogo } from "@/components/ai-logo"
import { NeuInput } from "@/components/ui/neu-input"
import { ASSISTANTS, type Assistant } from "@/lib/assistants"
import type { Message } from "@/lib/chat"
import { streamReply } from "@/lib/stream-reply"
import { cn } from "@/lib/utils"

// Respuestas de cada IA por mensaje tuyo: limita la charla y el gasto de la API
const TURNS_PER_AI = 2

// Brisa (Mistral) abre, Nova y Atlas se alternan y Brisa cierra
const MODERATOR_TURNS = 2
const ORDER: Assistant["id"][] = [
  "mistral",
  ...Array.from({ length: TURNS_PER_AI }, () => [
    "deepseek" as const,
    "openai" as const,
  ]).flat(),
  "mistral",
]

const ROLES: Record<Assistant["id"], string> = {
  deepseek: "Extremista",
  openai: "Comunista hippie",
  mistral: "Mediadora",
}

type Entry = { speaker: Assistant["id"] | "user"; content: string }

// Cada IA ve sus intervenciones como propias y el resto como mensajes recibidos
function toMessages(
  entries: Entry[],
  current: Assistant,
  instruction: string
): Message[] {
  const messages: Message[] = [
    {
      role: "user",
      content:
        "Debate moderado por Brisa entre Nova y Atlas. Una persona propone el tema.",
    },
  ]

  for (const entry of entries) {
    const role = entry.speaker === current.id ? "assistant" : "user"
    const author =
      ASSISTANTS.find(({ id }) => id === entry.speaker)?.name ?? "Persona"
    const content =
      role === "assistant" ? entry.content : `${author}: ${entry.content}`

    // Los mensajes seguidos del mismo rol se unen en uno
    const last = messages[messages.length - 1]
    if (last.role === role) last.content += `\n\n${content}`
    else messages.push({ role, content })
  }

  // La indicación del turno va al final para que el modelo la tenga presente
  const last = messages[messages.length - 1]
  const note = `[Tu turno, ${current.name}: ${instruction}]`
  if (last.role === "user") last.content += `\n\n${note}`
  else messages.push({ role: "user", content: note })

  return messages
}

function GroupChat() {
  const [entries, setEntries] = React.useState<Entry[]>([])
  const [input, setInput] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [speaking, setSpeaking] = React.useState<Assistant | null>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const abortRef = React.useRef<AbortController | null>(null)

  React.useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [entries, speaking, error])

  React.useEffect(() => () => abortRef.current?.abort(), [])

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const content = input.trim()
    if (!content || speaking) return

    let history: Entry[] = [...entries, { speaker: "user", content }]
    setEntries(history)
    setInput("")
    setError(null)

    const controller = new AbortController()
    abortRef.current = controller

    try {
      for (const [turn, id] of ORDER.entries()) {
        const current = ASSISTANTS.find((assistant) => assistant.id === id)!
        let instruction = "responde a tu rival y defiende tu postura."
        if (id === "mistral") {
          instruction =
            turn === 0
              ? "presenta el tema según el último mensaje de la persona y da la palabra a Nova."
              : "cierra la ronda con tu veredicto final imparcial."
        }
        const previous = history
        setSpeaking(current)

        const answer = await streamReply(
          current.endpoint,
          toMessages(previous, current, instruction),
          (text) => {
            history = [...previous, { speaker: current.id, content: text }]
            setEntries(history)
          },
          { signal: controller.signal, debate: true }
        )

        if (!answer.trim()) {
          throw new Error(`${current.name} no ha respondido`)
        }
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "Error desconocido")
      }
    } finally {
      setSpeaking(null)
    }
  }

  const isThinking = speaking && entries.at(-1)?.speaker !== speaking.id
  // Intervenciones desde tu último mensaje, para el contador
  const round = entries.slice(
    entries.findLastIndex(({ speaker }) => speaker === "user") + 1
  )

  return (
    <>
      <div
        ref={listRef}
        aria-live="polite"
        className="mb-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-2"
      >
        {entries.length === 0 && (
          <p className="m-auto text-center text-sm text-muted-foreground">
            Propón un tema: Nova y Atlas lo debaten y Brisa modera.
          </p>
        )}
        {entries.map((entry, index) => {
          const author = ASSISTANTS.find(({ id }) => id === entry.speaker)

          return (
            <div
              key={index}
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-sm wrap-break-word whitespace-pre-wrap",
                !author && "self-center shadow-neu-inset",
                author?.id === "deepseek" && "self-start shadow-neu-sm",
                author?.id === "openai" && "self-end shadow-neu-sm",
                author?.id === "mistral" && "self-center shadow-neu-sm"
              )}
            >
              {author && (
                <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <AiLogo assistant={author} />
                  {author.name} · {ROLES[author.id]}
                </span>
              )}
              {entry.content.trim()}
            </div>
          )
        })}
        {isThinking && (
          <p className="animate-pulse text-sm text-muted-foreground">
            {speaking.name} está pensando...
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <div className="mb-3 flex justify-center gap-4 text-xs text-muted-foreground">
        {ASSISTANTS.map((assistant) => (
          <span key={assistant.id} className="flex items-center gap-1.5">
            <AiLogo assistant={assistant} />
            {assistant.name}:{" "}
            {round.filter(({ speaker }) => speaker === assistant.id).length} de{" "}
            {assistant.id === "mistral" ? MODERATOR_TURNS : TURNS_PER_AI}
          </span>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-3">
        <NeuInput
          aria-label="Tema de conversación"
          placeholder="Propón un tema..."
          autoComplete="off"
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        {speaking && (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="h-12 cursor-pointer rounded-full px-5 text-sm font-medium shadow-neu-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:shadow-neu-inset"
          >
            Detener
          </button>
        )}
      </form>
    </>
  )
}

export { GroupChat }

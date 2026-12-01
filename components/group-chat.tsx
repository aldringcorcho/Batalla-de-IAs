"use client"

import * as React from "react"

import { AiLogo } from "@/components/ai-logo"
import { NeuInput } from "@/components/ui/neu-input"
import { ASSISTANTS } from "@/lib/assistants"
import {
  MAX_QUESTION_LENGTH,
  MODERATOR,
  PARTICIPANTS,
  ROUNDS,
  type DebateConfig,
  type DebateEvent,
  type Moderation,
  type Turn,
} from "@/lib/debate"
import { PROFILES, type ProfileId } from "@/lib/profiles"
import { streamDebate } from "@/lib/stream-debate"
import { useStickToBottom } from "@/lib/use-stick-to-bottom"
import { cn } from "@/lib/utils"

type Debate = {
  pregunta: string
  turnos: Turn[]
  moderando: boolean
  moderadora?: Moderation
  error?: string
}

function assistantOf(id: string) {
  return ASSISTANTS.find((assistant) => assistant.id === id)!
}

function applyEvent(debate: Debate, event: DebateEvent): Debate {
  switch (event.tipo) {
    case "turno":
      return { ...debate, turnos: [...debate.turnos, event.turno] }
    case "texto":
      return {
        ...debate,
        turnos: debate.turnos.map((turno) =>
          turno.orden === event.orden
            ? { ...turno, texto: turno.texto + event.fragmento }
            : turno
        ),
      }
    case "moderando":
      return { ...debate, moderando: true }
    case "sintesis":
      return { ...debate, moderando: false, moderadora: event.moderadora }
    case "error":
      return { ...debate, moderando: false, error: event.error.mensaje }
  }
}

function Author({ id, detail }: { id: string; detail: string }) {
  const assistant = assistantOf(id)

  return (
    <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
      <AiLogo assistant={assistant} />
      {assistant.id === "deepseek" ? MODERATOR.nombre : assistant.name} ·{" "}
      {detail}
    </span>
  )
}

function SynthesisCard({ moderadora }: { moderadora: Moderation }) {
  const { acuerdos, desacuerdos, cuestionAbierta } = moderadora.sintesis

  return (
    <div className="rounded-2xl px-4 py-3 text-sm shadow-neu-sm">
      <Author id={MODERATOR.assistantId} detail="Síntesis de la moderadora" />
      {[
        { title: "Acuerdos", items: acuerdos },
        { title: "Desacuerdos", items: desacuerdos },
      ].map(({ title, items }) => (
        <div key={title} className="mt-2">
          <h3 className="font-semibold">{title}</h3>
          <ul className="list-disc pl-5">
            {items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
      <h3 className="mt-2 font-semibold">Cuestión abierta</h3>
      <p>{cuestionAbierta}</p>
    </div>
  )
}

function GroupChat() {
  const [debates, setDebates] = React.useState<Debate[]>([])
  const [input, setInput] = React.useState("")
  const [profiles, setProfiles] = React.useState<DebateConfig["perfiles"]>({
    openai: "analitico",
    mistral: "esceptico",
  })
  const [isRunning, setIsRunning] = React.useState(false)
  const abortRef = React.useRef<AbortController | null>(null)
  const { ref: listRef, onScroll, follow } = useStickToBottom(debates)

  React.useEffect(() => () => abortRef.current?.abort(), [])

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const pregunta = input.trim()
    if (!pregunta || isRunning) return

    // Solo cambia el último debate de la lista
    const update = (change: (debate: Debate) => Debate) =>
      setDebates((list) => [...list.slice(0, -1), change(list.at(-1)!)])

    setDebates((list) => [...list, { pregunta, turnos: [], moderando: false }])
    setInput("")
    setIsRunning(true)
    follow()

    const controller = new AbortController()
    abortRef.current = controller

    try {
      await streamDebate(
        { pregunta, perfiles: profiles },
        (debateEvent) => update((debate) => applyEvent(debate, debateEvent)),
        controller.signal
      )
    } catch (cause) {
      const message = controller.signal.aborted
        ? "Debate detenido"
        : cause instanceof Error
          ? cause.message
          : "Error desconocido"
      update((debate) => ({ ...debate, moderando: false, error: message }))
    } finally {
      setIsRunning(false)
    }
  }

  const current = debates.at(-1)

  return (
    <>
      <div className="mb-3 flex gap-4 px-2">
        {PARTICIPANTS.map(({ proveedor, nombre, assistantId }) => (
          <label
            key={proveedor}
            className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-muted-foreground"
          >
            <span className="flex items-center gap-1.5">
              <AiLogo assistant={assistantOf(assistantId)} />
              {nombre}
            </span>
            <select
              value={profiles[proveedor]}
              disabled={isRunning}
              onChange={(event) =>
                setProfiles({
                  ...profiles,
                  [proveedor]: event.target.value as ProfileId,
                })
              }
              className="h-9 cursor-pointer rounded-full bg-neu px-3 text-foreground shadow-neu-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50"
            >
              {Object.entries(PROFILES).map(([id, { label }]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <div
        ref={listRef}
        onScroll={onScroll}
        className="mb-3 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-2"
      >
        {debates.length === 0 && (
          <p className="m-auto text-center text-sm text-muted-foreground">
            Elige los perfiles y haz una pregunta: Atlas y Brisa debaten y Nova
            modera.
          </p>
        )}
        {debates.map((debate, index) => (
          <React.Fragment key={index}>
            <p className="max-w-[85%] self-center rounded-2xl px-4 py-3 text-sm wrap-break-word shadow-neu-inset">
              {debate.pregunta}
            </p>
            {debate.turnos.map((turno) => (
              <div
                key={turno.orden}
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm wrap-break-word whitespace-pre-wrap shadow-neu-sm",
                  turno.proveedor === "openai" ? "self-start" : "self-end"
                )}
              >
                <Author
                  id={turno.proveedor}
                  detail={PROFILES[turno.perfil].label}
                />
                {turno.texto.trim() || "..."}
              </div>
            ))}
            {debate.moderando && (
              <p className="animate-pulse text-sm text-muted-foreground">
                {MODERATOR.nombre} está preparando la síntesis...
              </p>
            )}
            {debate.moderadora && (
              <SynthesisCard moderadora={debate.moderadora} />
            )}
            {debate.error && (
              <p
                role="alert"
                className="text-sm wrap-break-word whitespace-pre-line text-destructive"
              >
                {debate.error}
              </p>
            )}
          </React.Fragment>
        ))}
      </div>

      <div
        aria-live="polite"
        className="mb-3 flex justify-center gap-4 text-xs text-muted-foreground"
      >
        {PARTICIPANTS.map(({ proveedor, nombre }) => (
          <span key={proveedor}>
            {nombre}:{" "}
            {current?.turnos.filter((turno) => turno.proveedor === proveedor)
              .length ?? 0}{" "}
            de {ROUNDS}
          </span>
        ))}
        <span>
          {MODERATOR.nombre}: {current?.moderadora ? 1 : 0} de 1
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-3">
        <NeuInput
          aria-label="Pregunta del debate"
          placeholder="Haz una pregunta..."
          autoComplete="off"
          maxLength={MAX_QUESTION_LENGTH}
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        {isRunning && (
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

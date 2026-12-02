"use client"

import * as React from "react"

import { AiFace, type FaceState } from "@/components/ai-face"
import { CardGlow } from "@/components/card-glow"
import { SynthesisCard, TurnCard } from "@/components/debate-cards"
import { DebateNav } from "@/components/debate-nav"
import { MessageRow } from "@/components/message-row"
import { NeuButton } from "@/components/ui/neu-button"
import { NeuInput } from "@/components/ui/neu-input"
import { assistantOf } from "@/lib/assistants"
import {
  MAX_QUESTION_LENGTH,
  MODERATOR,
  PARTICIPANTS,
  type DebateConfig,
  type ParticipantId,
} from "@/lib/debate"
import {
  applyEvent,
  stepsOf,
  type Debate,
  type ShownTurn,
} from "@/lib/debate-view"
import { PROFILES, type ProfileId } from "@/lib/profiles"
import { streamDebate } from "@/lib/stream-debate"
import { useStickToBottom } from "@/lib/use-stick-to-bottom"

// Tiempo en cada turno durante la reproducción automática
const PLAY_MS = 6000

function GroupChat() {
  const [debate, setDebate] = React.useState<Debate>()
  const [input, setInput] = React.useState("")
  const [profiles, setProfiles] = React.useState<DebateConfig["perfiles"]>({
    openai: "analitico",
    mistral: "esceptico",
  })
  const [isRunning, setIsRunning] = React.useState(false)
  const [filter, setFilter] = React.useState("todos")
  // Paso elegido a mano. Si es null, se sigue el último que llega
  const [position, setPosition] = React.useState<number | null>(null)
  const [playing, setPlaying] = React.useState(false)
  const abortRef = React.useRef<AbortController | null>(null)
  const { ref: listRef, onScroll, follow } = useStickToBottom(debate)

  React.useEffect(() => () => abortRef.current?.abort(), [])

  const steps = stepsOf(debate, filter)
  const last = steps.length - 1
  const index = Math.max(0, Math.min(position ?? last, last))
  const step = steps[index]
  const isPlaying = playing && index < last

  React.useEffect(() => {
    if (!isPlaying) return

    const timer = setTimeout(() => {
      setPosition(index + 1)
      // Se detiene al llegar al último turno
      if (index + 1 >= last) setPlaying(false)
      if (listRef.current) listRef.current.scrollTop = 0
    }, PLAY_MS)
    return () => clearTimeout(timer)
  }, [isPlaying, index, last, listRef])

  async function run(config: DebateConfig) {
    // Otro debate reinicia el turno, el filtro y la reproducción
    setDebate({ ...config, turnos: [], moderando: false })
    setFilter("todos")
    setPosition(null)
    setPlaying(false)
    setIsRunning(true)
    follow()

    const controller = new AbortController()
    abortRef.current = controller

    try {
      await streamDebate(
        config,
        (event) => setDebate((current) => applyEvent(current!, event)),
        controller.signal
      )
    } catch (cause) {
      const error = controller.signal.aborted
        ? "Debate detenido"
        : cause instanceof Error
          ? cause.message
          : "Error desconocido"
      setDebate((current) => ({ ...current!, moderando: false, error }))
    } finally {
      setIsRunning(false)
    }
  }

  const canSend = !isRunning && input.trim() !== ""

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (canSend) run({ pregunta: input.trim(), perfiles: profiles })
  }

  function goTo(next: number) {
    setPlaying(false)
    // Al volver al final se retoma el seguimiento
    setPosition(next >= last ? null : next)
    if (listRef.current) listRef.current.scrollTop = 0
  }

  function changeFilter(next: string) {
    setPlaying(false)
    setFilter(next)
    setPosition(isRunning ? null : 0)
  }

  function togglePlay() {
    if (isPlaying) {
      setPlaying(false)
      setPosition(index)
      return
    }
    // Desde el último turno se vuelve a empezar
    setPosition(index >= last ? 0 : index)
    setPlaying(true)
  }

  // Quien está respondiendo es el autor del último turno
  const speaking =
    isRunning && !debate?.moderando ? debate?.turnos.at(-1) : undefined

  // Quien va a responder analiza; mientras escribe, el otro escucha
  function faceOf(proveedor: ParticipantId): FaceState {
    if (!speaking) return "idle"
    const own = speaking.proveedor === proveedor
    // Una vez evaluado el turno, mandan las emociones que ha provocado
    if (debate?.reaccionando === speaking.orden && speaking.emociones) {
      return own ? speaking.emociones.autor : speaking.emociones.oyente
    }
    if (!speaking.texto) {
      if (!own) return "idle"
      // En el primer turno aún no hay nada que analizar
      return speaking.orden === 1 ? "waiting" : "inspect"
    }
    return own ? PROFILES[speaking.perfil].emocion : "listening"
  }

  function facesFor(turno: ShownTurn) {
    const rival = PARTICIPANTS.find(
      (other) => other.proveedor !== turno.proveedor
    )!
    if (turno === speaking) {
      return {
        state: faceOf(turno.proveedor),
        listenerState: turno.texto ? faceOf(rival.proveedor) : undefined,
      }
    }
    return {
      state: turno.emociones?.autor ?? PROFILES[turno.perfil].emocion,
      listenerState: turno.emociones?.oyente,
    }
  }

  const active = debate?.moderando ? MODERATOR.assistantId : speaking?.proveedor

  return (
    <>
      <CardGlow
        color={isRunning && active ? assistantOf(active).color : undefined}
      />

      <fieldset className="mb-3 flex gap-3 rounded-2xl p-3 shadow-neu-inset">
        <legend className="sr-only">Personalidad de cada participante</legend>
        {PARTICIPANTS.map(({ proveedor, nombre, assistantId }) => (
          <div key={proveedor} className="flex min-w-0 flex-1 flex-col gap-1">
            <label
              htmlFor={`perfil-${proveedor}`}
              className="flex items-center gap-1.5 text-xs font-semibold"
            >
              <AiFace
                assistant={assistantOf(assistantId)}
                size={40}
                state={faceOf(proveedor)}
              />
              {nombre}
            </label>
            <select
              id={`perfil-${proveedor}`}
              title={PROFILES[profiles[proveedor]].descripcion}
              value={profiles[proveedor]}
              disabled={isRunning}
              onChange={(event) =>
                setProfiles({
                  ...profiles,
                  [proveedor]: event.target.value as ProfileId,
                })
              }
              className="h-9 w-full cursor-pointer rounded-full bg-neu px-3 text-xs text-foreground shadow-neu-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              {Object.entries(PROFILES).map(([id, { label }]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </fieldset>

      <div
        ref={listRef}
        onScroll={onScroll}
        tabIndex={0}
        role="region"
        aria-label="Debate"
        className="mb-3 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl p-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {!debate && (
          <p className="m-auto text-center text-sm text-muted-foreground">
            Elige los perfiles y haz una pregunta: Atlas y Brisa debaten y Nova
            modera.
          </p>
        )}
        {debate && (
          <p className="max-w-[85%] self-center rounded-2xl px-4 py-3 text-sm wrap-break-word shadow-neu-inset">
            {debate.pregunta}
          </p>
        )}
        {isRunning && steps.length === 0 && (
          <p
            role="status"
            className="m-auto animate-pulse text-sm text-muted-foreground"
          >
            Generando el debate...
          </p>
        )}
        {debate && !isRunning && steps.length === 0 && !debate.error && (
          <p className="m-auto text-sm text-muted-foreground">
            No hay intervenciones con este filtro.
          </p>
        )}
        {step &&
          ("turno" in step ? (
            <TurnCard
              key={step.id}
              turno={step.turno}
              {...facesFor(step.turno)}
            />
          ) : (
            <SynthesisCard key={step.id} moderadora={step.moderadora} />
          ))}
        {debate?.moderando && (
          <MessageRow
            assistant={assistantOf(MODERATOR.assistantId)}
            state="waiting"
          >
            <p role="status" className="mt-2 text-sm text-muted-foreground">
              {MODERATOR.nombre} está preparando la síntesis...
            </p>
          </MessageRow>
        )}
        {debate?.error && (
          <div className="flex flex-col items-center gap-3">
            <p
              role="alert"
              className="text-sm wrap-break-word whitespace-pre-line text-destructive"
            >
              {debate.error}
            </p>
            <NeuButton
              disabled={isRunning}
              onClick={() =>
                run({ pregunta: debate.pregunta, perfiles: debate.perfiles })
              }
            >
              Reintentar
            </NeuButton>
          </div>
        )}
      </div>

      {debate && (
        <DebateNav
          filter={filter}
          index={index}
          total={steps.length}
          playing={isPlaying}
          canPlay={!isRunning && steps.length > 1}
          onFilter={changeFilter}
          onGo={goTo}
          onPlay={togglePlay}
        />
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <NeuInput
          aria-label="Pregunta del debate"
          placeholder="Haz una pregunta..."
          autoComplete="off"
          maxLength={MAX_QUESTION_LENGTH}
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        {isRunning && (
          <NeuButton
            key="detener"
            className="h-12 px-3 sm:px-4"
            onClick={() => abortRef.current?.abort()}
          >
            Detener
          </NeuButton>
        )}
        <NeuButton
          key="enviar"
          type="submit"
          className="h-12 px-3 sm:px-4"
          disabled={!canSend}
        >
          Enviar
        </NeuButton>
      </form>
    </>
  )
}

export { GroupChat }

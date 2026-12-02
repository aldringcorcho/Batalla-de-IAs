// Tarjetas de una intervención y de la síntesis de la moderadora
import { AiFace, type FaceState } from "@/components/ai-face"
import { MessageRow } from "@/components/message-row"
import { assistantOf } from "@/lib/assistants"
import { MODERATOR, PARTICIPANTS, type Moderation } from "@/lib/debate"
import type { ShownTurn } from "@/lib/debate-view"
import { PROFILES } from "@/lib/profiles"

function TurnCard({
  turno,
  state,
  listenerState,
}: {
  turno: ShownTurn
  state: FaceState
  // Si no se indica, no se muestra el rostro de quien escucha
  listenerState?: FaceState
}) {
  const listener = PARTICIPANTS.find(
    (other) => other.proveedor !== turno.proveedor
  )!

  return (
    <MessageRow
      assistant={assistantOf(turno.proveedor)}
      state={state}
      aside={
        // El hueco se reserva para que el mensaje no cambie de ancho
        <div className="h-20 w-20 shrink-0 sm:mt-2">
          {listenerState && (
            <>
              <AiFace
                assistant={assistantOf(listener.assistantId)}
                size={80}
                state={listenerState}
              />
              <span className="sr-only">{listener.nombre} escucha</span>
            </>
          )}
        </div>
      }
    >
      <article className="rounded-2xl px-4 py-3 text-sm wrap-break-word shadow-neu-sm">
        <h3 className="mb-1 text-xs font-semibold text-muted-foreground">
          {turno.participante} · {PROFILES[turno.perfil].label}
        </h3>
        <p className="whitespace-pre-wrap">{turno.texto.trim() || "..."}</p>
      </article>
    </MessageRow>
  )
}

function SynthesisCard({ moderadora }: { moderadora: Moderation }) {
  const assistant = assistantOf(MODERATOR.assistantId)
  const { acuerdos, desacuerdos, cuestionAbierta } = moderadora.sintesis

  return (
    <MessageRow assistant={assistant}>
      <article
        className="rounded-2xl border-2 px-4 py-4 text-sm wrap-break-word shadow-neu"
        style={{ borderColor: assistant.color }}
      >
        <h3 className="text-base font-bold">Síntesis de la moderadora</h3>
        <p className="text-xs text-muted-foreground">{moderadora.nombre}</p>
        {[
          { title: "Acuerdos", items: acuerdos },
          { title: "Desacuerdos", items: desacuerdos },
        ].map(({ title, items }) => (
          <section key={title} className="mt-3 rounded-xl p-3 shadow-neu-inset">
            <h4 className="font-semibold">{title}</h4>
            <ul className="list-disc pl-5">
              {items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <section className="mt-3 rounded-xl p-3 shadow-neu-inset">
          <h4 className="font-semibold">Cuestión abierta</h4>
          <p>{cuestionAbierta}</p>
        </section>
      </article>
    </MessageRow>
  )
}

export { SynthesisCard, TurnCard }

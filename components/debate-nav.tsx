// Controles para recorrer el debate: filtro, anterior, siguiente y reproducción
import { NeuButton } from "@/components/ui/neu-button"
import { FILTERS } from "@/lib/debate-view"

function DebateNav({
  filter,
  index,
  total,
  playing,
  canPlay,
  onFilter,
  onGo,
  onPlay,
}: {
  filter: string
  // Posición actual, empezando en 0
  index: number
  total: number
  playing: boolean
  canPlay: boolean
  onFilter: (filter: string) => void
  onGo: (index: number) => void
  onPlay: () => void
}) {
  return (
    <nav aria-label="Recorrer el debate" className="mb-3 flex flex-col gap-2">
      <div
        role="group"
        aria-label="Filtrar por participante"
        className="flex flex-wrap justify-center gap-2"
      >
        {FILTERS.map(({ id, label }) => (
          <NeuButton
            key={id}
            aria-pressed={id === filter}
            onClick={() => onFilter(id)}
            className="h-8 px-3 text-xs"
          >
            {label}
          </NeuButton>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <NeuButton
          className="px-3 text-xs sm:text-sm"
          disabled={index <= 0}
          onClick={() => onGo(index - 1)}
        >
          Anterior
        </NeuButton>
        <span aria-live="polite" className="min-w-20 text-center text-xs">
          Turno {total ? index + 1 : 0} de {total}
        </span>
        <NeuButton
          className="px-3 text-xs sm:text-sm"
          disabled={index >= total - 1}
          onClick={() => onGo(index + 1)}
        >
          Siguiente
        </NeuButton>
        <NeuButton
          className="px-3 text-xs sm:text-sm"
          disabled={!canPlay}
          onClick={onPlay}
        >
          {playing ? "Pausar" : "Reproducir"}
        </NeuButton>
      </div>
    </nav>
  )
}

export { DebateNav }

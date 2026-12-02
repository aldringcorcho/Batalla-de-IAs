// Luz alrededor de la tarjeta principal con el color de quien responde.
// Al estar dentro de cada chat, solo se ve la de la pestaña activa.
function CardGlow({ color }: { color?: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-4xl transition-[box-shadow,opacity] duration-700"
      style={{
        boxShadow: color && `0 0 14px 3px ${color}, 0 0 48px 12px ${color}`,
        opacity: color ? 0.75 : 0,
      }}
    />
  )
}

export { CardGlow }

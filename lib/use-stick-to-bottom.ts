import * as React from "react"

// Baja solo mientras se esté al final de la lista: si subes a leer, la
// posición se respeta aunque sigan llegando respuestas.
export function useStickToBottom(...changes: unknown[]) {
  const ref = React.useRef<HTMLDivElement>(null)
  const stick = React.useRef(true)

  React.useEffect(() => {
    const list = ref.current
    if (list && stick.current) list.scrollTop = list.scrollHeight
  }, changes) // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = React.useCallback(() => {
    const list = ref.current
    if (!list) return
    stick.current = list.scrollHeight - list.scrollTop - list.clientHeight < 24
  }, [])

  // Para volver a seguir la conversación, por ejemplo al enviar un mensaje
  const follow = React.useCallback(() => {
    stick.current = true
  }, [])

  return { ref, onScroll, follow }
}

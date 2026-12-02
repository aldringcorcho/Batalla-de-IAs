import * as React from "react"

import { AiFace, type FaceState } from "@/components/ai-face"
import type { Assistant } from "@/lib/assistants"

// Mensaje de una IA, con su rostro a la izquierda y, si se indica, otro a la
// derecha
function MessageRow({
  assistant,
  state,
  aside,
  children,
}: {
  assistant: Assistant
  state?: FaceState
  aside?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-start sm:gap-4">
      <AiFace assistant={assistant} size={80} state={state} className="mt-2" />
      <div className="w-full min-w-0 sm:flex-1">{children}</div>
      {aside}
    </div>
  )
}

export { MessageRow }

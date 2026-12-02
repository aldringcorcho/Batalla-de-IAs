"use client"

import * as React from "react"
import type { BoopFace, BoopFaceAction } from "boopface"

import type { Assistant } from "@/lib/assistants"
import { cn } from "@/lib/utils"

declare module "react" {
  // React define los elementos JSX dentro de un namespace
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "boop-face": React.DetailedHTMLProps<
        React.HTMLAttributes<BoopFace>,
        BoopFace
      > & { size?: number; skin?: string; "auto-sleep"?: string }
    }
  }
}

// Copia que genera scripts/copy-boopface.mjs a partir de node_modules
const BOOPFACE_URL: string = "/vendor/boopface/boopface.js"

// Además de pensar o descansar, puede mostrar cualquier gesto de BoopFace
export type FaceState = "waiting" | BoopFaceAction

// Cada cuánto se repite una emoción mientras dura
const REPEAT_MS = 2200

// Cada cuánto cambia el volumen simulado mientras escucha
const VOICE_MS = 180

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Rostro animado de BoopFace con el aspecto (skin) de cada IA
function AiFace({
  assistant,
  size = 24,
  state = "idle",
  className,
}: {
  assistant: Assistant
  size?: number
  state?: FaceState
  className?: string
}) {
  const ref = React.useRef<BoopFace>(null)

  React.useEffect(() => {
    let cancelled = false

    // El componente web solo existe en el navegador
    import(/* turbopackIgnore: true */ BOOPFACE_URL).then(async () => {
      const face = ref.current
      if (cancelled || !face) return

      // view es de solo lectura como propiedad: se cambia con setView
      face.setView(assistant.view)
      face.setHeadRoundness(assistant.roundness)

      if (state === "waiting") face.startWaiting({ variant: "cross" })
      else if (state === "idle") face.reset()
      else if (state === "failure") face.play(state)
      else if (state === "listening") {
        face.startListening()
        while (!cancelled) {
          face.setVoiceLevel(0.2 + Math.random() * 0.7)
          await pause(VOICE_MS)
        }
      } else {
        while (!cancelled)
          await Promise.all([face.play(state), pause(REPEAT_MS)])
      }
    })

    return () => {
      cancelled = true
    }
  }, [state, assistant.view, assistant.roundness])

  return (
    // inert: es decorativo y no debe interceptar los clics de los botones
    <span
      aria-hidden
      inert
      className={cn("inline-block shrink-0 whitespace-normal", className)}
      style={{ width: size, height: size }}
    >
      <boop-face
        ref={ref}
        size={size}
        skin={assistant.skin}
        auto-sleep="0"
        suppressHydrationWarning
      />
    </span>
  )
}

export { AiFace }

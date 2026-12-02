// Gestos que un modelo puede elegir al evaluar una intervención.
// Los nombres son acciones de BoopFace.
export const GESTURES = {
  love: "amor, le encanta",
  success: "alegría, está de acuerdo",
  affirm: "asiente, le convence",
  bounce: "salta de entusiasmo",
  "smug-bounce": "orgullo, se siente ganador",
  smug: "suficiencia, burla",
  wink: "complicidad, broma",
  angry: "enfado, indignación",
  shake: "rechazo, aparta la mirada",
  refuse: "niega rotundamente",
  failure: "tristeza, desánimo",
  surprise: "sorpresa",
  wary: "desconfianza",
  ponder: "duda, lo sopesa",
  inspect: "lo examina con detalle",
  observe: "atención, curiosidad",
  bow: "gratitud, disculpa",
  dizzy: "confusión, no entiende nada",
} as const

export type Gesture = keyof typeof GESTURES

export type Emotions = { autor: Gesture; oyente: Gesture }

function isGesture(value: unknown): value is Gesture {
  return typeof value === "string" && Object.hasOwn(GESTURES, value)
}

// Devuelve las emociones, o null si la respuesta del modelo no es válida
export function parseEmotions(text: string): Emotions | null {
  try {
    const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)
    const { autor, oyente } = JSON.parse(json)
    return isGesture(autor) && isGesture(oyente) ? { autor, oyente } : null
  } catch {
    return null
  }
}

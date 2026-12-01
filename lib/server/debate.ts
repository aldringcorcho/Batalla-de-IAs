// Servicio que coordina el debate: valida, llama a los modelos y modera
import type { Message } from "@/lib/chat"
import {
  MAX_QUESTION_LENGTH,
  MODERATOR,
  PARTICIPANTS,
  ROUNDS,
  type DebateConfig,
  type DebateEvent,
  type DebateResult,
  type ParticipantId,
  type Synthesis,
  type Turn,
} from "@/lib/debate"
import { isProfileId, PROFILES } from "@/lib/profiles"
import { modelOf, ProviderError, streamProvider } from "@/lib/server/providers"

type Participant = (typeof PARTICIPANTS)[number]

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

// Se comprueba toda la petición antes de contactar con ningún modelo
export function validateConfig(
  body: unknown
): { config: DebateConfig } | { mensaje: string } {
  if (!isObject(body)) return { mensaje: "El cuerpo debe ser un objeto JSON" }

  const pregunta = typeof body.pregunta === "string" ? body.pregunta.trim() : ""
  if (!pregunta) return { mensaje: "La pregunta no puede estar vacía" }
  if (pregunta.length > MAX_QUESTION_LENGTH) {
    return {
      mensaje: `La pregunta no puede superar ${MAX_QUESTION_LENGTH} caracteres`,
    }
  }

  const perfiles = body.perfiles
  if (!isObject(perfiles)) {
    return { mensaje: "Falta el objeto perfiles" }
  }

  const ids: string[] = PARTICIPANTS.map(({ proveedor }) => proveedor)
  if (Object.keys(perfiles).some((key) => !ids.includes(key))) {
    return { mensaje: `Solo se admiten perfiles para: ${ids.join(", ")}` }
  }

  const { openai, mistral } = perfiles
  if (!isProfileId(openai) || !isProfileId(mistral)) {
    return {
      mensaje: `Perfil desconocido o ausente. Perfiles válidos: ${Object.keys(PROFILES).join(", ")}`,
    }
  }

  return { config: { pregunta, perfiles: { openai, mistral } } }
}

function participantPrompt(participant: Participant, config: DebateConfig) {
  const rival = PARTICIPANTS.find((other) => other !== participant)!
  const profile = PROFILES[config.perfiles[participant.proveedor]]

  return `Eres ${participant.nombre} y participas en un debate con ${rival.nombre}.
Tu perfil es "${profile.label}": ${profile.instrucciones}
Responde a lo que ha dicho tu rival sin abandonar tu perfil.
Habla en español, en texto plano, con un máximo de tres frases y sin escribir tu nombre delante.`
}

// Cada modelo ve sus intervenciones como propias y las del rival como recibidas
function participantMessages(
  participant: Participant,
  pregunta: string,
  turnos: Turn[]
) {
  const messages: Message[] = [
    { role: "user", content: `Pregunta del debate: ${pregunta}` },
  ]

  for (const turno of turnos) {
    const own = turno.proveedor === participant.proveedor
    const role = own ? "assistant" : "user"
    const content = own
      ? turno.texto
      : `${turno.participante} ha dicho: ${turno.texto}`
    const last = messages[messages.length - 1]
    if (last.role === role) last.content += `\n\n${content}`
    else messages.push({ role, content })
  }

  return messages
}

const SYNTHESIS_PROMPT = `Eres ${MODERATOR.nombre}, la moderadora imparcial de un debate. No apoyas a nadie ni añades opiniones propias.
Basándote solo en las intervenciones que recibes, devuelve un JSON en español con:
- "acuerdos": lista de puntos en los que coinciden. Si no hay ninguno, dilo en un único elemento.
- "desacuerdos": lista de puntos en los que chocan.
- "cuestionAbierta": una pregunta que haya quedado sin resolver.
Usa frases breves.`

const SYNTHESIS_SCHEMA = {
  type: "object",
  properties: {
    acuerdos: { type: "array", items: { type: "string" }, minItems: 1 },
    desacuerdos: { type: "array", items: { type: "string" }, minItems: 1 },
    cuestionAbierta: { type: "string" },
  },
  required: ["acuerdos", "desacuerdos", "cuestionAbierta"],
}

function isTextList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === "string" && item.trim() !== "")
  )
}

function parseSynthesis(text: string): Synthesis {
  try {
    const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)
    const { acuerdos, desacuerdos, cuestionAbierta } = JSON.parse(json)
    if (
      isTextList(acuerdos) &&
      isTextList(desacuerdos) &&
      typeof cuestionAbierta === "string" &&
      cuestionAbierta.trim()
    ) {
      return { acuerdos, desacuerdos, cuestionAbierta }
    }
  } catch {
    // Se informa con el error de abajo
  }

  throw new ProviderError(
    "ollama",
    "respuesta_invalida",
    "DeepSeek no devolvió una síntesis con el formato esperado"
  )
}

export async function runDebate(
  config: DebateConfig,
  {
    id,
    signal,
    onEvent,
  }: {
    id: string
    signal: AbortSignal
    onEvent?: (event: DebateEvent) => void
  }
): Promise<DebateResult> {
  // Registro del servidor: nunca incluye claves ni cabeceras
  const log = (message: string) => console.log(`[debate ${id}] ${message}`)

  async function call(
    provider: ParticipantId | "ollama",
    purpose: string,
    options: { system: string; messages: Message[]; format?: object },
    onText?: (fragment: string) => void
  ) {
    const start = Date.now()
    log(`-> ${provider} (${modelOf(provider)}) ${purpose}`)

    try {
      let text = ""
      for await (const fragment of streamProvider(provider, {
        ...options,
        signal,
      })) {
        text += fragment
        onText?.(fragment)
      }
      log(
        `<- ${provider} OK en ${Date.now() - start} ms, ${text.length} caracteres`
      )
      return text.trim()
    } catch (cause) {
      const detail =
        cause instanceof ProviderError
          ? `${cause.codigo}: ${cause.message}`
          : "error inesperado"
      log(`<- ${provider} FALLO en ${Date.now() - start} ms (${detail})`)
      throw cause
    }
  }

  log(
    `inicio; perfiles openai=${config.perfiles.openai} mistral=${config.perfiles.mistral}`
  )
  const turnos: Turn[] = []

  for (let round = 1; round <= ROUNDS; round++) {
    for (const participant of PARTICIPANTS) {
      const turno: Turn = {
        orden: turnos.length + 1,
        participante: participant.nombre,
        proveedor: participant.proveedor,
        perfil: config.perfiles[participant.proveedor],
        texto: "",
      }
      onEvent?.({ tipo: "turno", turno: { ...turno } })

      turno.texto = await call(
        participant.proveedor,
        `turno ${turno.orden}`,
        {
          system: participantPrompt(participant, config),
          messages: participantMessages(participant, config.pregunta, turnos),
        },
        (fragmento) =>
          onEvent?.({ tipo: "texto", orden: turno.orden, fragmento })
      )
      turnos.push(turno)
    }
  }

  onEvent?.({ tipo: "moderando" })
  const dialogue = turnos
    .map(({ participante, texto }) => `${participante}: ${texto}`)
    .join("\n\n")
  const answer = await call("ollama", "síntesis de la moderadora", {
    system: SYNTHESIS_PROMPT,
    messages: [
      {
        role: "user",
        content: `Pregunta: ${config.pregunta}\n\nDiálogo:\n${dialogue}`,
      },
    ],
    format: SYNTHESIS_SCHEMA,
  })

  const moderadora = {
    nombre: MODERATOR.nombre,
    proveedor: MODERATOR.proveedor,
    sintesis: parseSynthesis(answer),
  }
  onEvent?.({ tipo: "sintesis", moderadora })
  log("debate completado")

  return { id, ...config, turnos, moderadora }
}

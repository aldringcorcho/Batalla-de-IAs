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
  type Turn,
} from "@/lib/debate"
import { GESTURES, parseEmotions } from "@/lib/emotions"
import { isProfileId, PROFILES } from "@/lib/profiles"
import { modelOf, ProviderError, streamProvider } from "@/lib/server/providers"
import {
  parseSynthesis,
  SYNTHESIS_ERROR,
  SYNTHESIS_PROMPT,
  SYNTHESIS_SCHEMA,
  synthesisMessages,
} from "@/lib/synthesis"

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
El perfil marca tu tono y tu punto de vista, pero cada intervención debe tener sentido:
- Habla de la pregunta del debate, sin irte por las ramas.
- Si abres el debate, di claramente tu postura y tu motivo principal.
- Si tu rival ya ha hablado, contesta a un argumento suyo concreto con una razón o un ejemplo fácil de entender.
- Mantén tu postura y aporta una idea nueva en cada turno, sin repetir frases ni muletillas anteriores.
- No inventes datos, cifras ni estudios.
Habla en español claro y natural, en texto plano, con un máximo de tres frases y sin escribir tu nombre delante.`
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

type RunOptions = {
  id: string
  signal: AbortSignal
  onEvent?: (event: DebateEvent) => void
}

// Registro del servidor: nunca incluye claves ni cabeceras
function logger(id: string) {
  return (message: string) => console.log(`[debate ${id}] ${message}`)
}

function modelCaller({ id, signal }: RunOptions) {
  const log = logger(id)

  return async function call(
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
}

function emotionPrompt(
  author: Participant,
  listener: Participant,
  config: DebateConfig
) {
  const describe = (participant: Participant) => {
    const profile = PROFILES[config.perfiles[participant.proveedor]]
    return `${participant.nombre}, con perfil "${profile.label}": ${profile.instrucciones}`
  }
  const list = Object.entries(GESTURES)
    .map(([id, meaning]) => `- ${id}: ${meaning}`)
    .join("\n")

  return `Eliges las expresiones faciales de dos participantes de un debate.
Autor de la intervención: ${describe(author)}
Oyente: ${describe(listener)}

Lee la intervención y decide:
- "autor": lo que siente quien la ha dicho, según lo que dice y su tono.
- "oyente": lo que siente quien la escucha, según le guste o no el contenido y el trato, visto desde su perfil.

El carácter de cada perfil manda sobre el gesto. Por ejemplo: a un perfil agresivo lo que no le gusta lo enfada (angry) y cuando cree que gana presume (smug-bounce); a uno amoroso lo amable le provoca love y los insultos lo entristecen (failure); a uno escéptico lo que no tiene pruebas le hace desconfiar (wary). Usa shake solo si ningún otro encaja mejor.

Gestos disponibles:
${list}

Responde solo con un JSON como {"autor":"gesto","oyente":"gesto"}.`
}

// Evalúa un turno. Si falla, el debate sigue sin ese gesto.
async function evaluateTurn(
  author: Participant,
  turno: Turn,
  config: DebateConfig,
  options: RunOptions
) {
  const listener = PARTICIPANTS.find((other) => other !== author)!

  try {
    // Evalúa el modelo de quien escucha
    const answer = await modelCaller(options)(
      listener.proveedor,
      `emoción del turno ${turno.orden}`,
      {
        system: emotionPrompt(author, listener, config),
        messages: [{ role: "user", content: turno.texto }],
      }
    )
    const emotions = parseEmotions(answer)
    if (emotions) {
      options.onEvent?.({ tipo: "emocion", orden: turno.orden, ...emotions })
    }
  } catch (cause) {
    if (options.signal.aborted) throw cause
  }
}

// Turnos de los participantes, sin la síntesis final
export async function runTurns(
  config: DebateConfig,
  options: RunOptions,
  { evaluate = false } = {}
): Promise<Turn[]> {
  const { id, onEvent } = options
  const log = logger(id)
  const call = modelCaller(options)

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
      if (evaluate) await evaluateTurn(participant, turno, config, options)
    }
  }

  return turnos
}

// Debate completo, con la moderadora ejecutándose en el servidor
export async function runDebate(
  config: DebateConfig,
  options: RunOptions
): Promise<DebateResult> {
  const { id, onEvent } = options
  const turnos = await runTurns(config, options)

  onEvent?.({ tipo: "moderando" })
  const call = modelCaller(options)
  const answer = await call("ollama", "síntesis de la moderadora", {
    system: SYNTHESIS_PROMPT,
    messages: synthesisMessages(config.pregunta, turnos),
    format: SYNTHESIS_SCHEMA,
  })

  const sintesis = parseSynthesis(answer)
  if (!sintesis) {
    throw new ProviderError("ollama", "respuesta_invalida", SYNTHESIS_ERROR)
  }

  const moderadora = {
    nombre: MODERATOR.nombre,
    proveedor: MODERATOR.proveedor,
    sintesis,
  }
  onEvent?.({ tipo: "sintesis", moderadora })
  logger(id)("debate completado")

  return { id, ...config, turnos, moderadora }
}

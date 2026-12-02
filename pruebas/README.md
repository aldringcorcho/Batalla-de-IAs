# Mesa de debate IA: servidor

## Endpoint

`POST /api/debate`

```json
{
  "pregunta": "¿Debería prohibirse el móvil en los institutos?",
  "perfiles": { "openai": "analitico", "mistral": "esceptico" }
}
```

Perfiles válidos: `analitico`, `esceptico`, `pragmatica`, `creativa`, `empatica`, `estratega`, `pedagogica`, `conciliadora`, `optimista`, `etico`, `hippie`, `extremista`. Las pruebas 1 a 6 son anteriores a esta lista y a las instrucciones actuales.

La respuesta es un JSON con `turnos` (quién habla y su texto) y `moderadora.sintesis` (`acuerdos`, `desacuerdos`, `cuestionAbierta`). La interfaz pide la misma información en directo con la cabecera `Accept: application/x-ndjson`.

## Funcionamiento

1. Se valida la petición. Si no es válida, se responde 400 sin llamar a ningún modelo.
2. OpenAI (Atlas) y Mistral (Brisa) se alternan, dos turnos cada uno.
3. El diálogo se envía a DeepSeek (Nova) mediante Ollama, que devuelve la síntesis.

### Moderación desde el navegador

La interfaz llama a `/api/debate?moderacion=navegador`. El servidor genera solo los turnos y el navegador pide la síntesis al Ollama del equipo (`lib/stream-debate.ts`). Así el debate puede funcionar con la app desplegada en Vercel, cuyo servidor no tiene acceso a ese Ollama. En este modo, el modelo de quien escucha evalúa además cada turno y se envía un evento `emocion` con los gestos de ambos rostros (cuatro llamadas más por debate). El navegador muestra el texto despacio; los tiempos están en `lib/debate-pace.ts`. Sin ese parámetro, el servidor hace la síntesis como se describe arriba, y es lo que cubren las pruebas de esta carpeta.

## Cómo llega el perfil al modelo

El navegador envía solo el identificador del perfil. El servidor busca sus instrucciones en `lib/profiles.ts` y las incluye en el mensaje de sistema del participante (`instructions` en OpenAI y un mensaje `system` en Mistral), en `lib/server/debate.ts`.

## Errores

| HTTP | Código | Caso |
| --- | --- | --- |
| 400 | `entrada_invalida` | Pregunta vacía o demasiado larga, perfil desconocido |
| 500 | `falta_clave` | Falta una API key en el servidor |
| 502 | `error_proveedor`, `respuesta_invalida` | Un proveedor falla o responde mal |
| 503 | `no_disponible` | No se puede conectar con un proveedor u Ollama |
| 504 | `tiempo_agotado` | Se supera el tiempo de espera |

Todos indican en `error.parte` qué ha fallado y conservan los turnos ya generados. Tiempos de espera: 30 s para OpenAI y Mistral, 180 s para Ollama. Se cambian con `OPENAI_TIMEOUT_SECONDS`, `MISTRAL_TIMEOUT_SECONDS` y `OLLAMA_TIMEOUT_SECONDS`.

## Pruebas

| Prueba | Resultado | Archivo |
| --- | --- | --- |
| Debate completo | 200, con las tres llamadas en el registro | [1-debate-completo.md](1-debate-completo.md) |
| Cambio de personalidad | Solo cambia el perfil de Mistral | [2-cambio-de-perfil.md](2-cambio-de-perfil.md) |
| Pregunta vacía | 400 sin llamar a los modelos | [3a-pregunta-vacia.md](3a-pregunta-vacia.md) |
| Perfil desconocido | 400 sin llamar a los modelos | [3b-perfil-desconocido.md](3b-perfil-desconocido.md) |
| Ollama no disponible (simulado) | 503, `parte: "ollama"` | [4-ollama-no-disponible.md](4-ollama-no-disponible.md) |
| Tiempo agotado (forzado) | 504, `parte: "mistral"` | [5a-tiempo-agotado.md](5a-tiempo-agotado.md) |
| Error de proveedor (forzado) | 502, `parte: "openai"` | [5b-error-de-proveedor.md](5b-error-de-proveedor.md) |
| Modo en directo | Eventos hasta la síntesis | [6-modo-en-directo.md](6-modo-en-directo.md) |
| Pregunta sugerida (Analítica y Escéptica) | 200, con síntesis | [7-pregunta-sugerida.md](7-pregunta-sugerida.md) |
| Misma pregunta, Mistral Conciliadora | Solo cambia el perfil de Mistral | [8-pregunta-sugerida-cambio.md](8-pregunta-sugerida-cambio.md) |

Con la pregunta sobre el uso de IA en las pruebas prácticas de programación, Brisa **escéptica** cuestiona: «¿cómo sabremos si el estudiante realmente entiende el código que entrega?». Brisa **conciliadora** busca un acuerdo: «podríamos permitir su uso pero evaluar también el proceso de pensamiento del estudiante».

### Recorrido de la interfaz

Comprobado en Edge, a 360 px y a 1100 px de ancho, usando el teclado: la pregunta con solo espacios no genera petición; pulsar Enter dos veces genera una sola; Anterior, contador «Turno 4 de 5», Reproducir (se detiene en el 5), filtro por participante, reinicio al empezar otro debate, y Detener seguido de la aparición de Reintentar.

### Diferencia entre perfiles (pruebas 1 y 2)

En su primera intervención, Brisa con perfil **escéptico** pide pruebas: «¿Qué estudios específicos avalan esa mejora del 6.4%?». Con perfil **optimista** propone una solución: «Pero prohibir no es la única solución: ¿por qué no educar en un uso responsable del móvil?».

## Repetir la prueba de Ollama deteniéndolo de verdad

1. Arranca el proyecto con `npm run dev`.
2. Cierra Ollama desde su icono de la barra de tareas.
3. Ejecuta en PowerShell:

```powershell
$body = '{"pregunta":"Deberia prohibirse el movil en clase?","perfiles":{"openai":"analitico","mistral":"esceptico"}}'
try {
  Invoke-RestMethod -Method Post http://localhost:3000/api/debate -ContentType 'application/json' -Body $body | ConvertTo-Json -Depth 6
} catch {
  $_.ErrorDetails.Message
}
```

4. Debe aparecer `"parte":"ollama"`. Vuelve a abrir Ollama, repite el comando y comprueba que llega la síntesis.

# Ollama no disponible (simulado apuntando OLLAMA_URL a un puerto cerrado)

## Petición

POST /api/debate

```json
{
  "pregunta": "¿Debería prohibirse el móvil en los institutos?",
  "perfiles": {
    "openai": "analitico",
    "mistral": "esceptico"
  }
}
```

## Respuesta (HTTP 503)

```json
{
  "id": "443b53d7",
  "error": {
    "parte": "ollama",
    "codigo": "no_disponible",
    "mensaje": "Ollama no está disponible"
  },
  "turnos": [
    {
      "orden": 1,
      "participante": "Atlas",
      "proveedor": "openai",
      "perfil": "analitico",
      "texto": "Es importante considerar el impacto que los móviles tienen en el aprendizaje. Un estudio del Pew Research Center indica que el 47% de los estudiantes creen que el uso del móvil en clases distrae más que ayuda. Sin embargo, si se permite su uso restringido, se podrían aprovechar aplicaciones educativas, lo que requeriría un análisis más profundo de su implementación."
    },
    {
      "orden": 2,
      "participante": "Brisa",
      "proveedor": "mistral",
      "perfil": "esceptico",
      "texto": "¿Qué evidencia concreta hay de que las aplicaciones educativas mejoren el rendimiento académico en comparación con el aprendizaje tradicional? Además, ¿quién garantiza que los estudiantes no usarán los móviles para distraerse incluso con restricciones?"
    },
    {
      "orden": 3,
      "participante": "Atlas",
      "proveedor": "openai",
      "perfil": "analitico",
      "texto": "Existen estudios, como el publicado en el Journal of Educational Psychology, que muestran que el uso de aplicaciones educativas puede aumentar el rendimiento en un 20% en ciertas asignaturas. En cuanto a las distracciones, implementar políticas claras y supervisión puede mitigar el riesgo; por ejemplo, un estudio en Francia mostró que restringir el uso del móvil redujo las distracciones y mejoró el enfoque en clase. Estos datos sugieren que, si se usa adecuadamente, el móvil tiene un potencial educativo significativo."
    },
    {
      "orden": 4,
      "participante": "Brisa",
      "proveedor": "mistral",
      "perfil": "esceptico",
      "texto": "¿Esos estudios controlaron variables como el nivel socioeconómico de los estudiantes o el tipo de aplicación utilizada? Además, ¿no hay riesgo de que la supervisión constante genere un ambiente de desconfianza que afecte negativamente el clima escolar?"
    }
  ]
}
```

## Registro del servidor

```text
[debate 443b53d7] inicio; perfiles openai=analitico mistral=esceptico
[debate 443b53d7] -> openai (gpt-4o-mini) turno 1
[debate 443b53d7] <- openai OK en 1891 ms, 368 caracteres
[debate 443b53d7] -> mistral (mistral-small-latest) turno 2
[debate 443b53d7] <- mistral OK en 641 ms, 252 caracteres
[debate 443b53d7] -> openai (gpt-4o-mini) turno 3
[debate 443b53d7] <- openai OK en 1812 ms, 523 caracteres
[debate 443b53d7] -> mistral (mistral-small-latest) turno 4
[debate 443b53d7] <- mistral OK en 975 ms, 252 caracteres
[debate 443b53d7] -> ollama (deepseek-r1:8b) síntesis de la moderadora
[debate 443b53d7] <- ollama FALLO en 2 ms (no_disponible: Ollama no está disponible)
```

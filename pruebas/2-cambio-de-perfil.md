# Misma pregunta cambiando solo el perfil de Mistral (esceptico -> optimista)

## Petición

POST /api/debate

```json
{
  "pregunta": "¿Debería prohibirse el móvil en los institutos?",
  "perfiles": {
    "openai": "analitico",
    "mistral": "optimista"
  }
}
```

## Respuesta (HTTP 200)

```json
{
  "id": "258d1e63",
  "pregunta": "¿Debería prohibirse el móvil en los institutos?",
  "perfiles": {
    "openai": "analitico",
    "mistral": "optimista"
  },
  "turnos": [
    {
      "orden": 1,
      "participante": "Atlas",
      "proveedor": "openai",
      "perfil": "analitico",
      "texto": "La prohibición del móvil en institutos puede reducir distracciones, ya que estudios demuestran que el uso excesivo de dispositivos móviles afecta negativamente el rendimiento académico. Por ejemplo, un informe del \"National Bureau of Economic Research\" indica que las escuelas que prohibieron los teléfonos vieron un aumento del 6.4% en las calificaciones de los estudiantes. Es importante considerar estos datos al evaluar su uso en el entorno educativo."
    },
    {
      "orden": 2,
      "participante": "Brisa",
      "proveedor": "mistral",
      "perfil": "optimista",
      "texto": "Pero prohibir no es la única solución: ¿por qué no educar en un uso responsable del móvil? Podemos implementar zonas sin dispositivos o horarios específicos para fomentar la concentración, combinando tecnología y aprendizaje. Así los estudiantes desarrollan autonomía y habilidades digitales clave para su futuro."
    },
    {
      "orden": 3,
      "participante": "Atlas",
      "proveedor": "openai",
      "perfil": "analitico",
      "texto": "Tu propuesta de educar en un uso responsable del móvil es válida, pero requiere un enfoque estructurado y medible. Según un estudio de la organización \"Pew Research\", solo el 43% de los jóvenes se siente preparado para gestionar su tiempo de pantalla adecuadamente. Si se implementan zonas sin dispositivos o horarios específicos, podríamos observar una mejora en la concentración, pero también sería crucial evaluar la efectividad de estas medidas a través de datos concretos."
    },
    {
      "orden": 4,
      "participante": "Brisa",
      "proveedor": "mistral",
      "perfil": "optimista",
      "texto": "¡Exacto! Por eso propongo combinar formación en gestión digital con herramientas de seguimiento, como apps que midan el tiempo de uso y sus beneficios. Así los estudiantes aprenden mientras demostramos resultados tangibles. ¿No crees que la tecnología puede ser nuestra aliada para enseñar tecnología?"
    }
  ],
  "moderadora": {
    "nombre": "Nova",
    "proveedor": "ollama",
    "sintesis": {
      "acuerdos": [
        "El uso excesivo de los dispositivos móviles afecta negativamente el rendimiento académico.",
        "La implementación de medidas como zonas sin dispositivos o horarios específicos puede mejorar la concentración."
      ],
      "desacuerdos": [
        "Atlas cree que la prohibición es la solución más directa y efectiva, mientras Brisa defiende una educación más flexible sobre el uso responsable de los móviles.",
        "Atlas enfatiza los resultados medibles de la prohibición, mientras Brisa valora más la autonomía y el desarrollo de habilidades digitales mediante la educación."
      ],
      "cuestionAbierta": "¿Cómo equilibrar el uso educativo de los móviles con la necesidad de mantener la concentración en clase? ¿Sería efectivo el seguimiento con aplicaciones para medir su uso responsable?"
    }
  }
}
```

## Registro del servidor

```text
[debate 258d1e63] inicio; perfiles openai=analitico mistral=optimista
[debate 258d1e63] -> openai (gpt-4o-mini) turno 1
[debate 258d1e63] <- openai OK en 2257 ms, 455 caracteres
[debate 258d1e63] -> mistral (mistral-small-latest) turno 2
[debate 258d1e63] <- mistral OK en 979 ms, 313 caracteres
[debate 258d1e63] -> openai (gpt-4o-mini) turno 3
[debate 258d1e63] <- openai OK en 2561 ms, 477 caracteres
[debate 258d1e63] -> mistral (mistral-small-latest) turno 4
[debate 258d1e63] <- mistral OK en 1028 ms, 301 caracteres
[debate 258d1e63] -> ollama (deepseek-r1:8b) síntesis de la moderadora
[debate 258d1e63] <- ollama OK en 12138 ms, 806 caracteres
[debate 258d1e63] debate completado
```

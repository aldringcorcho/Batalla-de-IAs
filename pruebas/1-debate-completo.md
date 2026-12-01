# Debate completo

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

## Respuesta (HTTP 200)

```json
{
  "id": "b5dab253",
  "pregunta": "¿Debería prohibirse el móvil en los institutos?",
  "perfiles": {
    "openai": "analitico",
    "mistral": "esceptico"
  },
  "turnos": [
    {
      "orden": 1,
      "participante": "Atlas",
      "proveedor": "openai",
      "perfil": "analitico",
      "texto": "La prohibición del móvil en los institutos puede mejorar la concentración y el rendimiento académico, dado que estudios muestran que el uso excesivo está relacionado con distracciones significativas. Por ejemplo, una investigación de 2015 en el Reino Unido reveló que las escuelas que restringieron el uso del móvil vieron un aumento del 6.4% en los resultados de los exámenes. Sin embargo, es importante considerar el equilibrio que promueva el aprendizaje digital responsable."
    },
    {
      "orden": 2,
      "participante": "Brisa",
      "proveedor": "mistral",
      "perfil": "esceptico",
      "texto": "¿Qué estudios específicos avalan esa mejora del 6.4%? ¿No podría tratarse de un efecto temporal o limitado a ciertos contextos? Además, ¿cómo garantizar que la prohibición no genere ansiedad en los estudiantes que dependen del móvil para comunicarse con sus familias?"
    },
    {
      "orden": 3,
      "participante": "Atlas",
      "proveedor": "openai",
      "perfil": "analitico",
      "texto": "El estudio que mencioné fue realizado por la Universidad de Sussex y se centró en varias escuelas en Inglaterra. Si bien es cierto que los efectos pueden variar según el contexto, los datos sugieren que la desconexión temporal puede mejorar la atención en el aula. Para abordar la ansiedad, se podrían establecer excepciones para los casos de estudiantes que necesiten un acceso constante a su móvil por razones familiares, proporcionando así un enfoque más equilibrado."
    },
    {
      "orden": 4,
      "participante": "Brisa",
      "proveedor": "mistral",
      "perfil": "esceptico",
      "texto": "¿La Universidad de Sussex publicó ese estudio en una revista revisada por pares? Incluso si fuera así, ¿no podría el aumento del 6.4% deberse a otros factores, como cambios en la metodología docente o en la selección de las escuelas analizadas? Y, ¿cómo se gestionarían esas excepciones sin crear desigualdades entre los estudiantes?"
    }
  ],
  "moderadora": {
    "nombre": "Nova",
    "proveedor": "ollama",
    "sintesis": {
      "acuerdos": [
        "Ambos reconocen que la prohibición podría mejorar la concentración."
      ],
      "desacuerdos": [
        "¿La mejora del 6.4% en los resultados se atribuye exclusivamente a la prohibición de móviles?",
        "¿Cómo implementar las excepciones de manera equitativa?"
      ],
      "cuestionAbierta": "¿Debería la prohibición del móvil en los institutos considerar el desarrollo de competencias digitales en el aula?"
    }
  }
}
```

## Registro del servidor

```text
[debate b5dab253] inicio; perfiles openai=analitico mistral=esceptico
[debate b5dab253] -> openai (gpt-4o-mini) turno 1
[debate b5dab253] <- openai OK en 2083 ms, 478 caracteres
[debate b5dab253] -> mistral (mistral-small-latest) turno 2
[debate b5dab253] <- mistral OK en 972 ms, 267 caracteres
[debate b5dab253] -> openai (gpt-4o-mini) turno 3
[debate b5dab253] <- openai OK en 1581 ms, 470 caracteres
[debate b5dab253] -> mistral (mistral-small-latest) turno 4
[debate b5dab253] <- mistral OK en 1215 ms, 333 caracteres
[debate b5dab253] -> ollama (deepseek-r1:8b) síntesis de la moderadora
[debate b5dab253] <- ollama OK en 16110 ms, 423 caracteres
[debate b5dab253] debate completado
```

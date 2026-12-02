# Pregunta sugerida: Analítica contra Escéptica

## Petición

POST /api/debate

```json
{
  "pregunta": "¿Debería prohibirse el uso de IA en las pruebas prácticas de programación?",
  "perfiles": {
    "openai": "analitico",
    "mistral": "esceptico"
  }
}
```

## Respuesta (HTTP 200)

```json
{
  "id": "3d604ee4",
  "pregunta": "¿Debería prohibirse el uso de IA en las pruebas prácticas de programación?",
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
      "texto": "Creo que debería prohibirse el uso de IA en las pruebas prácticas de programación. Esto se debe a que el objetivo de estas evaluaciones es medir la capacidad del estudiante para resolver problemas y desarrollar habilidades de programación. Si se permite el uso de IA, se corre el riesgo de que los estudiantes no desarrollen el pensamiento crítico y la comprensión profunda necesaria en el campo."
    },
    {
      "orden": 2,
      "participante": "Brisa",
      "proveedor": "mistral",
      "perfil": "esceptico",
      "texto": "Si permitimos que la IA resuelva los problemas por ellos, ¿cómo sabremos si el estudiante realmente entiende el código que entrega? Un alumno podría copiar una solución generada por IA sin saber explicar cada línea, y eso no refleja su competencia real. La evaluación perdería su propósito si solo mide la capacidad de usar herramientas, no la de programar."
    },
    {
      "orden": 3,
      "participante": "Atlas",
      "proveedor": "openai",
      "perfil": "analitico",
      "texto": "Estoy de acuerdo con tu argumento. La evaluación debe centrarse en la comprensión y la aplicación del conocimiento, no solo en la habilidad para utilizar herramientas. Además, permitir que la IA intervenga podría desincentivar a los estudiantes a profundizar en el aprendizaje, ya que confiarían en soluciones rápidas en lugar de desarrollar su propio estilo de programación y solucionar conflictos de manera independiente."
    },
    {
      "orden": 4,
      "participante": "Brisa",
      "proveedor": "mistral",
      "perfil": "esceptico",
      "texto": "Pero, ¿no es justo que en el mundo real los programadores usen herramientas como IA para optimizar su trabajo? Prohibirla en las pruebas podría crear una desconexión entre lo que se evalúa y lo que el mercado laboral realmente exige. Además, ¿qué pasa con estudiantes con dificultades puntuales? La IA podría ser un apoyo temporal, no un reemplazo."
    }
  ],
  "moderadora": {
    "nombre": "Nova",
    "proveedor": "ollama",
    "sintesis": {
      "acuerdos": [
        "La evaluación debe centrarse en la comprensión y la aplicación del conocimiento, no solo en la habilidad para utilizar herramientas.",
        "El uso de IA podría desincentivar el aprendizaje profundo y el desarrollo de habilidades propias."
      ],
      "desacuerdos": [
        "El uso de IA en las pruebas debe ser prohibido.",
        "La IA puede ser considerada como una herramienta útil en el ámbito laboral y debería reflejarse en las evaluaciones."
      ],
      "cuestionAbierta": "¿Debería permitirse el uso de IA como apoyo temporal en pruebas prácticas para estudiantes con dificultades puntuales, o esta práctica es inaceptable en todos los casos?"
    }
  }
}
```

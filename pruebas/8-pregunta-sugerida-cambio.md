# Misma pregunta cambiando solo Mistral (esceptico -> conciliadora)

## Petición

POST /api/debate

```json
{
  "pregunta": "¿Debería prohibirse el uso de IA en las pruebas prácticas de programación?",
  "perfiles": {
    "openai": "analitico",
    "mistral": "conciliadora"
  }
}
```

## Respuesta (HTTP 200)

```json
{
  "id": "acd371d9",
  "pregunta": "¿Debería prohibirse el uso de IA en las pruebas prácticas de programación?",
  "perfiles": {
    "openai": "analitico",
    "mistral": "conciliadora"
  },
  "turnos": [
    {
      "orden": 1,
      "participante": "Atlas",
      "proveedor": "openai",
      "perfil": "analitico",
      "texto": "Debería prohibirse el uso de IA en las pruebas prácticas de programación porque puede socavar el proceso de aprendizaje. Si los estudiantes dependen de herramientas automatizadas, se pierden habilidades fundamentales, como la resolución de problemas y el pensamiento crítico. La programación es un arte que requiere práctica y comprensión profunda, y el uso de IA puede llevar a resultados que no reflejan verdaderamente la capacidad del estudiante."
    },
    {
      "orden": 2,
      "participante": "Brisa",
      "proveedor": "mistral",
      "perfil": "conciliadora",
      "texto": "Entiendo tu preocupación por el aprendizaje real, pero prohibir la IA por completo podría ser contraproducente. En lugar de eso, podríamos permitir su uso pero evaluar también el proceso de pensamiento del estudiante, como en un \"laboratorio abierto\" donde explique cada paso. Así validamos su comprensión, no solo el código final."
    },
    {
      "orden": 3,
      "participante": "Atlas",
      "proveedor": "openai",
      "perfil": "analitico",
      "texto": "Tienes razón en que evaluar el proceso de pensamiento puede ser valioso, pero permitir el uso de IA en pruebas prácticas aún podría restar importancia a la creatividad y la originalidad del código. Al depender de herramientas, los estudiantes podrían conformarse con soluciones rápidas en lugar de profundizar en conceptos. Sería mejor establecer un balance, donde se fomente el uso ético de la IA en situaciones de apoyo, pero no en evaluaciones que buscan medir el entendimiento profundo."
    },
    {
      "orden": 4,
      "participante": "Brisa",
      "proveedor": "mistral",
      "perfil": "conciliadora",
      "texto": "Coincido en que la originalidad es clave, pero prohibir la IA en pruebas también limita su futuro profesional. ¿Por qué no dividir las evaluaciones en dos partes: una donde el estudiante demuestre su base sin ayuda y otra donde use IA para optimizar, mostrando así su capacidad de mejora? Así medimos tanto el conocimiento como la adaptación a herramientas reales."
    }
  ],
  "moderadora": {
    "nombre": "Nova",
    "proveedor": "ollama",
    "sintesis": {
      "acuerdos": [
        "Ambos reconocen la importancia de evaluar el proceso de pensamiento del estudiante más allá del código final.",
        "Ambos valoran la originalidad y el entendimiento profundo como aspectos clave."
      ],
      "desacuerdos": [
        "Atlas cree que el uso de IA en pruebas prácticas socava habilidades fundamentales, mientras Brisa considera que restringirlo completamente limita la preparación profesional.",
        "Atlas defiende una prohibición total, mientras Brisa propone un uso diferenciado según el tipo de evaluación."
      ],
      "cuestionAbierta": "¿Cómo equilibrar la evaluación tradicional con la integración ética de herramientas tecnológicas en el proceso de aprendizaje?"
    }
  }
}
```

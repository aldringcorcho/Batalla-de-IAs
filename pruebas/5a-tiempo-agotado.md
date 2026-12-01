# Tiempo de espera agotado en Mistral (límite forzado a 10 ms)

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

## Respuesta (HTTP 504)

```json
{
  "id": "cbfa65c8",
  "error": {
    "parte": "mistral",
    "codigo": "tiempo_agotado",
    "mensaje": "Mistral superó el tiempo de espera (0.01 s)"
  },
  "turnos": [
    {
      "orden": 1,
      "participante": "Atlas",
      "proveedor": "openai",
      "perfil": "analitico",
      "texto": "Prohibir el móvil en los institutos podría disminuir distracciones y mejorar el rendimiento académico, tal como indican estudios que muestran una correlación negativa entre el uso del móvil y el rendimiento en exámenes. Sin embargo, es importante considerar el hecho de que muchos recursos educativos ahora dependen de la tecnología, lo que sugiere que un enfoque equilibrado que fomente un uso responsable podría ser más efectivo. Por lo tanto, en lugar de una prohibición total, se podría implementar una regulación que limite su uso en momentos inapropiados."
    }
  ]
}
```

## Registro del servidor

```text
[debate cbfa65c8] inicio; perfiles openai=analitico mistral=esceptico
[debate cbfa65c8] -> openai (gpt-4o-mini) turno 1
[debate cbfa65c8] <- openai OK en 2343 ms, 561 caracteres
[debate cbfa65c8] -> mistral (mistral-small-latest) turno 2
[debate cbfa65c8] <- mistral FALLO en 12 ms (tiempo_agotado: Mistral superó el tiempo de espera (0.01 s))
```

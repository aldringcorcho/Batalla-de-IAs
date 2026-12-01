# Error de OpenAI (clave no válida a propósito)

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

## Respuesta (HTTP 502)

```json
{
  "id": "03f4c6ce",
  "error": {
    "parte": "openai",
    "codigo": "error_proveedor",
    "mensaje": "OpenAI devolvió un error (401)"
  },
  "turnos": []
}
```

## Registro del servidor

```text
[debate 03f4c6ce] inicio; perfiles openai=analitico mistral=esceptico
[debate 03f4c6ce] -> openai (gpt-4o-mini) turno 1
[debate 03f4c6ce] <- openai FALLO en 303 ms (error_proveedor: OpenAI devolvió un error (401))
```

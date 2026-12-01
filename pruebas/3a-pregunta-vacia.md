# Pregunta vacía

## Petición

POST /api/debate

```json
{
  "pregunta": "   ",
  "perfiles": {
    "openai": "analitico",
    "mistral": "esceptico"
  }
}
```

## Respuesta (HTTP 400)

```json
{
  "error": {
    "parte": "entrada",
    "codigo": "entrada_invalida",
    "mensaje": "La pregunta no puede estar vacía"
  }
}
```

## Registro del servidor

```text
[debate 3991d446] petición rechazada sin llamar a los modelos: La pregunta no puede estar vacía
```

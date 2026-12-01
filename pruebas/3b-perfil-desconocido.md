# Perfil desconocido

## Petición

POST /api/debate

```json
{
  "pregunta": "¿Debería prohibirse el móvil en los institutos?",
  "perfiles": {
    "openai": "analitico",
    "mistral": "__proto__"
  }
}
```

## Respuesta (HTTP 400)

```json
{
  "error": {
    "parte": "entrada",
    "codigo": "entrada_invalida",
    "mensaje": "Perfil desconocido o ausente. Perfiles válidos: analitico, esceptico, optimista, etico, comunista-hippie, extremista"
  }
}
```

## Registro del servidor

```text
[debate a392107d] petición rechazada sin llamar a los modelos: Perfil desconocido o ausente. Perfiles válidos: analitico, esceptico, optimista, etico, comunista-hippie, extremista
```

# Modo en directo (el que usa la interfaz)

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
{"tipo":"turno","turno":{"orden":1,"participante":"Atlas","proveedor":"openai","perfil":"analitico","texto":""}}
{"tipo":"texto","orden":1,"fragmento":"Ex"}
{"tipo":"texto","orden":1,"fragmento":"isten"}
{"tipo":"texto","orden":1,"fragmento":" estudios"}
{"tipo":"texto","orden":1,"fragmento":" que"}
{"tipo":"texto","orden":1,"fragmento":" indican"}
{"tipo":"texto","orden":1,"fragmento":" que"}
{"tipo":"texto","orden":1,"fragmento":" la"}
{"tipo":"texto","orden":1,"fragmento":" presencia"}
{"tipo":"texto","orden":1,"fragmento":" de"}
{"tipo":"texto","orden":1,"fragmento":" móviles"}
{"tipo":"texto","orden":1,"fragmento":" en"}
{"tipo":"texto","orden":1,"fragmento":" el"}
{"tipo":"texto","orden":1,"fragmento":" aula"}
{"tipo":"texto","orden":1,"fragmento":" puede"}
{"tipo":"texto","orden":1,"fragmento":" afectar"}
{"tipo":"texto","orden":1,"fragmento":" negativ"}
{"tipo":"texto","orden":1,"fragmento":"amente"}
{"tipo":"texto","orden":1,"fragmento":" la"}
{"tipo":"texto","orden":1,"fragmento":" concentración"}
{"tipo":"texto","orden":1,"fragmento":" y"}
{"tipo":"texto","orden":1,"fragmento":" el"}
{"tipo":"texto","orden":1,"fragmento":" rendimiento"}
{"tipo":"texto","orden":1,"fragmento":" académico"}
{"tipo":"texto","orden":1,"fragmento":","}
{"tipo":"texto","orden":1,"fragmento":" con"}
{"tipo":"texto","orden":1,"fragmento":" una"}
{"tipo":"texto","orden":1,"fragmento":" dismin"}
{"tipo":"texto","orden":1,"fragmento":"ución"}
{"tipo":"texto","orden":1,"fragmento":" de"}
{"tipo":"texto","orden":1,"fragmento":" hasta"}
{"tipo":"texto","orden":1,"fragmento":" un"}
{"tipo":"texto","orden":1,"fragmento":" "}
{"tipo":"texto","orden":1,"fragmento":"20"}
{"tipo":"texto","orden":1,"fragmento":"%"}
{"tipo":"texto","orden":1,"fragmento":" en"}
{"tipo":"texto","orden":1,"fragmento":" la"}
{"tipo":"texto","orden":1,"fragmento":" ret"}
{"tipo":"texto","orden":1,"fragmento":"ención"}
{"tipo":"texto","orden":1,"fragmento":" de"}
{"tipo":"texto","orden":1,"fragmento":" información"}
{"tipo":"texto","orden":1,"fragmento":"."}
{"tipo":"texto","orden":1,"fragmento":" Sin"}
{"tipo":"texto","orden":1,"fragmento":" embargo"}
{"tipo":"texto","orden":1,"fragmento":","}
{"tipo":"texto","orden":1,"fragmento":" también"}
{"tipo":"texto","orden":1,"fragmento":" se"}
{"tipo":"texto","orden":1,"fragmento":" pueden"}
{"tipo":"texto","orden":1,"fragmento":" implementar"}
{"tipo":"texto","orden":1,"fragmento":" políticas"}
{"tipo":"texto","orden":1,"fragmento":" que"}
{"tipo":"texto","orden":1,"fragmento":" regul"}
{"tipo":"texto","orden":1,"fragmento":"en"}
{"tipo":"texto","orden":1,"fragmento":" su"}
{"tipo":"texto","orden":1,"fragmento":" uso"}
{"tipo":"texto","orden":1,"fragmento":" sin"}
{"tipo":"texto","orden":1,"fragmento":" necesidad"}
{"tipo":"texto","orden":1,"fragmento":" de"}
{"tipo":"texto","orden":1,"fragmento":" prohib"}
{"tipo":"texto","orden":1,"fragmento":"ir"}
{"tipo":"texto","orden":1,"fragmento":"los"}
{"tipo":"texto","orden":1,"fragmento":" por"}
{"tipo":"texto","orden":1,"fragmento":" completo"}
{"tipo":"texto","orden":1,"fragmento":","}
{"tipo":"texto","orden":1,"fragmento":" favore"}
{"tipo":"texto","orden":1,"fragmento":"ciendo"}
{"tipo":"texto","orden":1,"fragmento":" un"}
{"tipo":"texto","orden":1,"fragmento":" enfoque"}
{"tipo":"texto","orden":1,"fragmento":" más"}
{"tipo":"texto","orden":1,"fragmento":" equilibr"}
{"tipo":"texto","orden":1,"fragmento":"ado"}
{"tipo":"texto","orden":1,"fragmento":"."}
{"tipo":"texto","orden":1,"fragmento":" Por"}
{"tipo":"texto","orden":1,"fragmento":" lo"}
{"tipo":"texto","orden":1,"fragmento":" tanto"}
{"tipo":"texto","orden":1,"fragmento":","}
{"tipo":"texto","orden":1,"fragmento":" la"}
{"tipo":"texto","orden":1,"fragmento":" prohib"}
{"tipo":"texto","orden":1,"fragmento":"ición"}
{"tipo":"texto","orden":1,"fragmento":" total"}
{"tipo":"texto","orden":1,"fragmento":" podría"}
{"tipo":"texto","orden":1,"fragmento":" no"}
{"tipo":"texto","orden":1,"fragmento":" ser"}
{"tipo":"texto","orden":1,"fragmento":" la"}
{"tipo":"texto","orden":1,"fragmento":" solución"}
{"tipo":"texto","orden":1,"fragmento":" más"}
{"tipo":"texto","orden":1,"fragmento":" efectiva"}
{"tipo":"texto","orden":1,"fragmento":"."}
{"tipo":"turno","turno":{"orden":2,"participante":"Brisa","proveedor":"mistral","perfil":"esceptico","texto":""}}
{"tipo":"texto","orden":2,"fragmento":"¿"}
{"tipo":"texto","orden":2,"fragmento":"Qué estudios"}
{"tipo":"texto","orden":2,"fragmento":" concretos aval"}
{"tipo":"texto","orden":2,"fragmento":"an esa"}
{"tipo":"texto","orden":2,"fragmento":" dismin"}
{"tipo":"texto","orden":2,"fragmento":"ución del 2"}
{"tipo":"texto","orden":2,"fragmento":"0% en"}
{"tipo":"texto","orden":2,"fragmento":" ret"}
{"tipo":"texto","orden":2,"fragmento":"ención? ¿No"}
{"tipo":"texto","orden":2,"fragmento":" podrían"}
{"tipo":"texto","orden":2,"fragmento":" esos"}
{"tipo":"texto","orden":2,"fragmento":" datos"}
{"tipo":"texto","orden":2,"fragmento":" estar"}
{"tipo":"texto","orden":2,"fragmento":" ses"}
{"tipo":"texto","orden":2,"fragmento":"g"}
{"tipo":"texto","orden":2,"fragmento":"ados por factores como"}
{"tipo":"texto","orden":2,"fragmento":" el"}
{"tipo":"texto","orden":2,"fragmento":" diseño"}
{"tipo":"texto","orden":2,"fragmento":" del"}
{"tipo":"texto","orden":2,"fragmento":" estudio o"}
{"tipo":"texto","orden":2,"fragmento":" la muestra"}
{"tipo":"texto","orden":2,"fragmento":" utilizada"}
{"tipo":"texto","orden":2,"fragmento":"? Además"}
{"tipo":"texto","orden":2,"fragmento":", si"}
{"tipo":"texto","orden":2,"fragmento":" las"}
{"tipo":"texto","orden":2,"fragmento":" políticas de"}
{"tipo":"texto","orden":2,"fragmento":" regulación ya"}
{"tipo":"texto","orden":2,"fragmento":" existen"}
{"tipo":"texto","orden":2,"fragmento":" en"}
{"tipo":"texto","orden":2,"fragmento":" algunos centros"}
{"tipo":"texto","orden":2,"fragmento":", ¿por"}
{"tipo":"texto","orden":2,"fragmento":" qué no se eval"}
{"tipo":"texto","orden":2,"fragmento":"úa su eficacia"}
{"tipo":"texto","orden":2,"fragmento":" antes"}
{"tipo":"texto","orden":2,"fragmento":" de descart"}
{"tipo":"texto","orden":2,"fragmento":"ar la"}
{"tipo":"texto","orden":2,"fragmento":" prohibición total?"}
{"tipo":"turno","turno":{"orden":3,"participante":"Atlas","proveedor":"openai","perfil":"analitico","texto":""}}
{"tipo":"texto","orden":3,"fragmento":"Ex"}
{"tipo":"texto","orden":3,"fragmento":"isten"}
{"tipo":"texto","orden":3,"fragmento":" estudios"}
{"tipo":"texto","orden":3,"fragmento":","}
{"tipo":"texto","orden":3,"fragmento":" como"}
{"tipo":"texto","orden":3,"fragmento":" el"}
{"tipo":"texto","orden":3,"fragmento":" publicado"}
{"tipo":"texto","orden":3,"fragmento":" en"}
{"tipo":"texto","orden":3,"fragmento":" la"}
{"tipo":"texto","orden":3,"fragmento":" revista"}
{"tipo":"texto","orden":3,"fragmento":" \""}
{"tipo":"texto","orden":3,"fragmento":"Educational"}
{"tipo":"texto","orden":3,"fragmento":" Psychology"}
{"tipo":"texto","orden":3,"fragmento":"\","}
{"tipo":"texto","orden":3,"fragmento":" que"}
{"tipo":"texto","orden":3,"fragmento":" anal"}
{"tipo":"texto","orden":3,"fragmento":"izan"}
{"tipo":"texto","orden":3,"fragmento":" el"}
{"tipo":"texto","orden":3,"fragmento":" impacto"}
{"tipo":"texto","orden":3,"fragmento":" del"}
{"tipo":"texto","orden":3,"fragmento":" uso"}
{"tipo":"texto","orden":3,"fragmento":" del"}
{"tipo":"texto","orden":3,"fragmento":" móvil"}
{"tipo":"texto","orden":3,"fragmento":" en"}
{"tipo":"texto","orden":3,"fragmento":" ent"}
{"tipo":"texto","orden":3,"fragmento":"ornos"}
{"tipo":"texto","orden":3,"fragmento":" educativos"}
{"tipo":"texto","orden":3,"fragmento":" y"}
{"tipo":"texto","orden":3,"fragmento":" evid"}
{"tipo":"texto","orden":3,"fragmento":"enc"}
{"tipo":"texto","orden":3,"fragmento":"ian"}
{"tipo":"texto","orden":3,"fragmento":" esas"}
{"tipo":"texto","orden":3,"fragmento":" dismin"}
{"tipo":"texto","orden":3,"fragmento":"uciones"}
{"tipo":"texto","orden":3,"fragmento":" en"}
{"tipo":"texto","orden":3,"fragmento":" la"}
{"tipo":"texto","orden":3,"fragmento":" ret"}
{"tipo":"texto","orden":3,"fragmento":"ención"}
{"tipo":"texto","orden":3,"fragmento":"."}
{"tipo":"texto","orden":3,"fragmento":" Es"}
{"tipo":"texto","orden":3,"fragmento":" cierto"}
{"tipo":"texto","orden":3,"fragmento":" que"}
{"tipo":"texto","orden":3,"fragmento":" cualquier"}
{"tipo":"texto","orden":3,"fragmento":" estudio"}
{"tipo":"texto","orden":3,"fragmento":" puede"}
{"tipo":"texto","orden":3,"fragmento":" tener"}
{"tipo":"texto","orden":3,"fragmento":" limit"}
{"tipo":"texto","orden":3,"fragmento":"aciones"}
{"tipo":"texto","orden":3,"fragmento":","}
{"tipo":"texto","orden":3,"fragmento":" por"}
{"tipo":"texto","orden":3,"fragmento":" lo"}
{"tipo":"texto","orden":3,"fragmento":" que"}
{"tipo":"texto","orden":3,"fragmento":" es"}
{"tipo":"texto","orden":3,"fragmento":" crucial"}
{"tipo":"texto","orden":3,"fragmento":" revisar"}
{"tipo":"texto","orden":3,"fragmento":" diversos"}
{"tipo":"texto","orden":3,"fragmento":" estudios"}
{"tipo":"texto","orden":3,"fragmento":" y"}
{"tipo":"texto","orden":3,"fragmento":" sus"}
{"tipo":"texto","orden":3,"fragmento":" metod"}
{"tipo":"texto","orden":3,"fragmento":"ologías"}
{"tipo":"texto","orden":3,"fragmento":" para"}
{"tipo":"texto","orden":3,"fragmento":" obtener"}
{"tipo":"texto","orden":3,"fragmento":" una"}
{"tipo":"texto","orden":3,"fragmento":" visión"}
{"tipo":"texto","orden":3,"fragmento":" más"}
{"tipo":"texto","orden":3,"fragmento":" completa"}
{"tipo":"texto","orden":3,"fragmento":"."}
{"tipo":"texto","orden":3,"fragmento":" Además"}
{"tipo":"texto","orden":3,"fragmento":","}
{"tipo":"texto","orden":3,"fragmento":" evaluar"}
{"tipo":"texto","orden":3,"fragmento":" la"}
{"tipo":"texto","orden":3,"fragmento":" eficacia"}
{"tipo":"texto","orden":3,"fragmento":" de"}
{"tipo":"texto","orden":3,"fragmento":" las"}
{"tipo":"texto","orden":3,"fragmento":" políticas"}
{"tipo":"texto","orden":3,"fragmento":" existentes"}
{"tipo":"texto","orden":3,"fragmento":" podría"}
{"tipo":"texto","orden":3,"fragmento":" proporcionar"}
{"tipo":"texto","orden":3,"fragmento":" una"}
{"tipo":"texto","orden":3,"fragmento":" base"}
{"tipo":"texto","orden":3,"fragmento":" más"}
{"tipo":"texto","orden":3,"fragmento":" sólida"}
{"tipo":"texto","orden":3,"fragmento":" para"}
{"tipo":"texto","orden":3,"fragmento":" decidir"}
{"tipo":"texto","orden":3,"fragmento":" si"}
{"tipo":"texto","orden":3,"fragmento":" la"}
{"tipo":"texto","orden":3,"fragmento":" prohib"}
{"tipo":"texto","orden":3,"fragmento":"ición"}
{"tipo":"texto","orden":3,"fragmento":" es"}
{"tipo":"texto","orden":3,"fragmento":" necesaria"}
{"tipo":"texto","orden":3,"fragmento":" o"}
{"tipo":"texto","orden":3,"fragmento":" si"}
{"tipo":"texto","orden":3,"fragmento":" una"}
{"tipo":"texto","orden":3,"fragmento":" regulación"}
{"tipo":"texto","orden":3,"fragmento":" más"}
{"tipo":"texto","orden":3,"fragmento":" estrict"}
{"tipo":"texto","orden":3,"fragmento":"a"}
{"tipo":"texto","orden":3,"fragmento":" podría"}
{"tipo":"texto","orden":3,"fragmento":" ser"}
{"tipo":"texto","orden":3,"fragmento":" suficiente"}
{"tipo":"texto","orden":3,"fragmento":"."}
{"tipo":"turno","turno":{"orden":4,"participante":"Brisa","proveedor":"mistral","perfil":"esceptico","texto":""}}
{"tipo":"texto","orden":4,"fragmento":"¿"}
{"tipo":"texto","orden":4,"fragmento":"Pod"}
{"tipo":"texto","orden":4,"fragmento":"rías compartir"}
{"tipo":"texto","orden":4,"fragmento":" el enlace"}
{"tipo":"texto","orden":4,"fragmento":" o referencia"}
{"tipo":"texto","orden":4,"fragmento":" exact"}
{"tipo":"texto","orden":4,"fragmento":"a de"}
{"tipo":"texto","orden":4,"fragmento":" ese estudio en"}
{"tipo":"texto","orden":4,"fragmento":" *Educational"}
{"tipo":"texto","orden":4,"fragmento":" Psychology*?"}
{"tipo":"texto","orden":4,"fragmento":" Incluso"}
{"tipo":"texto","orden":4,"fragmento":" con"}
{"tipo":"texto","orden":4,"fragmento":" metod"}
{"tipo":"texto","orden":4,"fragmento":"ologías revis"}
{"tipo":"texto","orden":4,"fragmento":"adas, ¿"}
{"tipo":"texto","orden":4,"fragmento":"no"}
{"tipo":"texto","orden":4,"fragmento":" hay contrad"}
{"tipo":"texto","orden":4,"fragmento":"icciones en otros"}
{"tipo":"texto","orden":4,"fragmento":" estudios similares"}
{"tipo":"texto","orden":4,"fragmento":" que"}
{"tipo":"texto","orden":4,"fragmento":" muest"}
{"tipo":"texto","orden":4,"fragmento":"ren que"}
{"tipo":"texto","orden":4,"fragmento":" el móvil"}
{"tipo":"texto","orden":4,"fragmento":","}
{"tipo":"texto","orden":4,"fragmento":" en ciertos"}
{"tipo":"texto","orden":4,"fragmento":" contextos, mejora"}
{"tipo":"texto","orden":4,"fragmento":" el"}
{"tipo":"texto","orden":4,"fragmento":" aprendizaje ("}
{"tipo":"texto","orden":4,"fragmento":"ej.: acceso"}
{"tipo":"texto","orden":4,"fragmento":" a recursos digital"}
{"tipo":"texto","orden":4,"fragmento":"es)? Y"}
{"tipo":"texto","orden":4,"fragmento":" si las"}
{"tipo":"texto","orden":4,"fragmento":" políticas actuales"}
{"tipo":"texto","orden":4,"fragmento":" son \""}
{"tipo":"texto","orden":4,"fragmento":"ins"}
{"tipo":"texto","orden":4,"fragmento":"uficientes\","}
{"tipo":"texto","orden":4,"fragmento":" ¿no"}
{"tipo":"texto","orden":4,"fragmento":" estar"}
{"tipo":"texto","orden":4,"fragmento":"íamos normal"}
{"tipo":"texto","orden":4,"fragmento":"izando un"}
{"tipo":"texto","orden":4,"fragmento":" problema en"}
{"tipo":"texto","orden":4,"fragmento":" lugar de err"}
{"tipo":"texto","orden":4,"fragmento":"adic"}
{"tipo":"texto","orden":4,"fragmento":"arlo?"}
{"tipo":"moderando"}
{"tipo":"sintesis","moderadora":{"nombre":"Nova","proveedor":"ollama","sintesis":{"acuerdos":["El uso de móviles en el aula puede afectar el rendimiento académico negativamente.","Es importante revisar las metodologías de los estudios.","Las políticas de regulación existen en algunos centros."],"desacuerdos":["Atlas sugiere prohibición total, pero Brisa cree que los estudios pueden estar sesgados y requieren validación.","Brisa señala contradicciones con estudios que muestran beneficios del móvil en el aprendizaje."],"cuestionAbierta":"¿La prohibición total es la solución más efectiva o debería enfatizarse la evaluación de opciones de regulación basadas en evidencia?"}}}

```

## Registro del servidor

```text
[debate 0900b7dc] inicio; perfiles openai=analitico mistral=esceptico
[debate 0900b7dc] -> openai (gpt-4o-mini) turno 1
[debate 0900b7dc] <- openai OK en 2153 ms, 439 caracteres
[debate 0900b7dc] -> mistral (mistral-small-latest) turno 2
[debate 0900b7dc] <- mistral OK en 1174 ms, 315 caracteres
[debate 0900b7dc] -> openai (gpt-4o-mini) turno 3
[debate 0900b7dc] <- openai OK en 2384 ms, 548 caracteres
[debate 0900b7dc] -> mistral (mistral-small-latest) turno 4
[debate 0900b7dc] <- mistral OK en 1087 ms, 401 caracteres
[debate 0900b7dc] -> ollama (deepseek-r1:8b) síntesis de la moderadora
[debate 0900b7dc] <- ollama OK en 76792 ms, 612 caracteres
[debate 0900b7dc] debate completado
```

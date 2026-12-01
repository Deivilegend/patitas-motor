 cabeza
   │
   ▼
┌────────────────────────┐     ┌────────────────────────┐     ┌────────────────────────┐
│ nodo1                  │     │ nodo2                  │     │ nodo3                  │
│ dato:                  │     │ dato:                  │     │ dato:                  │
│  02/02/2026            │     │  15/03/2026            │     │  20/05/2026            │
│  Vacunacion            │     │  Control de peso       │     │  Limpieza dental       │
│  Dra. Ríos   $85.000   │     │  Dr. Gómez   $40.000   │     │  Dra. Ríos  $150.000   │
│ siguiente ─────────────┼────►│ siguiente ─────────────┼────►│ siguiente ─────────────┼────► null
└────────────────────────┘     └────────────────────────┘     └────────────────────────┘

 Historíal de atenciones de lola

Fecha: 02/02/2026
Motivo: Vacunacion
Veterinario: Dra. Ríos
Costo: $85.000
---
Fecha: 15/03/2026
Motivo: Control de peso
Veterinario: Dr. Gómez
Costo: $40.000
---
Fecha: 20/05/2026
Motivo: Limpieza dental
Veterinario: Dra. Ríos
Costo: $150.000
---

==============================================================================================================================================================

Costo total del historial: $275.000

 cabeza
   │
   ▼
┌──────────────────┐            ┌──────────────────┐     ┌──────────────────┐
│ nodo1            │            │ nodo2            │     │ nodo3            │
│ Vacunacion       │            │ Control de peso  │     │ Limpieza dental  │
│ $85.000          │            │ $40.000          │     │ $150.000         │
│ siguiente ───────┼──► null    │ siguiente ───────┼────►│ siguiente ───────┼──► null
└──────────────────┘     ✂      └──────────────────┘     └──────────────────┘
                                 ▲
                                 └── ninguna flecha llega aquí desde la cabeza

 Historíal de atenciones de lola

Fecha: 02/02/2026
Motivo: Vacunacion
Veterinario: Dra. Ríos
Costo: $85.000
---

Costo total del historial: $85.000

¿Qué ocurre con el recorrido?

El recorrido muestra únicamente la primera atención (Vacunación) y termina. Las atenciones de Control de peso y Limpieza dental "desaparecen" del historial y el costo total queda incorrecto.

¿Por qué ocurre?
El recorrido solo avanza siguiendo las flechas. El ciclo hace actual = actual.siguiente. Al visitar nodo1, su siguiente ahora es null, así que actual pasa a valer null y la condición while (actual !== null) se vuelve falsa. El ciclo cree que llegó al final de la lista.
Una lista enlazada no tiene índices. A diferencia de un arreglo (arr[1], arr[2]), no se puede saltar directamente a un nodo. La única forma de llegar a nodo2 desde la cabeza era la referencia guardada en nodo1. Al borrarla, se corta el único camino.
Los nodos no se borran, quedan inalcanzables. nodo2 y nodo3 siguen existiendo en memoria, y nodo2 todavía apunta a nodo3, pero desde cabeza nadie puede llegar a ellos. En este programa siguen vivos solo porque las variables nodo2 y nodo3 aún los referencian. Si esas variables no existieran, el recolector de basura (garbage collector) de JavaScript los eliminaría y los datos se perderían para siempre.
No aparece ningún error. El programa no lanza excepciones: simplemente entrega un historial incompleto y un total incorrecto. Es un fallo silencioso, y por eso es peligroso.

Conclusión

En una lista enlazada, la integridad de la estructura depende de cada enlace siguiente. Perder uno solo corta la cadena y todo lo que viene después queda inaccesible desde la cabeza.

Por eso, al insertar o eliminar nodos, primero hay que conservar la referencia al resto de la lista y solo después reasignar el enlace. Por ejemplo, para eliminar nodo2 correctamente:

nodo1.siguiente = nodo2.siguiente;   // nodo1 ahora apunta a nodo3; la cadena no se rompe
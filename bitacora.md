# Bitácora – Lista enlazada: historial de atenciones de Lola

## 1. Código base

**`src/Nodo.js`**

```javascript
class Nodo {
    constructor(dato){
        this.dato = dato;
        this.siguiente = null;
    }
}

module.exports = Nodo;
```

Cada nodo guarda dos cosas:
- `dato`: la información de la atención (fecha, motivo, veterinario, costo).
- `siguiente`: una referencia al próximo nodo de la lista (empieza en `null`).

En el programa principal se crean tres nodos y se enlazan así:

```javascript
nodo1.siguiente = nodo2;
nodo2.siguiente = nodo3;

const cabeza = nodo1;
```

---

## 2. Diagrama de nodos y flechas (estado original)

```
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
```

Versión resumida:

```
cabeza → [Vacunacion | •] → [Control de peso | •] → [Limpieza dental | •] → null
```

Observaciones:
- `cabeza` es la **única puerta de entrada** a la lista.
- Cada flecha es la referencia guardada en `siguiente`.
- El último nodo apunta a `null`; esa es la señal para que el recorrido termine.

### Resultado del recorrido original

```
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

Costo total del historial: $275.000
```

Se recorren **3 nodos** y el costo total es **$275.000**.

---

## 3. Experimento: perder un enlace a propósito

Después de enlazar los nodos, agrego esta línea:

```javascript
nodo1.siguiente = null;   // se "pierde" el enlace nodo1 → nodo2
```

### Diagrama después del cambio

```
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
```

### Resultado obtenido al ejecutar

```
 Historíal de atenciones de lola

Fecha: 02/02/2026
Motivo: Vacunacion
Veterinario: Dra. Ríos
Costo: $85.000
---

Costo total del historial: $85.000
```

Solo se recorre **1 nodo** y el total baja de $275.000 a **$85.000**.

---

## 4. ¿Qué ocurre con el recorrido?

El recorrido muestra únicamente la primera atención (Vacunación) y termina.
Las atenciones de *Control de peso* y *Limpieza dental* "desaparecen" del historial
y el costo total queda incorrecto.

## 5. ¿Por qué ocurre?

1. **El recorrido solo avanza siguiendo las flechas.**
   El ciclo hace `actual = actual.siguiente`. Al visitar `nodo1`, su `siguiente`
   ahora es `null`, así que `actual` pasa a valer `null` y la condición
   `while (actual !== null)` se vuelve falsa. El ciclo cree que llegó al final de la lista.

2. **Una lista enlazada no tiene índices.**
   A diferencia de un arreglo (`arr[1]`, `arr[2]`), no se puede saltar directamente a un nodo.
   La única forma de llegar a `nodo2` desde la `cabeza` era la referencia guardada en `nodo1`.
   Al borrarla, se corta el único camino.

3. **Los nodos no se borran, quedan inalcanzables.**
   `nodo2` y `nodo3` siguen existiendo en memoria, y `nodo2` todavía apunta a `nodo3`,
   pero desde `cabeza` nadie puede llegar a ellos. En este programa siguen vivos solo porque
   las variables `nodo2` y `nodo3` aún los referencian. Si esas variables no existieran,
   el **recolector de basura (garbage collector)** de JavaScript los eliminaría
   y los datos se perderían para siempre.

4. **No aparece ningún error.**
   El programa no lanza excepciones: simplemente entrega un historial incompleto y un total
   incorrecto. Es un fallo silencioso, y por eso es peligroso.

---

## 6. Conclusión

En una lista enlazada, la integridad de la estructura depende de cada enlace `siguiente`.
Perder uno solo corta la cadena y todo lo que viene después queda inaccesible desde la cabeza.

Por eso, al insertar o eliminar nodos, primero hay que conservar la referencia al resto de
la lista y solo después reasignar el enlace. Por ejemplo, para eliminar `nodo2` correctamente:

```javascript
nodo1.siguiente = nodo2.siguiente;   // nodo1 ahora apunta a nodo3; la cadena no se rompe
```

y **no** `nodo1.siguiente = null`, que corta todo lo que sigue.

---

## 7. Qué referencias cambian al agregar nodos

En todos los casos el nodo nuevo es:

```javascript
const nuevo = new Nodo({ fecha: "10/07/2026", motivo: "Desparasitación", veterinario: "Dr. Gómez", costo: 30000 });
// recién creado: nuevo.siguiente === null
```

La lista solo se maneja con la referencia `cabeza` (no hay referencia `cola`).

Convención de los diagramas:
- `★` marca una referencia que **cambia**.
- `[A]`, `[B]`, `[C]` son nodos que ya estaban en la lista.

---

### 7.1 Agregar al INICIO

Pasos (siempre los mismos, en este orden):

```javascript
nuevo.siguiente = cabeza;   // 1. el nuevo apunta a lo que antes era el primero
cabeza = nuevo;             // 2. la cabeza pasa a ser el nuevo
```

#### a) Lista vacía

```
ANTES                         DESPUÉS

cabeza ──► null               cabeza ★
                                │
                                ▼
                              [nuevo | •] ──► null
```

| Referencia | Antes | Después |
|---|---|---|
| `cabeza` ★ | `null` | `nuevo` |
| `nuevo.siguiente` | `null` | `null` (se le asigna `cabeza`, que era `null`; no cambia de valor) |

#### b) Lista con un nodo

```
ANTES                         DESPUÉS

cabeza                        cabeza ★
  │                             │
  ▼                             ▼
 [A | •] ──► null             [nuevo | •] ★──► [A | •] ──► null
```

| Referencia | Antes | Después |
|---|---|---|
| `cabeza` ★ | `A` | `nuevo` |
| `nuevo.siguiente` ★ | `null` | `A` |
| `A.siguiente` | `null` | `null` (no se toca) |

#### c) Lista con varios nodos

```
ANTES

cabeza
  │
  ▼
 [A | •] ──► [B | •] ──► [C | •] ──► null

DESPUÉS

cabeza ★
  │
  ▼
 [nuevo | •] ★──► [A | •] ──► [B | •] ──► [C | •] ──► null
```

| Referencia | Antes | Después |
|---|---|---|
| `cabeza` ★ | `A` | `nuevo` |
| `nuevo.siguiente` ★ | `null` | `A` |
| `A`, `B`, `C` | sin cambios | sin cambios |

**Observación:** agregar al inicio cambia siempre las mismas 2 referencias,
sin importar cuántos nodos tenga la lista. No hay que recorrer nada.

**Cuidado con el orden:** si primero se hace `cabeza = nuevo` y después
`nuevo.siguiente = cabeza`, el nuevo nodo se apunta a sí mismo y se pierde
toda la lista anterior (igual que en el experimento del enlace perdido).

---

### 7.2 Agregar al FINAL

Pasos:

```javascript
if (cabeza === null) {
  cabeza = nuevo;                     // lista vacía: el nuevo es el primero
} else {
  let actual = cabeza;
  while (actual.siguiente !== null) { // avanzar hasta el último nodo
    actual = actual.siguiente;
  }
  actual.siguiente = nuevo;           // el último ahora apunta al nuevo
}
```

#### a) Lista vacía

```
ANTES                         DESPUÉS

cabeza ──► null               cabeza ★
                                │
                                ▼
                              [nuevo | •] ──► null
```

| Referencia | Antes | Después |
|---|---|---|
| `cabeza` ★ | `null` | `nuevo` |
| `nuevo.siguiente` | `null` | `null` |

Es el **único caso** en que agregar al final cambia la `cabeza`,
porque el nodo nuevo es a la vez el primero y el último.

#### b) Lista con un nodo

```
ANTES                         DESPUÉS

cabeza                        cabeza
  │                             │
  ▼                             ▼
 [A | •] ──► null             [A | •] ★──► [nuevo | •] ──► null
```

| Referencia | Antes | Después |
|---|---|---|
| `cabeza` | `A` | `A` (no cambia) |
| `A.siguiente` ★ | `null` | `nuevo` |
| `nuevo.siguiente` | `null` | `null` |

Aquí `A` es el primero y también el último, así que el `while` no avanza:
`actual` se queda en `A`.

#### c) Lista con varios nodos

```
ANTES

cabeza
  │
  ▼
 [A | •] ──► [B | •] ──► [C | •] ──► null

RECORRIDO para encontrar el último:

 actual: A ──► B ──► C   (C.siguiente === null → se detiene)

DESPUÉS

cabeza
  │
  ▼
 [A | •] ──► [B | •] ──► [C | •] ★──► [nuevo | •] ──► null
```

| Referencia | Antes | Después |
|---|---|---|
| `cabeza` | `A` | `A` (no cambia) |
| `A.siguiente`, `B.siguiente` | sin cambios | sin cambios (solo se leen) |
| `C.siguiente` ★ | `null` | `nuevo` |
| `nuevo.siguiente` | `null` | `null` |

**Observación:** se cambia una sola referencia (la del último nodo), pero para
llegar hasta él hay que recorrer toda la lista. Mientras más nodos haya,
más pasos toma.

---

### 7.3 Resumen

| Caso | Agregar al INICIO | Agregar al FINAL |
|---|---|---|
| Lista vacía | `cabeza`, (`nuevo.siguiente` queda en `null`) | `cabeza` |
| Un nodo | `cabeza`, `nuevo.siguiente` | `A.siguiente` |
| Varios nodos | `cabeza`, `nuevo.siguiente` | `último.siguiente` (después de recorrer) |
| ¿Hay que recorrer? | No | Sí, salvo si la lista está vacía |

**Conclusión:**
- Al **inicio** siempre cambia la `cabeza` y el trabajo es el mismo para cualquier tamaño.
- Al **final** la `cabeza` solo cambia si la lista estaba vacía. En los demás casos
  cambia el `siguiente` del último nodo, y para encontrarlo hay que recorrer la lista.
- El caso de la lista vacía hay que tratarlo aparte al agregar al final: si no se revisa
  `cabeza === null`, el código intenta leer `null.siguiente` y se produce un error.

---

## 8. Complejidad de los métodos de `ListaEnlazada`

| Método | Complejidad | Por qué |
|---|---|---|
| `agregarAlFinal(dato)` | O(1) | Usa `cola` para llegar directo al último nodo; solo cambia `cola.siguiente` y `cola`. No recorre la lista. |
| `agregarAlInicio(dato)` | O(1) | Solo cambia `nuevo.siguiente` y `cabeza`. No recorre la lista. |
| `recorrer(callback)` | O(n) | Visita cada uno de los n nodos una vez. |
| `aArreglo()` | O(n) | Usa `recorrer` para copiar los n datos al arreglo. |
| `estaVacia()` | O(1) | Solo compara `tamanio` con 0. |
| `obtenerTamanio()` | O(1) | Solo devuelve `tamanio`. |
| `buscar(condicion)` | O(n) | En el peor caso (el dato está al final o no existe) revisa los n nodos. |
| `insertarDespuesDe(condicion, dato)` | O(n) | Hay que recorrer hasta encontrar el nodo que cumple la condición. El enlace en sí es O(1). |
| `eliminar(condicion)` | O(n) | Hay que recorrer hasta encontrar el nodo y su `anterior`. Reasignar los enlaces es O(1). |

En la sección 7.2 agregar al final requería recorrer la lista porque solo existía `cabeza`, lo que es O(n). Con la referencia `cola` ese recorrido ya no es necesario y la operación pasa a O(1).

---

## 9. Eliminar un nodo: tres casos

Lista de partida en los tres casos:

```
cabeza                                  cola
  │                                       │
  ▼                                       ▼
 [A | •] ──► [B | •] ──► [C | •] ──► [D | •] ──► null
```

`★` marca una referencia que cambia. `anterior` es el nodo que está justo antes del que se elimina.

### 9.1 Eliminar la cabeza (A)

```
ANTES

cabeza                                  cola
  │                                       │
  ▼                                       ▼
 [A | •] ──► [B | •] ──► [C | •] ──► [D | •] ──► null

DESPUÉS

             cabeza ★                   cola
               │                          │
               ▼                          ▼
 [A]         [B | •] ──► [C | •] ──► [D | •] ──► null
 (queda fuera de la lista)
```

| Referencia | Antes | Después |
|---|---|---|
| `cabeza` ★ | `A` | `B` (`cabeza = cabeza.siguiente`) |
| `cola` | `D` | `D` |
| `tamanio` ★ | 4 | 3 |

Si la lista tenía un solo nodo, `cabeza` pasa a `null` y `cola` también debe pasar a `null`.

### 9.2 Eliminar un nodo intermedio (C)

```
ANTES

cabeza                                  cola
  │                                       │
  ▼                                       ▼
 [A | •] ──► [B | •] ──► [C | •] ──► [D | •] ──► null
              anterior

DESPUÉS

cabeza                                  cola
  │                                       │
  ▼                                       ▼
 [A | •] ──► [B | •] ★─────────────► [D | •] ──► null

                         [C]
                         (queda fuera de la lista)
```

| Referencia | Antes | Después |
|---|---|---|
| `cabeza` | `A` | `A` |
| `B.siguiente` ★ | `C` | `D` (`anterior.siguiente = C.siguiente`) |
| `cola` | `D` | `D` |
| `tamanio` ★ | 4 | 3 |

### 9.3 Eliminar la cola (D)

```
ANTES

cabeza                                  cola
  │                                       │
  ▼                                       ▼
 [A | •] ──► [B | •] ──► [C | •] ──► [D | •] ──► null
                          anterior

DESPUÉS

cabeza                   cola ★
  │                        │
  ▼                        ▼
 [A | •] ──► [B | •] ──► [C | •] ★──► null      [D]
                                                (queda fuera de la lista)
```

| Referencia | Antes | Después |
|---|---|---|
| `cabeza` | `A` | `A` |
| `C.siguiente` ★ | `D` | `null` (`anterior.siguiente = D.siguiente`) |
| `cola` ★ | `D` | `C` (`cola = anterior`) |
| `tamanio` ★ | 4 | 3 |

Para eliminar la cola hay que encontrar a `anterior` recorriendo desde la cabeza, porque cada nodo solo conoce al siguiente, no al anterior.

---

## 10. ¿Por qué eliminar la cola requiere recorrer la lista?

Para eliminar la cola no basta con saber cuál es el último nodo. Hay que modificar el nodo **anterior** a la cola:

```javascript
anterior.siguiente = null;
this.cola = anterior;
```

El problema es que en una lista **simplemente enlazada** cada nodo solo guarda `siguiente`, no `anterior`. Las flechas van en un solo sentido:

```
cabeza                                  cola
  │                                       │
  ▼                                       ▼
 [A | •] ──► [B | •] ──► [C | •] ──► [D | •] ──► null
                          ▲
                          └── necesitamos llegar aquí,
                              pero D no tiene flecha hacia C
```

La referencia `cola` llega directo a `D`, pero desde `D` no se puede volver a `C`. La única forma de encontrar a `C` es empezar en `cabeza` y avanzar hasta el nodo cuyo `siguiente` sea la cola:

```
actual: A ──► B ──► C   (C.siguiente === cola → C es el anterior)
```

Con n nodos son unos n − 1 pasos, por eso eliminar la cola es **O(n)**, aunque tengamos la referencia `cola`.

La referencia `cola` sí hace O(1) **agregar** al final, porque ahí solo se cambia `cola.siguiente`, que es un enlace que sale de la cola y no uno que llega a ella. Para eliminar la cola en O(1) haría falta una **lista doblemente enlazada**, donde cada nodo guarda también `anterior`.

---

## 11. Comparación: `ListaEnlazada` vs. arreglo

| Operación | `ListaEnlazada` | Arreglo | Por qué |
|---|---|---|---|
| Agregar al final | O(1) | O(1) amortizado | La lista usa `cola` y solo cambia dos referencias. El arreglo con `push` escribe en la siguiente posición libre; a veces tiene que crecer y copiar todo, pero en promedio es O(1). |
| Agregar al inicio | O(1) | O(n) | La lista solo cambia `nuevo.siguiente` y `cabeza`. El arreglo con `unshift` tiene que correr todos los elementos una posición a la derecha. |
| Acceder a la atención número k | O(n) | O(1) | La lista no tiene índices: hay que avanzar k veces por `siguiente` desde la `cabeza`. El arreglo llega directo con `arreglo[k]`. |
| Buscar | O(n) | O(n) | En las dos hay que revisar los elementos uno por uno hasta encontrar el que cumple la condición. |
| Eliminar la primera | O(1) | O(n) | La lista solo hace `cabeza = cabeza.siguiente`. El arreglo con `shift` tiene que correr todos los elementos una posición a la izquierda. |
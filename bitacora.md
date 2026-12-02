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

---

## 12. Cola con referencias `frente` y `final`

Se encola al `final` y se desencola por el `frente`.

### 12.1 Después de encolar a Lola, Toby y Mía

```
frente                                final
  │                                     │
  ▼                                     ▼
 [Lola | •] ──► [Toby | •] ──► [Mía | •] ──► null
```

| Referencia | Apunta a |
|---|---|
| `frente` | Lola |
| `final` | Mía |
| `tamanio` | 3 |

### 12.2 Después de desencolar una vez

Sale Lola, que era la primera en llegar.

```
                frente ★               final
                  │                      │
                  ▼                      ▼
 [Lola]         [Toby | •] ──► [Mía | •] ──► null
 (sale de la cola)
```

| Referencia | Antes | Después |
|---|---|---|
| `frente` ★ | Lola | Toby (`frente = frente.siguiente`) |
| `final` | Mía | Mía |
| `tamanio` ★ | 3 | 2 |

`desencolar()` devuelve a Lola.

---

## 13. `Cola` vs. arreglo con `push` y `shift`

### 13.1 Medición

Script: `pruebas/cola.js` (`node pruebas/cola.js`). Encola y luego desencola 100.000 turnos con cada implementación y mide el tiempo con `process.hrtime.bigint()`. Se ejecutó 3 veces con Node v22.

| Operación (100.000 turnos) | Ejecución 1 | Ejecución 2 | Ejecución 3 |
|---|---|---|---|
| `Cola` – encolar | 39,29 ms | 28,16 ms | 27,77 ms |
| `Cola` – desencolar | 2,08 ms | 1,99 ms | 2,05 ms |
| Arreglo – `push` | 24,02 ms | 22,90 ms | 14,36 ms |
| Arreglo – `shift` | 4.856,42 ms | 4.733,49 ms | 9.546,58 ms |

Encolar tarda lo mismo en las dos implementaciones, unos 15 a 40 ms. Desencolar con `shift` tarda entre 4,7 y 9,5 segundos, mientras que la `Cola` lo hace en unos 2 ms: es **más de 2.000 veces más lenta**.

### 13.2 Complejidad

| Operación | `Cola` (nodos) | Arreglo |
|---|---|---|
| Encolar | O(1) | O(1) amortizado (`push`) |
| Desencolar | O(1) | O(n) (`shift`) |
| Encolar n turnos | O(n) | O(n) |
| Desencolar n turnos | O(n) | O(n²) |

### 13.3 Explicación de la diferencia

- **Encolar:** las dos son O(1). La `Cola` enlaza el nuevo nodo en `final`. `push` escribe en la siguiente posición libre del arreglo; de vez en cuando tiene que crecer y copiar los elementos, pero repartido entre todas las inserciones el costo sigue siendo O(1). Por eso los tiempos son parecidos.
- **Desencolar:** aquí está la diferencia. En la `Cola` solo se hace `frente = frente.siguiente`: los demás nodos no se mueven. En el arreglo, `shift` quita el elemento de la posición 0 y tiene que **correr todos los demás una posición a la izquierda** para que el siguiente quede en la posición 0. Con n elementos son n − 1 movimientos.
- **Al vaciar la cola completa:** con el arreglo, el primer `shift` mueve 99.999 elementos, el segundo 99.998, y así sucesivamente. En total son unos n²/2, alrededor de 5.000 millones de movimientos para 100.000 turnos, lo que es O(n²). Con la `Cola`, cada desencolar cuesta lo mismo sin importar cuántos turnos quedan, así que vaciarla es O(n).

**Conclusión:** para una sala de espera, donde los turnos entran por un extremo y salen por el otro, la `Cola` con nodos es la estructura adecuada. El arreglo con `shift` funciona con pocos turnos, pero su costo crece muy rápido a medida que crece la fila.

---

## 14. Cálculo a mano: mañana del sábado

Datos:

| Hora de llegada | Mascota | Tipo | Motivo |
|---|---|---|---|
| 8:00 | Toby | General | Control de vacunas |
| 8:05 | Max | General | Revisión de piel |
| 8:10 | Luna | Urgencia | Intoxicación |
| 8:20 | Simón | General | Corte de uñas |
| 8:25 | Kira | Urgencia | Herida en pata |
| 8:40 | Nala | General | Desparasitación |
| 9:00 | Rocky | Urgencia | Dificultad para respirar |

Reglas:
- Hay un solo consultorio y cada atención dura 20 minutos.
- Cuando el consultorio queda libre, se llama primero al que lleva más tiempo esperando en urgencias. Si no hay urgencias, se llama al que lleva más tiempo esperando en generales.
- Solo se puede atender a quien ya llegó. Si una mascota llega justo en el minuto en que se libera el consultorio, se considera que ya llegó.

### 14.1 Paso a paso

**8:00 – consultorio libre.**
Ya llegaron: Toby.
Urgencias: (vacía) · Generales: Toby
→ Se atiende a **Toby** de 8:00 a 8:20.

**8:20 – consultorio libre.**
Llegaron durante la atención de Toby: Max (8:05), Luna (8:10), Simón (8:20).
Urgencias: Luna · Generales: Max, Simón
→ Hay urgencias, así que se atiende a **Luna** de 8:20 a 8:40.

**8:40 – consultorio libre.**
Llegaron durante la atención de Luna: Kira (8:25), Nala (8:40).
Urgencias: Kira · Generales: Max, Simón, Nala
→ Hay urgencias, así que se atiende a **Kira** de 8:40 a 9:00.

**9:00 – consultorio libre.**
Llegó durante la atención de Kira: Rocky (9:00).
Urgencias: Rocky · Generales: Max, Simón, Nala
→ Hay urgencias, así que se atiende a **Rocky** de 9:00 a 9:20.

**9:20 – consultorio libre.**
No llega nadie más.
Urgencias: (vacía) · Generales: Max, Simón, Nala
→ Se atiende a **Max** de 9:20 a 9:40.

**9:40 – consultorio libre.**
Urgencias: (vacía) · Generales: Simón, Nala
→ Se atiende a **Simón** de 9:40 a 10:00.

**10:00 – consultorio libre.**
Urgencias: (vacía) · Generales: Nala
→ Se atiende a **Nala** de 10:00 a 10:20.

### 14.2 Resultado

| Orden | Mascota | Tipo | Llegada | Inicio | Fin |
|---|---|---|---|---|---|
| 1 | Toby | General | 8:00 | 8:00 | 8:20 |
| 2 | Luna | Urgencia | 8:10 | 8:20 | 8:40 |
| 3 | Kira | Urgencia | 8:25 | 8:40 | 9:00 |
| 4 | Rocky | Urgencia | 9:00 | 9:00 | 9:20 |
| 5 | Max | General | 8:05 | 9:20 | 9:40 |
| 6 | Simón | General | 8:20 | 9:40 | 10:00 |
| 7 | Nala | General | 8:40 | 10:00 | 10:20 |

Toby se atiende primero aunque es consulta general, porque a las 8:00 era el único que había llegado. La regla de "urgencias primero" solo aplica entre quienes ya están esperando; no se puede dejar el consultorio vacío esperando una urgencia que todavía no llega.

Rocky entra a las 9:00 porque llega exactamente cuando se libera el consultorio. Si se considerara que llegó un instante después, a las 9:00 se atendería a Max, y Rocky pasaría a las 9:20.

---

## 15. Simulación vs. cálculo manual

Programa: `src/simulacion.js` (`node src/simulacion.js`).

### 15.1 Resultado del programa

| Orden | Mascota | Tipo | Llegada | Atención | Espera |
|---|---|---|---|---|---|
| 1 | Toby | General | 8:00 | 8:00 | 0 min |
| 2 | Luna | Urgencia | 8:10 | 8:20 | 10 min |
| 3 | Kira | Urgencia | 8:25 | 8:40 | 15 min |
| 4 | Rocky | Urgencia | 9:00 | 9:00 | 0 min |
| 5 | Max | General | 8:05 | 9:20 | 75 min |
| 6 | Simón | General | 8:20 | 9:40 | 80 min |
| 7 | Nala | General | 8:40 | 10:00 | 80 min |

Espera promedio:
- Urgencias: (10 + 15 + 0) / 3 = **8,33 min**
- Generales: (0 + 75 + 80 + 80) / 4 = **58,75 min**

### 15.2 Comparación

| Mascota | Inicio (manual, sección 14) | Inicio (programa) | ¿Coincide? |
|---|---|---|---|
| Toby | 8:00 | 8:00 | ✅ |
| Luna | 8:20 | 8:20 | ✅ |
| Kira | 8:40 | 8:40 | ✅ |
| Rocky | 9:00 | 9:00 | ✅ |
| Max | 9:20 | 9:20 | ✅ |
| Simón | 9:40 | 9:40 | ✅ |
| Nala | 10:00 | 10:00 | ✅ |

El orden de atención y las horas de inicio coinciden en las siete mascotas, así que no hubo error que documentar.

El caso de Rocky coincide porque, en cada minuto, el programa primero registra las llegadas de ese minuto y después llama al siguiente. Así, a las 9:00 Rocky ya está en la cola de urgencias cuando se libera el consultorio, igual que en el cálculo manual.

---

## 16. Pila: ¿nodos o arreglo?

La `Pila` está construida **con nodos**, con una referencia `tope` al último elemento apilado.

| Operación | Con nodos | Con arreglo (`push` / `pop`) |
|---|---|---|
| `apilar` | O(1) siempre | O(1) amortizado |
| `desapilar` | O(1) siempre | O(1) |
| `verTope` | O(1) | O(1) |
| `estaVacia` | O(1) | O(1) |
| `tamanio` | O(1) | O(1) |

Justificación:
- Con nodos, `apilar` y `desapilar` solo cambian la referencia `tope`, así que son O(1) en **todos** los casos. Con un arreglo, `push` es O(1) solo en promedio: cuando el arreglo se llena tiene que crecer y copiar todos sus elementos, y esa operación puntual es O(n). La consigna pide tiempo constante, y los nodos lo garantizan en cada llamada.
- Mantiene la misma estructura que `ListaEnlazada` y `Cola`, que ya reutilizan la clase `Nodo`.

Desventaja: cada nodo ocupa algo más de memoria que una posición de un arreglo, porque además del dato guarda la referencia `siguiente`.

---

## 17. Deshacer y rehacer con dos pilas

### 17.1 Cómo se guarda cada acción

Cada acción se apila en `pilaDeshacer` como un objeto que dice qué se hizo y con qué datos se revierte:

```javascript
{ tipo: "agregar", mascota, dato }
{ tipo: "eliminar", mascota, dato, anterior }
```

| Acción | Qué se hizo | Cómo se revierte (`deshacer`) | Cómo se vuelve a aplicar (`rehacer`) |
|---|---|---|---|
| `agregar` | Se agregó `dato` al final del historial de `mascota` | Se elimina `dato` del historial | Se agrega `dato` al final otra vez |
| `eliminar` | Se eliminó `dato`, que estaba justo después de `anterior` | Si `anterior` es `null`, se agrega `dato` al inicio; si no, se inserta después de `anterior` | Se elimina `dato` otra vez |

Reglas:
- **Deshacer:** se desapila de `pilaDeshacer`, se revierte la acción y se apila en `pilaRehacer`.
- **Rehacer:** se desapila de `pilaRehacer`, se vuelve a aplicar y se apila en `pilaDeshacer`.
- **Acción nueva** (`agregar` o `eliminar`): se apila en `pilaDeshacer` y `pilaRehacer` se vacía.
- Si la pila correspondiente está vacía, `deshacer()` o `rehacer()` devuelve `false` y no cambia nada.

### 17.2 Traza de la secuencia

Prueba: `pruebas/editor.js` (`node pruebas/editor.js`). Las pilas se muestran con el **tope primero**.

| Paso | Acción | Historial | Pila deshacer | Pila rehacer |
|---|---|---|---|---|
| 0 | (inicio) | [ ] | [ ] | [ ] |
| 1 | agregar A | [A] | [agregar A] | [ ] |
| 2 | agregar B | [A, B] | [agregar B, agregar A] | [ ] |
| 3 | eliminar A | [B] | [eliminar A, agregar B, agregar A] | [ ] |
| 4 | deshacer | [A, B] | [agregar B, agregar A] | [eliminar A] |
| 5 | deshacer | [A] | [agregar A] | [agregar B, eliminar A] |
| 6 | rehacer | [A, B] | [agregar B, agregar A] | [eliminar A] |
| 7 | agregar C | [A, B, C] | [agregar C, agregar B, agregar A] | [ ] |
| 8 | rehacer | [A, B, C] | [agregar C, agregar B, agregar A] | [ ] |

Observaciones:
- **Paso 4:** deshacer "eliminar A" devuelve A a su posición original, al inicio (antes de B), porque su `anterior` era `null`.
- **Paso 5:** deshacer "agregar B" quita B. Ahora `pilaRehacer` tiene dos acciones: "agregar B" en el tope y "eliminar A" debajo.
- **Paso 6:** rehacer vuelve a aplicar la del tope, "agregar B".
- **Paso 7:** "agregar C" es una acción nueva, así que `pilaRehacer` se vacía y se pierde "eliminar A".
- **Paso 8:** `pilaRehacer` está vacía, así que `rehacer()` devuelve `false` y el historial y las pilas no cambian.

La prueba también verifica que en un `Editor` nuevo `deshacer()` y `rehacer()` devuelven `false` sin errores.

---

## 18. Estructuras del motor de Patitas

| Estructura | Principio | Uso en Patitas | Operaciones principales y complejidad |
|---|---|---|---|
| `ListaEnlazada` | Secuencial | Historial de atenciones de cada mascota, en orden cronológico | `agregarAlFinal` O(1), `agregarAlInicio` O(1), `recorrer` O(n), `buscar` O(n), `insertarDespuesDe` O(n), `eliminar` O(n) |
| `RegistroClinico` (`Map` de `ListaEnlazada`) | Secuencial (dentro de cada historial) | Guarda un historial por mascota, con el nombre como clave | `registrarAtencion` O(1): buscar la mascota en el `Map` es O(1) y agregar al final es O(1) |
| `Cola` | FIFO | Turnos de la sala de espera: el primero en llegar es el primero en ser atendido | `encolar` O(1), `desencolar` O(1), `verFrente` O(1), `estaVacia` O(1), `tamanio` O(1) |
| `Recepcion` (dos `Cola`) | FIFO por prioridad | Una cola de urgencias y otra de generales; las urgencias se atienden primero y dentro de cada cola se respeta el orden de llegada | `registrarLlegada` O(1), `llamarSiguiente` O(1) |
| `Pila` | LIFO | Acciones del editor: la última acción hecha es la primera en deshacerse | `apilar` O(1), `desapilar` O(1), `verTope` O(1), `estaVacia` O(1), `tamanio` O(1) |
| `Editor` (dos `Pila`) | LIFO | Registrar y corregir atenciones en los historiales con deshacer y rehacer | `agregar` O(1), `eliminar` O(n), `deshacer` O(n), `rehacer` O(n). Apilar y desapilar la acción es O(1); el costo O(n) viene de buscar el dato en el historial para quitarlo o volver a insertarlo |

---

## 19. Catálogo de servicios: diseño recursivo (antes de programar)

Cada categoría tiene `nombre`, `servicios` y `subcategorias`, y cada subcategoría tiene la misma forma. Por eso el catálogo es una estructura recursiva: para resolver un problema sobre una categoría se resuelve el mismo problema sobre cada subcategoría y se combinan los resultados.

### 19.1 `contarServicios(categoria)`

- **Caso base:** una categoría sin subcategorías. Devuelve `categoria.servicios.length` y no hace llamadas recursivas.
- **Reducción:** se llama a `contarServicios` sobre cada subcategoría. Cada subcategoría está un nivel más abajo, así que el problema se achica hasta llegar a categorías sin subcategorías.
- **Combinación:** `categoria.servicios.length` + la suma de lo que devuelve cada subcategoría.

### 19.2 `listarCatalogo(categoria, nivel)`

- **Caso base:** una categoría sin subcategorías. Imprime su nombre y sus servicios con su precio, con la sangría de `nivel`, y no hace llamadas recursivas.
- **Reducción:** se llama a `listarCatalogo(subcategoria, nivel + 1)` sobre cada subcategoría. El nivel aumenta en 1 para que la sangría crezca con la profundidad.
- **Combinación:** no devuelve un valor. Primero se imprime la categoría con sus servicios y después, en orden, lo que imprime cada subcategoría, así cada subcategoría queda debajo de su categoría padre.

### 19.3 `profundidad(categoria)`

- **Caso base:** una categoría sin subcategorías tiene profundidad 1 (ella misma es un nivel).
- **Reducción:** se calcula la `profundidad` de cada subcategoría.
- **Combinación:** 1 + la mayor profundidad entre las subcategorías. Se usa el máximo y no la suma, porque los niveles se cuentan por la rama más profunda.

---

## 20. Agregar "Oftalmología" sin cambiar el código

Se agregó en `src/catalogo.js`, dentro de "Especializada", una subcategoría nueva:

```javascript
{ nombre: "Oftalmología", servicios: [
    { nombre: "Examen de fondo de ojo", precio: 120000 }], subcategorias: [] }
```

`src/funcionesCatalogo.js` no se modificó. Prueba: `node pruebas/catalogo.js`.

> Después de esta verificación, "Oftalmología" se quitó de `src/catalogo.js` para volver al catálogo original de la directora, que es el que usan los criterios del reto siguiente (sección 22). Con el catálogo original, las funciones vuelven a dar 9 servicios y profundidad 3.

| Función | Antes | Después |
|---|---|---|
| `contarServicios(catalogo)` | 9 | 10 |
| `profundidad(catalogo)` | 3 | 4 |
| `listarCatalogo(catalogo, 0)` | Especializada sin subcategorías | Muestra "Oftalmología" con sangría de nivel 3 debajo de "Especializada" y el servicio con su precio |

Salida de `listarCatalogo` después del cambio (rama de Consultas):

```
Patitas
  Consultas
    - Consulta general: $60.000
    - Consulta a domicilio: $90.000
    Especializada
      - Dermatología: $110.000
      - Cardiología: $130.000
      Oftalmología
        - Examen de fondo de ojo: $120.000
```

Las tres funciones se actualizan solas porque no dependen de cuántos niveles tenga el catálogo: cada una se llama a sí misma sobre `subcategorias`, cualquiera sea su cantidad o profundidad. La nueva categoría tiene la misma forma que las demás, así que es un caso base más.

---

## 21. Traza de la pila de llamadas: `contarServicios(Cirugías)`

Estructura de "Cirugías":

```
Cirugías                 servicios: 0
├── Esterilización       servicios: 2 (Gata, Perra)      subcategorias: []
└── Limpieza dental      servicios: 1 (Con anestesia)    subcategorias: []
```

Paso a paso (la pila se muestra con el tope arriba):

| Paso | Qué ocurre | Pila de llamadas | Valor devuelto |
|---|---|---|---|
| 1 | Se llama `contarServicios(Cirugías)`. `total = 0` (no tiene servicios propios). | `contarServicios(Cirugías)` | |
| 2 | Recorre la 1.ª subcategoría: llama `contarServicios(Esterilización)`. `total = 2`. | `contarServicios(Esterilización)`<br>`contarServicios(Cirugías)` | |
| 3 | Esterilización no tiene subcategorías (caso base): devuelve 2 y sale de la pila. | `contarServicios(Cirugías)` | 2 |
| 4 | Cirugías suma: `total = 0 + 2 = 2`. Llama `contarServicios(Limpieza dental)`. `total = 1`. | `contarServicios(Limpieza dental)`<br>`contarServicios(Cirugías)` | |
| 5 | Limpieza dental no tiene subcategorías (caso base): devuelve 1 y sale de la pila. | `contarServicios(Cirugías)` | 1 |
| 6 | Cirugías suma: `total = 2 + 1 = 3`. No hay más subcategorías: devuelve 3. | (vacía) | 3 |

Dibujo de la pila en cada momento:

```
Paso 1          Paso 2                  Paso 3          Paso 4                  Paso 5          Paso 6
                ┌──────────────────┐                    ┌──────────────────┐
                │ Esterilización   │                    │ Limpieza dental  │
┌────────────┐  ├──────────────────┤  ┌────────────┐    ├──────────────────┤  ┌────────────┐
│ Cirugías   │  │ Cirugías         │  │ Cirugías   │    │ Cirugías         │  │ Cirugías   │   (vacía)
└────────────┘  └──────────────────┘  └────────────┘    └──────────────────┘  └────────────┘
                                       ◄── devuelve 2                          ◄── devuelve 1   ◄── devuelve 3
```

Resultado: `contarServicios(Cirugías) = 0 + 2 + 1 = 3`. La pila llega a tener como máximo 2 llamadas, porque "Cirugías" tiene 2 niveles. El resultado se verificó ejecutando la función, y no cambia con "Oftalmología" porque esa categoría está en la rama de "Consultas".

---

## 22. Error común: aplicar el descuento en cada llamada recursiva

### 22.1 La versión incorrecta

```javascript
function precioPaqueteMal(categoria) {
    let total = 0;
    for (const servicio of categoria.servicios) {
        total += servicio.precio;
    }
    for (const subcategoria of categoria.subcategorias) {
        total += precioPaqueteMal(subcategoria);
    }
    return total * 0.9;
}
```

El `* 0.9` está dentro de la función recursiva, así que se aplica una vez **en cada categoría** y no una sola vez al final.

### 22.2 Con números: "Cirugías"

Precios: Esterilización (Gata 280.000 + Perra 350.000) y Limpieza dental (Con anestesia 150.000). Suma real: **780.000**.

**Incorrecto:**

| Llamada | Cálculo | Devuelve |
|---|---|---|
| `precioPaqueteMal(Esterilización)` | (280.000 + 350.000) × 0,9 | 567.000 |
| `precioPaqueteMal(Limpieza dental)` | 150.000 × 0,9 | 135.000 |
| `precioPaqueteMal(Cirugías)` | (0 + 567.000 + 135.000) × 0,9 | **631.800** |

**Correcto** (suma recursiva sin descuento y descuento una sola vez al final):

| Paso | Cálculo | Resultado |
|---|---|---|
| `sumarPrecios(Cirugías)` | 280.000 + 350.000 + 150.000 | 780.000 |
| `precioPaquete(Cirugías)` | 780.000 × 0,9 | **702.000** |

La versión incorrecta cobra 70.200 menos de lo que corresponde.

### 22.3 Con todo el catálogo

| Versión | Resultado |
|---|---|
| Suma sin descuento | 1.300.000 |
| Correcta: 1.300.000 × 0,9 | **1.170.000** |
| Incorrecta: descuento en cada llamada | **970.380** |

La versión incorrecta regala 199.620 de más, un descuento real del 25,4 % en vez del 10 %.

### 22.4 Por qué es incorrecto

Cada nivel de profundidad vuelve a multiplicar por 0,9 un valor que ya traía descuento. Un servicio que está a `d` niveles de la categoría inicial termina multiplicado por 0,9 elevado a `d + 1`:

| Servicio | Nivel desde Patitas | Factor aplicado | Descuento real |
|---|---|---|---|
| Rabia (en Vacunas) | 1 | 0,9² = 0,81 | 19 % |
| Gata (en Cirugías → Esterilización) | 2 | 0,9³ = 0,729 | 27,1 % |

El descuento deja de ser el 10 % y depende de qué tan profundo esté cada servicio en el catálogo. Peor aún, si se agrega un nivel más (por ejemplo, una subcategoría dentro de Especializada), el precio del paquete cambia aunque los servicios cuesten lo mismo.

**Solución:** separar las dos responsabilidades. `sumarPrecios` es la función recursiva y solo suma. `precioPaquete` no es recursiva: llama una vez a `sumarPrecios` y aplica el `* 0.9` una sola vez sobre el total.

---

## 23. Versiones recursivas en `ListaEnlazada`

Cada método público llama a una función auxiliar que recibe un nodo y se llama a sí misma con `nodo.siguiente`:

| Método | Función auxiliar | Caso base | Reducción y combinación |
|---|---|---|---|
| `tamanioRecursivo()` | `tamanioDesde(nodo)` | `nodo === null` → 0 | 1 + `tamanioDesde(nodo.siguiente)` |
| `costoTotalRecursivo()` | `costoDesde(nodo)` | `nodo === null` → 0 | `nodo.dato.costo` + `costoDesde(nodo.siguiente)` |
| `buscarRecursivo(condicion)` | `buscarDesde(nodo, condicion)` | `nodo === null` → `null`; si `nodo.dato` cumple la condición → `nodo.dato` | `buscarDesde(nodo.siguiente, condicion)` |
| `imprimirAlReves()` | `imprimirAlRevesDesde(nodo, formatear)` | `nodo === null` → no hace nada | Primero llama con `nodo.siguiente` y **después** imprime `nodo.dato` |

### 23.1 ¿Por qué `imprimirAlReves` funciona sin arreglos ni pilas?

La clave está en el orden: la función **primero baja** al siguiente nodo y **solo imprime al volver**. Cada llamada queda en espera en la pila de llamadas de JavaScript, guardando su propio `nodo`, hasta que la llamada de abajo termina.

Historial de Lola: `02/02 → 15/03 → 20/05 → null`

```
Bajando (cada llamada espera a la siguiente, no imprime todavía):

imprimirAlRevesDesde(02/02)
  imprimirAlRevesDesde(15/03)
    imprimirAlRevesDesde(20/05)
      imprimirAlRevesDesde(null)   ← caso base: retorna sin imprimir

Pila de llamadas en el punto más profundo (tope arriba):

┌─────────────────────────────┐
│ imprimirAlRevesDesde(null)  │  ← retorna
├─────────────────────────────┤
│ imprimirAlRevesDesde(20/05) │  ← imprime 20/05
├─────────────────────────────┤
│ imprimirAlRevesDesde(15/03) │  ← imprime 15/03
├─────────────────────────────┤
│ imprimirAlRevesDesde(02/02) │  ← imprime 02/02
└─────────────────────────────┘

Subiendo (cada llamada imprime al reanudarse):

20/05 - Limpieza dental
15/03 - Control de peso
02/02 - Vacunación anual
```

La pila de llamadas es LIFO: la última llamada en entrar (la del nodo más reciente) es la primera en terminar e imprimir. Es exactamente lo que haría una `Pila` explícita: apilar cada nodo al recorrer y desapilar para imprimir. JavaScript ya mantiene esa pila para poder reanudar cada llamada en espera, así que la recursión la usa "gratis". No es memoria gratis: cada llamada pendiente ocupa espacio en la pila, así que la memoria sigue siendo O(n).

---

## 24. Verificación: recursiva vs. iterativa

Prueba: `pruebas/recursion.js` (`node pruebas/recursion.js`). Usa los historiales de `src/datos.js` y compara con `assert` cada versión recursiva contra su equivalente iterativa.

| Mascota | Tamaño (it. / rec.) | Costo total (it. / rec.) | Buscar "Vacunación anual" (it. / rec.) | Buscar "Peluquería" (it. / rec.) |
|---|---|---|---|---|
| Lola | 3 / 3 | 275.000 / 275.000 | 02/02 / 02/02 | null / null |
| Toby | 3 / 3 | 265.000 / 265.000 | 05/04 / 05/04 | null / null |
| Mía | 2 / 2 | 280.000 / 280.000 | null / null | null / null |

También se compararon las búsquedas "Dra. Ríos" y "costo mayor a 200.000". En todos los casos las dos versiones dan el mismo resultado. Para `buscar` se verificó que devuelvan el **mismo objeto**, no solo uno igual.

`imprimirAlReves()` mostró los tres historiales de la atención más reciente a la más antigua (por ejemplo, Lola: 20/05, 15/03, 02/02).

---

## 25. Experimento: `tamanioRecursivo()` con 100.000 atenciones

Se creó una lista con 100.000 atenciones generadas y se ejecutó:

| Método | Resultado |
|---|---|
| `obtenerTamanio()` | 100000 |
| Conteo iterativo (`while`) | 100000 |
| `tamanioRecursivo()` | **`RangeError: Maximum call stack size exceeded`** |

**Qué ocurre:** `tamanioDesde` no puede responder hasta que responda la llamada del nodo siguiente, así que para 100.000 nodos necesita 100.001 llamadas **abiertas a la vez** en la pila de llamadas. La pila de llamadas de Node tiene un tamaño fijo y limitado. Cuando se llena, Node lanza `RangeError` y la operación falla. Probando en esta máquina (Node v22), con 9.000 nodos funcionó y con 10.000 ya falló, así que el límite está entre 9.000 y 10.000 llamadas.

**Relación con la memoria:** la versión recursiva usa memoria **O(n)** en la pila de llamadas, una llamada pendiente por nodo. La versión iterativa usa memoria **O(1)**: solo las variables `actual` y `cantidad`, sin importar el largo de la lista. Las dos son O(n) en tiempo, pero solo la recursiva crece en memoria, y como la pila de llamadas es mucho más chica que la memoria total, se desborda mucho antes.

---

## 26. Complejidad: iterativa vs. recursiva

n = cantidad de nodos de la lista.

| Operación | Tiempo iterativa | Memoria iterativa | Tiempo recursiva | Memoria recursiva |
|---|---|---|---|---|
| Tamaño | O(1) con `obtenerTamanio()`; O(n) si se cuentan los nodos | O(1) | O(n) | O(n) (pila de llamadas) |
| Costo total | O(n) | O(1) | O(n) | O(n) (pila de llamadas) |
| Buscar | O(n) | O(1) | O(n) | O(n) (pila de llamadas) en el peor caso |
| Imprimir al revés | O(n) | O(n) (necesita una `Pila` o un arreglo explícito para invertir el orden) | O(n) | O(n) (pila de llamadas) |

En las tres primeras operaciones la versión recursiva gasta más memoria sin ganar tiempo. En imprimir al revés las dos versiones usan O(n), porque invertir una lista simplemente enlazada exige recordar los nodos ya visitados de alguna forma.

---

## 27. Versión oficial en el motor

| Operación | Versión oficial | Justificación |
|---|---|---|
| Tamaño | `obtenerTamanio()` | Es O(1) en tiempo y en memoria porque usa la propiedad `tamanio`, que se mantiene en cada inserción y eliminación. `tamanioRecursivo()` es O(n) en ambos y falla con 100.000 nodos. |
| Costo total | Iterativa (`recorrer` y sumar) | Mismo tiempo O(n), pero memoria O(1). La recursiva puede desbordar la pila con historiales grandes. |
| Buscar | Iterativa (`buscar`) | Mismo tiempo O(n), pero memoria O(1). No tiene límite de tamaño de lista. |
| Imprimir al revés | Recursiva (`imprimirAlReves`) | Las dos versiones usan memoria O(n), así que la iterativa no ahorra memoria; solo cambia la pila de llamadas por una `Pila` explícita. La recursiva es más corta y clara. El historial de **una** mascota tiene pocas atenciones (de 2 a 3 en los datos actuales), muy lejos del límite de unos 9.000. Si algún día se imprimiera al revés una lista de miles de elementos, habría que cambiarla por la versión con `Pila`. |

Criterio general: en el motor se usa la versión iterativa cuando hace el mismo trabajo con menos memoria, y la recursiva solo cuando la iterativa no ahorra memoria y el tamaño de los datos está acotado.

---

## 28. Resumen final del proyecto

### 28.1 Lo construido en cada MiniReto

| MiniReto | Qué construí | Estructura elegida | Por qué |
|---|---|---|---|
| 1. Nodos enlazados a mano | El historial de Lola con tres nodos enlazados manualmente, su recorrido y el experimento del enlace perdido (secciones 1–6). | `Nodo` | Para entender que una lista es una cadena de referencias: perder un `siguiente` deja inalcanzable todo lo que viene después. |
| 2. Lista enlazada | La clase `ListaEnlazada` con `cabeza`, `cola` y `tamanio`, inserción al inicio y al final, `recorrer` y `aArreglo` (secciones 7–8). | `ListaEnlazada` con referencia `cola` | La referencia `cola` hace que agregar al final sea O(1) sin recorrer. Un historial crece siempre por el final, así que es la operación más usada. |
| 3. Búsqueda, inserción y eliminación | `buscar`, `insertarDespuesDe`, `eliminar` y las pruebas de casos borde (secciones 9–10). | `ListaEnlazada` | Las operaciones solo reasignan referencias, sin mover datos. Eliminar la cola es O(n) porque cada nodo no conoce a su anterior. |
| 4. Historiales de la clínica | `datos.js`, `RegistroClinico`, el reporte con costo total y última vacunación, y la comparación con arreglos (sección 11). | `Map` de `ListaEnlazada` | El `Map` encuentra el historial de una mascota por su nombre en O(1), y cada historial mantiene el orden cronológico con inserción O(1) al final. |
| 5. Cola de turnos | La clase `Cola` con `frente` y `final`, las pruebas con cinco turnos y la medición contra `push`/`shift` (secciones 12–13). | `Cola` con nodos | La sala de espera es FIFO. Con nodos, `desencolar` es O(1). Con `shift` es O(n), y vaciar 100.000 turnos tardó segundos en vez de milisegundos. |
| 6. Recepción con prioridad | `Recepcion` con dos colas, el cálculo manual de la mañana y `simulacion.js` con esperas y promedios (secciones 14–15). | Dos `Cola` (urgencias y generales) | Cumple la política exactamente: urgencias primero, y orden de llegada dentro de cada tipo. Cada cola conserva su propio orden y elegir la siguiente es O(1). |
| 7. Deshacer y rehacer | La clase `Pila`, el `Editor` con acciones reversibles y la traza de ocho pasos (secciones 16–17). | Dos `Pila` con nodos | Deshacer siempre revierte la última acción: es LIFO. Con nodos, apilar y desapilar son O(1) en todos los casos, no solo en promedio. |
| 8. Integración del motor | La simulación conectada al `Editor`, el error de la recepcionista corregido con deshacer, la validación con la sala vacía y la tabla de estructuras (sección 18). | Todas las anteriores combinadas | Cada problema usa la estructura que le corresponde: colas para los turnos, listas para los historiales y pilas para las correcciones. |
| 9. Catálogo recursivo | `catalogo.js`, `contarServicios`, `listarCatalogo` y `profundidad`, la prueba con Oftalmología y la traza de la pila de llamadas (secciones 19–21). | Árbol de categorías recorrido con recursión | El catálogo tiene la misma forma en cada nivel y profundidad variable. La recursión lo recorre completo sin ciclos anidados y se adapta sola a niveles nuevos. |
| 10. Búsquedas en el catálogo | `buscarServicio`, `rutaDeServicio`, `precioPaquete` y `serviciosEnRango`, y el análisis del descuento repetido (sección 22). | Recursión con resultados que se combinan al volver | La ruta se arma agregando cada nivel al regresar de la llamada. El descuento se separa de la suma recursiva para aplicarlo una sola vez. |
| 11. Recursión sobre listas | Versiones recursivas de `ListaEnlazada`, `imprimirAlReves`, la comparación con las iterativas y el experimento con 100.000 nodos (secciones 23–27). | Iterativa como oficial, salvo `imprimirAlReves` | Las versiones recursivas sobre listas usan memoria O(n) y desbordan la pila con listas grandes. Solo conviene la recursiva cuando la iterativa no ahorra memoria y los datos son pocos. |
| 12. Cierre | `demo.js`, las pruebas finales en `pruebas/todo.js` y el `README.md` como documentación del producto. | — | Para mostrar el motor completo funcionando y verificar cada estructura con un caso normal y uno borde. |

### 28.2 Qué estructura resolvió cada problema

| Problema de Patitas | Estructura | Principio | Razón principal |
|---|---|---|---|
| Guardar las atenciones de una mascota en orden | `ListaEnlazada` | Secuencial | Inserción al final en O(1) y recorrido en orden cronológico. |
| Encontrar el historial de una mascota | `Map` en `RegistroClinico` | Acceso por clave | Búsqueda por nombre en O(1). |
| Atender en orden de llegada | `Cola` | FIFO | Encolar y desencolar en O(1), a diferencia de `shift` en un arreglo. |
| Atender urgencias antes que consultas generales | Dos `Cola` en `Recepcion` | FIFO por prioridad | Separa la prioridad sin romper el orden de llegada dentro de cada tipo. |
| Corregir errores de registro | Dos `Pila` en `Editor` | LIFO | La última acción es la primera en revertirse. |
| Recorrer un catálogo de profundidad variable | Recursión sobre el árbol de categorías | Recursivo | Cada subcategoría es el mismo problema en pequeño. |

### 28.3 Lo más importante que aprendí

- **Una estructura se elige por sus operaciones más frecuentes.** La `Cola` y el arreglo guardan lo mismo, pero en la sala de espera la operación clave es sacar el primero, y ahí la diferencia fue de unos 2 ms contra varios segundos.
- **Las referencias son la estructura.** Perder o reasignar mal un enlace (enlace perdido, orden incorrecto al agregar al inicio) rompe la lista sin lanzar ningún error.
- **Una referencia extra cambia la complejidad.** `cola` vuelve O(1) agregar al final, pero no ayuda a eliminar el último, porque los nodos no conocen a su anterior.
- **La recursión es ideal para estructuras anidadas, pero no es gratis.** En el catálogo, con pocos niveles, simplifica el código. En una lista de 100.000 nodos desborda la pila de llamadas, porque usa memoria O(n).
- **Calcular a mano antes de programar** permitió comprobar que la simulación hacía exactamente lo que pedía la política de atención.
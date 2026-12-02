# Patitas – Motor de historiales, turnos y catálogo veterinario

## Descripción

Motor en JavaScript (Node.js) para la clínica veterinaria Patitas. Resuelve cuatro necesidades de la clínica:

- **Historiales clínicos:** guarda las atenciones de cada mascota en orden cronológico y permite buscarlas, recorrerlas, insertarlas, eliminarlas y calcular reportes.
- **Sala de espera:** organiza los turnos según la política de la directora médica: las urgencias se atienden antes que las consultas generales y, dentro de cada tipo, se respeta el orden de llegada.
- **Corrección de registros:** permite deshacer y rehacer los cambios en los historiales cuando la recepción se equivoca.
- **Catálogo de servicios:** recorre un catálogo con categorías y subcategorías de cualquier profundidad para contar, listar, buscar servicios, obtener su ruta y calcular precios de paquetes.

Todas las estructuras están implementadas desde cero, sin librerías externas.

## Requisitos

- Node.js 18 o superior.
- No necesita instalar dependencias.

## Estructura del proyecto

```
demo.js                   Demostración completa del motor
src/
  Nodo.js                 Nodo con dato y referencia al siguiente
  ListaEnlazada.js        Lista simplemente enlazada con cabeza, cola y tamanio
  RegistroClinico.js      Un historial (ListaEnlazada) por mascota
  Cola.js                 Cola FIFO con frente y final
  Recepcion.js            Sala de espera con cola de urgencias y cola de generales
  Pila.js                 Pila LIFO con tope
  Editor.js               Registro de atenciones con deshacer y rehacer
  catalogo.js             Catálogo de servicios de la clínica
  funcionesCatalogo.js    Funciones recursivas sobre el catálogo
  datos.js                Atenciones digitalizadas de Lola, Toby y Mía
  reporte.js              Reporte de historiales, costos y última vacunación
  simulacion.js           Simulación de la mañana del sábado
pruebas/
  todo.js                 Pruebas finales de todas las estructuras
  nodos.js                Recorrido de nodos enlazados a mano
  lista.js                Pruebas de ListaEnlazada
  historiales.js          Historiales cargados en ListaEnlazada
  cola.js                 Pruebas de Cola y medición contra un arreglo
  editor.js               Traza de deshacer y rehacer
  catalogo.js             Pruebas de las funciones del catálogo
  recursion.js            Versiones recursivas vs. iterativas de ListaEnlazada
bitacora.md               Diagramas, cálculos, complejidades y decisiones de diseño
```

## Estructuras implementadas y su uso en Patitas

### `Nodo`
Unidad básica de las estructuras enlazadas: guarda un `dato` y una referencia `siguiente`. Lo reutilizan `ListaEnlazada`, `Cola` y `Pila`.

### `ListaEnlazada` – historial de una mascota
Lista simplemente enlazada con referencias `cabeza` y `cola` y un contador `tamanio`. Cada historial clínico es una lista: las atenciones se agregan al final en O(1) y se recorren en orden cronológico.

- Inserción: `agregarAlFinal`, `agregarAlInicio`, `insertarDespuesDe`.
- Consulta: `recorrer`, `aArreglo`, `buscar`, `estaVacia`, `obtenerTamanio`.
- Eliminación: `eliminar`.
- Versiones recursivas: `tamanioRecursivo`, `costoTotalRecursivo`, `buscarRecursivo` e `imprimirAlReves`, que muestra el historial de la atención más reciente a la más antigua.

### `RegistroClinico` – historiales de toda la clínica
Un `Map` donde la clave es el nombre de la mascota y el valor es su `ListaEnlazada`. `registrarAtencion(mascota, atencion)` crea el historial si no existe y agrega la atención al final.

### `Cola` – fila de espera
Cola FIFO con referencias `frente` y `final`: el primero en llegar es el primero en ser atendido. `encolar`, `desencolar`, `verFrente`, `estaVacia` y `tamanio` son O(1). `desencolar` en una cola vacía devuelve `null`.

### `Recepcion` – sala de espera con prioridad
Usa dos `Cola`, una de urgencias y otra de generales. `registrarLlegada(turno)` envía el turno a la cola según su `tipo`. `llamarSiguiente()` atiende primero las urgencias y después las generales. Si la sala está vacía, muestra un mensaje y devuelve `null` sin fallar.

### `Pila` – historial de acciones
Pila LIFO con referencia `tope`: la última acción es la primera en deshacerse. `apilar`, `desapilar`, `verTope`, `estaVacia` y `tamanio` son O(1).

### `Editor` – deshacer y rehacer
Envuelve al `RegistroClinico` con dos `Pila`: `agregar(mascota, atencion)`, `eliminar(mascota, condicion)`, `deshacer()` y `rehacer()`. Cada acción se guarda con los datos necesarios para revertirla. Al deshacer una eliminación, la atención vuelve a su posición original. Cualquier acción nueva vacía la pila de rehacer.

### Catálogo de servicios – estructura recursiva
Cada categoría tiene `nombre`, `servicios` y `subcategorias`, y las subcategorías tienen la misma forma. Las funciones de `funcionesCatalogo.js` se llaman a sí mismas sobre cada subcategoría, así que funcionan con cualquier profundidad:

- `contarServicios`, `listarCatalogo` y `profundidad`.
- `buscarServicio` (se detiene apenas lo encuentra) y `rutaDeServicio`.
- `sumarPrecios` y `precioPaquete`, que aplica el 10 % de descuento una sola vez al final.
- `serviciosEnRango`.

## Cómo ejecutar la demostración

```bash
node demo.js
```

Muestra, en secciones numeradas:

1. El catálogo de servicios con su jerarquía, el total de servicios y los niveles.
2. La simulación de la mañana del sábado con urgencias: llegadas, orden de atención, esperas y promedios.
3. La corrección de un registro equivocado con deshacer y rehacer, mostrando las dos pilas.
4. Los historiales finales de las mascotas atendidas.
5. La búsqueda de un servicio con su precio, su ruta y el precio del paquete de su categoría.

Otros programas:

```bash
node src/simulacion.js
node src/reporte.js
```

## Cómo ejecutar las pruebas

Pruebas finales de todas las estructuras (muestra `OK` o `FALLA` por prueba):

```bash
node pruebas/todo.js
```

Pruebas por tema:

```bash
node pruebas/nodos.js
node pruebas/lista.js
node pruebas/historiales.js
node pruebas/cola.js
node pruebas/editor.js
node pruebas/catalogo.js
node pruebas/recursion.js
```

`pruebas/cola.js` tarda unos segundos porque mide `shift` con 100.000 turnos. `pruebas/recursion.js` provoca a propósito un desbordamiento de pila con 100.000 nodos y lo muestra como mensaje.

## Tabla de estructuras, operaciones y complejidad

n = cantidad de elementos de la estructura (nodos, turnos, acciones o servicios del catálogo).

| Estructura | Operación | Tiempo | Memoria adicional |
|---|---|---|---|
| `ListaEnlazada` | `agregarAlFinal` | O(1) | O(1) |
| | `agregarAlInicio` | O(1) | O(1) |
| | `insertarDespuesDe` | O(n) | O(1) |
| | `eliminar` | O(n) | O(1) |
| | `buscar` | O(n) | O(1) |
| | `recorrer` | O(n) | O(1) |
| | `aArreglo` | O(n) | O(n) |
| | `estaVacia`, `obtenerTamanio` | O(1) | O(1) |
| | `tamanioRecursivo`, `costoTotalRecursivo`, `buscarRecursivo` | O(n) | O(n) (pila de llamadas) |
| | `imprimirAlReves` | O(n) | O(n) (pila de llamadas) |
| `RegistroClinico` | `registrarAtencion` | O(1) | O(1) |
| `Cola` | `encolar`, `desencolar`, `verFrente`, `estaVacia`, `tamanio` | O(1) | O(1) |
| `Recepcion` | `registrarLlegada`, `llamarSiguiente` | O(1) | O(1) |
| `Pila` | `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio` | O(1) | O(1) |
| `Editor` | `agregar` | O(1) | O(1) |
| | `eliminar`, `deshacer`, `rehacer` | O(n) | O(1) |
| Catálogo | `contarServicios`, `profundidad`, `sumarPrecios`, `precioPaquete` | O(n) | O(p) (pila de llamadas) |
| | `listarCatalogo` | O(n) | O(p) (pila de llamadas) |
| | `buscarServicio` | O(n) | O(p) (pila de llamadas) |
| | `rutaDeServicio` | O(n + p²) | O(p²) (cada nivel copia la ruta de abajo y le agrega su nombre) |
| | `serviciosEnRango` | O(n + k·p) | O(k·p) (cada nivel copia los servicios encontrados abajo) |

En el catálogo, n es la cantidad total de servicios y categorías, p es la profundidad del catálogo (la pila de llamadas tiene a lo sumo p llamadas abiertas) y k es la cantidad de servicios encontrados en el rango. Como p es pequeño (3 niveles en Patitas), en la práctica `rutaDeServicio` y `serviciosEnRango` se comportan como O(n).

## Bitácora

`bitacora.md` documenta el proceso completo: diagramas de nodos y referencias, el experimento del enlace perdido, los casos de inserción y eliminación, la comparación con arreglos y la medición de `shift`, el cálculo manual de la simulación, la traza de deshacer y rehacer, el diseño recursivo del catálogo, el error del descuento repetido, el desbordamiento de pila y la decisión entre versiones iterativas y recursivas.
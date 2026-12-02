# Patitas – Motor de historiales y atención veterinaria

Motor en JavaScript (Node.js) para la clínica veterinaria Patitas. Guarda el historial de atenciones de cada mascota, organiza la sala de espera según la política de atención y permite corregir registros con deshacer y rehacer.

## Requisitos

- Node.js 18 o superior.
- No necesita instalar dependencias.

## Estructura del proyecto

```
src/
  Nodo.js             Nodo con dato y referencia al siguiente
  ListaEnlazada.js    Lista simplemente enlazada con cabeza, cola y tamanio
  RegistroClinico.js  Un historial (ListaEnlazada) por mascota
  Cola.js             Cola FIFO con frente y final
  Recepcion.js        Sala de espera con cola de urgencias y cola de generales
  Pila.js             Pila LIFO con tope
  Editor.js           Registro de atenciones con deshacer y rehacer
  datos.js            Atenciones digitalizadas de Lola, Toby y Mía
  reporte.js          Reporte de historiales, costos y última vacunación
  simulacion.js       Simulación de la mañana del sábado
pruebas/
  nodos.js            Recorrido de nodos enlazados a mano
  lista.js            Pruebas de ListaEnlazada
  historiales.js      Historiales cargados en ListaEnlazada
  cola.js             Pruebas de Cola y medición contra un arreglo
  editor.js           Pruebas de deshacer y rehacer
bitacora.md           Diagramas, cálculos, complejidades y análisis
```

## Funcionalidades

### Historial clínico
- `ListaEnlazada`: `agregarAlFinal` y `agregarAlInicio` en O(1), `recorrer`, `aArreglo`, `buscar`, `insertarDespuesDe`, `eliminar`, `estaVacia` y `obtenerTamanio`.
- `RegistroClinico`: `registrarAtencion(mascota, atencion)` crea el historial de la mascota si no existe y agrega la atención al final.
- Reporte (`src/reporte.js`): historial de cada mascota, número de atenciones, costo total y última vacunación.

### Sala de espera
- `Cola`: `encolar`, `desencolar`, `verFrente`, `estaVacia` y `tamanio`, todas en O(1).
- `Recepcion`: `registrarLlegada(turno)` y `llamarSiguiente()`. Las urgencias se atienden antes que las consultas generales y, dentro de cada tipo, se respeta el orden de llegada. Si se llama al siguiente con la sala vacía, muestra un mensaje y devuelve `null`.

### Corrección de registros
- `Pila`: `apilar`, `desapilar`, `verTope`, `estaVacia` y `tamanio`, todas en O(1).
- `Editor`: `agregar(mascota, atencion)`, `eliminar(mascota, condicion)`, `deshacer()` y `rehacer()`. Cualquier acción nueva vacía la pila de rehacer.

### Simulación de la mañana
`src/simulacion.js` recorre la mañana minuto a minuto con un solo consultorio y atenciones de 20 minutos:
- Registra las llegadas a medida que ocurren y llama al siguiente cuando el consultorio queda libre.
- Registra cada atención terminada en el historial de la mascota a través del `Editor`.
- Simula un error de la recepcionista (la atención de Max se registra en Simón), lo detecta, lo corrige con deshacer y registra la atención correcta.
- Muestra el orden de atención, la hora de llegada, la hora de atención, la espera de cada mascota, la espera promedio de urgencias y de generales, y el historial actualizado.

## Cómo ejecutar

Simulación de la mañana:

```bash
node src/simulacion.js
```

Reporte de historiales:

```bash
node src/reporte.js
```

Pruebas:

```bash
node pruebas/nodos.js
node pruebas/lista.js
node pruebas/historiales.js
node pruebas/cola.js
node pruebas/editor.js
```

## Bitácora

`bitacora.md` contiene los diagramas de nodos y referencias, el experimento del enlace perdido, los casos de inserción y eliminación, las complejidades, la comparación con arreglos, el cálculo manual de la simulación, la traza de deshacer y rehacer, y la tabla de estructuras del motor.
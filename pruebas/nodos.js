const Nodo = require("../src/estructuras/Nodo");

const atencion1 = {
    fecha: "02/02/2026",
    motivo: "Vacunacion",
    veterinario: "Dra. Ríos",
    costo: 85000
};

const atencion2 = {
    fecha: "15/03/2026",
    motivo: "Control de peso",
    veterinario: "Dr. Gómez",
    costo: 40000
};

const atencion3 = {
    fecha: "20/05/2026",
    motivo: "Limpieza dental",
    veterinario: "Dra. Ríos",
    costo: 150000
}

const nodo1 = new Nodo(atencion1);
const nodo2 = new Nodo(atencion2);
const nodo3 = new Nodo(atencion3);

nodo1.siguiente = nodo2;
nodo2.siguiente = nodo3;

const cabeza = nodo1;

console.log(" Historíal de atenciones de lola\n ");

let actual = cabeza;
while (actual !== null) {
  console.log(`Fecha: ${actual.dato.fecha}`);
  console.log(`Motivo: ${actual.dato.motivo}`);
  console.log(`Veterinario: ${actual.dato.veterinario}`);
  console.log(`Costo: $${actual.dato.costo.toLocaleString("es-CL")}`);
  console.log("---");
  actual = actual.siguiente;
}

let costoTotal = 0;
actual = cabeza;
while (actual !== null) {
  costoTotal += actual.dato.costo;
  actual = actual.siguiente;
}
console.log(`\nCosto total del historial: $${costoTotal.toLocaleString("es-CL")}`);


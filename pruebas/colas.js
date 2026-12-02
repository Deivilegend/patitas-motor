const assert = require("assert");
const Cola = require("../src/Cola");

const turnos = [
    { mascota: "Lola (gata)", tutor: "Ana Pérez", horaLlegada: "08:00", motivo: "Control de peso" },
    { mascota: "Toby (perro)", tutor: "Carlos Ruiz", horaLlegada: "08:15", motivo: "Consulta por cojera" },
    { mascota: "Mía (gata)", tutor: "Laura Gómez", horaLlegada: "08:30", motivo: "Control posquirúrgico" },
    { mascota: "Rocky (perro)", tutor: "Jorge Díaz", horaLlegada: "08:45", motivo: "Vacunación anual" },
    { mascota: "Luna (gata)", tutor: "Sofía Torres", horaLlegada: "09:00", motivo: "Limpieza dental" }
];

const cola = new Cola();

for (const turno of turnos) {
    cola.encolar(turno);
}

assert.strictEqual(cola.tamanio(), 5);
assert.strictEqual(cola.verFrente(), turnos[0]);
assert.strictEqual(cola.final.dato, turnos[4]);
console.log("Encolar cinco turnos: correcto");

for (let i = 0; i < turnos.length; i++) {
    const turno = cola.desencolar();
    assert.strictEqual(turno, turnos[i]);
    assert.strictEqual(cola.tamanio(), turnos.length - i - 1);
    console.log(`Atendido: ${turno.mascota} - ${turno.tutor} - ${turno.horaLlegada} - ${turno.motivo}`);
}
console.log("Desencolar en orden de llegada: correcto");

assert.strictEqual(cola.desencolar(), null);
assert.strictEqual(cola.estaVacia(), true);
assert.strictEqual(cola.tamanio(), 0);
assert.strictEqual(cola.frente, null);
assert.strictEqual(cola.final, null);
assert.strictEqual(cola.verFrente(), null);
console.log("Cola vacía: correcto");

const N = 100000;

function crearTurno(i) {
    return { mascota: `Mascota ${i}`, tutor: `Tutor ${i}`, horaLlegada: "08:00", motivo: "Consulta" };
}

function medir(nombre, fn) {
    const inicio = process.hrtime.bigint();
    fn();
    const fin = process.hrtime.bigint();
    const ms = Number(fin - inicio) / 1e6;
    console.log(`${nombre}: ${ms.toFixed(2)} ms`);
}

console.log(`\nMedición con ${N.toLocaleString("es-CL")} turnos`);

const colaMedicion = new Cola();
medir("Cola - encolar", () => {
    for (let i = 0; i < N; i++) {
        colaMedicion.encolar(crearTurno(i));
    }
});
medir("Cola - desencolar", () => {
    while (!colaMedicion.estaVacia()) {
        colaMedicion.desencolar();
    }
});

const arreglo = [];
medir("Arreglo - push", () => {
    for (let i = 0; i < N; i++) {
        arreglo.push(crearTurno(i));
    }
});
medir("Arreglo - shift", () => {
    while (arreglo.length > 0) {
        arreglo.shift();
    }
});
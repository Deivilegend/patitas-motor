const assert = require("assert");
const ListaEnlazada = require("../src/ListaEnlazada");
const RegistroClinico = require("../src/dominio/RegistroClinico");
const atenciones = require("../src/datos");

function contarIterativo(lista) {
    let cantidad = 0;
    let actual = lista.cabeza;
    while (actual !== null) {
        cantidad++;
        actual = actual.siguiente;
    }
    return cantidad;
}

function costoTotalIterativo(lista) {
    let total = 0;
    lista.recorrer((atencion) => {
        total += atencion.costo;
    });
    return total;
}

const registro = new RegistroClinico();
for (const { mascota, atencion } of atenciones) {
    registro.registrarAtencion(mascota, atencion);
}

const condiciones = [
    ["Vacunación anual", (a) => a.motivo === "Vacunación anual"],
    ["Dra. Ríos", (a) => a.veterinario === "Dra. Ríos"],
    ["costo mayor a 200.000", (a) => a.costo > 200000],
    ["Peluquería", (a) => a.motivo === "Peluquería"]
];

for (const [mascota, historial] of registro.historiales) {
    const tamanioIt = contarIterativo(historial);
    const tamanioRec = historial.tamanioRecursivo();
    const costoIt = costoTotalIterativo(historial);
    const costoRec = historial.costoTotalRecursivo();

    assert.strictEqual(tamanioRec, tamanioIt);
    assert.strictEqual(costoRec, costoIt);

    console.log(`${mascota}`);
    console.log(`  Tamaño: iterativo ${tamanioIt} | recursivo ${tamanioRec}`);
    console.log(`  Costo total: iterativo ${costoIt} | recursivo ${costoRec}`);

    for (const [descripcion, condicion] of condiciones) {
        const buscadoIt = historial.buscar(condicion);
        const buscadoRec = historial.buscarRecursivo(condicion);
        assert.strictEqual(buscadoRec, buscadoIt);
        const resultado = buscadoIt === null ? "null" : `${buscadoIt.fecha} ${buscadoIt.motivo}`;
        console.log(`  Buscar ${descripcion}: iterativo ${resultado} | recursivo ${buscadoRec === null ? "null" : `${buscadoRec.fecha} ${buscadoRec.motivo}`}`);
    }

    console.log("  Al revés:");
    historial.imprimirAlReves((a) => `    ${a.fecha} - ${a.motivo} - ${a.veterinario} - $${a.costo.toLocaleString("es-CL")}`);
    console.log("");
}
console.log("Versiones recursivas e iterativas coinciden: correcto\n");

const grande = new ListaEnlazada();
for (let i = 0; i < 100000; i++) {
    grande.agregarAlFinal({ fecha: `Día ${i}`, motivo: "Consulta", veterinario: "Dr. Gómez", costo: 1000 });
}

console.log(`Lista grande: obtenerTamanio() = ${grande.obtenerTamanio()}`);
console.log(`Lista grande: conteo iterativo = ${contarIterativo(grande)}`);

try {
    console.log(`Lista grande: tamanioRecursivo() = ${grande.tamanioRecursivo()}`);
} catch (error) {
    console.log(`Lista grande: tamanioRecursivo() falló con ${error.name}: ${error.message}`);
}
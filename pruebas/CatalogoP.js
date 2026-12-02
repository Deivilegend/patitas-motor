const assert = require("assert");
const catalogo = require("../src/dominio/catalogo");
const {
    contarServicios,
    listarCatalogo,
    profundidad,
    buscarServicio,
    rutaDeServicio,
    precioPaquete,
    serviciosEnRango
} = require("../src/funcionesCatalogo");

listarCatalogo(catalogo, 0);
console.log("");
console.log(`Total de servicios: ${contarServicios(catalogo)}`);
console.log(`Profundidad del catálogo: ${profundidad(catalogo)}`);
console.log("");

const vacunas = catalogo.subcategorias[2];
const especializada = catalogo.subcategorias[0].subcategorias[0];
const categoriaVacia = { nombre: "Vacía", servicios: [], subcategorias: [] };

assert.deepStrictEqual(buscarServicio(catalogo, "Consulta general"), { nombre: "Consulta general", precio: 60000 });
assert.deepStrictEqual(buscarServicio(catalogo, "Dermatología"), { nombre: "Dermatología", precio: 110000 });
assert.strictEqual(buscarServicio(catalogo, "Acupuntura"), null);
console.log("buscarServicio: correcto");

assert.deepStrictEqual(rutaDeServicio(catalogo, "Consulta general"), ["Patitas", "Consultas", "Consulta general"]);
assert.deepStrictEqual(rutaDeServicio(catalogo, "Dermatología"), ["Patitas", "Consultas", "Especializada", "Dermatología"]);
assert.strictEqual(rutaDeServicio(catalogo, "Acupuntura"), null);
console.log("rutaDeServicio: correcto");

assert.strictEqual(precioPaquete(vacunas), 117000);
assert.strictEqual(precioPaquete(especializada), 216000);
assert.strictEqual(precioPaquete(categoriaVacia), 0);
assert.strictEqual(precioPaquete(catalogo), 1170000);
console.log("precioPaquete: correcto");

assert.deepStrictEqual(serviciosEnRango(catalogo, 40000, 50000), [{ nombre: "Rabia", precio: 45000 }]);
assert.deepStrictEqual(serviciosEnRango(catalogo, 105000, 115000), [{ nombre: "Dermatología", precio: 110000 }]);
assert.deepStrictEqual(serviciosEnRango(catalogo, 500000, 600000), []);
console.log("serviciosEnRango: correcto");
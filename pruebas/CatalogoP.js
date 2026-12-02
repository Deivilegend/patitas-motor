const catalogo = require("../src/catalogo");
const { contarServicios, listarCatalogo, profundidad } = require("../src/funcionesCatalogo");

listarCatalogo(catalogo, 0);
console.log("");
console.log(`Total de servicios: ${contarServicios(catalogo)}`);
console.log(`Profundidad del catálogo: ${profundidad(catalogo)}`);
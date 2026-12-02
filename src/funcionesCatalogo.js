function contarServicios(categoria) {
    let total = categoria.servicios.length;

    for (const subcategoria of categoria.subcategorias) {
        total += contarServicios(subcategoria);
    }

    return total;
}

function listarCatalogo(categoria, nivel = 0) {
    const sangria = "  ".repeat(nivel);
    console.log(`${sangria}${categoria.nombre}`);

    for (const servicio of categoria.servicios) {
        console.log(`${sangria}  - ${servicio.nombre}: $${servicio.precio.toLocaleString("es-CL")}`);
    }

    for (const subcategoria of categoria.subcategorias) {
        listarCatalogo(subcategoria, nivel + 1);
    }
}

function profundidad(categoria) {
    let maxima = 0;

    for (const subcategoria of categoria.subcategorias) {
        maxima = Math.max(maxima, profundidad(subcategoria));
    }

    return 1 + maxima;
}

module.exports = { contarServicios, listarCatalogo, profundidad };
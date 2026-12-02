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

function buscarServicio(categoria, nombre) {
    for (const servicio of categoria.servicios) {
        if (servicio.nombre === nombre) {
            return servicio;
        }
    }

    for (const subcategoria of categoria.subcategorias) {
        const encontrado = buscarServicio(subcategoria, nombre);
        if (encontrado !== null) {
            return encontrado;
        }
    }

    return null;
}

function rutaDeServicio(categoria, nombre) {
    for (const servicio of categoria.servicios) {
        if (servicio.nombre === nombre) {
            return [categoria.nombre, servicio.nombre];
        }
    }

    for (const subcategoria of categoria.subcategorias) {
        const ruta = rutaDeServicio(subcategoria, nombre);
        if (ruta !== null) {
            return [categoria.nombre, ...ruta];
        }
    }

    return null;
}

function sumarPrecios(categoria) {
    let total = 0;

    for (const servicio of categoria.servicios) {
        total += servicio.precio;
    }

    for (const subcategoria of categoria.subcategorias) {
        total += sumarPrecios(subcategoria);
    }

    return total;
}

function precioPaquete(categoria) {
    return sumarPrecios(categoria) * 0.9;
}

function serviciosEnRango(categoria, min, max) {
    const encontrados = categoria.servicios.filter((servicio) => servicio.precio >= min && servicio.precio <= max);

    for (const subcategoria of categoria.subcategorias) {
        encontrados.push(...serviciosEnRango(subcategoria, min, max));
    }

    return encontrados;
}

module.exports = {
    contarServicios,
    listarCatalogo,
    profundidad,
    buscarServicio,
    rutaDeServicio,
    sumarPrecios,
    precioPaquete,
    serviciosEnRango
};
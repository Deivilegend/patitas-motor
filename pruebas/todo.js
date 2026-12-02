const assert = require("assert");
const Nodo = require("../src/Nodo");
const ListaEnlazada = require("../src/ListaEnlazada");
const RegistroClinico = require("../src/RegistroClinico");
const Cola = require("../src/Cola");
const Recepcion = require("../src/Recepcion");
const Pila = require("../src/Pila");
const Editor = require("../src/Editor");
const catalogo = require("../src/catalogo");
const {
    contarServicios,
    profundidad,
    buscarServicio,
    rutaDeServicio,
    precioPaquete,
    serviciosEnRango
} = require("../src/funcionesCatalogo");

let fallas = 0;

function prueba(nombre, fn) {
    try {
        fn();
        console.log(`OK     ${nombre}`);
    } catch (error) {
        fallas++;
        console.log(`FALLA  ${nombre}`);
        console.log(`       ${error.message}`);
    }
}

console.log("Nodo");
prueba("normal: dos nodos enlazados", () => {
    const a = new Nodo("A");
    const b = new Nodo("B");
    a.siguiente = b;
    assert.strictEqual(a.siguiente.dato, "B");
});
prueba("borde: un nodo nuevo apunta a null", () => {
    assert.strictEqual(new Nodo("A").siguiente, null);
});

console.log("\nListaEnlazada");
prueba("normal: agregar al inicio y al final mantiene el orden", () => {
    const lista = new ListaEnlazada();
    lista.agregarAlFinal("B");
    lista.agregarAlFinal("C");
    lista.agregarAlInicio("A");
    assert.deepStrictEqual(lista.aArreglo(), ["A", "B", "C"]);
    assert.strictEqual(lista.cabeza.dato, "A");
    assert.strictEqual(lista.cola.dato, "C");
    assert.strictEqual(lista.obtenerTamanio(), 3);
});
prueba("borde: eliminar el único nodo deja cabeza y cola en null", () => {
    const lista = new ListaEnlazada();
    lista.agregarAlFinal("A");
    assert.strictEqual(lista.eliminar((d) => d === "A"), "A");
    assert.strictEqual(lista.cabeza, null);
    assert.strictEqual(lista.cola, null);
    assert.strictEqual(lista.estaVacia(), true);
});
prueba("borde: eliminar en lista vacía devuelve null", () => {
    assert.strictEqual(new ListaEnlazada().eliminar(() => true), null);
});
prueba("normal: versiones recursivas igual a iterativas", () => {
    const lista = new ListaEnlazada();
    [85000, 40000, 150000].forEach((costo) => lista.agregarAlFinal({ costo }));
    assert.strictEqual(lista.tamanioRecursivo(), lista.obtenerTamanio());
    assert.strictEqual(lista.costoTotalRecursivo(), 275000);
    assert.strictEqual(lista.buscarRecursivo((a) => a.costo > 100000), lista.buscar((a) => a.costo > 100000));
});

console.log("\nRegistroClinico");
prueba("normal: crea un historial por mascota", () => {
    const registro = new RegistroClinico();
    registro.registrarAtencion("Lola", { motivo: "Vacunación" });
    registro.registrarAtencion("Lola", { motivo: "Control" });
    registro.registrarAtencion("Toby", { motivo: "Cojera" });
    assert.strictEqual(registro.historiales.size, 2);
    assert.strictEqual(registro.historiales.get("Lola").obtenerTamanio(), 2);
});
prueba("borde: mascota sin registros no tiene historial", () => {
    assert.strictEqual(new RegistroClinico().historiales.get("Mía"), undefined);
});

console.log("\nCola");
prueba("normal: sale en orden de llegada (FIFO)", () => {
    const cola = new Cola();
    ["Lola", "Toby", "Mía"].forEach((m) => cola.encolar(m));
    assert.strictEqual(cola.desencolar(), "Lola");
    assert.strictEqual(cola.verFrente(), "Toby");
    assert.strictEqual(cola.tamanio(), 2);
});
prueba("borde: desencolar vacía devuelve null y frente/final quedan en null", () => {
    const cola = new Cola();
    cola.encolar("Lola");
    cola.desencolar();
    assert.strictEqual(cola.desencolar(), null);
    assert.strictEqual(cola.frente, null);
    assert.strictEqual(cola.final, null);
});

console.log("\nRecepcion");
prueba("normal: urgencias primero y orden de llegada en cada tipo", () => {
    const recepcion = new Recepcion();
    recepcion.registrarLlegada({ mascota: "Toby", tipo: "General" });
    recepcion.registrarLlegada({ mascota: "Luna", tipo: "Urgencia" });
    recepcion.registrarLlegada({ mascota: "Max", tipo: "General" });
    recepcion.registrarLlegada({ mascota: "Kira", tipo: "Urgencia" });
    const orden = [];
    for (let i = 0; i < 4; i++) {
        orden.push(recepcion.llamarSiguiente().mascota);
    }
    assert.deepStrictEqual(orden, ["Luna", "Kira", "Toby", "Max"]);
});
prueba("borde: llamar con la sala vacía devuelve null sin error", () => {
    assert.strictEqual(new Recepcion().llamarSiguiente(), null);
});

console.log("\nPila");
prueba("normal: sale el último en entrar (LIFO)", () => {
    const pila = new Pila();
    ["A", "B", "C"].forEach((d) => pila.apilar(d));
    assert.strictEqual(pila.desapilar(), "C");
    assert.strictEqual(pila.verTope(), "B");
    assert.strictEqual(pila.tamanio(), 2);
});
prueba("borde: desapilar y ver tope en pila vacía devuelven null", () => {
    const pila = new Pila();
    assert.strictEqual(pila.desapilar(), null);
    assert.strictEqual(pila.verTope(), null);
    assert.strictEqual(pila.estaVacia(), true);
});

console.log("\nEditor");
prueba("normal: deshacer y rehacer una eliminación", () => {
    const editor = new Editor();
    const A = { motivo: "A" };
    const B = { motivo: "B" };
    editor.agregar("Lola", A);
    editor.agregar("Lola", B);
    editor.eliminar("Lola", (a) => a === A);
    editor.deshacer();
    assert.deepStrictEqual(editor.registro.historiales.get("Lola").aArreglo(), [A, B]);
    editor.rehacer();
    assert.deepStrictEqual(editor.registro.historiales.get("Lola").aArreglo(), [B]);
});
prueba("borde: acción nueva vacía rehacer y deshacer/rehacer vacíos no fallan", () => {
    const editor = new Editor();
    assert.strictEqual(editor.deshacer(), false);
    assert.strictEqual(editor.rehacer(), false);
    editor.agregar("Lola", { motivo: "A" });
    editor.deshacer();
    editor.agregar("Lola", { motivo: "C" });
    assert.strictEqual(editor.rehacer(), false);
});

console.log("\nCatálogo (estructura recursiva)");
prueba("normal: conteo, profundidad, ruta y paquete", () => {
    assert.strictEqual(contarServicios(catalogo), 9);
    assert.strictEqual(profundidad(catalogo), 3);
    assert.deepStrictEqual(rutaDeServicio(catalogo, "Gata"), ["Patitas", "Cirugías", "Esterilización", "Gata"]);
    assert.strictEqual(precioPaquete(catalogo.subcategorias[1]), 702000);
    assert.strictEqual(serviciosEnRango(catalogo, 80000, 150000).length, 5);
});
prueba("borde: servicio inexistente y categoría vacía", () => {
    const vacia = { nombre: "Vacía", servicios: [], subcategorias: [] };
    assert.strictEqual(buscarServicio(catalogo, "Peluquería"), null);
    assert.strictEqual(rutaDeServicio(catalogo, "Peluquería"), null);
    assert.strictEqual(contarServicios(vacia), 0);
    assert.strictEqual(profundidad(vacia), 1);
    assert.strictEqual(precioPaquete(vacia), 0);
});

console.log("");
console.log(fallas === 0 ? "Resultado: todas las pruebas OK" : `Resultado: ${fallas} FALLA(S)`);
process.exitCode = fallas === 0 ? 0 : 1;
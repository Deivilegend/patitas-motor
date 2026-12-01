const assert = require("assert");
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");

function contarNodos(lista) {
    let cantidad = 0;
    let actual = lista.cabeza;
    while (actual !== null) {
        cantidad++;
        actual = actual.siguiente;
    }
    return cantidad;
}

function ultimoNodo(lista) {
    let actual = lista.cabeza;
    while (actual.siguiente !== null) {
        actual = actual.siguiente;
    }
    return actual;
}

function verificar(lista, cabeza, cola, tamanio, arreglo) {
    assert.strictEqual(lista.cabeza.dato, cabeza);
    assert.strictEqual(lista.cola.dato, cola);
    assert.strictEqual(lista.tamanio, tamanio);
    assert.strictEqual(lista.tamanio, contarNodos(lista));
    assert.strictEqual(ultimoNodo(lista), lista.cola);
    assert.deepStrictEqual(lista.aArreglo(), arreglo);
    if (tamanio === 1) {
        assert.strictEqual(lista.cabeza, lista.cola);
    }
}

let lista = new ListaEnlazada();
lista.agregarAlInicio("N");
verificar(lista, "N", "N", 1, ["N"]);
console.log("Inicio en lista vacía: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
verificar(lista, "A", "A", 1, ["A"]);
lista.agregarAlInicio("N");
verificar(lista, "N", "A", 2, ["N", "A"]);
console.log("Inicio en lista con un nodo: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
verificar(lista, "A", "A", 1, ["A"]);
lista.agregarAlFinal("B");
verificar(lista, "A", "B", 2, ["A", "B"]);
lista.agregarAlFinal("C");
verificar(lista, "A", "C", 3, ["A", "B", "C"]);
lista.agregarAlInicio("N");
verificar(lista, "N", "C", 4, ["N", "A", "B", "C"]);
console.log("Inicio en lista con varios nodos: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("N");
verificar(lista, "N", "N", 1, ["N"]);
console.log("Final en lista vacía: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
verificar(lista, "A", "A", 1, ["A"]);
lista.agregarAlFinal("N");
verificar(lista, "A", "N", 2, ["A", "N"]);
console.log("Final en lista con un nodo: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
verificar(lista, "A", "A", 1, ["A"]);
lista.agregarAlFinal("B");
verificar(lista, "A", "B", 2, ["A", "B"]);
lista.agregarAlFinal("C");
verificar(lista, "A", "C", 3, ["A", "B", "C"]);
lista.agregarAlFinal("N");
verificar(lista, "A", "N", 4, ["A", "B", "C", "N"]);
console.log("Final en lista con varios nodos: correcto");

function verificarVacia(lista) {
    assert.strictEqual(lista.cabeza, null);
    assert.strictEqual(lista.cola, null);
    assert.strictEqual(lista.tamanio, 0);
}

lista = new ListaEnlazada();
assert.strictEqual(lista.eliminar((dato) => dato === "A"), null);
verificarVacia(lista);
console.log("Eliminar en lista vacía: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
assert.strictEqual(lista.eliminar((dato) => dato === "A"), "A");
verificarVacia(lista);
console.log("Eliminar el único nodo: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
lista.agregarAlFinal("B");
lista.agregarAlFinal("C");
assert.strictEqual(lista.eliminar((dato) => dato === "A"), "A");
verificar(lista, "B", "C", 2, ["B", "C"]);
console.log("Eliminar la cabeza: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
lista.agregarAlFinal("B");
lista.agregarAlFinal("C");
assert.strictEqual(lista.eliminar((dato) => dato === "C"), "C");
verificar(lista, "A", "B", 2, ["A", "B"]);
assert.strictEqual(lista.cola.siguiente, null);
console.log("Eliminar la cola: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
lista.agregarAlFinal("B");
lista.agregarAlFinal("C");
assert.strictEqual(lista.eliminar((dato) => dato === "X"), null);
verificar(lista, "A", "C", 3, ["A", "B", "C"]);
console.log("Eliminar algo que no existe: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
lista.agregarAlFinal("B");
lista.agregarAlFinal("C");
lista.insertarDespuesDe((dato) => dato === "C", "N");
verificar(lista, "A", "N", 4, ["A", "B", "C", "N"]);
assert.strictEqual(lista.cola.siguiente, null);
console.log("Insertar después de la cola: correcto");
const assert = require("assert");
const ListaEnlazada = require("../src/ListaEnlazada");

function verificar(lista, cabeza, cola, tamanio) {
    assert.strictEqual(lista.cabeza.dato, cabeza);
    assert.strictEqual(lista.cola.dato, cola);
    assert.strictEqual(lista.tamanio, tamanio);
}

let lista = new ListaEnlazada();
lista.agregarAlInicio("N");
verificar(lista, "N", "N", 1);
console.log("Inicio en lista vacía: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
verificar(lista, "A", "A", 1);
lista.agregarAlInicio("N");
verificar(lista, "N", "A", 2);
console.log("Inicio en lista con un nodo: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
verificar(lista, "A", "A", 1);
lista.agregarAlFinal("B");
verificar(lista, "A", "B", 2);
lista.agregarAlFinal("C");
verificar(lista, "A", "C", 3);
lista.agregarAlInicio("N");
verificar(lista, "N", "C", 4);
console.log("Inicio en lista con varios nodos: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("N");
verificar(lista, "N", "N", 1);
console.log("Final en lista vacía: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
verificar(lista, "A", "A", 1);
lista.agregarAlFinal("N");
verificar(lista, "A", "N", 2);
console.log("Final en lista con un nodo: correcto");

lista = new ListaEnlazada();
lista.agregarAlFinal("A");
verificar(lista, "A", "A", 1);
lista.agregarAlFinal("B");
verificar(lista, "A", "B", 2);
lista.agregarAlFinal("C");
verificar(lista, "A", "C", 3);
lista.agregarAlFinal("N");
verificar(lista, "A", "N", 4);
console.log("Final en lista con varios nodos: correcto");
const assert = require("assert");
const Editor = require("../src/dominio/Editor");

function contenidoPila(pila) {
    const acciones = [];
    let actual = pila.tope;
    while (actual !== null) {
        acciones.push(`${actual.dato.tipo} ${actual.dato.dato.motivo}`);
        actual = actual.siguiente;
    }
    return acciones;
}

function historial(editor) {
    const lista = editor.registro.historiales.get("Lola");
    return lista ? lista.aArreglo().map((a) => a.motivo) : [];
}

function verificar(paso, editor, esperadoHistorial, esperadoDeshacer, esperadoRehacer) {
    assert.deepStrictEqual(historial(editor), esperadoHistorial);
    assert.deepStrictEqual(contenidoPila(editor.pilaDeshacer), esperadoDeshacer);
    assert.deepStrictEqual(contenidoPila(editor.pilaRehacer), esperadoRehacer);
    console.log(`${paso}`);
    console.log(`  Historial: [${historial(editor).join(", ")}]`);
    console.log(`  Deshacer (tope primero): [${contenidoPila(editor.pilaDeshacer).join(", ")}]`);
    console.log(`  Rehacer (tope primero): [${contenidoPila(editor.pilaRehacer).join(", ")}]`);
}

const A = { motivo: "A" };
const B = { motivo: "B" };
const C = { motivo: "C" };

const editor = new Editor();

editor.agregar("Lola", A);
verificar("1. agregar A", editor, ["A"], ["agregar A"], []);

editor.agregar("Lola", B);
verificar("2. agregar B", editor, ["A", "B"], ["agregar B", "agregar A"], []);

editor.eliminar("Lola", (a) => a.motivo === "A");
verificar("3. eliminar A", editor, ["B"], ["eliminar A", "agregar B", "agregar A"], []);

assert.strictEqual(editor.deshacer(), true);
verificar("4. deshacer", editor, ["A", "B"], ["agregar B", "agregar A"], ["eliminar A"]);

assert.strictEqual(editor.deshacer(), true);
verificar("5. deshacer", editor, ["A"], ["agregar A"], ["agregar B", "eliminar A"]);

assert.strictEqual(editor.rehacer(), true);
verificar("6. rehacer", editor, ["A", "B"], ["agregar B", "agregar A"], ["eliminar A"]);

editor.agregar("Lola", C);
verificar("7. agregar C", editor, ["A", "B", "C"], ["agregar C", "agregar B", "agregar A"], []);

assert.strictEqual(editor.rehacer(), false);
verificar("8. rehacer", editor, ["A", "B", "C"], ["agregar C", "agregar B", "agregar A"], []);

const editorVacio = new Editor();
assert.strictEqual(editorVacio.deshacer(), false);
assert.strictEqual(editorVacio.rehacer(), false);
console.log("Deshacer y rehacer con pilas vacías: correcto");
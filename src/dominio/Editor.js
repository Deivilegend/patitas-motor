const RegistroClinico = require("./RegistroClinico");
const Pila = require("../estructuras/Pila");

class Editor {
    constructor() {
        this.registro = new RegistroClinico();
        this.pilaDeshacer = new Pila();
        this.pilaRehacer = new Pila();
    }

    agregar(mascota, atencion) {
        this.registro.registrarAtencion(mascota, atencion);
        this.pilaDeshacer.apilar({ tipo: "agregar", mascota, dato: atencion });
        this.pilaRehacer = new Pila();
    }

    eliminar(mascota, condicion) {
        const historial = this.registro.historiales.get(mascota);
        if (!historial) {
            return null;
        }

        let anterior = null;
        let actual = historial.cabeza;
        while (actual !== null && !condicion(actual.dato)) {
            anterior = actual;
            actual = actual.siguiente;
        }

        if (actual === null) {
            return null;
        }

        const dato = historial.eliminar((d) => d === actual.dato);
        this.pilaDeshacer.apilar({
            tipo: "eliminar",
            mascota,
            dato,
            anterior: anterior === null ? null : anterior.dato
        });
        this.pilaRehacer = new Pila();
        return dato;
    }

    deshacer() {
        const operacion = this.pilaDeshacer.desapilar();
        if (operacion === null) {
            return false;
        }

        const historial = this.registro.historiales.get(operacion.mascota);

        if (operacion.tipo === "agregar") {
            historial.eliminar((d) => d === operacion.dato);
        } else if (operacion.anterior === null) {
            historial.agregarAlInicio(operacion.dato);
        } else {
            historial.insertarDespuesDe((d) => d === operacion.anterior, operacion.dato);
        }

        this.pilaRehacer.apilar(operacion);
        return true;
    }

    rehacer() {
        const operacion = this.pilaRehacer.desapilar();
        if (operacion === null) {
            return false;
        }

        if (operacion.tipo === "agregar") {
            this.registro.registrarAtencion(operacion.mascota, operacion.dato);
        } else {
            this.registro.historiales.get(operacion.mascota).eliminar((d) => d === operacion.dato);
        }

        this.pilaDeshacer.apilar(operacion);
        return true;
    }
}

module.exports = Editor;
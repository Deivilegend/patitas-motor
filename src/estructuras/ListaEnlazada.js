const Nodo = require("./Nodo");

function tamanioDesde(nodo) {
    if (nodo === null) {
        return 0;
    }
    return 1 + tamanioDesde(nodo.siguiente);
}

function costoDesde(nodo) {
    if (nodo === null) {
        return 0;
    }
    return nodo.dato.costo + costoDesde(nodo.siguiente);
}

function buscarDesde(nodo, condicion) {
    if (nodo === null) {
        return null;
    }
    if (condicion(nodo.dato)) {
        return nodo.dato;
    }
    return buscarDesde(nodo.siguiente, condicion);
}

function imprimirAlRevesDesde(nodo, formatear) {
    if (nodo === null) {
        return;
    }
    imprimirAlRevesDesde(nodo.siguiente, formatear);
    console.log(formatear(nodo.dato));
}

class ListaEnlazada {
    constructor() {
        this.cabeza = null;
        this.cola = null;
        this.tamanio = 0;
    }

    agregarAlFinal(dato) {
        const nuevo = new Nodo(dato);

        if (this.estaVacia()) {
            this.cabeza = nuevo;
            this.cola = nuevo;
        } else {
            this.cola.siguiente = nuevo;
            this.cola = nuevo;
        }

        this.tamanio++;
    }

    agregarAlInicio(dato) {
        const nuevo = new Nodo(dato);

        if (this.estaVacia()) {
            this.cabeza = nuevo;
            this.cola = nuevo;
        } else {
            nuevo.siguiente = this.cabeza;
            this.cabeza = nuevo;
        }

        this.tamanio++;
    }

    recorrer(callback) {
        let actual = this.cabeza;
        let posicion = 0;

        while (actual !== null) {
            callback(actual.dato, posicion);
            actual = actual.siguiente;
            posicion++;
        }
    }

    aArreglo() {
        const datos = [];
        this.recorrer((dato) => datos.push(dato));
        return datos;
    }

    buscar(condicion) {
        let actual = this.cabeza;

        while (actual !== null) {
            if (condicion(actual.dato)) {
                return actual.dato;
            }
            actual = actual.siguiente;
        }

        return null;
    }

    insertarDespuesDe(condicion, dato) {
        let actual = this.cabeza;

        while (actual !== null) {
            if (condicion(actual.dato)) {
                const nuevo = new Nodo(dato);
                nuevo.siguiente = actual.siguiente;
                actual.siguiente = nuevo;

                if (actual === this.cola) {
                    this.cola = nuevo;
                }

                this.tamanio++;
                return;
            }
            actual = actual.siguiente;
        }
    }

    eliminar(condicion) {
        let anterior = null;
        let actual = this.cabeza;

        while (actual !== null) {
            if (condicion(actual.dato)) {
                if (anterior === null) {
                    this.cabeza = actual.siguiente;
                } else {
                    anterior.siguiente = actual.siguiente;
                }

                if (actual === this.cola) {
                    this.cola = anterior;
                }

                this.tamanio--;
                return actual.dato;
            }
            anterior = actual;
            actual = actual.siguiente;
        }

        return null;
    }

    estaVacia() {
        return this.tamanio === 0;
    }

    obtenerTamanio() {
        return this.tamanio;
    }

    tamanioRecursivo() {
        return tamanioDesde(this.cabeza);
    }

    costoTotalRecursivo() {
        return costoDesde(this.cabeza);
    }

    buscarRecursivo(condicion) {
        return buscarDesde(this.cabeza, condicion);
    }

    imprimirAlReves(formatear = (dato) => dato) {
        imprimirAlRevesDesde(this.cabeza, formatear);
    }
}

module.exports = ListaEnlazada;
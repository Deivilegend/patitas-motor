const Cola = require("../estructuras/Cola");

class Recepcion {
    constructor() {
        this.urgencias = new Cola();
        this.generales = new Cola();
    }

    registrarLlegada(turno) {
        if (turno.tipo === "Urgencia") {
            this.urgencias.encolar(turno);
        } else {
            this.generales.encolar(turno);
        }
    }

    llamarSiguiente() {
        if (!this.urgencias.estaVacia()) {
            return this.urgencias.desencolar();
        }
        if (!this.generales.estaVacia()) {
            return this.generales.desencolar();
        }
        console.log("No hay mascotas en la sala de espera.");
        return null;
    }
}

module.exports = Recepcion;
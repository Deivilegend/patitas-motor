const Recepcion = require("./dominio/Recepcion");
const Editor = require("./dominio/Editor");

const DURACION_ATENCION = 20;
const MASCOTA_CON_ERROR = "Max";
const MASCOTA_EQUIVOCADA = "Simón";

const llegadas = [
    { hora: "8:00", mascota: "Toby", tipo: "General", motivo: "Control de vacunas" },
    { hora: "8:05", mascota: "Max", tipo: "General", motivo: "Revisión de piel" },
    { hora: "8:10", mascota: "Luna", tipo: "Urgencia", motivo: "Intoxicación" },
    { hora: "8:20", mascota: "Simón", tipo: "General", motivo: "Corte de uñas" },
    { hora: "8:25", mascota: "Kira", tipo: "Urgencia", motivo: "Herida en pata" },
    { hora: "8:40", mascota: "Nala", tipo: "General", motivo: "Desparasitación" },
    { hora: "9:00", mascota: "Rocky", tipo: "Urgencia", motivo: "Dificultad para respirar" }
];

function aMinutos(hora) {
    const [h, m] = hora.split(":").map(Number);
    return h * 60 + m;
}

function aHora(minutos) {
    const h = Math.floor(minutos / 60);
    const m = minutos % 60;
    return `${h}:${String(m).padStart(2, "0")}`;
}

const recepcion = new Recepcion();
const editor = new Editor();
const atendidos = [];

function registrarEnHistorial(atendido) {
    const atencion = {
        mascota: atendido.mascota,
        hora: aHora(atendido.atencion),
        tipo: atendido.tipo,
        motivo: atendido.motivo
    };

    if (atendido.mascota === MASCOTA_CON_ERROR) {
        editor.agregar(MASCOTA_EQUIVOCADA, atencion);
        console.log(`[${aHora(atendido.fin)}] Recepción registra la atención de ${atencion.mascota} en el historial de ${MASCOTA_EQUIVOCADA}.`);

        const ultima = editor.registro.historiales.get(MASCOTA_EQUIVOCADA).cola.dato;
        if (ultima.mascota !== MASCOTA_EQUIVOCADA) {
            console.log(`[${aHora(atendido.fin)}] Error detectado: la atención es de ${ultima.mascota}, no de ${MASCOTA_EQUIVOCADA}. Se deshace.`);
            editor.deshacer();
        }
    }

    editor.agregar(atendido.mascota, atencion);
    console.log(`[${aHora(atendido.fin)}] Atención de ${atendido.mascota} registrada en su historial.`);
}

let siguienteLlegada = 0;
let enCurso = null;
let registradas = 0;
let minuto = aMinutos(llegadas[0].hora);

console.log("Registro de la mañana\n");

while (registradas < llegadas.length) {
    while (siguienteLlegada < llegadas.length && aMinutos(llegadas[siguienteLlegada].hora) === minuto) {
        recepcion.registrarLlegada(llegadas[siguienteLlegada]);
        siguienteLlegada++;
    }

    if (enCurso !== null && minuto === enCurso.fin) {
        registrarEnHistorial(enCurso);
        registradas++;
        enCurso = null;
    }

    if (enCurso === null && siguienteLlegada > atendidos.length) {
        const turno = recepcion.llamarSiguiente();
        if (turno !== null) {
            const llegada = aMinutos(turno.hora);
            enCurso = {
                mascota: turno.mascota,
                tipo: turno.tipo,
                motivo: turno.motivo,
                llegada,
                atencion: minuto,
                fin: minuto + DURACION_ATENCION,
                espera: minuto - llegada
            };
            atendidos.push(enCurso);
        }
    }

    minuto++;
}

console.log("\nIntento de llamar al siguiente con la sala vacía:");
recepcion.llamarSiguiente();

console.log("\nOrden de atención\n");
atendidos.forEach((a, i) => {
    console.log(`${i + 1}. ${a.mascota} (${a.tipo}) - Llegada: ${aHora(a.llegada)} - Atención: ${aHora(a.atencion)} - Espera: ${a.espera} min`);
});

function promedioEspera(tipo) {
    const delTipo = atendidos.filter((a) => a.tipo === tipo);
    const total = delTipo.reduce((suma, a) => suma + a.espera, 0);
    return total / delTipo.length;
}

console.log("");
console.log(`Espera promedio urgencias: ${promedioEspera("Urgencia").toFixed(2)} min`);
console.log(`Espera promedio generales: ${promedioEspera("General").toFixed(2)} min`);

console.log("\nHistorial actualizado\n");
for (const atendido of atendidos) {
    const historial = editor.registro.historiales.get(atendido.mascota);
    console.log(`${atendido.mascota} - Atenciones: ${historial.obtenerTamanio()}`);
    historial.recorrer((atencion) => {
        console.log(`  ${atencion.hora} - ${atencion.tipo} - ${atencion.motivo}`);
    });
}
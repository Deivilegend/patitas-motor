const Recepcion = require("./Recepcion");

const DURACION_ATENCION = 20;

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
const atendidos = [];

let siguienteLlegada = 0;
let consultorioLibreEn = aMinutos(llegadas[0].hora);
let minuto = consultorioLibreEn;

while (atendidos.length < llegadas.length) {
    while (siguienteLlegada < llegadas.length && aMinutos(llegadas[siguienteLlegada].hora) === minuto) {
        recepcion.registrarLlegada(llegadas[siguienteLlegada]);
        siguienteLlegada++;
    }

    if (minuto >= consultorioLibreEn) {
        const turno = recepcion.llamarSiguiente();
        if (turno !== null) {
            const llegada = aMinutos(turno.hora);
            atendidos.push({
                mascota: turno.mascota,
                tipo: turno.tipo,
                llegada,
                atencion: minuto,
                espera: minuto - llegada
            });
            consultorioLibreEn = minuto + DURACION_ATENCION;
        }
    }

    minuto++;
}

console.log("Orden de atención\n");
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
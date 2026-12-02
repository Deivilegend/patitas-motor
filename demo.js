const catalogo = require("./src/catalogo");
const {
    contarServicios,
    listarCatalogo,
    profundidad,
    buscarServicio,
    rutaDeServicio,
    precioPaquete
} = require("./src/funcionesCatalogo");
const Recepcion = require("./src/Recepcion");
const Editor = require("./src/Editor");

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

function titulo(texto) {
    console.log("");
    console.log("=".repeat(60));
    console.log(texto);
    console.log("=".repeat(60));
}

function contenidoPila(pila) {
    const acciones = [];
    let actual = pila.tope;
    while (actual !== null) {
        acciones.push(`${actual.dato.tipo} ${actual.dato.dato.mascota}→${actual.dato.mascota}`);
        actual = actual.siguiente;
    }
    return `[${acciones.join(", ")}]`;
}

titulo("1. Catálogo de servicios");
listarCatalogo(catalogo, 0);
console.log("");
console.log(`Total de servicios: ${contarServicios(catalogo)}`);
console.log(`Niveles del catálogo: ${profundidad(catalogo)}`);

titulo("2. Simulación de la mañana del sábado");
const recepcion = new Recepcion();
const atendidos = [];
let siguienteLlegada = 0;
let consultorioLibreEn = aMinutos(llegadas[0].hora);
let minuto = consultorioLibreEn;

while (atendidos.length < llegadas.length) {
    while (siguienteLlegada < llegadas.length && aMinutos(llegadas[siguienteLlegada].hora) === minuto) {
        const turno = llegadas[siguienteLlegada];
        recepcion.registrarLlegada(turno);
        console.log(`[${turno.hora}] Llega ${turno.mascota} (${turno.tipo}): ${turno.motivo}`);
        siguienteLlegada++;
    }

    if (minuto >= consultorioLibreEn && siguienteLlegada > atendidos.length) {
        const turno = recepcion.llamarSiguiente();
        const llegada = aMinutos(turno.hora);
        atendidos.push({
            mascota: turno.mascota,
            tipo: turno.tipo,
            motivo: turno.motivo,
            llegada,
            atencion: minuto,
            espera: minuto - llegada
        });
        console.log(`[${aHora(minuto)}] Pasa al consultorio: ${turno.mascota} (${turno.tipo})`);
        consultorioLibreEn = minuto + DURACION_ATENCION;
    }

    minuto++;
}

console.log("");
console.log("Orden de atención:");
atendidos.forEach((a, i) => {
    console.log(`  ${i + 1}. ${a.mascota} (${a.tipo}) - Llegada: ${aHora(a.llegada)} - Atención: ${aHora(a.atencion)} - Espera: ${a.espera} min`);
});

function promedioEspera(tipo) {
    const delTipo = atendidos.filter((a) => a.tipo === tipo);
    return delTipo.reduce((suma, a) => suma + a.espera, 0) / delTipo.length;
}

console.log("");
console.log(`Espera promedio urgencias: ${promedioEspera("Urgencia").toFixed(2)} min`);
console.log(`Espera promedio generales: ${promedioEspera("General").toFixed(2)} min`);
console.log("");
console.log("Intento de llamar al siguiente con la sala vacía:");
recepcion.llamarSiguiente();

titulo("3. Corrección con deshacer y rehacer");
const editor = new Editor();

for (const a of atendidos) {
    const atencion = { mascota: a.mascota, hora: aHora(a.atencion), tipo: a.tipo, motivo: a.motivo };

    if (a.mascota === "Max") {
        editor.agregar("Simón", atencion);
        console.log(`Recepción registra por error la atención de Max en Simón.`);
        console.log(`  Pila deshacer: ${contenidoPila(editor.pilaDeshacer)}`);

        const ultima = editor.registro.historiales.get("Simón").cola.dato;
        if (ultima.mascota !== "Simón") {
            console.log(`Error detectado: la atención es de ${ultima.mascota}. Se deshace.`);
            editor.deshacer();
            console.log(`  Pila deshacer: ${contenidoPila(editor.pilaDeshacer)}`);
            console.log(`  Pila rehacer:  ${contenidoPila(editor.pilaRehacer)}`);
        }

        editor.agregar("Max", atencion);
        console.log("Se registra la atención en Max. La pila de rehacer se vacía.");
        console.log(`  Pila rehacer:  ${contenidoPila(editor.pilaRehacer)}`);

        editor.deshacer();
        console.log("Se deshace por accidente el registro correcto de Max.");
        console.log(`  Atenciones en el historial de Max: ${editor.registro.historiales.get("Max").obtenerTamanio()}`);
        console.log(`  Pila rehacer:  ${contenidoPila(editor.pilaRehacer)}`);

        editor.rehacer();
        console.log("Se rehace: la atención vuelve al historial de Max.");
        console.log(`  Atenciones en el historial de Max: ${editor.registro.historiales.get("Max").obtenerTamanio()}`);
        console.log(`  Pila rehacer:  ${contenidoPila(editor.pilaRehacer)}`);
    } else {
        editor.agregar(a.mascota, atencion);
    }
}

titulo("4. Historiales finales");
for (const a of atendidos) {
    const historial = editor.registro.historiales.get(a.mascota);
    console.log(`${a.mascota} - Atenciones: ${historial.obtenerTamanio()}`);
    historial.recorrer((atencion) => {
        console.log(`  ${atencion.hora} - ${atencion.tipo} - ${atencion.motivo}`);
    });
}

titulo("5. Búsqueda de un servicio");
const nombreBuscado = "Gata";
const servicio = buscarServicio(catalogo, nombreBuscado);
const ruta = rutaDeServicio(catalogo, nombreBuscado);

let categoria = catalogo;
for (const nombre of ruta.slice(1, -1)) {
    categoria = categoria.subcategorias.find((sub) => sub.nombre === nombre);
}

console.log(`Servicio buscado: ${nombreBuscado}`);
console.log(`Encontrado: ${servicio.nombre} - $${servicio.precio.toLocaleString("es-CL")}`);
console.log(`Ruta: ${ruta.join(" > ")}`);
console.log(`Precio del paquete "${categoria.nombre}" (10 % de descuento): $${precioPaquete(categoria).toLocaleString("es-CL")}`);
console.log("");
console.log(`Servicio buscado: Peluquería`);
console.log(`Encontrado: ${buscarServicio(catalogo, "Peluquería")}`);
console.log(`Ruta: ${rutaDeServicio(catalogo, "Peluquería")}`);
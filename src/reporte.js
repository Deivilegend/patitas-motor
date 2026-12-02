const RegistroClinico = require("./dominio/RegistroClinico");
const atenciones = require("./datos");

const registro = new RegistroClinico();

for (const { mascota, atencion } of atenciones) {
    registro.registrarAtencion(mascota, atencion);
}

for (const [mascota, historial] of registro.historiales) {
    console.log(`Historial de ${mascota}\n`);

    let costoTotal = 0;

    historial.recorrer((atencion) => {
        console.log(`Fecha: ${atencion.fecha}`);
        console.log(`Motivo: ${atencion.motivo}`);
        console.log(`Veterinario: ${atencion.veterinario}`);
        console.log(`Costo: $${atencion.costo.toLocaleString("es-CL")}`);
        console.log("---");
        costoTotal += atencion.costo;
    });

    const vacunacion = historial.buscar((atencion) => atencion.motivo === "Vacunación anual");

    console.log(`Número de atenciones: ${historial.obtenerTamanio()}`);
    console.log(`Costo total: $${costoTotal.toLocaleString("es-CL")}`);
    console.log(`Última vacunación: ${vacunacion ? vacunacion.fecha : "sin registro"}`);
    console.log("");
}
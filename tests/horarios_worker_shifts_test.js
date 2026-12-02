const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const elements = {
    '#workerLocation': {},
    '#workerShift': {},
    '#workerArea': {},
    '#workerPosition': {},
    '#workerPositionOptions': {},
    '#workerOtherPositions': {},
};

const context = vm.createContext({
    document: {
        addEventListener() {},
        querySelector: selector => elements[selector] || null,
    },
    window: { AGENDA_SCOPE: { isGlobalAdmin: true } },
    obtenerSedes: () => [],
    obtenerTurnos: () => [
        { id: 1, nombre: 'Día', estado: 'Activo' },
        { id: 2, nombre: 'Noche', estado: ' activo ' },
        { id: 3, nombre: 'Archivado', estado: 'inactivo' },
    ],
    obtenerColeccion: () => [],
    agendaEsAdminGeneral: () => true,
});

vm.runInContext(fs.readFileSync(path.join(__dirname, '../templates/horarios/js/app.js'), 'utf8'), context);
vm.runInContext('cargarOpcionesTrabajador()', context);

assert.match(elements['#workerShift'].innerHTML, /value="1">Día/);
assert.match(elements['#workerShift'].innerHTML, /value="2">Noche/);
assert.doesNotMatch(elements['#workerShift'].innerHTML, /Archivado/);
console.log('Horarios: el selector de turno muestra los turnos activos sin depender de mayúsculas o espacios.');

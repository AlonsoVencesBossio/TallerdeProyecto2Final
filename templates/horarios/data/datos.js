/* =========================================================
   DATOS INICIALES DEL SISTEMA
========================================================= */

const DATOS_INICIALES = {

    configuracion: {

        empresa: "Organizador de Horarios",

        sedePrincipal: "Sede Principal",

        turnoPrincipal: "Día",

        semanaInicio: 1

    },


    /* =====================================================
       SEDES
    ===================================================== */

    sedes: [

        {
            id: 1,
            nombre: "Sede 17",
            direccion: "San Juan de Lurigancho",
            mesas: 0,
            observaciones: "",
            minimosPorArea: {},
            estado: "activo"
        },

        {
            id: 2,
            nombre: "Sede 20",
            direccion: "San Juan de Lurigancho",
            mesas: 0,
            observaciones: "",
            minimosPorArea: {},
            estado: "activo"
        },

        {
            id: 3,
            nombre: "Almacén Central",
            direccion: "San Juan de Lurigancho",
            mesas: 0,
            observaciones: "",
            minimosPorArea: {},
            estado: "activo"
        }

    ],


    /* =====================================================
       TURNOS
    ===================================================== */

    turnos: [

        {
            id: 1,
            nombre: "Día",
            horaInicio: "12:00",
            horaFin: "17:30",
            toleranciaMinutos: 10,
            estado: "activo"
        },

        {
            id: 2,
            nombre: "Noche",
            horaInicio: "18:30",
            horaFin: "00:30",
            toleranciaMinutos: 10,
            estado: "activo"
        }

    ],


    /* =====================================================
       ÁREAS
    ===================================================== */

    areas: [

        {
            id: 1,
            nombre: "Cocina",
            estado: "activo"
        },

        {
            id: 2,
            nombre: "Producción",
            estado: "activo"
        },

        {
            id: 3,
            nombre: "Salón",
            estado: "activo"
        },

        {
            id: 4,
            nombre: "Bar",
            estado: "activo"
        },

        {
            id: 5,
            nombre: "Administración",
            estado: "activo"
        },

        {
            id: 6,
            nombre: "Marketing",
            estado: "activo"
        }

    ],


    /* =====================================================
       CARGOS
    ===================================================== */

    cargos: [

        {
            id: 1,
            nombre: "Productores",
            areaId: 2,
            estado: "activo"
        },

        {
            id: 2,
            nombre: "Checklisters",
            areaId: 1,
            estado: "activo"
        },

        {
            id: 3,
            nombre: "Administrativo",
            areaId: 5,
            estado: "activo"
        }

    ],


    /* =====================================================
       TRABAJADORES
    ===================================================== */

    trabajadores: [

        {
            id: 1,

            nombre: "Trabajador",
            apellido: "Demo 1",

            dni: "",

            telefono: "",

            cargos: [2],

            areaId: 1,

            sedeId: 1,

            fechaNacimiento: "",

            fechaIngreso: "",

            gradoProfesional: "Técnico",

            profesion: "Gastronomía",

            direccion: "",

            emergenciaNumero: "",

            turnoId: 1,

            diaDescanso: 1,

            estado: "activo"

        },


        {
            id: 2,

            nombre: "Trabajador",
            apellido: "Demo 2",

            dni: "",

            telefono: "",

            cargos: [1],

            areaId: 1,

            sedeId: 1,

            fechaNacimiento: "",

            fechaIngreso: "",

            gradoProfesional: "Técnico",

            profesion: "Gastronomía",

            direccion: "",

            emergenciaNumero: "",

            turnoId: 1,

            diaDescanso: 2,

            estado: "activo"

        },


        {
            id: 3,

            nombre: "Trabajador",
            apellido: "Demo 3",

            dni: "",

            telefono: "",

            cargos: [3],

            areaId: 5,

            sedeId: 2,

            fechaNacimiento: "",

            fechaIngreso: "",

            gradoProfesional: "Universitario",

            profesion: "Administración",

            direccion: "",

            emergenciaNumero: "",

            turnoId: 2,

            diaDescanso: 3,

            estado: "activo"

        },


        {
            id: 4,

            nombre: "Trabajador",
            apellido: "Demo 4",

            dni: "",

            telefono: "",

            cargos: [2],

            areaId: 4,

            sedeId: 2,

            fechaNacimiento: "",

            fechaIngreso: "",

            gradoProfesional: "Técnico",

            profesion: "Bartender",

            direccion: "",

            emergenciaNumero: "",

            turnoId: 2,

            diaDescanso: 4,

            estado: "activo"

        },


        {
            id: 5,

            nombre: "Trabajador",
            apellido: "Demo 5",

            dni: "",

            telefono: "",

            cargos: [1],

            areaId: 2,

            sedeId: 3,

            fechaNacimiento: "",

            fechaIngreso: "",

            gradoProfesional: "Técnico",

            profesion: "Producción",

            direccion: "",

            emergenciaNumero: "",

            turnoId: 1,

            diaDescanso: 5,

            estado: "activo"

        }

    ],


    /* =====================================================
       EXCEPCIONES DE HORARIO
    ===================================================== */

    excepciones: [

        /*
        Ejemplo:

        {
            id: 1,
            trabajadorId: 1,
            fecha: "2026-08-20",
            tipo: "apoyo",
            sedeId: 2,
            turnoId: 2,
            motivo: "Apoyo por falta de personal"
        }
        */

    ],


    /* =====================================================
       PERMISOS
    ===================================================== */

    permisos: [

        /*
        {
            id: 1,
            trabajadorId: 2,
            fechaInicio: "2026-08-21",
            fechaFin: "2026-08-21",
            tipo: "Permiso",
            motivo: "Cita personal"
        }
        */

    ]

};
/* ==========================================================================
   KIMUKA ERP - DATOS MOCK PARA EL PROTOTIPO
   Simula la base de datos consumida por la API del proyecto React.
   ========================================================================== */

const KIMUKA_SEED = {
    roles: [
        { idRol: 'ROL-001', nombreRol: 'Administrador' },
        { idRol: 'ROL-002', nombreRol: 'Empleado' }
    ],

    usuarios: [
        {
            idUsuario: 'USR-001', nombre: 'Laura Valderrama', pNombre: 'Laura', sNombre: '',
            pApellido: 'Valderrama', sApellido: '', correo: 'admin@kimuka.com', password: 'admin123',
            fechaNacimiento: '1988-04-12', genero: 'Femenino', direccion: 'Calle 45 #12-30', telefono: '3105558899',
            idRol: 'ROL-001', rol: 'Administrador', idEstado: 'EST-001', estado: 'ACTIVO'
        },
        {
            idUsuario: 'USR-002', nombre: 'Carlos Mendoza', pNombre: 'Carlos', sNombre: 'Andrés',
            pApellido: 'Mendoza', sApellido: 'Rojas', correo: 'carlos@kimuka.com', password: '123456',
            fechaNacimiento: '1995-08-23', genero: 'Masculino', direccion: 'Carrera 78 #23-11', telefono: '3124447788',
            idRol: 'ROL-002', rol: 'Empleado', idEstado: 'EST-001', estado: 'ACTIVO'
        },
        {
            idUsuario: 'USR-003', nombre: 'Ana Torres', pNombre: 'Ana', sNombre: 'María',
            pApellido: 'Torres', sApellido: 'Gómez', correo: 'ana@kimuka.com', password: '123456',
            fechaNacimiento: '1997-01-15', genero: 'Femenino', direccion: 'Calle 100 #15-45', telefono: '3157774411',
            idRol: 'ROL-002', rol: 'Empleado', idEstado: 'EST-001', estado: 'ACTIVO'
        },
        {
            idUsuario: 'USR-004', nombre: 'Diego Ramírez', pNombre: 'Diego', sNombre: '',
            pApellido: 'Ramírez', sApellido: 'Pérez', correo: 'diego@kimuka.com', password: '123456',
            fechaNacimiento: '1993-11-02', genero: 'Masculino', direccion: 'Av. Suba #90-12', telefono: '3182229900',
            idRol: 'ROL-002', rol: 'Empleado', idEstado: 'EST-001', estado: 'ACTIVO'
        },
        {
            idUsuario: 'USR-005', nombre: 'Sofía Castro', pNombre: 'Sofía', sNombre: '',
            pApellido: 'Castro', sApellido: 'Lozano', correo: 'sofia@kimuka.com', password: '123456',
            fechaNacimiento: '1999-06-30', genero: 'Femenino', direccion: 'Calle 63 #22-08', telefono: '3206661122',
            idRol: 'ROL-002', rol: 'Empleado', idEstado: 'EST-001', estado: 'ACTIVO'
        },
        {
            idUsuario: 'USR-006', nombre: 'Mateo Holguín', pNombre: 'Mateo', sNombre: '',
            pApellido: 'Holguín', sApellido: 'Duarte', correo: 'mateo@kimuka.com', password: '123456',
            fechaNacimiento: '1991-03-19', genero: 'Masculino', direccion: 'Carrera 50 #14-77', telefono: '3118883355',
            idRol: 'ROL-002', rol: 'Empleado', idEstado: 'EST-001', estado: 'ACTIVO'
        },
        {
            idUsuario: 'USR-007', nombre: 'Camila Torres', pNombre: 'Camila', sNombre: '',
            pApellido: 'Torres', sApellido: 'Rincón', correo: 'camila@kimuka.com', password: '123456',
            fechaNacimiento: '2000-09-08', genero: 'Femenino', direccion: 'Calle 80 #45-21', telefono: '3165557788',
            idRol: 'ROL-002', rol: 'Empleado', idEstado: 'EST-002', estado: 'INACTIVO'
        },
        {
            idUsuario: 'USR-008', nombre: 'Juan García', pNombre: 'Juan', sNombre: 'Pablo',
            pApellido: 'García', sApellido: 'Mejía', correo: 'juan@kimuka.com', password: '123456',
            fechaNacimiento: '1994-12-25', genero: 'Masculino', direccion: 'Carrera 30 #5-60', telefono: '3132224455',
            idRol: 'ROL-002', rol: 'Empleado', idEstado: 'EST-001', estado: 'ACTIVO'
        }
    ],

    categorias: [
        { idCategoria: 'CAT-001', nombre: 'Telas' },
        { idCategoria: 'CAT-002', nombre: 'Cauchos' },
        { idCategoria: 'CAT-003', nombre: 'Cremalleras' },
        { idCategoria: 'CAT-004', nombre: 'Mallas' },
        { idCategoria: 'CAT-005', nombre: 'Marquillas' },
        { idCategoria: 'CAT-006', nombre: 'Bolsas' }
    ],

    unidades: [
        { idUnidad: 'UNI-001', nombre: 'Metros' },
        { idUnidad: 'UNI-002', nombre: 'Unidades' }
    ],

    insumos: [
        {
            idInsumo: 'INS-001', nombre: 'Tela Algodón', idCategoria: 'CAT-001', categoria: 'Telas',
            idUnidad: 'UNI-001', unidad: 'Metros', cantidad: 25, stockMinimo: 10,
            descripcion: 'Tela de algodón 100% ideal para camisetas y uniformes.',
            imagen: '../img/productoTelaAlgodon kk .png'
        },
        {
            idInsumo: 'INS-002', nombre: 'Tela Seda', idCategoria: 'CAT-001', categoria: 'Telas',
            idUnidad: 'UNI-001', unidad: 'Metros', cantidad: 12, stockMinimo: 8,
            descripcion: 'Seda suave de alta calidad para prendas deportivas premium.',
            imagen: '../img/productoTelaSeda kk .png'
        },
        {
            idInsumo: 'INS-003', nombre: 'Tela Lana', idCategoria: 'CAT-001', categoria: 'Telas',
            idUnidad: 'UNI-001', unidad: 'Metros', cantidad: 40, stockMinimo: 15,
            descripcion: 'Lana resistente para buzos y prendas de abrigo.',
            imagen: '../img/productoTelaLana kk .png'
        },
        {
            idInsumo: 'INS-004', nombre: 'Tela Chifón', idCategoria: 'CAT-001', categoria: 'Telas',
            idUnidad: 'UNI-001', unidad: 'Metros', cantidad: 9, stockMinimo: 10,
            descripcion: 'Chifón liviano para acabados y detalles.',
            imagen: '../img/productoTelaChifon kk .png'
        },
        {
            idInsumo: 'INS-005', nombre: 'Tela Poliéster', idCategoria: 'CAT-001', categoria: 'Telas',
            idUnidad: 'UNI-001', unidad: 'Metros', cantidad: 42, stockMinimo: 15,
            descripcion: 'Poliéster de secado rápido para ropa deportiva.',
            imagen: '../img/productoTelaPoliester kk .png'
        },
        {
            idInsumo: 'INS-006', nombre: 'Tela Terciopelo', idCategoria: 'CAT-001', categoria: 'Telas',
            idUnidad: 'UNI-001', unidad: 'Metros', cantidad: 3, stockMinimo: 6,
            descripcion: 'Terciopelo elegante para ediciones especiales.',
            imagen: '../img/productoTelaTerciopelo kk .png'
        },
        {
            idInsumo: 'INS-007', nombre: 'Caucho Elástico', idCategoria: 'CAT-002', categoria: 'Cauchos',
            idUnidad: 'UNI-001', unidad: 'Metros', cantidad: 80, stockMinimo: 20,
            descripcion: 'Elástico de alta resistencia para cinturas y puños.',
            imagen: '../img/inventarioDeMaterial kk .png'
        },
        {
            idInsumo: 'INS-008', nombre: 'Cremallera Metálica', idCategoria: 'CAT-003', categoria: 'Cremalleras',
            idUnidad: 'UNI-002', unidad: 'Unidades', cantidad: 150, stockMinimo: 40,
            descripcion: 'Cremallera metálica reforzada de 20 cm.',
            imagen: '../img/inventarioDeMaterial kk .png'
        },
        {
            idInsumo: 'INS-009', nombre: 'Malla Deportiva', idCategoria: 'CAT-004', categoria: 'Mallas',
            idUnidad: 'UNI-001', unidad: 'Metros', cantidad: 22, stockMinimo: 10,
            descripcion: 'Malla transpirable para forros y shorts.',
            imagen: '../img/inventarioDeMaterial kk .png'
        },
        {
            idInsumo: 'INS-010', nombre: 'Marquillas Titan', idCategoria: 'CAT-005', categoria: 'Marquillas',
            idUnidad: 'UNI-002', unidad: 'Unidades', cantidad: 500, stockMinimo: 100,
            descripcion: 'Marquillas tejidas con el logo de Titan Sports.',
            imagen: '../img/inventarioDeMaterial kk .png'
        },
        {
            idInsumo: 'INS-011', nombre: 'Bolsas Empaque', idCategoria: 'CAT-006', categoria: 'Bolsas',
            idUnidad: 'UNI-002', unidad: 'Unidades', cantidad: 0, stockMinimo: 50,
            descripcion: 'Bolsas biodegradables para entrega de pedidos.',
            imagen: '../img/inventarioDeMaterial kk .png'
        }
    ],

    clientes: [
        { idCliente: 'CLI-001', nombre: 'Jimena Martínez', telefono: '3104567890', correo: 'jimena@mail.com' },
        { idCliente: 'CLI-002', nombre: 'Andrés Felipe Ruiz', telefono: '3157891234', correo: 'andres@mail.com' },
        { idCliente: 'CLI-003', nombre: 'Valentina López', telefono: '3201239876', correo: 'valentina@mail.com' },
        { idCliente: 'CLI-004', nombre: 'Colegio San Rafael', telefono: '6013456789', correo: 'compras@sanrafael.edu.co' },
        { idCliente: 'CLI-005', nombre: 'Club Deportivo Elite', telefono: '3187654321', correo: 'logistica@elite.com' }
    ],

    ordenes: [
        {
            idOrden: 'ORD-7701', idCliente: 'CLI-001', nombreCliente: 'Jimena Martínez',
            fechaPedido: '2026-10-02', fechaEntrega: '2026-10-18', estadoProd: 'En proceso',
            detalles: [
                { nombreProducto: 'Camiseta Deportiva', cantidadTotal: 12 },
                { nombreProducto: 'Short Running', cantidadTotal: 8 }
            ]
        },
        {
            idOrden: 'ORD-7702', idCliente: 'CLI-004', nombreCliente: 'Colegio San Rafael',
            fechaPedido: '2026-10-05', fechaEntrega: '2026-10-30', estadoProd: 'Pendiente',
            detalles: [ { nombreProducto: 'Uniforme Deportivo', cantidadTotal: 45 } ]
        },
        {
            idOrden: 'ORD-7703', idCliente: 'CLI-002', nombreCliente: 'Andrés Felipe Ruiz',
            fechaPedido: '2026-09-21', fechaEntrega: '2026-10-04', estadoProd: 'Completado',
            detalles: [
                { nombreProducto: 'Sudadera Con Capucha', cantidadTotal: 5 },
                { nombreProducto: 'Pantaloneta', cantidadTotal: 6 }
            ]
        },
        {
            idOrden: 'ORD-7704', idCliente: 'CLI-005', nombreCliente: 'Club Deportivo Elite',
            fechaPedido: '2026-10-10', fechaEntrega: '2026-11-02', estadoProd: 'En proceso',
            detalles: [ { nombreProducto: 'Chaqueta Rompevientos', cantidadTotal: 20 } ]
        },
        {
            idOrden: 'ORD-7705', idCliente: 'CLI-003', nombreCliente: 'Valentina López',
            fechaPedido: '2026-10-12', fechaEntrega: '2026-10-26', estadoProd: 'Pendiente',
            detalles: [ { nombreProducto: 'Leggings Deportivos', cantidadTotal: 10 } ]
        },
        {
            idOrden: 'ORD-7706', idCliente: 'CLI-001', nombreCliente: 'Jimena Martínez',
            fechaPedido: '2026-08-15', fechaEntrega: '2026-08-29', estadoProd: 'Completado',
            detalles: [ { nombreProducto: 'Camiseta Deportiva', cantidadTotal: 6 } ]
        },
        {
            idOrden: 'ORD-7707', idCliente: 'CLI-005', nombreCliente: 'Club Deportivo Elite',
            fechaPedido: '2026-11-03', fechaEntrega: '2026-11-22', estadoProd: 'En proceso',
            detalles: [
                { nombreProducto: 'Sudadera Con Capucha', cantidadTotal: 18 },
                { nombreProducto: 'Pantaloneta', cantidadTotal: 18 }
            ]
        },
        {
            idOrden: 'ORD-7708', idCliente: 'CLI-004', nombreCliente: 'Colegio San Rafael',
            fechaPedido: '2026-11-06', fechaEntrega: '2026-11-28', estadoProd: 'Pendiente',
            detalles: [ { nombreProducto: 'Uniforme Deportivo', cantidadTotal: 60 } ]
        },
        {
            idOrden: 'ORD-7709', idCliente: 'CLI-002', nombreCliente: 'Andrés Felipe Ruiz',
            fechaPedido: '2026-11-08', fechaEntrega: '2026-11-19', estadoProd: 'Completado',
            detalles: [
                { nombreProducto: 'Chaqueta Rompevientos', cantidadTotal: 4 },
                { nombreProducto: 'Leggings Deportivos', cantidadTotal: 4 }
            ]
        }
    ],

    jornadas: [
        { idJornada: 'JOR-101', idUsuario_Empleado: 'USR-002', nombreEmpleado: 'Carlos Mendoza', fecha: '2026-11-02', hInicio: '07:00', hFin: '15:30' },
        { idJornada: 'JOR-102', idUsuario_Empleado: 'USR-002', nombreEmpleado: 'Carlos Mendoza', fecha: '2026-11-03', hInicio: '07:15', hFin: '16:00' },
        { idJornada: 'JOR-103', idUsuario_Empleado: 'USR-002', nombreEmpleado: 'Carlos Mendoza', fecha: '2026-11-04', hInicio: '08:00', hFin: '17:00' },
        { idJornada: 'JOR-104', idUsuario_Empleado: 'USR-003', nombreEmpleado: 'Ana Torres', fecha: '2026-11-02', hInicio: '06:45', hFin: '15:00' },
        { idJornada: 'JOR-105', idUsuario_Empleado: 'USR-003', nombreEmpleado: 'Ana Torres', fecha: '2026-11-04', hInicio: '07:00', hFin: '16:30' },
        { idJornada: 'JOR-106', idUsuario_Empleado: 'USR-004', nombreEmpleado: 'Diego Ramírez', fecha: '2026-11-03', hInicio: '08:00', hFin: '16:00' },
        { idJornada: 'JOR-107', idUsuario_Empleado: 'USR-004', nombreEmpleado: 'Diego Ramírez', fecha: '2026-11-05', hInicio: '07:30', hFin: '15:45' },
        { idJornada: 'JOR-108', idUsuario_Empleado: 'USR-005', nombreEmpleado: 'Sofía Castro', fecha: '2026-11-02', hInicio: '09:00', hFin: '18:00' },
        { idJornada: 'JOR-109', idUsuario_Empleado: 'USR-005', nombreEmpleado: 'Sofía Castro', fecha: '2026-11-04', hInicio: '09:00', hFin: '17:30' },
        { idJornada: 'JOR-110', idUsuario_Empleado: 'USR-006', nombreEmpleado: 'Mateo Holguín', fecha: '2026-11-03', hInicio: '07:00', hFin: '15:00' },
        { idJornada: 'JOR-111', idUsuario_Empleado: 'USR-008', nombreEmpleado: 'Juan García', fecha: '2026-10-28', hInicio: '08:00', hFin: '16:00' },
        { idJornada: 'JOR-112', idUsuario_Empleado: 'USR-008', nombreEmpleado: 'Juan García', fecha: '2026-10-29', hInicio: '08:00', hFin: '17:00' }
    ],

    asignaciones: [
        { idAsignacion: 'ASI-301', idUsuario_Empleado: 'USR-002', nombreEmpleado: 'Carlos Mendoza', idInsumo: 'INS-001', nombreInsumo: 'Tela Algodón', cantidad: 5, fechaAsignacion: '2026-11-02', estado: 'En proceso' },
        { idAsignacion: 'ASI-302', idUsuario_Empleado: 'USR-003', nombreEmpleado: 'Ana Torres', idInsumo: 'INS-008', nombreInsumo: 'Cremallera Metálica', cantidad: 30, fechaAsignacion: '2026-11-03', estado: 'Completado' },
        { idAsignacion: 'ASI-303', idUsuario_Empleado: 'USR-004', nombreEmpleado: 'Diego Ramírez', idInsumo: 'INS-005', nombreInsumo: 'Tela Poliéster', cantidad: 8, fechaAsignacion: '2026-11-03', estado: 'En proceso' },
        { idAsignacion: 'ASI-304', idUsuario_Empleado: 'USR-005', nombreEmpleado: 'Sofía Castro', idInsumo: 'INS-010', nombreInsumo: 'Marquillas Titan', cantidad: 100, fechaAsignacion: '2026-11-04', estado: 'Pendiente' },
        { idAsignacion: 'ASI-305', idUsuario_Empleado: 'USR-006', nombreEmpleado: 'Mateo Holguín', idInsumo: 'INS-007', nombreInsumo: 'Caucho Elástico', cantidad: 12, fechaAsignacion: '2026-11-04', estado: 'Completado' },
        { idAsignacion: 'ASI-306', idUsuario_Empleado: 'USR-002', nombreEmpleado: 'Carlos Mendoza', idInsumo: 'INS-009', nombreInsumo: 'Malla Deportiva', cantidad: 3, fechaAsignacion: '2026-11-05', estado: 'Pendiente' }
    ],

    metodosPago: [
        { idMetodoPago: 'MP-001', nombre: 'Efectivo' },
        { idMetodoPago: 'MP-002', nombre: 'Transferencia' },
        { idMetodoPago: 'MP-003', nombre: 'Nequi' },
        { idMetodoPago: 'MP-004', nombre: 'Daviplata' }
    ],

    pagos: [
        { idPago: 'PAG-501', idUsuario_Empleado: 'USR-003', nombreEmpleado: 'Ana Torres', monto: 108000, fechaPago: '2026-11-05', metodoPago: 'Transferencia', estado: 'Completado' },
        { idPago: 'PAG-502', idUsuario_Empleado: 'USR-006', nombreEmpleado: 'Mateo Holguín', monto: 96000, fechaPago: '2026-11-05', metodoPago: 'Nequi', estado: 'Completado' },
        { idPago: 'PAG-503', idUsuario_Empleado: 'USR-005', nombreEmpleado: 'Sofía Castro', monto: 150000, fechaPago: '2026-10-31', metodoPago: 'Efectivo', estado: 'Pendiente' }
    ],

    categoriasMoldes: [
        { idCategoriaMolde: 'CMD-001', nombre: 'Camisetas' },
        { idCategoriaMolde: 'CMD-002', nombre: 'Sudaderas' },
        { idCategoriaMolde: 'CMD-003', nombre: 'Pantalones' },
        { idCategoriaMolde: 'CMD-004', nombre: 'Uniformes' }
    ],

    moldes: [
        {
            idMolde: 'MOL-001', nombre: 'Camiseta Deportiva', idCategoriaMolde: 'CMD-001', categoria: 'Camisetas',
            genero: 'Unisex', descripcion: 'Molde base para camiseta de entrenamiento.',
            indicaciones: 'Corte en tela principal, mangas cortas y cuello redondo.',
            tallas: ['S', 'M', 'L', 'XL'], imagen: ''
        },
        {
            idMolde: 'MOL-002', nombre: 'Sudadera Con Capucha', idCategoriaMolde: 'CMD-002', categoria: 'Sudaderas',
            genero: 'Unisex', descripcion: 'Molde de buzo con capucha y bolsillo canguro.',
            indicaciones: 'Incluye piezas de capucha, puños y pretina.',
            tallas: ['M', 'L', 'XL'], imagen: ''
        },
        {
            idMolde: 'MOL-003', nombre: 'Pantaloneta Running', idCategoriaMolde: 'CMD-003', categoria: 'Pantalones',
            genero: 'Masculino', descripcion: 'Molde de pantaloneta con forro interno.',
            indicaciones: 'Corte con malla interna y elástico en cintura.',
            tallas: ['S', 'M', 'L'], imagen: ''
        },
        {
            idMolde: 'MOL-004', nombre: 'Uniforme Colegial', idCategoriaMolde: 'CMD-004', categoria: 'Uniformes',
            genero: 'Unisex', descripcion: 'Molde completo de uniforme deportivo escolar.',
            indicaciones: 'Camiseta, short y detalles de color institucional.',
            tallas: ['6', '8', '10', '12', '14'], imagen: ''
        }
    ],

    configuracion: { tarifaHora: 12000, empresa: 'Titan Sports', sistema: 'Kimuka ERP' }
};

const DB = {
    key: 'kimuka_prototipo_db_v1',
    init() {
        if (!localStorage.getItem(this.key)) {
            localStorage.setItem(this.key, JSON.stringify(KIMUKA_SEED));
        }
    },
    all() {
        try { return JSON.parse(localStorage.getItem(this.key)) || JSON.parse(JSON.stringify(KIMUKA_SEED)); }
        catch (e) { return JSON.parse(JSON.stringify(KIMUKA_SEED)); }
    },
    save(db) { localStorage.setItem(this.key, JSON.stringify(db)); },
    get(coleccion) { return this.all()[coleccion] || []; },
    set(coleccion, valor) {
        const db = this.all();
        db[coleccion] = valor;
        this.save(db);
    },
    reset() { localStorage.setItem(this.key, JSON.stringify(KIMUKA_SEED)); }
};

DB.init();

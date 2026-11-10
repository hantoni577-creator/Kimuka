/* ==========================================================================
   KIMUKA ERP - LÓGICA DE PÁGINAS (operación y administración)
   ========================================================================== */

(function () {
    const PAGES = {};
    const esc = KIMUKA.esc;

    const db = () => DB.all();
    const saveDB = (d) => DB.save(d);
    const usuarios = () => DB.get('usuarios');
    const empleados = () => usuarios().filter(u => u.idRol === 'ROL-002');
    const empleadosActivos = () => empleados().filter(u => u.estado === 'ACTIVO');
    const tarifa = () => (DB.get('configuracion').tarifaHora || 12000);

    function setText(id, txt) {
        const el = document.getElementById(id);
        if (el) el.textContent = txt;
    }

    function fillSelect(sel, items, valueKey, textKey, placeholder) {
        const el = typeof sel === 'string' ? document.getElementById(sel) : sel;
        if (!el) return;
        el.innerHTML = (placeholder ? `<option value="">${placeholder}</option>` : '') +
            items.map(i => `<option value="${esc(i[valueKey])}">${esc(i[textKey])}</option>`).join('');
    }

    function nextId(coleccion, campo, prefijo) {
        const items = DB.get(coleccion);
        const max = items.reduce((acc, item) => {
            const num = parseInt(String(item[campo]).split('-')[1], 10);
            return isNaN(num) ? acc : Math.max(acc, num);
        }, 0);
        return prefijo + String(max + 1).padStart(3, '0');
    }

    function calcularHoras(inicio, fin) {
        if (!inicio || !fin) return 0;
        const [h1, m1] = inicio.split(':').map(Number);
        const [h2, m2] = fin.split(':').map(Number);
        let minutos = (h2 * 60 + m2) - (h1 * 60 + m1);
        if (minutos < 0) minutos += 1440;
        return Math.max(0, minutos / 60);
    }

    function horasTexto(horas) {
        const h = Math.floor(horas);
        const m = Math.round((horas - h) * 60);
        return `${h}h ${m}m`;
    }

    function badge(estado) {
        return `<span class="status ${KIMUKA.statusClass(estado)}">${esc(estado)}</span>`;
    }

    /* ============================== AUTENTICACIÓN ============================== */
    PAGES.login = function () {
        const form = document.getElementById('form-login');
        if (!form) return;

        document.getElementById('demo-admin')?.addEventListener('click', () => {
            document.getElementById('correo').value = 'admin@kimuka.com';
            document.getElementById('password').value = 'admin123';
        });
        document.getElementById('demo-empleado')?.addEventListener('click', () => {
            document.getElementById('correo').value = 'carlos@kimuka.com';
            document.getElementById('password').value = '123456';
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const correo = KIMUKA.val('correo').toLowerCase();
            const password = KIMUKA.val('password');
            const user = usuarios().find(u => u.correo.toLowerCase() === correo && u.password === password);

            if (!user) {
                KIMUKA.toast('Correo o contraseña incorrectos.', 'error');
                return;
            }
            if (user.estado === 'INACTIVO') {
                KIMUKA.toast('Este usuario se encuentra inactivo. Contacta al administrador.', 'error');
                return;
            }

            KIMUKA.setSession(user);
            window.location.href = user.idRol === 'ROL-001' ? 'dashboard-admin.html' : 'registro-horas.html';
        });
    };

    PAGES.recuperar = function () {
        const form = document.getElementById('form-recuperar');
        if (!form) return;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            KIMUKA.toast('Solicitud enviada. El administrador restablecerá tu contraseña.', 'success');
            form.reset();
        });
    };

    /* ============================== DASHBOARDS ============================== */
    PAGES['dashboard-admin'] = function () {
        setText('nombre-dashboard', KIMUKA.getName());
    };

    PAGES['dashboard-empleado'] = function () {
        setText('nombre-dashboard', KIMUKA.getName());
        const user = KIMUKA.getUser();
        const activa = DB.get('jornadas').find(j => j.idUsuario_Empleado === user.idUsuario && !j.hFin);
        setText('estado-jornada-dashboard', activa ? `Jornada activa desde las ${activa.hInicio}` : 'Sin jornada activa');
    };

    /* ============================== PERSONAL ============================== */
    PAGES['registro-personal'] = function () {
        const form = document.getElementById('form-empleado');
        if (!form) return;
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const pNombre = KIMUKA.val('pNombre');
            const pApellido = KIMUKA.val('pApellido');
            const password = KIMUKA.val('password');
            const confirmar = KIMUKA.val('confirmar');

            if (!pNombre || !pApellido) {
                KIMUKA.toast('Nombre y apellido son obligatorios.', 'error');
                return;
            }
            if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(pNombre)) {
                KIMUKA.toast('El primer nombre solo puede contener letras.', 'error');
                return;
            }
            if (password.length < 6) {
                KIMUKA.toast('La contraseña debe tener al menos 6 caracteres.', 'error');
                return;
            }
            if (password !== confirmar) {
                KIMUKA.toast('Las contraseñas no coinciden.', 'error');
                return;
            }
            const correo = KIMUKA.val('correo').toLowerCase();
            if (usuarios().some(u => u.correo.toLowerCase() === correo)) {
                KIMUKA.toast('Ya existe un usuario con ese correo.', 'error');
                return;
            }

            const sNombre = KIMUKA.val('sNombre');
            const sApellido = KIMUKA.val('sApellido');
            const nombreCompleto = [pNombre, sNombre, pApellido, sApellido].filter(Boolean).join(' ');

            const nuevo = {
                idUsuario: nextId('usuarios', 'idUsuario', 'USR-'),
                nombre: nombreCompleto,
                pNombre, sNombre, pApellido, sApellido,
                correo, password,
                fechaNacimiento: KIMUKA.val('fechaNacimiento'),
                genero: KIMUKA.val('genero'),
                direccion: KIMUKA.val('direccion'),
                telefono: KIMUKA.val('telefono'),
                idRol: 'ROL-002', rol: 'Empleado',
                idEstado: 'EST-001', estado: 'ACTIVO'
            };

            const lista = usuarios();
            lista.push(nuevo);
            DB.set('usuarios', lista);
            KIMUKA.toast('Empleado registrado correctamente.', 'success');
            form.reset();
            setTimeout(() => { window.location.href = 'gestion-empleados.html'; }, 800);
        });
    };

    PAGES['gestion-empleados'] = function () {
        const tbody = document.getElementById('tabla-empleados');
        if (!tbody) return;

        function render() {
            const q = (KIMUKA.val('buscar-empleado') || '').toLowerCase();
            const lista = empleados().filter(u =>
                !q || u.nombre.toLowerCase().includes(q) || u.correo.toLowerCase().includes(q) ||
                String(u.telefono || '').includes(q)
            );
            setText('contador-empleados', `${lista.length} empleado(s)`);
            if (!lista.length) {
                tbody.innerHTML = `<tr><td colspan="6" class="no-results-row">No se encontraron empleados.</td></tr>`;
                return;
            }
            tbody.innerHTML = lista.map(u => `
                <tr>
                    <td><strong>${esc(u.nombre)}</strong><br><span class="font-size-sm text-muted">${esc(u.idUsuario)}</span></td>
                    <td>${esc(u.correo)}</td>
                    <td>${esc(u.telefono || '—')}</td>
                    <td>${esc(u.fechaNacimiento || '—')}</td>
                    <td><span class="status ${u.estado === 'ACTIVO' ? 'status-success' : 'status-fail'}">${esc(u.estado)}</span></td>
                    <td>
                        <div class="flex-row-gap-10">
                            <a class="btn-action" href="editar-empleado.html?id=${u.idUsuario}">Editar</a>
                            <button class="btn-action" data-toggle-id="${u.idUsuario}">${u.estado === 'ACTIVO' ? 'Desactivar' : 'Activar'}</button>
                        </div>
                    </td>
                </tr>`).join('');
        }

        tbody.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-toggle-id]');
            if (!btn) return;
            const id = btn.dataset.toggleId;
            const lista = usuarios();
            const user = lista.find(u => u.idUsuario === id);
            if (!user) return;
            const accion = user.estado === 'ACTIVO' ? 'desactivar' : 'activar';
            if (!confirm(`¿Deseas ${accion} a ${user.nombre}?`)) return;
            user.estado = user.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
            user.idEstado = user.estado === 'ACTIVO' ? 'EST-001' : 'EST-002';
            DB.set('usuarios', lista);
            KIMUKA.toast(`Empleado ${user.estado === 'ACTIVO' ? 'activado' : 'desactivado'}.`, 'success');
            render();
        });

        document.getElementById('buscar-empleado')?.addEventListener('input', render);
        KIMUKA.onHeaderAction(() => { window.location.href = 'registro-personal.html'; });
        render();
    };

    PAGES['editar-empleado'] = function () {
        const id = KIMUKA.getParam('id');
        const user = usuarios().find(u => u.idUsuario === id);
        if (!user) {
            KIMUKA.toast('Empleado no encontrado.', 'error');
            setTimeout(() => { window.location.href = 'gestion-empleados.html'; }, 800);
            return;
        }

        setText('nombre-empleado-edit', user.nombre);
        setText('inicial-empleado-edit', (user.pNombre || 'E').charAt(0).toUpperCase());
        document.getElementById('edit-pNombre').value = user.pNombre || '';
        document.getElementById('edit-sNombre').value = user.sNombre || '';
        document.getElementById('edit-pApellido').value = user.pApellido || '';
        document.getElementById('edit-sApellido').value = user.sApellido || '';
        document.getElementById('edit-correo').value = user.correo || '';
        document.getElementById('edit-telefono').value = user.telefono || '';
        document.getElementById('edit-direccion').value = user.direccion || '';
        document.getElementById('edit-fechaNacimiento').value = user.fechaNacimiento || '';
        document.getElementById('edit-genero').value = user.genero || 'Femenino';

        document.getElementById('form-editar-empleado')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const lista = usuarios();
            const actual = lista.find(u => u.idUsuario === id);
            if (!actual) return;

            actual.pNombre = KIMUKA.val('edit-pNombre');
            actual.sNombre = KIMUKA.val('edit-sNombre');
            actual.pApellido = KIMUKA.val('edit-pApellido');
            actual.sApellido = KIMUKA.val('edit-sApellido');
            actual.nombre = [actual.pNombre, actual.sNombre, actual.pApellido, actual.sApellido].filter(Boolean).join(' ');
            actual.correo = KIMUKA.val('edit-correo').toLowerCase();
            actual.telefono = KIMUKA.val('edit-telefono');
            actual.direccion = KIMUKA.val('edit-direccion');
            actual.fechaNacimiento = KIMUKA.val('edit-fechaNacimiento');
            actual.genero = KIMUKA.val('edit-genero');
            const nuevaPass = KIMUKA.val('edit-password');
            if (nuevaPass) actual.password = nuevaPass;

            DB.set('usuarios', lista);
            KIMUKA.toast('Datos actualizados correctamente.', 'success');
            setTimeout(() => { window.location.href = 'gestion-empleados.html'; }, 800);
        });
    };

    /* ============================== PEDIDOS ============================== */
    PAGES['gestion-pedidos'] = function () {
        const tbody = document.getElementById('tabla-pedidos');
        if (!tbody) return;
        const panel = document.getElementById('panel-form-pedido');
        const form = document.getElementById('form-pedido');
        const contenedorProductos = document.getElementById('pedido-productos');

        fillSelect('pedido-cliente', DB.get('clientes'), 'idCliente', 'nombre', 'Selecciona un cliente');

        function agregarFila(producto, cantidad) {
            const row = document.createElement('div');
            row.className = 'input-row producto-row';
            row.innerHTML = `
                <div class="input-cell"><input class="producto-nombre" placeholder="Nombre del producto" value="${esc(producto || '')}"></div>
                <div class="input-cell"><input class="producto-cantidad" type="number" min="1" placeholder="Cantidad" value="${cantidad || 1}"></div>
                <button type="button" class="btn-action btn-quitar-producto">×</button>`;
            contenedorProductos.appendChild(row);
        }

        function limpiarFormulario() {
            form.reset();
            document.getElementById('pedido-id').value = '';
            contenedorProductos.innerHTML = '';
            agregarFila('', 1);
            document.getElementById('pedido-cliente').value = '';
        }

        function abrirFormulario(editar) {
            panel.classList.remove('hidden');
            if (!editar) limpiarFormulario();
            panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        function render() {
            const q = (KIMUKA.val('buscar-pedido') || '').toLowerCase();
            const estado = KIMUKA.val('filtro-estado-pedido');
            const lista = DB.get('ordenes').filter(o => {
                const coincide = !q || o.idOrden.toLowerCase().includes(q) ||
                    o.nombreCliente.toLowerCase().includes(q) ||
                    o.detalles.some(d => d.nombreProducto.toLowerCase().includes(q));
                return coincide && (!estado || o.estadoProd === estado);
            });

            if (!lista.length) {
                tbody.innerHTML = `<tr><td colspan="7" class="no-results-row">No se encontraron pedidos.</td></tr>`;
                return;
            }

            tbody.innerHTML = lista.map(o => {
                const total = o.detalles.reduce((a, d) => a + Number(d.cantidadTotal || 0), 0);
                const detalle = o.detalles.map(d => `${d.nombreProducto} (${d.cantidadTotal})`).join(', ');
                return `<tr>
                    <td><strong>${esc(o.idOrden)}</strong></td>
                    <td>${esc(o.nombreCliente)}</td>
                    <td>${KIMUKA.fecha(o.fechaPedido)}</td>
                    <td>${KIMUKA.fecha(o.fechaEntrega)}</td>
                    <td>${esc(detalle)}<br><span class="font-size-sm text-muted">${total} unidades</span></td>
                    <td>${badge(o.estadoProd)}</td>
                    <td><button class="btn-action" data-edit-id="${o.idOrden}">Editar</button></td>
                </tr>`;
            }).join('');
        }

        KIMUKA.onHeaderAction(() => {
            limpiarFormulario();
            abrirFormulario(false);
        });

        document.getElementById('agregar-producto')?.addEventListener('click', () => agregarFila('', 1));
        contenedorProductos?.addEventListener('click', (e) => {
            if (e.target.closest('.btn-quitar-producto')) {
                if (contenedorProductos.children.length > 1) e.target.closest('.producto-row').remove();
                else KIMUKA.toast('Debe registrar al menos un producto.', 'warning');
            }
        });

        document.getElementById('cancelar-pedido')?.addEventListener('click', () => {
            panel.classList.add('hidden');
            limpiarFormulario();
        });

        form?.addEventListener('submit', (e) => {
            e.preventDefault();
            const clienteId = KIMUKA.val('pedido-cliente');
            const cliente = DB.get('clientes').find(c => c.idCliente === clienteId);
            if (!cliente) { KIMUKA.toast('Selecciona un cliente.', 'error'); return; }

            const detalles = [];
            contenedorProductos.querySelectorAll('.producto-row').forEach(row => {
                const nombre = row.querySelector('.producto-nombre').value.trim();
                const cantidad = Number(row.querySelector('.producto-cantidad').value);
                if (nombre && cantidad > 0) detalles.push({ nombreProducto: nombre, cantidadTotal: cantidad });
            });
            if (!detalles.length) { KIMUKA.toast('Agrega al menos un producto válido.', 'error'); return; }

            const fechaPedido = KIMUKA.val('pedido-fecha');
            const fechaEntrega = KIMUKA.val('pedido-entrega');
            if (!fechaPedido || !fechaEntrega) { KIMUKA.toast('Completa las fechas del pedido.', 'error'); return; }
            if (fechaEntrega < fechaPedido) { KIMUKA.toast('La fecha de entrega no puede ser anterior al pedido.', 'error'); return; }

            const id = document.getElementById('pedido-id').value;
            const ordenes = DB.get('ordenes');
            const estadoProd = KIMUKA.val('pedido-estado') || 'Pendiente';

            if (id) {
                const orden = ordenes.find(o => o.idOrden === id);
                Object.assign(orden, {
                    idCliente: cliente.idCliente, nombreCliente: cliente.nombre,
                    fechaPedido, fechaEntrega, estadoProd, detalles
                });
                KIMUKA.toast('Pedido actualizado correctamente.', 'success');
            } else {
                ordenes.push({
                    idOrden: nextId('ordenes', 'idOrden', 'ORD-'),
                    idCliente: cliente.idCliente, nombreCliente: cliente.nombre,
                    fechaPedido, fechaEntrega, estadoProd, detalles
                });
                KIMUKA.toast('Pedido registrado correctamente.', 'success');
            }

            DB.set('ordenes', ordenes);
            panel.classList.add('hidden');
            limpiarFormulario();
            render();
        });

        tbody.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-edit-id]');
            if (!btn) return;
            const orden = DB.get('ordenes').find(o => o.idOrden === btn.dataset.editId);
            if (!orden) return;
            document.getElementById('pedido-id').value = orden.idOrden;
            document.getElementById('pedido-cliente').value = orden.idCliente;
            document.getElementById('pedido-fecha').value = orden.fechaPedido;
            document.getElementById('pedido-entrega').value = orden.fechaEntrega;
            document.getElementById('pedido-estado').value = orden.estadoProd;
            contenedorProductos.innerHTML = '';
            orden.detalles.forEach(d => agregarFila(d.nombreProducto, d.cantidadTotal));
            abrirFormulario(true);
        });

        document.getElementById('buscar-pedido')?.addEventListener('input', render);
        document.getElementById('filtro-estado-pedido')?.addEventListener('change', render);

        render();
    };

    /* ============================== MATERIA PRIMA ============================== */
    function renderInsumos(contenedorId, editable) {
        const contenedor = document.getElementById(contenedorId);
        if (!contenedor) return;
        const cat = KIMUKA.val('filtro-categoria');
        const unid = KIMUKA.val('filtro-unidad');
        const q = (KIMUKA.val('buscar-insumo') || '').toLowerCase();
        const lista = DB.get('insumos').filter(i =>
            (!cat || i.idCategoria === cat) &&
            (!unid || i.idUnidad === unid) &&
            (!q || i.nombre.toLowerCase().includes(q))
        );

        if (!lista.length) {
            contenedor.innerHTML = `<p class="empty-state">No hay insumos que coincidan con los filtros.</p>`;
            return;
        }

        contenedor.innerHTML = lista.map(i => {
            const estado = i.cantidad === 0 ? 'Agotado' : i.cantidad <= i.stockMinimo ? 'Stock bajo' : 'Disponible';
            const clase = i.cantidad === 0 ? 'status-fail' : i.cantidad <= i.stockMinimo ? 'status-pending' : 'status-success';
            return `<div class="card-materia-prima">
                <h2>${esc(i.nombre)}</h2>
                <p class="text-secondary font-size-sm">${esc(i.categoria)} · ${esc(i.unidad)}</p>
                <p class="font-size-lg margin-t-10"><strong>${i.cantidad}</strong> ${esc(i.unidad.toLowerCase())}</p>
                <p><span class="status ${clase}">${estado}</span></p>
                ${editable ? `<button class="btn-action margin-t-10" data-stock-id="${i.idInsumo}">Añadir Stock</button>` : ''}
                <img src="${esc(i.imagen)}" alt="${esc(i.nombre)}" onerror="this.style.display='none'">
            </div>`;
        }).join('');
    }

    PAGES['materia-prima'] = function () {
        const panel = document.getElementById('panel-form-insumo');
        fillSelect('insumo-categoria', DB.get('categorias'), 'idCategoria', 'nombre', 'Selecciona categoría');
        fillSelect('insumo-unidad', DB.get('unidades'), 'idUnidad', 'nombre', 'Selecciona unidad');
        fillSelect('filtro-categoria', DB.get('categorias'), 'idCategoria', 'nombre', 'Todas las categorías');
        fillSelect('filtro-unidad', DB.get('unidades'), 'idUnidad', 'nombre', 'Todas las unidades');

        const refrescar = () => renderInsumos('lista-insumos', true);
        refrescar();

        KIMUKA.onHeaderAction(() => {
            panel.classList.toggle('hidden');
            if (!panel.classList.contains('hidden')) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        ['filtro-categoria', 'filtro-unidad', 'buscar-insumo'].forEach(id =>
            document.getElementById(id)?.addEventListener('input', refrescar));

        document.getElementById('lista-insumos')?.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-stock-id]');
            if (!btn) return;
            const insumo = DB.get('insumos').find(i => i.idInsumo === btn.dataset.stockId);
            if (!insumo) return;
            const entrada = prompt(`Cantidad a añadir para "${insumo.nombre}":`, '10');
            if (entrada === null) return;
            const cantidad = Number(entrada);
            if (!cantidad || cantidad <= 0) { KIMUKA.toast('Ingresa una cantidad válida.', 'error'); return; }
            const lista = DB.get('insumos');
            const item = lista.find(i => i.idInsumo === insumo.idInsumo);
            item.cantidad += cantidad;
            DB.set('insumos', lista);
            KIMUKA.toast(`Stock actualizado: +${cantidad} ${insumo.unidad.toLowerCase()}.`, 'success');
            refrescar();
        });

        document.getElementById('form-insumo')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = KIMUKA.val('insumo-nombre');
            const categoriaId = KIMUKA.val('insumo-categoria');
            const unidadId = KIMUKA.val('insumo-unidad');
            const cantidad = Number(KIMUKA.val('insumo-cantidad'));
            if (!nombre || !categoriaId || !unidadId || isNaN(cantidad) || cantidad < 0) {
                KIMUKA.toast('Completa todos los campos del insumo.', 'error');
                return;
            }
            const categoria = DB.get('categorias').find(c => c.idCategoria === categoriaId);
            const unidad = DB.get('unidades').find(u => u.idUnidad === unidadId);
            const lista = DB.get('insumos');
            lista.push({
                idInsumo: nextId('insumos', 'idInsumo', 'INS-'),
                nombre, idCategoria: categoriaId, categoria: categoria.nombre,
                idUnidad: unidadId, unidad: unidad.nombre,
                cantidad, stockMinimo: 10,
                descripcion: KIMUKA.val('insumo-descripcion'),
                imagen: '../img/inventarioDeMaterial kk .png'
            });
            DB.set('insumos', lista);
            KIMUKA.toast('Insumo añadido al inventario.', 'success');
            document.getElementById('form-insumo').reset();
            panel.classList.add('hidden');
            refrescar();
        });
    };

    PAGES['inventario-empleado'] = function () {
        fillSelect('filtro-categoria', DB.get('categorias'), 'idCategoria', 'nombre', 'Todas las categorías');
        fillSelect('filtro-unidad', DB.get('unidades'), 'idUnidad', 'nombre', 'Todas las unidades');
        const refrescar = () => renderInsumos('lista-inventario', false);
        refrescar();
        ['filtro-categoria', 'filtro-unidad', 'buscar-insumo'].forEach(id =>
            document.getElementById(id)?.addEventListener('input', refrescar));
    };

    /* ============================== HORAS ============================== */
    PAGES['registro-horas'] = function () {
        const user = KIMUKA.getUser();
        if (!user) return;
        setText('nombre-empleado', user.nombre);
        setText('fecha-actual', new Date().toLocaleDateString('es-CO', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }));
        setText('hora-actual', KIMUKA.horaActual());
        document.getElementById('jornada-fecha').value = KIMUKA.hoyISO();
        document.getElementById('jornada-hora').value = KIMUKA.horaActual();

        const activa = DB.get('jornadas').find(j => j.idUsuario_Empleado === user.idUsuario && !j.hFin);
        setText('estado-jornada', activa ? `Jornada activa iniciada a las ${activa.hInicio} del ${KIMUKA.fecha(activa.fecha)}` : 'No tienes una jornada activa.');

        document.getElementById('form-jornada')?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (activa) { KIMUKA.toast('Ya tienes una jornada activa.', 'warning'); return; }
            const fecha = KIMUKA.val('jornada-fecha');
            const hora = KIMUKA.val('jornada-hora');
            if (!fecha || !hora) { KIMUKA.toast('Completa la fecha y la hora de entrada.', 'error'); return; }
            const lista = DB.get('jornadas');
            lista.push({
                idJornada: nextId('jornadas', 'idJornada', 'JOR-'),
                idUsuario_Empleado: user.idUsuario,
                nombreEmpleado: user.nombre,
                fecha, hInicio: hora, hFin: ''
            });
            DB.set('jornadas', lista);
            KIMUKA.toast('Entrada registrada correctamente.', 'success');
            setTimeout(() => { window.location.href = 'dashboard-empleado.html'; }, 900);
        });
    };

    PAGES['mis-horas'] = function () {
        const user = KIMUKA.getUser();
        const tbody = document.getElementById('tabla-mis-horas');
        if (!user || !tbody) return;

        const jornadas = DB.get('jornadas').filter(j => j.idUsuario_Empleado === user.idUsuario)
            .sort((a, b) => (b.fecha + b.hInicio).localeCompare(a.fecha + a.hInicio));

        let totalHoras = 0;
        let totalPago = 0;

        tbody.innerHTML = jornadas.map(j => {
            const horas = calcularHoras(j.hInicio, j.hFin);
            totalHoras += horas;
            const pago = horas * tarifa();
            totalPago += pago;
            return `<tr>
                <td>${KIMUKA.fecha(j.fecha)}</td>
                <td>${esc(j.hInicio)}</td>
                <td>${j.hFin ? esc(j.hFin) : '<span class="status status-pending">En curso</span>'}</td>
                <td>${j.hFin ? horasTexto(horas) : '—'}</td>
                <td>${j.hFin ? KIMUKA.money(pago) : '—'}</td>
            </tr>`;
        }).join('') || `<tr><td colspan="5" class="no-results-row">Aún no tienes jornadas registradas.</td></tr>`;

        setText('horas-totales', horasTexto(totalHoras));
        setText('pago-total', KIMUKA.money(totalPago));
        setText('jornadas-count', `${jornadas.length}`);
    };

    PAGES['admin-horas'] = function () {
        fillSelect('empleado-horas', empleadosActivos(), 'idUsuario', 'nombre', 'Selecciona un empleado');
        const mesActual = String(new Date().getMonth() + 1).padStart(2, '0');
        document.getElementById('mes-horas').value = mesActual;

        function render() {
            const id = KIMUKA.val('empleado-horas');
            const mes = KIMUKA.val('mes-horas');
            const anio = KIMUKA.val('anio-horas');
            const tbody = document.getElementById('tabla-admin-horas');
            const lista = DB.get('jornadas').filter(j =>
                j.idUsuario_Empleado === id && (!mes || j.fecha.slice(5, 7) === mes) && (!anio || j.fecha.slice(0, 4) === anio)
            );

            let horas = 0;
            tbody.innerHTML = lista.map(j => {
                const h = calcularHoras(j.hInicio, j.hFin);
                horas += h;
                return `<tr>
                    <td>${KIMUKA.fecha(j.fecha)}</td>
                    <td>${esc(j.hInicio)}</td>
                    <td>${j.hFin ? esc(j.hFin) : '<span class="status status-pending">En curso</span>'}</td>
                    <td>${j.hFin ? horasTexto(h) : '—'}</td>
                    <td>${j.hFin ? KIMUKA.money(h * tarifa()) : '—'}</td>
                </tr>`;
            }).join('') || `<tr><td colspan="5" class="no-results-row">Sin jornadas para el filtro seleccionado.</td></tr>`;

            setText('horas-admin', horasTexto(horas));
            setText('pago-admin', KIMUKA.money(horas * tarifa()));
        }

        ['empleado-horas', 'mes-horas', 'anio-horas'].forEach(id =>
            document.getElementById(id)?.addEventListener('change', render));
        document.getElementById('empleado-horas').value = empleadosActivos()[0]?.idUsuario || '';
        render();
    };

    /* ============================== PAGOS ============================== */
    PAGES['admin-pagos'] = function () {
        fillSelect('pago-empleado', empleadosActivos(), 'idUsuario', 'nombre', 'Selecciona un empleado');
        fillSelect('pago-metodo', DB.get('metodosPago'), 'idMetodoPago', 'nombre', 'Selecciona un método');
        const select = document.getElementById('pago-empleado');
        const tbodyJornadas = document.getElementById('tabla-jornadas-pago');
        const tbodyHistorial = document.getElementById('tabla-historial-pagos');

        function calcular() {
            const id = select.value;
            const jornadas = DB.get('jornadas').filter(j => j.idUsuario_Empleado === id && j.hFin);
            let horas = 0;
            tbodyJornadas.innerHTML = jornadas.map(j => {
                const h = calcularHoras(j.hInicio, j.hFin);
                horas += h;
                return `<tr><td>${KIMUKA.fecha(j.fecha)}</td><td>${esc(j.hInicio)}</td><td>${esc(j.hFin)}</td><td>${horasTexto(h)}</td></tr>`;
            }).join('') || `<tr><td colspan="4" class="no-results-row">Sin jornadas completadas.</td></tr>`;
            setText('pago-horas', horasTexto(horas));
            setText('pago-monto', KIMUKA.money(horas * tarifa()));
            return horas * tarifa();
        }

        function renderHistorial() {
            const pagos = DB.get('pagos').slice().reverse();
            tbodyHistorial.innerHTML = pagos.map(p => `
                <tr>
                    <td>${esc(p.nombreEmpleado)}</td>
                    <td>${KIMUKA.fecha(p.fechaPago)}</td>
                    <td>${esc(p.metodoPago)}</td>
                    <td>${KIMUKA.money(p.monto)}</td>
                    <td>${badge(p.estado)}</td>
                </tr>`).join('') || `<tr><td colspan="5" class="no-results-row">Sin pagos registrados.</td></tr>`;
        }

        select.addEventListener('change', calcular);
        select.value = empleadosActivos()[0]?.idUsuario || '';
        calcular();
        renderHistorial();

        document.getElementById('form-pago')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = select.value;
            const empleado = empleados().find(u => u.idUsuario === id);
            const metodoId = KIMUKA.val('pago-metodo');
            if (!empleado) { KIMUKA.toast('Selecciona un empleado.', 'error'); return; }
            if (!metodoId) { KIMUKA.toast('Selecciona un método de pago.', 'error'); return; }
            const monto = calcular();
            if (monto <= 0) { KIMUKA.toast('El empleado no tiene jornadas completadas para pagar.', 'error'); return; }

            const metodo = DB.get('metodosPago').find(m => m.idMetodoPago === metodoId);
            const lista = DB.get('pagos');
            lista.push({
                idPago: nextId('pagos', 'idPago', 'PAG-'),
                idUsuario_Empleado: empleado.idUsuario,
                nombreEmpleado: empleado.nombre,
                monto, fechaPago: KIMUKA.hoyISO(),
                metodoPago: metodo.nombre, estado: 'Completado'
            });
            DB.set('pagos', lista);
            KIMUKA.toast(`Pago registrado por ${KIMUKA.money(monto)}.`, 'success');
            document.getElementById('form-pago').reset();
            select.value = id;
            calcular();
            renderHistorial();
        });
    };

    PAGES['aprobar-pago'] = function () {
        fillSelect('aprobar-empleado', empleadosActivos(), 'idUsuario', 'nombre', 'Selecciona un empleado');
        fillSelect('aprobar-metodo', DB.get('metodosPago'), 'idMetodoPago', 'nombre', 'Selecciona un método');
        const select = document.getElementById('aprobar-empleado');
        const jornadaSelect = document.getElementById('aprobar-jornada');

        function actualizar() {
            const id = select.value;
            const jornadas = DB.get('jornadas').filter(j => j.idUsuario_Empleado === id);
            jornadaSelect.innerHTML = '<option value="">Selecciona una jornada</option>' +
                jornadas.map(j => `<option value="${j.idJornada}">${KIMUKA.fecha(j.fecha)} · ${j.hInicio} - ${j.hFin || 'en curso'}</option>`).join('');
            const completas = jornadas.filter(j => j.hFin);
            const horas = completas.reduce((a, j) => a + calcularHoras(j.hInicio, j.hFin), 0);
            setText('resumen-empleado', empleados().find(u => u.idUsuario === id)?.nombre || '—');
            setText('resumen-horas', horasTexto(horas));
            setText('resumen-monto', KIMUKA.money(horas * tarifa()));
            document.getElementById('aprobar-monto').value = horas * tarifa();
        }

        select.addEventListener('change', actualizar);
        select.value = empleadosActivos()[0]?.idUsuario || '';
        actualizar();

        document.getElementById('form-aprobar')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const empleado = empleados().find(u => u.idUsuario === select.value);
            const metodoId = KIMUKA.val('aprobar-metodo');
            const monto = Number(KIMUKA.val('aprobar-monto'));
            if (!empleado) { KIMUKA.toast('Selecciona un empleado.', 'error'); return; }
            if (!metodoId) { KIMUKA.toast('Selecciona un método de pago.', 'error'); return; }
            if (!monto || monto <= 0) { KIMUKA.toast('Ingresa un monto válido.', 'error'); return; }

            const metodo = DB.get('metodosPago').find(m => m.idMetodoPago === metodoId);
            const lista = DB.get('pagos');
            lista.push({
                idPago: nextId('pagos', 'idPago', 'PAG-'),
                idUsuario_Empleado: empleado.idUsuario,
                nombreEmpleado: empleado.nombre,
                monto, fechaPago: KIMUKA.hoyISO(),
                metodoPago: metodo.nombre, estado: 'Completado'
            });
            DB.set('pagos', lista);
            KIMUKA.toast(`Pago aprobado por ${KIMUKA.money(monto)}.`, 'success');
            document.getElementById('form-aprobar').reset();
            select.value = empleado.idUsuario;
            actualizar();
        });
    };

    /* ============================== ASIGNACIÓN DE INSUMOS ============================== */
    PAGES['admin-asignar-insumos'] = function () {
        fillSelect('asignar-empleado', empleadosActivos(), 'idUsuario', 'nombre', 'Selecciona un empleado');
        fillSelect('asignar-insumo', DB.get('insumos').filter(i => i.cantidad > 0), 'idInsumo', 'nombre', 'Selecciona un insumo');
        document.getElementById('asignar-fecha').value = KIMUKA.hoyISO();
        const insumoSelect = document.getElementById('asignar-insumo');
        const tbody = document.getElementById('tabla-asignaciones');

        function actualizarStock() {
            const insumo = DB.get('insumos').find(i => i.idInsumo === insumoSelect.value);
            setText('stock-insumo', insumo ? `${insumo.cantidad} ${insumo.unidad.toLowerCase()} disponibles` : 'Selecciona un insumo');
        }

        function render() {
            const lista = DB.get('asignaciones').slice().reverse();
            tbody.innerHTML = lista.map(a => `
                <tr>
                    <td>${esc(a.nombreEmpleado)}</td>
                    <td>${esc(a.nombreInsumo)}</td>
                    <td>${a.cantidad}</td>
                    <td>${KIMUKA.fecha(a.fechaAsignacion)}</td>
                    <td>${badge(a.estado)}</td>
                </tr>`).join('') || `<tr><td colspan="5" class="no-results-row">Sin asignaciones registradas.</td></tr>`;
        }

        insumoSelect.addEventListener('change', actualizarStock);
        actualizarStock();
        render();

        document.getElementById('form-asignacion')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const empleado = empleados().find(u => u.idUsuario === KIMUKA.val('asignar-empleado'));
            const insumoId = KIMUKA.val('asignar-insumo');
            const cantidad = Number(KIMUKA.val('asignar-cantidad'));
            const fecha = KIMUKA.val('asignar-fecha');
            if (!empleado) { KIMUKA.toast('Selecciona un empleado.', 'error'); return; }
            if (!insumoId) { KIMUKA.toast('Selecciona un insumo.', 'error'); return; }
            if (!cantidad || cantidad <= 0) { KIMUKA.toast('Ingresa una cantidad válida.', 'error'); return; }

            const insumosLista = DB.get('insumos');
            const insumo = insumosLista.find(i => i.idInsumo === insumoId);
            if (!insumo) return;
            if (cantidad > insumo.cantidad) {
                KIMUKA.toast(`Stock insuficiente. Solo hay ${insumo.cantidad} ${insumo.unidad.toLowerCase()}.`, 'error');
                return;
            }

            insumo.cantidad -= cantidad;
            DB.set('insumos', insumosLista);

            const asignaciones = DB.get('asignaciones');
            asignaciones.push({
                idAsignacion: nextId('asignaciones', 'idAsignacion', 'ASI-'),
                idUsuario_Empleado: empleado.idUsuario,
                nombreEmpleado: empleado.nombre,
                idInsumo: insumo.idInsumo, nombreInsumo: insumo.nombre,
                cantidad, fechaAsignacion: fecha, estado: 'Pendiente'
            });
            DB.set('asignaciones', asignaciones);

            KIMUKA.toast('Insumo asignado correctamente.', 'success');
            document.getElementById('form-asignacion').reset();
            document.getElementById('asignar-fecha').value = KIMUKA.hoyISO();
            fillSelect('asignar-insumo', DB.get('insumos').filter(i => i.cantidad > 0), 'idInsumo', 'nombre', 'Selecciona un insumo');
            actualizarStock();
            render();
        });
    };

    /* ============================== TAREAS ============================== */
    PAGES['admin-tareas-empleados'] = function () {
        fillSelect('filtro-empleado-tareas', empleados(), 'idUsuario', 'nombre', 'Todos los empleados');
        const tbody = document.getElementById('tabla-tareas-admin');

        function render() {
            const filtro = KIMUKA.val('filtro-empleado-tareas');
            const lista = DB.get('asignaciones').filter(a => !filtro || a.idUsuario_Empleado === filtro).slice().reverse();
            tbody.innerHTML = lista.map(a => `
                <tr>
                    <td>${esc(a.nombreEmpleado)}</td>
                    <td>${esc(a.nombreInsumo)}</td>
                    <td>${a.cantidad}</td>
                    <td>${KIMUKA.fecha(a.fechaAsignacion)}</td>
                    <td>${badge(a.estado)}</td>
                    <td>${a.estado !== 'Completado'
                        ? `<button class="btn-action" data-completar="${a.idAsignacion}">Marcar completado</button>`
                        : '<span class="text-muted font-size-sm">Finalizada</span>'}</td>
                </tr>`).join('') || `<tr><td colspan="6" class="no-results-row">Sin tareas asignadas.</td></tr>`;
        }

        tbody.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-completar]');
            if (!btn) return;
            const lista = DB.get('asignaciones');
            const tarea = lista.find(a => a.idAsignacion === btn.dataset.completar);
            if (!tarea) return;
            tarea.estado = 'Completado';
            DB.set('asignaciones', lista);
            KIMUKA.toast('Tarea marcada como completada.', 'success');
            render();
        });

        document.getElementById('filtro-empleado-tareas')?.addEventListener('change', render);
        render();
    };

    PAGES['empleado-tareas'] = function () {
        const user = KIMUKA.getUser();
        const tbody = document.getElementById('tabla-tareas-empleado');
        if (!user || !tbody) return;

        function render() {
            const lista = DB.get('asignaciones').filter(a => a.idUsuario_Empleado === user.idUsuario).slice().reverse();
            const pendientes = lista.filter(a => a.estado !== 'Completado').length;
            setText('tareas-pendientes', `${pendientes}`);
            setText('tareas-total', `${lista.length}`);
            tbody.innerHTML = lista.map(a => `
                <tr>
                    <td>${esc(a.idAsignacion)}</td>
                    <td>${esc(a.nombreInsumo)}</td>
                    <td>${a.cantidad}</td>
                    <td>${KIMUKA.fecha(a.fechaAsignacion)}</td>
                    <td>${badge(a.estado)}</td>
                    <td>
                        ${a.estado === 'Pendiente' ? `<button class="btn-action" data-iniciar="${a.idAsignacion}">Iniciar</button>` : ''}
                        ${a.estado === 'En proceso' ? `<button class="btn-action" data-finalizar="${a.idAsignacion}">Finalizar</button>` : ''}
                        ${a.estado === 'Completado' ? '<span class="text-muted font-size-sm">Completada</span>' : ''}
                    </td>
                </tr>`).join('') || `<tr><td colspan="6" class="no-results-row">No tienes tareas asignadas.</td></tr>`;
        }

        tbody.addEventListener('click', (e) => {
            const iniciar = e.target.closest('[data-iniciar]');
            const finalizar = e.target.closest('[data-finalizar]');
            const boton = iniciar || finalizar;
            if (!boton) return;
            const lista = DB.get('asignaciones');
            const tarea = lista.find(a => a.idAsignacion === (iniciar ? iniciar.dataset.iniciar : finalizar.dataset.finalizar));
            if (!tarea) return;
            tarea.estado = iniciar ? 'En proceso' : 'Completado';
            DB.set('asignaciones', lista);
            KIMUKA.toast(iniciar ? 'Tarea iniciada.' : 'Tarea finalizada.', 'success');
            render();
        });

        render();
    };

    /* ============================== PANEL DE REPORTES ============================== */
    PAGES['panel-reportes'] = function () { /* contenido estático */ };

    /* ============================== CIERRE DE SESIÓN ============================== */
    PAGES['cierre-admin'] = function () {
        setText('nombre-cierre', KIMUKA.getName());
        document.getElementById('confirmar-cierre')?.addEventListener('click', () => {
            KIMUKA.logout();
            window.location.href = 'inicio-sesion.html';
        });
    };

    PAGES['cierre-empleado'] = function () {
        const user = KIMUKA.getUser();
        if (!user) return;
        setText('nombre-cierre', user.nombre);
        setText('hora-cierre', KIMUKA.horaActual());
        const activa = DB.get('jornadas').find(j => j.idUsuario_Empleado === user.idUsuario && !j.hFin);
        setText('jornada-cierre', activa ? `Entrada registrada a las ${activa.hInicio} del ${KIMUKA.fecha(activa.fecha)}` : 'No hay jornada activa.');

        document.getElementById('form-cierre')?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (activa) {
                const lista = DB.get('jornadas');
                const jornada = lista.find(j => j.idJornada === activa.idJornada);
                jornada.hFin = KIMUKA.horaActual();
                DB.set('jornadas', lista);
                KIMUKA.toast('Jornada finalizada correctamente.', 'success');
            }
            setTimeout(() => {
                KIMUKA.logout();
                window.location.href = 'inicio-sesion.html';
            }, 700);
        });
    };

    window.KIMUKA_PAGES = Object.assign(window.KIMUKA_PAGES || {}, PAGES);
})();

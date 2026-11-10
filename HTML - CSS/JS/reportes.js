/* ==========================================================================
   KIMUKA ERP - LÓGICA DE REPORTES Y MOLDES
   ========================================================================== */

(function () {
    const PAGES = {};
    const esc = KIMUKA.esc;

    const db = () => DB.all();
    const empleados = () => DB.get('usuarios').filter(u => u.idRol === 'ROL-002');
    const activos = () => empleados().filter(u => u.estado === 'ACTIVO');
    const tarifa = () => (DB.get('configuracion').tarifaHora || 12000);

    function fillSelect(sel, items, valueKey, textKey, placeholder) {
        const el = typeof sel === 'string' ? document.getElementById(sel) : sel;
        if (!el) return;
        el.innerHTML = (placeholder ? `<option value="">${placeholder}</option>` : '') +
            items.map(i => `<option value="${esc(i[valueKey])}">${esc(i[textKey])}</option>`).join('');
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

    function pseudo(seed) {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    }

    function llenarMeses(id, seleccion) {
        const el = document.getElementById(id);
        if (!el) return;
        const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        el.innerHTML = meses.map((m, i) =>
            `<option value="${String(i + 1).padStart(2, '0')}">${m}</option>`).join('');
        if (seleccion) el.value = seleccion;
    }

    /* ============================== REPORTE DE PEDIDOS ============================== */
    PAGES['reporte-pedidos'] = function () {
        const canvas = document.getElementById('chart-reporte-pedidos');
        if (!canvas) return;

        const anio = document.getElementById('reporte-anio');
        if (anio) anio.innerHTML = ['2025', '2026', '2027'].map(a => `<option value="${a}">${a}</option>`).join('');
        if (anio) anio.value = '2026';
        llenarMeses('reporte-mes', String(new Date().getMonth() + 1).padStart(2, '0'));
        fillSelect('reporte-insumo', DB.get('insumos'), 'idInsumo', 'nombre', 'Todos los insumos');

        function generar() {
            const mes = KIMUKA.val('reporte-mes') || '11';
            const anioVal = KIMUKA.val('reporte-anio') || '2026';
            const insumoId = KIMUKA.val('reporte-insumo');
            const insumos = DB.get('insumos').filter(i => !insumoId || i.idInsumo === insumoId);

            const labels = insumos.map(i => i.nombre);
            const values = insumos.map((i, idx) =>
                Math.round(5 + pseudo(Number(anioVal) + Number(mes) * 7 + idx * 13) * 45));

            KIMUKA.drawBarChart(canvas, labels, values, '#f39c12');

            const total = values.reduce((a, b) => a + b, 0);
            document.getElementById('consumo-total').textContent = `${total} und.`;
            let top = '—';
            if (values.length) {
                const maxIdx = values.indexOf(Math.max(...values));
                top = `${labels[maxIdx]} (${values[maxIdx]})`;
            }
            document.getElementById('insumo-top').textContent = top;
            document.getElementById('periodo-reporte').textContent =
                `${mes}/${anioVal} · ${insumos.length} insumo(s) analizado(s)`;
        }

        document.getElementById('generar-reporte')?.addEventListener('click', generar);
        ['reporte-mes', 'reporte-anio', 'reporte-insumo'].forEach(id =>
            document.getElementById(id)?.addEventListener('change', generar));
        generar();
    };

    /* ============================== REPORTE MATERIAS PRIMAS ============================== */
    PAGES['reporte-materias-primas'] = function () {
        const canvas = document.getElementById('chart-mp');
        if (!canvas) return;
        fillSelect('reporte-categoria-mp', DB.get('categorias'), 'idCategoria', 'nombre', 'Todas las categorías');

        function generar() {
            const cat = KIMUKA.val('reporte-categoria-mp');
            const lista = DB.get('insumos').filter(i => !cat || i.idCategoria === cat);
            const labels = lista.map(i => i.nombre);
            const values = lista.map(i => Number(i.cantidad));

            KIMUKA.drawBarChart(canvas, labels, values, '#2ecc71');

            setText('mp-total-insumos', `${lista.length}`);
            setText('mp-stock-bajo', `${lista.filter(i => i.cantidad <= i.stockMinimo).length}`);
            setText('mp-unidades', `${values.reduce((a, b) => a + b, 0)}`);

            const tbody = document.getElementById('tabla-reporte-mp');
            tbody.innerHTML = lista.map(i => {
                const estado = i.cantidad === 0 ? 'Agotado' : i.cantidad <= i.stockMinimo ? 'Stock bajo' : 'Disponible';
                return `<tr>
                    <td>${esc(i.nombre)}</td>
                    <td>${esc(i.categoria)}</td>
                    <td>${esc(i.unidad)}</td>
                    <td>${i.cantidad}</td>
                    <td>${i.stockMinimo}</td>
                    <td>${badge(estado)}</td>
                </tr>`;
            }).join('') || `<tr><td colspan="6" class="no-results-row">Sin datos para el filtro seleccionado.</td></tr>`;

            window.__reporteMP = [
                ['Insumo', 'Categoría', 'Unidad', 'Cantidad', 'Stock mínimo', 'Estado'],
                ...lista.map(i => [i.nombre, i.categoria, i.unidad, i.cantidad, i.stockMinimo,
                    i.cantidad === 0 ? 'Agotado' : i.cantidad <= i.stockMinimo ? 'Stock bajo' : 'Disponible'])
            ];
        }

        function setText(id, txt) {
            const el = document.getElementById(id);
            if (el) el.textContent = txt;
        }

        document.getElementById('generar-mp')?.addEventListener('click', generar);
        document.getElementById('reporte-categoria-mp')?.addEventListener('change', generar);
        document.getElementById('exportar-mp')?.addEventListener('click', () => {
            if (!window.__reporteMP) return;
            KIMUKA.descargarCSV('reporte-materias-primas.csv', window.__reporteMP);
            KIMUKA.toast('Reporte exportado a Excel.', 'success');
        });
        generar();
    };

    /* ============================== REPORTE DE HORAS ============================== */
    PAGES['reporte-horas'] = function () {
        const canvas = document.getElementById('chart-horas');
        if (!canvas) return;
        fillSelect('reporte-empleado-horas', empleados(), 'idUsuario', 'nombre', 'Todos los empleados');
        llenarMeses('reporte-mes-horas', String(new Date().getMonth() + 1).padStart(2, '0'));
        document.getElementById('reporte-anio-horas').value = '2026';

        function generar() {
            const empId = KIMUKA.val('reporte-empleado-horas');
            const mes = KIMUKA.val('reporte-mes-horas');
            const anioVal = KIMUKA.val('reporte-anio-horas');

            const jornadas = DB.get('jornadas').filter(j =>
                j.hFin && (!empId || j.idUsuario_Empleado === empId) &&
                (!mes || j.fecha.slice(5, 7) === mes) && (!anioVal || j.fecha.slice(0, 4) === anioVal)
            );

            const mapa = {};
            jornadas.forEach(j => {
                if (!mapa[j.idUsuario_Empleado]) {
                    mapa[j.idUsuario_Empleado] = { nombre: j.nombreEmpleado, horas: 0, jornadas: 0 };
                }
                mapa[j.idUsuario_Empleado].horas += calcularHoras(j.hInicio, j.hFin);
                mapa[j.idUsuario_Empleado].jornadas += 1;
            });

            const filas = Object.values(mapa).sort((a, b) => b.horas - a.horas);
            KIMUKA.drawBarChart(canvas, filas.map(f => f.nombre.split(' ')[0]),
                filas.map(f => Math.round(f.horas)), '#3498db');

            const totalHoras = filas.reduce((a, f) => a + f.horas, 0);
            const totalPago = totalHoras * tarifa();
            document.getElementById('rh-total-horas').textContent = horasTexto(totalHoras);
            document.getElementById('rh-total-pago').textContent = KIMUKA.money(totalPago);
            document.getElementById('rh-empleados').textContent = `${filas.length}`;

            const tbody = document.getElementById('tabla-reporte-horas');
            tbody.innerHTML = filas.map(f => `<tr>
                <td>${esc(f.nombre)}</td>
                <td>${f.jornadas}</td>
                <td>${horasTexto(f.horas)}</td>
                <td>${KIMUKA.money(f.horas * tarifa())}</td>
            </tr>`).join('') || `<tr><td colspan="4" class="no-results-row">Sin datos para el periodo seleccionado.</td></tr>`;

            window.__reporteHoras = [
                ['Empleado', 'Jornadas', 'Horas', 'Pago estimado'],
                ...filas.map(f => [f.nombre, f.jornadas, horasTexto(f.horas), f.horas * tarifa()])
            ];
        }

        document.getElementById('generar-horas')?.addEventListener('click', generar);
        ['reporte-empleado-horas', 'reporte-mes-horas', 'reporte-anio-horas'].forEach(id =>
            document.getElementById(id)?.addEventListener('change', generar));
        document.getElementById('exportar-horas')?.addEventListener('click', () => {
            if (!window.__reporteHoras) return;
            KIMUKA.descargarCSV('reporte-horas.csv', window.__reporteHoras);
            KIMUKA.toast('Reporte exportado a Excel.', 'success');
        });
        generar();
    };

    /* ============================== REPORTE DE TRABAJOS ============================== */
    PAGES['reporte-trabajos'] = function () {
        const canvasEstado = document.getElementById('chart-trabajos-estado');
        const canvasEmpleado = document.getElementById('chart-trabajos-empleado');
        if (!canvasEstado) return;
        fillSelect('reporte-empleado-trabajos', empleados(), 'idUsuario', 'nombre', 'Todos los empleados');

        function generar() {
            const empId = KIMUKA.val('reporte-empleado-trabajos');
            const estado = KIMUKA.val('reporte-estado-trabajos');
            const lista = DB.get('asignaciones').filter(a =>
                (!empId || a.idUsuario_Empleado === empId) && (!estado || a.estado === estado));

            const estados = ['Pendiente', 'En proceso', 'Completado'];
            const porEstado = estados.map(e => lista.filter(a => a.estado === e).length);
            KIMUKA.drawBarChart(canvasEstado, estados, porEstado, '#e67e22');

            const mapa = {};
            lista.forEach(a => { mapa[a.nombreEmpleado] = (mapa[a.nombreEmpleado] || 0) + 1; });
            const nombres = Object.keys(mapa);
            KIMUKA.drawBarChart(canvasEmpleado, nombres.map(n => n.split(' ')[0]),
                Object.values(mapa), '#9b59b6');

            document.getElementById('rt-total').textContent = `${lista.length}`;
            document.getElementById('rt-completadas').textContent = `${lista.filter(a => a.estado === 'Completado').length}`;
            document.getElementById('rt-pendientes').textContent = `${lista.filter(a => a.estado !== 'Completado').length}`;

            const tbody = document.getElementById('tabla-reporte-trabajos');
            tbody.innerHTML = lista.map(a => `<tr>
                <td>${esc(a.idAsignacion)}</td>
                <td>${esc(a.nombreEmpleado)}</td>
                <td>${esc(a.nombreInsumo)}</td>
                <td>${a.cantidad}</td>
                <td>${KIMUKA.fecha(a.fechaAsignacion)}</td>
                <td>${badge(a.estado)}</td>
            </tr>`).join('') || `<tr><td colspan="6" class="no-results-row">Sin trabajos para el filtro seleccionado.</td></tr>`;

            window.__reporteTrabajos = [
                ['ID', 'Empleado', 'Insumo', 'Cantidad', 'Fecha', 'Estado'],
                ...lista.map(a => [a.idAsignacion, a.nombreEmpleado, a.nombreInsumo, a.cantidad, a.fechaAsignacion, a.estado])
            ];
        }

        document.getElementById('generar-trabajos')?.addEventListener('click', generar);
        ['reporte-empleado-trabajos', 'reporte-estado-trabajos'].forEach(id =>
            document.getElementById(id)?.addEventListener('change', generar));
        document.getElementById('exportar-trabajos')?.addEventListener('click', () => {
            if (!window.__reporteTrabajos) return;
            KIMUKA.descargarCSV('reporte-trabajos.csv', window.__reporteTrabajos);
            KIMUKA.toast('Reporte exportado a Excel.', 'success');
        });
        generar();
    };

    /* ============================== REPORTE DE PRODUCCIÓN ============================== */
    PAGES['reporte-produccion'] = function () {
        const canvasEstado = document.getElementById('chart-produccion-estado');
        const canvasProducto = document.getElementById('chart-produccion-producto');
        if (!canvasEstado) return;
        llenarMeses('reporte-mes-produccion', String(new Date().getMonth() + 1).padStart(2, '0'));
        document.getElementById('reporte-anio-produccion').value = '2026';

        function generar() {
            const mes = KIMUKA.val('reporte-mes-produccion');
            const anioVal = KIMUKA.val('reporte-anio-produccion');
            const ordenes = DB.get('ordenes').filter(o =>
                (!mes || o.fechaPedido.slice(5, 7) === mes) && (!anioVal || o.fechaPedido.slice(0, 4) === anioVal));

            const estados = ['Pendiente', 'En proceso', 'Completado'];
            KIMUKA.drawBarChart(canvasEstado, estados,
                estados.map(e => ordenes.filter(o => o.estadoProd === e).length), '#f1c40f');

            const productos = {};
            ordenes.forEach(o => o.detalles.forEach(d => {
                productos[d.nombreProducto] = (productos[d.nombreProducto] || 0) + Number(d.cantidadTotal || 0);
            }));
            const nombresP = Object.keys(productos);
            KIMUKA.drawBarChart(canvasProducto, nombresP, Object.values(productos), '#1abc9c');

            const unidades = Object.values(productos).reduce((a, b) => a + b, 0);
            document.getElementById('rp-pedidos').textContent = `${ordenes.length}`;
            document.getElementById('rp-unidades').textContent = `${unidades}`;
            document.getElementById('rp-completados').textContent = `${ordenes.filter(o => o.estadoProd === 'Completado').length}`;
            document.getElementById('rp-proceso').textContent = `${ordenes.filter(o => o.estadoProd !== 'Completado').length}`;

            const tbody = document.getElementById('tabla-reporte-produccion');
            tbody.innerHTML = ordenes.map(o => {
                const total = o.detalles.reduce((a, d) => a + Number(d.cantidadTotal), 0);
                return `<tr>
                    <td>${esc(o.idOrden)}</td>
                    <td>${esc(o.nombreCliente)}</td>
                    <td>${KIMUKA.fecha(o.fechaPedido)}</td>
                    <td>${o.detalles.map(d => `${d.nombreProducto} (${d.cantidadTotal})`).join(', ')}</td>
                    <td>${total}</td>
                    <td>${badge(o.estadoProd)}</td>
                </tr>`;
            }).join('') || `<tr><td colspan="6" class="no-results-row">Sin órdenes para el periodo seleccionado.</td></tr>`;

            window.__reporteProduccion = [
                ['Orden', 'Cliente', 'Fecha', 'Productos', 'Unidades', 'Estado'],
                ...ordenes.map(o => [o.idOrden, o.nombreCliente, o.fechaPedido,
                    o.detalles.map(d => `${d.nombreProducto} (${d.cantidadTotal})`).join(' | '),
                    o.detalles.reduce((a, d) => a + Number(d.cantidadTotal), 0), o.estadoProd])
            ];
        }

        document.getElementById('generar-produccion')?.addEventListener('click', generar);
        ['reporte-mes-produccion', 'reporte-anio-produccion'].forEach(id =>
            document.getElementById(id)?.addEventListener('change', generar));
        document.getElementById('exportar-produccion')?.addEventListener('click', () => {
            if (!window.__reporteProduccion) return;
            KIMUKA.descargarCSV('reporte-produccion.csv', window.__reporteProduccion);
            KIMUKA.toast('Reporte exportado a Excel.', 'success');
        });
        generar();
    };

    /* ============================== MOLDES ============================== */
    PAGES.moldes = function () {
        const galeria = document.getElementById('lista-moldes');
        if (!galeria) return;
        const panel = document.getElementById('panel-form-molde');
        const form = document.getElementById('form-molde');
        const categoriasForm = document.getElementById('molde-categoria');
        const filtroCategoria = document.getElementById('filtro-categoria-molde');
        const preview = document.getElementById('molde-preview-img');
        let imagenActual = '';

        function refrescarCategorias() {
            const categorias = DB.get('categoriasMoldes');
            fillSelect(categoriasForm, categorias, 'idCategoriaMolde', 'nombre', 'Selecciona categoría');
            const valorFiltro = filtroCategoria.value;
            fillSelect(filtroCategoria, categorias, 'idCategoriaMolde', 'nombre', 'Todas las categorías');
            if (valorFiltro) filtroCategoria.value = valorFiltro;
            renderCategoriasAdmin();
        }

        function renderCategoriasAdmin() {
            const contenedor = document.getElementById('lista-categorias-molde');
            contenedor.innerHTML = DB.get('categoriasMoldes').map(c => `
                <div class="flex-row-gap-10 margin-b-10" style="justify-content:space-between;">
                    <span>${esc(c.nombre)}</span>
                    <button type="button" class="btn-action btn-alert-color" data-del-categoria="${c.idCategoriaMolde}">Eliminar</button>
                </div>`).join('') || `<p class="text-muted font-size-sm">Sin categorías.</p>`;
        }

        function render() {
            const cat = KIMUKA.val('filtro-categoria-molde');
            const q = (KIMUKA.val('buscar-molde') || '').toLowerCase();
            const lista = DB.get('moldes').filter(m =>
                (!cat || m.idCategoriaMolde === cat) && (!q || m.nombre.toLowerCase().includes(q)));

            galeria.innerHTML = lista.map(m => `
                <div class="card-materia-prima">
                    <h2>${esc(m.nombre)}</h2>
                    <p class="text-secondary font-size-sm">${esc(m.categoria)} · ${esc(m.genero)}</p>
                    <p class="font-size-sm margin-t-10">${esc(m.descripcion || '')}</p>
                    <div class="flex-center margin-t-10" style="gap:6px;flex-wrap:wrap;">
                        ${m.tallas.map(t => `<button type="button" class="btn-action" data-talla="${esc(t)}" data-molde="${m.idMolde}">${esc(t)}</button>`).join('')}
                    </div>
                    ${m.imagen ? `<img src="${esc(m.imagen)}" alt="${esc(m.nombre)}" onerror="this.style.display='none'">` : ''}
                    <div class="flex-row-gap-10 margin-t-10">
                        <button type="button" class="btn-action" data-edit-molde="${m.idMolde}">Editar</button>
                        <button type="button" class="btn-action btn-alert-color" data-del-molde="${m.idMolde}">Eliminar</button>
                    </div>
                </div>`).join('') || `<p class="empty-state">No hay moldes que coincidan con la búsqueda.</p>`;
        }

        function limpiarFormulario() {
            form.reset();
            document.getElementById('molde-id').value = '';
            document.querySelectorAll('.molde-talla').forEach(c => { c.checked = false; });
            imagenActual = '';
            preview.src = '';
            preview.style.display = 'none';
        }

        function abrirFormulario() {
            panel.classList.remove('hidden');
            panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        function abrirModal(molde, talla) {
            const overlay = document.createElement('div');
            overlay.className = 'modal-overlay';
            overlay.innerHTML = `<div class="modal-content">
                <button type="button" class="modal-close">×</button>
                <h3 class="margin-b-15">${esc(molde.nombre)} · Talla ${esc(talla)}</h3>
                ${molde.imagen ? `<img src="${esc(molde.imagen)}" alt="Molde ${esc(molde.nombre)}">` : '<p class="text-secondary">Este molde no tiene imagen cargada.</p>'}
                <p class="font-size-sm text-secondary margin-t-15">${esc(molde.indicaciones || '')}</p>
            </div>`;
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay || e.target.closest('.modal-close')) overlay.remove();
            });
            document.body.appendChild(overlay);
        }

        KIMUKA.onHeaderAction(() => { limpiarFormulario(); abrirFormulario(); });

        document.getElementById('molde-imagen-file')?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                imagenActual = reader.result;
                preview.src = imagenActual;
                preview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        });

        document.getElementById('cancelar-molde')?.addEventListener('click', () => {
            panel.classList.add('hidden');
            limpiarFormulario();
        });

        form?.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = KIMUKA.val('molde-nombre');
            const categoriaId = KIMUKA.val('molde-categoria');
            const categoria = DB.get('categoriasMoldes').find(c => c.idCategoriaMolde === categoriaId);
            const tallasBase = Array.from(document.querySelectorAll('.molde-talla:checked')).map(c => c.value);
            const extra = KIMUKA.val('molde-tallas-extra').split(',').map(t => t.trim()).filter(Boolean);
            const tallas = [...new Set([...tallasBase, ...extra])];

            if (!nombre || !categoria) { KIMUKA.toast('Completa el nombre y la categoría.', 'error'); return; }
            if (!tallas.length) { KIMUKA.toast('Selecciona al menos una talla.', 'error'); return; }

            const id = document.getElementById('molde-id').value;
            const lista = DB.get('moldes');
            const datos = {
                nombre, idCategoriaMolde: categoria.idCategoriaMolde, categoria: categoria.nombre,
                genero: KIMUKA.val('molde-genero') || 'Unisex',
                descripcion: KIMUKA.val('molde-descripcion'),
                indicaciones: KIMUKA.val('molde-indicaciones'),
                tallas, imagen: imagenActual || (id ? (lista.find(m => m.idMolde === id)?.imagen || '') : '')
            };

            if (id) {
                Object.assign(lista.find(m => m.idMolde === id), datos);
                KIMUKA.toast('Molde actualizado correctamente.', 'success');
            } else {
                const max = lista.reduce((acc, m) => Math.max(acc, parseInt(m.idMolde.split('-')[1], 10) || 0), 0);
                lista.push({ idMolde: 'MOL-' + String(max + 1).padStart(3, '0'), ...datos });
                KIMUKA.toast('Molde creado correctamente.', 'success');
            }

            DB.set('moldes', lista);
            panel.classList.add('hidden');
            limpiarFormulario();
            render();
        });

        galeria.addEventListener('click', (e) => {
            const tallaBtn = e.target.closest('[data-talla]');
            const editBtn = e.target.closest('[data-edit-molde]');
            const delBtn = e.target.closest('[data-del-molde]');

            if (tallaBtn) {
                const molde = DB.get('moldes').find(m => m.idMolde === tallaBtn.dataset.molde);
                if (molde) abrirModal(molde, tallaBtn.dataset.talla);
                return;
            }

            if (editBtn) {
                const molde = DB.get('moldes').find(m => m.idMolde === editBtn.dataset.editMolde);
                if (!molde) return;
                document.getElementById('molde-id').value = molde.idMolde;
                document.getElementById('molde-nombre').value = molde.nombre;
                refrescarCategorias();
                document.getElementById('molde-categoria').value = molde.idCategoriaMolde;
                document.getElementById('molde-genero').value = molde.genero;
                document.getElementById('molde-descripcion').value = molde.descripcion;
                document.getElementById('molde-indicaciones').value = molde.indicaciones;
                document.querySelectorAll('.molde-talla').forEach(c => { c.checked = molde.tallas.includes(c.value); });
                imagenActual = molde.imagen || '';
                if (imagenActual) {
                    preview.src = imagenActual;
                    preview.style.display = 'block';
                } else {
                    preview.style.display = 'none';
                }
                abrirFormulario();
                return;
            }

            if (delBtn) {
                const molde = DB.get('moldes').find(m => m.idMolde === delBtn.dataset.delMolde);
                if (!molde) return;
                if (!confirm(`¿Eliminar el molde "${molde.nombre}"?`)) return;
                DB.set('moldes', DB.get('moldes').filter(m => m.idMolde !== molde.idMolde));
                KIMUKA.toast('Molde eliminado.', 'success');
                render();
            }
        });

        document.getElementById('form-categoria-molde')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = KIMUKA.val('categoria-molde-nombre');
            if (!nombre) { KIMUKA.toast('Escribe el nombre de la categoría.', 'error'); return; }
            if (DB.get('categoriasMoldes').some(c => c.nombre.toLowerCase() === nombre.toLowerCase())) {
                KIMUKA.toast('La categoría ya existe.', 'error');
                return;
            }
            const lista = DB.get('categoriasMoldes');
            const max = lista.reduce((acc, c) => Math.max(acc, parseInt(c.idCategoriaMolde.split('-')[1], 10) || 0), 0);
            lista.push({ idCategoriaMolde: 'CMD-' + String(max + 1).padStart(3, '0'), nombre });
            DB.set('categoriasMoldes', lista);
            KIMUKA.toast('Categoría agregada.', 'success');
            document.getElementById('form-categoria-molde').reset();
            refrescarCategorias();
        });

        document.getElementById('lista-categorias-molde')?.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-del-categoria]');
            if (!btn) return;
            const id = btn.dataset.delCategoria;
            if (DB.get('moldes').some(m => m.idCategoriaMolde === id)) {
                KIMUKA.toast('No puedes eliminar una categoría con moldes asociados.', 'error');
                return;
            }
            if (!confirm('¿Eliminar esta categoría?')) return;
            DB.set('categoriasMoldes', DB.get('categoriasMoldes').filter(c => c.idCategoriaMolde !== id));
            KIMUKA.toast('Categoría eliminada.', 'success');
            refrescarCategorias();
        });

        ['filtro-categoria-molde', 'buscar-molde'].forEach(id =>
            document.getElementById(id)?.addEventListener('input', render));

        refrescarCategorias();
        render();
    };

    window.KIMUKA_PAGES = Object.assign(window.KIMUKA_PAGES || {}, PAGES);
})();

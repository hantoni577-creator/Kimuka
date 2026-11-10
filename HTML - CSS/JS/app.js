/* ==========================================================================
   KIMUKA ERP - APP COMÚN
   Sesión, layout (nav/header/footer), utilidades, gráficas y exportación.
   ========================================================================== */

const KIMUKA = (() => {

    function getUser() {
        try { return JSON.parse(localStorage.getItem('usuarioLogueado')); }
        catch (e) { return null; }
    }

    function getName() {
        const user = getUser();
        return localStorage.getItem('kimuka_sesion_activa') || (user && user.nombre) || '';
    }

    function setSession(user) {
        const sesion = {
            idUsuario: user.idUsuario,
            nombre: user.nombre,
            correo: user.correo,
            idRol: user.idRol,
            rol: user.rol || (user.idRol === 'ROL-001' ? 'Administrador' : 'Empleado')
        };
        localStorage.setItem('usuarioLogueado', JSON.stringify(sesion));
        localStorage.setItem('kimuka_sesion_activa', sesion.nombre);
    }

    function logout() {
        localStorage.removeItem('usuarioLogueado');
        localStorage.removeItem('kimuka_sesion_activa');
    }

    function requireSession(role) {
        const user = getUser();
        if (!user) {
            window.location.replace('inicio-sesion.html');
            return false;
        }
        if (role && user.idRol !== role) {
            window.location.replace(user.idRol === 'ROL-001' ? 'dashboard-admin.html' : 'dashboard-empleado.html');
            return false;
        }
        return true;
    }

    function money(valor) {
        return '$ ' + Number(valor || 0).toLocaleString('es-CO');
    }

    function fecha(valor) {
        if (!valor) return '—';
        const d = new Date(valor + 'T00:00:00');
        if (isNaN(d.getTime())) return valor;
        return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function hoyISO() {
        return new Date().toISOString().slice(0, 10);
    }

    function horaActual() {
        return new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false });
    }

    function toast(mensaje, tipo) {
        const existente = document.querySelector('.toast');
        if (existente) existente.remove();
        const div = document.createElement('div');
        div.className = 'toast' + (tipo ? ' ' + tipo : '');
        div.textContent = mensaje;
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 3200);
    }

    function qs(sel) { return document.querySelector(sel); }
    function val(id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; }
    function esc(texto) {
        return String(texto == null ? '' : texto)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function statusClass(estado) {
        const e = String(estado || '').toLowerCase();
        if (['completado', 'activo', 'aprobado', 'pagado', 'activa'].includes(e)) return 'status-success';
        if (['pendiente', 'en proceso', 'por pagar', 'en revisión'].includes(e)) return 'status-pending';
        return 'status-fail';
    }

    function renderChrome() {
        const body = document.body;
        const req = body.dataset.session;
        if (req && req !== 'none') {
            if (!requireSession(req === 'any' ? null : req)) return false;
        }

        const user = getUser();
        const back = body.dataset.back;
        const title = body.dataset.title;

        const nav = document.createElement('nav');
        nav.className = 'top-nav';
        nav.innerHTML = back
            ? `<a href="${back}">VOLVER</a>`
            : `<a href="index.html">INICIO</a>`;
        document.body.insertBefore(nav, document.body.firstChild);

        if (title) {
            const header = document.createElement('header');
            header.className = 'main-header';
            const roleLink = user && user.idRol === 'ROL-001' ? 'cierre-admin.html' : 'cierre-empleado.html';
            const actionLabel = body.dataset.actionLabel;
            const actionId = body.dataset.action || '';
            header.innerHTML = `
                <div class="header-container">
                    <div class="logo-principal-cell">
                        <div class="logo-principal">
                            <span class="logo-circle"><img src="../img/logo kimuka.png" alt="Kimuka"></span>
                            <h1>${esc(title)}</h1>
                        </div>
                    </div>
                    <div class="header-actions-cell">
                        ${user ? `<span class="font-size-md text-secondary">${esc(user.nombre)}</span>
                        <a href="${roleLink}" class="btn-login">Cerrar Sesión</a>` : ''}
                        ${actionLabel ? `<button class="btn-login" id="header-action" data-action="${esc(actionId)}">${esc(actionLabel)}</button>` : ''}
                    </div>
                </div>`;
            if (nav.nextSibling) document.body.insertBefore(header, nav.nextSibling);
            else document.body.appendChild(header);
        }

        const footer = document.createElement('footer');
        footer.className = 'main-footer';
        footer.innerHTML = `<p>Kimuka ERP - Titan Sports © ${new Date().getFullYear()}</p>
            <p>Datos de contacto del área de soporte.</p>`;
        document.body.appendChild(footer);
        return true;
    }

    /* ------------------------- Gráfica de barras (canvas) ------------------------- */
    function drawBarChart(canvas, labels, values, color) {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        if (!rect.width) return;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const W = rect.width, H = rect.height;
        ctx.clearRect(0, 0, W, H);

        const colorBar = color || '#f39c12';
        const pad = { top: 25, right: 15, bottom: 55, left: 50 };
        const plotW = Math.max(10, W - pad.left - pad.right);
        const plotH = Math.max(10, H - pad.top - pad.bottom);
        const maxVal = Math.max(...values, 1);
        const niceMax = Math.ceil(maxVal / 5) * 5 || 5;

        ctx.strokeStyle = '#2d2d2d';
        ctx.fillStyle = '#666';
        ctx.font = '11px Segoe UI, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let i = 0; i <= 5; i++) {
            const y = pad.top + plotH - (plotH * i / 5);
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(pad.left + plotW, y);
            ctx.stroke();
            ctx.fillText(String(Math.round(niceMax * i / 5)), pad.left - 8, y);
        }

        const n = labels.length || 1;
        const slot = plotW / n;
        const barW = Math.min(46, slot * 0.6);

        labels.forEach((label, i) => {
            const value = Number(values[i]) || 0;
            const h = (value / niceMax) * plotH;
            const x = pad.left + slot * i + (slot - barW) / 2;
            const y = pad.top + plotH - h;

            const grad = ctx.createLinearGradient(0, y, 0, pad.top + plotH);
            grad.addColorStop(0, colorBar);
            grad.addColorStop(1, colorBar + '55');
            ctx.fillStyle = grad;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(x, y, barW, h, [5, 5, 0, 0]);
            else ctx.rect(x, y, barW, h);
            ctx.fill();

            ctx.fillStyle = '#fff';
            ctx.font = 'bold 11px Segoe UI, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            if (value > 0) ctx.fillText(String(value), x + barW / 2, y - 4);

            ctx.fillStyle = '#aaa';
            ctx.font = '10px Segoe UI, sans-serif';
            ctx.textBaseline = 'top';
            const short = String(label).length > 11 ? String(label).slice(0, 10) + '…' : label;
            ctx.save();
            ctx.translate(x + barW / 2, pad.top + plotH + 10);
            ctx.rotate(-0.45);
            ctx.textAlign = 'right';
            ctx.fillText(short, 0, 0);
            ctx.restore();
        });
    }

    function descargarCSV(nombre, filas) {
        const contenido = filas.map(fila => fila.map(celda => {
            const texto = String(celda == null ? '' : celda).replace(/"/g, '""');
            return `"${texto}"`;
        }).join(',')).join('\r\n');
        const blob = new Blob(['\uFEFF' + contenido], { type: 'text/csv;charset=utf-8;' });
        const enlace = document.createElement('a');
        enlace.href = URL.createObjectURL(blob);
        enlace.download = nombre;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
        setTimeout(() => URL.revokeObjectURL(enlace.href), 2000);
    }

    function getParam(name) {
        return new URLSearchParams(window.location.search).get(name);
    }

    function onHeaderAction(handler) {
        const btn = document.getElementById('header-action');
        if (btn) btn.addEventListener('click', handler);
    }

    return {
        getUser, getName, setSession, logout, requireSession,
        money, fecha, hoyISO, horaActual, toast, qs, val, esc,
        statusClass, renderChrome, drawBarChart, descargarCSV, getParam, onHeaderAction
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    const montado = KIMUKA.renderChrome();
    if (montado === false) return;
    const page = document.body.dataset.page;
    if (page && window.KIMUKA_PAGES && typeof window.KIMUKA_PAGES[page] === 'function') {
        try { window.KIMUKA_PAGES[page](); }
        catch (e) { console.error('Error al inicializar la página:', page, e); }
    }
});

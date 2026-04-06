document.addEventListener('DOMContentLoaded', () => {
    const btnMostrar = document.getElementById('btn-mostrar-form');
    const seccionForm = document.getElementById('seccion-anadir-pedido');
    const form = document.getElementById('form-nuevo-pedido');
    const tablaBody = document.querySelector('.kimukaPedidos-table tbody');
    const tabla = document.querySelector('.kimukaPedidos-table');
    const tituloForm = document.querySelector('.form-anadir-pedido h3');
    const btnGuardar = document.querySelector('.btn-guardar');

    // 1. Lógica para el botón principal de "Añadir"
    btnMostrar.addEventListener('click', () => {
        // IMPORTANTE: Limpiamos el modo edición
        window.filaActual = null; 
        form.reset();
        
        // Restauramos textos originales
        tituloForm.innerText = "Nuevo Pedido - Titan Sports";
        btnGuardar.innerText = "Guardar Pedido";
        
        seccionForm.style.display = 'block';
    });

    // Botón cancelar
    document.getElementById('btn-cancelar').addEventListener('click', () => {
        seccionForm.style.display = 'none';
        window.filaActual = null; // Limpiar por seguridad
    });

    // 2. Delegación de eventos para el botón EDITAR (en la tabla)
    tabla.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-editar')) {
            const fila = e.target.closest('tr');
            prepararEdicion(fila);
        }
    });

    function prepararEdicion(filaAEditar) {
        const celdas = filaAEditar.getElementsByTagName('td');
        
        // Cargamos los datos en el formulario
        document.getElementById('nuevo-cliente').value = celdas[0].innerText;
        document.getElementById('nuevo-correo').value = celdas[1].innerText;
        document.getElementById('nuevo-id').value = celdas[2].innerText;
        document.getElementById('nueva-fecha').value = celdas[3].innerText;
        
        // Cambiamos el estado visual para que el usuario sepa que está editando
        tituloForm.innerText = "Editar Pedido - Kimuka";
        btnGuardar.innerText = "Actualizar Cambios";
        seccionForm.style.display = 'block';
        
        // Guardamos la fila en la variable global
        window.filaActual = filaAEditar;
    }

    // 3. Un solo evento SUBMIT para ambas acciones
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const cliente = document.getElementById('nuevo-cliente').value;
        const correo = document.getElementById('nuevo-correo').value;
        const id = document.getElementById('nuevo-id').value;
        const fecha = document.getElementById('nueva-fecha').value;
        const estado = document.getElementById('nuevo-estado').value;

        // Clase de color según emoji
        let statusClass = 'status-pending';
        if(estado === '✔') statusClass = 'status-success';
        if(estado === '✖') statusClass = 'status-fail';

        if (window.filaActual) {
            // --- MODO EDICIÓN ---
            const celdas = window.filaActual.getElementsByTagName('td');
            celdas[0].innerText = cliente;
            celdas[1].innerText = correo;
            celdas[2].innerText = id;
            celdas[3].innerText = fecha;
            celdas[4].innerText = fecha;
            celdas[5].innerHTML = `<span class="status ${statusClass}">${estado}</span>`;
            
            alert("Pedido actualizado con éxito");
            window.filaActual = null; // Limpiamos la variable al terminar
        } else {
            // --- MODO CREACIÓN ---
            const nuevaFila = document.createElement('tr');
            nuevaFila.className = 'fila-pedido';
            nuevaFila.innerHTML = `
                <td>${cliente}</td>
                <td>${correo}</td>
                <td>${id}</td>
                <td>${fecha}</td>
                <td>${fecha}</td>
                <td><span class="status ${statusClass}">${estado}</span></td>
                <td><button class="btn-editar">✏️</button></td>
            `;
            tablaBody.appendChild(nuevaFila);
            alert("Pedido añadido con éxito");
        }

        form.reset();
        seccionForm.style.display = 'none';
    });
});
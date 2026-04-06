document.addEventListener('DOMContentLoaded', () => {
    const categoriaSelect = document.getElementById('categoria-select');
    const labelCantidad = document.getElementById('label-cantidad');
    const inputCantidad = document.getElementById('cantidad');
    const btnMostrar = document.getElementById('btn-mostrar-form');
    const btnCancelar = document.getElementById('btn-cancelar');
    const seccionForm = document.getElementById('seccion-anadir-materiaPrima');
    const formRegistro = document.getElementById('form-materia-prima');
    const contenedorPrincipal = document.querySelector('.kimukaMateriaPrima');

    const porUnidades = ['moldes', 'marquillas', 'cremalleras', 'cordones', 'bolsas', 'tijeras', 'esferos', 'carritos', 'tizas', 'marcadores'];

    // 1. Mostrar / Ocultar
    btnMostrar.addEventListener('click', () => {
        seccionForm.style.display = 'block';
        seccionForm.scrollIntoView({ behavior: 'smooth' });
    });

    btnCancelar.addEventListener('click', () => { seccionForm.style.display = 'none'; });

    // 2. Cambio de unidades dinámico
    categoriaSelect.addEventListener('change', (e) => {
        const esUnidad = porUnidades.includes(e.target.value);
        labelCantidad.innerText = esUnidad ? "Cantidad (Unidades)" : "Cantidad (Metros)";
        inputCantidad.placeholder = esUnidad ? "Ej: 50" : "Ej: 15.5";
    });

    // 3. Registro y Guardado
    formRegistro.addEventListener('submit', (e) => {
        e.preventDefault();

        const categoria = categoriaSelect.value;
        const nombre = document.getElementById('nombre-material').value;
        const cantidad = inputCantidad.value;
        const imagenInput = document.getElementById('imagen-material');
        const unidad = porUnidades.includes(categoria) ? "unidades" : "metros";

        const procesarYGuardar = (img) => {
            // Guardar en LocalStorage
            const nuevoItem = { nombre, cantidad, unidad, categoria, imagen: img };
            const inventario = JSON.parse(localStorage.getItem('inventarioKimuka')) || [];
            inventario.push(nuevoItem);
            localStorage.setItem('inventarioKimuka', JSON.stringify(inventario));

            // Crear tarjeta y cerrar
            if (typeof window.crearTarjetaHTML === "function") {
                window.crearTarjetaHTML(nombre, cantidad, unidad, categoria, img);
            }
            alert(`¡${nombre} registrado!`);
            formRegistro.reset();
            seccionForm.style.display = 'none';
        };

        if (imagenInput.files && imagenInput.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => procesarYGuardar(event.target.result);
            reader.readAsDataURL(imagenInput.files[0]);
        } else {
            procesarYGuardar("../img/default.png");
        }
    });
});
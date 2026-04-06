document.addEventListener('DOMContentLoaded', () => {
    const filtroCat = document.getElementById('filtro-categoria-top');
    const filtroCant = document.getElementById('filtro-cantidad-top');
    const buscador = document.getElementById('input-busqueda');
    const contenedorPrincipal = document.querySelector('.kimukaMateriaPrima');

    // Función Global para que el otro script la pueda usar
    window.crearTarjetaHTML = (nombre, cantidad, unidad, categoria, imagenUrl) => {
        const nuevaTarjeta = document.createElement('div');
        nuevaTarjeta.classList.add('card-materia-prima');
        nuevaTarjeta.setAttribute('data-categoria', categoria);
        nuevaTarjeta.innerHTML = `
            <h2>${nombre}</h2>
            <span class="badge-cantidad">${cantidad} ${unidad}</span>
            <div"><img src="${imagenUrl}" alt="${nombre}"></div>
        `;
        contenedorPrincipal.prepend(nuevaTarjeta);
    };

    const filtrarTodo = () => {
        const catValue = filtroCat.value.toLowerCase();
        const cantValue = filtroCant.value;
        const buscaValue = buscador.value.toLowerCase().trim();
        const tarjetas = document.querySelectorAll('.card-materia-prima');

        tarjetas.forEach(tarjeta => {
            const nombre = tarjeta.querySelector('h2').innerText.toLowerCase();
            const categoria = tarjeta.getAttribute('data-categoria').toLowerCase();
            const textoBadge = tarjeta.querySelector('.badge-cantidad').innerText;
            const cantidadNum = parseFloat(textoBadge.replace(/[^0-9.]/g, ''));

            const coincideNombre = buscaValue === "" || nombre.includes(buscaValue);
            const coincideCat = (catValue === 'todos' || categoria === catValue);
            
            let coincideCant = true;
            if (cantValue !== 'todos') {
                coincideCant = cantidadNum >= parseFloat(cantValue);
            }

            tarjeta.style.display = (coincideNombre && coincideCat && coincideCant) ? "block" : "none";
        });
    };

    // Cargar LocalStorage
    const inventario = JSON.parse(localStorage.getItem('inventarioKimuka')) || [];
    inventario.forEach(item => {
        window.crearTarjetaHTML(item.nombre, item.cantidad, item.unidad, item.categoria, item.imagen);
    });

    // Eventos
    filtroCat.addEventListener('change', filtrarTodo);
    filtroCant.addEventListener('change', filtrarTodo);
    buscador.addEventListener('input', filtrarTodo);

    const buscaValue = buscador.value.toLowerCase().trim();

tarjetas.forEach(tarjeta => {
    // 2. Obtén el nombre del material de la tarjeta actual
    const nombre = tarjeta.querySelector('h2').innerText.toLowerCase();
    
    // 3. Verifica si el nombre del material contiene el texto buscado
    // Si la búsqueda está vacía (buscaValue === ""), coincideNombre será siempre true
    const coincideNombre = buscaValue === "" || nombre.includes(buscaValue);

    // ... (aquí va tu lógica de coincideCat y coincideCant)

    // 4. Mostrar u ocultar la tarjeta según los tres filtros
    if (coincideNombre && coincideCat && coincideCant) {
        tarjeta.style.display = "block";
    } else {
        tarjeta.style.display = "none";
    }
});
});
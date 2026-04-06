document.addEventListener('change', function(event) {
    // 1. Detectamos si el cambio fue en un selector de categoría
    // Buscamos cualquier select que contenga la opción "Cremalleras"
    if (event.target.tagName === 'SELECT' && event.target.innerHTML.includes('Cremalleras')) {
        
        const selectorCategoria = event.target;
        const valorSeleccionado = selectorCategoria.value.toLowerCase().trim();
        
        // 2. Definimos las palabras clave que activan "unidades"
        const esUnidad = [
            'moldes', 'marquillas', 'cremalleras', 
            'cordones', 'bolsas', 'tijeras', 'esferos', 'proceso'
        ].includes(valorSeleccionado);

        const tipo = esUnidad ? "unidades" : "metros";

        // 3. Buscamos el selector de cantidad que está justo al lado (en el mismo div o toolbar)
        const contenedor = selectorCategoria.closest('.toolbar') || selectorCategoria.closest('.input-group');
        const selectorCantidad = contenedor.querySelector('#filtro-cantidad') || contenedor.querySelectorAll('select')[1];

        if (selectorCantidad) {
            selectorCantidad.innerHTML = `
                <option value="todos">Todos</option>
                <option value="30">Mas de 30 ${tipo}</option>
                <option value="15">Mas de 15 ${tipo}</option>
                <option value="5">Mas de 5 ${tipo}</option>
            `;
            console.log("Cambiado a: " + tipo); // Esto te dirá en la consola si funcionó
        }
    }
});
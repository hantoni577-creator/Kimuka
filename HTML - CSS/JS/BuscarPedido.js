document.addEventListener('DOMContentLoaded', () => {
    // ... (aquí ya tienes el código del filtro por emoji)

    const inputBusqueda = document.getElementById('input-busqueda');
    const tablaBody = document.querySelector('.kimukaPedidos-table tbody');

    inputBusqueda.addEventListener('keyup', function() {
        const textoBusqueda = this.value.toLowerCase();
        const filas = tablaBody.getElementsByTagName('tr');

        for (let i = 0; i < filas.length; i++) {
            // Buscamos la celda del ID (Columna #2, empezando desde 0: Cliente=0, Correo=1, ID=2)
            let celdaID = filas[i].getElementsByTagName('td')[2];

            if (celdaID) {
                let valorID = celdaID.textContent || celdaID.innerText;
                
                // Si el ID de la fila contiene lo que el usuario escribió, se muestra
                if (valorID.toLowerCase().indexOf(textoBusqueda) > -1) {
                    filas[i].style.display = "";
                } else {
                    filas[i].style.display = "none"; // Si no coincide, se oculta
                }
            }
        }
    });
});
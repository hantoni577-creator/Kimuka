document.addEventListener('DOMContentLoaded', () => {
    const filtro = document.getElementById('filtro-estado');
    const tablaBody = document.querySelector('.kimukaPedidos-table tbody');

    // Mapeo: Relacionamos el valor del filtro con el emoji real
    const emojiMap = {
        'entregado': '✔',
        'proceso': '..',
        'cancelado': '✖'
    };

    filtro.addEventListener('change', function() {
        const valorSeleccionado = this.value;
        const filas = tablaBody.getElementsByTagName('tr');

        // Depuración en consola (F12)
        console.log("Filtro seleccionado:", valorSeleccionado);

        for (let i = 0; i < filas.length; i++) {
            // Buscamos la última celda (columna #5, empezando en 0)
            let celdaEntregado = filas[i].getElementsByTagName('td')[5];

            if (celdaEntregado) {
                // Obtenemos el texto/emoji limpio dentro del span
                let emojiEnFila = celdaEntregado.textContent.trim();
                
                // Lógica de visualización
                if (valorSeleccionado === 'todos') {
                    filas[i].style.display = ''; // Muestra todo
                } 
                else if (valorSeleccionado === 'entregado' && emojiEnFila === emojiMap['entregado']) {
                    filas[i].style.display = ''; // Coincide verde
                }
                else if (valorSeleccionado === 'proceso' && emojiEnFila === emojiMap['proceso']) {
                    filas[i].style.display = ''; // Coincide amarillo
                }
                else if (valorSeleccionado === 'cancelado' && emojiEnFila === emojiMap['cancelado']) {
                    filas[i].style.display = ''; // Coincide rojo
                }
                else {
                    filas[i].style.display = 'none'; // No coincide nada, ocultar
                }
            }
        }
    });
});

// 1. Datos de ejemplo (Sustituir por tu BD o JSON)
const datosPedidos = [
    { cliente: "Jimena Martinez", mes: "01", material: "Seda", estado: "✔" },
    { cliente: "Juan Garcia", mes: "02", material: "Algodón", estado: "✖" },
    { cliente: "Brayan López", mes: "02", material: "Seda", estado: "✔" },
    { cliente: "Daniela Garzon", mes: "03", material: "Lino", estado: ".." },
    { cliente: "Mateo Holguin", mes: "01", material: "Seda", estado: "✔" }
];

let miGrafico;

// 2. Función para inicializar o actualizar el gráfico
function actualizarGrafico() {
    const mesSel = document.getElementById('filtro-mes').value;
    const matSel = document.getElementById('filtro-material').value;
    const estSel = document.getElementById('filtro-estado-reporte').value;

    // Filtrar los datos según los selectores
    const filtrados = datosPedidos.filter(p => {
        return (mesSel === 'todos' || p.mes === mesSel) &&
               (matSel === 'todos' || p.material === matSel) &&
               (estSel === 'todos' || p.estado === estSel);
    });

    // Contar estados para el gráfico
    const entregados = filtrados.filter(p => p.estado === "✔").length;
    const cancelados = filtrados.filter(p => p.estado === "✖").length;
    const enProceso = filtrados.filter(p => p.estado === "..").length;

    const ctx = document.getElementById('graficoPedidos').getContext('2d');

    // Si el gráfico ya existe, lo destruimos para crear uno nuevo con datos frescos
    if (miGrafico) { miGrafico.destroy(); }

    miGrafico = new Chart(ctx, {
        type: 'doughnut', // Estilo de dona (como en tu mockup)
        data: {
            labels: ['Entregados', 'Cancelados', 'En Proceso'],
            datasets: [{
                data: [entregados, cancelados, enProceso],
                backgroundColor: ['#2ecc71', '#e74c3c', '#f1c40f'], // Verde, Rojo, Amarillo
                borderColor: '#222',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: 'white' } } // Texto blanco para Dark Mode
            }
        }
    });

    // Actualizar el texto del "Top Comprador" dinámicamente
    document.getElementById('mejor-cliente').innerText = filtrados.length > 0 ? filtrados[0].cliente : "Sin datos";
}

// 3. Escuchar cambios en los filtros
document.querySelectorAll('.filter-select').forEach(select => {
    select.addEventListener('change', actualizarGrafico);
});

// Cargar gráfico inicial
actualizarGrafico();
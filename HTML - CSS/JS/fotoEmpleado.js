
    const inputFoto = document.getElementById('foto-input');
    const vistaPrevia = document.getElementById('vista-previa');

    inputFoto.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                vistaPrevia.src = e.target.result;
            }
            reader.readAsDataURL(file);
        }
    });
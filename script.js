document.addEventListener('DOMContentLoaded', () => {

    // selectores y estado inicial
    const inventario = document.getElementById('inventario');
    const inventarioInicialHTML = inventario.innerHTML;
    
    // mapa
    const mapaCrafteo = new Map([
        ['metal', 'contador-metal'],
        ['madera', 'contador-madera'],
        ['polvora', 'contador-polvora']
    ]);

    let elementoArrastrado = null;
    let zonaDestinoActual = null;

    // eventos de arrastre
    inventario.addEventListener('dragstart', (e) => {
        if (e.target.classList.contains('ingrediente')) {
            elementoArrastrado = e.target;
            e.dataTransfer.setData('text/plain', elementoArrastrado.dataset.tipo);
            e.target.classList.add('dragging');
        }
    });

    // fin del arrastre
    document.addEventListener('dragend', (e) => {
        if (elementoArrastrado) {
            // animación de temblor al fallar
            elementoArrastrado.classList.add('shake-anim');
            setTimeout(() => {
                if (elementoArrastrado) {
                    elementoArrastrado.classList.remove('shake-anim');
                }
            }, 500);
            elementoArrastrado.classList.remove('dragging');
        }
        elementoArrastrado = null;
        limpiarFeedbackEstaciones();
        zonaDestinoActual = null;
    });

    // eventos de destino
    document.addEventListener('dragover', (e) => {
        e.preventDefault(); 

        const tipoArrastrado = e.dataTransfer.getData('text/plain');
        const zona = e.target.closest('.estacion, .slot-alquimia');

        if (zona !== zonaDestinoActual) {
            limpiarFeedbackEstaciones();
            zonaDestinoActual = zona;
        }
        if (!zona) return;

        // validación
        let esValido = false;
        
        // estaciones simples
        if (zona.matches('.estacion') && zona.dataset.acepta === tipoArrastrado) {
            esValido = true;
        }
        // alquimia plus
        if (zona.matches('.slot-alquimia') && zona.dataset.aceptaSlot === tipoArrastrado && !zona.classList.contains('slot-lleno')) {
            esValido = true;
        }
        
        zona.classList.add(esValido ? 'drag-over-accept' : 'drag-over-reject');
    });

    // soltar y crear items
    document.addEventListener('drop', (e) => {
        e.preventDefault();
        
        const zona = e.target.closest('.estacion, .slot-alquimia');
        if (!zona || !elementoArrastrado) {
            return;
        }

        const tipoArrastrado = e.dataTransfer.getData('text/plain');
        let dropExitoso = false;

        // crafteo en estación simple
        if (zona.matches('.estacion') && zona.dataset.acepta === tipoArrastrado) {
            const contadorId = mapaCrafteo.get(zona.dataset.acepta);
            actualizarContador(contadorId);
            dropExitoso = true;
        }
        
        // crafteo en alquimia plus
        if (zona.matches('.slot-alquimia') && zona.dataset.aceptaSlot === tipoArrastrado && !zona.classList.contains('slot-lleno')) {
            zona.classList.add('slot-lleno');
            zona.textContent = elementoArrastrado.textContent; 
            comprobarCrafteoAlquimia();
            dropExitoso = true;
        }

        if (dropExitoso) {
            elementoArrastrado.remove();
            elementoArrastrado = null;
        }

        limpiarFeedbackEstaciones();
    });

    // reinicio del juego
    document.addEventListener('click', (e) => {
        if (e.target.id === 'btn-reset') {
            inventario.innerHTML = inventarioInicialHTML;
            
            document.querySelectorAll('.contador').forEach(contador => {
                contador.textContent = '0';
            });
            
            // resetea los slots de alquimia
            document.querySelectorAll('.slot-alquimia').forEach(slot => {
                slot.classList.remove('slot-lleno');
                slot.textContent = slot.dataset.aceptaSlot.charAt(0).toUpperCase() + slot.dataset.aceptaSlot.slice(1);
            });
        }
    });

    // funciones auxiliares

    function limpiarFeedbackEstaciones() {
        document.querySelectorAll('.drag-over-accept, .drag-over-reject').forEach(el => {
            el.classList.remove('drag-over-accept', 'drag-over-reject');
        });
    }

    function actualizarContador(contadorId) {
        if (!contadorId) return;
        
        const contador = document.getElementById(contadorId);
        if (contador) {
            let valor = parseInt(contador.textContent, 10);
            contador.textContent = valor + 1;
            
            // animación flash
            contador.classList.add('flash-anim');
            setTimeout(() => {
                contador.classList.remove('flash-anim');
            }, 500);
        }
    }

    // comprobar si la receta de alquimia está completa
    function comprobarCrafteoAlquimia() {
        // busca slots dentro de alquimia plus
        const slots = document.querySelectorAll('#alquimia-plus .slot-alquimia');
        const todosLlenos = [...slots].every(slot => slot.classList.contains('slot-lleno'));

        if (todosLlenos) {
            // poción de poder
            actualizarContador('contador-pocion');

            setTimeout(() => {
                slots.forEach(s => {
                    s.classList.remove('slot-lleno');
                    s.textContent = s.dataset.aceptaSlot.charAt(0).toUpperCase() + s.dataset.aceptaSlot.slice(1);
                });
            }, 500);
        }
    }
});
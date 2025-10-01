document.addEventListener("DOMContentLoaded", () => {
    const formAddProduct = document.querySelector('#formAddProduct');
    const productTable = document.querySelector('tbody');
    const updateProduct = document.querySelector('#updateProduct');
    const formUpdateProduct = updateProduct.querySelector('#formUpdateProduct');
    const updateButton = updateProduct.querySelector('#updateButton');
    const spanId = updateProduct.querySelector('#spanId');

    // Agregar EventListener al formulario agregar tarea
    formAddProduct.addEventListener('submit', async (event) => {
        // Detener el envío tradicional del formulario
        event.preventDefault();

        // Obtener nodos DOM de los input del formulario de agregar producto
        const nameInput = event.target.querySelector('#nameInput');
        const priceInput = event.target.querySelector('#priceInput');
        const quantityInput = event.target.querySelector('#quantityInput');

        // Preparar datos a enviar
        const data = {
            name : nameInput.value.trim(),
            price : priceInput.value,
            quantity : quantityInput.value
        };

        try {
            // Enviar la solicitud POST usando Fetch
            const response = await fetch('/products', {
                method: 'POST',
                // Indicar al servidor que estamos enviando JSON
                headers: {
                    'Content-Type': 'application/json' 
                },
                // Convertir el objeto JavaScript a una cadena JSON para el body
                body: JSON.stringify(data) 
            });

            // Manejar la respuesta del servidor
            // Si el servidor respondió con un código 2xx (éxito)
            if (response.ok) {
                window.location.reload();  
            } else {
                // Mensaje de reserva (fallback) basado en el estado HTTP
                let errorMessage =`Error al agregar producto: ${response.status} ${response.statusText}`;
                // Intentar leer el cuerpo de la respuesta para obtener un mensaje detallado.
                try {
                    const errorBody = await response.json(); 
                    
                    // Si el servidor envió un JSON y contiene un mensaje detallado:
                    if (errorBody && errorBody.message) {
                        errorMessage = errorBody.message; // Sobrescribe el mensaje de reserva
                    }
                    // Si era JSON pero no tenía la propiedad 'message' se mantiene el mensaje de reserva.

                } catch (e) {
                    // Si falla el response.json() (no era JSON),
                    // Emitir la advertencia y mantenemos el valor inicial de errorMessage.
                    console.warn('La respuesta de error no era JSON. Se usará el mensaje de estado HTTP.');
                }

                // Mostrar el mensaje detallado o de reserva
                console.error(errorMessage);
            }
        } catch (error) {
            console.error('Error de conexión:', error);
        }
    });

    // Agregar EventListener 'click' al tbody de la tabla de productos si existe.
    // Determinar si el evento fue generado por un boton eliminar
    // Eliminar producto asociada al boton
    if (productTable) {
        productTable.addEventListener('click',async(event) => {
            const btnEliminar = event.target.closest('[data-button="delete"]');

            if (btnEliminar) {
                try {
                    // Enviar la solicitud DELETE usando Fetch
                    const response = await fetch(`/products/${btnEliminar.dataset.id}`, {
                        method: 'DELETE'
                    });

                    // Manejar la respuesta del servidor
                    // Si el servidor respondió con un código 2xx (éxito)
                    if (response.ok) {
                        window.location.reload(); 
                    } else {
                        // Mensaje de reserva (fallback) basado en el estado HTTP
                        let errorMessage =`Error al eliminar producto: ${response.status} ${response.statusText}`;
                        // Intentar leer el cuerpo de la respuesta para obtener un mensaje detallado.
                        try {
                            const errorBody = await response.json(); 
                            
                            // Si el servidor envió un JSON y contiene un mensaje detallado:
                            if (errorBody && errorBody.message) {
                                errorMessage = errorBody.message; // Sobrescribe el mensaje de reserva
                            }
                            // Si era JSON pero no tenía la propiedad 'message' se mantiene el mensaje de reserva.

                        } catch (e) {
                            // Si falla el response.json() (no era JSON),
                            // Emitir la advertencia y mantenemos el valor inicial de errorMessage.
                            console.warn('La respuesta de error no era JSON. Se usará el mensaje de estado HTTP.');
                        }
                        // Mostrar el mensaje detallado o de reserva
                        console.error(errorMessage);
                    }
                } catch (error) {
                    console.error('Error de conexión:', error);
                }
            }
        }); 
    }

    // Cargar modal de edicion de tarea con datos de la tarea a editar
    // Obtener datos de la tarea a editar de la tabla de tarea renderizada
    updateProduct.addEventListener('show.bs.modal', (event) => {
        // Obtener el botón que activó el modal
        const button = event.relatedTarget; 
        
        // Subir hasta la fila (<tr>) que contiene el botón
        const tableRow = button.closest('tr');
        
        if (tableRow) {
            // Obtener el ID de la tarea
            const productId = button.dataset.id;
            // Transferir id al boton del modal
            updateButton.setAttribute('data-id',productId);
            // Actualizar span del Modal
            spanId.textContent = productId;

            // Obtener las celdas de datos dentro de la fila
            const nameCell = tableRow.querySelector('[data-product-name]');
            const priceCell = tableRow.querySelector('[data-product-price]');
            const quantityCell = tableRow.querySelector('[data-product-quantity]');
            
            // Extraer valores y cargar en el Modal
            newNameInput.value = nameCell.textContent.trim();
            newPriceInput.value = priceCell.textContent.trim();
            newQuantityInput.value = quantityCell.textContent.trim();
        }
    });

    // Agregar EventListener al formulario editar tarea en el modal
    formUpdateProduct.addEventListener('submit', async (event) => {
        // Detener el envío tradicional del formulario
        event.preventDefault();

        const nameInput = event.target.querySelector('#newNameInput');
        const priceInput = event.target.querySelector('#newPriceInput');
        const quantityInput = event.target.querySelector('#newQuantityInput');
        
        // Preparar datos a enviar
        const data = {
            name : nameInput.value.trim(),
            price : priceInput.value,
            quantity : quantityInput.value
        };
        
        try {
            // Enviar la solicitud POST usando Fetch
            const response = await fetch(`/products/${updateButton.dataset.id}`, {
                method: 'PUT',
                // Indicar al servidor que estamos enviando JSON
                headers: {
                    'Content-Type': 'application/json' 
                },
                // Convertir el objeto JavaScript a una cadena JSON para el body
                body: JSON.stringify(data) 
            });

            // Manejar la respuesta del servidor
            // Si el servidor respondió con un código 2xx (éxito)
            if (response.ok) {
                window.location.reload();            
            } else {
                // Mensaje de reserva (fallback) basado en el estado HTTP
                let errorMessage =`Error al actualizar la producto: ${response.status} ${response.statusText}`;
                // Intentar leer el cuerpo de la respuesta para obtener un mensaje detallado.
                try {
                    const errorBody = await response.json(); 
                    
                    // Si el servidor envió un JSON y contiene un mensaje detallado:
                    if (errorBody && errorBody.message) {
                        errorMessage = errorBody.message; // Sobrescribe el mensaje de reserva
                    }
                    // Si era JSON pero no tenía la propiedad 'message' se mantiene el mensaje de reserva.

                } catch (e) {
                    // Si falla el response.json() (no era JSON),
                    // Emitir la advertencia y mantenemos el valor inicial de errorMessage.
                    console.warn('La respuesta de error no era JSON. Se usará el mensaje de estado HTTP.');
                }
                // Mostrar el mensaje detallado o de reserva
                console.error(errorMessage);
            }
        } catch (error) {
            console.error('Error de conexión:', error);
        }
    });
});
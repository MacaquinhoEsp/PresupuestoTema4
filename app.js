// URL base de la API
const API_BASE_URL = 'http://localhost:3000';

// Variables globales
let usuarioActual = '';

// Elementos del DOM
const formUsuario = document.getElementById('formUsuario');
const formGasto = document.getElementById('formGasto');
const listaGastos = document.getElementById('listaGastos');
const nombreUsuarioActual = document.getElementById('nombreUsuarioActual');
const inputUsuario = document.getElementById('inputUsuario');

// Event Listeners
formUsuario.addEventListener('submit', cargarGastosUsuario);
formGasto.addEventListener('submit', añadirGasto);

// Cargar gastos del usuario
async function cargarGastosUsuario(event) {
    event.preventDefault();
    
    usuarioActual = inputUsuario.value.trim();
    if (!usuarioActual) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/${usuarioActual}`);
        
        if (!response.ok) {
            throw new Error('Error al cargar los gastos');
        }
        
        const gastos = await response.json();
        mostrarGastos(gastos);
        nombreUsuarioActual.textContent = usuarioActual;
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar los gastos del usuario');
        listaGastos.innerHTML = '<p>Error al cargar los gastos</p>';
    }
}

// Añadir nuevo gasto
async function añadirGasto(event) {
    event.preventDefault();
    
    if (!usuarioActual) {
        alert('Primero selecciona un usuario');
        return;
    }
    
    const descripcion = document.getElementById('descripcion').value;
    const valor = parseFloat(document.getElementById('valor').value);
    const fecha = new Date(document.getElementById('fecha').value).getTime();
    const etiquetasInput = document.getElementById('etiquetas').value;
    
    const etiquetas = etiquetasInput 
        ? etiquetasInput.split(',').map(etiqueta => etiqueta.trim()).filter(etiqueta => etiqueta)
        : [];
    
    const nuevoGasto = {
        descripcion,
        valor,
        fecha,
        etiquetas
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/${usuarioActual}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(nuevoGasto)
        });
        
        if (!response.ok) {
            throw new Error('Error al añadir el gasto');
        }
        
        // Limpiar formulario
        formGasto.reset();
        
        // Recargar la lista de gastos
        cargarGastosUsuario(event);
        
        console.log('Gasto añadido con éxito');
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error al añadir el gasto');
    }
}

// Mostrar gastos en la página
function mostrarGastos(gastos) {
    if (gastos.length === 0) {
        listaGastos.innerHTML = '<p>No hay gastos registrados</p>';
        return;
    }
    
    listaGastos.innerHTML = gastos.map(gasto => `
        <div class="gasto-item" data-id="${gasto.id}">
            <h3>${gasto.descripcion}</h3>
            <p><strong>Valor:</strong> $${gasto.valor.toFixed(2)}</p>
            <p><strong>Fecha:</strong> ${new Date(gasto.fecha).toLocaleDateString()}</p>
            ${gasto.etiquetas && gasto.etiquetas.length > 0 ? `
                <div class="etiquetas">
                    <strong>Etiquetas:</strong>
                    ${gasto.etiquetas.map(etiqueta => 
                        `<span class="etiqueta">${etiqueta}</span>`
                    ).join('')}
                </div>
            ` : ''}
            <button onclick="editarGasto('${gasto.id}')">Editar</button>
            <button class="eliminar" onclick="eliminarGasto('${gasto.id}')">Eliminar</button>
        </div>
    `).join('');
}

// Eliminar gasto
async function eliminarGasto(gastoId) {
    if (!confirm('¿Estás seguro de que quieres eliminar este gasto?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/${usuarioActual}/${gastoId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Error al eliminar el gasto');
        }
        
        // Recargar la lista de gastos
        const event = new Event('submit');
        formUsuario.dispatchEvent(event);
        
        console.log('Gasto eliminado con éxito');
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar el gasto');
    }
}

// Editar gasto (versión simplificada)
async function editarGasto(gastoId) {
    // En una implementación completa, aquí abrirías un formulario de edición
    // Por ahora, usaremos un prompt simple para actualizar la descripción
    
    const nuevaDescripcion = prompt('Nueva descripción:');
    if (nuevaDescripcion === null) return; // Usuario canceló
    
    try {
        // Primero obtenemos el gasto actual para no perder los otros datos
        const response = await fetch(`${API_BASE_URL}/${usuarioActual}`);
        const gastos = await response.json();
        const gasto = gastos.find(g => g.id === gastoId);
        
        if (!gasto) {
            throw new Error('Gasto no encontrado');
        }
        
        // Actualizamos solo la descripción
        const gastoActualizado = {
            ...gasto,
            descripcion: nuevaDescripcion
        };
        
        const updateResponse = await fetch(`${API_BASE_URL}/${usuarioActual}/${gastoId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(gastoActualizado)
        });
        
        if (!updateResponse.ok) {
            throw new Error('Error al actualizar el gasto');
        }
        
        // Recargar la lista de gastos
        const event = new Event('submit');
        formUsuario.dispatchEvent(event);
        
        console.log('Gasto actualizado con éxito');
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error al actualizar el gasto');
    }
}

// Función para formatear fecha (opcional)
function formatearFecha(timestamp) {
    return new Date(timestamp).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}
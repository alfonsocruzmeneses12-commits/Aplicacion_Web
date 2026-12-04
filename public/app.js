const API_URL = '/productos';

// Cargar productos al iniciar la página
document.addEventListener('DOMContentLoaded', () => {
    consultarProductos();

    const formulario = document.getElementById('form-producto');
    formulario.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('producto-id').value;
        if (id) {
            await actualizarProducto();
        } else {
            await guardarProducto();
        }
    });
});

// Mostrar mensajes de éxito o error en la interfaz
function mostrarMensaje(texto, tipo = 'exito') {
    const alerta = document.getElementById('alerta-mensaje');
    alerta.textContent = texto;
    alerta.className = `alerta ${tipo}`;
    alerta.classList.remove('oculto');

    setTimeout(() => {
        alerta.classList.add('oculto');
    }, 4500);
}

// Validar datos del formulario en el cliente
function validarFormularioCliente(datos) {
    if (!datos.nombre.trim() || !datos.categoria.trim() || !datos.marca.trim()) {
        mostrarMensaje('Error: Nombre, categoría y marca son obligatorios y no pueden ser solo espacios.', 'error');
        return false;
    }
    if (datos.precio === '' || isNaN(Number(datos.precio)) || Number(datos.precio) <= 0) {
        mostrarMensaje('Error: El precio debe ser un número válido mayor a 0.', 'error');
        return false;
    }
    const stockNum = Number(datos.stock);
    if (datos.stock === '' || !Number.isInteger(stockNum) || stockNum < 0) {
        mostrarMensaje('Error: El stock debe ser un número entero mayor o igual a 0.', 'error');
        return false;
    }
    return true;
}

// 1. CONSULTAR TODOS LOS PRODUCTOS (GET /productos)
async function consultarProductos() {
    try {
        const respuesta = await fetch(API_URL);
        if (!respuesta.ok) throw new Error('No se pudo obtener la lista de productos.');

        const productos = await respuesta.json();
        renderizarTabla(productos);
        renderizarCatalogo(productos);
        actualizarMetricas(productos);
        document.getElementById('resultado-busqueda').classList.add('oculto');
    } catch (error) {
        mostrarMensaje(error.message, 'error');
    }
}

// 2. BUSCAR UN PRODUCTO POR ID (GET /productos/:id)
async function buscarProductoPorId() {
    const id = document.getElementById('buscar-id').value;
    if (!id || Number(id) <= 0) {
        mostrarMensaje('Por favor ingresa un ID numérico válido.', 'error');
        return;
    }

    try {
        const respuesta = await fetch(`${API_URL}/${id}`);
        const data = await respuesta.json();

        if (!respuesta.ok) {
            document.getElementById('resultado-busqueda').classList.add('oculto');
            mostrarMensaje(data.mensaje || 'Producto no encontrado.', 'error');
            return;
        }

        const contenedor = document.getElementById('resultado-busqueda');
        contenedor.innerHTML = `
            <strong>Producto Encontrado (ID #${data.id}):</strong><br>
            Nombre: ${data.nombre} | Marca: ${data.marca}<br>
            Categoría: ${data.categoria} | Precio: $${Number(data.precio).toFixed(2)} MXN | Stock: ${data.stock} uds.
        `;
        contenedor.classList.remove('oculto');
        mostrarMensaje(`Producto #${data.id} localizado correctamente.`, 'exito');
    } catch (error) {
        mostrarMensaje('Error al conectar con el servidor.', 'error');
    }
}

// 3. REGISTRAR UN NUEVO PRODUCTO (POST /productos)
async function guardarProducto() {
    const producto = obtenerDatosFormulario();
    if (!validarFormularioCliente(producto)) return;

    try {
        const respuesta = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(producto)
        });

        const data = await respuesta.json();
        if (!respuesta.ok) {
            mostrarMensaje(data.mensaje || 'Error al registrar el producto.', 'error');
            return;
        }

        mostrarMensaje(data.mensaje, 'exito');
        limpiarFormulario();
        consultarProductos();
    } catch (error) {
        mostrarMensaje('Error de red al guardar el producto.', 'error');
    }
}

// 4. SELECCIONAR PRODUCTO PARA EDITAR (GET /productos/:id)
async function seleccionarProducto(id) {
    try {
        const respuesta = await fetch(`${API_URL}/${id}`);
        const producto = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(producto.mensaje || 'No se pudo cargar el producto.', 'error');
            return;
        }

        document.getElementById('producto-id').value = producto.id;
        document.getElementById('nombre').value = producto.nombre;
        document.getElementById('categoria').value = producto.categoria;
        document.getElementById('marca').value = producto.marca;
        document.getElementById('precio').value = producto.precio;
        document.getElementById('stock').value = producto.stock;
        document.getElementById('imagen_url').value = producto.imagen_url || '';

        document.getElementById('titulo-formulario').textContent = `Editando Producto #${producto.id}`;
        document.getElementById('btn-guardar').classList.add('oculto');
        document.getElementById('btn-actualizar').classList.remove('oculto');
        document.getElementById('gestion').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        mostrarMensaje('Error al cargar datos del producto.', 'error');
    }
}

// 5. ACTUALIZAR PRODUCTO (PUT /productos/:id)
async function actualizarProducto() {
    const id = document.getElementById('producto-id').value;
    if (!id) return;

    const producto = obtenerDatosFormulario();
    if (!validarFormularioCliente(producto)) return;

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(producto)
        });

        const data = await respuesta.json();
        if (!respuesta.ok) {
            mostrarMensaje(data.mensaje || 'Error al actualizar el producto.', 'error');
            return;
        }

        mostrarMensaje(data.mensaje, 'exito');
        limpiarFormulario();
        consultarProductos();
    } catch (error) {
        mostrarMensaje('Error de red al actualizar el producto.', 'error');
    }
}

// 6. ELIMINAR PRODUCTO (DELETE /productos/:id)
async function eliminarProducto(id, nombre) {
    const confirmar = confirm(`¿Estás seguro de que deseas eliminar el producto "${nombre}" (ID #${id}) del catálogo?`);
    if (!confirmar) return;

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        const data = await respuesta.json();
        if (!respuesta.ok) {
            mostrarMensaje(data.mensaje || 'Error al eliminar el producto.', 'error');
            return;
        }

        mostrarMensaje(data.mensaje, 'exito');
        consultarProductos();
    } catch (error) {
        mostrarMensaje('Error de red al eliminar el producto.', 'error');
    }
}

// Funciones auxiliares de interfaz
function obtenerDatosFormulario() {
    return {
        nombre: document.getElementById('nombre').value,
        categoria: document.getElementById('categoria').value,
        marca: document.getElementById('marca').value,
        precio: document.getElementById('precio').value,
        stock: document.getElementById('stock').value,
        imagen_url: document.getElementById('imagen_url').value
    };
}

function limpiarFormulario() {
    document.getElementById('form-producto').reset();
    document.getElementById('producto-id').value = '';
    document.getElementById('titulo-formulario').textContent = 'Registrar Nuevo Producto';
    document.getElementById('btn-guardar').classList.remove('oculto');
    document.getElementById('btn-actualizar').classList.add('oculto');
}

function renderizarTabla(productos) {
    const tbody = document.getElementById('cuerpo-tabla');
    tbody.innerHTML = '';

    if (productos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No hay productos registrados en la base de datos.</td></tr>';
        return;
    }

    productos.forEach(p => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${p.id}</td>
            <td><strong>${p.nombre}</strong></td>
            <td>${p.categoria}</td>
            <td>${p.marca}</td>
            <td>$${Number(p.precio).toFixed(2)}</td>
            <td>${p.stock} uds.</td>
            <td>
                <button class="btn-editar" onclick="seleccionarProducto(${p.id})">Editar</button>
                <button class="btn-eliminar" onclick="eliminarProducto(${p.id}, '${p.nombre.replace(/'/g, "\\'")}')">Eliminar</button>
            </td>
        `;
        tbody.appendChild(fila);
    });
}

function renderizarCatalogo(productos) {
    const contenedor = document.getElementById('contenedor-productos');
    contenedor.innerHTML = '';

    productos.forEach(p => {
        const card = document.createElement('article');
        card.className = 'tarjeta-producto';
        card.innerHTML = `
            <img src="${p.imagen_url}" alt="${p.nombre}" onerror="this.src='https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=300&q=80'">
            <h3>${p.nombre}</h3>
            <p><small>${p.marca} • ${p.categoria}</small></p>
            <p class="precio">$${Number(p.precio).toFixed(2)} MXN</p>
            <p><small>Disponibles: ${p.stock} unidades</small></p>
            <button class="btn-primario" style="margin-top: 0.6rem;" onclick="comprarProducto(${p.id}, '${p.nombre.replace(/'/g, "\\'")}', ${p.precio})">Comprar</button>
        `;
        contenedor.appendChild(card);
    });
}

async function comprarProducto(id, nombre, precio) {
    try {
        const respuesta = await fetch(`${API_URL}/${id}/comprar`, {
            method: 'PATCH'
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(data.mensaje || 'No se pudo completar la compra.', 'error');
            return;
        }

        mostrarMensaje(`¡Compraste "${nombre}" ($${Number(precio).toFixed(2)} MXN)! Stock descontado.`, 'exito');
        consultarProductos(); // Refresca tarjetas, tabla y métricas en tiempo real
    } catch (error) {
        mostrarMensaje('Error de red al procesar la compra.', 'error');
    }
}

function actualizarMetricas(productos) {
    document.getElementById('total-productos').textContent = productos.length;
    const stockTotal = productos.reduce((acc, item) => acc + Number(item.stock), 0);
    document.getElementById('total-stock').textContent = stockTotal;
}
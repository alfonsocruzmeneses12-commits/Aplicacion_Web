const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const pool = require('./conexion');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares esenciales
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Función auxiliar de validación en el servidor
function validarProducto({ nombre, categoria, marca, precio, stock }) {
    if (
        nombre === undefined || categoria === undefined || marca === undefined ||
        precio === undefined || stock === undefined
    ) {
        return 'Todos los campos son obligatorios (nombre, categoría, marca, precio, stock).';
    }

    if (
        typeof nombre !== 'string' || nombre.trim().length === 0 ||
        typeof categoria !== 'string' || categoria.trim().length === 0 ||
        typeof marca !== 'string' || marca.trim().length === 0
    ) {
        return 'El nombre, la categoría y la marca no deben estar vacíos ni contener solo espacios.';
    }

    const precioNum = Number(precio);
    if (isNaN(precioNum) || precioNum <= 0) {
        return 'El precio debe ser un número válido mayor a $0.00.';
    }

    const stockNum = Number(stock);
    if (!Number.isInteger(stockNum) || stockNum < 0) {
        return 'El stock debe ser un número entero mayor o igual a cero.';
    }

    return null;
}

// 1. CONSULTAR TODOS LOS PRODUCTOS (GET /productos)
app.get('/productos', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM productos ORDER BY id DESC');
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error al consultar productos:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al obtener los productos.' });
    }
});

// 2. CONSULTAR UN PRODUCTO POR ID (GET /productos/:id)
app.get('/productos/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensaje: 'El identificador debe ser un número entero positivo.' });
        }

        const [rows] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ mensaje: `No se encontró ningún producto con el ID ${id}.` });
        }

        res.status(200).json(rows[0]);
    } catch (error) {
        console.error('Error al buscar producto:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al buscar el producto.' });
    }
});

// 3. REGISTRAR UN NUEVO PRODUCTO (POST /productos)
app.post('/productos', async (req, res) => {
    try {
        const { nombre, categoria, marca, precio, stock, imagen_url } = req.body;
        const errorValidacion = validarProducto({ nombre, categoria, marca, precio, stock });

        if (errorValidacion) {
            return res.status(400).json({ mensaje: errorValidacion });
        }

        const imgFinal = (imagen_url && imagen_url.trim().length > 0)
            ? imagen_url.trim()
            : 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=400&q=80';

        const sql = 'INSERT INTO productos (nombre, categoria, marca, precio, stock, imagen_url) VALUES (?, ?, ?, ?, ?, ?)';
        const valores = [nombre.trim(), categoria.trim(), marca.trim(), Number(precio), Number(stock), imgFinal];

        const [resultado] = await pool.query(sql, valores);

        res.status(201).json({
            mensaje: 'Producto registrado exitosamente.',
            id: resultado.insertId,
            producto: {
                id: resultado.insertId,
                nombre: nombre.trim(),
                categoria: categoria.trim(),
                marca: marca.trim(),
                precio: Number(precio),
                stock: Number(stock),
                imagen_url: imgFinal
            }
        });
    } catch (error) {
        console.error('Error al registrar producto:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al registrar el producto.' });
    }
});

// 4. ACTUALIZAR UN PRODUCTO EXISTENTE (PUT /productos/:id)
app.put('/productos/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensaje: 'El identificador debe ser un número entero positivo.' });
        }

        const { nombre, categoria, marca, precio, stock, imagen_url } = req.body;
        const errorValidacion = validarProducto({ nombre, categoria, marca, precio, stock });

        if (errorValidacion) {
            return res.status(400).json({ mensaje: errorValidacion });
        }

        const imgFinal = (imagen_url && imagen_url.trim().length > 0)
            ? imagen_url.trim()
            : 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=400&q=80';

        const sql = 'UPDATE productos SET nombre = ?, categoria = ?, marca = ?, precio = ?, stock = ?, imagen_url = ? WHERE id = ?';
        const valores = [nombre.trim(), categoria.trim(), marca.trim(), Number(precio), Number(stock), imgFinal, id];

        const [resultado] = await pool.query(sql, valores);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: `No se encontró el producto con ID ${id} para actualizar.` });
        }

        res.status(200).json({ mensaje: 'Producto actualizado correctamente.' });
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al actualizar el producto.' });
    }
});

// 5. ELIMINAR UN PRODUCTO (DELETE /productos/:id)
app.delete('/productos/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensaje: 'El identificador debe ser un número entero positivo.' });
        }

        const [resultado] = await pool.query('DELETE FROM productos WHERE id = ?', [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: `No se encontró el producto con ID ${id} para eliminar.` });
        }

        res.status(200).json({ mensaje: 'Producto eliminado del catálogo correctamente.' });
    } catch (error) {
        console.error('Error al eliminar producto:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al eliminar el producto.' });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor TechVolt ejecutándose en http://localhost:${PORT}`);
});

app.patch('/productos/:id/comprar', async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensaje: 'ID de producto inválido.' });
        }

        // Resta 1 al stock únicamente si hay al menos 1 disponible
        const [resultado] = await pool.query(
            'UPDATE productos SET stock = stock - 1 WHERE id = ? AND stock > 0',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(400).json({ mensaje: 'No hay stock disponible para este producto o no existe.' });
        }

        res.status(200).json({ mensaje: 'Compra realizada y stock actualizado en la base de datos.' });
    } catch (error) {
        console.error('Error al procesar compra:', error);
        res.status(500).json({ mensaje: 'Error interno al procesar la compra.' });
    }
});
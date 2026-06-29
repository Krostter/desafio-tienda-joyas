const express = require('express');
const cors = require('cors');
const pool = require('./db'); 


console.log("¿Qué está llegando de db.js?:", pool); 

const app = express();


app.use(cors());
app.use(express.json());


// Requerimiento 3: Middleware de reporte
app.use((req, res, next) => {
    console.log(`Ruta consultada: ${req.method} ${req.url}`);
    next();
});


// Función auxiliar para formatear a HATEOAS
const prepararHATEOAS = (joyas) => {
    const results = joyas.map((j) => {
        return {
            name: j.nombre,
            href: `/joyas/joya/${j.id}`
        };

    });
    const totalJoyas = joyas.length;
    const stockTotal = joyas.reduce((acc, j) => acc + j.stock, 0);
    
    return { totalJoyas, stockTotal, results };
};


// Requerimiento 1 y 4: Ruta GET /joyas (Paginación, Ordenamiento y HATEOAS)
app.get('/joyas', async (req, res) => {
    try {
        const { limits = 10, page = 1, order_by = 'id_ASC' } = req.query;
        const [campo, direccion] = order_by.split('_');
        const offset = (page - 1) * limits;

        const query = `SELECT * FROM inventario ORDER BY ${campo} ${direccion} LIMIT $1 OFFSET $2`;
        const { rows: joyas } = await pool.query(query, [limits, offset]);

        const HATEOAS = prepararHATEOAS(joyas);
        res.json(HATEOAS);
    } catch (error) {
        console.error("Error en la consulta:", error.message);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});


// Requerimiento 2, 4 y 5: Ruta GET /joyas/filtros (Filtros y Consultas Parametrizadas)
app.get('/joyas/filtros', async (req, res) => {
    try {
        const { precio_max, precio_min, categoria, metal } = req.query;
        let filtros = [];
        let values = [];

        const agregarFiltro = (campo, comparador, valor) => {
            values.push(valor);
            const { length } = filtros;
            filtros.push(`${campo} ${comparador} $${length + 1}`);
        };

        if (precio_max) agregarFiltro('precio', '<=', precio_max);
        if (precio_min) agregarFiltro('precio', '>=', precio_min);
        if (categoria) agregarFiltro('categoria', '=', categoria);
        if (metal) agregarFiltro('metal', '=', metal);

        let consulta = 'SELECT * FROM inventario';
        if (filtros.length > 0) {
            consulta += ` WHERE ${filtros.join(' AND ')}`;
        }

        const { rows: joyas } = await pool.query(consulta, values);
        res.json(joyas);
    } catch (error) {
        console.error("Error en la consulta con filtros:", error.message);
        res.status(500).json({ error: 'Error interno del servidor' });
    }

});


app.listen(3000, () => console.log('Servidor encendido en el puerto 3000'));
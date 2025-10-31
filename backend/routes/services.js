const express = require('express');
const { getConnection, sql } = require('../config/database');

const router = express.Router();

// Obtener todos los servicios
router.get('/', async (req, res) => {
    try {
        const pool = await getConnection();
        
        const services = await pool.request()
            .query('SELECT ServiceID, ServiceName, Description, BasePrice FROM Services WHERE IsActive = 1');
        
        const modifications = await pool.request()
            .query('SELECT ModificationID, ModificationName, Description, AdditionalPrice FROM Modifications WHERE IsActive = 1');
        
        res.json({
            services: services.recordset,
            modifications: modifications.recordset
        });
    } catch (error) {
        console.error('Error obteniendo servicios:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

module.exports = router;
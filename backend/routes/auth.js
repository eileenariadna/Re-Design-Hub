const express = require('express');
const bcrypt = require('bcryptjs');
const { getConnection, sql } = require('../config/database');

const router = express.Router();

// Registro de usuario
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, phone, password } = req.body;
        const pool = await getConnection();
        
        // Verificar si el usuario ya existe
        const userCheck = await pool.request()
            .input('email', sql.NVarChar, email)
            .query('SELECT UserID FROM Users WHERE Email = @email');
        
        if (userCheck.recordset.length > 0) {
            return res.status(400).json({ error: 'El usuario ya existe' });
        }
        
        // Hash de la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Insertar nuevo usuario
        const result = await pool.request()
            .input('fullName', sql.NVarChar, fullName)
            .input('email', sql.NVarChar, email)
            .input('phone', sql.NVarChar, phone)
            .input('passwordHash', sql.NVarChar, hashedPassword)
            .query(`
                INSERT INTO Users (FullName, Email, Phone, PasswordHash) 
                OUTPUT INSERTED.UserID
                VALUES (@fullName, @email, @phone, @passwordHash)
            `);
        
        res.status(201).json({ 
            message: 'Usuario registrado exitosamente',
            userId: result.recordset[0].UserID
        });
    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Login de usuario
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const pool = await getConnection();
        
        const result = await pool.request()
            .input('email', sql.NVarChar, email)
            .query('SELECT UserID, FullName, Email, PasswordHash FROM Users WHERE Email = @email AND IsActive = 1');
        
        if (result.recordset.length === 0) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }
        
        const user = result.recordset[0];
        const isValidPassword = await bcrypt.compare(password, user.PasswordHash);
        
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }
        
        res.json({
            message: 'Login exitoso',
            user: {
                id: user.UserID,
                name: user.FullName,
                email: user.Email
            }
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

module.exports = router;
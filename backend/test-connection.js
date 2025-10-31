require('dotenv').config();
const sql = require('mssql');

const config = {
    server: 'redesinghub-sql-server.database.windows.net',
    database: 'redesinghub-db',
    user: 'tilin',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: true,
        trustServerCertificate: false
    }
};

async function testConnection() {
    try {
        console.log('🔌 Probando conexión a Azure SQL...');
        console.log('Servidor:', config.server);
        console.log('Base de datos:', config.database);
        console.log('Usuario:', config.user);
        
        const pool = await sql.connect(config);
        console.log('✅ ¡Conexión exitosa a Azure SQL!');
        
        // Probar si las tablas existen
        const result = await pool.request().query(`
            SELECT COUNT(*) as tableCount 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_TYPE = 'BASE TABLE'
        `);
        console.log(`📊 Tablas en la base de datos: ${result.recordset[0].tableCount}`);
        
        await pool.close();
        return true;
    } catch (error) {
        console.error('❌ Error de conexión:', error.message);
        console.log('🔍 Posibles causas:');
        console.log('1. Contraseña incorrecta en .env');
        console.log('2. Servidor no existe o nombre incorrecto');
        console.log('3. Firewall de Azure no configurado');
        console.log('4. Base de datos no existe');
        return false;
    }
}

testConnection();
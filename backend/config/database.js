const sql = require('mssql');

const dbConfig = {
    server: 'redesinghub-sql-server.database.windows.net',
    database: 'redesinghub-db',
    user: 'tilin',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: true,
        trustServerCertificate: false
    }
};

let pool;

const getConnection = async () => {
    try {
        if (pool) {
            return pool;
        }
        pool = await sql.connect(dbConfig);
        console.log('Conectado a Azure SQL Database');
        return pool;
    } catch (error) {
        console.error('Error de conexión a la base de datos:', error);
        throw error;
    }
};

module.exports = {
    sql,
    getConnection
};
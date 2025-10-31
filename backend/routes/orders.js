const express = require('express');
const { getConnection, sql } = require('../config/database');

const orderRoutes = (upload) => {
  const router = express.Router();

  // Crear nuevo pedido con archivo
  router.post('/create', upload.single('designFile'), async (req, res) => {
    try {
      const { userId, services, modifications, specialInstructions, totalAmount } = req.body;
      const fileName = req.file ? req.file.filename : null;
      const originalName = req.file ? req.file.originalname : null;

      const pool = await getConnection();
      
      const transaction = new sql.Transaction(pool);
      
      try {
        await transaction.begin();
        
        // Insertar orden principal
        const orderResult = await transaction.request()
          .input('userId', sql.Int, userId)
          .input('totalAmount', sql.Decimal(10,2), totalAmount)
          .input('specialInstructions', sql.NVarChar, specialInstructions)
          .input('fileName', sql.NVarChar, fileName)
          .input('originalName', sql.NVarChar, originalName)
          .query(`
              INSERT INTO Orders (UserID, TotalAmount, SpecialInstructions, FileName, OriginalFileName) 
              OUTPUT INSERTED.OrderID
              VALUES (@userId, @totalAmount, @specialInstructions, @fileName, @originalName)
          `);
        
        const orderId = orderResult.recordset[0].OrderID;
        
        // Insertar servicios seleccionados
        const servicesArray = JSON.parse(services);
        for (const service of servicesArray) {
          await transaction.request()
            .input('orderId', sql.Int, orderId)
            .input('serviceId', sql.Int, service.id)
            .input('price', sql.Decimal(10,2), service.price)
            .query(`
                INSERT INTO OrderServices (OrderID, ServiceID, Price) 
                VALUES (@orderId, @serviceId, @price)
            `);
        }
        
        // Insertar modificaciones seleccionadas
        const modificationsArray = JSON.parse(modifications);
        for (const modification of modificationsArray) {
          await transaction.request()
            .input('orderId', sql.Int, orderId)
            .input('modificationId', sql.Int, modification.id)
            .input('price', sql.Decimal(10,2), modification.price)
            .query(`
                INSERT INTO OrderModifications (OrderID, ModificationID, Price) 
                VALUES (@orderId, @modificationId, @price)
            `);
        }
        
        await transaction.commit();
        
        res.status(201).json({ 
          success: true,
          message: 'Pedido creado exitosamente',
          orderId: orderId
        });
        
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
      
    } catch (error) {
      console.error('Error creando pedido:', error);
      res.status(500).json({ 
        success: false,
        error: 'Error interno del servidor' 
      });
    }
  });

  // Obtener pedidos de usuario
  router.get('/user/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const pool = await getConnection();
      
      const result = await pool.request()
        .input('userId', sql.Int, userId)
        .query(`
            SELECT 
              o.OrderID, 
              o.OrderDate, 
              o.TotalAmount, 
              o.Status, 
              o.OriginalFileName as FileName,
              o.SpecialInstructions,
              STRING_AGG(s.ServiceName, ', ') as Services,
              STRING_AGG(m.ModificationName, ', ') as Modifications
            FROM Orders o
            LEFT JOIN OrderServices os ON o.OrderID = os.OrderID
            LEFT JOIN Services s ON os.ServiceID = s.ServiceID
            LEFT JOIN OrderModifications om ON o.OrderID = om.OrderID
            LEFT JOIN Modifications m ON om.ModificationID = m.ModificationID
            WHERE o.UserID = @userId
            GROUP BY o.OrderID, o.OrderDate, o.TotalAmount, o.Status, o.OriginalFileName, o.SpecialInstructions
            ORDER BY o.OrderDate DESC
        `);
      
      res.json({
        success: true,
        orders: result.recordset
      });
    } catch (error) {
      console.error('Error obteniendo pedidos:', error);
      res.status(500).json({ 
        success: false,
        error: 'Error interno del servidor' 
      });
    }
  });

  return router;
};

module.exports = orderRoutes;
-- Crear la base de datos (esto se hace automáticamente en Azure)
-- Conectar a la base de datos redesignhub-db

-- Tabla de Usuarios
CREATE TABLE Users (
    UserID INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) UNIQUE NOT NULL,
    Phone NVARCHAR(20),
    PasswordHash NVARCHAR(255) NOT NULL,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    IsActive BIT DEFAULT 1
);

-- Tabla de Servicios/Catálogo
CREATE TABLE Services (
    ServiceID INT IDENTITY(1,1) PRIMARY KEY,
    ServiceName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500),
    BasePrice DECIMAL(10,2) NOT NULL,
    IsActive BIT DEFAULT 1
);

-- Tabla de Modificaciones
CREATE TABLE Modifications (
    ModificationID INT IDENTITY(1,1) PRIMARY KEY,
    ModificationName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500),
    AdditionalPrice DECIMAL(10,2) NOT NULL,
    IsActive BIT DEFAULT 1
);

-- Tabla de Pedidos
CREATE TABLE Orders (
    OrderID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT FOREIGN KEY REFERENCES Users(UserID),
    OrderDate DATETIME2 DEFAULT GETDATE(),
    TotalAmount DECIMAL(10,2) NOT NULL,
    Status NVARCHAR(50) DEFAULT 'Pending',
    SpecialInstructions NVARCHAR(1000),
    FileName NVARCHAR(255),
    FilePath NVARCHAR(500),
    CONSTRAINT CHK_Status CHECK (Status IN ('Pending', 'In Progress', 'Completed', 'Cancelled'))
);

-- Tabla de Detalles de Pedido (Servicios seleccionados)
CREATE TABLE OrderServices (
    OrderServiceID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT FOREIGN KEY REFERENCES Orders(OrderID),
    ServiceID INT FOREIGN KEY REFERENCES Services(ServiceID),
    Quantity INT DEFAULT 1,
    Price DECIMAL(10,2) NOT NULL
);

-- Tabla de Modificaciones de Pedido
CREATE TABLE OrderModifications (
    OrderModificationID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT FOREIGN KEY REFERENCES Orders(OrderID),
    ModificationID INT FOREIGN KEY REFERENCES Modifications(ModificationID),
    Price DECIMAL(10,2) NOT NULL
);

-- Insertar datos de servicios
INSERT INTO Services (ServiceName, Description, BasePrice) VALUES
('Mejora Básica', 'Mejora de resolución y corrección básica de colores', 15000.00),
('Modificación Estándar', 'Incluye todo del plan básico más cambio de colores completo', 25000.00),
('Diseño Premium', 'Elementos gráficos adicionales y efectos avanzados', 45000.00),
('Diseño Completo', 'Diseño desde cero con consultoría personalizada', 75000.00);

-- Insertar modificaciones disponibles
INSERT INTO Modifications (ModificationName, Description, AdditionalPrice) VALUES
('Mejora de resolución', 'Optimización de resolución para calidad profesional', 5000.00),
('Cambio de colores', 'Ajuste completo de colores según preferencias', 8000.00),
('Agregar texto', 'Inclusión de texto personalizado en el diseño', 10000.00),
('Elementos gráficos adicionales', 'Adición de logos y elementos gráficos', 12000.00),
('Efectos especiales', 'Aplicación de efectos y filtros avanzados', 6000.00),
('Conversión de formato', 'Conversión entre diferentes formatos de archivo', 4000.00);
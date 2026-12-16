-- =====================================================================
-- Bases de Datos II - Unidad 1: SQL avanzado y optimización de consultas
-- Base de datos de práctica: "Distribuidora Sinú" (caso ficticio)
-- Probado en PostgreSQL 18. Compatible con MySQL 8.4 y SQLite 3.39+
-- (excepto FULL JOIN en MySQL, que se simula con UNION).
-- =====================================================================

DROP TABLE IF EXISTS detalle_pedido;
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS clientes;
DROP TABLE IF EXISTS empleados;

CREATE TABLE categorias (
    id_categoria  INTEGER PRIMARY KEY,
    nombre        VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE productos (
    id_producto   INTEGER PRIMARY KEY,
    nombre        VARCHAR(80) NOT NULL,
    id_categoria  INTEGER REFERENCES categorias(id_categoria),  -- admite NULL a propósito
    precio        NUMERIC(12,2) NOT NULL CHECK (precio > 0),
    stock         INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE clientes (
    id_cliente    INTEGER PRIMARY KEY,
    nombre        VARCHAR(80) NOT NULL,
    ciudad        VARCHAR(50) NOT NULL,
    email         VARCHAR(100) UNIQUE
);

CREATE TABLE empleados (
    id_empleado   INTEGER PRIMARY KEY,
    nombre        VARCHAR(80) NOT NULL,
    cargo         VARCHAR(50) NOT NULL,
    id_jefe       INTEGER REFERENCES empleados(id_empleado),   -- relación recursiva
    salario       NUMERIC(12,2) NOT NULL
);

CREATE TABLE pedidos (
    id_pedido     INTEGER PRIMARY KEY,
    id_cliente    INTEGER NOT NULL REFERENCES clientes(id_cliente),
    id_empleado   INTEGER NOT NULL REFERENCES empleados(id_empleado),
    fecha         DATE NOT NULL,
    estado        VARCHAR(20) NOT NULL
);

CREATE TABLE detalle_pedido (
    id_pedido       INTEGER NOT NULL REFERENCES pedidos(id_pedido),
    id_producto     INTEGER NOT NULL REFERENCES productos(id_producto),
    cantidad        INTEGER NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(12,2) NOT NULL,
    PRIMARY KEY (id_pedido, id_producto)
);

INSERT INTO categorias VALUES
 (1,'Lácteos'),(2,'Granos'),(3,'Bebidas'),(4,'Aseo'),(5,'Mascotas');

INSERT INTO productos VALUES
 (1,'Queso costeño 1 kg',1,22000,40),
 (2,'Suero atollabuey 500 g',1,9500,60),
 (3,'Arroz 5 kg',2,24500,80),
 (4,'Fríjol cargamanto 1 kg',2,12800,35),
 (5,'Café molido 500 g',3,18900,50),
 (6,'Gaseosa 1.5 L',3,5200,120),
 (7,'Jabón en barra x3',4,7600,70),
 (8,'Detergente 2 kg',4,21000,25),
 (9,'Panela x4',2,8400,90),
 (10,'Vela aromática',NULL,6500,15);

INSERT INTO clientes VALUES
 (1,'Tienda La Esquina','Montería','esquina@correo.co'),
 (2,'Minimercado El Sinú','Montería','elsinu@correo.co'),
 (3,'Autoservicio Cereté','Cereté','cerete@correo.co'),
 (4,'Granero San Pelayo','San Pelayo','sanpelayo@correo.co'),
 (5,'Tienda Doña Ana','Lorica','donaana@correo.co'),
 (6,'Supermercado Sahagún','Sahagún','sahagun@correo.co'),
 (7,'Tienda El Porvenir','Montería',NULL);

INSERT INTO empleados VALUES
 (1,'Laura Petro','Gerente',NULL,9500000),
 (2,'Andrés Díaz','Jefe de ventas',1,5200000),
 (3,'Camila Ríos','Vendedora',2,2600000),
 (4,'Jorge Lara','Vendedor',2,2450000),
 (5,'Sofía Mendoza','Vendedora',2,2500000),
 (6,'Mario Ortega','Auxiliar de bodega',1,1900000);

INSERT INTO pedidos VALUES
 (101,1,3,'2026-02-03','Entregado'),
 (102,2,3,'2026-02-05','Entregado'),
 (103,1,4,'2026-02-10','Entregado'),
 (104,3,5,'2026-02-14','Entregado'),
 (105,4,4,'2026-03-01','Entregado'),
 (106,2,5,'2026-03-04','Entregado'),
 (107,3,3,'2026-03-09','Cancelado'),
 (108,1,5,'2026-03-15','Pendiente'),
 (109,5,4,'2026-03-20','Entregado'),
 (110,2,3,'2026-03-28','Pendiente');

INSERT INTO detalle_pedido VALUES
 (101,1,5,22000),(101,3,10,24500),(101,6,24,5200),
 (102,2,8,9500),(102,5,6,18900),
 (103,3,15,24500),(103,9,20,8400),
 (104,7,12,7600),(104,8,4,21000),(104,6,36,5200),
 (105,1,3,22000),(105,4,10,12800),
 (106,5,10,18900),(106,3,8,24500),(106,2,10,9500),
 (107,8,6,21000),
 (108,6,48,5200),(108,9,10,8400),
 (109,1,4,22000),(109,7,6,7600),
 (110,4,5,12800),(110,3,6,24500);

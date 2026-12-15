-- =====================================================================
-- Laboratorio de índices · Bases de Datos II · Unidad 1 · Tema 4
-- Crea la tabla ventas_historico con un millón de filas aleatorias.
-- Probado en PostgreSQL 18. Tarda unos pocos segundos.
-- Como los datos son aleatorios, tus tiempos serán parecidos, no idénticos.
-- =====================================================================

SELECT setseed(0.42);   -- semilla para obtener datos reproducibles

CREATE TABLE ventas_historico AS
SELECT g AS id_venta,
       1 + floor(random() * 5000)::int                 AS id_cliente,
       DATE '2022-01-01' + floor(random() * 1460)::int AS fecha,
       1 + floor(random() * 10)::int                   AS id_producto,
       1 + floor(random() * 50)::int                   AS cantidad,
       round((5000 + random() * 95000)::numeric, 2)    AS valor
FROM generate_series(1, 1000000) AS g;

ALTER TABLE ventas_historico ADD PRIMARY KEY (id_venta);

ANALYZE ventas_historico;   -- actualiza las estadísticas

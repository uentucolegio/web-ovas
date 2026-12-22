-- =====================================================================
-- Bases de Datos II - Unidad 3: roles, permisos y seguridad por filas
-- Base de datos de práctica: "Distribuidora Sinú" (caso ficticio)
-- Ejecútalo DESPUÉS de bd_distribuidora_sinu_u3.sql, en la misma base y
-- con un superusuario (por ejemplo, postgres). Probado en PostgreSQL 15.
-- Los roles son de todo el servidor: úsalo solo en tu equipo de práctica.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Roles de grupo (cargos) y usuarios (personas)
-- ---------------------------------------------------------------------
-- Si un rol ya existe, se conserva. Los usuarios no tienen contraseña:
-- pruébalos con SET ROLE y vuelve al tuyo con RESET ROLE.
-- El usuario de Sofía lo creas tú, como pide el reto.
DO $$
DECLARE
    r TEXT;
BEGIN
    FOREACH r IN ARRAY ARRAY['rol_vendedor','rol_bodega','rol_gerencia','rol_auditor'] LOOP
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
            EXECUTE format('CREATE ROLE %I NOLOGIN', r);
        END IF;
    END LOOP;
    FOREACH r IN ARRAY ARRAY['laura','andres','camila','jorge','mario'] LOOP
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
            EXECUTE format('CREATE ROLE %I LOGIN', r);
        END IF;
    END LOOP;
END;
$$;

GRANT rol_vendedor TO camila, jorge;
GRANT rol_bodega   TO mario;
GRANT rol_gerencia TO laura;
GRANT rol_auditor  TO andres;

-- ---------------------------------------------------------------------
-- 2. Permisos de cada cargo
-- ---------------------------------------------------------------------
GRANT USAGE ON SCHEMA public
  TO rol_vendedor, rol_bodega, rol_gerencia, rol_auditor;

GRANT SELECT ON productos, categorias, clientes TO rol_vendedor;
GRANT SELECT, INSERT ON pedidos, detalle_pedido TO rol_vendedor;
GRANT SELECT (id_empleado, nombre, cargo, id_jefe) ON empleados TO rol_vendedor;

GRANT SELECT, UPDATE (stock) ON productos TO rol_bodega;
GRANT SELECT ON pedidos, detalle_pedido TO rol_bodega;
GRANT SELECT (id_empleado, nombre, cargo, id_jefe) ON empleados TO rol_bodega;

GRANT SELECT ON ALL TABLES IN SCHEMA public TO rol_gerencia;

GRANT SELECT ON auditoria, historial_precios TO rol_auditor;

-- ---------------------------------------------------------------------
-- 3. Funciones que se ejecutan con los permisos de su propietario
-- ---------------------------------------------------------------------
-- Traduce el usuario de la base a su número de empleado
CREATE OR REPLACE FUNCTION fn_id_empleado_de(p_usuario TEXT)
RETURNS INTEGER
LANGUAGE sql STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT id_empleado FROM empleados WHERE usuario_bd = p_usuario;
$$;

-- Total vendido por vendedor en un mes, sin pedidos cancelados
CREATE OR REPLACE FUNCTION fn_resumen_ventas_mes(p_anio INT, p_mes INT)
RETURNS TABLE (vendedor VARCHAR, total NUMERIC)
LANGUAGE sql STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT e.nombre, SUM(d.cantidad * d.precio_unitario)
    FROM pedidos p
    JOIN empleados e      ON e.id_empleado = p.id_empleado
    JOIN detalle_pedido d ON d.id_pedido = p.id_pedido
    WHERE p.estado <> 'Cancelado'
      AND p.fecha >= make_date(p_anio, p_mes, 1)
      AND p.fecha <  make_date(p_anio, p_mes, 1) + INTERVAL '1 month'
    GROUP BY e.id_empleado, e.nombre;
$$;

REVOKE EXECUTE ON FUNCTION fn_resumen_ventas_mes(INT, INT) FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION fn_resumen_ventas_mes(INT, INT) TO rol_auditor;

-- ---------------------------------------------------------------------
-- 4. Seguridad por filas en pedidos
-- ---------------------------------------------------------------------
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_vendedor_sus_pedidos ON pedidos;
CREATE POLICY pol_vendedor_sus_pedidos
ON pedidos FOR ALL TO rol_vendedor
USING (id_empleado = fn_id_empleado_de(current_user))
WITH CHECK (id_empleado = fn_id_empleado_de(current_user));

DROP POLICY IF EXISTS pol_gerencia_todo ON pedidos;
CREATE POLICY pol_gerencia_todo
ON pedidos FOR SELECT TO rol_gerencia
USING (true);

DROP POLICY IF EXISTS pol_bodega_ver ON pedidos;
CREATE POLICY pol_bodega_ver
ON pedidos FOR SELECT TO rol_bodega
USING (true);

-- detalle_pedido y contactos quedan sin seguridad por filas:
-- encontrarlo y corregirlo es parte de tus actividades.

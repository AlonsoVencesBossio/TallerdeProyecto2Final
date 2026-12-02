# G_Punto29

Sistema web Flask para inventario, pedidos, checklist, arqueo de caja y registro administrativo de transacciones.

## Despliegue

- Compatible con Render y Railway mediante `gunicorn`.
- Usa PostgreSQL en produccion a traves de `DATABASE_URL` (Supabase u otro proveedor).
- Para configurar Render con Supabase, sigue [DEPLOY_RENDER_SUPABASE.md](./DEPLOY_RENDER_SUPABASE.md).
- La base se inicializa desde cero al arrancar si no existe estructura.

## Requisitos de entorno

- `SECRET_KEY`
- `DATABASE_URL`
- `FLASK_DEBUG=0`

## Alta de productos en PostgreSQL

El formulario de Inventario envía `POST /inventario` con `action=create_product`.
El servidor valida los campos y usa SQLAlchemy, que enlaza los valores como
parámetros al insertar en `productos` y crear el stock inicial.

Consulta parametrizada equivalente para Psycopg:

```sql
INSERT INTO productos
    (id_producto, nombre_producto, id_area, area, subarea, unidad, costo_unitario, estado)
VALUES
    (%(id_producto)s, %(nombre_producto)s,
     NULLIF(lower(trim(%(area)s)), ''), NULLIF(lower(trim(%(area)s)), ''),
     NULLIF(lower(trim(%(subarea)s)), ''), NULLIF(trim(%(unidad)s), ''),
     %(costo_unitario)s, %(estado)s)
RETURNING id_producto, nombre_producto, id_area, area, subarea, unidad, costo_unitario, estado;
```

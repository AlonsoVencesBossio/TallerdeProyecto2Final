# Despliegue en Render con Supabase

## Servicio web de Render

Conecta el servicio de Render con el repositorio
`AlonsoVencesBossio/TallerdeProyecto2Final`, rama `main`, y configura:

- Runtime: Python
- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn --bind 0.0.0.0:$PORT --worker-class gthread --threads 8 --timeout 60 app:app`
- Health check path: `/health`

El archivo `.python-version` fija Python 3.12, compatible con las dependencias del
proyecto. El `Procfile` contiene el mismo comando de inicio para plataformas que
lo utilizan automáticamente.

## Variables de entorno de Render

En **Environment** del servicio, agrega:

- `SECRET_KEY`: genera un valor aleatorio largo y privado desde Render.
- `DATABASE_URL`: cadena de conexión PostgreSQL de Supabase.
- `FLASK_DEBUG`: `0`.

No agregues estas credenciales al repositorio, a archivos `.env` versionados ni a
la configuración del frontend.

## Conexión con Supabase

1. Abre el proyecto de Supabase y selecciona **Connect**.
2. Elige el método **Session pooler** y copia la cadena PostgreSQL.
3. Sustituye el marcador de contraseña por la contraseña de la base de datos.
   Si contiene caracteres reservados como `@`, `#`, `?`, `/` o espacios,
   codifícalos para URL antes de guardar la cadena.
4. Guarda la cadena completa como `DATABASE_URL` en el entorno de Render y
   vuelve a desplegar.

Render usa una red IPv4; por eso se recomienda el pooler de sesión de Supabase
en vez de una conexión directa que dependa de IPv6. Usa la cadena del pooler tal
cual la entrega Supabase: no inventes el host, el usuario ni el puerto. La
aplicación convierte los esquemas `postgres://` y `postgresql://` al controlador
`psycopg` incluido en `requirements.txt`.

No uses la clave `service_role` de Supabase como `DATABASE_URL`; esta variable
debe contener la cadena PostgreSQL con el usuario y contraseña de la base.

## Comprobación

Cuando termine el despliegue, Render debe marcar el servicio como saludable en
`/health`. Ese endpoint comprueba que la aplicación puede consultar la base de
datos. En el primer inicio, la aplicación crea las tablas que faltan.

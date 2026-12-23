# Wom_Ray

Entrenamiento para embarazadas y entrenamiento funcional y personal con Dunia.

Está en pruebas. Las personas que aparecen son inventadas: no metas datos de salud reales todavía.

## Qué hay publicado

El enlace abre la entrada: correo y contraseña, y un botón para registrarse con un código. Según la cuenta, se ve un panel u otro:

- **Cliente:** su plan, sus informes y sus mensajes.
- **Entrenadora:** sus clientes, los códigos y los planes.
- **Administración:** todo lo anterior, más cuentas, ejercicios, fichas y registro de cambios.

| Archivo | Qué es |
|---|---|
| `index.html` | La entrada y los tres paneles |
| `area.html` | Redirige la dirección antigua |
| `comun/` | Estilos y código |

La web pública está en trabajo y no se publica. Vive en la carpeta `web/`, solo en local.

## Base de datos

Usa [Supabase](https://supabase.com), con los servidores en París.

| Carpeta | Qué hay |
|---|---|
| `supabase/migrations/` | Tablas, permisos y funciones, en orden |
| `supabase/functions/alta/` | Crea la cuenta si el código es válido |
| `supabase/functions/baja/` | Borra la cuenta y todos sus datos |
| `supabase/functions/admin/` | Contraseñas, correos, bloqueos y borrados. Solo administración |
| `comun/config.js` | Dirección del proyecto y clave pública |

La clave de `config.js` es pública a propósito. Lo que protege los datos son las reglas de la base de datos: cada cliente ve solo lo suyo, la entrenadora ve a todos sus clientes y administración lo ve y lo cambia todo.

## Al publicar cambios

Sube el número de `?v=` en `index.html`. Así los navegadores no mezclan archivos viejos y nuevos.

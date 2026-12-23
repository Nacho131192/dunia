# Wom_Ray

Web de entrenamiento para embarazadas y entrenamiento funcional y personal.

Está en pruebas. Las personas que aparecen son inventadas: no metas datos de salud reales todavía.

## Cómo verla

Abre `index.html` en el navegador. No hay que instalar nada.

- **La web** (`index.html`): lo que ve cualquiera que entra.
- **Área privada** (`area.html`): con cuenta y base de datos. Para registrarse hace falta un código que crea la entrenadora.
- **Administración**: la misma `area.html`, si la cuenta es de administración. Lleva cuentas, textos de la web, ejercicios, fichas y registro de cambios.
- **Demostración** (`demo.html`): el área privada sin cuenta, con datos de ejemplo que vuelven a su sitio al recargar.

| Carpeta | Qué hay |
|---|---|
| `comun/` | Estilos y código de la web y del área privada |
| `maquetas/index.html` | Página de trabajo para comparar las propuestas de diseño |
| `maquetas/a-pista/`, `b-programa/`, `c-patio/` | Las tres propuestas de las que sale |
| `maquetas/definitiva/` | Solo redirige las direcciones antiguas a las nuevas |

En la demostración, el desplegable «Ver como» cambia entre clientes y el panel de Dunia. Al recargar, todo vuelve a los datos de ejemplo.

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

Sube el número de `?v=` en `index.html`, `area.html` y `demo.html`. Así los navegadores no mezclan archivos viejos y nuevos.

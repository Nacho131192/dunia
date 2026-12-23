# Wom_Ray

Entrenamiento para embarazadas y entrenamiento funcional y personal con Dunia.

Está en pruebas. Las personas que aparecen son inventadas: no metas datos de salud reales todavía.

## Qué hay publicado

El enlace abre la web de Dunia. Arriba, «Entrar» y «Tengo un código» llevan al área privada: correo y contraseña, o registro con un código. Según la cuenta, se ve un panel u otro:

- **Cliente:** su plan, sus informes y sus mensajes.
- **Entrenadora:** sus clientes, los códigos y los planes.
- **Administración:** todo lo anterior, más cuentas, ejercicios, fichas y registro de cambios.

| Archivo | Qué es |
|---|---|
| `index.html` | La web pública |
| `area.html` | La entrada y los tres paneles |
| `comun/web.css`, `comun/web.js` | Estilos de la web, reserva de llamada y textos |
| Resto de `comun/` | Estilos y código de los paneles |

Los textos, los precios, las horas de llamada y la foto de Dunia se cambian desde el panel de administración, en «Web». Lo que está vacío no sale en la página.

Las fotos están en `fotos/`, cada una en varios tamaños. Son gratuitas, de [Pexels](https://www.pexels.com/es-es/license/): su licencia deja usarlas y modificarlas sin citar la fuente, pero no dar a entender que quien sale recomienda el servicio. Son modelos, no clientas.

| Foto | Original |
|---|---|
| `equilibrio` | https://www.pexels.com/photo/7155394/ |
| `pelota` | https://www.pexels.com/photo/7155536/ |
| `zancada` | https://www.pexels.com/photo/8032831/ |
| `portatil` | https://www.pexels.com/photo/7155110/ |

La carpeta `web/` guarda propuestas anteriores y no se publica.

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

Sube el número de `?v=` en `index.html` y en `area.html`. Así los navegadores no mezclan archivos viejos y nuevos.

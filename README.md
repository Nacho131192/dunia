# Wom_Ray

Maqueta navegable de una web de entrenamiento para embarazadas y entrenamiento funcional y personal.

Está en pruebas. Las personas que aparecen son inventadas: no metas datos de salud reales todavía.

## Cómo verla

Abre `index.html` en el navegador. No hay que instalar nada.

- **Demostración** (`maquetas/definitiva/demo.html`): sin cuenta, con datos de ejemplo que vuelven a su sitio al recargar.
- **De verdad** (`maquetas/definitiva/area.html`): con cuenta y base de datos. Para registrarse hace falta un código que crea la entrenadora.

| Carpeta | Qué hay |
|---|---|
| `maquetas/index.html` | Presentación, con botones para cambiar de versión, pantalla y tamaño |
| `maquetas/definitiva/` | La versión elegida: web y área privada |
| `maquetas/a-pista/`, `b-programa/`, `c-patio/` | Las tres propuestas de las que sale |
| `maquetas/comun/` | Piezas compartidas: figuras de ejercicio, área privada, datos de ejemplo |

En el área privada, el desplegable «Ver como» cambia entre clientes y el panel de Dunia. Al recargar, todo vuelve a los datos de ejemplo.

## Base de datos

Usa [Supabase](https://supabase.com), con los servidores en París.

| Carpeta | Qué hay |
|---|---|
| `supabase/migrations/` | Tablas, permisos y funciones, en orden |
| `supabase/functions/alta/` | Crea la cuenta si el código es válido |
| `supabase/functions/baja/` | Borra la cuenta y todos sus datos |
| `maquetas/comun/config.js` | Dirección del proyecto y clave pública |

La clave de `config.js` es pública a propósito. Lo que protege los datos son las reglas de la base de datos: cada cliente ve solo lo suyo y la entrenadora lo ve todo.

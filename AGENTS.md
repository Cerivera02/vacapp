<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Vacapp — convenciones de UI

- **Todo por componentes** en la medida de lo posible: reutilizar layouts, navbars, formularios y bloques visuales en lugar de copiar JSX entre páginas.
- **Barra de navegación**: vive en componentes dedicados (p. ej. `components/layout/`). En **vista móvil** el menú debe ser **hamburguesa** (panel desplegable u overlay accesible).
- Regla detallada para el asistente: `.cursor/rules/vacapp-components.mdc`.

### Layouts y roles (super admin / admin / ganadero)

- El **route group** `(dashboard)` envuelve `/dashboard` con un **layout compartido** (navbar + contenedor): un solo sitio para el marco visual.
- **Separar por rol** no obliga a tres layouts distintos: lo habitual es **rutas bajo** `/dashboard/...` (ej. `ganadero/vacas`, `admin/...`) y comprobar rol con `requireRoles` en la página o en un **layout hijo** solo en esa carpeta.
- Usa un **layout anidado** distinto por rol solo si el menú lateral o la estructura cambian mucho; si solo cambia el contenido, basta con una ruta y condicionales o subpáginas.

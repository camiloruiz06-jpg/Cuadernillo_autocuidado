# Cuadernillo de autocuidado

Página web del cuadernillo de autocuidado creado por Isaac Paguana.

- `index.html`: la página (estilos, animaciones y lógica).
- `isaac.jpg`: foto del creador.
- `grupo.jpg`: foto del grupo en Barranquilla.
- `api/`: funciones de Vercel para los mensajes de la comunidad y la moderación.
  - `GET /api/data`: consejos, mensajes aprobados y presentación del creador.
  - `POST /api/enviar`: los visitantes envían consejos o experiencias (sin cuenta). Máximo 5 por hora por persona.
  - `POST /api/admin`: moderación, protegida con contraseña.

## Desplegar en Vercel

1. En Vercel: **Add New → Project** e importa este repositorio (sin cambiar nada de la configuración).
2. En el proyecto: **Storage → Create Database → Upstash for Redis** (plan gratuito) y conéctalo al proyecto. Esto crea las variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`.
3. En **Settings → Environment Variables** añade `ADMIN_PASSWORD` con la contraseña de moderación (mínimo 6 caracteres).
4. **Deployments → Redeploy** para que tome las variables.

## Moderar

Al final de la página, en el pie, está **Acceso de moderación**. Con la contraseña aparecen:
- el panel para aprobar o descartar mensajes y retirar los publicados,
- los botones para añadir, editar y borrar consejos,
- el editor de la biografía y la labor social de Isaac.

Las fotos de ambiente de Barranquilla son de Unsplash (licencia libre).

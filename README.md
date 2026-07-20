# Menú Digital + Panel de Administración

Proyecto Next.js con Supabase. Tiene dos partes:

- **`/`** — el menú público que ven tus clientes (productos, filtros, combos).
- **`/admin`** — el panel privado donde administrás todo (requiere login).

---

## 1. Crear el proyecto en Supabase

1. Entrá a [supabase.com](https://supabase.com) y creá una cuenta (gratis).
2. Creá un **New Project**. Elegí una contraseña para la base y guardala.
3. Esperá ~2 minutos a que el proyecto termine de aprovisionarse.

## 2. Cargar el esquema de base de datos

1. En el panel de Supabase, ir a **SQL Editor** (ícono de la izquierda).
2. Abrir el archivo `supabase/schema.sql` de este proyecto, copiar todo el contenido.
3. Pegarlo en el SQL Editor y darle **Run**.

Esto crea las tablas (`products`, `combos`, `categories`, `tags`, etc.), las reglas de seguridad (lectura pública, escritura solo para usuarios logueados), el bucket de imágenes, y carga categorías/etiquetas de ejemplo.

## 3. Crear tu usuario de administrador

1. En Supabase, ir a **Authentication > Users**.
2. Click en **Add user > Create new user**.
3. Poné tu email y una contraseña. Confirmá el email manualmente con el switch que aparece (o desactivá la confirmación por email en **Authentication > Settings**).

Con ese email y contraseña vas a entrar a `/admin/login`.

## 4. Conectar las variables de entorno

1. En Supabase, ir a **Settings > API**.
2. Copiar **Project URL** y la key **anon public**.
3. En este proyecto, renombrar `.env.local.example` a `.env.local` y completar:

```
NEXT_PUBLIC_SUPABASE_URL=https://coullezzmxdxxgozyrvg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNvdWxsZXp6bXhkeHhnb3p5cnZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ1ODQxMjgsImV4cCI6MjEwMDE2MDEyOH0.lke-hn-ygBsB_tsx7WSfAFf37b2CObKTCt__v4xi4TY
```

## 5. Correr el proyecto localmente

```bash
npm install
npm run dev
```

- Menú público: `http://localhost:3000`
- Panel admin: `http://localhost:3000/admin` (te va a pedir login)

## 6. Deploy a Vercel

1. Subí este proyecto a un repo de GitHub.
2. Entrá a [vercel.com](https://vercel.com), **New Project**, importá el repo.
3. En **Environment Variables**, agregá las mismas dos variables del paso 4.
4. Deploy.

---

## Cómo usar el panel admin

- **Productos**: crear, editar, ocultar (desmarcando "Visible en el menú") o eliminar. Cada producto puede tener categoría, etiquetas (Dulce, Salado, Frío, etc.), foto y marca de "Destacado".
- **Combos y promos**: armás un combo eligiendo productos existentes y poniéndole un precio propio (puede ser distinto a la suma de los productos sueltos).
- Las **categorías** y **etiquetas** se administran directamente en Supabase (tabla `categories` y `tags`) — si querés agregar más adelante una pantalla para esto desde el panel, decímelo y la armamos.

## Estructura del proyecto

```
src/
  app/
    page.tsx              → menú público
    admin/
      login/page.tsx      → login
      (protected)/        → todo lo que requiere estar logueado
        page.tsx           → resumen
        productos/         → listado, nuevo, editar
        combos/             → listado, nuevo, editar
  components/
    menu/                 → componentes del menú público
    admin/                → componentes del panel admin
  lib/
    queries.ts            → consultas a Supabase para el menú público
    supabase-browser.ts    → cliente Supabase (lado cliente)
    supabase-server.ts     → cliente Supabase (lado servidor)
  proxy.ts                → protege las rutas /admin/* (requiere login)
  types/index.ts           → tipos compartidos
supabase/
  schema.sql              → esquema completo de base de datos
```

## Notas de diseño

- Paleta: verde bosque `#1B4332`, verde menta `#52B788`, blanco cálido `#FAF7F2`, marrón café `#6B4423`.
- Tipografía: Poppins (definida en `src/app/layout.tsx`, requiere conexión a internet en build time para bajarla de Google Fonts — funciona normal en Vercel).
- Tailwind v4 configurado nativamente vía `@theme` en `globals.css` — no hay `tailwind.config.js`, así se evita el desfasaje de versiones.
- Las imágenes se suben a Supabase Storage (bucket `product-images`, público para lectura).

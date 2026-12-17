# santi-portfolio

Portafolio de Santiago Rojas, desarrollador full stack jr. Sitio bilingüe (`/es` por defecto, `/en`) pensado para recruiters de IT: CV, proyectos y certificados legibles en segundos, con un tema de automovilismo rojo y negro y el auto número 3.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4, Motion
- next-intl (rutas `/es` y `/en`, textos en `messages/*.json`)
- three.js + React Three Fiber + drei para el auto 3D (se carga con la primera interacción; con movimiento reducido o en equipos modestos queda la imagen estática)
- Vitest + Testing Library (unit), Playwright + axe-core (e2e y accesibilidad), Lighthouse

## Cómo correrlo

```bash
npm install
npm run dev          # http://localhost:3000
```

| Comando | Qué hace |
| --- | --- |
| `npm test` | Tests unitarios (Vitest) |
| `npm run e2e` | Build de producción + tests e2e y de accesibilidad (Playwright, puerto 3100) |
| `npm run lint` | ESLint |
| `npm run build` / `npm run start` | Build y servidor de producción |
| `npm run lighthouse` | Lighthouse de `/es` y `/en`, mobile y desktop, contra `npm run start` en el puerto 3100 (guarda JSON en `.lighthouse/`) |
| `npm run snapshot:github` | Actualiza `src/content/github-snapshot.json`, el respaldo del panel de GitHub |
| `npm run snapshot:car` | Regenera `public/images/auto-3-negro.webp` desde el modelo 3D |
| `npm run cv:en` | Regenera `public/cv/cv-en.pdf` desde `cv/cv-en.html` |

Para que el canonical y el sitemap usen tu URL local al medir con Lighthouse: `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npm run build`.

## Variables de entorno

| Variable | Obligatoria | Para qué |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Solo con dominio propio | URL pública: canonical, hreflang, sitemap, robots y Open Graph. Sin ella, en Vercel se usa el dominio de producción que Vercel le asigna al proyecto (`VERCEL_PROJECT_PRODUCTION_URL`), y fuera de Vercel `https://santi-portfolio.vercel.app`. |
| `GITHUB_TOKEN` | No | Token de GitHub de solo lectura para el panel "Telemetría en vivo" (sube el límite de la API). Sin token también funciona; si la API falla, se muestra el último snapshot. Nunca lo subas al repo. |

## Contenido

Todo el contenido vive en `src/content/` (datos) y `messages/es.json` / `messages/en.json` (textos).

### Sumar un certificado

1. Agregá una entrada en `src/content/certificados.ts` (el comentario del archivo explica cada campo). El sitio los ordena por fecha solo.
2. Si tenés la imagen **y no tiene datos personales**, guardala como `public/certificados/<id>.webp` y poné `image`.
3. Si el original tiene DNI, CUIL, fecha de nacimiento, domicilio o un QR, no lo subas tal cual (el script necesita Python 3.11+ con `pip install pymupdf pillow`). Poné el original en `private/certs-src/` (está en `.gitignore`), los datos a tapar en `private/redact-terms.txt` separados por `;`, y corré:

   ```bash
   REDACT_TERMS="$(cat private/redact-terms.txt)" python -P scripts/certs/render_certs.py --src private/certs-src --out public/certificados
   ```

   El script tapa cada dato con una franja y falla si alguno sigue legible. Ojo: en un PDF escaneado el texto es una imagen y el script no lo encuentra; ahí usá rectángulos manuales. Para imágenes (JPG) o un QR, sumá el rectángulo a tapar en `scripts/certs/manual-redactions.json`. Revisá la imagen resultante antes de publicarla.
4. Si acredita una tecnología, agregá su id en `stack` y aparece como fuente en la sección Stack.

### Sumar un proyecto

1. Agregá una entrada en `src/content/proyectos.ts` con su `position` (P1, P2…), `tier` (`grid` para la grilla principal, `compact` para los chicos), período, stack y links.
2. Escribí sus textos en `messages/es.json` y `messages/en.json` bajo `projects.items.<id>` (título, resumen, el problema, qué hice, resultado). Un test verifica que los dos idiomas tengan las mismas claves.

## Deploy en Vercel

La lista completa (antes, durante y después, y cuándo volver atrás) está en [docs/deploy-checklist.md](docs/deploy-checklist.md).

1. En Vercel: **Add New → Project** e importá el repo `saos1739/santi-portfolio`. Detecta Next.js solo; no hace falta cambiar comandos.
2. En **Settings → Environment Variables**: `GITHUB_TOKEN` (recomendado: las IP de Vercel son compartidas y sin token el límite es de 60 pedidos por hora) y, si usás un dominio propio, `NEXT_PUBLIC_SITE_URL`.
3. Deploy. Cada push a `main` publica una versión nueva; el panel de GitHub se refresca solo cada hora.
4. Después del primer deploy, probá `/es`, `/en`, la descarga de los dos CV, y compartí el link en LinkedIn o WhatsApp para ver la imagen de vista previa.

## Licencia y marcas

El código es de Santiago Rojas. El sitio no usa logos ni marcas oficiales de categorías, equipos, fabricantes ni sponsors; el número 3 y el auto son diseños propios.

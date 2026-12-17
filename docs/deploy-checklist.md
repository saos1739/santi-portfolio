# Checklist de deploy: primer deploy en Vercel

Repo: `saos1739/santi-portfolio` (público, rama `main`). Sin base de datos ni feature flags: el sitio es estático con ISR de 1 hora para el panel de GitHub.

## Antes del deploy

- [x] `npm test`, `npm run e2e`, `npm run lint` y `npm run build` en verde.
- [x] Revisión de código de toda la rama (sin críticos; los 4 importantes, corregidos).
- [x] Lighthouse ≥ 90 en las 4 categorías, `/es` y `/en`, mobile y desktop (`npm run lighthouse`).
- [x] Teléfono quitado de los dos CV y de todo el historial.
- [ ] **Santiago revisa** las imágenes de `public/certificados/` (datos personales tapados) y el CV en inglés (`public/cv/cv-en.pdf`).
- [x] Repo público con el historial limpio; el trabajo está fusionado en `main`.
- [ ] Borrar el repo viejo `saos1739/santi-portfolio-viejo` (privado; todavía tiene commits con el teléfono): GitHub → ese repo → Settings → Delete this repository.
- [ ] Rollback: Vercel guarda cada deploy; si algo sale mal, **Deployments → (deploy anterior) → Promote to Production**.

## Deploy (lo hace Santiago, con su cuenta)

- [ ] Vercel → **Add New → Project** → importar `saos1739/santi-portfolio`. Framework: Next.js (detectado). Sin cambios en comandos.
- [ ] **Environment Variables**: `GITHUB_TOKEN` (recomendado; token de solo lectura, sin permisos extra) y `NEXT_PUBLIC_SITE_URL` solo si usa un dominio propio (sin ella, el sitio toma solo el dominio que le asigna Vercel).
- [ ] Deploy de la rama `main` (botón **Deploy**; tarda 1 a 2 minutos).

## Verificación después del deploy (5 minutos)

- [ ] `/` redirige a `/es`; `/es` y `/en` cargan; el selector ES/EN conserva la sección.
- [ ] Los dos botones de CV descargan el PDF correcto.
- [ ] El panel de GitHub muestra repos reales (o el respaldo, sin errores).
- [ ] Un certificado abre en el visor y se cierra con Esc.
- [ ] `/sitemap.xml` y `/robots.txt` muestran el dominio real.
- [ ] Compartir el link en LinkedIn o WhatsApp muestra la imagen con el 3 (si no, revisar `NEXT_PUBLIC_SITE_URL`).
- [ ] Opcional: cargar el sitio en Google Search Console y enviar el sitemap.

## Cuándo volver atrás

- `/es` o `/en` dan error o la página queda en blanco.
- Los CV no descargan.
- Aparece en el sitio un dato personal que no debía publicarse: volver atrás **y** sacarlo del repo. Borrar el archivo no alcanza: queda en el historial de git, así que hay que reescribir el historial (por ejemplo con `git filter-repo`) **antes** de hacer público el repo.

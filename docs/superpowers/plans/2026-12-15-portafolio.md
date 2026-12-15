# Portafolio de Santiago Rojas — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir el portafolio bilingüe (ES/EN) de Santiago Rojas con tema de automovilismo, auto 3D con su número 3, datos de GitHub en vivo y vitrina de certificados, listo para deploy en Vercel.

**Architecture:** Next.js 16 App Router con segmento `[locale]` (next-intl), una sola página por idioma compuesta por secciones Server Component; solo lo interactivo es Client Component (semáforo, menú, filtro/modal de certificados, auto 3D). El contenido estructural vive en `src/content/*.ts`, todos los textos en `messages/{es,en}.json`, la lógica testeable en funciones puras de `src/lib/`. El 3D es un chunk diferido con imagen estática de respaldo.

**Tech Stack:** Next.js 16.5 · React 19.3 · TypeScript · Tailwind CSS 4.3 · next-intl 4.17 · Motion 15 (`motion/react`) · three 0.187 + @react-three/fiber 9.8 + @react-three/drei 10.7 · Vitest 5 + Testing Library · Playwright 1.66 + @axe-core/playwright · Lighthouse 13 · PyMuPDF (solo script local de certificados).

**Spec:** `docs/superpowers/specs/2026-12-15-portafolio-design.md`

## Global Constraints

- Colores: carbono `#0B0B0C`, rojo `#E10600` (solo texto ≥ 24 px regular / ≥ 18,66 px bold, íconos, bordes, gráficos), rojo texto `#FF3B30`, blanco hueso `#F2EEE6`, texto sobre botón rojo `#FFFFFF`. Todo texto ≥ 4,5:1 (grande ≥ 3:1).
- Tipos: Big Shoulders Display (títulos), Barlow 400/500 (texto), JetBrains Mono (datos). Prohibidas Inter y Roboto. Carga con `next/font`.
- Prohibido: gradientes violetas, emojis como íconos, logos o marcas reales (F1, TC, ACTC, Chevrolet, sponsors), fotos o nombres de pilotos, el número 86, porcentajes de skill inventados.
- Ningún texto visible hardcodeado en componentes: todo sale de `messages/es.json` / `messages/en.json` (nombres propios y datos estructurales pueden vivir en `src/content`).
- El DNI (ni CUIL, fecha de nacimiento, domicilio, QR) nunca entra al repo; el valor del DNI tampoco se escribe en ningún archivo del repo (el script lo recibe por variable de entorno).
- Todo respeta `prefers-reduced-motion`; el contenido es visible sin JS (nada en `opacity:0` en el HTML del servidor).
- `/` → `/es` sin detección de idioma; locales `es` (default) y `en`, prefijo siempre.
- Lighthouse ≥ 90 en las 4 categorías, mobile y desktop, `/es` y `/en`.
- Un commit por tarea (etapa). Mensajes de commit terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Antes de usar la API de una librería por primera vez, consultarla en Context7.
- Gestor de paquetes: npm. Proyecto en `C:\Users\santi\OneDrive\Escritorio\santi-portfolio` (si el build da EPERM por OneDrive, reintentar).

## Review Focus

1. **API de GitHub con datos raros** (repo sin descripción ni lenguaje, cero repos, eventos sin `PushEvent`, 403 por límite): la sección muestra lo que hay con textos de "sin datos", nunca rompe. → tests en Task 8.
2. **Textos en inglés más largos** desbordando cards y botones a 390 px: no puede haber scroll horizontal en ningún idioma. → e2e `no horizontal overflow` en Task 13.
3. **`localStorage` que tira excepción** (Safari privado, cookies bloqueadas): el semáforo no rompe la página ni se repite en loop. → test en Task 6.
4. **El chunk 3D o WebGL fallan** (contexto perdido, import que falla): queda la imagen estática, sin errores visibles. → test del error boundary en Task 10.
5. **Certificado sin imagen ni archivo** o idioma sin `titleEn`: la card se muestra sin botón "Ver" y con el título original. → tests en Task 9.

---

## File structure

```
messages/es.json, messages/en.json            textos (UI + proyectos + hitos)
src/proxy.ts                                  next-intl middleware (Next 16 "proxy")
src/i18n/{routing,request,navigation}.ts
src/app/[locale]/layout.tsx                   <html lang>, fuentes, provider, metadata, JSON-LD
src/app/[locale]/page.tsx                     compone las secciones
src/app/[locale]/opengraph-image.tsx          OG 1200×630 por idioma
src/app/[locale]/not-found.tsx
src/app/{sitemap,robots}.ts, src/app/icon.svg, src/app/apple-icon.png, src/app/globals.css
src/content/types.ts                          tipos compartidos
src/content/{perfil,proyectos,certificados,stack,temporadas}.ts
src/content/github-snapshot.json
src/lib/{contrast,format,stack-index,cert-filter,lights,car-mode,github}.ts
src/components/brand/{Number3,Kerb,Checkered,CarbonBg}.tsx
src/components/layout/{SiteHeader,LocaleSwitcher,MobileMenu,ScrollProgress,SkipLink,SectionHeading,Reveal,SiteFooter}.tsx
src/components/hero/{Hero,StartLights,CarStage}.tsx, src/components/hero/car3d/{CarScene,TcCar,livery}.tsx
src/components/sections/{Ficha,Telemetria,Parrilla,ProjectCard,GithubLive,Trofeos,CertGrid,CertModal,Temporadas,Boxes}.tsx
scripts/{snapshot-github,snapshot-car,build-cv-en,shots,lighthouse}.mjs, scripts/certs/render_certs.py
cv/cv-en.html
tests/unit/*.test.ts(x), tests/e2e/*.spec.ts
public/cv/{cv-es,cv-en}.pdf, public/certificados/*.webp, public/images/{santi.jpg,auto-3.webp}
```

## Shared interfaces (definidas en Task 4, usadas en todas)

```ts
// src/content/types.ts
export type Locale = 'es' | 'en';
export type ProjectId = 'rodando' | 'radar' | 'innova' | 'cimientos' | 'tc-la-plata' | 'retail' | 'flask-api' | 'chat-sockets';
export interface Project {
  id: ProjectId; position: number;              // 1..6 grilla, 7..8 "más vueltas"
  tier: 'grid' | 'compact'; kind: 'project' | 'experience';
  period: string;                                // 'YYYY-MM/YYYY-MM' | 'YYYY-MM' | 'YYYY'
  team?: string;                                 // nombre propio (BLP Technologies, Modus…)
  stack: string[];                               // TechDef.id
  links: { repo?: string; demo?: string; demoKind?: 'live' | 'colab' | 'local' };
}                                                // textos: messages projects.items.<id>.{title,context,problem,did,result}
export type CertArea = 'cloud' | 'data' | 'dev' | 'automation' | 'crm';
export interface Certificate {
  id: string; title: string; titleEn?: string; issuer: string; area: CertArea;
  date: string;                                  // 'YYYY-MM' | 'YYYY' | 'YYYY/YYYY'
  hours?: number; image?: string; file?: string; verifyUrl?: string;
  badges?: { title: string; verifyUrl: string }[];
  stack?: string[];                              // tecnologías que acredita (alimenta Telemetría)
}
export type StackGroupId = 'frontend' | 'mobile' | 'backend' | 'data' | 'cloud';
export interface TechDef { id: string; label: string; group: StackGroupId }
```

---

### Task 1: Base del proyecto

**Files:** Create: proyecto Next en la raíz (sin pisar `docs/`), `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `tests/unit/sanity.test.ts`; Modify: `package.json`, `.gitignore`.

**Interfaces:** Produces scripts npm: `dev`, `build`, `start` (`next start -p 3100`), `test` (vitest run), `e2e` (playwright test), `lint`.

- [ ] **Step 1:** `npx create-next-app@latest` en carpeta temporal (TypeScript, ESLint, Tailwind, App Router, `src/`, alias `@/*`, Turbopack) y mover los archivos a la raíz del repo.
- [ ] **Step 2:** Instalar `next-intl motion three @react-three/fiber @react-three/drei` y dev `@types/three vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @playwright/test @axe-core/playwright lighthouse`.
- [ ] **Step 3:** `vitest.config.ts` (environment `jsdom`, alias `@`→`src`, include `tests/unit/**`); `playwright.config.ts` (webServer `npm run build && npm run start`, `baseURL http://localhost:3100`, projects `desktop` 1440×900 y `mobile` 390×844, `trace: 'off'`, browser channel `chrome`).
- [ ] **Step 4:** `tests/unit/sanity.test.ts` con `expect(1 + 1).toBe(2)` para validar el runner. Run `npm test` → PASS.
- [ ] **Step 5:** `.gitignore` agrega `.shots/`, `.lighthouse/`, `private/`, `.env*.local`. `.env.example` con `GITHUB_TOKEN=` y comentario (fine-grained, solo lectura, opcional).
- [ ] **Step 6:** `npm run build` → sin errores. Commit `chore: base Next.js 16 + Tailwind + Vitest + Playwright`.

### Task 2: Idiomas (next-intl)

**Files:** Create `src/i18n/routing.ts`, `src/i18n/request.ts`, `src/i18n/navigation.ts`, `src/proxy.ts`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/not-found.tsx`, `messages/es.json`, `messages/en.json`, `tests/unit/messages.test.ts`, `tests/e2e/i18n.spec.ts`; Modify `next.config.ts` (plugin `createNextIntlPlugin`); Delete `src/app/layout.tsx`/`page.tsx` por defecto.

**Interfaces:** Produces `routing` (`locales: ['es','en']`, `defaultLocale: 'es'`, `localePrefix: 'always'`, `localeDetection: false`), `Link`, `usePathname`, `useRouter`, `getPathname` de `@/i18n/navigation`.

- [ ] **Step 1: test de paridad** `tests/unit/messages.test.ts`: `flattenKeys(es)` igual a `flattenKeys(en)` (mismo set); ningún valor vacío.
- [ ] **Step 2:** Run `npm test` → FAIL (no existen los JSON).
- [ ] **Step 3:** Crear routing/request/navigation/proxy (matcher que excluye `api`, `_next`, archivos con punto) y messages con `meta.title`, `meta.description`, `nav.*` iniciales. Layout `[locale]` con `setRequestLocale`, `generateStaticParams`, `notFound()` si el locale no es válido, `<html lang={locale}>`.
- [ ] **Step 4:** Run `npm test` → PASS.
- [ ] **Step 5: e2e** `i18n.spec.ts`: `/` redirige a `/es`; `/es` tiene `html[lang=es]`; `/en` tiene `html[lang=en]`; `/fr` responde 404.
- [ ] **Step 6:** Run `npx playwright test tests/e2e/i18n.spec.ts --project=desktop` → PASS. Commit `feat(i18n): rutas /es y /en con next-intl`.

### Task 3: Tokens, tipografías y marca

**Files:** Create `src/lib/contrast.ts`, `tests/unit/contrast.test.ts`, `src/components/brand/{Number3,Kerb,Checkered,CarbonBg}.tsx`, `src/app/icon.svg`, `src/app/apple-icon.png`, `public/brand/number3.svg`; Modify `src/app/globals.css`, `src/app/[locale]/layout.tsx`.

**Interfaces:** Produces `contrastRatio(fg: string, bg: string): number`; `TEXT_PAIRS: [fg: string, bg: string, min: number][]`; `<Number3 className? title? />` (SVG variante A, `role="img"` si tiene `title`, si no `aria-hidden`); `<Kerb className? />` (tira piano), `<Checkered className? />`; clases Tailwind `bg-carbon`, `text-bone`, `text-red-text`, `bg-red`, `font-display`, `font-body`, `font-mono`, utilidad `.carbon-texture`.

- [ ] **Step 1: test** `contrast.test.ts`: `contrastRatio('#E10600','#0B0B0C')` ≈ 3.96 (±0.02); `contrastRatio('#FF3B30','#0B0B0C') >= 4.5`; `contrastRatio('#FFFFFF','#E10600') >= 4.5`; `contrastRatio('#F2EEE6','#0B0B0C') >= 15`; y cada entrada de `TEXT_PAIRS` (incluye gris secundario sobre `carbon`, `carbon-2`, `carbon-3`) cumple su mínimo.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implementar `contrastRatio` (luminancia relativa WCAG) y `TEXT_PAIRS`; definir en `globals.css` `@theme` con los tokens del spec §5.2 (`--color-carbon`, `--color-carbon-2: #141416`, `--color-carbon-3: #1C1C1F`, `--color-asphalt`, `--color-bone`, `--color-grey-text` elegido para pasar, `--color-red`, `--color-red-text`) y fuentes vía `next/font/google` (`Big_Shoulders_Display` 700/800/900, `Barlow` 400/500, `JetBrains_Mono` 400/500) como variables CSS.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** `Number3` con la geometría exacta del spec §5.1 (path, `translate(52 0) skewX(-12)`, banda `-80,184 280,40 280,76 -80,220`, patrón piano 8+8 rotado −24°, bordes negros 5 px; ids de `mask`/`pattern` únicos con `useId`). `icon.svg` = mismo dibujo standalone; `apple-icon.png` 180×180 generado con sharp desde el SVG sobre fondo carbono.
- [ ] **Step 6:** `npm run build` OK. Commit `feat(brand): tokens, tipografías y número 3`.

### Task 4: Capa de contenido

**Files:** Create `src/content/types.ts` (ver Shared interfaces), `src/content/perfil.ts`, `src/content/proyectos.ts`, `src/content/certificados.ts`, `src/content/stack.ts`, `src/content/temporadas.ts`, `src/lib/stack-index.ts`, `src/lib/cert-filter.ts`, `src/lib/format.ts`, `tests/unit/{stack-index,cert-filter,format,content}.test.ts`; Modify `messages/*.json`.

**Interfaces:**
- `perfil`: `{ name: 'Santiago Rojas', nickname: 'Santi', number: 3, email: <email de contacto del spec §6.8>, links: { github, linkedin, credly }, cv: { es: '/cv/cv-es.pdf', en: '/cv/cv-en.pdf' }, photo: '/images/santi.jpg' }`.
- `buildTechIndex(techs: TechDef[], projects: Project[], certs: Certificate[]): Record<StackGroupId, TechUsage[]>` con `TechUsage = { tech: TechDef; projects: { id: ProjectId; position: number }[]; certs: { id: string; issuer: string; year: string }[] }`; projects ordenados por `position`; tecnologías sin uso ni cert **se omiten**.
- `filterCertificates(certs: Certificate[], area: CertArea | 'all'): Certificate[]` (orden por `date` desc, usando el primer año/mes de `date`); `availableAreas(certs): CertArea[]` en orden fijo `['cloud','data','dev','automation','crm']` filtrado por presencia.
- `formatPeriod(period: string, locale: Locale): string` (`'2026-10/2026-11'` → es `oct. 2026 – nov. 2026`, en `Oct 2026 – Nov 2026`; `'2023/2024'` → `2023 – 2024`); `relativeTime(iso: string, now: Date, locale: Locale): string` vía `Intl.RelativeTimeFormat`.

- [ ] **Step 1: tests**
  - `stack-index.test.ts`: con los datos reales, `react-native` → proyectos `[rodando(1), innova(3)]`; `salesforce` → sin proyectos y cert `salesforce` (Talento Tech, 2024); grupo `data` incluye `pandas` con `tc-la-plata` y `retail`; ningún `TechUsage` vacío.
  - `cert-filter.test.ts`: `'all'` devuelve 14 entradas ordenadas desc (primera `gcp-engineering` 2026-11); `'crm'` → solo `salesforce`; `availableAreas` = las 5.
  - `format.test.ts`: casos de `formatPeriod` de arriba; `relativeTime` de 3 h atrás → es `hace 3 horas`, en `3 hours ago`.
  - `content.test.ts`: cada `Project.id` tiene `projects.items.<id>.{title,context,problem,did,result}` en ES y EN (los `compact` solo `title,context,did`); cada `CertArea` tiene `certs.areas.<area>`; todo `stack` de proyectos/certs existe en `TECHS`; ningún string de `src/content` ni de `messages` contiene `86`, `Canapino`, `Chevrolet`, `ACTC`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Cargar datos exactos del spec §6.3 (TECHS por grupo), §6.4 (proyectos, links, períodos, equipos), §6.6 (14 certificados: los 13 del spec con AWS separado en dos — `aws-security` 2024 sin archivo y `aws-academy` 2026-06 con Credly —; ids de Credly del spec; `image` vacío hasta Task 9), §6.7 (`temporadas`: `{ year: string; items: ({ kind: 'cert' | 'project'; id: string } | { kind: 'milestone'; key: string; highlight?: boolean })[] }[]`). Textos de proyectos en messages (ES del CV; EN traducción fiel, sin agregar hechos).
- [ ] **Step 4:** Implementar `buildTechIndex`, `filterCertificates`, `availableAreas`, `formatPeriod`, `relativeTime`. Run → PASS.
- [ ] **Step 5:** Commit `feat(content): proyectos, certificados, stack y temporadas`.

### Task 5: Estructura de página y navegación

**Files:** Create `src/components/layout/*` (lista del File structure), `tests/e2e/nav.spec.ts`; Modify `src/app/[locale]/page.tsx`, `messages/*`; Copy el CV del usuario a `public/cv/cv-es.pdf` y la foto de GitHub a `public/images/santi.jpg` (460×460).

**Interfaces:** Produces `<SectionHeading index="03" label={t('nav.projects')} title={t('projects.title')} id="proyectos" />`; anclas fijas: `#inicio`, `#sobre-mi`, `#stack`, `#proyectos`, `#github`, `#certificados`, `#formacion`, `#contacto` (mismas en ambos idiomas). `<Reveal>` (client): anima solo después de montar y no anima con reduced-motion.

- [ ] **Step 1: e2e** `nav.spec.ts`: el primer Tab enfoca "Saltar al contenido"; el botón CV en `/es` apunta a `/cv/cv-es.pdf` y responde 200, en `/en` a `/cv/cv-en.pdf`; en `/es#proyectos` el switcher lleva a `/en#proyectos`; en mobile el menú abre con teclado, Esc lo cierra y devuelve el foco.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implementar header (logo `Number3` + nombre, anclas con nombres llanos, `LocaleSwitcher` que conserva `window.location.hash`, botón CV del idioma activo con `download`), `MobileMenu` (botón con `aria-expanded`, `aria-controls`), `ScrollProgress` (línea roja `scaleX` con `useScroll`, oculta con reduced-motion), `SkipLink`, `SiteFooter`, y página con las 8 secciones vacías con su `SectionHeading`. Para que el e2e de CV en `/en` pase antes de Task 12, crear `public/cv/cv-en.pdf` provisorio = copia del ES (Task 12 lo reemplaza).
- [ ] **Step 4:** Run e2e → PASS. Commit `feat(layout): navegación, idioma, CV y estructura de secciones`.

### Task 6: Largada (hero) y semáforo

**Files:** Create `src/lib/lights.ts`, `tests/unit/lights.test.ts`, `src/components/hero/{Hero,StartLights,CarStage}.tsx`, `tests/e2e/hero.spec.ts`; Modify `messages/*`.

**Interfaces:** Produces `LIGHTS_KEY = 'santi:lights-seen'`; `shouldPlayLights(opts: { reducedMotion: boolean; storage: Pick<Storage,'getItem'> | null }): boolean`; `markLightsSeen(storage: Pick<Storage,'setItem'> | null): void`; `<CarStage />` que por ahora solo muestra `public/images/auto-3.webp` (placeholder hasta Task 10).

- [ ] **Step 1: tests** `lights.test.ts`: primera visita sin reduced-motion → `true`; con flag guardado → `false`; reduced-motion → `false`; `storage === null` → `true`; `getItem` que lanza → `true` sin propagar; `markLightsSeen` con `setItem` que lanza → no lanza.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar. Run → PASS.
- [ ] **Step 4:** `Hero` (spec §6.1): layout asimétrico, nombre, rol, línea mono, botones "Descargar CV" (rojo, texto `#FFFFFF`) y "Ver proyectos", links GitHub/LinkedIn, `Kerb` al pie. `StartLights` (client): pórtico de 5 luces `aria-hidden`; si `shouldPlayLights` → se encienden de a una cada 250 ms y se apagan juntas a los 1600 ms (total < 2 s), dispara evento `lights-out` en `window`; botón "Saltar" (visible durante la secuencia; también corta con cualquier tecla/clic/scroll); al terminar `markLightsSeen`. Texto y botones del hero se renderizan visibles en el HTML del servidor.
- [ ] **Step 5: e2e** `hero.spec.ts`: `h1` visible antes de 300 ms; en contexto nuevo aparece "Saltar" y al clickearlo las luces quedan apagadas; recargando no vuelve la secuencia; con `reducedMotion: 'reduce'` no hay secuencia. Run → PASS.
- [ ] **Step 6:** Commit `feat(hero): largada con semáforo saltable`.

### Task 7: Secciones de contenido (Ficha, Telemetría, Parrilla, Temporadas, Boxes)

**Files:** Create `src/components/sections/{Ficha,Telemetria,Parrilla,ProjectCard,Temporadas,Boxes}.tsx`, `tests/unit/project-card.test.tsx`, `tests/e2e/sections.spec.ts`; Modify `messages/*`, `page.tsx`.

**Interfaces:** Consumes `perfil`, `PROJECTS`, `CERTIFICATES`, `TECHS`, `TEMPORADAS`, `buildTechIndex`, `formatPeriod`. Produces `<ProjectCard project={Project} />` con ancla `id="p{position}"` (destino de los chips de Telemetría).

- [ ] **Step 1: tests** `project-card.test.tsx` (render con `NextIntlClientProvider` y messages ES): muestra `P1`, los 5 rótulos (problema, qué hice, stack, resultado, links), link "Repositorio" a `https://github.com/BLP-Technologies/rodando-x-mza` con `rel="noopener noreferrer"`; un proyecto sin `links.repo` (innova) no renderiza link de repo y muestra "Sin repositorio público".
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar las 5 secciones según spec §6.2–§6.4, §6.7, §6.8 (Ficha tipo tabla con foto en escala de grises vía `next/image`; Telemetría en 5 canales con chips `P#` que linkean a `#p#` y fuente de curso para techs sin proyecto; Parrilla en 2 columnas escalonadas en `md+`, 1 columna en mobile, más filas compactas; Temporadas como línea de pista vertical con hito de egreso destacado; Boxes con mailto, botón copiar email (client, con `aria-live` "Copiado"), LinkedIn, GitHub, Credly, CV ES/EN y `Checkered`). Run unit → PASS.
- [ ] **Step 4: e2e** `sections.spec.ts`: cada ancla de la nav existe; el chip `P1` de React Native lleva a `#p1`; el botón copiar email muestra "Copiado"/"Copied". Run → PASS.
- [ ] **Step 5:** Commit `feat(sections): ficha, stack, proyectos, formación y contacto`.

### Task 8: Telemetría en vivo (GitHub)

**Files:** Create `src/lib/github.ts`, `tests/unit/github.test.ts`, `tests/unit/fixtures/github/*.json`, `scripts/snapshot-github.mjs`, `src/content/github-snapshot.json`, `src/components/sections/GithubLive.tsx`; Modify `messages/*`, `page.tsx`, `package.json` (script `snapshot:github`).

**Interfaces:** Produces
```ts
export interface RepoSummary { name: string; description: string | null; language: string | null; pushedAt: string; url: string }
export interface GithubTelemetry { fetchedAt: string; source: 'live' | 'snapshot'; repos: RepoSummary[]; languages: { name: string; percent: number }[]; lastCommit: { repo: string; message: string; date: string; url: string } | null }
export function normalizeRepos(raw: unknown): RepoSummary[]            // sin forks, pushedAt desc, máx 6
export function aggregateLanguages(perRepo: Record<string, Record<string, number>>): { name: string; percent: number }[] // top 5 + 'other', enteros que suman 100
export function extractLastCommit(events: unknown): GithubTelemetry['lastCommit']
export async function getGithubTelemetry(opts?: { fetchImpl?: typeof fetch; token?: string; snapshot?: GithubTelemetry }): Promise<GithubTelemetry> // nunca lanza
```
Usuario fijo `saos1739`; endpoints `/users/saos1739/repos?per_page=100&sort=pushed`, `/repos/saos1739/{name}/languages` (los 10 más recientes), `/users/saos1739/events/public?per_page=30`; cada `fetch` con `next: { revalidate: 3600 }`, header `Authorization: Bearer` solo si hay token, `Accept: application/vnd.github+json`, `User-Agent: portfolio-site`.

- [ ] **Step 1: tests** `github.test.ts`: `normalizeRepos` excluye forks, ordena, corta en 6, conserva `description: null`; `normalizeRepos('basura')` → `[]`; `aggregateLanguages` suma 100 con enteros y agrupa el resto en `other`; `aggregateLanguages({})` → `[]`; `extractLastCommit` toma el primer `PushEvent` y su último commit; sin `PushEvent` → `null`; `getGithubTelemetry` con `fetchImpl` que lanza → devuelve el snapshot con `source: 'snapshot'`; con respuesta 403 → snapshot; con éxito → `source: 'live'` y nunca incluye el token en el resultado.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar. Run → PASS.
- [ ] **Step 4:** `scripts/snapshot-github.mjs` escribe `src/content/github-snapshot.json` reutilizando `getGithubTelemetry` (ejecutado con `tsx`); correrlo una vez y commitear el JSON.
- [ ] **Step 5:** `GithubLive` (Server Component async) con panel de telemetría: repos con tiempo relativo en mono, barras de lenguajes con %, último commit; si `source === 'snapshot'` muestra "Datos de hace X". `npm run build` OK (la página sigue estática con ISR 3600). Commit `feat(github): telemetría en vivo con caché y snapshot`.

### Task 9: Vitrina de trofeos (certificados)

**Files:** Create `scripts/certs/render_certs.py`, `scripts/certs/manual-redactions.json`, `public/certificados/*.webp`, `src/components/sections/{Trofeos,CertGrid,CertModal}.tsx`, `tests/unit/cert-grid.test.tsx`, `tests/e2e/certs.spec.ts`; Modify `src/content/certificados.ts` (rutas `image`), `messages/*`.

**Interfaces:** `render_certs.py --src <carpeta privada> --out public/certificados` lee `REDACT_TERMS` (env, separado por `;`), busca cada término con `page.search_for` y cubre la zona con rectángulo opaco, además de rectángulos manuales por archivo definidos en `scripts/certs/manual-redactions.json` (`{ "<archivo>": [[x0,y0,x1,y1], …] }` en fracciones 0–1 de la página); rasteriza a WebP de 1600 px de ancho; para `.jpg` aplica los rectángulos manuales y redimensiona.

- [ ] **Step 1:** Descargar del Drive (conector) los 6 archivos de `Certificaciones` a `private/certs-src/` (gitignored). Identificar a qué certificado corresponde cada uno (renderizar y mirar).
- [ ] **Step 2:** Correr el script con `REDACT_TERMS` = DNI (y CUIL si aparece); revisar cada WebP a ojo (zoom) buscando DNI, CUIL, fecha de nacimiento, domicilio, QR; agregar rectángulos manuales hasta que no quede nada. Verificar con `git grep` que el número de DNI no aparece en el repo.
- [ ] **Step 3: tests** `cert-grid.test.tsx`: al elegir "Datos" solo quedan certificados de `data`; card sin `image` ni `file` no tiene botón "Ver"; en `en` usa `titleEn` si existe y si no `title`; los toggles usan `aria-pressed`.
- [ ] **Step 4:** Run → FAIL. **Step 5:** Implementar `CertGrid` (client: toggles de área, grilla con `next/image`), `CertModal` (`<dialog>` nativo con `showModal()`: foco inicial en cerrar, Esc cierra, foco vuelve al disparador; muestra imagen, emisor, fecha, horas, badges con links de Credly, "Verificar en Credly"; si es `file` PDF: `<iframe>` en `md+` y botón "Abrir PDF" siempre). Run → PASS.
- [ ] **Step 6: e2e** `certs.spec.ts`: abrir con Enter, Esc cierra y el foco vuelve a la card; filtro "Cloud" muestra la card de skill badges con 6 links. Run → PASS.
- [ ] **Step 7:** Commit `feat(certs): vitrina con filtro, visor accesible e imágenes sin datos personales`.

### Task 10: Auto 3D

**Files:** Create `src/lib/car-mode.ts`, `tests/unit/car-mode.test.ts`, `src/components/hero/car3d/{CarScene,TcCar,livery}.tsx`, `tests/unit/car-stage.test.tsx`, `scripts/snapshot-car.mjs`, `src/app/[locale]/car-preview/page.tsx` (solo dev: `notFound()` en producción), `public/images/auto-3.webp`; Modify `src/components/hero/CarStage.tsx`, `package.json` (`snapshot:car`).

**Interfaces:** Produces `interface CarEnv { reducedMotion: boolean; saveData: boolean; deviceMemory?: number; hardwareConcurrency?: number; webgl: boolean }`, `decideCarMode(env: CarEnv): 'static' | '3d'`, `readCarEnv(): CarEnv` (lee `matchMedia`, `navigator.connection?.saveData`, `deviceMemory`, `hardwareConcurrency`, prueba de WebGL2/1).

- [ ] **Step 1: tests** `car-mode.test.ts`: env alto → `'3d'`; reduced-motion → `'static'`; saveData → `'static'`; `deviceMemory: 4` → `'static'`; `hardwareConcurrency: 4` → `'static'`; `deviceMemory` indefinido con 8 núcleos → `'3d'`; sin WebGL → `'static'`. `car-stage.test.tsx`: si el componente 3D lanza al renderizar, `CarStage` sigue mostrando la `<img>` estática con su alt.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar `decideCarMode`, `readCarEnv`, error boundary en `CarStage`. Run → PASS.
- [ ] **Step 4:** `TcCar` (spec §7): `THREE.Shape` del perfil lateral (trompa larga, techo bajo, cola corta) extruido con bisel, `flatShading`; ruedas (cilindros, llanta roja), alerón sobre soportes, splitter, vidrios oscuros; livery roja/negra con tira piano; paneles blancos con el 3 (CanvasTexture dibujada desde el path de `Number3`) en ambas puertas y el techo. `CarScene`: `<Canvas frameloop="demand" dpr={[1, 1.75]}>`, luces hemisférica + direccional, sin HDRI; rotación ¾ → lateral y avance en X según `useScroll({ target: heroRef, offset: ['start start','end start'] })`, `invalidate()` en cada cambio; deja de renderizar con el hero fuera de pantalla. Consultar Context7 para R3F/drei antes.
- [ ] **Step 5:** `CarStage`: muestra la imagen estática (mismo encuadre) siempre; si `decideCarMode(readCarEnv()) === '3d'`, monta `CarScene` con `next/dynamic(..., { ssr: false })` en `requestIdleCallback` tras `load` (fallback `setTimeout` 1500 ms) y hace fade del canvas sobre la imagen cuando hay primer frame.
- [ ] **Step 6:** `snapshot-car.mjs`: levanta `/es/car-preview` en dev, captura el canvas a 1600×1000 con fondo transparente y genera `public/images/auto-3.webp` (+ versión 800 px) con sharp. Correr y commitear las imágenes.
- [ ] **Step 7:** `npm run build` y anotar el JS inicial de `/es` (sin el chunk 3D). Commit `feat(3d): auto low-poly con el 3, scroll y respaldo estático`.

### Task 11: SEO, Open Graph, sitemap y favicon

**Files:** Create `src/app/[locale]/opengraph-image.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `tests/e2e/seo.spec.ts`; Modify `src/app/[locale]/layout.tsx` (`generateMetadata`, JSON-LD), `messages/*`.

**Interfaces:** `SITE_URL` desde `process.env.NEXT_PUBLIC_SITE_URL ?? 'https://santi-portfolio.vercel.app'` en `src/content/perfil.ts`.

- [ ] **Step 1: e2e** `seo.spec.ts`: `/es` tiene `<title>` "Santiago Rojas — Desarrollador Full Stack Jr.", `/en` "Santiago Rojas — Junior Full Stack Developer"; `link[rel=alternate][hreflang=en|es|x-default]`; `meta[property="og:image"]` responde 200 con `image/png`; `/sitemap.xml` contiene `/es` y `/en`; `/robots.txt` referencia el sitemap; hay un `script[type="application/ld+json"]` con `"@type":"Person"`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar (OG con `ImageResponse`: fondo carbono, `Number3` grande, nombre en Big Shoulders —fuente cargada como ArrayBuffer—, rol del idioma, tira piano; JSON-LD con `sameAs` LinkedIn/GitHub/Credly, `alumniOf` IFTS N.º 29, `knowsLanguage` es/en). Run → PASS.
- [ ] **Step 4:** Commit `feat(seo): metadata, Open Graph, sitemap y JSON-LD`.

### Task 12: CV en inglés

**Files:** Create `cv/cv-en.html`, `scripts/build-cv-en.mjs`; Modify `public/cv/cv-en.pdf`, `package.json` (`cv:en`).

- [ ] **Step 1:** Traducir el CV (2 páginas) al inglés con el mismo orden, secciones y datos; recrear el diseño (encabezado oscuro, títulos con cuadrado, chips de skills, fechas en pastilla) en `cv/cv-en.html` con CSS de impresión A4. Sin hechos nuevos.
- [ ] **Step 2:** `build-cv-en.mjs` (Playwright `page.pdf({ format: 'A4', printBackground: true })`) → `public/cv/cv-en.pdf`. Verificar: 2 páginas, links clicables (Credly, repos, LinkedIn), texto extraíble.
- [ ] **Step 3:** Commit `feat(cv): versión en inglés del CV (pendiente de revisión de Santiago)`.

### Task 13: Iteración visual (mínimo 2 rondas por sección)

**Files:** Create `scripts/shots.mjs`, `tests/e2e/layout.spec.ts`; Modify componentes según la crítica.

- [ ] **Step 1: e2e** `layout.spec.ts`: en `/es` y `/en`, a 390 y 1440 px, `document.documentElement.scrollWidth <= innerWidth`; no hay errores de consola. Run → corregir hasta PASS.
- [ ] **Step 2:** `shots.mjs` captura cada sección (por ancla) y la página completa, ES y EN, a 1440 y 390 (deviceScaleFactor 1) en `.shots/<ronda>/`.
- [ ] **Step 3 (ronda 1):** capturar, criticar cada sección contra el spec (skill `design-critique`; segunda opinión con Gemini si hay dudas) — legibilidad en segundos, jerarquía, tema equilibrado, anti-metas — y corregir. Commit `style: ronda visual 1`.
- [ ] **Step 4 (ronda 2):** repetir sobre lo corregido. Commit `style: ronda visual 2`. (Más rondas si quedan problemas.)

### Task 14: Accesibilidad, SEO y Lighthouse

**Files:** Create `tests/e2e/a11y.spec.ts`, `scripts/lighthouse.mjs`; Modify lo que salga.

- [ ] **Step 1: e2e** `a11y.spec.ts`: `AxeBuilder` sin violaciones en `/es` y `/en` (desktop y mobile), también con el modal de certificados abierto. Run → corregir hasta PASS.
- [ ] **Step 2:** Skill `accessibility-review` sobre las capturas y el DOM; skill `seo-audit`; aplicar hallazgos.
- [ ] **Step 3:** `lighthouse.mjs`: contra `npm run start` (build de producción), `/es` y `/en`, `--preset=desktop` y mobile por defecto, Chrome headless; imprime las 4 categorías y guarda JSON en `.lighthouse/`. Expected: todas ≥ 90. Si Performance mobile < 90: pasar el montaje del 3D a "primera interacción" (spec §7) y reintentar.
- [ ] **Step 4:** Commit `fix: accesibilidad, SEO y rendimiento (Lighthouse ≥ 90)`.

### Task 15: Revisión de código y entrega

**Files:** Create `README.md`; Modify lo que pida la revisión.

- [ ] **Step 1:** Skill `requesting-code-review` sobre todo el branch; aplicar lo válido (`receiving-code-review`). `npm test`, `npm run e2e`, `npm run lint`, `npm run build` → todo verde.
- [ ] **Step 2:** README: qué es, stack, cómo correr, cómo sumar un certificado (entrada + archivo; si tiene datos personales, script de `scripts/certs`), cómo sumar un proyecto, variables de entorno, y pasos de deploy en Vercel (importar repo, `GITHUB_TOKEN` opcional, `NEXT_PUBLIC_SITE_URL`).
- [ ] **Step 3:** `gh repo create saos1739/santi-portfolio --private --source . --push`. Skill `deploy-checklist`.
- [ ] **Step 4:** Verificación final (skill `verification-before-completion`): build limpio, capturas finales y tabla de Lighthouse. Commit `docs: README y checklist de deploy`; push.
- [ ] **Step 5:** Informe a Santiago: qué revisar antes de hacer público el repo (imágenes de certificados, CV en inglés, decisiones del §10 del spec), y los pasos de Vercel que le tocan.

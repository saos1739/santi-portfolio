# Portafolio de Santiago Rojas — Documento de diseño

- **Fecha:** 2026-12-15
- **Estado:** aprobado por Santiago (2026-12-15: "Comienza, tienes rienda suelta a todo"); las preguntas del §10 las resolvió el diseñador por delegación
- **Repo:** `github.com/saos1739/santi-portfolio` (nuevo, público) → Vercel (`santi-portfolio.vercel.app`)
- **Fuentes de contenido:** brief del usuario (2026-12-15), CV enviado por el usuario (`SantiagoRojasCV_.pdf`, versión más reciente y fuente de verdad), carpeta Drive "Portfolio", perfil de Credly, repos de GitHub.

> Marcas usadas en este documento: **[usuario]** = lo decidió Santiago; **[mía]** = decisión del diseñador, corregible.

### Dónde están las fuentes
- **CV (español):** `C:\Users\santi\.claude\uploads\44dddc3d-13dd-4136-844d-9516a598ed42\446742ec-SantiagoRojasCV_.pdf` → se copia tal cual a `public/cv/cv-es.pdf`.
- **Drive "Portfolio"** (conector de Google Drive, carpeta `1GsT4RwXGL3_HHRA1FOHdmf7qm-ulJitQ`; subcarpeta `Certificaciones` = `1rryQbElY_wXiSvlz9TxqAbWYtlyPUnoS`).
- **Credly:** perfil `https://www.credly.com/users/santiago-rojas.1149d1df`; cada badge en `https://www.credly.com/badges/<id>` (ids en §6.6).
- **Foto:** `https://avatars.githubusercontent.com/u/100461938?v=4&s=460` → se descarga a `public/images/santi.jpg`.
- **LinkedIn:** `https://www.linkedin.com/in/rojasantiagoa/` · **GitHub:** `https://github.com/saos1739` · **Email:** `santiirojas2000@gmail.com`.

---

## 1. Intención

Santiago es Técnico Superior en Desarrollo de Software (IFTS N.º 29, egresado en noviembre de 2026) y busca su primer puesto como **Desarrollador Full Stack Jr.**; también **Data Analyst Jr.** y **Cloud Jr.**

El sitio lo ven **recruiters IT** y, después, líderes técnicos. El recruiter decide en 30–90 segundos. Por eso el orden de prioridades es **[usuario]**:

1. Profesional.
2. Rápido.
3. Fácil de leer: el CV, los proyectos y los certificados se encuentran y se leen en segundos.
4. Memorable: tema automovilismo (Turismo Carretera + F1) en rojo y negro, con su número **3** como marca personal y un auto 3D.

**Intensidad del tema: equilibrada [usuario].** El tema se nota en la entrada, los títulos y los detalles. El contenido (CV, proyectos, certificados) nunca queda detrás del tema.

### Qué es el éxito
- Desde cualquier punto de la página, el recruiter llega al CV en un clic (botón "CV" siempre visible en la barra superior).
- En una pasada de scroll entiende: quién es, qué hizo (con qué stack, qué parte hizo él) y qué busca.
- Lighthouse ≥ 90 en Performance, Accessibility, Best Practices y SEO, en mobile y desktop, para `/es` y `/en`.
- Se acuerda de "el del auto número 3".

## 2. Metas, no-metas y anti-metas

**Metas**
- Sitio bilingüe ES/EN (`/es` y `/en`, español por defecto) con 8 secciones (§6).
- Marca personal propia: el número 3, variante **A · Piano** [usuario], usada en hero, auto 3D, favicon e imagen Open Graph.
- Auto 3D low-poly con silueta de TC, controlado por el scroll, sin afectar el rendimiento.
- Actividad real de GitHub, pedida en el servidor y cacheada.
- Vitrina de certificados que Santiago mantiene agregando entradas a `content/certificados.ts`.

**No-metas** (no se construyen)
- Blog, CMS, formulario de contacto (el contacto es `mailto:` y links), analytics de terceros, modo claro, dominio propio (se puede sumar después en Vercel).
- Filtro en la sección de proyectos (el orden por relevancia alcanza). **[mía]**

**Anti-metas** (fracaso aunque funcione)
- Estética de template de IA: gradientes violetas, Inter/Roboto, grillas de cards idénticas con sombra suave, emojis como íconos, hero centrado con dos botones y nada más.
- Que el tema tape el contenido: intros que bloquean la pantalla, scroll-jacking, títulos temáticos que no dicen qué hay en la sección.
- Que el 3D haga lenta la página o baje Lighthouse de 90.
- Logos o marcas reales (F1, TC, ACTC, Chevrolet, sponsors), fotos de pilotos, el número 86, nombres de pilotos o marcas en el sitio. **[usuario; extensión a nombres: mía]**
- Datos inventados: porcentajes de skill, métricas falsas, resultados que no ocurrieron.
- Publicar el DNI de Santiago. **[usuario]**
- Textos hardcodeados en componentes.
- Contradicciones entre el sitio y el CV.

## 3. Restricciones

- **Stack [usuario]:** Next.js (App Router) + TypeScript + Tailwind CSS + Motion + React Three Fiber/drei + next-intl. Última versión estable de cada una; la API de cada librería se verifica con Context7 antes de usarla.
- **Máquina de desarrollo:** Windows 11, Node 24, npm (no hay pnpm), Chrome instalado, `gh` autenticado como `saos1739`. No hay Vercel CLI.
- **Deploy:** Vercel importando el repo de GitHub. El import y el login en Vercel los hace Santiago (es su cuenta y su autorización OAuth); el builder deja todo listo y escribe los pasos.
- **Variables de entorno:** `GITHUB_TOKEN` opcional (token fine-grained de solo lectura de repos públicos). Nunca se commitea. `.env.example` documenta la variable.
- **Contraste (WCAG AA)** — medido:
  - Rojo carrera `#E10600` sobre carbono `#0B0B0C` = **3,96:1** → solo para texto grande (≥ 24 px regular o ≥ 18,66 px bold), íconos, bordes y gráficos.
  - Para texto chico rojo (links, datos): **rojo texto `#FF3B30`** = 5,5:1.
  - Texto sobre botón rojo: **blanco `#FFFFFF`** = 4,97:1 (el blanco hueso daría 4,26:1, no pasa).
  - Blanco hueso `#F2EEE6` sobre carbono ≈ 17:1.
  - Grises de texto secundario: deben dar ≥ 4,5:1 sobre el fondo donde se usan; un test automático (axe) lo verifica.
- **Movimiento:** todo respeta `prefers-reduced-motion`.
- **Privacidad [usuario]:** el DNI no aparece en ningún archivo publicado. Los certificados se publican como imágenes con el DNI tapado; los PDF originales de certificados no se publican.
- **Git:** un commit por cada etapa del plan.
- **"Terminado" significa:** build sin errores, capturas a 1440 y 390 px, y Lighthouse con los números del §1 (verificación antes de afirmar).

## 4. Enfoques considerados

### 4.1 Auto 3D — elegido: armado en código **[mía, el usuario dejó abierta la opción]**
| Opción | A favor | En contra |
|---|---|---|
| **Armado en código** (perfil lateral de coupé extruido + piezas) | 0 KB de modelo; livery y número salen del mismo SVG de la marca; sin licencias; estética low-poly facetada coherente con la marca | Menos detalle que un modelo hecho a mano |
| Modelo CC0 (Kenney/Quaternius) repintado | Más detalle | +200–500 KB; los modelos libres son autos de calle o caricaturas, no stock car; repintar mallas ajenas es engorroso |
| Secuencia de imágenes prerenderizada | Rendimiento predecible | Pesada en datos; no es 3D real |

### 4.2 Visor de certificados — elegido: imágenes de vista previa + link de verificación **[mía]**
| Opción | A favor | En contra |
|---|---|---|
| **Imagen por certificado** (los PDF se rasterizan con el DNI tapado) + "Verificar en Credly" cuando existe | Se ve igual en todos los dispositivos; liviano; permite tapar el DNI | Paso manual al sumar un PDF con datos sensibles |
| PDF crudo en `<iframe>` del modal | Cero trabajo | Android no muestra PDF embebido (lo descarga); expone el DNI |
| pdf.js / react-pdf | Control total | ~1 MB extra de JS |

El visor igual acepta entradas con `file` PDF (sin datos sensibles): en desktop lo muestra embebido y en mobile ofrece "Abrir PDF". Así Santiago puede sumar entradas sin correr scripts.

### 4.3 CV — elegido: el CV que envió Santiago **[usuario]**
- `public/cv/cv-es.pdf` = `SantiagoRojasCV_.pdf` (2 páginas, español). Incluye su teléfono: es decisión de Santiago publicarlo.
- `public/cv/cv-en.pdf`: **pendiente** (ver §10, pregunta abierta).
- Descartado: generar los CV desde el contenido del sitio (el usuario prefirió su CV).

### 4.4 Número 3 — elegida: variante A · Piano **[usuario]**

> **Cambio del 2026-12-17 [usuario, vía otra sesión]:** el número 3 pasa a ser un 3 angular de **doble contorno** (relleno rojo `#E10600` y, detrás, el mismo 3 un poco más grande y corrido arriba a la izquierda, solo con contorno hueso `#F2EEE6`; itálica de 14°). Geometría única en `src/components/brand/number3-shape.ts`. Debajo de 48 px (favicon, logo del header) va solo el relleno rojo. La livery del auto pasa a **negro brillante** con franja roja diagonal de cintura, filete rojo en el techo, bloque rojo bajo en la puerta, piano en el zócalo y en las placas del alerón, llantas negras con aro rojo y contraluz cálida; frente genérico, sin textos ni sponsors. Donde este documento dice "variante A · Piano" o "carrocería roja", rige este cambio.

> **Cambio del 2026-12-17 [usuario]:** el auto 3D (three.js / React Three Fiber) se reemplaza por el render de Gemini que eligió Santiago (`public/images/auto-3-gemini-v2.webp`, vista de costado, bordes fundidos a `#0B0B0C`). Se quitan el modelo, la página `/car-preview` y las dependencias three, R3F, drei y motion. La largada sigue: el auto avanza con CSS al apagarse el semáforo. Donde este documento habla del auto 3D, rige este cambio.

Las tres variantes (A Piano, B Trazado, C Ápice) se mostraron; A es la única legible a 16 px.

### 4.5 Datos de GitHub — una sola forma sensata
Pedido en el servidor (Server Component) con `revalidate: 3600`, token opcional, y un **snapshot commiteado** como red de seguridad. Pedirlo en el cliente expondría el token y gastaría el límite de la API por visitante; no se consideró.

## 5. Identidad visual

### 5.1 Marca: el número 3 (variante A · Piano)
- Un 3 en itálica (skew −12°) condensada, de trazo grueso con terminales rectas: arriba y abajo son rectas, las dos panzas son curvas de circuito.
- Una banda diagonal (subiendo hacia la derecha) corta el número; dentro de la banda el número se rellena con piano rojo `#E10600` / blanco `#F2EEE6` y la banda tiene bordes negros de corte.
- Geometría de referencia (SVG `viewBox="0 0 210 244"`, trazo 34): `M22 34H92A40 40 0 0 1 92 114H58M58 114H98A47 47 0 0 1 98 208H18` dentro de `translate(52 0) skewX(-12)`; banda: polígono `-80,184 280,40 280,76 -80,220` con bordes negros de 5 px; patrón de piano 8+8 px rotado −24°. El builder la convierte en un componente `<Number3 />` (SVG) y en un path único (contorno) para favicon.
- Usos: logo de la barra, hero, puertas y techo del auto 3D, favicon (SVG + PNG 32/180/512), imagen Open Graph.
- Es 100 % propia: no copia el número de ningún piloto.

### 5.2 Paleta
| Token | Valor | Uso |
|---|---|---|
| `carbon` | `#0B0B0C` | Fondo |
| `carbon-2` / `carbon-3` | `#141416` / `#1C1C1F` | Superficies elevadas (≈ tonos, el builder ajusta) |
| `asphalt` | `#2A2A2E`–`#3A3A3F` | Bordes, líneas de pista, separadores |
| `bone` | `#F2EEE6` | Texto principal |
| `grey-text` | un gris ≥ 4,5:1 sobre las superficies | Texto secundario |
| `red` | `#E10600` | Marca, títulos grandes, rellenos, pianos |
| `red-text` | `#FF3B30` | Texto chico rojo y links |
| `white` | `#FFFFFF` | Texto sobre botón rojo |

Solo modo oscuro.

### 5.3 Tipografía
- **Títulos:** Big Shoulders Display (bold/black, mayúsculas, condensada de carrera). **[usuario sugirió; elegida]**
- **Datos tipo telemetría** (fechas, posiciones, tiempos, métricas, chips de stack): JetBrains Mono. **[usuario]**
- **Texto corrido:** Barlow (400/500). Legible en párrafos, emparentada con lo condensado. **[mía]** Inter y Roboto están prohibidas.
- Carga con `next/font` (self-hosted, `display: swap`), solo los pesos usados.

### 5.4 Detalles temáticos (con intención, no decoración)
- **Pianos rojo/blanco** como separadores entre secciones (tiras finas, ~6 px).
- **Bandera a cuadros** en un solo lugar: cierre del sitio / Boxes ("meta").
- **Líneas de pista** (líneas punteadas y bordes blancos) en el hero y como hilo de la línea de tiempo.
- **Fibra de carbono** muy sutil en el fondo del hero y de las fichas (patrón CSS, sin imagen; contraste de texto intacto).
- **Números de posición** (P1, P2…) en los proyectos; **tiempos y fechas en mono** (ej. `ÚLT. COMMIT  02:14:37 atrás`).
- Íconos: set SVG de línea (ej. Lucide) o propios; nunca emojis.

### 5.5 Movimiento
- **Motion** para: secuencia del semáforo, aparición de secciones al entrar en pantalla (desplazamiento corto + opacidad, una vez), auto 3D ligado al scroll, hover de cards (borde/línea roja que "cierra sector").
- **Scroll suave:** `scroll-behavior: smooth` nativo para los saltos de ancla, desactivado con reduced-motion. **Sin Lenis ni scroll-jacking** **[mía]**: daña lectura, accesibilidad y rendimiento.
- El contenido es visible sin JavaScript: las animaciones de aparición solo se aplican después de hidratar (nada arranca en `opacity: 0` en el HTML del servidor, para no penalizar el LCP).
- Con `prefers-reduced-motion`: sin semáforo animado, sin apariciones, auto como imagen estática.

## 6. Estructura y secciones

### 6.0 Barra superior (siempre visible)
- Izquierda: `<Number3 />` + "Santiago Rojas" (link al inicio).
- Centro (desktop): anclas con **nombres llanos**: Sobre mí · Stack · Proyectos · GitHub · Certificados · Formación · Contacto. En mobile, un menú desplegable accesible.
- Derecha: selector **ES / EN** (mantiene la sección actual al cambiar) y botón **CV** (descarga el CV del idioma activo).
- Enlace "Saltar al contenido" como primer elemento enfocable.
- Una línea roja fina de progreso de scroll (la "vuelta"). **[mía]**

**Regla de títulos [mía]:** cada sección tiene título temático grande (ej. "PARRILLA DE LARGADA") y, arriba, una etiqueta llana en mono (ej. `03 · PROYECTOS`). Así el tema se nota y el contenido se encuentra igual.

### 6.1 Largada (hero)
- **Layout asimétrico, no centrado:** a la izquierda el texto; a la derecha el auto 3D sobre una línea de pista diagonal; arriba, el pórtico con 5 luces.
- Contenido: nombre ("SANTIAGO ROJAS"), rol ("Desarrollador Full Stack Jr."), línea de datos en mono (`#3 · Técnico Superior · IFTS N.º 29 · Inglés B2 · <ubicación>`), botones **Descargar CV** (rojo, primario) y **Ver proyectos** (contorno), y links a GitHub y LinkedIn.
- **Semáforo [mía, ajusta el brief]:** no es una capa que tapa la pantalla. Las 5 luces son parte del hero; el nombre, el rol y los botones están visibles y usables desde el primer momento (bueno para LCP y para el recruiter). Secuencia: las 5 luces se encienden de a una y se apagan todas juntas; total ≤ 2 s. Al apagarse, el auto "larga" (avanza un poco). Se puede saltar (botón "Saltar" visible, o cualquier tecla/clic/scroll). Solo la primera visita (flag en `localStorage`); en las siguientes las luces aparecen apagadas. Con reduced-motion: luces apagadas, sin secuencia. El pórtico es decorativo (`aria-hidden`); el botón Saltar es accesible.
- Debajo del hero: tira de piano.

### 6.2 Ficha del piloto (Sobre mí)
Layout de ficha técnica (tabla de especificaciones), no párrafo largo:
- **Foto:** el avatar de GitHub de Santiago **[usuario]** (460×460). Tratamiento: escala de grises con contraste alto dentro del marco de la ficha **[mía]** — integra la foto con la paleta. Alt descriptivo.
- Campos: Piloto (Santiago "Santi" Rojas) · Número (3) · Rol (Desarrollador Full Stack Jr.) · Base (ver §10) · Título (Técnico Superior en Desarrollo de Software, IFTS N.º 29, egresado nov. 2026) · Inglés (B2) · Busca (Full Stack Developer · también Data Analyst Jr. y Cloud Jr.) · Disponibilidad (full time; presencial en CABA, híbrido o remoto).
- Bio de 2–3 líneas basada en el "Perfil" del CV.

### 6.3 Telemetría (Stack)
- Cinco grupos **[usuario]:** Frontend, Backend, Mobile, Data, Cloud.
- **Sin porcentajes [usuario]:** cada tecnología muestra **dónde se usó**: chips con la posición del proyecto (ej. `P1` `P4`) que llevan a la card; si no hay proyecto, la fuente (ej. "Curso · Talento Tech 2024").
- El índice tecnología → proyectos se **calcula** a partir de `content/proyectos.ts` y `content/certificados.ts` (no se escribe a mano dos veces).
- Contenido inicial (del CV + brief):
  - **Frontend:** JavaScript, TypeScript, React, Next.js, HTML/CSS, diseño responsive, Tailwind (este sitio).
  - **Mobile:** React Native, Expo, React Navigation, expo-secure-store.
  - **Backend:** Node.js, Express, Python, Flask, APIs REST, Zod, PostgreSQL (+PostGIS), MongoDB/Mongoose, MySQL, SQLite, Kysely, sockets, Vitest, Supertest, Pug.
  - **Data:** Python, Pandas, NumPy, Matplotlib, Seaborn, Jupyter, Google Colab, EDA, SQL.
  - **Cloud:** Google Cloud, Terraform, GKE, AWS, Vercel, Salesforce, n8n, agentes de IA con MCP.
- Visual: cada grupo como un "canal" de telemetría (encabezado mono, filas con nombre + chips). Nada de barras de nivel.

### 6.4 Parrilla de largada (Proyectos)
- **Layout de grilla de largada real [mía]:** dos columnas escalonadas (impares a la izquierda, pares a la derecha y un poco más abajo), número de posición grande en mono/display. En mobile, una columna. Evita la grilla de cards idénticas.
- **Cada card [usuario]:** problema · qué hice yo · stack · resultado · links (repo / demo). Equipo y fechas en mono.
- **Orden y contenido [mía, el usuario delegó "sumá lo que aporte valor"]:**

| Pos. | Proyecto | Contexto | Qué hice yo | Resultado (solo hechos) | Links |
|---|---|---|---|---|---|
| P1 | **Rodando X MZA** — rutas accesibles para personas en silla de ruedas en Mendoza | IFTS N.º 29 · equipo BLP Technologies · oct.–nov. 2026 | Toda la autenticación en las tres partes: API (Express 5 + TS, Zod, scrypt, tokens como hash SHA-256), pantallas de bienvenida/registro/login/modo invitado en React Native (expo-secure-store), login/registro del portal Next.js (Server Actions + cookie) | 22 tests unitarios y de integración (Vitest + Supertest); módulo documentado | [repo](https://github.com/BLP-Technologies/rodando-x-mza) |
| P3 | **Innova Lab (GCBA)** — app educativa de matemáticas | Experiencia · Agencia de Habilidades para el Futuro · equipo Modus · may.–ago. 2026 (13 semanas) | Frontend Developer: varias pantallas en React Native, entre ellas el login; trabajo diario con UX/UI, Backend, Data Analytics y QA | Producto presentado en el Demo Day (ago. 2026) | sin repo público |
| P4 | **Cimientos Sustentables** — API de gestión de obras de una constructora | Proyecto final de Back End, IFTS N.º 29 · equipo de 4 · abr.–may. 2026 | Módulo de obras completo (modelo, rutas, controlador, servicio, validaciones); migración de JSON a MongoDB/Mongoose; vistas Pug; documentación de endpoints | Módulo entregado y documentado | [repo](https://github.com/Lean-R/cimientos-sustentables-api) |
| P5 | **Final del TC en La Plata** — ¿dónde se definió la carrera y cuánto costó en el campeonato? | Análisis de datos · dic. 2026 | Análisis con los datos oficiales de cronometraje en Jupyter/Pandas; 8 gráficos | Identifica la vuelta en que se separaron los punteros y el impacto en puntos | [repo](https://github.com/saos1739/tc-la-plata-2026) · [Colab](https://colab.research.google.com/github/saos1739/tc-la-plata-2026/blob/main/analisis_final_tc_la_plata.ipynb) |
| P6 | **Ventas, clientes y marketing de un retail** | Proyecto final de Data Analytics, Talento Tech · dic. 2025 | Limpieza de 3 datasets (~3.000 ventas, 567 clientes, 90 campañas); ingreso por producto/categoría; distribución; gráficos Matplotlib/Seaborn | Electrodomésticos fue la categoría de mayor facturación; precio y unidades casi no se relacionan (r = 0,22) | [repo](https://github.com/saos1739/Entrega-Final-Santiago-Rojas-Data-Analityc-25262) |

  Nota P5: el sitio no nombra pilotos ni la categoría en la card (regla de marca); habla de "la final de una categoría de turismo nacional" o similar. El repo sí los nombra; es contenido de Santiago y queda enlazado. **[mía]**

- **"Más vueltas"** (filas compactas debajo de la grilla): **API de tareas en Flask** (oct. 2026; registro/login/tareas sobre SQLite con hash werkzeug; [repo](https://github.com/saos1739/PFO2-REDES) + [demo](https://saos1739.github.io/PFO2-REDES/)) y **Chat con sockets** (2026; Python + SQLite; [repo](https://github.com/saos1739/TP--Programacion-Sobre-Redes-1)).
- Quedan afuera (aparecen igual en la sección GitHub): `fert-ext` (bot de sorteos, se puede leer como spam), Blackjack, ToDo, ejercicios, Netflix EDA (práctica).

### 6.5 Telemetría en vivo (GitHub)
- **Datos:** repos recientes (sin forks; nombre, descripción, lenguaje principal, `pushed_at`), lenguajes agregados (bytes de `/languages` de los ~10 repos más recientes, en %), último commit (de `/users/saos1739/events/public`: repo, mensaje, fecha).
- **En el servidor**, `fetch` con `next: { revalidate: 3600 }`, header `Authorization` solo si existe `GITHUB_TOKEN`.
- **Nunca un error [usuario]:** si la API falla (red, 403 por límite, JSON inesperado) se muestran los últimos datos buenos: primero la caché de Next; si no hay, el **snapshot commiteado** `content/github-snapshot.json` (lo genera un script `npm run snapshot:github`). La UI muestra discretamente "datos de hace X" cuando son de snapshot.
- La normalización y el fallback son funciones puras con tests.
- Visual: panel de telemetría (líneas en mono, tiempos relativos tipo cronómetro, barras de lenguajes con % reales).

### 6.6 Vitrina de trofeos (Certificados)
- Grilla con **filtro por área [usuario]** (botones tipo toggle accesibles: Todas · Cloud · Datos · Desarrollo · Automatización · CRM). El filtro es una función pura con tests.
- **Visor modal [usuario]:** imagen (o PDF sin datos sensibles) + datos + "Verificar en Credly" si hay link. Accesible: foco atrapado, Esc cierra, el foco vuelve al disparador, `aria-modal`, título.
- **Datos en `content/certificados.ts` y archivos en `public/certificados/` [usuario]** para que Santiago solo agregue entradas. Forma de cada entrada:
  `{ id, title, titleEn?, issuer, area, date ("2026-11" o "2023/2024"), hours?, image?, file?, verifyUrl? }`.
  Los nombres de área se traducen en los archivos de mensajes. Un comentario arriba del archivo explica cómo sumar uno.
- **Entradas iniciales** (CV + brief + Credly + Drive):
  1. Google Cloud Engineering Certificate · Google Cloud Career Launchpad, por Talento Tech · nov. 2026 · Cloud · Credly `52c471b1-11dd-4e6e-b776-9283c86753ea`
  2. Google Cloud Computing Foundations · Google Cloud · oct. 2026 · Cloud · Credly `d8d75362-1ae3-48dc-8a9c-e924233d748d`
  3. Google Cloud skill badges (6) · oct.–nov. 2026 · Cloud · una sola card; el modal lista cada badge con su link de Credly **[mía]**:
     Build Infrastructure with Terraform on Google Cloud `9aae842b-1e54-405e-9284-36940668ab0d` · Develop Your Google Cloud Network `c4001402-5b7e-424d-b9be-329059438a56` · Build a Secure Google Cloud Network `7e06bbcb-4dd1-4644-b10d-363d93080097` · Prepare Data for ML APIs on Google Cloud `869d55ba-9da7-4a6a-b80d-ddce1ea1784f` · Set Up an App Dev Environment on Google Cloud `ac8df9c9-9295-4b74-9aac-dec42ee036b6` · Implement Load Balancing on Compute Engine `02121868-8f21-4a44-a345-b792173b36e3`
  4. AWS — ver §10 (el CV dice "AWS Cloud Security & Fundamentals, 2024"; Credly dice "AWS Academy Graduate – Cloud Foundations, jun. 2026", `0f2f0f2c-5f15-4c74-8dcc-58954030c51d`)
  5. Machine Learning · Talento Tech · 2026 · Datos · sin archivo
  6. Data Analytics con Python (80 h) · Talento Tech · 2025 · Datos · Drive `data_-_Diploma.pdf` (tiene DNI → imagen con DNI tapado)
  7. Business Intelligence (80 h) · Talento Tech · 2025 · Datos · Drive `BI_-_Certificacin.pdf` (revisar DNI)
  8. n8n + MCP: automatización y agentes de IA (19 h) · DevTalles · 2025 · Automatización · sin archivo
  9. Desarrollo Web Full Stack: JavaScript y Node.js (208 h) · Codo a Codo 4.0 · 2023–2024 · Desarrollo · archivo a identificar entre los del Drive
  10. Full Stack con Python · Codo a Codo 4.0 · 2023–2024 · Desarrollo · Drive `Diploma_CAC_python.pdf`
  11. Salesforce Platform Developer · Talento Tech · 2024 · CRM · archivo a identificar (posible `Santiago Rojas.pdf`)
  12. #SeProgramar · Argentina Programa · 2022 · Desarrollo · sin archivo
  13. Desarrollo Web · CoderHouse · 2022 · Desarrollo · Drive `Coderhouse.jpg`
  Archivos del Drive a descargar: `BI_-_Certificacin.pdf` (3,1 MB), `data_-_Diploma.pdf` (1,9 MB), `Desarrollo web.pdf` (315 KB), `Santiago Rojas.pdf` (506 KB), `Diploma_CAC_python.pdf` (340 KB), `Coderhouse.jpg` (114 KB). Se rasterizan a WebP (ancho ~1600 px) en una carpeta fuera del repo y se tapan con rectángulos opacos (no desenfoque) **todos los datos personales identificatorios**: DNI, CUIL, fecha de nacimiento, domicilio, y códigos QR o de verificación que puedan llevar a esos datos (la verificación pública queda a cargo de los links de Credly) **[mía]**. Los originales nunca entran al repo. **Santiago revisa las imágenes tapadas antes de que el repo sea público** (ver §9).
  Los certificados 9–13 no están en el CV nuevo; se incluyen porque están en el brief y no contradicen el CV (es más, no menos). **[mía]**

### 6.7 Temporadas (Formación)
Línea de tiempo vertical (el hilo es una línea de pista); cada año es una "temporada" y cada hito una "fecha":
- **2022:** Desarrollo Web (CoderHouse) · #SeProgramar (Argentina Programa)
- **2023–2024:** Codo a Codo 4.0 — Full Stack JS/Node (208 h) y Full Stack Python
- **2024:** Salesforce Platform Developer (Talento Tech) · inicio de la Tecnicatura (IFTS N.º 29)
- **2025:** Business Intelligence y Data Analytics con Python (Talento Tech) · n8n + MCP (DevTalles)
- **2026:** Innova Lab (may.–ago.) · AWS (ver §10) · Machine Learning (Talento Tech) · Google Cloud (oct.–nov.) · Rodando X MZA (oct.–nov.) · **egreso: Técnico Superior en Desarrollo de Software, nov. 2026** (hito destacado, bandera a cuadros chica)
Los datos salen de los mismos `content/*.ts` cuando es posible (sin duplicar fechas).

### 6.8 Boxes (Contacto)
- Email `santiirojas2000@gmail.com` (`mailto:` + botón copiar), LinkedIn (`linkedin.com/in/rojasantiagoa`), GitHub (`github.com/saos1739`), Credly, y CV (ES/EN).
- Cierre con bandera a cuadros y una línea en mono tipo "FIN DE LA CARRERA · #3".

## 7. Auto 3D

- **Silueta de TC:** coupé tipo stock car, trompa larga, techo fastback/notchback bajo, alerón trasero sobre soportes, splitter delantero, ruedas grandes. Se arma con `THREE.Shape` del perfil lateral extruido al ancho del auto (bordes biselados para el look facetado), más piezas sueltas (alerón, ruedas, vidrios, tomas). `flatShading`.
- **Livery propia [usuario]:** carrocería roja `#E10600`, negro carbono en capó/techo/zócalos, tira de piano en el alerón o zócalo; **número 3 (variante A)** en ambas puertas y en el techo, sobre paneles blancos, desde el mismo SVG (textura de canvas o decal). Sin logos ni sponsors.
- **Escena:** luces simples (hemisférica + direccional), sin HDRI ni recursos externos. Fondo transparente sobre el hero.
- **Scroll:** mientras el hero sale de pantalla (progreso 0→1), el auto rota de vista ¾ frontal a lateral y avanza hacia la derecha. Ligado con `useScroll` de Motion; el canvas renderiza bajo demanda (`frameloop="demand"` + invalidar al cambiar el progreso) y se detiene/desmonta cuando el hero no está en pantalla.
- **Carga diferida:** el canvas (three + R3F + drei) es un chunk aparte con import dinámico `ssr: false`, que se monta después de la carga, en un momento ocioso. Si Lighthouse mobile no da ≥ 90, se monta recién con la primera interacción (scroll/puntero/tecla).
- **Imagen estática:** una captura del mismo auto (`public/images/auto-3.webp` + alternativas), generada con un script de Playwright (`npm run snapshot:car`) y commiteada. Se muestra mientras carga el 3D (mismo encuadre, sin salto de layout) y es la versión final cuando:
  - `prefers-reduced-motion: reduce`,
  - `Save-Data` activo,
  - `navigator.deviceMemory ≤ 4` o `navigator.hardwareConcurrency ≤ 4` (equipos de gama baja),
  - no hay WebGL.
  La decisión "¿3D o imagen?" es una función pura con tests.
- **Accesibilidad:** el canvas es decorativo (`aria-hidden`); la imagen tiene alt ("Auto de carrera rojo y negro con el número 3").

## 8. Idiomas, SEO y contenido

- **next-intl:** locales `es` y `en`, `defaultLocale: 'es'`, prefijo siempre (`/es`, `/en`); `/` redirige a `/es` **sin detección por navegador** (español por defecto, como pidió el usuario) **[mía]**.
- **Sin textos hardcodeados [usuario]:** toda la UI y los textos largos de proyectos están en `messages/es.json` y `messages/en.json` (claves por id de proyecto). `content/proyectos.ts` y `content/certificados.ts` guardan solo datos estructurales (ids, stack, links, fechas, archivos) y nombres propios. Tests: mismas claves en ES y EN; cada proyecto de `content/` tiene sus textos en ambos idiomas.
- `<html lang>` por idioma; el selector de idioma conserva el ancla.
- **SEO [usuario]:** metadata por idioma (título "Santiago Rojas — Desarrollador Full Stack Jr." / "Santiago Rojas — Junior Full Stack Developer", descripción), canonical y `hreflang` (es, en, x-default), Open Graph y Twitter card, **imagen OG generada** (1200×630, con el 3 variante A, nombre, rol y piano; una por idioma), `sitemap.xml` con alternates, `robots.txt`, JSON-LD `Person` (nombre, puesto, `sameAs` LinkedIn/GitHub/Credly, `alumniOf` IFTS N.º 29, idiomas).
- **Favicon:** SVG + PNG (32, 180, 512) del 3 variante A.

## 9. Calidad, pruebas y proceso

- **Tests unitarios (Vitest), escritos antes del código (TDD):** normalización y fallback de GitHub; índice tecnología → proyectos; filtro de certificados; paridad de claves ES/EN; decisión 3D/imagen; lógica "semáforo solo en la primera visita".
- **E2E (Playwright):** `/es` y `/en` cargan; el CV del idioma activo responde 200; cambiar idioma conserva la sección; el modal de certificados abre y cierra con teclado y devuelve el foco; el semáforo se puede saltar; sin errores en consola.
- **Accesibilidad:** axe (vía Playwright) sin violaciones; navegación completa con teclado; foco visible (contorno rojo 2 px con offset); jerarquía de títulos correcta; skill `accessibility-review` al final.
- **Iteración visual [usuario]:** servidor levantado, capturas con Playwright a 1440 y 390 px de cada sección, crítica contra este documento, corrección; **mínimo 2 rondas por sección**.
- **Lighthouse:** contra el build de producción local (y después contra Vercel), mobile y desktop, `/es` y `/en`, las 4 categorías ≥ 90.
- **Presupuesto de rendimiento (guía):** JS inicial sin el chunk 3D ≲ 150 KB gzip; LCP < 2,5 s en mobile simulado; CLS < 0,05; sin scripts de terceros.
- **Revisión de código** independiente antes de cerrar; checklist de deploy.
- **Commits:** uno por etapa del plan; el documento de diseño es el primer commit.
- **Repo y deploy:** el builder crea `saos1739/santi-portfolio` **privado** con `gh` y hace push de cada etapa. Antes del deploy, Santiago revisa las imágenes de certificados con datos tapados; con su OK el repo pasa a **público** **[mía]**. Lo que entra a git queda en el historial, así que nada con datos personales se commitea antes de tapar. El README trae los pasos para que Santiago importe el repo en Vercel y (opcional) cargue `GITHUB_TOKEN`.

## 10. Decisiones tomadas por delegación (antes preguntas abiertas)

Santiago delegó estas decisiones ("tienes rienda suelta a todo"). Quedan marcadas para que las revise.

1. **CV en inglés [mía]:** se traduce su CV al inglés recreando el mismo diseño en HTML y se exporta a PDF con Playwright (`public/cv/cv-en.pdf`, script `npm run cv:en`, fuente en `cv/cv-en.html`). Mismos hechos, sin agregar nada. Entra en la misma revisión que los certificados: el repo no se hace público hasta que Santiago lo apruebe.
2. **Ubicación [mía]:** "Buenos Aires, Argentina" en el hero (es verdad tanto para CABA como para Zona Sur GBA); en la ficha, "Base: Buenos Aires · presencial en CABA, híbrido o remoto" (frase del CV).
3. **AWS [mía]:** van como dos entradas separadas: "AWS Cloud Security & Fundamentals · Amazon Web Services · 2024" (del CV, sin archivo) y "AWS Academy Graduate – Cloud Foundations · jun. 2026" con link de Credly `0f2f0f2c-5f15-4c74-8dcc-58954030c51d`. Si eran el mismo, se borra una entrada de `content/certificados.ts`.
4. **Ubicación del proyecto [usuario + mía]:** `C:\Users\santi\OneDrive\Escritorio\santi-portfolio` (Santiago pidió el Escritorio). Como está dentro de OneDrive, `node_modules` y `.next` se sincronizan; si el build falla por archivos bloqueados (EPERM) se reintenta, y se le recomienda a Santiago pausar OneDrive mientras desarrolla.

## 11. Lo que queda al criterio del builder

- Proporciones exactas del auto, ángulos de cámara y curvas de animación (dentro de lo descrito).
- Estructura de componentes y carpetas, y la librería de íconos de línea.
- Redacción final de los textos de UI (con la skill de UX copy), respetando los hechos de §6.
- Tonos exactos de las superficies y del gris de texto (respetando AA).
- Qué archivo del Drive corresponde a cada certificado 9 y 11 (se identifica al rasterizarlos).

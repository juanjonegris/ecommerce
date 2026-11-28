---
type: stories
slug: storefront-foundation
status: agreed
version: 1
date: 2026-11-27
author: juanjonegris
lang: es
translation-of: stories.md
---

# Stories — Base del storefront

> Copia de lectura en español. La fuente es [`stories.md`](stories.md) (en inglés), de la que salen los issues de
> GitHub, que van en inglés. Si cambia una, hay que actualizar la otra.

## Issue de la épica

- **Título**: Epic: Storefront foundation
- **Cuerpo**: Convertir el sitio público en una tienda que se vea y funcione como una real, para que un vendedor se
  imagine sus propios productos en ella:
  - un catálogo demo realista de ropa y accesorios;
  - navegación fácil y una búsqueda rápida que tolera errores de tipeo;
  - una ficha de producto con variantes;
  - un carrito que no se pierde;
  - checkout como invitado o con cuenta, que termina en un pago en modo test con una pasarela que opere en Uruguay.

  Mobile-first, en `es` y `en`, con precios en UYU y Lighthouse 90+ en celular. Incluye trabajo de diseño, contenido
  y marketing además de código. Reemplaza al issue de planificación #3. PRD:
  `.agents/epics/storefront-foundation/prd.md` · Arquitectura: `architecture.md` · Stories: `stories.md`.

- **Etiquetas**: enhancement · **GitHub**: #4

## Convenciones que heredan todas las stories

- **Stories de código** (áreas `Storefront`, `API`, `Platform`):
  - Siguen el flujo `/story-spec GH-<n>` → `/story-plan` → `/story-implement` → `/story-validate` → `/story-review`
    → `/story-fix` → `/story-retro`, con los artefactos en `.agents/stories/GH-<n>-<slug>/`.
  - Ramas `GH-<n>-<slug>` (`.claude/shared/story/story-identifiers.md`); nunca se trabaja sobre `main`.
  - Los servicios nuevos llevan tests unitarios con `apps/api/test/factories/`; los flujos que ve el usuario tienen o
    actualizan un spec de Playwright con selectores `data-testid`.
  - El último criterio es "`/story-validate GH-<n>` pasa" (format, lint, typecheck, test, build).
  - Reglas: las restricciones de `CLAUDE.md` y el archivo de `.claude/rules/**` de cada área.
- **Stories que no son código** (áreas `Design`, `Content`, `Marketing`): se trabajan con Claude Chat o Design,
  fuera del flujo `/story-*` de código. La entrega es un documento o un conjunto de archivos commiteados en
  `docs/storefront-foundation/`, en una rama `GH-<n>-<slug>`. El último criterio es "Revisado y aprobado por el
  desarrollador".
- **Spikes** (`[SPIKE]`): tienen un timebox; la entrega es una nota en la carpeta de la story que responde la
  pregunta con la regla de decisión de `architecture.md`. De un spike no se mergea código de producción.
- **Siempre:** `es` y `en` para todo texto que ve el usuario; nada específico de la marca demo ni del rubro ropa en
  el núcleo; solo UYU.

## Stories

### S1 — [SPIKE] API / Elegir la primera pasarela de pago para Uruguay

**Issue**

- **Título**: [SPIKE] API / Choose the first payment provider for Uruguay
- **Etiquetas**: enhancement, spike
- **Cuerpo**:

  ### User story

  Como desarrollador de la plataforma, cuando construyo el checkout, quiero saber qué pasarela que opere con
  comercios uruguayos integrar primero, y la forma exacta de su flujo en modo test, para generalizar el puerto de
  pagos una sola vez y bien.

  ### Contexto

  Es probable que Stripe no acepte comercios en Uruguay, así que la plataforma necesita una pasarela local. La
  arquitectura generaliza el puerto de pagos para que devuelva la siguiente acción del comprador, y prefiere la
  redirección a la página de la pasarela. Regla de decisión: elegir Mercado Pago si su sandbox completa un pago por
  redirección en UYU con un webhook firmado; si no, la siguiente candidata que lo haga; preferir redirección antes que
  formulario embebido, salvo que ninguna candidata la ofrezca. Timebox: 2 días. PRD:
  `.agents/epics/storefront-foundation/prd.md` · Arquitectura: `architecture.md` (Spikes).

  ### Criterios de aceptación
  - Mercado Pago, dLocal y Plexo se comparan en: alta de comercios en Uruguay, comisiones, soporte de UYU, modo test,
    checkout por redirección, firma de webhooks y licencia del SDK.
  - Se confirma o se descarta que Stripe acepte comercios en Uruguay, con la fuente.
  - Se completa un pago de prueba en UYU en el sandbox de la candidata principal, y su webhook se recibe y se
    verifica.
  - La decisión queda registrada con la regla de decisión aplicada.

  ### Entregable del spike

  Una nota en la carpeta de la story con la tabla comparativa, la recomendación, y la forma exacta de la siguiente
  acción y del webhook que tiene que llevar el puerto generalizado (campos, header de firma, clave de idempotencia).

  ### Notas de despliegue

  ninguna (las credenciales del sandbox quedan locales y nunca se commitean)

  Bloqueado por: nada

**Solo planificación** — GitHub: GH-5 · Cubre: AC8 · Áreas: api (solo lectura), investigación · Datos: ninguno · Wave 1 ·
Bloqueado por: nada

### S2 — [SPIKE] API / Comparar motores de búsqueda para encontrar productos

**Issue**

- **Título**: [SPIKE] API / Compare search engines for findability
- **Etiquetas**: enhancement, spike
- **Cuerpo**:

  ### User story

  Como desarrollador de la plataforma, cuando construyo la búsqueda, quiero evidencia de si un motor de búsqueda
  dedicado le gana a un PostgreSQL potenciado en errores de tipeo, acentos, sinónimos, facetas y velocidad, para
  elegir el provider de búsqueda una sola vez.

  ### Contexto

  La arquitectura elige Meilisearch (MIT, un servicio más en Docker) detrás del puerto de búsqueda que ya existe, con
  PostgreSQL como respaldo, sujeto a este spike. Regla de decisión:
  - elegir Meilisearch si pasa el set de consultas y cumple 100 ms (sugerencias) / 300 ms (búsqueda) en el percentil
    95 mientras PostgreSQL falla en errores de tipeo o sinónimos;
  - elegir PostgreSQL potenciado si los dos pasan y cumplen los objetivos;
  - si el motor necesita más memoria de la que el VPS objetivo puede dar, elegir PostgreSQL y dejar anotado qué se
    pierde.

  Timebox: 2 días. Arquitectura: `architecture.md` (Spikes).

  ### Criterios de aceptación
  - Se carga una muestra de unos 50 productos de ropa, con textos `es` y `en`, en Meilisearch y en PostgreSQL con las
    extensiones de acentos y trigramas.
  - Se corre el mismo set de consultas en los dos: errores de tipeo ("remra"), acentos faltantes ("pantalon"),
    sinónimos ("buzo" / "sudadera"), conteos por faceta de talle, color y precio, y sugerencias por prefijo.
  - Se mide la latencia en el percentil 95 de sugerencias y búsqueda, y la memoria del contenedor del motor.
  - Queda escrito cómo sigue la columna de búsqueda GENERATED del respaldo de PostgreSQL a las traducciones por
    idioma.
  - La decisión queda registrada con la regla de decisión aplicada.

  ### Entregable del spike

  Una nota en la carpeta de la story con la tabla de resultados del set de consultas, las latencias, el uso de
  memoria, el provider elegido, la forma del documento del índice por idioma, y las notas de migración para el
  respaldo de PostgreSQL (para `schema-migration`).

  ### Notas de despliegue

  ninguna

  Bloqueado por: nada

**Solo planificación** — GitHub: GH-6 · Cubre: AC3 · Áreas: api (solo lectura) · Datos: Product (muestra) · Wave 1 ·
Bloqueado por: nada

### S3 — Design / Dirección visual, inventario de componentes y wireframes mobile

**Issue**

- **Título**: Design / Visual direction, component inventory and mobile wireframes
- **Etiquetas**: enhancement, design
- **Cuerpo**:

  ### User story

  Como vendedor que mira la demo, cuando abro la tienda en mi celular, quiero que se vea como una tienda real y
  confiable, y no como una plantilla, para imaginarme mis productos en ella.

  ### Contexto

  La base es una plantilla neutra (opción C): sin una marca fuerte, pero no puede leerse como "demo" (señal WRONG del
  PRD). Los tokens visuales pasan a ser el punto de fork `apps/web/src/app/globals.css`, así que la dirección tiene
  que poder expresarse como tokens (colores, tipografía, radio, espaciado) sobre la base de shadcn que ya existe.
  Fuera de alcance: el aspecto del admin. PRD: `prd.md` (MVP › Diseño) · Arquitectura: `architecture.md`.

  ### Criterios de aceptación
  - Una dirección visual: paleta de colores (tema claro, con un contraste que pase WCAG AA), escala tipográfica,
    radio y espaciado, escritos como valores que se mapean a los tokens de `globals.css`.
  - Un logo demo (SVG), neutro y reemplazable.
  - Un inventario de componentes del storefront (header, drawer de categorías, breadcrumbs, tarjeta de producto,
    filtros por faceta, buscador con sugerencias, selector de variantes, galería, línea del carrito, pasos del
    checkout, estados vacíos y de error), cada uno marcado como componente de shadcn existente o nuevo.
  - Wireframes mobile del recorrido de compra: home → listado de categoría con filtros → búsqueda con sugerencias →
    ficha → carrito → checkout (invitado y con sesión) → confirmación, más la página sin resultados.
  - Notas de escritorio para las mismas pantallas, donde cambia el layout.
  - Revisado y aprobado por el desarrollador.

  ### Notas de desarrollo

  Insumos: el PRD, las tiendas de referencia de
  `docs/E-commerce marca blanca referencias y checklist de características.md` (referencias de UX) y los componentes
  de shadcn que hay en `apps/web/src/components/ui/`. Se trabaja en Claude Design o Chat. La entrega va en
  `docs/storefront-foundation/design/` (tabla de tokens, logo, inventario de componentes, imágenes o links de los
  wireframes).

  ### Notas de despliegue

  ninguna

  Bloqueado por: nada

**Solo planificación** — GitHub: GH-7 · Cubre: AC13, AC11 · Áreas: diseño · Datos: ninguno · Wave 1 · Bloqueado por: nada

### S4 — Marketing / Marca demo, tono de voz, guión para vendedores y textos informativos

**Issue**

- **Título**: Marketing / Demo brand, tone of voice, seller script and informational copy
- **Etiquetas**: enhancement, marketing
- **Cuerpo**:

  ### User story

  Como desarrollador que le muestra la plataforma a un vendedor potencial, cuando presento la demo, quiero un nombre
  de marca creíble, un tono consistente y un guión corto, para que el vendedor vea una tienda real y yo pueda medir si
  la usaría.

  ### Contexto

  El PRD mide el éxito con 5 entrevistas a vendedores (3 de 5 la usarían; 0 de 5 la llaman "una demo"). El guión es
  la herramienta de medición. El nombre de marca y los datos de contacto pasan a ser valores de
  `apps/web/src/config/brand.ts` (punto de fork #1), así que tienen que ser lo bastante neutros como para
  cambiarlos. PRD: `prd.md` (MVP › Marketing, Métricas de éxito).

  ### Criterios de aceptación
  - Un nombre de marca demo, un tagline de una línea y una guía de tono de voz (3 a 5 reglas, con ejemplos) en `es` y
    `en`.
  - Un guión para mostrarles la demo a vendedores (unos 10 minutos): qué mostrar, las tareas cronometradas (comprar
    en el celular en menos de 3 minutos; encontrar un producto que se nombra en menos de 30 segundos) y las preguntas
    de la entrevista que miden las métricas del PRD.
  - Textos de las páginas informativas en `es` y `en`: nosotros, preguntas frecuentes, contacto, envíos y
    devoluciones, privacidad y términos (las páginas legales como plantillas marcadas como tales, no como
    asesoramiento legal).
  - Textos del hero del home y de la confirmación de la orden (página y email).
  - Revisado y aprobado por el desarrollador.

  ### Notas de desarrollo

  Se trabaja en Claude Chat. La entrega va en `docs/storefront-foundation/marketing/` (marca, guía de tono, guión y
  archivos de textos listos para pasar a `apps/web/src/i18n/messages/`). Sin datos personales en los ejemplos.

  ### Notas de despliegue

  ninguna

  Bloqueado por: nada

**Solo planificación** — GitHub: GH-8 · Cubre: AC14, AC9, AC10 · Áreas: marketing · Datos: ninguno · Wave 1 · Bloqueado
por: nada

### S5 — Content / Catálogo demo: productos, fotos, textos y sinónimos

**Issue**

- **Título**: Content / Demo catalog: products, photos, copy and synonyms
- **Etiquetas**: enhancement, content
- **Cuerpo**:

  ### User story

  Como vendedor que mira la demo, cuando recorro el catálogo, quiero productos realistas con talles, colores,
  productos agotados y descuentos, para creer que la tienda puede con mi propio catálogo.

  ### Contexto

  Opción C: un catálogo realista de ropa y accesorios ejercita el modelo (variantes, stock por variante,
  colecciones). Son datos, no código del núcleo: el dataset demo se carga aparte del seed del núcleo para que un fork
  lo reemplace (arquitectura). El estilo de las fotos sigue a S3; los nombres y el tono siguen a S4. La licencia de
  las fotos tiene que permitir redistribuirlas en un repo público. PRD: `prd.md` (MVP › Contenido) · Arquitectura:
  `architecture.md`.

  ### Criterios de aceptación
  - Entre 30 y 50 productos en un árbol de categorías de 2 niveles (por ejemplo, mujer / hombre / accesorios, con
    subcategorías).
  - Cada producto tiene opciones y variantes (talle y/o color) con stock por variante; al menos 3 productos están
    agotados, al menos 5 tienen una variante agotada y al menos 5 tienen un precio con descuento.
  - Nombre y descripción de cada producto en `es` y `en`; precios en UYU.
  - Entre 1 y 4 fotos por producto, cada una con su origen y su licencia registrados.
  - Una lista de sinónimos por idioma (al menos 20 grupos, por ejemplo "buzo / sudadera / hoodie").
  - Todo en un formato legible por máquina que el seed pueda cargar (el formato se acuerda con S8).
  - Revisado y aprobado por el desarrollador.

  ### Notas de desarrollo

  Se trabaja en Claude Chat (textos, sinónimos) y con una fuente de imágenes de licencia libre o imágenes generadas.
  La entrega va en `docs/storefront-foundation/content/` hasta que S8 la mueva al lugar del dataset demo.

  ### Notas de despliegue

  ninguna

  Bloqueado por: S3, S4

**Solo planificación** — GitHub: GH-9 · Cubre: AC12, AC10 · Áreas: contenido · Datos: ninguno · Wave 2 · Bloqueado por:
S3, S4

### S6 — API / Variantes, opciones y traducciones del catálogo

**Issue**

- **Título**: API / Catalog variants, options and translations
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente de la tienda, cuando miro un producto, quiero ver sus talles y colores con su propio stock y su texto
  en mi idioma, para elegir el artículo correcto.

  ### Contexto

  Decisiones de la arquitectura:
  - producto → opciones → variantes (cada una con SKU, stock y un precio opcional); los nombres y valores de las
    opciones son datos, el núcleo no conoce ningún rubro;
  - el texto del producto pasa a traducciones por idioma (por defecto `es`);
  - el stock pasa del producto a la variante.

  Esta story es solo API + tipos + el cambio mínimo en el admin, porque es el contrato compartido del catálogo sobre
  el que construyen S8, S9, S10, S11 y S16; con una página del storefront quedaría demasiado grande. Fuera de
  alcance: un editor completo de variantes en el admin (épica del admin).

  ### Criterios de aceptación
  - Los productos tienen opciones y variantes; cada variante tiene SKU, stock y un precio opcional; los productos
    existentes reciben una variante por defecto con una migración de datos, sin perder stock ni precio.
  - El texto del producto (nombre, descripción) sale de las traducciones; `GET /products` y `GET /products/:slug`
    devuelven el texto del idioma del pedido (`Accept-Language`, con `es` como respaldo), las opciones, las variantes
    y su stock.
  - Al crear una orden y al confirmar un pago, el stock se valida y se descuenta por variante.
  - El formulario de producto del admin sigue funcionando: crear y editar un producto edita su variante por defecto y
    su texto en `es`, sin pantallas nuevas en el admin.
  - La búsqueda de PostgreSQL sigue funcionando sobre el texto traducido (con la forma que defina la nota de S2).
  - Tests unitarios de los servicios de products y orders con `test/factories/` (factories nuevas de variante y
    traducción).
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/api/src/modules/products/` (módulo canónico): el repositorio mapea filas a entidades y las escrituras
  múltiples usan `$transaction`. Orders: la validación de stock y `confirmAndDecrementStock` en `orders.service.ts`.
  Contratos en `packages/types/src/product.types.ts`. Admin: `apps/web/src/app/[locale]/admin/products/product-form.tsx`
  y `app/actions/admin/products.ts`. Loguear eventos `products.variant.*` con `requestId`.

  ### Notas de despliegue

  Migración (con `schema-migration`, nunca `migrate dev`): opciones, variantes, traducciones, ítems de orden por
  variante, la migración de datos a variantes por defecto y el cambio de la columna de búsqueda. Sin claves de entorno
  nuevas. El seed del núcleo se actualiza al nuevo modelo.

  Bloqueado por: S2

**Solo planificación** — GitHub: GH-10 · Cubre: AC4, AC10, AC15 · Áreas: api, types, web (formulario del admin) · Datos:
Product, ProductOption, ProductVariant, ProductTranslation, OrderItem · Wave 2 · Bloqueado por: S2

### S7 — Storefront / Estructura del sitio: header, footer, menú de categorías, breadcrumbs y tema

**Issue**

- **Título**: Storefront / Site shell: header, footer, category menu, breadcrumbs and theme
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente de la tienda en mi celular, cuando llego a cualquier página, quiero un header claro, un menú de
  categorías y breadcrumbs, para saber siempre dónde estoy y cómo ir a otro lado.

  ### Contexto

  Aplica la dirección visual de S3 a los puntos de fork: los tokens en `globals.css` y los valores de marca en
  `brand.ts` (el nombre de S4). El menú de categorías y los breadcrumbs salen del endpoint del árbol de categorías
  que ya existe. Corrige las páginas actuales que usan `next/link` con el prefijo de idioma armado a mano y textos en
  inglés escritos en el código. El header deja un lugar para el buscador (S13) y el contador del carrito (S11). Solo
  web a propósito: los endpoints de categorías ya existen y no necesitan cambios. Fuera de alcance: el
  comportamiento de búsqueda, carrito y cuenta.

  ### Criterios de aceptación
  - Un layout del storefront con header (logo, menú de categorías, lugares para búsqueda, carrito y cuenta), footer
    (links a las páginas informativas, contacto desde `brand.ts`) y un link para saltar al contenido.
  - El menú de categorías es jerárquico y se abre como drawer en celular; los breadcrumbs aparecen en las rutas de
    categoría y de producto.
  - Los tokens del tema y los valores de marca vienen de S3 y S4, y solo viven en `globals.css` y `brand.ts`.
  - Todas las páginas existentes del storefront usan `Link` de `i18n/navigation` y tienen sus textos en `es.json` y
    `en.json`.
  - Un spec de Playwright en viewport de celular abre el drawer, navega a una categoría y verifica los breadcrumbs,
    con selectores `data-testid`.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/web/src/app/[locale]/layout.tsx` (estructura), componentes nuevos en `src/components/` (storefront, no
  `admin/`). Lectura del árbol de categorías en `src/lib/api.ts` (`apiFetch` con tags). `sheet` de shadcn para el
  drawer (ya instalado). `GET /categories/tree` en `categories/`.

  ### Notas de despliegue

  ninguna

  Bloqueado por: S3

**Solo planificación** — GitHub: GH-11 · Cubre: AC1, AC10, AC13 · Áreas: web · Datos: Category (lectura) · Wave 2 ·
Bloqueado por: S3

### S8 — Platform / Dataset demo y seed

**Issue**

- **Título**: Platform / Demo dataset and seed
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como desarrollador de la plataforma que hace un fork para un cliente, cuando armo una tienda, quiero que el
  catálogo demo se cargue con un solo comando y se pueda reemplazar sin tocar el núcleo, para que todos los entornos
  muestren la misma tienda realista.

  ### Contexto

  Arquitectura: el catálogo demo es un dataset (datos y fotos) que carga el seed, separado del seed del núcleo, para
  que un fork lo reemplace o lo descarte. Las fotos van a MinIO a través del modelo de imágenes que ya existe. Esta
  story es solo de plataforma (datos y seed) porque no tiene una pantalla propia; S9 y S10 muestran su resultado.

  ### Criterios de aceptación
  - El contenido de S5 vive en un lugar de dataset demo fuera del seed del núcleo, en el formato que usó S5.
  - Un comando carga el dataset demo (categorías, productos, opciones, variantes, traducciones, fotos a MinIO,
    sinónimos) y es idempotente.
  - El seed del núcleo sigue funcionando sin el dataset demo (una tienda vacía con un usuario admin).
  - El README explica cómo un fork reemplaza o quita el dataset.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/api/prisma/seed.ts` (mantenerlo idempotente), el puerto de uploads/storage para MinIO, `ProductImage` con
  estado `READY`. Los sinónimos se guardan para que S10 los envíe al motor.

  ### Notas de despliegue

  Cambio en los datos del seed (dataset demo). El bucket de MinIO tiene que existir (las claves `S3_*` ya están en
  `.env.example`).

  Bloqueado por: S5, S6

**Solo planificación** — GitHub: GH-12 · Cubre: AC12 · Áreas: api (seed), infra · Datos: todas las entidades del catálogo,
objetos de MinIO · Wave 3 · Bloqueado por: S5, S6

### S9 — Storefront / Ficha de producto con variantes, galería y stock

**Issue**

- **Título**: Storefront / Product page with variants, gallery and stock
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente de la tienda, cuando abro un producto, quiero ver sus fotos, elegir mi talle y color y saber si hay
  stock, para agregar al carrito el artículo correcto.

  ### Contexto

  Usa el contrato de producto de S6. La ficha siempre lee PostgreSQL a través de la API, así que el precio y el stock
  son exactos (arquitectura). El selector de variantes es una isla cliente chica; el resto es un Server Component. Las
  variantes agotadas siguen visibles pero no se pueden elegir. Solo web a propósito: S6 entrega el lado API del mismo
  comportamiento. Fuera de alcance: el carrito en sí (S11 conecta el botón al carrito del servidor; hasta entonces
  queda el botón de agregar al carrito que ya existe).

  ### Criterios de aceptación
  - La ficha muestra el nombre y la descripción traducidos, el precio en UYU (con el precio original cuando hay
    descuento), una galería con `next/image` y los selectores de opciones.
  - Al elegir una combinación se ve el estado de stock de esa variante (en stock, pocas unidades, agotado); las
    combinaciones agotadas quedan deshabilitadas.
  - La variante elegida queda en la URL, así un link compartido abre la misma variante.
  - Un spec de Playwright elige una variante y verifica el estado de stock en viewport de celular, con
    `data-testid`.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/web/src/app/[locale]/products/[slug]/page.tsx`, `getProduct` en `src/lib/api.ts` (tags `products` y
  `product:<slug>`), `e2e/pages/product.page.ts`. Formato de precio con `Intl.NumberFormat` y la moneda de la tienda.

  ### Notas de despliegue

  ninguna

  Bloqueado por: S6, S7

**Solo planificación** — GitHub: GH-13 · Cubre: AC4, AC10 · Áreas: web · Datos: Product, ProductVariant (lectura) · Wave 3 ·
Bloqueado por: S6, S7

### S10 — Storefront / Motor de búsqueda y listado con facetas

**Issue**

- **Título**: Storefront / Search engine and faceted product list
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente de la tienda, cuando recorro una categoría, quiero filtrar por talle, color, precio y stock, con
  conteos, y ordenar los resultados, para llegar a lo que busco en pocos toques.

  ### Contexto

  Arquitectura:
  - la búsqueda y el listado de productos comparten un mismo camino a través del puerto de búsqueda (una consulta
    vacía significa "navegar");
  - el puerto suma filtros, orden y conteos por faceta;
  - el provider es el que eligió S2 (se espera Meilisearch), con un índice por idioma;
  - una cola de BullMQ en el módulo de búsqueda reindexa los productos cuando cambia el catálogo;
  - el adapter de PostgreSQL implementa el mismo contrato como respaldo (sin sinónimos).

  Fuera de alcance: el buscador del header y la página sin resultados (S13).

  ### Criterios de aceptación
  - El listado de productos y las páginas de categoría muestran filtros por faceta con conteos (categoría, talle,
    color, rango de precio, solo en stock), orden (relevancia, precio, novedades) y paginación.
  - Los filtros, el orden y la página viven en la URL; una recarga o un link compartido muestran los mismos
    resultados.
  - Las escrituras del catálogo (producto, variante, traducción, stock, categoría) actualizan el índice en pocos
    segundos; el reindexado completo desde el admin sigue disponible.
  - La API arranca y el CI pasa sin un host del motor configurado (responde el adapter de PostgreSQL).
  - Tests unitarios del servicio de búsqueda, del job de sincronización y de los dos adapters contra el mismo
    contrato, con `test/factories/`.
  - Un spec de Playwright aplica un filtro por faceta, verifica el conteo y la URL, y recarga, con `data-testid`.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/api/src/modules/search/` (el puerto `providers/search-provider.interface.ts` y los adapters `postgres-fts` y
  `stub` que ya existen; el provider de FTS es la excepción permitida a `PrismaService`). El patrón de cola de
  `newsletter/`. Contratos en `packages/types/src/search.types.ts`. Web: `src/app/[locale]/products/page.tsx` y las
  rutas de categoría, lecturas en `src/lib/api.ts`. Loguear eventos `search.index.*`.

  ### Notas de despliegue

  Un servicio nuevo de motor de búsqueda en `docker-compose.yml` (y en producción); claves de entorno para su host y
  su API key (default `''`), y `SEARCH_PROVIDER` suma el nuevo valor, todo en `configuration.ts` y `.env.example`. Un
  reindexado completo después del despliegue.

  Bloqueado por: S2, S6, S7

**Solo planificación** — GitHub: GH-14 · Cubre: AC2, AC3 · Áreas: api, types, web, infra · Datos: índice de búsqueda,
Product (lectura) · Wave 3 · Bloqueado por: S2, S6, S7

### S11 — Storefront / Carrito persistente en el servidor

**Issue**

- **Título**: Storefront / Persistent cart on the server
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente de la tienda, cuando vuelvo a la tienda más tarde o desde otra pestaña, quiero que mi carrito siga ahí,
  para no tener que buscar mis artículos de nuevo.

  ### Contexto

  Arquitectura: el carrito deja de vivir solo en el navegador (Zustand + localStorage) y pasa a la API de carrito que
  ya existe sobre Redis, identificado con una cookie de sesión de invitado. Las líneas del carrito apuntan a una
  variante (S6). La fusión con el carrito del usuario al hacer login es S14. Fuera de alcance: el checkout.

  ### Criterios de aceptación
  - "Agregar al carrito" en la ficha agrega la variante elegida a través de una Server Action; el header muestra la
    cantidad de artículos.
  - La página del carrito lista las líneas (foto, nombre, variante, precio unitario, cantidad, total de la línea),
    permite cambiar la cantidad y quitar líneas, y muestra el subtotal en UYU.
  - El carrito sobrevive a una recarga y a una pestaña nueva; un invitado lo conserva con la cookie de sesión hasta
    que vence.
  - La cantidad no puede superar el stock de la variante; un mensaje claro en `es`/`en` explica por qué.
  - Tests unitarios de los cambios en el servicio de carrito, con `test/factories/`.
  - Se actualiza `checkout.spec.ts`: agregar una variante, recargar, y la línea sigue ahí, con `data-testid`.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/api/src/modules/cart/` (repositorio de Redis, claves `cart:guest:<id>`, manejo del header de sesión en el
  controller). `apps/web/src/app/actions/cart.ts` (hoy es un stub que lee la cookie literal `'session'`: usar
  `SESSION_COOKIE` y la cookie de invitado), `src/stores/cart.store.ts` (se retira),
  `components/add-to-cart-button.tsx`. Loguear eventos `cart.*`.

  ### Notas de despliegue

  ninguna

  Bloqueado por: S6, S7

**Solo planificación** — GitHub: GH-15 · Cubre: AC5 · Áreas: api, types, web · Datos: carrito en Redis · Wave 3 ·
Bloqueado por: S6, S7

### S12 — Storefront / Páginas informativas

**Issue**

- **Título**: Storefront / Informational pages
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente de la tienda, cuando tengo dudas sobre envíos, devoluciones o quién está detrás de la tienda, quiero
  páginas claras en mi idioma, para confiar lo suficiente como para comprar.

  ### Contexto

  Usa los textos de S4. Las páginas hoy existen como placeholders bajo `(info)/`. Son Server Components estáticos con
  los textos de los archivos de mensajes. El formulario de contacto con email al admin queda fuera de alcance acá (no
  está en el MVP de esta épica; contacto muestra el email de la marca). Solo web porque las páginas no necesitan la
  API.

  ### Criterios de aceptación
  - Nosotros, preguntas frecuentes, contacto, envíos y devoluciones, privacidad y términos muestran los textos de S4
    en `es` y `en`, con links desde el footer.
  - Cada página tiene su propio título y meta descripción.
  - Un spec de Playwright abre cada página desde el footer, con `data-testid`.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/web/src/app/[locale]/(info)/*`, textos en `src/i18n/messages/`. Metadata API por página.

  ### Notas de despliegue

  ninguna

  Bloqueado por: S4, S7

**Solo planificación** — GitHub: GH-16 · Cubre: AC9, AC10 · Áreas: web · Datos: ninguno · Wave 3 · Bloqueado por: S4, S7

### S13 — Storefront / Buscador del header con sugerencias y página sin resultados

**Issue**

- **Título**: Storefront / Header search with suggestions and a no-results page
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente de la tienda, cuando sé lo que quiero, quiero escribirlo en el header y ver sugerencias mientras
  tipeo, incluso con un error de tipeo o sin acentos, para llegar al producto en segundos.

  ### Contexto

  Construye sobre el puerto de búsqueda y el motor de S10. Las sugerencias devuelven productos y categorías; los
  sinónimos salen de las listas de S5, a través de S8, y se envían al motor al reindexar. La página sin resultados
  ofrece "¿quisiste decir…?" y las categorías principales. Objetivos: sugerencias en menos de 100 ms y resultados en
  menos de 300 ms (percentil 95, del lado del servidor).

  ### Criterios de aceptación
  - El buscador del header muestra sugerencias de productos y categorías mientras se tipea; al elegir una, se abre.
  - Al enviar la búsqueda se ve la página de resultados, que reusa las facetas y el orden de S10.
  - "remra" encuentra "remera", "pantalon" encuentra "pantalón", y un sinónimo de la lista encuentra su grupo, en
    `es` y `en`.
  - La página sin resultados sugiere una corrección y las categorías principales.
  - Los tiempos del servidor de sugerencias y búsqueda se loguean; el percentil 95 sobre el catálogo demo cumple
    100 ms / 300 ms.
  - Un spec de Playwright tipea una consulta con un error, elige una sugerencia y verifica la página sin resultados,
    con `data-testid`.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `GET /search` y `GET /search/suggest` en `search/`; el resultado de sugerencias suma categorías. Isla cliente para
  el buscador (con debounce), página de resultados bajo `src/app/[locale]/search/`. Loguear `search.query.*` con los
  tiempos (sin datos personales).

  ### Notas de despliegue

  Un reindexado después del despliegue para enviar los sinónimos.

  Bloqueado por: S10

**Solo planificación** — GitHub: GH-17 · Cubre: AC3 · Áreas: api, types, web · Datos: índice de búsqueda, sinónimos · Wave
4 · Bloqueado por: S10

### S14 — Storefront / Registro y login de comprador, y fusión del carrito

**Issue**

- **Título**: Storefront / Buyer registration, login and cart merge
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente que vuelve a la tienda, cuando quiero comprar más rápido la próxima vez, quiero crear una cuenta y
  hacer login desde la tienda, conservando lo que tenía en el carrito, para que el checkout sea más rápido.

  ### Contexto

  Arquitectura: las cuentas de comprador reusan la autenticación actual (cookie de sesión con el JWT, rol
  `CUSTOMER`). El storefront tiene sus propias páginas de login y registro; el login del admin queda como está, y la
  redirección depende del rol (hoy el login siempre manda a `/admin`). Al hacer login, el carrito de invitado se
  fusiona con el del usuario (`POST /cart/merge`). Fuera de alcance: historial de pedidos, edición del perfil y
  recuperación de contraseña (no-objetivos del PRD).

  ### Criterios de aceptación
  - Páginas de registro y login en el storefront, con formularios validados con Zod y errores en `es`/`en`.
  - Después del login, un cliente vuelve a donde estaba (o al home); un admin va al admin.
  - Un carrito de invitado se fusiona con el del usuario al hacer login y al registrarse.
  - El header muestra el estado de la cuenta y una acción para cerrar sesión.
  - Tests unitarios de cualquier cambio en los servicios de auth o carrito, con `test/factories/`.
  - Un spec de Playwright se registra, agrega al carrito como invitado, hace login y encuentra la línea, con
    `data-testid`.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/api/src/modules/auth/` (`POST /auth/register`, `POST /auth/login`), el merge de `cart/`. Web:
  `src/app/actions/auth.ts` (`loginAction`; sumar `registerAction`), `src/lib/auth.ts` (`SESSION_COOKIE`,
  `getCurrentUser`), `src/app/[locale]/login/` (hoy usa los textos de `admin.login`). Loguear eventos `auth.*`; nunca
  loguear contraseñas ni tokens.

  ### Notas de despliegue

  ninguna

  Bloqueado por: S11

**Solo planificación** — GitHub: GH-18 · Cubre: AC6, AC5 · Áreas: api, web · Datos: User, carrito en Redis · Wave 4 ·
Bloqueado por: S11

### S15 — Storefront / Home con hero y productos destacados

**Issue**

- **Título**: Storefront / Home page with hero and featured products
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente de la tienda, cuando abro la tienda, quiero un home que muestre qué vende y sus mejores productos,
  para empezar a recorrerla enseguida.

  ### Contexto

  Usa el texto del hero de S4, la tarjeta de producto de S9 y el listado de S10 (destacados = un orden o una marca en
  los datos demo; sin edición desde el admin en esta épica). El home es la primera página que mide Lighthouse, así
  que tiene que quedar liviano (Server Component, imágenes optimizadas). Solo web a propósito: lee endpoints que S6 y
  S10 ya entregan.

  ### Criterios de aceptación
  - Un hero con el texto de S4 y un llamado a la acción, productos destacados y links a las categorías principales.
  - Textos en `es` y `en`; imágenes con `next/image`.
  - Un spec de Playwright verifica el hero y abre un producto destacado, con `data-testid`.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/web/src/app/[locale]/page.tsx` (hoy un placeholder). Lecturas en `src/lib/api.ts` con tags de caché.

  ### Notas de despliegue

  ninguna

  Bloqueado por: S9, S10

**Solo planificación** — GitHub: GH-19 · Cubre: AC9, AC11 · Áreas: web · Datos: Product (lectura) · Wave 4 · Bloqueado por:
S9, S10

### S16 — Storefront / Checkout con envío, copia en la orden y pago stub

**Issue**

- **Título**: Storefront / Checkout with shipping, order snapshot and stub payment
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente de la tienda, cuando mi carrito está listo, quiero ingresar mi email y mi dirección, ver el costo de
  envío y pagar, como invitado o con mi cuenta, para completar la compra rápido desde el celular.

  ### Contexto

  Arquitectura:
  - la orden guarda una copia del email del comprador, la dirección de envío y el costo de envío;
  - el envío es una tarifa fija con un monto de envío gratis, desde config;
  - la moneda de la tienda es config (UYU, reemplaza a `STRIPE_CURRENCY`);
  - acá se generaliza el puerto de pagos para que devuelva la siguiente acción del comprador, y el adapter stub simula
    la redirección y el webhook, así el recorrido completo funciona antes de tener la pasarela real (S17);
  - no se reserva stock (riesgo aceptado).

  Fuera de alcance: cupones de descuento y varias pasarelas a la vez.

  ### Criterios de aceptación
  - Una página de checkout para invitados (email, dirección) y para clientes con sesión (email precargado), con
    errores en `es`/`en`.
  - El envío muestra la tarifa fija, o gratis por encima del monto; el total está en UYU.
  - Al confirmar la orden se guarda la copia de los datos del comprador y se devuelve la siguiente acción; con el
    stub, el comprador llega a una página de confirmación que muestra la orden pagada.
  - El email de confirmación se encola al email de la copia, así les llega a los invitados.
  - La API arranca y el CI pasa con todas las claves de proveedores vacías.
  - Tests unitarios de los cambios en los servicios de orders y payments, con `test/factories/`.
  - `checkout.spec.ts` cubre el recorrido completo como invitado y como cliente con sesión en viewport de celular,
    con `data-testid`.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/api/src/modules/orders/` (`create-order.dto.ts` ya acepta un `shippingAddress` que no se guarda),
  `payments/` (`providers/payment-provider.interface.ts`, `stub.provider.ts`; `payments/` es la referencia de puerto
  de proveedor), `src/queues/emails/`. Config en `src/config/configuration.ts`. Web: `src/app/[locale]/checkout/` y
  una Server Action en `src/app/actions/`. Loguear `orders.order.created` y `payments.*` con `requestId`; sin
  direcciones en los logs.

  ### Notas de despliegue

  Migración (con `schema-migration`): los campos de la copia de los datos del comprador en `Order`. Claves de entorno:
  moneda de la tienda, tarifa fija de envío, monto de envío gratis y pasarelas activas (con defaults seguros), en
  `configuration.ts` y `.env.example`.

  Bloqueado por: S11, S14

**Solo planificación** — GitHub: GH-20 · Cubre: AC7, AC8 · Áreas: api, types, web · Datos: Order, OrderItem, Payment · Wave
5 · Bloqueado por: S11, S14

### S17 — API / Pasarela de pago local en modo test

**Issue**

- **Título**: API / Local payment provider in test mode
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como cliente de la tienda, cuando pago, quiero que me lleven a una página de pago local conocida y volver a mi
  confirmación, para pagar de forma segura con los medios que uso en Uruguay.

  ### Contexto

  Implementa la pasarela que eligió S1 (se espera Mercado Pago) como un adapter del puerto que generalizó S16:
  iniciar un pago devuelve una redirección; el webhook de la pasarela se verifica una sola vez en la API; la app web
  solo reenvía el cuerpo sin modificar. Los datos de tarjeta nunca pasan por la plataforma. Las páginas de retorno
  que ve el comprador (éxito, fallo) también son parte de esta story. Fuera de alcance: devoluciones y varias
  pasarelas visibles a la vez.

  ### Criterios de aceptación
  - Con las claves de test de la pasarela configuradas, un invitado y un cliente con sesión completan un pago en UYU
    en su sandbox y vuelven a la página de confirmación; la orden queda pagada y el stock se descuenta.
  - El webhook se verifica y es idempotente (un evento repetido no cambia nada); los pagos fallidos o cancelados
    muestran una página clara en `es`/`en` y conservan el carrito.
  - Con las claves vacías responde el adapter stub y el CI pasa.
  - Tests unitarios del adapter (verificación de firma, mapeo de estados) y del servicio de pagos, con
    `test/factories/`.
  - El recorrido de Playwright sigue pasando con el stub.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  `apps/api/src/modules/payments/providers/` (el adapter nuevo junto a `stripe.provider.ts` y `stub.provider.ts`),
  `webhook-events.repository.ts` para la idempotencia; el enum `PaymentProvider` ya tiene `MERCADO_PAGO`. Web: el
  reenvío del webhook en `src/app/api/webhooks/` (generalizar la ruta o sumar una, según S1) y las páginas de retorno
  del pago. Loguear `payments.webhook.*`; nunca loguear tokens.

  ### Notas de despliegue

  Claves de entorno para el token de acceso y el secreto del webhook de la pasarela (default `''`) en
  `configuration.ts` y `.env.example`; la URL del webhook registrada en el sandbox de la pasarela.

  Bloqueado por: S1, S16

**Solo planificación** — GitHub: GH-21 · Cubre: AC8 · Áreas: api, web · Datos: Payment, WebhookEvent, Order · Wave 6 ·
Bloqueado por: S1, S16

### S18 — Storefront / SEO, rendimiento y el recorrido completo en celular

**Issue**

- **Título**: Storefront / SEO, performance and the full mobile journey
- **Etiquetas**: enhancement
- **Cuerpo**:

  ### User story

  Como vendedor que evalúa la plataforma, cuando yo o mis clientes abrimos la tienda en el celular, quiero que cargue
  rápido y que Google la encuentre, para que realmente pueda vender.

  ### Contexto

  Cierra la épica contra las métricas del PRD: Lighthouse 90+ en celular en todas las categorías para el home, el
  listado, la ficha, el carrito y el checkout; SEO básico (metadatos, sitemap, datos estructurados de producto); y
  una corrida de punta a punta del recorrido completo. Corrige lo que revelen las mediciones; no suma funcionalidades,
  y por eso es casi solo web (un arreglo en la API entra si una medición lo señala).

  ### Criterios de aceptación
  - Cada página del storefront tiene título, meta descripción y tags Open Graph por idioma; las fichas incluyen datos
    estructurados `Product` de schema.org; un sitemap lista las páginas públicas por idioma.
  - Lighthouse en celular da 90+ en todas las categorías en el home, el listado, la ficha, el carrito y el checkout,
    y los reportes quedan guardados en la carpeta de la story.
  - Pasa una corrida de Playwright del recorrido completo en viewport de celular: home → categoría con un filtro →
    búsqueda con un error de tipeo → variante de producto → carrito → checkout como invitado → pago stub →
    confirmación.
  - Las pruebas cronometradas del guión de S4 (comprar en menos de 3 minutos, encontrar en menos de 30 segundos) se
    hacen con al menos 2 personas y los resultados quedan registrados.
  - `/story-validate GH-<n>` pasa.

  ### Notas de desarrollo

  Metadata API de Next.js (revisar primero `apps/web/node_modules/next/dist/docs/`, es Next 16), una ruta de sitemap y
  JSON-LD en la ficha. `e2e/tests/checkout.spec.ts` y los page objects de `e2e/pages/`.

  ### Notas de despliegue

  ninguna

  Bloqueado por: S8, S12, S13, S15, S17

**Solo planificación** — GitHub: GH-22 · Cubre: AC11, AC10 · Áreas: web · Datos: ninguno · Wave 7 · Bloqueado por: S8,
S12, S13, S15, S17

## Fuera de esta épica

- La reserva de stock durante el checkout y qué significa "pico de demanda" en números (riesgo aceptado hasta que
  haya un objetivo de carga).
- Varias pasarelas visibles al mismo tiempo para el comprador (el puerto lo permite; todavía no hay necesidad de
  negocio).
- La edición de sinónimos y un editor completo de variantes en el admin (épica del admin).
- El formulario de contacto con email al admin (PRD de la plataforma; no está en el MVP de esta épica).
- Historial de pedidos, edición del perfil y recuperación de contraseña (épica posterior de cuenta de cliente).
- La estrategia de marca blanca a largo plazo, fork o configuración (a evaluar cuando la base esté terminada).

## Grafo de dependencias

```mermaid
graph LR
  S1 --> S17
  S2 --> S6
  S2 --> S10
  S3 --> S5
  S3 --> S7
  S4 --> S5
  S4 --> S12
  S5 --> S8
  S6 --> S8
  S6 --> S9
  S6 --> S10
  S6 --> S11
  S7 --> S9
  S7 --> S10
  S7 --> S11
  S7 --> S12
  S9 --> S15
  S10 --> S13
  S10 --> S15
  S11 --> S14
  S11 --> S16
  S14 --> S16
  S16 --> S17
  S8 --> S18
  S12 --> S18
  S13 --> S18
  S15 --> S18
  S17 --> S18
```

## Orden de ejecución

- **Wave 1 (en paralelo):** S1, S2, S3, S4
- **Wave 2 (en paralelo):** S5 (después de S3, S4) · S6 (después de S2) · S7 (después de S3)
- **Wave 3 (en paralelo):** S8 (después de S5, S6) · S9 (después de S6, S7) · S10 (después de S2, S6, S7) · S11
  (después de S6, S7) · S12 (después de S4, S7)
- **Wave 4 (en paralelo):** S13 (después de S10) · S14 (después de S11) · S15 (después de S9, S10)
- **Wave 5:** S16 (después de S11, S14)
- **Wave 6:** S17 (después de S1, S16)
- **Wave 7:** S18 (después de S8, S12, S13, S15, S17)

Dentro de una wave, S9, S10 y S11 tocan `apps/web`, pero en rutas distintas; S10 y S11 tocan `packages/types` en
archivos distintos. Si dos stories terminan editando el mismo archivo, se mergea una antes de empezar la otra.

## Cobertura de los criterios de la épica

| Criterio de la épica                                                                                    | Stories                      |
| ------------------------------------------------------------------------------------------------------- | ---------------------------- |
| AC1 navegación: menú de categorías (drawer en celular), breadcrumbs, header, footer                     | S7                           |
| AC2 listado con facetas, orden, paginación y filtros en la URL                                          | S10                          |
| AC3 búsqueda en el header: sugerencias, errores de tipeo, acentos, sinónimos, sin resultados, velocidad | S2, S10, S13                 |
| AC4 ficha con variantes, galería y stock por variante                                                   | S6, S9                       |
| AC5 carrito que persiste entre visitas y se fusiona al hacer login                                      | S11, S14                     |
| AC6 registro y login de comprador en el storefront                                                      | S14                          |
| AC7 checkout como invitado y con cuenta, envío fijo y gratis, UYU                                       | S16                          |
| AC8 pago en modo test con una pasarela uruguaya; página y email de confirmación                         | S1, S16, S17                 |
| AC9 home y páginas informativas                                                                         | S4, S12, S15                 |
| AC10 todo el texto en `es` y `en`, incluidos los productos                                              | S4, S5, S6, S7, S9, S12, S18 |
| AC11 mobile-first, SEO básico, Lighthouse 90+ en celular                                                | S3, S15, S18                 |
| AC12 catálogo demo de 30–50 productos, cargado aparte del núcleo                                        | S5, S8                       |
| AC13 diseño: dirección visual, componentes, wireframes, puntos de fork completados                      | S3, S7                       |
| AC14 marketing: marca demo, tono y guión para vendedores                                                | S4                           |
| AC15 el admin sigue funcionando con el nuevo modelo de catálogo                                         | S6                           |

## Preguntas abiertas

- [ ] Origen y licencia de las fotos del catálogo demo (S5; pregunta abierta del PRD).
- [ ] Tarifa de envío y monto de envío gratis de la demo (S16; cualquier valor sirve, son config).
- [ ] Mismo email de confirmación para invitados y para quienes tienen cuenta, o textos distintos (S4, S16).
- [ ] El tamaño del VPS de producción, que pone el límite de memoria del motor de búsqueda (S2).
- [ ] Porcentaje aceptable de búsquedas sin resultados, cuando haya tráfico (después de la épica).

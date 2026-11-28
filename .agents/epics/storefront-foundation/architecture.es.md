---
type: architecture
slug: storefront-foundation
status: agreed
version: 2
date: 2026-11-27
author: juanjonegris
lang: es
translation-of: architecture.md
---

# Arquitectura — Base del storefront

PRD: [prd.es.md](prd.es.md)

> Copia de lectura en español. La fuente es [`architecture.md`](architecture.md) (en inglés), que es lo que lee
> `plan-slice-epic`. Si cambia una, hay que actualizar la otra.

Cambios en la versión 2 (2026-11-27): facilidad para encontrar productos (PRD versión 2). Un motor de búsqueda
dedicado y open source, detrás del puerto de búsqueda que ya existe, sirve la búsqueda, las sugerencias y el listado
con facetas. Su spike reemplaza al spike anterior de "traducciones y búsqueda".

## Problema y objetivos

El sitio público tiene que convertirse en una tienda que se vea y funcione como una real:

- un catálogo demo realista de ropa y accesorios;
- facilidad para encontrar: menú de categorías, breadcrumbs, filtros por faceta y una búsqueda que tolera errores de
  tipeo, ignora acentos, conoce sinónimos y sugiere mientras se tipea, con sugerencias en menos de 100 ms y
  resultados en menos de 300 ms;
- una ficha de producto con variantes de talle y color;
- un carrito que no se pierde;
- checkout como invitado o con cuenta, que termina en un pago en modo test con una pasarela que opere con comercios
  en Uruguay.

Tiene que ser mobile-first, en `es` y `en`, con precios en UYU y Lighthouse 90+ en celular. Nada específico de la
marca demo ni del rubro ropa puede entrar en el núcleo. La hipótesis del PRD es que un comprador completa una compra
en el celular en menos de 3 minutos, encuentra un producto que se le nombra en menos de 30 segundos, y que 3 de 5
vendedores potenciales la usarían.

## Enfoques considerados

| Opción                                                                                                          | Pros                                                                                          | Contras                                                                  | ¿Elegida? |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------- |
| A. Evolucionar el schema y la API actuales; el storefront consume la API con Server Components y Server Actions | Reusa carrito, órdenes, pagos, búsqueda, auth y la cola de emails; respeta las capas del repo | Requiere migraciones sobre tablas existentes (productos, ítems de orden) | Sí        |
| B. Storefront primero con datos simulados, y la API después                                                     | Avance visible del diseño desde temprano                                                      | Doble trabajo; lo difícil (variantes, pago) queda para el final          | No        |
| C. Adoptar un motor de e-commerce headless (por ejemplo Medusa)                                                 | Variantes y checkout ya resueltos                                                             | Tira el backend actual y contradice el stack elegido                     | No        |

Motor de búsqueda (la segunda decisión principal):

| Opción                                                                                               | Pros                                                                                                                                                                                     | Contras                                                                                                                        | ¿Elegida?            |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| a. PostgreSQL potenciado (extensiones de acentos y trigramas para errores de tipeo, facetas con SQL) | No suma infraestructura                                                                                                                                                                  | Sinónimos, ajuste de relevancia y conteos por faceta se construyen a mano; difícil que se sienta instantáneo mientras se tipea | Respaldo             |
| b. Motor de búsqueda dedicado y open source (Meilisearch, licencia MIT, un contenedor más en Docker) | Tolerancia a errores de tipeo, sinónimos, conteos por faceta, índices por idioma y respuestas en milisegundos de fábrica; entra como un adapter más del puerto de búsqueda que ya existe | Un servicio más que operar; el índice tiene que mantenerse sincronizado con el catálogo                                        | Sí (sujeto al spike) |
| c. Servicio de búsqueda hosteado (por ejemplo Algolia)                                               | Lo más potente, sin nada que operar                                                                                                                                                      | Cuota gratuita limitada y un proveedor cerrado, la dependencia que el PRD quiere evitar                                        | No                   |

## Enfoque recomendado

La opción A.

- **Catálogo:** suma un modelo genérico de opciones y variantes, y traducciones de producto por idioma. El stock
  pasa del producto a la variante.
- **Storefront:** se reconstruye con Server Components sobre los endpoints que ya existen de catálogo, categorías y
  búsqueda. El selector de variantes, el buscador y el carrito son islas cliente chicas.
- **Búsqueda y listado:** la búsqueda, las sugerencias y el listado con facetas pasan todos por el puerto de búsqueda
  que ya existe, ahora respaldado por un motor de búsqueda dedicado con un índice por idioma. Un job en segundo plano
  mantiene el índice sincronizado cuando cambia el catálogo, y el provider de PostgreSQL queda como respaldo.
- **Carrito:** deja de vivir solo en el navegador y pasa a la API de carrito que ya existe sobre Redis. Se
  identifica con una cookie de sesión de invitado, y se fusiona con el carrito del usuario cuando hace login.
- **Checkout:** crea una orden que guarda una copia del email del comprador, la dirección de envío y el costo de
  envío. Después deriva a la pasarela a través de un puerto de pagos generalizado, que devuelve la siguiente acción
  del comprador (en el MVP, una redirección).
- **Confirmación:** el webhook de la pasarela confirma el pago, lo que descuenta stock y encola el email de
  confirmación con la cola actual.
- **Marca demo:** vive en los dos puntos de fork y en un dataset de demostración que el seed carga aparte del seed
  del núcleo.

## Decisiones clave

- **Stack y librerías:** el stack actual. Lo nuevo:
  - un motor de búsqueda dedicado (Meilisearch, open source, MIT) como un servicio más en Docker, y su librería
    cliente, sujeto al spike de búsqueda;
  - el SDK de la pasarela, si el spike de pagos muestra que hace falta (tiene que ser open source o de uso gratuito).
- **Modelo de datos:**
  - Producto → opciones de producto (por ejemplo "Talle" con valores S, M, L) → variantes de producto (una por
    combinación, cada una con su SKU, su stock y un precio opcional que reemplaza al del producto). Los nombres y
    valores de las opciones son datos; el núcleo no conoce ningún rubro.
  - Traducciones de producto: una fila por producto e idioma para los textos que ve el cliente (nombre,
    descripción). El idioma por defecto es `es`.
  - Las líneas del carrito y los ítems de la orden apuntan a una variante, no a un producto.
  - Las órdenes guardan una copia del email del comprador, la dirección de envío y el costo de envío. Así las órdenes
    de invitado quedan completas y el email de confirmación les llega a los invitados.
  - Los precios siguen siendo montos decimales; la moneda es una por tienda, desde config (UYU).
  - Índice de búsqueda: un documento por producto e idioma, con su texto traducido, la ruta de categorías, los
    valores de opción de sus variantes (para las facetas), el rango de precios y el estado de stock. El índice es un
    dato derivado: PostgreSQL sigue siendo la fuente de verdad, y el índice se puede reconstruir desde ahí en
    cualquier momento.
  - Sinónimos: una lista por idioma, que viene con el dataset demo y se envía al motor de búsqueda al reindexar.
  - Almacenamiento: PostgreSQL vía Prisma para todo lo anterior; Redis para los carritos (como hoy); MinIO para las
    imágenes de producto (como hoy); el almacenamiento propio del motor de búsqueda para el índice.
- **Límites:**
  - Las cuentas de comprador reusan la autenticación actual (cookie de sesión con el JWT, rol `CUSTOMER`). El
    storefront tiene sus propias páginas de login y registro; el login del admin queda como está, y la redirección
    depende del rol.
  - Los invitados se identifican con un id de sesión en una cookie, que la API de carrito ya soporta.
  - Los datos de tarjeta nunca pasan por la plataforma: los recoge la página de la pasarela.
  - Los webhooks se verifican una sola vez, en la API; la app web solo reenvía el cuerpo sin modificar.
- **Puertos de proveedores:**
  - El puerto de pagos se generaliza: iniciar un pago devuelve la siguiente acción del comprador (redirigir a una URL
    o confirmar con un token de cliente), en vez de un client secret con forma de Stripe.
  - Se pueden registrar varios adapters, y la config dice cuáles están activos. El MVP activa uno.
  - El primer adapter real lo elige el spike de pagos. El adapter stub sigue siendo el que responde con las claves
    vacías.
  - El puerto de búsqueda crece: la búsqueda recibe filtros y un orden y devuelve conteos por faceta; una consulta
    vacía significa "navegar", así que el listado y la búsqueda comparten un mismo camino; las sugerencias devuelven
    productos y categorías. Un adapter nuevo para el motor de búsqueda se suma a los de PostgreSQL y stub. Si no hay
    un host del motor configurado, responde el adapter de PostgreSQL (sin sinónimos), así la API arranca y el CI pasa.
- **Otras:**
  - No se reserva stock durante el checkout: se valida al crear la orden y se descuenta al confirmarse el pago (como
    hoy). Riesgo aceptado: en un pico de demanda, dos compradores pueden pagar la última unidad.
  - Render: Server Components con el caché por tags que ya usa el catálogo; el carrito y el selector de variantes son
    islas cliente; las imágenes pasan por `next/image`.
  - Facilidad para encontrar: los filtros viven en la URL (se pueden compartir e indexar); el menú de categorías y
    los breadcrumbs salen del árbol de categorías; la página sin resultados usa las sugerencias del motor y las
    categorías principales.
  - Sincronización del índice: las escrituras del catálogo (producto, variante, traducción, stock, categoría) encolan
    un job de reindexado de los productos afectados, en una cola de BullMQ del módulo de búsqueda; el reindexado
    completo sigue disponible para los admins. Los resultados de búsqueda pueden atrasarse unos segundos respecto de
    una escritura; la ficha de producto siempre lee PostgreSQL, así que el stock y el precio que se ven antes de
    comprar son exactos.
  - La tarifa fija de envío y el monto de envío gratis son config de la tienda, no código.
  - El catálogo demo es un dataset (datos y fotos) que carga el seed, separado del seed del núcleo, para que un fork
    lo reemplace o lo descarte.

## Áreas afectadas

- `apps/api`:
  - `products`: opciones, variantes y traducciones; stock por variante.
  - `cart`: las líneas apuntan a una variante.
  - `orders`: ítems por variante; copia de email, dirección y envío del comprador; costo de envío desde config.
  - `payments`: puerto generalizado, registro de pasarelas, el adapter de la primera pasarela local.
  - `search`: puerto más rico (filtros, orden, facetas, sugerencias de categorías), un adapter para el motor de
    búsqueda con índices por idioma y sinónimos, y una cola de sincronización del índice alimentada por las escrituras
    del catálogo.
  - `auth`: sin módulo nuevo; el registro del storefront usa el endpoint que ya existe.
  - `categories`: se leen como están (árbol y por slug).
  - Config: moneda de la tienda, tarifas de envío, pasarelas activas.
- `apps/web`: todas las rutas del storefront bajo `src/app/[locale]/` salvo `admin/` (home, categorías, listado,
  ficha, búsqueda, carrito, checkout, confirmación, login, registro y páginas informativas); Server Actions de
  carrito, checkout y auth; las rutas de retorno del pago y del webhook; mensajes `es` y `en`.
- `packages/types`: contratos de producto (opciones, variantes, traducciones), carrito, orden (pedido de checkout,
  copia de los datos del comprador) y pago (siguiente acción).
- Admin: solo lo que obligue el nuevo modelo de catálogo (el formulario de producto del admin tiene que seguir
  funcionando con variantes). Un editor completo de variantes es parte de la épica del admin.
- `packages/types` también: pedido de búsqueda (filtros, orden) y respuesta (conteos por faceta), sugerencias con
  categorías.
- infra: un servicio de motor de búsqueda en `docker-compose.yml` (y en producción); claves de entorno nuevas para la
  pasarela, el motor de búsqueda y la config de la tienda; el dataset demo con sus fotos y listas de sinónimos.

## Datos y almacenamiento

| Dato                                            | Dónde se guarda                                        | Cómo se lee                                                         | Quién lo escribe                                          |
| ----------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------- | --------------------------------------------------------- |
| Opciones y variantes de producto                | PostgreSQL (entidades nuevas)                          | repositorio de productos → endpoints de listado y detalle           | seed demo; formulario de producto del admin (mínimo)      |
| Stock por variante                              | PostgreSQL, en la variante (sale de `Product`)         | repositorio de productos; órdenes al confirmar el pago              | seed demo; admin; confirmación del pago                   |
| Traducciones de producto (`es`, `en`)           | PostgreSQL (entidad nueva)                             | productos y búsqueda, según el idioma del pedido                    | seed demo; formulario de producto del admin (mínimo)      |
| Categorías                                      | PostgreSQL `Category` (existente)                      | repositorio de categorías → endpoints de árbol y por slug           | seed demo; admin                                          |
| Carrito                                         | Redis `cart:guest:<id>` / `cart:user:<id>` (existente) | repositorio de carrito → endpoints de carrito                       | acciones de carrito del storefront; merge al hacer login  |
| Email, dirección y costo de envío del comprador | PostgreSQL, copia en `Order` (campos nuevos)           | repositorio de órdenes                                              | checkout                                                  |
| Pagos y eventos de webhook                      | PostgreSQL `Payment`, `WebhookEvent` (existentes)      | repositorio de pagos                                                | servicio de pagos; webhook de la pasarela                 |
| Imágenes de producto                            | objetos en MinIO + `ProductImage` (existente)          | endpoints de producto → `next/image`                                | seed demo; subida desde el admin                          |
| Moneda de la tienda, tarifas de envío           | config de la API (env)                                 | servicio de config                                                  | despliegue                                                |
| Índice de búsqueda (por idioma)                 | motor de búsqueda (servicio nuevo)                     | servicio de búsqueda → endpoints de búsqueda, sugerencias y listado | job de sincronización; reindexado completo desde el admin |
| Sinónimos (por idioma)                          | dataset demo → configuración del motor de búsqueda     | motor de búsqueda                                                   | seed demo; reindexado                                     |

- Colas: la cola de emails actual para la confirmación de la orden; una cola nueva de sincronización del índice en el
  módulo de búsqueda.
- Cambio de schema: sí (variantes, opciones, traducciones, copia en la orden, ítems de orden y líneas de carrito por
  variante), con la skill `schema-migration`.
  - Pasar el stock y el precio del producto a la variante necesita una migración de datos para las filas existentes
    (una variante por defecto por cada producto existente).
  - La columna GENERATED de búsqueda del respaldo de PostgreSQL tiene que seguir al texto hacia las traducciones; el
    spike de búsqueda dice cómo, y `schema-migration` maneja el drift conocido de `migrate dev`.

## Puertos de proveedores y config

- Puerto que cambia: `payments/providers/payment-provider.interface.ts`. Iniciar un pago devuelve una siguiente
  acción; la verificación del webhook se mantiene. Los adapters se registran por nombre de pasarela y se activan por
  config.
- Adapter nuevo: la pasarela que elija el spike de pagos (Mercado Pago es la candidata principal). Con las claves
  vacías responde el adapter stub, que simula una redirección y un webhook exitosos, así la API arranca y el CI pasa.
- Claves de entorno, todas con default `''` o un valor seguro:
  - el token de acceso y el secreto del webhook de la pasarela;
  - la lista de pasarelas activas;
  - la moneda de la tienda (reemplaza a `STRIPE_CURRENCY`);
  - la tarifa fija de envío y el monto de envío gratis;
  - el host y la API key del motor de búsqueda (`SEARCH_PROVIDER` suma el nuevo motor como valor).

  Cada una va al schema zod de `apps/api/src/config/configuration.ts` y a `.env.example`.

- Puerto que cambia: `search/providers/search-provider.interface.ts` (filtros, orden, facetas, sugerencias de
  categorías, un reindexado real). El adapter nuevo envía las listas de sinónimos al reindexar; el adapter de
  PostgreSQL implementa las facetas con SQL para que el respaldo mantenga el mismo contrato.

## Impacto en los forks

- Núcleo de marca blanca: le llega a todos los clientes. La tienda demo es el punto de partida del propio núcleo.
- Puntos de fork: `brand.ts` (nombre, contacto, idiomas) y `globals.css` (tokens visuales) se completan para la
  marca demo; ningún valor de marca ni de rubro vive en otro lugar. El dataset demo está separado para que un fork lo
  reemplace.
- Llevar esto a forks existentes significa:
  - varias migraciones, incluida la migración de datos de stock y precio;
  - claves de entorno nuevas;
  - un servicio nuevo en Docker (el motor de búsqueda) y su primer reindexado completo;
  - mensajes `es`/`en` nuevos.

  Todavía no hay forks de clientes, así que hoy el costo es cero. Cada fork trae sus propias listas de sinónimos
  junto con su catálogo.

## Reglas fijas a respetar

- Capas de `apps/api`: Controller → Service → Repository; los servicios nunca inyectan `PrismaService` (el provider
  de FTS es la excepción que ya existe).
- Cada campo de un DTO tiene un decorador de `class-validator` y `@ApiProperty`.
- Las formas compartidas vienen solo de `@repo/types`; nada de imports entre apps; nada de decoradores en
  `packages/types`.
- `apps/web`: Server Components por defecto; las mutaciones son Server Actions validadas con Zod; `Link` sale de
  `i18n/navigation`; el nombre de la cookie de sesión sale de `lib/auth.ts`.
- Cada mutación (carrito, orden, pago, registro) se loguea con un evento con namespace por puntos y `requestId`; nada
  de datos de tarjeta, tokens ni secretos en los logs.
- Nada de `any`, ni atajos para saltear errores de tipos.
- Cada servicio externo va detrás de un puerto con un adapter stub.

## Cómo se prueba

- Tests unitarios para los servicios que cambian (products, cart, orders, payments, search), con
  `apps/api/test/factories/` y factories nuevas para variantes y traducciones.
- Playwright:
  - `checkout.spec.ts` se extiende al recorrido completo: home → categoría → producto con una variante elegida →
    carrito → checkout como invitado → pago stub → confirmación.
  - Se suma un checkout con sesión iniciada.
  - Viewport de celular y solo selectores `data-testid`.
  - Un spec de facilidad para encontrar: una búsqueda con un error de tipeo y otra sin acento encuentran el producto,
    un filtro por faceta acota el listado y sobrevive a una recarga (filtros en la URL).
- Tests unitarios para el job de sincronización y para los dos adapters de búsqueda contra el mismo contrato
  (facetas, orden, consulta vacía como navegación).
- Velocidad de búsqueda (métrica del PRD): tiempos del servidor para sugerencias y búsqueda sobre el catálogo demo,
  revisados en el percentil 95, fuera de los gates del CI.
- Lighthouse en celular para las páginas principales, como control medido (métrica del PRD), fuera de los gates del
  CI.
- Los gates son los que corre `/validate`: format, lint, typecheck, test, build.

## Idiomas y audiencias

- Cada texto de la interfaz tiene mensajes en `es` y `en`; `es` es el idioma por defecto. El texto de los productos
  sale de las traducciones de cada idioma.
- Audiencias: los clientes de la tienda (invitados o con sesión) en todo el sitio; el dueño de la tienda, solo a
  través del seed demo y del cambio mínimo en el admin.

## Piezas que faltan

- Variantes, opciones y traducciones en el modelo del catálogo.
- Una copia de los datos del comprador (email, dirección, envío) en las órdenes.
- Un puerto de pagos generalizado y un adapter para una pasarela local.
- Páginas de login y registro del storefront (hoy el único login es el del admin).
- Config de la tienda para moneda y envío.
- Un adapter para el motor de búsqueda, la cola de sincronización del índice, facetas y orden en el contrato de
  búsqueda, sugerencias de categorías.
- Un buscador en el header con sugerencias, un menú de categorías (drawer en celular), breadcrumbs, un listado con
  facetas y una página sin resultados.
- Listas de sinónimos para el catálogo demo en `es` y `en`.
- Un dataset demo con fotos con licencia.
- Header, footer y navegación; un sistema de componentes del storefront sobre la base de shadcn que ya existe.
- Textos de confirmación de orden para invitados en `es` y `en`.
- El trabajo del PRD que no es código: dirección visual, wireframes, contenido y textos del catálogo, nombre y tono
  de la marca demo, y el guión para mostrarles la tienda a vendedores.

## Spikes y experimentos

```
Pregunta:        ¿Qué pasarela que opera con comercios uruguayos va primero, y cómo es su flujo de redirección +
                 webhook en modo test? ¿Es cierto que Stripe no acepta comercios en Uruguay?
Spike:           Comparar Mercado Pago, dLocal y Plexo (alta de comercios en Uruguay, comisiones, soporte de UYU,
                 modo test, checkout por redirección, firma de webhooks, licencia del SDK), y después hacer un pago
                 de prueba en el sandbox de la candidata principal. Timebox: 2 días.
Regla de decisión: elegir Mercado Pago si su sandbox completa un pago por redirección en UYU con un webhook firmado;
                 si no, la siguiente candidata que lo haga; preferir redirección antes que formulario embebido salvo
                 que ninguna candidata la ofrezca.
Entregable:      Una nota comparativa (tabla y recomendación) y la forma exacta de la siguiente acción y del webhook
                 que tiene que llevar el puerto generalizado.
```

```
Pregunta:        ¿Un motor de búsqueda dedicado cumple los objetivos de facilidad para encontrar claramente mejor que
                 un PostgreSQL potenciado, con el texto de los productos por idioma, y con qué costo de operación?
Spike:           Cargar el catálogo demo (o una muestra de 50 productos) con textos `es`/`en` en Meilisearch y en
                 PostgreSQL con las extensiones de acentos y trigramas. Correr el mismo set de consultas en los dos:
                 errores de tipeo ("remra"), acentos faltantes ("pantalon"), sinónimos ("buzo" / "sudadera"),
                 conteos por faceta de talle, color y precio, y sugerencias por prefijo. Medir la latencia en el
                 percentil 95 de sugerencias y búsqueda, y la memoria que usa el contenedor del motor. Anotar cómo
                 sigue la columna de búsqueda del respaldo de PostgreSQL a las traducciones. Timebox: 2 días.
Regla de decisión: elegir Meilisearch si pasa el set de consultas y cumple 100 ms / 300 ms mientras PostgreSQL falla
                 en errores de tipeo o sinónimos; elegir PostgreSQL potenciado (sin servicio nuevo) si los dos pasan
                 el set y cumplen los objetivos; si el motor necesita más memoria de la que el VPS objetivo puede dar,
                 elegir PostgreSQL y dejar anotado qué se pierde.
Entregable:      Una nota corta con la tabla de resultados del set de consultas, latencias, uso de memoria, el
                 provider elegido, la forma del documento del índice por idioma y las notas de migración para el
                 respaldo de PostgreSQL.
```

## Preguntas abiertas

- [ ] Reserva de stock durante el checkout, y qué significa "pico de demanda" en números. Se resuelve con: un
      objetivo de carga del negocio y después una prueba de carga; hasta entonces no hay reserva (riesgo aceptado).
- [ ] Varias pasarelas visibles al mismo tiempo para el comprador (elección en el checkout). Se resuelve con: el spike
      de pagos y una necesidad del negocio; el puerto ya lo permite.
- [ ] Estrategia de marca blanca a largo plazo (fork por cliente, o configuración con extensiones por cliente). Se
      resuelve con: una evaluación cuando la base esté terminada (pregunta abierta del PRD).
- [ ] Origen y licencia de las fotos de los productos demo. Se resuelve con: el trabajo de diseño y contenido
      (pregunta abierta del PRD).
- [ ] Tarifa de envío y monto de envío gratis de la demo. Se resuelve con: una decisión de negocio; son config, así
      que cualquier valor sirve para construir.
- [ ] Mismo email de confirmación para invitados y para quienes tienen cuenta, o textos distintos. Se resuelve con:
      una decisión de negocio (pregunta abierta del PRD).
- [ ] Porcentaje aceptable de búsquedas sin resultados. Se resuelve con: los logs de búsqueda cuando haya tráfico
      (pregunta abierta del PRD).
- [ ] Edición de sinónimos por el dueño de la tienda. Se resuelve con: la épica del admin; hasta entonces los
      sinónimos vienen con el dataset.
- [ ] El tamaño del VPS de producción, que pone el límite de memoria del motor de búsqueda. Se resuelve con: el spike
      de búsqueda y el plan de despliegue.
- [ ] Cuánto tiene que cambiar el formulario de producto del admin en esta épica para variantes y traducciones. Se
      resuelve con: `plan-slice-epic`, limitándolo a lo mínimo que necesita el storefront.

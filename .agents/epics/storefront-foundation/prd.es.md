---
type: prd
slug: storefront-foundation
status: agreed
version: 2
date: 2026-11-27
author: juanjonegris
lang: es
translation-of: prd.md
---

# PRD — Base del storefront

> Copia de lectura en español. La fuente es [`prd.md`](prd.md) (en inglés), que es lo que lee `plan-architecture`.
> Si cambia una, hay que actualizar la otra.

Cambios en la versión 2 (2026-11-27): se suma la facilidad para encontrar productos. La navegación y un buscador
potente y rápido entran al MVP, con tres métricas de éxito nuevas y sus no-objetivos y preguntas abiertas.

## 1. Problema

Un vendedor que quiere empezar a vender online hoy tiene dos caminos: una plataforma cerrada que cobra una cuota
mensual y lo ata, o un desarrollo a medida. Sin una tienda que se vea y funcione como una real, el vendedor no puede
saber si sus productos se venden online.

El sitio público de esta plataforma todavía no puede cumplir ese rol. Un visitante ve un home con un solo botón, un
listado de productos sin navegación y placeholders donde deberían estar el checkout y la cuenta del cliente. No se le
puede mostrar a un vendedor como "tu tienda", y ningún comprador puede completar una compra. Hasta que eso cambie, la
plataforma no sirve para vender nada, empezando por los productos de su propio desarrollador.

## 2. Evidencia

El emprendimiento recién empieza, así que todavía no hay datos de clientes ni vendedores. Cada ítem es una
observación del producto actual o un supuesto a validar.

- Observación: el storefront hoy tiene un home placeholder, un listado de productos (solo la primera página, sin
  filtros ni navegación), una ficha de producto sin variantes ni imágenes, un carrito que vive solo en el navegador y
  páginas placeholder de checkout y cuenta. Casi todos los textos están en inglés y escritos en el código. (fuente:
  revisión del código de `apps/web`, 2026-11-25)
- Observación: la API ya expone endpoints para el cliente que el sitio todavía no usa (categorías, búsqueda, carrito,
  órdenes, pagos, registro). (fuente: revisión del código de `apps/api`, 2026-11-25)
- Observación: la búsqueda actual solo encuentra palabras exactas: no tolera errores de tipeo, no ignora acentos, no
  conoce sinónimos y no devuelve conteos por filtro (facetas). (fuente: revisión del código de la búsqueda en
  `apps/api`, 2026-11-27)
- Supuesto: un comprador en el celular que no encuentra un producto en pocos segundos se va, así que encontrar pesa
  tanto como el checkout para que haya una compra. Validar con: las pruebas cronometradas de encontrar un producto de
  la sección 7.
- Decisión ya tomada: la base es una plantilla neutra con un catálogo demo realista de ropa y accesorios (opción C),
  porque ese rubro ejercita variantes, stock por variante, productos agotados y precios con descuento. (fuente:
  documento de referencias, sección "Decisión de enfoque")
- Supuesto: los vendedores que empiezan evitan las plataformas cerradas por las comisiones y la dependencia. Validar
  con: preguntarles a los vendedores a los que se les muestre la demo (ver sección 7).
- Supuesto: la mayoría de los compradores del mercado objetivo compra desde el celular. Validar con: analítica
  cuando haya tráfico real.
- Supuesto: Stripe no acepta comercios con base en Uruguay, así que no puede ser la primera pasarela real. Validar
  con: la tarea de investigación de pasarelas del MVP.
- Supuesto: un catálogo realista hace que un vendedor diga "me imagino mis productos acá", mientras que un catálogo
  de fantasía se lee como "demo". Validar con: las entrevistas con vendedores de la sección 7.

## 3. Por qué construirlo

- **Por qué esto:** una tienda que un comprador pueda usar de punta a punta es la base sobre la que se apoya todo lo
  demás de la plataforma. El admin, el marketing y el trabajo específico de cada cliente necesitan un sitio público
  que valga la pena mostrar.
- **Por qué ahora:** el desarrollador quiere empezar el emprendimiento, y sin esto la plataforma no puede vender nada.
  No hay una fecha externa.
- **Por qué es mejor que las opciones actuales:** frente a una plataforma cerrada, el vendedor es dueño de la tienda y
  no paga comisión de plataforma. Frente al storefront actual, un comprador puede encontrar un producto y pagarlo.

## 4. Hipótesis

Creemos que un storefront mobile-first, con un catálogo realista de ropa y accesorios y un checkout completo en modo
test, hará que los vendedores que lo vean se imaginen sus propios productos en él, y eso dará una base creíble desde
la que empezar a vender.

ACERTAMOS si, dentro de las 4 semanas posteriores a terminar la épica:

- un comprador completa una compra en el celular, desde el home hasta una orden pagada en modo test, en menos de 3
  minutos y sin ayuda;
- un comprador encuentra en el celular un producto que se le pide en menos de 30 segundos;
- las páginas principales del storefront tienen 90 o más en todas las categorías de Lighthouse en celular;
- al menos 3 de 5 vendedores potenciales a los que se les muestra la tienda dicen que la usarían para sus productos.

NOS EQUIVOCAMOS si los vendedores a los que se les muestra la tienda la describen como "una demo" o "una plantilla",
o si un comprador no puede terminar una compra en el celular sin que se la expliquen.

## 5. Usuarios y trabajo a resolver

- **Usuario primario (quien se beneficia):** un vendedor que quiere empezar a vender online. Primero el
  desarrollador con sus propios productos, y después cualquier pequeño o mediano comercio que adopte la plataforma.
  - Trabajo: "Como vendedor, cuando quiero empezar a vender online, quiero una tienda que se vea y funcione como una
    real con mis productos, para saber si se venden sin depender de una plataforma cerrada."
- **Usuario primario (quien usa el sitio):** un cliente de la tienda que navega desde el celular.
  - Trabajo: "Como cliente de la tienda, cuando busco un producto, quiero encontrarlo, elegir el talle y el color
    correctos y pagar rápido desde el celular, para conseguir lo que quiero sin fricción."
- **Visión:** una tienda creíble que cualquier vendedor puede tener funcionando con sus productos, sin depender de una
  plataforma cerrada. Segura y confiable, que aguante picos de demanda y rápida de navegar.
- **No es para:** empresas grandes y establecidas, con reputación y plataforma propias; marketplaces o tiendas
  multi-vendedor.
- **Restricciones:**
  - Mobile-first.
  - Todos los textos en `es` y `en`.
  - Precios solo en pesos uruguayos (UYU) en esta épica.
  - El pago tiene que funcionar en modo test con una pasarela que opere con comercios en Uruguay.
- **Alcance de forks:** núcleo de la plataforma, para todos los clientes. La tienda demo es el punto de partida del
  propio núcleo, y su marca y catálogo viven en configuración y datos. Nada específico de la marca demo ni del rubro
  ropa entra en el núcleo.

## 6. MVP

La épica incluye trabajo de diseño, contenido, investigación y marketing, hecho en conjunto por el desarrollador y
Claude (Code, Chat o Design), además del software.

| Área               | Entra en el MVP                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Diseño             | Una dirección visual neutra (tipografía, colores, logo demo), un inventario de los componentes del storefront, wireframes mobile del recorrido de compra                                                                                                                                                                                                                                        |
| Contenido          | Un catálogo demo de ropa y accesorios (unos 30–50 productos, con talles, colores, productos agotados y precios con descuento), fotos de producto, textos de productos y páginas en `es` y `en`, textos de las páginas informativas (nosotros, preguntas frecuentes, contacto, envíos y devoluciones, privacidad, términos), una lista inicial de sinónimos para el catálogo demo en `es` y `en` |
| Investigación      | Una comparación de pasarelas de pago que operan con comercios en Uruguay (entre las candidatas, Mercado Pago, dLocal y Plexo), que termina en una recomendación para la primera                                                                                                                                                                                                                 |
| Descubrimiento     | Un home con hero y productos destacados; un menú de categorías jerárquico (un drawer en celular); breadcrumbs en el listado y en la ficha; un listado de productos con filtros por faceta y conteos (categoría, talle, color, precio, solo en stock), orden (relevancia, precio, novedades) y paginación; filtros guardados en URLs que se pueden compartir e indexar                           |
| Búsqueda           | Un buscador siempre visible en el header, con sugerencias mientras se tipea (productos y categorías); resultados que toleran errores de tipeo, ignoran acentos y entienden sinónimos, por idioma; una página sin resultados útil ("¿quisiste decir…?", categorías populares)                                                                                                                    |
| Producto           | Una ficha de producto con selección de variantes (talle, color), galería de imágenes e indicador de stock                                                                                                                                                                                                                                                                                       |
| Carrito y checkout | Un carrito que no se pierde entre visitas, checkout como invitado y con cuenta (registro y login), envío con tarifa fija y envío gratis desde un monto, pago en modo test, página y email de confirmación de la orden                                                                                                                                                                           |
| Calidad            | Diseño mobile-first, textos completos en `es` y `en`, SEO básico (metadatos, sitemap, datos estructurados de producto), Lighthouse 90+ en celular                                                                                                                                                                                                                                               |
| Marketing          | Un nombre y un tono de voz para la marca demo, y un guión corto para mostrarles la tienda a vendedores potenciales                                                                                                                                                                                                                                                                              |

Los cambios en el admin entran solo cuando el storefront los necesita (por ejemplo, para cargar el catálogo demo).

## 7. Métricas de éxito

| Métrica                                                                                         | Objetivo                                                                  | Cómo se mide                                                     |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Tiempo de compra en el celular, del home a la orden pagada en modo test                         | Menos de 3 minutos, sin ayuda                                             | Pruebas cronometradas con personas que no vieron la tienda antes |
| Puntaje de Lighthouse en celular, páginas principales (home, listado, ficha, carrito, checkout) | 90+ en todas las categorías                                               | Reporte de Lighthouse por página                                 |
| Vendedores potenciales que la usarían                                                           | Al menos 3 de 5, dentro de las 4 semanas posteriores a terminar           | Entrevistas cortas con el guión de la demo                       |
| Vendedores que la describen como "una demo" o "una plantilla"                                   | 0 de 5                                                                    | Las mismas entrevistas                                           |
| Tiempo para encontrar en el celular un producto que se nombra                                   | Menos de 30 segundos                                                      | Pruebas cronometradas con personas que no vieron la tienda antes |
| Velocidad de la búsqueda, medida en el servidor (percentil 95)                                  | Sugerencias en menos de 100 ms; resultados en menos de 300 ms             | Logs de tiempos del servidor sobre el catálogo demo              |
| Búsquedas sin resultados                                                                        | TBD — a validar (por debajo de un porcentaje a fijar cuando haya tráfico) | Logs de búsqueda                                                 |
| Comportamiento en picos de demanda                                                              | TBD — a validar                                                           | TBD — a validar                                                  |

## 8. Fuera de alcance

- Precios en dólares o cualquier soporte multi-moneda.
- Cupones de descuento, wishlist, reseñas de productos, blog.
- Píxeles de analítica y publicidad.
- Recomendaciones personalizadas, búsqueda por imagen o por voz, y un panel de analítica de búsquedas.
- Edición de sinónimos en el admin (la demo trae una lista inicial; editarla es parte de la épica del admin).
- Emails de carrito abandonado.
- Historial de pedidos, edición del perfil y recuperación de contraseña del cliente (quedan para una épica posterior
  de cuenta de cliente).
- Facturación electrónica (DGI) e impuestos por región.
- Trabajo en el admin más allá de lo que el storefront necesite (el admin tiene su propia épica).
- Cualquier cosa específica de la marca demo o del rubro ropa dentro del núcleo.
- Una decisión sobre la estrategia de marca blanca a largo plazo (fork o configuración).

## 9. Preguntas abiertas

- [ ] ¿Qué pasarela va primero, y es cierto que Stripe no funciona para comercios en Uruguay? (tarea de investigación del MVP; negocio)
- [ ] Caro de deshacer: si varias pasarelas pueden convivir en una misma tienda, y cómo elige el comprador entre ellas. → plan-architecture
- [ ] Caro de deshacer: cómo se modelan los productos, las variantes (talle, color) y el stock por variante. → plan-architecture
- [ ] Caro de deshacer: cómo se conserva el carrito de un invitado entre visitas, y qué pasa con él cuando el comprador se loguea o se registra. → plan-architecture
- [ ] Caro de deshacer: cómo se guardan los precios y la moneda, con UYU ahora y quizá USD más adelante. → plan-architecture
- [ ] Caro de deshacer: cómo se mantienen la marca y el catálogo demo fuera del núcleo (configuración y datos). → plan-architecture
- [ ] Caro de deshacer: cómo logra la búsqueda la tolerancia a errores de tipeo, los sinónimos, las facetas y sus objetivos de velocidad. → plan-architecture
- [ ] El porcentaje aceptable de búsquedas sin resultados, cuando haya tráfico. (negocio)
- [ ] Qué significa "pico de demanda" en números (compradores simultáneos, órdenes por minuto). (negocio)
- [ ] Estrategia de marca blanca a largo plazo: seguir con fork por cliente, o pasar a configuración y extensiones por cliente. El documento de referencias se inclina por configuración y el PRD de la plataforma dice fork. A evaluar cuando la base esté terminada. (negocio, arquitectura)
- [ ] De dónde salen las fotos de los productos demo, y con qué licencia. (diseño, legal)
- [ ] Qué tarifas de envío y qué monto de envío gratis usa la demo. (negocio)
- [ ] ¿Los compradores invitados y los que tienen cuenta reciben el mismo email de confirmación? (negocio)

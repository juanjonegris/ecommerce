# E-commerce marca blanca: referencias y checklist de características

Nov 24, 2026 · @Juanjo

Objetivo: un e-commerce potente pero dentro del espectro de lo normal, reutilizable para distintos clientes. Este documento reúne referencias de inspiración y una checklist de alcance para marcar cada ítem como _núcleo_, _módulo opcional_ o _fuera de alcance_.

## Referencias para inspirarte

### Plataformas (arquitectura y modelo de datos)

- **Shopify**: el estándar de facto. Estudiar su admin, su modelo de productos/variantes, el checkout y el sistema de temas y apps. Es la vara de "qué espera un cliente que le entregues".
- **Medusa.js**: open source, modular, ideal si construís en Node/TypeScript. Su separación en módulos (productos, carrito, pricing, inventario, pagos, fulfillment) es un buen esqueleto.
- **Saleor** (Python/GraphQL) y **Vendure** (TypeScript/GraphQL): headless, con multi-canal, multi-moneda y un modelo de órdenes muy completo.
- **Sylius** (PHP/Symfony): muy buen diseño de dominio y de extensibilidad.
- **Magento/Adobe Commerce**: no para copiar (es pesado), sino para ver hasta dónde llega el "enterprise" y qué conviene dejar afuera.
- **WooCommerce**: referencia de lo que la mayoría de los clientes pequeños ya conoce y espera.

### Tiendas (UX)

- Catálogo grande y filtros: **Zalando**, **Mercado Libre**.
- Marca propia y conversión limpia: tiendas DTC sobre Shopify como **Allbirds** o **Gymshark**.
- Checkout: el de Shopify (Shop Pay) es la vara más alta en fluidez.

## Checklist de características

### 1. Catálogo

- [ ] Productos con variantes (talle, color), atributos configurables, imágenes múltiples
- [ ] Categorías jerárquicas y colecciones
- [ ] SKU, marcas, etiquetas, productos relacionados
- [ ] Productos digitales, bundles/kits (opcional por cliente)

### 2. Búsqueda y navegación

- [ ] Búsqueda con autocompletado, tolerancia a errores y sinónimos
- [ ] Filtros por facetas (precio, atributos, stock) y ordenamiento
- [ ] URLs amigables y breadcrumbs

### 3. Carrito y checkout

- [ ] Carrito persistente (también para invitados)
- [ ] Checkout como invitado y con cuenta
- [ ] Cupones, descuentos por regla, envío gratis sobre un monto
- [ ] Cálculo de impuestos y envío en tiempo real
- [ ] Recuperación de carritos abandonados

### 4. Pagos

- [ ] Capa de abstracción de pasarelas (cambiar de proveedor por cliente sin tocar el núcleo)
- [ ] Tarjeta, transferencia, efectivo/contra entrega, billeteras
- [ ] Reembolsos totales y parciales, webhooks idempotentes

### 5. Envíos y logística

- [ ] Zonas y tarifas de envío, retiro en local
- [ ] Integración con couriers, tracking
- [ ] Múltiples depósitos (opcional)

### 6. Inventario

- [ ] Stock por variante, reservas durante el checkout
- [ ] Alertas de bajo stock, backorder y preventa

### 7. Órdenes

- [ ] Máquina de estados clara (pendiente, pagada, preparada, enviada, entregada, cancelada, devuelta)
- [ ] Devoluciones y cambios (RMA), notas internas, historial de eventos
- [ ] Emails transaccionales por cada estado

### 8. Clientes

- [ ] Registro/login, social login, recuperación de contraseña
- [ ] Libreta de direcciones, historial de pedidos, wishlist
- [ ] Segmentos y grupos de clientes (precios mayoristas)

### 9. Admin / backoffice

- [ ] CRUD de productos con carga masiva (CSV/Excel)
- [ ] Gestión de órdenes, clientes, promociones y contenidos
- [ ] Roles y permisos, auditoría de acciones
- [ ] Dashboard con ventas, conversión y productos top

### 10. Contenido y marketing

- [ ] Páginas CMS, banners, blog
- [ ] SEO: metadatos, sitemap, datos estructurados (schema.org), redirecciones
- [ ] Newsletter, píxeles de analítica y publicidad (GA4, Meta)
- [ ] Reseñas y valoraciones

### 11. Internacionalización

- [ ] Multi-idioma, multi-moneda, impuestos por región

### 12. No funcionales

- [ ] Rendimiento (Core Web Vitals), caché, imágenes optimizadas
- [ ] Seguridad: PCI delegado a la pasarela, protección contra fraude y bots, privacidad/GDPR
- [ ] Accesibilidad y diseño mobile-first
- [ ] Observabilidad: logs, métricas, alertas
- [ ] API (REST/GraphQL) y webhooks hacia afuera

## Lo específico de marca blanca

Lo que diferencia este proyecto de un e-commerce común:

- **Configuración sobre código**: cada cliente se define por config (marca, moneda, impuestos, pasarelas, couriers, idioma), no por forks.
- **Theming**: tokens de diseño (colores, tipografía, logo) y componentes sobrescribibles sin tocar el núcleo.
- **Módulos/plugins** con puntos de extensión (hooks/eventos) para las particularidades de cada cliente.
- **Feature flags** para activar o desactivar módulos por cliente (reseñas, wishlist, mayorista, etc.).
- **Multi-tenant vs. una instancia por cliente**: decisión de arquitectura temprana. Una instancia por cliente es más simple y aísla riesgos; multi-tenant es más barato de operar a escala.
- **Migraciones y actualizaciones** que se propaguen a todos los clientes sin romper personalizaciones.
- **Onboarding rápido**: seed de datos, importadores y un checklist de puesta en marcha por cliente.

## Si el cliente está en Uruguay

Prever desde el principio: facturación electrónica (DGI), IVA, pasarelas locales (por ejemplo Mercado Pago, dLocal, Plexo), couriers locales (DAC, entre otros) y manejo de pesos y dólares.

## Cómo usarlo

1. Elegir **Medusa o Saleor como norte de arquitectura** y **Shopify como norte de producto/UX del admin**.
2. Recorrer la checklist y marcar cada ítem como _núcleo_, _módulo opcional_ o _fuera de alcance_.
3. Con eso queda definido un MVP razonable y la base del sistema de módulos.

## Decisión de enfoque: plantilla neutra con catálogo realista

La base se construye sin rubro, se alimenta con un catálogo de demostración realista y se adapta a cada cliente por configuración y datos. Como todavía no hay productos propios para vender, la demo es el primer "cliente".

|                                | A. Tienda real de un rubro                                   | B. Marca falsa, productos imaginarios                     | C. Plantilla neutra con catálogo realista (elegida)                              |
| ------------------------------ | ------------------------------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Qué es                         | Construir para un giro concreto (mascotas, ropa, etc.)       | Marca inventada con productos de fantasía                 | Sin marca fuerte, pero con productos plausibles que ejercitan el modelo de datos |
| Ventaja                        | Feedback real, ventas reales, motivación                     | Cero compromiso, máxima libertad                          | Genérica y realista a la vez; se puede forkear                                   |
| Riesgo                         | El código se contamina con reglas del rubro y forkear cuesta | Nada obliga a resolver problemas reales; queda en juguete | Exige disciplina para no meter nada específico en el núcleo                      |
| Calidad como base reutilizable | Dudosa                                                       | Baja                                                      | La mejor                                                                         |

Por qué no B: un catálogo imaginario ("Producto 1, 2, 3") esquiva lo difícil de un e-commerce: variantes con stock distinto, productos agotados, nombres largos, precios con descuento y envíos con costos reales. Además, una marca de fantasía comunica "demo" a un cliente potencial, y un catálogo realista comunica "ya lo imagino con mis productos".

Cómo aplicarlo:

1. **El núcleo no sabe de ningún rubro.** Nombre, logo, colores, moneda, impuestos, pasarela, textos, categorías y productos viven en configuración y datos.
2. **Demo de ropa y accesorios**: es el rubro que más exige al modelo (variantes de talle y color, stock por variante, colecciones, devoluciones). Si lo aguanta, aguanta mascotas, jardín o tecnología.
3. **Cuando aparezca un cliente o productos propios, ese rubro entra como configuración y módulo aparte**, nunca en el núcleo.
4. **Forkear por cliente es el último recurso**: primero config y datos, luego un directorio de extensiones por cliente, y fork solo si no queda otra.

## Alcance realista para un proyecto unipersonal

La arquitectura es un **monolito modular simple**: una app, una base de datos y carpetas por dominio (catálogo, carrito, órdenes, pagos). Los workflows con compensación y los módulos desplegables por separado de Medusa o Saleor quedan como _referencia de conceptos_, no como base obligatoria.

Decisiones a tomar ahora:

- **Una instancia por cliente** (no multi-tenant): una base de datos por cliente, sin riesgo de mezclar datos, mismo código con otra config.
- **Un solo stack que ya domines**: el mejor framework es el que conocés.
- **Una lista corta de núcleo**; todo lo demás de la checklist, como módulo posterior.

Núcleo del MVP:

- [ ] Catálogo con variantes y stock por variante
- [ ] Carrito persistente
- [ ] Checkout (invitado y con cuenta)
- [ ] Pago con una sola pasarela, detrás de una capa de abstracción
- [ ] Órdenes con máquina de estados
- [ ] Admin básico (productos, órdenes, clientes)
- [ ] Emails transaccionales
- [ ] Configuración por cliente (marca, moneda, impuestos, textos)
- [ ] Dataset de demostración: ropa y accesorios

Pregunta abierta: ¿cuál es la pasarela de pago y el courier del primer cliente real? Define la primera integración a construir.

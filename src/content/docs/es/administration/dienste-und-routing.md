---
title: Servicios y rutas
description: Activar y configurar los servicios opcionales (motores de rutas, Overpass, fotos de calle) en el área de administración.
---

La versión de usuario incluye varios **servicios opcionales** que activas de
forma individual en el área de administración, en **«Servicios/Integraciones»**.
Están desactivados por defecto; solo aparece en el editor lo que actives. Todos
se basan en fuentes libres del **ecosistema OpenStreetMap** (OpenStreetMap,
Wikipedia, Panoramax, etc.) — un recurso estupendo, mantenido por la comunidad,
que vive de la participación y del autoalojamiento. Alojar tu **propia instancia**
(OSRM, Overpass, teselas vectoriales …) suele ser la opción más fiable y justa, y
descarga los servidores de demostración públicos.

:::danger[Licencias y uso razonable — sin garantía]
Toda la información sobre licencias, atribución y uso razonable de esta
documentación **y** del área de administración es solo una **orientación
orientativa, sin garantía alguna**. Puede estar incompleta o desactualizada, y las
condiciones de los proveedores pueden cambiar en cualquier momento. **Como
operador, eres el único responsable** de comprobar **tú mismo** las condiciones de
uso, licencias y límites de uso razonable/peticiones de cada fuente antes de
usarla — incluido si está permitido integrarla en archivos exportados
(GeoJSON/GPX/HTML/ZIP) para tu caso. Tourlocate no asume **ninguna
responsabilidad** al respecto.
:::

## Rutas (ruta por carretera)

El tipo de conexión **«Ruta»** calcula un trazado real mediante un motor de
rutas. El predeterminado es la **demo FOSSGIS OSRM** (sin clave) — el cálculo
funciona de inmediato, sin configuración.

En **«Rutas (ruta por carretera)»** puedes cambiar de motor:

- **Servidor OSRM propio** — URL base, p. ej.
  `https://host/routed-{profile}/route/v1` (`{profile}` se sustituye por
  `car`/`bike`/`foot`).
- **GraphHopper** — URL base antes de `/route` (p. ej.
  `https://graphhopper.com/api/1`) + clave API.
- **Valhalla** — URL base antes de `/route`.
- **Sin rutas** — oculta la opción «Ruta».

:::tip[Proteger la clave de GraphHopper]
Activa **«Usar el proxy del servidor para la clave»**. GraphHopper pasa entonces
por `app/api/route.php` y la clave permanece **en el servidor** — no está en el
código del editor. Sin el proxy, una clave introducida aquí sería visible en el
navegador.
:::

Comprueba tú mismo la **licencia / uso razonable** de cada motor. La demo FOSSGIS
y el plan gratuito de GraphHopper tienen límite de peticiones.

### Configurar GraphHopper (paso a paso)

Tras crear una [cuenta de GraphHopper](https://www.graphhopper.com/), encontrarás
la clave de API en el panel de GraphHopper. En el área de administración de
Tourlocate, en **«Servicios/Integraciones» → «Routing (ruta por carretera)»**:

1. Cambia el **motor (Engine)** de «Predeterminado (demo FOSSGIS-OSRM)» a
   **«GraphHopper»**.
2. Introduce la **URL base**: `https://graphhopper.com/api/1`
   (la base **antes** de `/route`, sin `/route` al final).
3. Pega la **clave de API** de tu panel de GraphHopper.
4. Marca **«Usar el proxy del servidor para la clave»** (recomendado — ver arriba).
5. **Guarda**. En el editor, crea una ruta con el modo de conexión **«Route»**;
   tras guardar, **recarga** el navegador de forma forzada (Ctrl/Cmd + Mayús + R)
   para que se cargue la nueva configuración.

![Área de administración: routing configurado en GraphHopper — motor «GraphHopper», URL base https://graphhopper.com/api/1, clave de API y proxy del servidor activado.](../../../../assets/graphhopper-admin.png)

:::danger[Error frecuente: el motor sigue en «Predeterminado»]
**No** basta con introducir solo la URL y la clave. Mientras el **motor** esté en
«Predeterminado (demo FOSSGIS-OSRM)», la aplicación sigue enrutando por **OSRM** e
ignora tus ajustes de GraphHopper — el panel de GraphHopper mostrará entonces
**0 peticiones/créditos**. Pon primero el **motor** en «GraphHopper».
:::

Puedes comprobar si funciona en el panel de GraphHopper, en **Analytics/Usage**:
tras unos cálculos de ruta, el número de peticiones aumenta. (Cuenta **cada
petición** — según el tamaño de bloque, una petición cubre varios tramos, ver
abajo.)

## Rutas por tramos y agrupación (automático)

Aquí no hay nada que configurar — funciona en segundo plano. El trazado se calcula
**por tramos** (de punto a punto), se almacena en caché y se consulta **en bloques**:

- Al mover o añadir un punto, solo se recalculan los **tramos adyacentes** — no
  toda la ruta.
- Varios tramos consecutivos aún no guardados se **agrupan en una única petición
  multipunto** y luego la respuesta se vuelve a dividir por tramos. Así, el
  **primer cálculo completo cuesta solo una fracción de las peticiones** (en vez
  de una por tramo), mientras que la edición sigue siendo económica.
- En modo proxy, el servidor almacena en caché las respuestas correctas
  (`route_cache`, 30 días) **entre usuarios** → menos llamadas a la API.
- El editor guarda la geometría de la ruta con la presentación: al volver a
  abrirla no se recalcula nada (mientras motor/perfil sigan iguales).

### Tamaño de bloque (agrupar peticiones)

Cuántos tramos van como máximo en **una** petición lo controla **«Max. waypoints
per routing request»**. **Vacío = automático** según el motor (GraphHopper
gratuito **5**, tu propio OSRM/Valhalla bastante más).

- **Más alto** = menos peticiones = menos carga/créditos — ideal cuando la ruta
  apenas se edita ya.
- A cambio, un bloque fallido afecta a **más tramos a la vez**.
- **GraphHopper gratuito permite como máximo 5 puntos** — no introduzcas ahí nada
  mayor (las instancias propias toleran más).

La edición sigue siendo económica en cualquier caso: gracias a la división por
tramos, incluso con un tamaño de bloque grande solo se recalculan los tramos
**modificados**.

### Comportamiento ante error / cuota agotada

Si el motor rechaza un tramo (p. ej. cuota diaria agotada, un límite de peticiones
temporal), **«Behavior on error / exhausted quota»** controla qué ocurre:

- **Línea recta (predeterminado):** los tramos afectados se dibujan **rectos** —
  de forma transparente, y **no se usa ningún otro servicio sin preguntar**. Los
  tramos ya calculados mantienen su ruta real; tras reiniciarse la cuota, el
  routing normal se reanuda automáticamente. En la indicación de ruta aparece un
  breve aviso.
- **Motor alternativo:** los tramos afectados se intentan con el **motor
  alternativo** configurado en **«Rutas híbridas»** (normalmente FOSSGIS-OSRM, sin
  clave). Así se conserva una ruta real por carretera aunque la cuota del motor
  principal esté agotada.

:::note
La «línea recta» es deliberadamente el valor predeterminado: es el comportamiento
más honesto y no consume ninguna cuota de terceros. El «motor alternativo» es
opcional — comprueba tú mismo las condiciones de uso razonable del motor alternativo.
:::

## Rutas híbridas (región + alternativa)

Si tienes **tu propio servidor de rutas solo para una región** (p. ej. una
provincia), puedes combinarlo con un **motor alternativo global**. En **«Rutas
híbridas (región + alternativa)»**:

1. Introduce el **área de cobertura** como cuadro delimitador (norte/sur/este/
   oeste). Un tramo usa el motor principal (elegido arriba) solo si **ambos
   extremos están dentro**; los demás tramos van al motor alternativo. Los cuatro
   campos vacíos = **sin** híbrido.
2. Elige el **motor alternativo** (predeterminado FOSSGIS OSRM, OSRM propio,
   GraphHopper o Valhalla) + URL/clave si procede.

:::note
La alternativa funciona **sin** el proxy del servidor — una clave de GraphHopper
alternativa sería visible en el código del editor. La alternativa habitual (y
recomendada) es el **motor FOSSGIS OSRM predeterminado** (sin clave, mundial).
:::

## Búsqueda (geocodificador)

El cuadro de búsqueda (arriba a la izquierda) encuentra direcciones y lugares. El
motor de búsqueda se elige en **«Servicios/Integraciones» → «Búsqueda
(geocodificador)»**:

- **Nominatim** (predeterminado): búsqueda precisa de direcciones y lugares; los
  resultados aparecen al pulsar **Intro**.
- **Photon** (Komoot): pensado para **autocompletado** — las sugerencias aparecen
  **mientras escribes**, tolerante a erratas y fluido (como lo hace osmapp).
  Cómodo para la búsqueda rápida de direcciones con calle y número.

Ambos son sin clave. **Dejar vacío** = instancia pública
(`nominatim.openstreetmap.org` o `photon.komoot.io`); para tu propia instancia,
introduce la URL base (en Photon **sin** `/api` al final).

:::caution[Uso razonable]
Los endpoints públicos tienen límites de uso. Para un uso intensivo, aloja tu
**propia instancia**. Comprueba tú mismo la licencia / las condiciones — sin garantía.
:::

## Lugares cercanos (Overpass)

Overpass consulta la **base de datos de OpenStreetMap** y encuentra lugares/objetos
por categoría o por **etiqueta OSM** libre (museos, miradores, desfibriladores …)
que se pueden añadir como puntos. Actívalo en **«Lugares cercanos (OSM)»** e
introduce opcionalmente un **endpoint**.

Dos vías en el editor (solo con Overpass activado):

- El botón **📍 «Descubrir lugares cercanos»** (arriba a la derecha en el mapa):
  elige una categoría (o tu propia etiqueta) → resultados en la vista actual.
- El **cuadro de búsqueda**: al escribir un término de categoría
  («desfibrilador», «café» …), aparece una entrada de categoría «— en la vista»
  junto a las direcciones.

Los resultados aparecen **a la vez como lista y como marcadores en el mapa en los
que se puede hacer clic** (lista y mapa están enlazados) — así ves *dónde* están y
eliges justo los que quieres para la ruta. También se encuentran los objetos **sin
nombre**: desfibriladores, bancos, agua potable, etc. rara vez tienen una etiqueta
`name` en OSM — reciben el nombre de la categoría más un detalle (p. ej. operador o
dirección), en lugar de descartarse como antes. **«Más información»** en un
resultado abre un panel de detalles (horario, contacto, foto/texto breve de
Wikipedia/Wikidata …) — el mismo panel se abre también al hacer clic en un objeto
del mapa base **«OSM interactivo»**.

:::caution[Se recomienda un endpoint propio]
La instancia pública `overpass-api.de` suele estar saturada (error «no
disponible»/502). Para un funcionamiento fiable, monta tu propio servidor
Overpass (p. ej. la imagen Docker `wiktorn/overpass-api` con un extracto regional
de OSM) e introduce su URL aquí. El endpoint debe permitir **CORS** (la consulta
sale directamente del navegador).
:::

:::note[Conmutación automática (UE)]
Tourlocate consulta las instancias **por orden**: primero tu endpoint (si está
configurado) y luego **instancias públicas de la UE** integradas
(`overpass-api.de` y `overpass.private.coffee` — sin clave, con datos mundiales).
Si una está saturada (429/5xx) o no disponible, se prueba automáticamente la
siguiente. Por eso «Overpass no disponible» casi no ocurre — pero tu **propio**
servidor sigue siendo la opción más rápida y encabeza la cadena.
:::

## Fotos de calle y Wikipedia

- **Panoramax** (sin clave, CC-BY-SA) y, opcionalmente, **Mapillary** (requiere
  token, solo visualización en vivo) ofrecen capas de mapa activables con
  marcadores de cámara. Actívalas en «Fotos de calle».
- **Wikipedia/Commons cercanos** es sin clave y siempre está disponible —
  encuentra artículos/fotos en el diálogo del punto y añádelos como enlace o
  imagen (con mención de fuente/licencia).

Qué **mapas base** opcionales (topo, satélite) ofrece el editor también se
configura en la sección «Servicios/Integraciones».

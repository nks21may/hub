---
version: 1
slug: "mundo-html"
primary_target: "mundo.html"
related_targets: ["src/mundo/main.tsx"]
---

# El mundo para caminar (prototipo)

## Alcance y modo

Prototipo del concepto D (`docs/conceptos.md`) para comparar con la placa de `index.html`, que no
se toca. Una sola pantalla, `mundo.html`. Modo **Experience**: el visitante está adentro de un lugar
y el lugar es el hub.

## Para quién y para qué

- El dueño entra todos los días a llegar rápido a un proyecto; amigos de Discord desde el celular;
  gente del portfolio que curiosea.
- La acción es una sola: entrar a un proyecto en un click o una tecla. Caminar es opcional.
- El contenido son las fichas de `/catalogo.json`. Cada proyecto es un rectángulo con su preview.
  Mientras ninguna app sirva su `vista`, las vidrieras muestran capturas fijas de los sitios,
  marcadas como material de prueba.
- Lo que el usuario dijo que lo haría sentir mal (2026-10-26, al ver la placa): que sea retro (CRT,
  pixel art, neón, arcoíris), que sea una lista, que se sienta visto, que no tenga gracia, que no
  lo represente. Lo propio sale de Córdoba capital, de los juegos que hace y del oficio.
- Primera vista elegida por el usuario: todo el lugar de una, con los seis proyectos a la vista.

## Dirección elegida

**La galería del centro**: una galería comercial de las que cruzan las manzanas del centro de
Córdoba, dibujada en corte. Cada proyecto alquila un local; su número es el de ADR-0010.

**Lo que se trajo de las direcciones descartadas:**

- *De la animación multiplano:* al caminar, las sierras, la galería y las columnas del frente se
  corren a distinta velocidad. La profundidad sale de planos, no de sombras.
- *Del tubo doblado a mano:* un solo trazo continuo en el piso une la entrada con cada puerta, y es
  el camino que recorre el caminante.
- *Del jackfield:* el estado nunca es un color, es un objeto: persiana baja, valla de obra, cartel
  de SE ALQUILA. Cada local lleva su número fijo.
- *Del tablero de salidas:* el directorio de la entrada es una tabla de celdas fijas, número y
  nombre, y es también la lista para el teclado y el lector de pantalla.
- *Del mezzotinto:* con la hora real de Córdoba, de noche la galería se apaga y sólo quedan las
  vidrieras.
- *De la grilla de 8×8:* todo el corte vive en un módulo fijo (cada local mide lo mismo) y hay una
  sola marca de «estás acá».

**Lo que sumó la revisión final:** el kiosco del primer piso (el cartel del baño lo nombra), la placa
de bronce «abierta las 24 hs» (verdad: la VPS no cierra), el cartel de la calle 9 de Julio en la
vereda de baldosas, y ninguna sombra: la profundidad es de planos.

**El momento que se recuerda:** la galería es tan grande como la VPS. Publicás algo y aparece un
local nuevo; si sobra lugar en el último piso, hay un local con el cartel de SE ALQUILA. El
encargado deja carteles a mano («prohibido hacer bhop en la escalera»).

## Sin decidir

- El nombre del hub. El prototipo usa «Galería D'Alessandro» como nombre de prueba.
- De dónde salen las previews de verdad: las capturas son de prueba; el formato es el `vista` de
  ADR-0010, que todavía ninguna app sirve.
- Si se muestra el estado en vivo (caído = persiana baja).

## Direction contract

THESIS: El hub es una galería del centro de Córdoba vista en corte: cada proyecto alquila un local,
su vidriera lo muestra, y tocar la vidriera es entrar. Rechaza la grilla de tarjetas y la isla
low-poly que se recorre en auto.

OWN-WORLD: Corte arquitectónico plano: losas y muros cortados en poché de tinta violeta casi negra;
paredes interiores lila pálido; piso de granito gris con pintitas; estructura y camino en violeta
de jacarandá; letras de marquesina en amarillo de tipa sobre chapa oscura; marcos de vidriera en
aluminio bronce; cielo celeste fuerte con dos planos de sierras. Archivo en ancho variable para las
letras de acrílico y el directorio; Mansalva para los carteles a mano del encargado.

STORY: De un vistazo entendés que es todo lo publicado y que cada vidriera es un proyecto andando;
un toque y estás adentro; el que se queda camina, sube la escalera y lee los carteles.

FIRST VIEWPORT: La galería entera en corte llena el viewport. Arriba, cielo, sierras y la copa de
un jacarandá; la fachada con la banda violeta, «GALERÍA D'ALESSANDRO» en acrílico amarillo y el
conteo real de locales. Adentro, dos pisos de tres locales (01–03 abajo, 04–06 arriba), cada uno con
marquesina, número y vidriera 4:3; la escalera mecánica a la derecha; la entrada a la izquierda con
el directorio de letras blancas sobre paño y el caminante con «ESTÁS ACÁ». Al pie, la vereda con los
atajos. En el celular, tres pisos de dos locales y el directorio abajo; una escalera mecánica no
entra parada en esa zona, así que hay un ascensor, y el caminante arranca frente a él; tocar una
vidriera entra y tocar el piso camina. Interacción firma: al entrar, la puerta se abre y la vidriera crece hasta
llenar la pantalla en ≤220 ms; ←→ caminan con paso, ↑↓ llevan por la escalera, 1–9 entran directo;
con movimiento reducido, corte seco.

FORM: La galería del centro, el candidato 3 de mi lista ordenada, asignado por la tirada y elegido
por el usuario. Seed 944c3b0a.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

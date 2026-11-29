# ADR-0020 — El cielo tiene una sola fuente de luz, y el polvo, profundidad

- **Estado:** aceptado
- **Fecha:** 2026-11-29
- **Decide:** cómo se ilumina el cielo y cómo se ve su polvo; reemplaza las tres luces y el degradé
  de [ADR-0012](0012-el-fondo-es-un-cielo-de-particulas.md) y la mota única de ADR-0012 y
  [ADR-0013](0013-el-polvo-deriva-siempre.md)

## Contexto

El usuario, viendo la sala terminada: «siento que le falta algo para que parezca más premium». Se le
ocurrió que el fondo tenga degradés más suaves y que las estrellas tengan forma de estrella.

Mirada a 1440×900, con [`DESIGN.md`](../../DESIGN.md) al lado:

- **Media pantalla es un azul medio parejo.** El degradé lineal lleva `cielo-azul` al 42% hasta el
  72% del alto, y encima van tres luces en `screen` (azul y clara arriba a la derecha, índigo a la
  izquierda). No hay una fuente de luz ni un lugar oscuro: se lee como un fondo de diapositiva, y el
  título blanco brilla menos de lo que podría.
- **Las motas son todas iguales.** Puntos de 0,5 a 1,6 px de radio, repartidos parejo, del mismo
  color. Se leen como ruido fino, no como profundidad.
- **La forma de estrella no se puede dibujar a ese tamaño.** A 1–3 px una estrella de cinco puntas
  es un borrón; agrandada pasa a clip-art, que roza el «nada retro» de `PRODUCT.md`. La de cuatro
  puntas es la de Gemini, que ADR-0012 deja afuera.

## Decisión

- **Una sola fuente de luz, arriba a la derecha y fuera de la ventana**: un núcleo claro y un halo
  grande que cae largo y cambia de tono al caer, de `cielo-claro` a `cielo-azul`, a `cielo-indigo` y
  a `fondo`. El resto del cielo es casi negro. Salen el degradé lineal y la luz índigo de la
  izquierda.
- **Los degradés interpolan en oklab y caen con varias paradas**, para que no se vea el borde de una
  elipse ni haya zonas grises. El grano fino sigue.
- La luz **sigue derivando lento y corriéndose con el mouse**, como en ADR-0012, y queda quieta con
  movimiento reducido.
- **El polvo sigue a la luz**: una mota apagada se ve más cerca de la fuente y menos en lo oscuro.
  Encendida por el mouse se ve igual en cualquier lado.
- **El polvo tiene tres planos**: el lejano, con la mayoría de las motas, finas y tenues; el medio; y
  el cercano, con muy pocas, grandes y desenfocadas. Las cercanas van más rápido, como ya decía
  ADR-0013, y el mouse no las enciende: están fuera de foco.
- **Un puñado de estrellas brillantes**, con núcleo y halo, y las más brillantes con picos de
  difracción finos, como en una foto. Nunca un contorno de estrella dibujado: ni cinco puntas ni la
  de cuatro de Gemini.
- **Tintes fríos**: el hielo de hoy (`particula`), un blanco y un lavanda. Nada cálido, porque los
  colores cálidos son del ganso (ADR-0016).
- Las motas se dibujan con **sprites pre-renderizados** de un degradé radial, uno por tinte, en lugar
  de `arc`.

La deriva hacia abajo a la izquierda, el encendido con estela, el empuje del mouse, lo del dedo y lo
de movimiento reducido no cambian.

## Consecuencias

**A favor:** el cielo tiene dónde mirar y dónde descansar: la esquina de la luz arriba a la derecha y
la oscuridad abajo a la izquierda, donde la grilla gana contraste. El polvo se lee con profundidad y
el usuario ve estrellas sin que haya un dibujo de estrella.

**En contra:**

- La caída de la luz son varias paradas de CSS, más largas que el degradé de hoy.
- Los tintes suman dos tokens de color, que van a `DESIGN.md` y a `.impeccable/design.json`.
- Los sprites se arman al medir el canvas. El dibujo por cuadro cuesta parecido: un `drawImage` en
  lugar de un `arc` por mota.

**Se revisa si:** la luz pelea con las previews de la primera fila, los picos se empiezan a leer como
una marca, o el canvas pesa en el celular (ADR-0013 ya dice cuál es la primera salida).

## Alternativas consideradas

- **Motas con forma de estrella**, de cinco o de cuatro puntas: no se leen al tamaño del polvo, y
  agrandadas son clip-art o la estrella de Gemini.
- **Las tres luces de hoy, sólo más suaves:** no arregla lo que falta, que es contraste entre una
  fuente y la oscuridad.
- **Un shader WebGL:** ADR-0012 ya lo descartó, y el canvas 2D con sprites alcanza.

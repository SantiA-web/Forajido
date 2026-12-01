/**
 * EL CABALLO Y SU JINETE.
 *
 * 🔻 ETAPA 5c — EL CABALLO DEJÓ DE DIBUJARSE Y PASÓ A SER UN SPRITE.
 *
 * *(Santi, después de cinco intentos míos: "se ve no tan bien… ¿y si navegas
 * por internet y me otorgas links que me lleven a texturas o siluetas de
 * caballos pixel art?" — y terminó generando el suyo con una página de pixel
 * art.)* El caballo es de él y es muchísimo mejor que cualquiera de las cinco
 * versiones que salieron de acá.
 *
 * QUÉ SE APRENDIÓ, porque costó caro. Un caballo NO se calcula. Las cinco
 * versiones sacaban la forma de fórmulas —puntos de control, curvas
 * interpoladas, ángulos y senos— y una fórmula da una silueta correcta en
 * promedio que nunca está DIBUJADA. Hasta copiarle el contorno a una
 * referencia columna por columna dio algo que se defendía de lejos y se caía
 * de cerca. Lo que faltaba no era resolución: nuestra caja da 140 × 108 puntos
 * y ahí adentro entra un caballo hermoso — se comprobó metiendo la referencia
 * achicada a esa misma caja.
 *
 * LO QUE SÍ SIGUE SIENDO NUESTRO, y por eso este archivo no desapareció: el
 * JINETE (es la gente del juego, sentada), las RIENDAS, y el enganche de los
 * cuadros del galope al reloj del sonido.
 *
 * TODO VA CON `r.rect`, `r.line` Y UNA ESTAMPA: la silueta del jinete detrás de
 * la pared del tren (`siluetaDeJinete`, raidScene) pinta esto mismo con un
 * renderer de un solo color, y la hoja se tiñe entera para eso.
 */

import { dibujarPersona, jineteNuevo, jineteChico, sillaNueva } from './figura.js';
import { aspectoDe } from './estiloNuevo/gente.js';
import { PALETA } from '../engine/paleta.js';
import { estiloNuevo } from '../engine/estiloNuevo.js';
import { lienzoCaballo } from './estiloNuevo/caballo.js';
import { CONFIG } from '../data/config.js';
import { PUNTO } from '../world/piezas.js';
import {
  HOJA, CELDA_ANCHO, CELDA_ALTO, DIRECCIONES, FILA_QUIETO, MEDIDAS, POR_POSE, PELAJES,
  MIRADA,
} from '../assets/caballoHoja.js';

const ALTO_SENTADO = 7;     // del asiento a donde apoya la figura sentada

/**
 * EL SPRITE VA AL DOBLE, y no es una elección de gusto: está medido. El caballo
 * de la hoja tiene el lomo a 33 puntos del suelo; al doble son 66, y el nuestro
 * estaba a 68. Al natural quedaba un petiso con un jinete gigante encima.
 *
 * El precio es que sus píxeles son de 2 × 2 mientras los de la gente son de
 * 1 × 1. Se miró al lado de un guardia antes de decidirlo y no se pelean.
 */
const ESCALA = 2;
const PASO_GALOPE = PUNTO * ESCALA;              // media unidad del mundo por punto del sprite

/**
 * CUÁNDO PISA CADA PATA dentro de la zancada, en segundos: son los mismos
 * tres golpes de `zancada` en engine/audio.js (0 / 85 / 175 ms). Es el galope
 * de tres tiempos, el "tucu-TÚN". Ya no mueven patas dibujadas, pero siguen
 * siendo de dónde salen el polvo de los cascos y el sonido, así que quedan.
 */
/**
 * CUÁNTO MÁS GRANDE VA EL CABALLO PARADO, en el campamento y en el pueblo
 * *(Santi: "deberías agrandar la silueta del caballo en el campamento y en el
 * pueblo")*. Al tamaño del galope tiene la cruz a 16,5 unidades —la altura
 * del hombro de una persona, que es lo real—, pero parado al lado de un
 * palenque y de una persona quieta se leía como un potrillo. Con 1,3 la cruz
 * queda a 21: a la altura de la cabeza. Vive acá para que las dos pantallas
 * no puedan tener dos caballos de distinto tamaño.
 */
export const ESCALA_PARADO = 1.3;

export const GOLPES = { traseraAlla: 0, traseraAca: 0.085, delanteraAlla: 0.085, delanteraAca: 0.175 };

/**
 * LA HOJA SE CARGA UNA VEZ. Viene como `data:` adentro de un `.js`, así que no
 * hay ni pedido al servidor ni espera de red — pero la imagen igual se decodifica
 * en otro momento, así que hasta que esté lista no se dibuja nada. Son uno o dos
 * cuadros al arrancar el juego.
 */
const hoja = new Image();
let lista = false;
/**
 * Se cumple cuando la hoja terminó de cargar. El JUEGO no la necesita —redibuja
 * todos los cuadros y al segundo o tercero ya está— pero las pruebas dibujan
 * UNA sola vez, y sin esperarla salía el jinete flotando sin caballo debajo.
 */
export const cargada = new Promise((listo) => {
  hoja.onload = () => { lista = true; listo(); };
  hoja.onerror = () => listo();
});
hoja.src = HOJA;

/**
 * LA MISMA HOJA TEÑIDA DE UN COLOR, para la sombra del jinete detrás de la
 * pared del tren. Se arma la primera vez que hace falta y se guarda.
 */
const tenidas = new Map();
function hojaTenida(color) {
  let c = tenidas.get(color);
  if (!c) {
    c = document.createElement('canvas');
    c.width = hoja.width;
    c.height = hoja.height;
    const g = c.getContext('2d');
    g.drawImage(hoja, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    tenidas.set(color, c);
  }
  return c;
}

/**
 * LA MISMA HOJA CON OTRO PELAJE *(Santi: "yo le pondría al Mustang un color
 * marrón rojizo")*. Se pasa cada píxel a tono-color-luz, se le cambian el
 * TONO y la fuerza del color y se deja la LUZ como está: así el caballo
 * cambiado conserva el lomo iluminado, la panza en sombra y todo el dibujo de
 * Santi. Teñirlo de un color plano, como se hace para la sombra de atrás de la
 * pared, lo dejaría chato.
 *
 * Los píxeles casi sin color y oscuros —la crin, la cola, los cascos, el
 * contorno— se saltean: el negro es negro en cualquier caballo.
 *
 * Se arma UNA VEZ por pelaje y se guarda: son 0,2 s y 1 MB cada uno.
 */
const pelajes = new Map();
function hojaPelaje(nombre, noche) {
  const receta = PELAJES[nombre];
  if ((!receta && !noche) || !lista) return hoja;
  const clave = `${nombre || 'base'}|${noche ? 'n' : 'd'}`;
  let c = pelajes.get(clave);
  if (!c) {
    c = document.createElement('canvas');
    c.width = hoja.width;
    c.height = hoja.height;
    const g = c.getContext('2d');
    g.drawImage(hoja, 0, 0);
    const datos = g.getImageData(0, 0, c.width, c.height);
    const p = datos.data;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] < 8) continue;
      const [h0, s0, l0] = aHSL(p[i], p[i + 1], p[i + 2]);
      let h = h0, sa = s0, lu = l0;
      // El pelaje: cambia el tono y deja la sombra. El negro no se toca.
      if (receta && !(s0 < 0.08 && l0 < 0.35)) {
        h = receta.tinte;
        sa = s0 * receta.color;
        lu = l0 * receta.luz + receta.aclara;
      }
      /**
       * 🔻 Y DE NOCHE, EL ANIMAL ENTERO SE APAGA. Acá sí se toca el negro: de
       * noche no hay nada que quede como estaba. Sin esto el caballo era lo
       * único iluminado del campamento, con el resto a media luz — y cantaba
       * como un sticker pegado.
       */
      if (noche) { lu *= 0.42; sa *= 0.8; }
      const [r2, g2, b2] = aRGB(h, Math.max(0, Math.min(1, sa)), Math.max(0, Math.min(1, lu)));
      p[i] = r2; p[i + 1] = g2; p[i + 2] = b2;
    }
    g.putImageData(datos, 0, 0);
    pelajes.set(clave, c);
  }
  return c;
}

/** De rojo-verde-azul a tono-color-luz y al revés. Los dos van de 0 a 1. */
function aHSL(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  const l = (mx + mn) / 2;
  if (!d) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6;
  return [h, s, l];
}
function aRGB(h, s, l) {
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (x) => {
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

/**
 * EL CABALLO A LA CARRERA. Los cascos quedan en `y + 7`, donde va la sombra.
 *
 * @param zancada  `{ t, T }`: segundos desde que empezó la zancada y cuánto dura.
 *                 `null` si está parado (y entonces va el dibujo del quieto).
 * @param trote    ya no se usa: el sprite rebota solo, y sumarle el nuestro lo
 *                 haría temblar. Se recibe para no tocar a quien llama.
 * @param esfuerzo 0 … 1: qué tan a fondo corre (mueve el polvo, no el dibujo).
 * @param pose     -4 … 4 (ver `poseDelCaballo` en scenes/rideScene.js)
 *
 * Devuelve dónde quedaron la montura y el bocado, para que el jinete se siente
 * en una y agarre las riendas del otro.
 */
/**
 * `escala`: cuánto más grande que en el galope. Lo pidió Santi para el
 * campamento y el pueblo ("deberías agrandar la silueta del caballo"): parado
 * al lado de un palenque y de una persona quieta, al tamaño del galope se leía
 * como un potrillo.
 */
export function dibujarAnimal(r, x, y, zancada, trote, esfuerzo, pose = 0, pelaje = null, noche = false, escala = 1) {
  const PASO = PASO_GALOPE * escala;
  /**
   * 🐎 EN EL ESTILO NUEVO, EL MISMO CABALLO EN PUNTOS DE LA GRILLA (estiloNuevo/caballo.js).
   * Mide lo mismo y cae en el mismo lugar. Lo único distinto: no se achata entre
   * dirección y dirección, porque estirar unos puntos los deshace.
   */
  const enPuntos = estiloNuevo.activo && !!r.ctx;
  const [nombre, achataHoja] = POR_POSE[String(Math.max(-4, Math.min(4, Math.round(pose))))] || POR_POSE['0'];
  const achata = enPuntos ? 1 : achataHoja;
  const m = MEDIDAS[nombre];
  const fila = DIRECCIONES.indexOf(nombre);

  /**
   * QUÉ CUADRO DEL GALOPE LE TOCA. Sale del MISMO reloj que hace sonar los
   * cascos (`faseDeZancada`, rideScene), así que la animación y el "tucu-TÚN"
   * no se pueden desincronizar: son el mismo número.
   */
  const vuelta = zancada ? (zancada.t / zancada.T) % 1 : 0;
  const col = zancada ? Math.min(7, Math.floor(vuelta * 8)) : fila;
  const filaReal = zancada ? fila : FILA_QUIETO;

  const ancho = CELDA_ANCHO * PASO * achata;
  const alto = CELDA_ALTO * PASO;
  const P = CONFIG.estilo.punto / 4;
  /**
   * 🐛 SE PEGA A LA GRILLA DE LA PANTALLA, NO A LA DEL MUNDO *(Santi: "por qué lo veo
   * medio borroso en el galope?")*. Pegado al mundo, a toda carrera el caballo avanzaba
   * de a saltos de un punto mientras la cámara lo seguía suave: en pantalla iba y venía
   * un punto varias veces por segundo, y a ese temblor se lo ve borroso.
   */
  const pantalla = enPuntos ? r.ctx.getTransform() : null;
  const pegar = (v, escalaDe, corre) => {
    if (!pantalla || pantalla.b || pantalla.c) return v;
    const g = CONFIG.estilo.punto;
    return (Math.round((escalaDe * v + corre) / g) * g - corre) / escalaDe;
  };
  const ox = pegar(x - m.centro * PASO * achata, pantalla?.a, pantalla?.e);
  const oy = pegar((y + 7) - m.suelo * PASO, pantalla?.d, pantalla?.f);
  // Si un punto del dibujo no llega a 2 píxeles (el zoom del galope, de lejos), va el dibujo chico.
  // (🐛 Con `Math.abs`: dado vuelta para el oeste la escala es negativa, y salía siempre el chico.)
  const chico = enPuntos && escala === 1 && Math.abs(pantalla.a) * P < 2;
  const lienzo = enPuntos
    ? lienzoCaballo({ fila, cuadro: zancada ? col : null, grande: escala > 1, chico, pelaje: pelaje || 'criollo' }, noche ? -2 : 0)
    : null;
  const puntoDe = chico ? P * 2 : P;

  // El Mustang tiene el torso 2 puntos más abajo (ver assets/mustangPuntos.js): la silla y el bocado bajan con él.
  const baja = enPuntos && pelaje === 'mustang' ? 2 * P : 0;
  const asiento = { x: ox + m.sillaX * PASO * achata, y: oy + m.sillaY * PASO + baja };
  const riendas = { x: ox + m.bocadoX * PASO * achata, y: oy + m.bocadoY * PASO + baja };

  const cual = () => (r.plano ? hojaTenida(r.plano) : pelaje || noche ? hojaPelaje(pelaje, noche) : hoja);

  const estampa = () => {
    if (lienzo) {
      r.ctx.drawImage(r.plano ? siluetaDe(lienzo, r.plano) : lienzo, ox, oy, lienzo.width * puntoDe, lienzo.height * puntoDe);
      return;
    }
    if (!lista || !r.ctx) return;
    r.ctx.drawImage(
      cual(),
      col * CELDA_ANCHO, filaReal * CELDA_ALTO, CELDA_ANCHO, CELDA_ALTO,
      ox, oy, ancho, alto,
    );
  };

  /**
   * ¿ANTES O DESPUÉS DEL JINETE? Alejándose o de perfil, el caballo entero está
   * más lejos que él y va debajo. Viniendo hacia la cámara su cabeza está MÁS
   * CERCA, así que se estampa después — pero entonces le taparía también el
   * cuerpo, y por eso viniendo se estampa DOS VECES: el cuerpo abajo y la
   * cabeza arriba, recortada.
   */
  /**
   * 🔻 …PERO NO CUANDO EL CABALLO VIENE DE LLENO. Mirando a la cámara de
   * frente, la cabeza le queda al jinete JUSTO DEBAJO (el bocado cae en la
   * misma columna que la montura): ahí no le tapa nada, y volver a estamparla
   * sólo le pega la crin encima del pecho como una tira negra.
   *
   * Por eso la condición no es "viene" sino "viene Y la cabeza está corrida a
   * un costado". De tres cuartos sí, de frente no.
   */
  const viene = pose >= 2 && Math.abs(m.bocadoX - m.sillaX) > 8;
  estampa();

  return {
    asiento,
    riendas,
    // Para el jinete nuevo: la esquina del dibujo, cuál dibujo y qué cuadro, para ir pegado punto por punto.
    origen: { x: ox, y: oy + baja },
    nombre,
    cuadro: zancada ? col : null,
    noche,
    chico,
    /**
     * A DÓNDE MIRA EL ANIMAL, para que el jinete mire al mismo lado. Sale del
     * dibujo que le tocó, no de la pose: entre la pose 2 y la 3 el caballo usa
     * el MISMO dibujo, así que el jinete tampoco tiene que cambiar de vista.
     */
    mira: MIRADA[nombre],
    /**
     * CUÁNTO ABRE LAS PIERNAS EL JINETE: el ancho del animal a la altura de la
     * bota, en puntos del dibujo de la gente. Va medido en la hoja (`flanco`),
     * y acá sólo se pasa de puntos del caballo a puntos de la gente: el sprite
     * va al doble, así que uno vale dos.
     */
    flanco: m.flanco * 2 * achata,
    /** Se llama DESPUÉS del jinete: le vuelve a poner la cabeza por encima. */
    adelante() {
      // 🆕 El jinete nuevo de frente: la cabeza del caballo, de nuevo encima (`tapa`, en puntos del dibujo).
      if (lienzo && this.tapa && r.ctx) {
        const [x0, y0, x1, y1] = this.tapa;
        r.ctx.save();
        r.ctx.beginPath();
        r.ctx.rect(ox + x0 * puntoDe, oy + y0 * puntoDe, (x1 - x0) * puntoDe, (y1 - y0) * puntoDe);
        r.ctx.clip();
        estampa();
        r.ctx.restore();
        return;
      }
      if (!viene || (!lista && !lienzo) || !r.ctx) return;
      r.ctx.save();
      r.ctx.beginPath();
      // Una caja alrededor del BOCADO —la cabeza está donde está el bocado—,
      // y MEDIDA en la hoja (ver `cabeza` en assets/caballoHoja.js).
      //
      // 🐛 Estaba a ojo y era enorme: 48 puntos de ancho en una celda de 77.
      // Al volver a estampar se comía también las botas del jinete, que es
      // justo lo que se quiere ver cuando el caballo viene de frente.
      r.ctx.rect(
        ox + (m.bocadoX - m.cabeza[0]) * PASO * achata, oy + (m.bocadoY - m.cabeza[1]) * PASO,
        m.cabeza[0] * 2 * PASO * achata, (m.cabeza[1] + m.cabeza[2]) * PASO,
      );
      r.ctx.clip();
      if (lienzo) {
        estampa();
        r.ctx.restore();
        return;
      }
      r.ctx.drawImage(
        cual(),
        col * CELDA_ANCHO, filaReal * CELDA_ALTO, CELDA_ANCHO, CELDA_ALTO,
        ox, oy, ancho, alto,
      );
      r.ctx.restore();
    },
  };
}

/** La silueta de un color, para la sombra del jinete detrás de la pared del tren. */
const siluetas = new Map();
function siluetaDe(lienzo, color) {
  let porColor = siluetas.get(lienzo);
  if (!porColor) { porColor = new Map(); siluetas.set(lienzo, porColor); }
  let c = porColor.get(color);
  if (!c) {
    c = document.createElement('canvas');
    c.width = lienzo.width; c.height = lienzo.height;
    const g = c.getContext('2d');
    g.drawImage(lienzo, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    porColor.set(color, c);
  }
  return c;
}

/**
 * UNA CUERDA, en pasitos de un punto para que no la suavice nadie, y con
 * `panza`: cuánto se hunde en el medio. Una rienda no es una recta tirante —
 * cuelga— y acá la panza además la SEPARA de la mandíbula del caballo, que es
 * otra diagonal que va casi para el mismo lado.
 */
function cuerda(r, x1, y1, x2, y2, color, panza = 0) {
  const pasos = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) * 4));
  const alto = 0.25;
  /**
   * SE DIBUJA EN TRAMOS, no punto por punto. Recorre la línea juntando los
   * puntos que caen en la MISMA FILA y pinta cada fila de un rectángulo: se ve
   * exactamente igual —los escaloncitos son los mismos— pero una rienda pasa
   * de cuarenta y cinco rectángulos a ocho. Punto por punto era la parte más
   * cara de dibujar el caballo entero.
   */
  /**
   * 🔻 Y SE AGRUPA POR EL LADO LARGO. Antes juntaba siempre por FILAS, que
   * está bien para una cuerda tendida pero es pésimo para una parada: viniendo
   * de frente la rienda cae casi a plomo, cada fila tenía un solo punto y una
   * rienda costaba CINCUENTA rectángulos. Ahora, si baja más de lo que avanza,
   * se juntan las columnas: las dos riendas de frente pasan de 50 a 4.
   */
  const parada = Math.abs(y2 - y1) > Math.abs(x2 - x1);
  let fila = null, desde = 0, hasta = 0;
  const soltar = () => {
    if (fila === null) return;
    const a = Math.min(desde, hasta), largo = Math.abs(hasta - desde) + alto;
    if (parada) r.rect(fila, a, alto, largo, color);
    else r.rect(a, fila, largo, alto, color);
  };
  for (let i = 0; i <= pasos; i++) {
    const u = i / pasos;
    const px = x1 + (x2 - x1) * u;
    const py = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * panza;
    const corta = Math.round((parada ? px : py) * 4) / 4;
    const larga = parada ? py : px;
    if (corta !== fila) { soltar(); fila = corta; desde = larga; }
    hasta = larga;
  }
  soltar();
}

/**
 * EL JINETE: UNA PERSONA DEL JUEGO, SENTADA (etapa 5).
 *
 * 🔁 Era lo último que quedaba del dibujo viejo: una sombra cabezona negra de
 * nueve unidades, o sea MENOS DE MEDIA PERSONA. No se podía arreglar solo
 * porque el jinete y el caballo son UNA SOLA IMAGEN. Con el caballo a su tamaño
 * de verdad (26 de largo por 17 al lomo, contra una persona de 20) ahora sí
 * entra, y el jinete es exactamente la misma gente que camina por el vagón.
 *
 * 🔻 ETAPA 5b — CÓMO REACCIONA AL CABALLO *(Santi: "se debería mejorar como
 * reacciona el personaje ante la inclinación y movimientos del caballo, porque
 * hoy en día es muy malo")*. Tenía razón, y eran cuatro cosas distintas:
 *
 *  1. LA INCLINACIÓN ERA UN CORRIMIENTO DE COSTADO. Se deslizaba en X y nada
 *     más: no se doblaba. Ahora el torso ROTA sobre la montura, que es lo que
 *     hace un jinete de verdad — se dobla de la cintura, no se corre del
 *     asiento.
 *  2. EL GIRO LE SALTABA DE GOLPE. Iba de perfil hasta la pose 3 y ahí, en un
 *     cuadro, pasaba a mirar de frente. Y resulta que la gente YA TIENE las
 *     vistas de tres cuartos (`diagF` y `diagE` en figura.js) y el jinete era
 *     el único que no las usaba: ahora el ángulo sale del rumbo y la vista se
 *     elige sola, así que el giro pasa por el medio.
 *  3. IBA SOLDADO AL LOMO. Subía y bajaba EXACTAMENTE lo mismo que el animal.
 *     Un jinete amortigua con las piernas y la cintura: el torso sube la mitad
 *     y un instante más tarde (`rebote`, que lo calcula el galope a partir de
 *     la misma zancada). Eso es lo que separa a una persona montada de una
 *     calcomanía pegada.
 *  4. NO TENÍA LAS MANOS EN LAS RIENDAS, que es lo que ata visualmente al
 *     jinete con la cabeza del caballo.
 *
 * `inclina`: cuánto se echa hacia adelante, de 0 (parado) a 2 (a fondo).
 * `riendas`: dónde está el bocado, si hay caballo (lo devuelve `dibujarAnimal`).
 */
/**
 * LA MONTURA, y va acá y no en el caballo: el sprite que generó Santi es un
 * caballo PELADO. Sin silla ni estribos el jinete flotaba encima del lomo, y
 * ésa era la mitad de por qué se leía "pegado".
 *
 * Va DEBAJO de la persona y encima del animal: primero la carona, después el
 * asiento. Se angosta con el giro, igual que el caballo.
 *
 * 🔁 Está aparte de `dibujarJinete` porque **un caballo puede quedar sin
 * jinete y con la silla puesta**: es lo que pasa cuando bajás a uno en la
 * huida (ver `dibujarSuelto` en huidaScene.js). Antes el caballo suelto salía
 * pelado, que es lo que se veía si la silla sólo la dibujaba la persona.
 *
 * Devuelve el ancho, que es lo que después necesita el estribo.
 */
export function dibujarMontura(r, sx, asiento, pose) {
  const anchoM = (6.5 - Math.abs(pose) * 0.55) * (r.ctx ? 1 : 0);
  if (anchoM > 0) {
    r.rect(sx - anchoM / 2, asiento + 0.75, anchoM, 2, '#6b2b24');
    r.rect(sx - anchoM / 2, asiento + 0.75, anchoM, 0.5, '#8e4234');
    r.rect(sx - anchoM / 2 + 1, asiento - 0.75, anchoM - 2, 2, '#3a2418');
    r.rect(sx - anchoM / 2 + 0.75, asiento - 1.75, 1.25, 1.25, '#22150d');
  }
  return anchoM;
}

/** Dónde va la persona sobre el caballo, en puntos del caballo, y dónde tiene el bocado (de costado). */
/**
 * Dónde va la persona en cada dibujo del caballo (`col` y `fila`: su punto 0,0 en puntos del caballo) y con qué
 * vista. 🆕 Las diagonales *(Santi: "Sigamos con las diagonales")*: el sudeste de tres cuartos de frente, el
 * noreste de tres cuartos de espaldas.
 */
const JINETE_EN = {
  este: { vista: 'lado', col: 13, fila: -2 },
  sudeste: { vista: 'diagF', col: 19, fila: -2 },
  noreste: { vista: 'diagE', col: 17, fila: -1 },
  // 🆕 De lleno: el sur de frente, sentado detrás de la cabeza del caballo (que le tapa la falda); el norte de espaldas.
  sur: { vista: 'frente', col: 21, fila: -6, tapa: [26, 11, 36, 22], tapaChico: [13, 7, 18, 12] },
  // 🔁 De espaldas, la silla apoyada donde termina la grupa *(Santi: "parece volando, no sobre el lomo")*.
  // 🔁 Y la grupa, que está más cerca, encima de las piernas: asoman las botas a los costados *(Santi)*.
  norte: { vista: 'espalda', col: 20, fila: -1, tapa: [0, 17, 52, 46], tapaChico: [0, 10, 26, 23] },
};
/** 🆕 E4 · Dónde se sienta el jinete nuevo en esta montura (lo que recibe `jineteNuevo`), o null si no hay. */
export function asientoNuevo(montura) {
  const J = JINETE_EN[montura.nombre];
  if (!J || !montura.origen || montura.chico) return null;
  const P = CONFIG.estilo.punto / 4;
  return { x: montura.origen.x + J.col * P, y: montura.origen.y + J.fila * P };
}
/** Si esa dirección ya tiene el jinete nuevo. */
const hayJineteNuevo = (montura) => !!JINETE_EN[montura.nombre];

/**
 * 🆕 LA CABEZADA, a mano, en puntos del dibujo de costado: testera (de atrás de las orejas al cruce), frontalera
 * (la frente) y muserola (la nariz). La rienda sale del cruce de la muserola y la testera *(Santi)*.
 * `silla`: adónde va la rienda cuando el caballo queda sin jinete. `panza`: cuánto cuelga la rienda.
 * En el chico, sólo la muserola y la rienda: las tres tiras no entran en una cabeza tan chica *(Santi)*.
 */
const CABEZADA = {
  sudeste: { muserola: [[43, 18], [42, 22]], cruce: [41, 19], silla: [27, 15], panza: 3 },
  noreste: { muserola: [[43, 9], [42, 13]], cruce: [41, 11], silla: [26, 16], panza: 3 },
  sudesteChico: { muserola: [[21, 9], [20, 11]], cruce: [20, 9.5], silla: [13, 7], panza: 1.5 },
  // De frente, sólo una rienda a cada lado de la boca (la muserola se perdía en la cara oscura); de espaldas no se ven.
  sur: { cruce: [27, 17], cruce2: [34, 17], silla: [30, 12], panza: 1 },
  norte: null,
  surChico: null,   // (de lejos, las dos riendas de frente le tapaban la panza con una V negra)
  norteChico: null,
  noresteChico: { muserola: [[21, 4], [20, 6]], cruce: [19.5, 5], silla: [12, 8], panza: 1.5 },
  grande: { testera: [[42, 8], [46, 13]], frontalera: [[43, 9], [46, 9]], muserola: [[47, 11], [45, 16]], cruce: [46, 13], silla: [29, 14], panza: 3 },
  chico: { muserola: [[23, 5], [22, 7.5]], cruce: [22.5, 6.2], silla: [15, 7], panza: 1.5 },
};

/** Una tira recta de A a B (en puntos del dibujo), con cuadraditos de 2×2 píxeles de la pantalla: finos, encima de la grilla. */
function tira(puntos, ox, oy, punto, s, A, B) {
  let cx = Math.round(A[0] * punto / s), cy = Math.round(A[1] * punto / s);
  const fx = Math.round(B[0] * punto / s), fy = Math.round(B[1] * punto / s);
  const dx = Math.abs(fx - cx), dy = Math.abs(fy - cy), sx = fx > cx ? 1 : -1, sy = fy > cy ? 1 : -1;
  let e = dx - dy;
  for (;;) {
    puntos.push(ox + cx * s, oy + cy * s);
    if (cx === fx && cy === fy) return;
    const d = 2 * e;
    if (d > -dy) { e -= dy; cx += sx; }
    if (d < dx) { e += dx; cy += sy; }
  }
}

/** 🆕 Una tira que cuelga en curva de A a B, con `panza` puntos de caída en el medio *(Santi: "que se panceé")*. */
function tiraConPanza(puntos, ox, oy, punto, s, A, B, panza) {
  const pasos = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) * punto / s) * 2;
  const vistos = new Set();
  for (let i = 0; i <= pasos; i++) {
    const u = i / pasos;
    const cx = Math.round((A[0] + (B[0] - A[0]) * u) * punto / s);
    const cy = Math.round((A[1] + (B[1] - A[1]) * u + Math.sin(u * Math.PI) * panza) * punto / s);
    const clave = cx + ',' + cy;
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    puntos.push(ox + cx * s, oy + cy * s);
  }
}

/**
 * 🆕 LA CABEZADA Y LA RIENDA, de un cuadradito de 2×2 de grueso *(Santi: "las riendas y todo esto podrías
 * hacerla de 2x2 con un solo pixel de grosor?")*. `hasta`: el otro extremo de la rienda, en puntos del
 * dibujo: la mano del jinete, o la silla si no hay nadie.
 */
function dibujarCabezada(r, montura, hasta) {
  const P = CONFIG.estilo.punto / 4;
  const clave = montura.chico ? montura.nombre + 'Chico' : montura.nombre;
  const C = clave in CABEZADA ? CABEZADA[clave] : montura.chico ? CABEZADA.chico : CABEZADA.grande;
  if (!C) return;
  const punto = montura.chico ? 2 * P : P;
  const s = 2 / r.ctx.getTransform().a;
  const { x: ox, y: oy } = montura.origen;
  const puntos = [];
  if (C.testera) tira(puntos, ox, oy, punto, s, ...C.testera);
  if (C.frontalera) tira(puntos, ox, oy, punto, s, ...C.frontalera);
  if (C.muserola) tira(puntos, ox, oy, punto, s, ...C.muserola);
  tiraConPanza(puntos, ox, oy, punto, s, C.cruce, hasta || C.silla, C.panza);
  if (C.cruce2) tiraConPanza(puntos, ox, oy, punto, s, C.cruce2, hasta ? [hasta[0] + 1, hasta[1]] : C.silla, C.panza);
  estiloNuevo.pintarFinos(r.ctx, puntos, s, PALETA[1]);
}

/**
 * 🆕 LA SILLA QUEDA EN EL LOMO aunque no haya jinete *(Santi: "que al saltar al tren la montura siga en el
 * lomo del caballo")*. Devuelve false si esa dirección todavía no tiene silla nueva.
 */
// (🪖 `manta`: otros colores para la manta —la azul de los soldados—; sólo en el caballo chico.)
export function dibujarSilla(r, montura, manta = null) {
  if (!estiloNuevo.activo || !r.ctx || r.plano || !montura.origen || !hayJineteNuevo(montura)) return false;
  const P = CONFIG.estilo.punto / 4;
  const { x, y } = montura.origen, luz = montura.noche ? -1 : 0;
  const J = JINETE_EN[montura.nombre];
  if (montura.chico) jineteChico(r, { x, y, luz, persona: false, vista: J.vista, manta });
  else sillaNueva(r, { x: x + J.col * P, y: y + J.fila * P, luz, vista: J.vista });
  dibujarCabezada(r, montura);
  return true;
}

/** 🆕 El jugador saltando del caballo al tren, sin la silla: `pies`, dónde tiene las botas. Devuelve false si no hay dibujo nuevo. */
export function dibujarSaltando(r, x, pies, montura) {
  if (!estiloNuevo.activo || !r.ctx || r.plano) return false;
  const P = CONFIG.estilo.punto / 4;
  const luz = montura.noche ? -1 : 0;
  if (montura.chico) {
    const g = 2 * P;
    jineteChico(r, { x: Math.round((x - 14 * g) / g) * g, y: Math.round((pies - 12 * g) / g) * g, luz, silla: false });
  } else {
    jineteNuevo(r, { x: Math.round((x - 16 * P) / P) * P, y: Math.round((pies - 26 * P) / P) * P, cuadro: null, luz, silla: false });
  }
  return true;
}

/**
 * 🆕 E4 · Si está apuntando (`ropa.empuna` > 0): cuánto tiene el rifle encarado, de a cuartos, y hacia dónde en el
 * dibujo (`ropa.ang`, en el mundo), de a dieciseisavos de vuelta. Mirando al este no apunta para atrás: hasta un
 * poco más que derecho para arriba o para abajo.
 */
function apuntaDe(ropa, vista) {
  if (!(ropa.empuna > 0)) return {};
  const tope = Math.PI * 5 / 8;
  const a = vista === 'lado' ? Math.max(-tope, Math.min(tope, ropa.ang || 0)) : ropa.ang || 0;
  return { empuna: Math.round(Math.min(1, ropa.empuna) * 4) / 4, ang: Math.round(a / (Math.PI / 8)) * (Math.PI / 8) };
}

/**
 * 🆕 EL JUGADOR MONTADO EN EL ESTILO NUEVO, de costado *(Santi: "primero lo haría con el jugador para
 * establecer las bases")*.
 */
function jineteDeCostado(r, montura, ropa) {
  const P = CONFIG.estilo.punto / 4;
  const { x: ox, y: oy } = montura.origen;
  const { col, fila, vista, tapa, tapaChico } = JINETE_EN[montura.nombre];
  // Lo del caballo que queda delante de la persona (de frente, la cabeza): se vuelve a pintar en `adelante`.
  montura.tapa = (montura.chico ? tapaChico : tapa) || null;
  const luz = montura.noche ? -1 : 0;
  // 🆕 El jinete de la ley: un guardia, con su aspecto sorteado y guardado en él (`ropa.ent`).
  // 🎭 Y el de la banda (la huida): con su aspecto (`ropa.aspecto`), vestido como en el campamento.
  // (⚖️ `armaLey`: 'colt' para el alguacil de revólver —el Colt del guardia de a pie del tren—; si no, el Winchester.)
  // (🪖 `tipoLey`: 'blindado' para los soldados de chaleco.)
  const gente = ropa.detalles === 'ley' ? { aspecto: aspectoDe(ropa.ent || montura, ropa.tipoLey || 'guardia'), tipo: ropa.tipoLey || 'guardia', arma: ropa.armaLey || 'winchester', ...apuntaDe(ropa, vista) }
    : ropa.detalles === 'banda' ? { aspecto: ropa.aspecto, tipo: 'pasajero', ...apuntaDe(ropa, vista) } : null;
  if (montura.chico) {
    const persona = jineteChico(r, { x: ox, y: oy, luz, destello: ropa.destello, vista, gente, apunta: ropa.apuntaChico ?? null, lazo: !!ropa.lazo, revolea: !!ropa.revolea, lanza: !!ropa.lanza, tiraSoga: !!ropa.tiraSoga, armaLarga: ropa.armaLarga ?? null });
    // (Tirando, las riendas quedan sueltas: no hay mano que las lleve.)
    if (ropa.apuntaChico == null) dibujarCabezada(r, montura, persona.mano);
    else dibujarCabezada(r, montura);
    return persona;
  }
  // 🆕 Vos apuntando de cerca (el campo): tus brazos con tu arma, las piernas montadas (ver lienzoJineteApunta).
  // (Sin el tope de la ley: vos te das vuelta en la silla hacia cualquier lado.)
  const yoApunta = !gente && ropa.empuna > 0 ? { arma: ropa.armaNueva || 'colt', empuna: Math.round(Math.min(1, ropa.empuna) * 4) / 4, ang: Math.round((ropa.ang || 0) / (Math.PI / 8)) * (Math.PI / 8) } : null;
  // (El Colt y el Schofield doblan el codo en 3 pasos; las largas, en 4.)
  if (yoApunta && (yoApunta.arma === 'colt' || yoApunta.arma === 'smith')) yoApunta.empuna = Math.round(yoApunta.empuna * 2) / 2;
  const persona = jineteNuevo(r, { x: ox + col * P, y: oy + fila * P, cuadro: montura.cuadro, luz, destello: ropa.destello, vista, gente, apunta: yoApunta });
  dibujarCabezada(r, montura, [persona.mano[0] + col, persona.mano[1] + fila]);
  return persona;
}

export function dibujarJinete(r, x, asiento, pose = 0, inclina = 0, ropa = {}, montura = null) {
  const quien = ropa.detalles || 'jugador';
  // 🎨 Lo que ya está dibujado: el jugador, sin arma en la mano y de costado. El resto, con el dibujo viejo hasta que llegue.
  // 🆕 Y el de la ley: con el rifle en la funda, o apuntando con `empuna` (E4). En la huida, apuntando, el viejo.
  const deRifle = quien === 'ley' || quien === 'banda';
  const leyEnfundado = deRifle && (ropa.empuna != null || (!ropa.apunta && ropa.arma !== 'rifleListo'));
  // 🆕 Y vos tirando desde el caballo chico (la huida), con `apuntaChico`: el torso que se da vuelta en la silla.
  const yoTirandoChico = quien === 'jugador' && ropa.arma && montura && montura.chico && ropa.apuntaChico != null;
  // 🆕 Y el de la ley chico apuntando con el rifle (la huida), también con `apuntaChico`.
  const leyApuntaChico = deRifle && montura && montura.chico && ropa.apuntaChico != null;
  // 🆕 Y vos apuntando en grande (el campo, de cerca), con `empuna`.
  const yoApuntaGrande = quien === 'jugador' && ropa.arma && montura && !montura.chico && ropa.empuna > 0;
  if (estiloNuevo.activo && r.ctx && !r.plano && montura && montura.origen && hayJineteNuevo(montura) && ((quien === 'jugador' && !ropa.arma) || yoTirandoChico || yoApuntaGrande || leyApuntaChico || leyEnfundado)) return jineteDeCostado(r, montura, ropa);
  /**
   * 🔻 LA VISTA LA MANDA EL CABALLO *(Santi: "hay veces que el caballo no cambia
   * de dirección pero el personaje sí, entonces se ve raro")*. Antes el ángulo
   * salía de la pose y el jinete lo redondeaba a una de ocho direcciones por su
   * cuenta: dos cuentas para la misma cosa, y no cambiaban juntas. Ahora el
   * animal dice a dónde mira (`mira`, ver MIRADA en assets/caballoHoja.js) y el
   * jinete mira ahí. Cambian en el mismo cuadro o no cambian.
   *
   * La pose sigue valiendo para lo que SÍ es gradual: cuánto se vuelca hacia
   * adentro del giro y de dónde agarra las riendas.
   */
  const angulo = montura && montura.mira != null ? montura.mira : (pose / 4) * (Math.PI / 2);

  /**
   * 🔻 SE ECHA ADELANTE — Y YA NO GIRANDO EL DIBUJO ENTERO *(Santi: "el jinete
   * (y el jugador) está como tirado hacia atrás, debería estar más
   * incorporado")*. Acá había un `-inclina`: el menos lo tiraba PARA ATRÁS, y
   * cuanto más a fondo galopaba, más atrás — 12,6° a fondo.
   *
   * Y girar el dibujo completo tampoco servía, aunque el signo fuera el bueno:
   * las piernas giraban con el torso y las botas se escapaban del estribo. Un
   * jinete se dobla de la CINTURA y deja las piernas donde están.
   *
   * Por eso ahora se le pasa `echado` a la persona y la inclinación la hace el
   * dibujo por dentro (`deformar`, en gente/dibujo.js): el mismo mecanismo con
   * el que la gente se tira adelante al trotar.
   */
  /**
   * 🎯 Y SE AGACHA A APUNTAR *(pedido de Santi: "algo más visual, como que el
   * jinete agacha un poco la cabeza antes de disparar, simulando que está
   * apuntando")*. `ropa.apunta` viene en dos tiempos: 1 es encarar el arma, 2
   * es agacharse del todo detrás de ella. El segundo tiempo usa el escalón
   * extra de `ECHADO` (ver figura.js), porque al galope el jinete YA está
   * echado a fondo y sin ese escalón no habría a dónde agacharse.
   *
   * ⚠️ El agache SOLO NO ALCANZA, y está medido: mueve el cuerpo 1,25 unidades,
   * o sea menos de 4 píxeles en pantalla. *(Santi, viéndolo: "no se nota
   * nada".)* El aviso que se ve de verdad es **el rifle**, y ése lo dibuja la
   * escena encima del jinete (`dibujarSuRifle`, en huidaScene.js). Esto es lo
   * que lo acompaña.
   */
  const apunta = ropa.apunta || 0;
  const echado = Math.max(0, Math.min(4,
    Math.round(inclina * 1.5) + (apunta >= 2 ? 1 : 0)));
  const gira = -pose * 0.012;                // y se vuelca un poco hacia adentro
  const sx = x;
  const sy = asiento + ALTO_SENTADO;

  if (r.ctx && gira) {
    r.ctx.save();
    r.ctx.translate(sx, sy);
    r.ctx.rotate(gira);
    r.ctx.translate(-sx, -sy);
  }

  const anchoM = dibujarMontura(r, sx, asiento, pose);

  const persona = dibujarPersona(r, {
    tipo: quien === 'ley' ? 'jineteLey' : 'jugador',
    x: sx,
    pies: sy,
    angulo,
    postura: 'montado',
    echado,
    // Cuánto tiene que abrir las piernas para pasar por fuera del animal.
    abre: montura ? montura.flanco : 0,
    estado: ropa.estado,
    destello: ropa.destello,
    arma: ropa.arma,
    armaDir: ropa.armaDir,
    agacha: apunta >= 2 ? 5 : apunta === 1 ? 2 : 0,
    panuelo: quien === 'jugador',
  });

  /**
   * EL ESTRIBO, después de la persona: la ación baja del asiento y el fierro
   * queda DEBAJO de la bota, no al lado. Es un detalle chico pero es el que
   * explica por qué el pie está donde está.
   */
  if (anchoM > 0 && Math.abs(pose) < 3) {
    const ex = sx + 1.25;
    r.rect(ex - 0.25, asiento + 1.5, 0.5, 4.5, '#2a1c12');
    r.rect(ex - 1.25, sy - 0.5, 2.5, 1, '#6a5334');
  }

  if (r.ctx && gira) r.ctx.restore();

  /**
   * LAS RIENDAS, Y SON DOS *(Santi: "debería… sujetar un par de riendas
   * básicas")*. Antes era UNA SOLA y salía de un punto inventado al lado del
   * pecho, no de la mano: una cuerda flotando, que no ataba nada.
   *
   * Ahora salen de DONDE QUEDARON LAS MANOS (`persona.mano`, que lo calcula el
   * dibujo de la persona pasando el punto por la misma deformación con que se
   * dibujó). Así, cuando el jinete se echa adelante, las riendas se aflojan
   * solas: la mano se acerca al bocado y la panza de la cuerda crece.
   *
   * Van DESPUÉS de soltar el giro, porque el jinete se vuelca pero la rienda
   * no: es una cuerda entre dos puntos y tiene que llegar a la boca del animal
   * esté el jinete como esté.
   */
  if (montura && montura.riendas && persona) {
    const riendas = montura.riendas;
    const mano = persona.mano || { x: sx + 3, y: persona.manoY ?? sy - 9 };
    const mx = mano.x;
    const my = mano.y;
    /**
     * 🐛 SE DIBUJAN EN PASITOS DE UN PUNTO, no con `r.line`. Una raya fina en
     * diagonal el canvas la SUAVIZA, y una rienda de un punto suavizada no
     * queda fina: queda un borrón claro y despintado, que al lado de la cabeza
     * del caballo parecía un palo de luz. Acá no hay nada suavizado — todo el
     * juego son rectángulos de puntos enteros — así que la cuerda también.
     */
    /**
     * LAS DOS: la de este lado del cuello y la de allá, un poco más abajo y
     * más oscura. Separadas por menos de esto se leen como una sola raya
     * gorda; por más, como dos riendas de dos caballos distintos.
     */
    cuerda(r, mx, my, riendas.x, riendas.y, '#2a1c12', 1.6);
    cuerda(r, mx - 0.5, my + 0.75, riendas.x - 0.5, riendas.y + 1, '#1d130c', 1.2);
  }

  return persona;
}

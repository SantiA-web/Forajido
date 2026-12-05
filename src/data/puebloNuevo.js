/**
 * 🏚️ EL PUEBLO NUEVO: EL PLANO.
 *
 * *(Santi: "a ambos lados de la calle hayan casas y lugares y añadir dos o tres caminos secundarios en forma vertical", "algo
 * desolado en la frontera, no que haya pasado una peste")*. Una calle principal, tres caminos que la cruzan y una calle de atrás.
 *
 * Por ahora son BLOQUES, para caminarlo y corregir las distancias antes de dibujar nada.
 *
 * LAS MEDIDAS DE CADA EDIFICIO, en esta cámara: `x` es el medio; `frente`, la línea del piso donde está la puerta. Para atrás mide
 * `fondo` y para arriba `alto`, así que el techo empieza en frente - fondo - alto. 🔁 Ese techo TAPA un pedazo de lo que tiene atrás
 * *(Santi: "el techo de algunos lugares deberían tapar un poco la calle que tiene detrás, es una cuestión de perspectiva")*.
 *
 * `puertas`: dónde están, desde el medio (por defecto una sola, en el medio). `atras`: las de la parte de atrás, que se usan desde
 * el otro lado *(Santi: "Hay lugares que deberían tener más de una puerta como la cantina y el comedor")*.
 *
 * Los espacios angostos entre edificios son a propósito: *(Santi: "generan callejones que serán importantes en la historia")*.
 *
 * `tipo`: 'tienda' (se entra), 'casa' (gente que vive ahí) o 'lugar' (cosas para la historia, más adelante).
 */

export const PLANO = {
  ancho: 1100,
  alto: 408,
  // 🔁 2026-12-02: de 63 a 41 de ancho *(Santi: "que la calle principal sea más apretada, que apenas entren dos carretas
  // pegadas")*. Entre la vereda y los techos de la fila de abajo quedan 26 del plano (42 unidades): dos carretas de
  // costado, de 20 cada una. Todo lo de abajo de la calle subió 22.
  calle: { y1: 205, y2: 246 },
  // 🔁 Angosta: es una calle secundaria *(Santi: "La calle de más abajo es demasiado ancha")*.
  calleAtras: { y1: 310, y2: 336 },
  caminos: [
    { x1: 374, x2: 410, y1: 110, y2: 336 },
    // 🔁 La de la iglesia, más ancha y con sus árboles *(Santi: "debería ser más protagonista [...] que termine en una calle secundaria
    // pero que esa calle sea un poquito más ancha")*.
    { x1: 600, x2: 656, y1: 100, y2: 205, principal: true },
    { x1: 610, x2: 646, y1: 246, y2: 336 },
    { x1: 896, x2: 932, y1: 110, y2: 336 },
  ],
  caballo: { x: 30, y: 232 },
};

const FILA_ARRIBA = 205, FONDO = 36;
const arriba = (id, x, ancho, alto, tipo, nombre, frase, extra) => ({ id, x, ancho, alto, tipo, nombre, frase, frente: FILA_ARRIBA, fondo: FONDO, ...extra });
const FILA_ABAJO = 308;
const abajo = (id, x, ancho, tipo, nombre, frase, extra) => ({ id, x, ancho, alto: 32, tipo, nombre, frase, frente: FILA_ABAJO, fondo: 40, ...extra });
const suelta = (id, x, frente, ancho, alto, tipo, nombre, frase, extra) => ({ id, x, ancho, alto, tipo, nombre, frase, frente, fondo: 30, ...extra });

export const EDIFICIOS = [
  // ── La calle principal, del lado de arriba: lo que más se usa.
  // 🐴 (*(Santi, 2026-12-05: "seguí con el establo")*: se entra caminando, como la armería —data/adentro.js—. De 36 a 44 de fondo (unos 9 m) para
  // los dos boxes del fondo y el pasillo de adelante; una ventana a cada lado del portón.)
  arriba('establo', 153, 86, 34, 'tienda', 'ESTABLO', undefined, { fondo: 44, adentro: true, ventanas: [-30, 30] }),
  // 🔫 (*(Santi, 2026-12-04: "Ahora hacé la armería y el perista de una, los reviso, si está todo bien pasamos al establo")*: se entra caminando, como la cantina y el sheriff —data/adentro.js—. Más honda (de
  // 36 a 44, unos 9 m) para la vitrina, el armero detrás y los rifles en la pared; una ventana a cada lado de la puerta.)
  arriba('armeria', 249, 78, 40, 'tienda', 'ARMERÍA', undefined, { fondo: 44, adentro: true, ventanas: [-26, 26] }),
  // 🔁 2026-12-01 *(Santi: "al almacén convertilo en un puestito, no una casa")*: un mostrador con toldo en la calle
  // (world/pueblo.js, `puesto`). `alto`: el del toldo; `fondo`: del estante de atrás al mostrador.
  arriba('almacen', 331, 42, 27, 'puesto', 'ALMACÉN', undefined, { fondo: 14 }),
  // 🍺 (🔁 2026-12-03, etapa 5: se entra caminando —`adentro`, data/adentro.js— y es más honda: de 36 a 60 de fondo,
  // unos 13,5 m *(Santi: "primero hagamos la cantina con tus recomendaciones")*: los negocios de la época eran angostos
  // y hondos. La puerta de atrás, corrida al lado de la barra. 🔁 Una puerta en el medio y una ventana a cada lado
  // *(Santi: "las ventanas así se ven espantosas, haría una puerta en el medio y dos ventanas a los costados")*.)
  arriba('cantina', 468, 96, 44, 'tienda', 'CANTINA', undefined, { puertas: [0], atras: [12], fondo: 60, adentro: true, ventanas: [-26, 26] }),
  arriba('casa1', 560, 60, 30, 'casa', 'CASA', 'Una cortina se mueve y vuelve a su lugar.'),
  // (🔁 2026-12-01: sin carpintería *(Santi: "quiero que elimines la carpintería")*.)
  // ⚖️ (2026-12-04, Santi: "dale, arrancá con el sheriff"): se entra caminando, como la cantina —data/adentro.js—. Más
  // hondo (de 36 a 46, unos 10 m) para que entren el escritorio y la celda; una ventana a la izquierda (a la derecha
  // está la celda: las celdas no dan a la calle).
  arriba('sheriff', 777, 74, 36, 'tienda', 'SHERIFF', undefined, { fondo: 46, adentro: true, ventanas: [-22] }),
  // 💰 (*(Santi, 2026-12-04: "Ahora hacé la armería y el perista de una, los reviso, si está todo bien pasamos al establo")*: se entra caminando. De 36 a 40 de fondo; una sola ventana chica, a la izquierda:
  // un local que no quiere que lo miren de afuera.)
  arriba('perista', 857, 58, 28, 'tienda', 'EMPEÑOS', undefined, { fondo: 40, adentro: true, ventanas: [-17] }),
  arriba('casaVacia', 974, 64, 30, 'lugar', 'CASA ABANDONADA', 'La puerta está clavada con dos tablas.'),

  // ── Del lado de abajo: se ve el techo, y la puerta da a la calle de atrás.
  abajo('comedor', 170, 80, 'lugar', 'COMEDOR', 'Huele a guiso aguado.', { puertas: [-20, 20], atras: [0] }),
  abajo('casa2', 270, 70, 'casa', 'CASA', 'Alguien tose adentro.'),
  abajo('telegrafo', 455, 70, 'lugar', 'TELÉGRAFO', 'La línea anda cuando quiere.'),
  // 🔁 *(Santi: "el banco lo eliminaría o pondría el banco pero clausurado")*.
  abajo('banco', 704, 78, 'lugar', 'BANCO CLAUSURADO', 'Tablas clavadas en la puerta. Hace años que no hay nada que guardar.'),
  abajo('casa7', 973, 74, 'casa', 'CASA', 'Un perro te ladra desde adentro.'),

  // ── 🪢 La horca, a la vista de todos y enfrente del sheriff *(Santi: "un lugar público dónde cuelgan a los criminales")*.
  { id: 'horca', x: 820, ancho: 40, alto: 38, tipo: 'lugar', nombre: 'HORCA', frente: 290, fondo: 10, sinPuerta: true },

  // ── La iglesia, al final de su calle.
  suelta('iglesia', 628, 100, 96, 56, 'lugar', 'IGLESIA', 'El campanario está, la campana no.'),

  // ── Las pocas casas pobres que quedan lejos de la calle.
  suelta('pobre1', 500, 100, 64, 26, 'casa', 'CASA POBRE', 'Hay un banquito afuera, gastado de tanto usarlo.'),
  suelta('pobre2', 790, 100, 50, 26, 'casa', 'CASA POBRE', 'Abandonada hace rato.'),
  suelta('pobre3', 300, 382, 60, 24, 'casa', 'CASA POBRE', 'Una mujer te mira y entra.'),
  suelta('pobre4', 820, 382, 60, 24, 'casa', 'CASA POBRE', 'El viento hace sonar una chapa suelta.'),
];

/** Los cercos (x1, y1, x2, y2), con sus tranqueras abiertas. */
export const CERCOS = [
  // El cementerio, al final del primer camino.
  [318, 30, 418, 34], [318, 30, 322, 100], [414, 30, 418, 100], [318, 96, 382, 100], [402, 96, 418, 100],
  // El corral, al final del tercero.
  [866, 40, 962, 44], [866, 40, 870, 100], [958, 40, 962, 100], [866, 96, 904, 100], [924, 96, 962, 100],
  // 🎯 El patio de atrás de la armería: se entra por el callejón de la izquierda.
  [204, 62, 294, 66], [204, 62, 208, 104], [290, 62, 294, 134],
];

/** Los lugares al aire libre. */
export const SITIOS = [
  { id: 'cementerio', x: 392, y: 112, frase: 'Cruces de madera, algunas ya caídas. Nadie viene a arreglarlas.', nombre: 'CEMENTERIO', zona: [322, 34, 414, 96] },
  { id: 'corral', x: 914, y: 112, frase: 'Un corral grande para tan pocos animales.', nombre: 'CORRAL', zona: [870, 44, 958, 96] },
  // *(Santi: "detrás de la armería pondría un pequeño espacio al aire libre dónde el vendedor dejará al jugador que pruebe las armas")*.
  { id: 'tiro', x: 249, y: 104, frase: 'Unas botellas sobre un tablón. Aquí el armero te deja probar lo que vende.', nombre: 'PATIO DE TIRO', zona: [208, 66, 290, 130] },
  { id: 'horca', x: 820, y: 240, frase: 'Madera vieja y una soga nueva.', nombre: 'HORCA', zona: [760, 250, 880, 306], sinRotulo: true },
];
export const POZO = { id: 'pozo', x: 690, y: 118, ancho: 26, fondo: 14, frase: 'El balde sale con barro y un poco de agua.', nombre: 'POZO' };

/**
 * 🛢️ LAS COSAS DE LA CALLE (2026-12-02, etapa 1 de pulir el pueblo) *(Santi: "Poner más barriles, cajas, carretas
 * estacionadas")*: [cosa, x, y, contenido] en el plano (y: la línea del piso). Chocan, tapan y paran balas como las de
 * los campamentos (world/pueblo.js). `cosa`: 'barril', 'caja', 'pila' (dos cajas una arriba de la otra), 'bebedero' o
 * 'carreta' (estacionada, de costado). `contenido` del barril: 'agua' (se agujerea y pierde), 'harina' o 'polvora' (el
 * de la armería: explota de un tiro).
 * Fuera de las puertas, de los caminos que cruzan y de los tramos de la gente.
 */
export const COSAS = [
  // ── La vereda de arriba, contra los frentes.
  ['barril', 120, 209.5, 'agua'], ['bebedero', 185, 210], ['barril', 225, 209.5, 'polvora'], ['caja', 272, 210],
  ['pila', 302, 210], ['barril', 356, 209.5, 'harina'], ['barril', 425, 209.5, 'agua'], ['barril', 512, 209.5, 'harina'],
  ['barril', 808, 209.5, 'agua'], ['caja', 880, 210],
  // ── Al lado del palenque de la cantina, el bebedero de los caballos.
  ['bebedero', 520, 222],
  // ── En los huecos entre las casas de abajo (🔁 contra sus fondos no se veían: los tapa el techo, que está más cerca).
  ['barril', 222, 241, 'agua'], ['caja', 500, 240], ['barril', 752, 241, 'agua'], ['barril', 764, 243, 'harina'],
  // ── Carretas estacionadas, a un costado de la calle.
  ['carreta', 330, 240], ['carreta', 115, 240],
];

/**
 * 📟 EL POSTE DEL TELÉGRAFO, al lado del sheriff, con el cable a la oficina y otro que sale del pueblo (2026-12-04, Santi
 * eligió el telégrafo para que lleguen jinetes de otros lugares; ver `CAMPO.ley.pueblo.telegrafo`). Con [E] se corta:
 * ese día no llega ningún telegrama.
 */
// (🔁 Juez de dibujo: en 814, pegado a la esquina del sheriff, con la oficina abierta el poste y su travesaño se pintaban
// encima de la celda. En 821 queda en el pasillo entre el sheriff y la casa de empeños.)
export const TELEGRAFO = { x: 821, y: 207 };

/** Los árboles flacos que acompañan la calle de la iglesia. */
export const ARBOLES = [[606, 130], [650, 130], [606, 165], [650, 165]];

/** Lo que no se puede atravesar. Con el pie un poco adentro del techo: desde atrás, la casa te tapa las piernas. */
export function solidos() {
  const lista = EDIFICIOS.map((e) => [e.x - e.ancho / 2, e.frente - e.fondo - e.alto + 12, e.x + e.ancho / 2, e.frente]);
  lista.push(...CERCOS);
  lista.push([POZO.x - POZO.ancho / 2, POZO.y - POZO.fondo, POZO.x + POZO.ancho / 2, POZO.y]);
  for (const [x, y] of ARBOLES) lista.push([x - 3, y - 2, x + 3, y]);
  return lista;
}

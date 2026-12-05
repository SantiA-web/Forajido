/**
 * 🏘️ EL PUEBLO DENTRO DEL CAMPO (2026-12-01, etapa 2 del plan) *(Santi: "arrancá con el pueblo. Es importante que tenga
 * buenas colisiones")*.
 *
 * Ya no es una pantalla aparte: el plano de noviembre (data/puebloNuevo.js) está puesto en el campo, en `CAMPO.pueblo`
 * (`origen`: la esquina de arriba a la izquierda; `escala`: cuántas unidades del campo es una del plano). Se entra
 * cabalgando por la calle; las puertas llevan a los mismos interiores de antes (scenes/interiorScene.js), que siguen
 * siendo pantallas aparte; el almacén es un puestito en la calle con el mostrador de siempre (systems/tiendaPueblo.js).
 * Dibujado con figuras básicas, como el resto del campo: frentes grandes, techos y puertas que se lean.
 *
 * 📏 LA MEDIDA (🔁 2026-12-01, Santi: "las estructuras tienen que ser más grandes, tené en cuenta que el personaje mide
 * 1,80"). James mide unas 21 unidades (1,80 m: unas 11,7 por metro). El plano entero se agranda `escala` veces (las
 * casas, las calles y los lugares, para que todo siga en su lugar), y lo que se mide con la gente va en metros de
 * verdad, sin agrandar: las puertas de 2,3 m, las ventanas, las veredas, los cercos y los palenques a la cintura.
 * Así, una casa tiene paredes de unos 4 m y la cantina, con su frente falso, más de 6.
 *
 * 🧱 LOS CHOQUES. Cada edificio es un rectángulo de la pantalla: de la línea de la puerta (`frente`) hasta un poco
 * adentro del techo (12 unidades debajo de su borde de arriba). Así, desde atrás te acercas hasta que el techo te tapa
 * las piernas, pero la cabeza se te ve (como en el plano de bloques). Lo que choca de ti es una caja alrededor de los
 * pies (`CAMPO.pueblo.caja`): angosta a pie —entras en los callejones—, ancha a caballo —por los caminos sí, por los
 * callejones no—. La caja no gira con el caballo: así, dando vueltas pegado a una pared, nunca quedas metido adentro.
 * Contra las paredes te deslizas (scenes/campoScene.js, `pisar`), nunca te quedas pegado.
 *
 * 🔫 LAS BALAS. Se paran donde el suelo debajo de la bala (la bala va a la altura del pecho) entra en un edificio, el
 * puesto, el pozo o la horca. Los cercos, los árboles flacos y los palenques las dejan pasar (son palos con aire en el
 * medio).
 */
import { PLANO, EDIFICIOS, CERCOS, SITIOS, POZO, ARBOLES, COSAS, TELEGRAFO } from '../data/puebloNuevo.js';
import { BAJAS, CARRETA } from './acampados.js';
import { CONFIG } from '../data/config.js';
import { estiloNuevo } from '../engine/estiloNuevo.js';
import { ADENTRO } from '../data/adentro.js';
// 🐴 (Los caballos de los boxes del establo: el mismo dibujo que los del campo.)
import { dibujarAnimal } from '../entities/caballo.js';

/**
 * Los colores de cada cosa, todos de la paleta de 48 (engine/paleta.js). De noche no se tocan: el juego ya pasa todo a
 * la luz de la noche (🔁 en la primera prueba los oscurecí yo además, y quedaba todo violeta; y los que no eran de la
 * paleta salían grises). Sólo las ventanas: de noche, con luz.
 */
const COLOR = {
  calle: '#a67e58', atras: '#b27a52', iglesia: '#b27a52', vereda: '#7e5230', veredaLinea: '#5a3820', zona: '#9a8a6a',
  tienda: { techo: '#7e5230', linea: '#5a3820', pared: '#a8743e', tabla: '#7e5230', frente: '#a8743e' },
  casa: { techo: '#6a4a32', linea: '#4e3424', pared: '#886244', tabla: '#6a4a32', frente: '#886244' },
  lugar: { techo: '#4a4a52', linea: '#323038', pared: '#6e6250', tabla: '#4a4a52', frente: '#6e6250' },
  blanca: { techo: '#4a4a52', linea: '#323038', pared: '#c8b890', tabla: '#9a8a6a', frente: '#c8b890' },
  alero: '#34221a', puerta: '#3a2418', marco: '#5a3820', ventana: '#323038', luz: '#e8b84a', tabla: '#7e5230',
  madera: '#5a3820', maderaClara: '#7e5230', soga: '#c8a878', piedra: '#7a7a80', piedraOscura: '#4a4a52', hueco: '#323038',
  tronco: '#5a3820', copa: '#4a7a3a', copaOscura: '#2a4a2a', cruz: '#9a8a6a', botella: '#6a9a4a', puertaLuz: '#7e5230',
  toldo: ['#c04a34', '#e6caa0'], bolsa: '#c8b890', barril: '#7a4630', aro: '#4a4a52', frasco: '#b8d8e8',
  // (💧 El charco de un barril agujereado.)
  charco: '#4a6a90', charcoBorde: '#2e4466',
  // 🍺 (Adentro: el piso de tablas, las paredes por dentro, el paño de la mesa de póker, las botellas, el piano.)
  // (🔁 La tabla de las mesas era del mismo color que el piso y no se veía: el piso, más oscuro; las tablas, más claras.)
  adentro: { piso: '#6a4a32', pisoLinea: '#4e3424', pared: '#886244', tabla: '#6a4a32', canto: '#4e3424', mesa: '#a8743e',
    // (🪟 El vidrio visto desde adentro: de día se ve el cielo; de noche, oscuro.)
    vidrio: '#7aa0c0', vidrioNoche: '#1c2a44' },
  // (🗑️ El paño, el bronce y los del piano pasaron a `MUEBLE`, abajo.)
  vidrio: ['#6a9a4a', '#7a4630', '#c8b890', '#4a6a90'], tecla: '#f0e6c0', vaso: '#b8d8e8', ficha: '#c04a34',
  velo: '#140c1c',
};
/**
 * 🪑 Los muebles de adentro, como los del tren *(Santi: "me da dolor en los ojos verlos tan feos")*: el contorno, la
 * madera de oscura (`mad3`) a clara (`mad7`, la orilla a la luz), la caoba de la barra y el piano, el bronce, el paño.
 * Todos de la paleta.
 */
const MUEBLE = {
  contorno: '#140c1c', mad3: '#3a2418', mad4: '#5a3820', mad5: '#7e5230', mad6: '#a8743e', mad7: '#d4a060',
  // (`oscura`: el mismo que `mad3`, con el nombre de la caoba en sombra. 🔁 El bronce era '#e8b84a' —el del fuego— y
  // salía amarillo chillón: el del tren.)
  oscura: '#3a2418', caoba: '#4e2c20', caobaClara: '#7a4630', caobaLuz: '#b27a52', bronce: '#d4a060', oro: '#fff0a0',
  pano: '#2a4a2a', panoLuz: '#4a7a3a', botellaLuz: '#b8d8e8', whisky: '#c86a28',
  // (La sombra debajo de un mueble: más oscura que las juntas del piso, para que no se lea como otra junta.)
  sombra: '#34221a',
};

/**
 * 📏 Lo que se mide con la gente, en unidades del campo (James: 21). No se agranda con el plano.
 * `puerta`: ancho y alto (2,3 m). `ventana`: ancho y alto. `vereda`: hondo de las tablas. `frenteFalso`: lo que sube el
 * frente de los negocios por encima del techo. `cerco` y `palenque`: el alto (a la cintura). `mostrador`: el del puesto.
 */
const MIDE = { puerta: [15, 27], ventana: [14, 12], vereda: 8, frenteFalso: 22, cerco: 13, palenque: 13, mostrador: 15, estante: 12 };

/**
 * 🧍 Lo que tapa a la gente le tiene que tapar también el borde fino (se pinta aparte, al final: engine/estiloNuevo.js,
 * `taparGente`). 🔁 En la primera prueba, James detrás de la cantina tenía las piernas tapadas por el techo pero el
 * contorno encima. Un punto blanco estirado al rectángulo.
 */
let punto = null;
function taparRect(ctx, x, y, w, h) {
  if (!punto) { punto = document.createElement('canvas'); punto.width = punto.height = 1; const c = punto.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 1, 1); }
  estiloNuevo.taparGente(ctx, punto, x, y, w, h);
}

/** Un número entre 0 y 1, siempre el mismo para los mismos datos (las cruces del cementerio, las caras). */
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };


/**
 * `C`: CAMPO.pueblo. `PROF`: lo que se achata lo hondo. Devuelve los choques, las balas, las puertas, la gente y el
 * dibujo, todo en unidades del campo.
 */
export function crearPueblo({ C, PROF }) {
  const [X0, Y0] = C.origen, K = C.escala;
  /** Del plano al campo: un punto (wx, wy) y una medida (s). */
  const wx = (px) => X0 + px * K, wy = (py) => Y0 + py * K, s = (n) => n * K;
  const caja = { x0: X0, y0: Y0, x1: wx(PLANO.ancho), y1: wy(PLANO.alto) };

  // ── Los edificios, en el mundo ──
  const casas = EDIFICIOS.map((e) => ({
    ...e, x: wx(e.x), frente: wy(e.frente), ancho: s(e.ancho), alto: s(e.alto), fondo: s(e.fondo), altoPlano: e.alto,
    puertas: e.puertas && e.puertas.map(s), atras: e.atras && e.atras.map(s),
  }));
  /**
   * 🍺 LOS QUE SE ENTRAN CAMINANDO (2026-12-03, etapa 5) *(Santi: "primero hagamos la cantina con tus
   * recomendaciones")*: lo de adentro está en data/adentro.js. `sala`: el piso que se camina (de pared a pared);
   * `huecos`: dónde están las puertas de adelante; `huecosAtras`, las de atrás; `vidrios`, las ventanas del frente.
   */
  for (const e of casas) {
    const A = e.adentro && ADENTRO[e.id];
    if (!A) continue;
    const P = A.pared;
    e.A = A;
    // 🔁 LOS QUE SE ENTRAN, CON MENOS TECHO *(Santi: "y si quitas el pasillo y desde afuera que tenga menos techo?")*: un edificio común choca hasta donde termina
    // su techo visto desde la cámara (su alto tapa lo de atrás). Con eso la puerta de atrás quedaba 5 m detrás de la
    // pared de adentro (🗑️ ni la sala de 22 m ni el pasillo gustaron). Ahora éstos dibujan el techo más corto
    // (`techo` = fondo − alto + 12): el borde de atrás, visto desde afuera, cae justo en la pared del fondo, y
    // `hondo` (hasta dónde choca, para la ley y la gente) es el fondo.
    // 🔁 EL TECHO ENTERO OTRA VEZ *(Santi, 2026-12-04: "Otra cosa es el techo, es un tema grave, no me gusta que se vea así. Deberíamos alargarlo para darle más profundidad al juego"; eligió la opción A)*: con el techo corto, desde la calle el sheriff y la
    // cantina parecían un frente sin casa detrás. Ahora el techo es tan hondo como la sala de adentro, igual que en las
    // demás casas. Sigue sin haber pasillo: atrás choca sólo la pared del fondo, y lo que queda debajo del techo, visto
    // desde la cámara, se camina —si estás ahí, el techo se ve transparente: ver `detras` en `edificio`—.
    e.hondo = e.fondo;
    e.techo = e.fondo;
    e.sala = { x0: e.x - e.ancho / 2 + P, x1: e.x + e.ancho / 2 - P, y0: e.frente - e.fondo + P, y1: e.frente - P };
    e.huecos = (e.puertas || [0]).map((dx) => e.x + dx);
    e.huecosAtras = (e.atras || []).map((dx) => e.x + dx);
    e.vidrios = (e.ventanas || []).map((dx) => e.x + s(dx));
  }
  const conSala = casas.filter((e) => e.sala);
  /**
   * 🔒 LOS QUE CIERRAN DE NOCHE (`soloDeDia` en data/adentro.js: la armería): de noche la puerta está cerrada para ti
   * —la escena la pregunta en `cerradaEn` antes de dejarte pisar—. Los de adentro sí salen (el armero se va a su casa).
   * Si la noche te agarra adentro, sales igual.
   */
  let deNoche = false;
  const puertasCerradas = conSala.filter((e) => e.A.soloDeDia).flatMap((e) => e.huecos.map((hx) => ({
    e, a: hx - MIDE.puerta[0] / 2 - 3, c: hx + MIDE.puerta[0] / 2 + 3, b: e.frente - e.A.pared - 2, d: e.frente + 2, tipo: 'pared', cerrada: true })));
  /** La puerta cerrada que pisarías con los pies en (x, pies), o null. */
  const cerradaEn = (x, pies) => (deNoche ? puertasCerradas.find((o) => abierto !== o.e && x > o.a && x < o.c && pies > o.b && pies < o.d) || null : null);
  /** El edificio cerrado que tienes delante de la puerta (para el cartel de [E]), o null. */
  const cerradaCerca = (x, pies) => { const o = deNoche && puertasCerradas.find((q) => abierto !== q.e && x > q.a && x < q.c && pies >= q.d - 2 && pies < q.d + 12); return o ? o.e : null; };
  /** 🍺 La sala donde están los pies (x, pies) —contando el umbral de las puertas de adelante—, o null. */
  const salaDe = (x, pies) => conSala.find((e) => x > e.sala.x0 - 1 && x < e.sala.x1 + 1 && pies > e.sala.y0 - 1 && pies < e.frente + 1) || null;
  /** La sala donde estás tú: ésa se ve con el techo levantado. */
  let abierto = null;
  const deLaCalle = (e) => e.frente === wy(PLANO.calle.y1);
  const fachadaFalsa = (e) => deLaCalle(e) && (e.tipo === 'tienda' || (e.tipo === 'lugar' && e.altoPlano >= 34));

  // ── Lo que no se atraviesa: { a, b, c, d } (de x a x, de y a y, en la pantalla), y si para las balas ──
  const solidos = [];
  for (const e of casas) {
    // (🍺 Los que se entran: cuatro paredes con los huecos de las puertas, no un bloque.)
    if (e.sala) { solidos.push(...paredesDe(e)); continue; }
    // (🛒 El puesto no tiene techo que tape: choca sólo lo que ocupa en el piso, del estante de atrás al mostrador.)
    const arriba = e.tipo === 'puesto' ? e.frente - e.fondo - 2 : e.frente - e.fondo - e.alto + 12;
    solidos.push({ a: e.x - e.ancho / 2, b: arriba, c: e.x + e.ancho / 2, d: e.frente, bala: true, tipo: 'pared' });
  }
  for (const [a, b, c, d] of CERCOS) solidos.push({ a: wx(a), b: wy(b), c: wx(c), d: wy(d), bala: false, tipo: 'cerco' });
  const pozo = { ...POZO, x: wx(POZO.x), y: wy(POZO.y), ancho: s(POZO.ancho), fondo: s(POZO.fondo) };
  // 📟 (El poste del telégrafo: dónde está y si hoy le cortaron el cable —lo dice la ley, `cortado()`—.)
  const poste = { x: wx(TELEGRAFO.x), y: wy(TELEGRAFO.y) };
  let cortado = () => false;
  // ⚖️ (Tu recompensa, para tu cartel en la oficina del sheriff: la dice la escena, `recompensa()`.)
  let recompensa = () => 0;
  solidos.push({ a: pozo.x - pozo.ancho / 2, b: pozo.y - pozo.fondo, c: pozo.x + pozo.ancho / 2, d: pozo.y, bala: true, tipo: 'pared' });
  const arboles = ARBOLES.map(([x, y]) => [wx(x), wy(y)]);
  for (const [x, y] of arboles) solidos.push({ a: x - 4, b: y - 3, c: x + 4, d: y, bala: false, tipo: 'arbol' });
  // 🐴 Los palenques: un palo largo entre dos postes, donde se atan los caballos.
  const palenques = C.palenques.map(([x, y, ancho]) => ({ x: wx(x), y: wy(y), ancho: s(ancho) }));
  for (const p of palenques) solidos.push({ a: p.x - p.ancho / 2, b: p.y - 2, c: p.x + p.ancho / 2, d: p.y, bala: false, tipo: 'palenque' });

  /**
   * 🛢️ LAS COSAS DE LA CALLE (2026-12-02, etapa 1) *(Santi: "Poner más barriles, cajas, carretas estacionadas")*: con
   * la forma de las de los campamentos (world/acampados.js) para que la escena las trate igual —tapan, paran balas,
   * cubren—: 'baja' (barril, caja, pila, bebedero: `r` medio ancho, `alto` del frente) o 'carreta'. Las de agua llevan
   * cuánta les queda (`agua`, de 1 a 0), sus `agujeros` y el `charco`. `rota`: la voló una explosión (vuelve al otro día).
   */
  const MEDIDA = { ...BAJAS, ...C.cosas.medidas };
  const tapas = COSAS.map(([cosa, px, py, contenido], i) => {
    const t = { i, cosa, x: wx(px), y: wy(py), contenido: contenido || null, pueblo: true, rota: false };
    if (cosa === 'carreta') return { ...t, forma: 'carreta', modelo: 'colono' };
    const lleva = contenido === 'agua' || cosa === 'bebedero';
    return { ...t, forma: 'baja', r: MEDIDA[cosa].r, alto: MEDIDA[cosa].alto, agua: lleva ? 1 : 0, agujeros: [], charco: 0 };
  });
  /**
   * 🍺 Los muebles de adentro (data/adentro.js) son cosas como las de la calle: chocan, cubren y frenan la bala que va
   * baja. `mueble`: de qué edificio son (se dibujan con la sala, no con las de la calle). `hh`: medio hondo (la barra es
   * larga y angosta). Una explosión no los rompe.
   */
  for (const e of conSala) for (const m of e.A.muebles) {
    tapas.push({ i: tapas.length, cosa: m.tipo, mueble: e.id, x: e.x + m.x, y: e.frente + m.y, r: m.r, hh: m.hh, alto: m.alto, aguanta: !!m.aguanta,
      animal: m.animal || null, mira: m.mira || 1,
      forma: 'baja', contenido: null, pueblo: true, rota: false, agua: 0, agujeros: [], charco: 0 });
  }
  // (La escalera choca —desde la pared del fondo hasta su primer escalón— pero no frena balas: es de palos y aire.)
  for (const e of conSala) if (e.A.escalera) {
    const es = e.A.escalera;
    solidos.push({ a: e.x + es.x0, b: e.sala.y0, c: e.x + es.x1, d: e.frente + es.y1, bala: false, tipo: 'mueble' });
  }
  // 🔒 (Las rejas de la celda chocan con la gente; las balas pasan —`bala: false`—: entre barrote y barrote hay aire.)
  for (const e of conSala) if (e.A.celda) {
    const Ce = e.A.celda, X0 = e.x + Ce.x0, yF = e.frente + Ce.y, [p0, p1] = Ce.puerta.map((d) => e.x + d);
    solidos.push({ a: X0 - 1, b: e.sala.y0, c: X0 + 1, d: yF + 1, bala: false, tipo: 'reja' });
    solidos.push({ a: X0 - 1, b: yF - 1, c: p0, d: yF + 1, bala: false, tipo: 'reja' });
    solidos.push({ a: p1, b: yF - 1, c: e.sala.x1, d: yF + 1, bala: false, tipo: 'reja' });
    // (La puerta, abierta hacia adentro.)
    solidos.push({ a: p0 - 0.5, b: yF - 6, c: p0 + 0.5, d: yF, bala: false, tipo: 'reja' });
  }
  /** Lo que choca de una: medio ancho, medio hondo y corrido (la carreta, como en los campamentos). */
  const chocaDe = (t) => (t.forma === 'carreta' ? CARRETA.choca : [t.r, t.hh ?? t.r * 0.5 + 1, 0]);
  for (const t of tapas) {
    const [w, h, corre] = chocaDe(t);
    solidos.push({ a: t.x + corre - w, b: t.y - h, c: t.x + corre + w, d: t.y + h, bala: false, tipo: 'tapa', tapa: t });
  }

  // (Todos marcados: contra lo del pueblo uno se desliza, no se golpea —scenes/campoScene.js, `golpea`—.)
  for (const o of solidos) o.pueblo = true;

  const dentroDe = (x, y, m = 0) => x > caja.x0 - m && x < caja.x1 + m && y > caja.y0 - m && y < caja.y1 + m;

  /**
   * 🧱 Con qué choca alguien parado con los pies en (x, pies): el sólido, o null. `aPie`: con la caja angosta; si no, la
   * del caballo.
   */
  function choca(x, pies, aPie) {
    if (!dentroDe(x, pies, 30)) return null;
    const [hx, hy] = aPie ? C.caja.pie : C.caja.montado;
    // (🍺 El mueble roto por la dinamita sigue chocando: quedan los pedazos en el piso —"lo que cae tiene colisión"—.)
    for (const o of solidos) if (!(o.tapa && o.tapa.rota && !o.tapa.mueble) && x + hx > o.a && x - hx < o.c && pies + hy > o.b && pies - hy < o.d) return o;
    return null;
  }

  /** 🔫 Si una bala con el suelo debajo en (x, suelo) pega en algo que la para. */
  function bala(x, suelo) {
    if (!dentroDe(x, suelo)) return false;
    // (🔁 Por el frente, `balaFrente` unidades adentro: la bala va a la altura del pecho del que tira, y a un jinete
    // parado pegado a la pared, el de a pie no le podía pegar —el suelo debajo de la bala ya caía adentro—.)
    // (🍺 Las paredes de los que se entran son finas: las para entera, sin `balaFrente`.)
    for (const o of solidos) if (o.bala && x > o.a && x < o.c && suelo > o.b && suelo < o.d - (o.balaFrente ?? C.balaFrente)) return true;
    return false;
  }

  /**
   * 🧱 🧨 En qué parte (0 a 1) del camino por el suelo de (x0, y0) a (x1, y1) hay una pared que para las balas, o null
   * *(Santi: "dejaste de lado la dinamita. Haz todo su sistema también")*: el cartucho rebota, la explosión no la atraviesa. Por la puerta abierta y por la
   * ventana pasa (como la bala).
   */
  function paredEntre(x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
    for (let i = 1; i < n; i++) { const u = i / n; if (bala(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u)) return u; }
    return null;
  }

  // ── Las puertas: dónde pararse para usarlas (los pies) ──
  const puertas = [];
  for (const e of casas) {
    if (e.sinPuerta) continue;
    for (const dx of e.puertas || [0]) puertas.push({ e, x: e.x + dx, pies: e.frente + 5 });
    // (Las de atrás, desde la calle de arriba: justo afuera del borde de lo que choca.)
    // (🍺 Las de los que se entran, en la pared del fondo misma: ver `techo`.)
    for (const dx of e.atras || []) puertas.push({ e, x: e.x + dx, pies: (e.sala ? e.frente - e.fondo : e.frente - e.fondo - e.alto + 12) - 5, atras: true });
  }
  // (Y los lugares al aire libre que se miran —el cementerio, el corral, el patio de tiro, la horca— y el pozo, como en
  // el plano de bloques: desde un poco más lejos.)
  for (const o of [...SITIOS, { ...POZO, y: POZO.y + 6 }]) puertas.push({ e: o, x: wx(o.x), pies: wy(o.y), alcance: C.puerta * 1.6 });
  /** La puerta más cerca de los pies (x, pies), a menos de `C.puerta`: { e, x, pies }, o null. */
  function puertaCerca(x, pies) {
    let mejor = null, dm = Infinity;
    // (🍺 A los que se entran caminando no se "entra" con [E]: se cruza la puerta.)
    for (const p of puertas) { if (p.e.sala) continue; const d = Math.hypot(p.x - x, p.pies - pies); if (d < (p.alcance || C.puerta) && d < dm) { dm = d; mejor = p; } }
    return mejor;
  }

  // (🚶 2026-12-02: la gente —los vecinos y el del puesto— pasó a world/vecinos.js, con sus horas y lo que hacen.)

  /** Cada cuadro: las cosas de la calle (el agua que pierden, lo roto que vuelve). `J.dia`: el día de hoy. */
  function actualizar(dt, J) {
    actualizarCosas(dt, J.dia);
    abierto = salaDe(J.x, J.pies);
    deNoche = !!J.deNoche;
    // (🏠 *(Santi, 2026-12-04: "al disparar estando fuera del techo las balas deberían pasar por debajo, o sea, no verse. Y si hay un guardia en el techo también debería verse transparente como cuando está el jugador")*: el techo se ve transparente si debajo, detrás de la pared del fondo, estás tú o
    // alguno de la ley —`J.otros`, sus pies—.)
    transparentes = new Set();
    for (const p of [J, ...(J.otros || [])]) { const e = conSala.find((q) => debajoDelTecho(q, p.x, p.pies)); if (e) transparentes.add(e); }
  }
  /** Las casas de las que se entran con alguien debajo del techo, detrás de la pared del fondo: ésas, transparentes. */
  let transparentes = new Set();
  /** Si los pies (x, pies) están detrás de la pared del fondo de `e`, debajo de su techo visto desde la cámara. */
  const debajoDelTecho = (e, x, pies) => x > e.x - e.ancho / 2 - 4 && x < e.x + e.ancho / 2 + 4 && pies < e.frente - e.fondo + 2 && pies > e.frente - e.alto - e.techo - 2;
  /**
   * 🔫 Si una bala con el suelo debajo en (x, pies) no se ve: adentro de una casa de las que se entran con el techo
   * puesto (no estás tú adentro), o detrás de su pared del fondo con el techo sin transparentar. Las de las demás casas
   * no llegan ahí: las para la pared.
   */
  function tapadaPorTecho(x, pies) {
    for (const e of conSala) {
      if (e === abierto || x < e.x - e.ancho / 2 || x > e.x + e.ancho / 2) continue;
      if (pies <= e.frente && pies >= e.frente - e.fondo) return true;
      if (!transparentes.has(e) && pies < e.frente - e.fondo && pies > e.frente - e.alto - e.techo) return true;
    }
    return false;
  }

  // ── 🎨 El dibujo ──

  /** El piso: la calle, la de atrás, los caminos, los patios y las veredas de tablas. Va debajo de todo. */
  function piso(r, noche) {
    const { calle, calleAtras } = PLANO;
    for (const k of PLANO.caminos) r.rect(wx(k.x1), wy(k.y1), s(k.x2 - k.x1), s(k.y2 - k.y1), k.principal ? COLOR.iglesia : COLOR.atras);
    r.rect(wx(100), wy(calleAtras.y1), s(900), s(calleAtras.y2 - calleAtras.y1), COLOR.atras);
    r.rect(X0, wy(calle.y1), s(PLANO.ancho), s(calle.y2 - calle.y1), COLOR.calle);
    // (Las huellas de ruedas por el medio de la calle principal.)
    // (🔁 Con la calle angosta, por cuartos de su ancho.)
    const ancho = calle.y2 - calle.y1;
    r.rect(X0, wy(calle.y1 + ancho * 0.45), s(PLANO.ancho), 1, COLOR.atras); r.rect(X0, wy(calle.y1 + ancho * 0.75), s(PLANO.ancho), 1, COLOR.atras);
    for (const o of SITIOS) { const [a, b, cc, d] = o.zona; r.rect(wx(a), wy(b), s(cc - a), s(d - b), COLOR.zona); }
    // 🪵 Las veredas de tablas delante de los de la calle principal (no del puesto: está en la calle).
    for (const e of casas) {
      if (!deLaCalle(e) || e.tipo === 'puesto') continue;
      r.rect(e.x - e.ancho / 2, e.frente, e.ancho, MIDE.vereda, COLOR.vereda);
      for (let xx = e.x - e.ancho / 2 + 6; xx < e.x + e.ancho / 2; xx += 6) r.rect(xx, e.frente, 1, MIDE.vereda, COLOR.veredaLinea);
    }
    // 🍺 El piso de tablas de la sala donde estás (las de las otras, debajo del techo, no se ven).
    if (abierto) {
      const e = abierto, izq = e.x - e.ancho / 2, fondoY = e.frente - e.fondo;
      // 🔁 Más simple *(Santi: "el piso tiene mucho ruido, hacelo más simple por ahora")*: el color parejo y una raya
      // cada tanto, sin las juntas de las tablas. (🗑️ Sin la luz de las ventanas en el piso: era el cuadrado marrón
      // claro encima de cada ventana *(Santi: "hay un cuadrado justo encima que no encaja… sacalo")*.)
      r.rect(izq, fondoY, e.ancho, e.fondo, COLOR.adentro.piso);
      for (let yy = fondoY + 12; yy < e.frente - 4; yy += 12) r.rect(izq, yy, e.ancho, 1, COLOR.adentro.pisoLinea);
    }
    // 💧 Los charcos de los barriles agujereados: un óvalo pegado a la grilla de puntos, con el borde más oscuro.
    const PT = CONFIG.estilo.punto / 4;
    for (const t of tapas) {
      if (t.charco < PT) continue;
      const rx = t.charco, ry = Math.max(PT, t.charco * 0.35), cy = t.y + ry * 0.6;
      for (let dy = -ry; dy <= ry; dy += PT) {
        // (Cada fila corrida un poco, siempre igual: un charco no es un óvalo perfecto.)
        const f = Math.round(dy / PT), mueve = (hash(t.i * 7 + f, 5) - 0.5) * 2 * PT, crece = (hash(t.i * 7 + f, 6) - 0.5) * 2 * PT;
        const w = rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) + crece, x0 = Math.round((t.x - w + mueve) / PT) * PT, x1 = Math.round((t.x + w + mueve) / PT) * PT;
        if (x1 <= x0) continue;
        const y = Math.round((cy + dy) / PT) * PT;
        r.rect(x0, y, x1 - x0, PT, COLOR.charcoBorde);
        if (x1 - x0 > 2 * PT && Math.abs(dy) < ry - PT) r.rect(x0 + PT, y, x1 - x0 - 2 * PT, PT, COLOR.charco);
      }
    }
  }

  function edificio(r, e, noche) {
    const col = e.id === 'iglesia' ? COLOR.blanca : COLOR[e.tipo];
    const izq = e.x - e.ancho / 2, paredY = e.frente - e.alto, hondoTecho = e.techo || e.fondo, techoY = paredY - hondoTecho, FF = MIDE.frenteFalso;
    // (🔁 Los que se entran no chocan detrás de la pared del fondo —no hay pasillo—: si estás ahí, debajo del techo visto
    // desde la cámara, el techo se ve transparente y tú, entero.)
    const detras = transparentes.has(e);
    // El techo (lo de arriba, visto desde la cámara), con sus tablas.
    if (detras) r.ctx.globalAlpha = 0.35;
    r.rect(izq, techoY, e.ancho, hondoTecho, col.techo);
    for (let yy = techoY + 6; yy < paredY - 2; yy += 7) r.rect(izq, yy, e.ancho, 1, col.linea);
    r.ctx.globalAlpha = 1;
    r.rect(izq - 2, paredY - 3, e.ancho + 4, 3, COLOR.alero);
    // La pared del frente, de tablas paradas.
    r.rect(izq, paredY, e.ancho, e.alto, col.pared);
    for (let xx = izq + 8; xx < izq + e.ancho - 1; xx += 8) r.rect(xx, paredY, 1, e.alto, col.tabla);
    r.rect(izq, e.frente - 3, e.ancho, 3, col.tabla);
    // 🪧 El frente falso, alto, de los negocios de la calle principal: tapa el techo de adelante y lleva el cartel.
    if (fachadaFalsa(e)) {
      // (Detrás de la cantina, el frente falso también se ve transparente: si no, te tapa justo en la puerta de atrás.)
      if (detras) r.ctx.globalAlpha = 0.35;
      r.rect(izq + 3, paredY - FF, e.ancho - 6, FF, col.frente);
      for (let xx = izq + 11; xx < izq + e.ancho - 4; xx += 8) r.rect(xx, paredY - FF, 1, FF, col.tabla);
      r.rect(izq + 1, paredY - FF - 3, e.ancho - 2, 3, COLOR.alero);
      r.rect(izq + 10, paredY - FF + 4, e.ancho - 20, 13, COLOR.puerta);
      r.ctx.globalAlpha = 1;
    }
    // (Con el techo transparente, el pie de la pared del fondo y el hueco de la puerta de atrás: si no, no sabes por
    // dónde se entra.)
    if (detras) {
      const P = e.A.pared, fondoY = e.frente - e.fondo, [pw] = MIDE.puerta;
      cortes(izq, izq + e.ancho, e.huecosAtras, pw, (a, c) => r.rect(a, fondoY, c - a, P, col.linea));
      for (const hx of e.huecosAtras) r.rect(hx - pw / 2, fondoY, pw, P, col.pared);
    }
    // ⛪ El campanario (sin campana: *"El campanario está, la campana no"*).
    if (e.id === 'iglesia') {
      const bx = e.x - s(9);
      r.rect(bx, paredY - s(34), s(18), s(34), col.frente);
      r.rect(bx - s(2), paredY - s(37), s(22), s(3), col.techo);
      r.rect(bx + s(3), paredY - s(44), s(12), s(7), col.techo);
      r.rect(bx + s(6), paredY - s(50), s(6), s(6), col.techo);
      r.rect(bx + s(6), paredY - s(28), s(6), s(9), COLOR.puerta);
      r.rect(e.x - 2, paredY - s(58), 4, s(8), COLOR.madera); r.rect(e.x - 5, paredY - s(56), 10, 3, COLOR.madera);
    }
    // (El borde de la gente que está detrás: lo tapa todo el edificio, con el frente falso y el campanario.)
    const arriba = detras ? paredY - 3 : e.id === 'iglesia' ? paredY - s(58) : fachadaFalsa(e) ? Math.min(techoY, paredY - FF - 3) : techoY;
    taparRect(r.ctx, izq - 2, arriba, e.ancho + 4, e.frente - arriba);
    // Las puertas (las de adelante), con su marco.
    const [pw, ph] = MIDE.puerta, xsPuerta = e.sinPuerta ? [] : (e.puertas || [0]).map((dx) => e.x + dx);
    const clavada = e.id === 'casaVacia' || e.id === 'banco';
    for (const px of xsPuerta) {
      r.rect(px - pw / 2 - 2, e.frente - ph - 2, pw + 4, ph + 2, COLOR.marco);
      r.rect(px - pw / 2, e.frente - ph, pw, ph, noche && !clavada && e.tipo === 'tienda' ? COLOR.puertaLuz : COLOR.puerta);
      if (clavada) { r.rect(px - pw / 2 - 2, e.frente - ph + 6, pw + 4, 3, COLOR.tabla); r.rect(px - pw / 2 - 2, e.frente - ph + 16, pw + 4, 3, COLOR.tabla); }
    }
    // Las ventanas: a los costados de las puertas, donde entran. De noche, con luz (salvo las clavadas).
    const [vw, vh] = MIDE.ventana;
    // (🍺 Los que dicen dónde van sus ventanas —la del medio de la cantina—, ahí.)
    for (const vx of e.vidrios ? e.vidrios.map((v) => v - vw / 2) : [izq + 10, izq + e.ancho - 10 - vw]) {
      if (xsPuerta.some((px) => Math.abs(vx + vw / 2 - px) < pw / 2 + vw / 2 + 4)) continue;
      const vy = e.frente - ph + 2;
      r.rect(vx - 2, vy - 2, vw + 4, vh + 4, COLOR.marco);
      r.rect(vx, vy, vw, vh, clavada ? COLOR.tabla : noche ? COLOR.luz : COLOR.ventana);
      r.rect(vx + vw / 2 - 1, vy, 2, vh, COLOR.marco); r.rect(vx, vy + vh / 2 - 1, vw, 2, COLOR.marco);
    }
  }

  /**
   * 🛒 EL PUESTO (🔁 2026-12-01, Santi: "al almacén convertilo en un puestito, no una casa"): un mostrador de tablas
   * con frascos, un estante atrás con bolsas y barriles, cuatro palos y un toldo a rayas. Atiende uno detrás del
   * mostrador, de día. Se dibuja en dos partes para que el que atiende quede entre el estante y el mostrador.
   */
  function puestoAtras(r, e) {
    const izq = e.x - e.ancho / 2, fondoY = e.frente - e.fondo, E = MIDE.estante;
    // Los dos palos de atrás.
    r.rect(izq + 1, fondoY - e.alto, 3, e.alto, COLOR.madera); r.rect(izq + e.ancho - 4, fondoY - e.alto, 3, e.alto, COLOR.madera);
    // El estante de atrás, bajo (🔁 alto y oscuro parecía una pared, y lo de arriba lo tapaba el toldo).
    r.rect(izq + 4, fondoY - E, e.ancho - 8, E, COLOR.maderaClara);
    for (let xx = izq + 10; xx < izq + e.ancho - 6; xx += 6) r.rect(xx, fondoY - E + 2, 1, E - 2, COLOR.madera);
    r.rect(izq + 4, fondoY - E, e.ancho - 8, 2, COLOR.madera);
    taparRect(r.ctx, izq + 4, fondoY - E, e.ancho - 8, E);
  }
  function puestoAdelante(r, e) {
    const izq = e.x - e.ancho / 2, fondoY = e.frente - e.fondo, Mo = MIDE.mostrador, techo = e.frente - e.alto;
    // Los dos palos de adelante, del mostrador para arriba.
    r.rect(izq + 1, techo, 3, e.alto - Mo, COLOR.madera); r.rect(izq + e.ancho - 4, techo, 3, e.alto - Mo, COLOR.madera);
    // El mostrador, de tablas, con frascos arriba.
    r.rect(izq, e.frente - Mo, e.ancho, Mo, COLOR.maderaClara);
    for (let xx = izq + 6; xx < izq + e.ancho; xx += 6) r.rect(xx, e.frente - Mo + 3, 1, Mo - 3, COLOR.madera);
    r.rect(izq - 2, e.frente - Mo, e.ancho + 4, 3, COLOR.madera);
    for (const dx of [0.2, 0.32, 0.7]) r.rect(izq + e.ancho * dx, e.frente - Mo - 6, 4, 6, COLOR.frasco);
    // Lo que vende, delante del mostrador: dos bolsas a la izquierda y un barril a la derecha.
    for (const bx of [izq + 3, izq + 13]) { r.rect(bx, e.frente - 11, 10, 11, COLOR.bolsa); r.rect(bx + 3, e.frente - 13, 4, 2, COLOR.bolsa); r.rect(bx, e.frente - 6, 10, 1, COLOR.cruz); }
    { const bx = izq + e.ancho - 15; r.rect(bx, e.frente - 14, 12, 14, COLOR.barril); r.rect(bx, e.frente - 11, 12, 1, COLOR.aro); r.rect(bx, e.frente - 4, 12, 1, COLOR.aro); r.rect(bx, e.frente - 14, 12, 2, COLOR.madera); }
    // El toldo a rayas, visto desde arriba, y su borde que cuelga adelante.
    const rayas = 8;
    for (let k = 0, xx = izq - 4; xx < izq + e.ancho + 4; k++, xx += rayas) {
      const w = Math.min(rayas, izq + e.ancho + 4 - xx);
      r.rect(xx, fondoY - e.alto, w, e.fondo, COLOR.toldo[k % 2]);
      r.rect(xx, techo, w, 5, COLOR.toldo[(k + 1) % 2]);
    }
    r.rect(izq - 4, techo - 1, e.ancho + 8, 1, COLOR.alero);
    taparRect(r.ctx, izq - 2, e.frente - Mo - 3, e.ancho + 4, Mo + 3);
    taparRect(r.ctx, izq - 4, fondoY - e.alto, e.ancho + 8, techo - (fondoY - e.alto) + 5);
  }

  function horca(r, e) {
    const izq = e.x - e.ancho / 2, P = 22, piso = e.frente - P;
    r.rect(izq, piso, e.ancho, P, COLOR.madera);
    for (let xx = izq + 4; xx < izq + e.ancho; xx += 7) r.rect(xx, piso + 3, 1, P - 3, COLOR.alero);
    r.rect(izq, piso, e.ancho, 3, COLOR.maderaClara);
    // Los dos postes, el palo de arriba y la soga.
    r.rect(izq + 6, piso - 50, 4, 50, COLOR.madera); r.rect(izq + e.ancho - 10, piso - 50, 4, 50, COLOR.madera);
    r.rect(izq + 3, piso - 54, e.ancho - 6, 4, COLOR.maderaClara);
    r.rect(e.x - 1, piso - 50, 1, 20, COLOR.soga); r.rect(e.x - 3, piso - 31, 5, 5, COLOR.soga);
    // La escalera, del lado de la calle de atrás.
    for (let k = 0; k < 6; k++) r.rect(izq + e.ancho - 16, e.frente - 3 - k * 4, 11, 1, COLOR.maderaClara);
    taparRect(r.ctx, izq, piso, e.ancho, P);
  }

  /** Un tramo de cerco: el poste y los dos palos, con el pie en y. `horizontal`: el palo sigue de x a x + largo. */
  function cerco(r, x, y, largo, horizontal) {
    const H = MIDE.cerco;
    r.rect(x, y - H, 3, H, COLOR.madera);
    if (horizontal) { r.rect(x, y - H + 2, largo, 2, COLOR.maderaClara); r.rect(x, y - H / 2, largo, 2, COLOR.maderaClara); }
    else { r.rect(x + 1, y - H + 2 - largo, 1, largo, COLOR.maderaClara); r.rect(x + 1, y - H / 2 - largo, 1, largo, COLOR.maderaClara); }
  }

  /**
   * Lo que tiene alto, para ordenar con lo demás del campo por la línea del piso: [{ y, draw }]. `enVista(x, y, m)`: si
   * cae en la pantalla. `luz`: la de la gente del campo (la de las carretas).
   */
  function cosas(r, noche, enVista, luz = 0) {
    if (!enVista((caja.x0 + caja.x1) / 2, (caja.y0 + caja.y1) / 2, caja.x1 - caja.x0)) return [];
    const out = [];
    for (const e of casas) {
      if (!enVista(e.x, e.frente, e.ancho + 120)) continue;
      if (e.tipo === 'puesto') {
        out.push({ y: e.frente - e.fondo, draw: () => puestoAtras(r, e) });
        out.push({ y: e.frente, draw: () => puestoAdelante(r, e) });
      } else if (e.sala && abierto === e) out.push(...piezasAdentro(r, e, noche));   // (🍺 estás adentro: sin techo)
      else out.push({ y: e.frente, draw: () => (e.id === 'horca' ? horca(r, e) : edificio(r, e, noche)) });
    }
    // Los cercos, de a tramos de 12 (así lo de al lado se ordena bien con cada pedazo).
    for (const [a, b, cc, d] of CERCOS) {
      const x0 = wx(a), y0 = wy(b), x1 = wx(cc), y1 = wy(d);
      if (x1 - x0 > y1 - y0) for (let x = x0; x < x1; x += 12) { const l = Math.min(12, x1 - x); out.push({ y: y1, draw: () => cerco(r, x, y1, l, true) }); }
      else for (let y = y0 + 12; y <= y1; y += 12) out.push({ y, draw: () => cerco(r, x0 + 1, y, 12, false) });
    }
    // 📟 El poste del telégrafo.
    out.push({ y: poste.y, draw: () => telegrafo(r) });
    // El pozo, con su techito.
    out.push({ y: pozo.y, draw: () => {
      const izq = pozo.x - pozo.ancho / 2, arriba = pozo.y - pozo.fondo;
      r.rect(izq, arriba, pozo.ancho, pozo.fondo, COLOR.piedraOscura);
      r.rect(izq, arriba - 12, pozo.ancho, 14, COLOR.piedra);
      r.rect(izq + 4, arriba - 9, pozo.ancho - 8, 6, COLOR.hueco);
      r.rect(izq + 2, arriba - 42, 3, 32, COLOR.madera); r.rect(izq + pozo.ancho - 5, arriba - 42, 3, 32, COLOR.madera);
      r.rect(izq - 3, arriba - 48, pozo.ancho + 6, 7, COLOR.tienda.linea);
      r.rect(pozo.x - 1, arriba - 40, 1, 20, COLOR.soga);
      taparRect(r.ctx, izq, arriba - 12, pozo.ancho, pozo.fondo + 12);
    } });
    for (const [x, y] of arboles) out.push({ y, draw: () => {
      r.rect(x - 3, y - 38, 6, 38, COLOR.tronco);
      r.rect(x - 13, y - 58, 26, 20, COLOR.copa); r.rect(x - 9, y - 64, 18, 6, COLOR.copa); r.rect(x - 13, y - 42, 26, 4, COLOR.copaOscura);
    } });
    for (const p of palenques) out.push({ y: p.y, draw: () => {
      const H = MIDE.palenque;
      r.rect(p.x - p.ancho / 2, p.y - H, 3, H, COLOR.madera); r.rect(p.x + p.ancho / 2 - 3, p.y - H, 3, H, COLOR.madera);
      r.rect(p.x - p.ancho / 2, p.y - H + 1, p.ancho, 3, COLOR.maderaClara);
    } });
    // ✝️ Las cruces del cementerio (algunas caídas) y las botellas del patio de tiro.
    const cem = SITIOS.find((o) => o.id === 'cementerio').zona;
    for (let k = 0; k < 14; k++) {
      const x = wx(cem[0] + 8 + (k % 7) * 12 + hash(k, 1) * 4), y = wy(cem[1] + 20 + Math.floor(k / 7) * 26 + hash(k, 2) * 6);
      const caida = hash(k, 3) < 0.25;
      out.push({ y, draw: () => {
        if (caida) { r.rect(x - 6, y - 3, 13, 3, COLOR.cruz); return; }
        r.rect(x, y - 15, 3, 15, COLOR.cruz); r.rect(x - 3, y - 12, 9, 3, COLOR.cruz); r.rect(x - 4, y - 1, 11, 1, COLOR.piedraOscura);
      } });
    }
    const tiro = SITIOS.find((o) => o.id === 'tiro').zona;
    out.push({ y: wy(tiro[1] + 12), draw: () => {
      const x = wx(tiro[0] + 20), y = wy(tiro[1] + 12);
      r.rect(x, y - 10, 60, 3, COLOR.maderaClara); r.rect(x + 3, y - 7, 3, 7, COLOR.madera); r.rect(x + 54, y - 7, 3, 7, COLOR.madera);
      for (let k = 0; k < 5; k++) r.rect(x + 8 + k * 10, y - 17, 3, 7, COLOR.botella);
    } });
    // (🚶 La gente la dibuja world/vecinos.js.)
    return out;
  }

  /** 🪧 Los carteles de los frentes falsos: [{ texto, x, y }] (el medio del cartel, en el mundo). La escena los escribe. */
  // (🍺 Con la sala abierta, el frente falso no está: su cartel tampoco.)
  const rotulos = () => casas.filter((e) => fachadaFalsa(e) && e !== abierto).map((e) => ({ texto: e.nombre, x: e.x, y: e.frente - e.alto - MIDE.frenteFalso + 10 }));

  // ── 🛢️ Las cosas de la calle ──
  let diaVisto = null;
  /** Cada cuadro: el agua que se va por los agujeros y el charco que crece. Con el día nuevo, lo roto está de vuelta. */
  function actualizarCosas(dt, dia) {
    if (dia != null && diaVisto != null && dia !== diaVisto) reponer();
    if (dia != null) diaVisto = dia;
    const A = C.cosas.agua;
    for (const t of tapas) {
      if (t.rota || !t.agujeros || !t.agujeros.length) continue;
      const pierden = t.agujeros.filter((h) => h.h < t.agua * t.alto).length;
      if (!pierden) continue;
      t.agua = Math.max(0, t.agua - A.fuga * pierden * dt);
      t.charco = Math.min(A.charco.max, t.charco + A.charco.crece * dt);
    }
  }
  /** 🔨 Al otro día, lo reponen: todo entero, lleno y sin agujeros (los charcos ya se secaron). */
  function reponer() {
    for (const t of tapas) {
      t.rota = false; t.encendido = false;
      if (t.forma === 'baja') { t.agua = t.contenido === 'agua' || t.cosa === 'bebedero' ? 1 : 0; t.agujeros = []; t.charco = 0; }
    }
  }
  /** Las que están enteras. */
  const enteras = () => tapas.filter((t) => !t.rota);
  /** 🔫 Las que pueden estar en el camino de una bala por ese rectángulo (como `carpasCerca` de los campamentos), o null. */
  function tapasCerca(x0, y0, x1, y1) {
    if (x1 < caja.x0 - 60 || x0 > caja.x1 + 60 || y1 < caja.y0 - 60 || y0 > caja.y1 + 60) return null;
    const out = [];
    for (const t of enteras()) {
      const [i, d, H] = t.forma === 'carreta' ? CARRETA.caja : [-t.r, t.r, t.alto];
      if (t.x + d >= x0 && t.x + i <= x1 && t.y + CARRETA.hondo >= y0 && t.y - H <= y1) out.push(t);
    }
    return out.length ? out : null;
  }
  /**
   * 🔫 La que para la bala en (x, y) de la pantalla, a `alto` del suelo (como `carpaEn`: su frente, y lo que pasa más
   * alto le pasa por encima), o null.
   */
  function tapaEn(lista, x, y, alto) {
    for (const t of lista) {
      const arriba = t.y - y;
      if (t.forma === 'carreta') {
        const [i, d, HC] = CARRETA.caja;
        if (arriba >= 0 && arriba <= HC && y + alto <= t.y + CARRETA.hondo && x >= t.x + i && x <= t.x + d) return t;
        continue;
      }
      // 🐛 (2026-12-03) La barra parada —más honda que ancha—: la cuenta de la pantalla la hacía frenar las balas a la
      // altura del pecho en toda su mitad de adelante, y el cantinero no podía tirar por encima de su propia barra (ni
      // tú pegarle parado detrás). Con lo hondo, la cuenta de verdad: frena si la bala pasa sobre su piso y más baja que
      // su alto ("por encima del alto, la bala pasa", data/adentro.js). Al agachado detrás lo sigue cubriendo la regla
      // de la cobertura baja delante.
      if (t.hh > t.r) {
        if (alto <= t.alto && Math.abs(y + alto - t.y) <= t.hh && Math.abs(x - t.x) <= t.r) return t;
        continue;
      }
      if (arriba >= 0 && arriba <= t.alto && y + alto <= t.y + (t.hh ?? t.r * 0.5) && Math.abs(x - t.x) <= t.r) return t;
    }
    return null;
  }
  /**
   * 🔫 Un tiro de verdad pegó en `t` en (x, y) de la pantalla. Al de agua (y al bebedero) le queda un agujero que pierde
   * mientras el agua esté más arriba; el de pólvora se prende: devuelve 'explota' (la escena lo hace estallar).
   */
  function balazo(t, x, y) {
    if (t.rota || t.forma !== 'baja') return null;
    if (t.contenido === 'polvora') {
      if (t.encendido) return null;
      t.encendido = true;
      return 'explota';
    }
    if (t.agujeros.length < 6) t.agujeros.push({ h: Math.max(1, Math.min(t.alto - 1, t.y - y)), dx: Math.max(-t.r + 2, Math.min(t.r - 2, x - t.x)) });
    return null;
  }
  /**
   * 🎯 La que tiene su dibujo en (x, y) de la pantalla, o null. La bala va a la altura del pecho y a un barril le pasa
   * por encima: si apuntaste justo a él, al llegar adonde ibas, le pega (como a los animales: fauna.impacto).
   */
  function tapaDibujoEn(x, y) {
    for (const t of enteras()) {
      const [i, d, H] = t.forma === 'carreta' ? CARRETA.caja : [-t.r, t.r, t.alto + 2];
      if (x >= t.x + i && x <= t.x + d && y >= t.y - H && y <= t.y + 1) return t;
    }
    return null;
  }
  /** 🛡️ Las bajas enteras cerca de (x, y): para la que tapa las piernas y el agachado (`bajaDelante`). */
  const bajasCerca = (x, y, lejos) => enteras().filter((t) => t.forma === 'baja' && Math.abs(t.x - x) < lejos + t.r && Math.abs(t.y - y) < lejos + t.r);
  /** 🛡️ Para cubrirse con [SHIFT]: { x, y, r } de cada una entera cerca. */
  // (🍺 Lo largo —la barra, el piano— se parte en pedazos de 10: te cubres en el pedazo que tienes al lado, no en el medio.)
  const coberturas = (x, y, lejos) => enteras().filter((t) => Math.abs(t.x - x) < lejos + 40 + t.r && Math.abs(t.y - y) < lejos + 40)
    .flatMap((t) => (t.forma === 'carreta' ? [{ x: t.x + 2, y: t.y, r: 28 }] : t.mueble && t.r > 10
      ? Array.from({ length: Math.ceil((t.r * 2) / 10) }, (_, k) => ({ x: t.x - t.r + 5 + k * 10, y: t.y, r: (t.hh || 4) + 1 }))
      // (🔁 Lo largo a lo hondo —la barra parada—, en pedazos de 7 —un metro de hondo—.)
      : t.mueble && (t.hh || 0) > 10
      ? Array.from({ length: Math.ceil((t.hh * 2) / 7) }, (_, k) => ({ x: t.x, y: t.y - t.hh + 3.5 + k * 7, r: t.r + 1 }))
      : [{ x: t.x, y: t.y, r: t.r }]));
  /** 🧨 Si (x, y) cae en la carreta estacionada (lo que tapa la dinamita, como las coberturas normales). */
  function normalEn(x, y) {
    for (const t of enteras()) {
      if (t.forma !== 'carreta') continue;
      const [w, h, corre] = chocaDe(t), ex = (t.x + corre - x) / w, ey = (t.y - y) / h;
      if (ex * ex + ey * ey < 1) return true;
    }
    return false;
  }
  /**
   * 🧨 Una explosión en (x, y) rompe lo que esté a menos de `radio` (más su medio ancho): { pedazos, explotan }. Los
   * pedazos, para world/restosCampo.js; `explotan`: los barriles de pólvora que alcanzó (estallan también, en cadena).
   */
  // (🔁 Juez de realismo: `radioMuebles`, para los de adentro: hasta donde mata —una mesa a 3 m no queda entera si a
  // esa distancia una persona muere—.)
  function romper(x, y, radio, radioMuebles = radio) {
    const pedazos = [], explotan = [];
    for (const t of enteras()) {
      // 🔁 (🍺 Los muebles de adentro también *(Santi: "dejaste de lado la dinamita. Haz todo su sistema también")*: quedan hechos pedazos —ya no cubren ni frenan
      // balas, pero los pedazos chocan— hasta el día siguiente. Medido hasta su punto más cerca: la barra es larga.)
      if (t.mueble) {
        // (🔁 Juez: la barra —roble macizo— y el piano aguantan la explosión —`aguanta`, data/adentro.js—; las mesas, no.)
        if (t.aguanta) continue;
        const nx = Math.max(t.x - t.r, Math.min(t.x + t.r, x)), ny = Math.max(t.y - (t.hh || 0), Math.min(t.y + (t.hh || 0), y));
        if (Math.hypot(nx - x, (ny - y) / PROF) >= radioMuebles || paredEntre(x, y, nx, ny) != null) continue;
        t.rota = true;
        continue;
      }
      const w = t.forma === 'carreta' ? CARRETA.choca[0] : t.r;
      if (Math.hypot(t.x - x, (t.y - y) / PROF) >= radio + w) continue;
      // (🧱 Del otro lado de una pared, no la alcanza.)
      if (paredEntre(x, y, t.x, t.y) != null) continue;
      t.rota = true;
      if (t.forma === 'carreta') continue;   // (queda la carreta hecha pedazos: la dibuja la escena)
      if (t.cosa === 'pila') pedazos.push({ tipo: 'caja', x: t.x - 4, y: t.y }, { tipo: 'caja', x: t.x + 5, y: t.y + 2 });
      else pedazos.push({ tipo: t.cosa === 'barril' ? 'barril' : 'caja', x: t.x, y: t.y });
      if (t.contenido === 'polvora' && !t.encendido) { t.encendido = true; explotan.push({ x: t.x, y: t.y }); }
      t.agujeros = []; t.agua = 0;
    }
    return { pedazos, explotan };
  }

  // ── 🍺 Los que se entran caminando ──
  /** Un tramo de x0 a x1 con huecos de ancho `w` en `xs`: `f(a, c)` con cada pedazo lleno. */
  function cortes(x0, x1, xs, w, f) {
    let a = x0;
    for (const x of [...xs].sort((p, q) => p - q)) { if (x - w / 2 > a) f(a, x - w / 2); a = Math.max(a, x + w / 2); }
    if (x1 > a) f(a, x1);
  }
  /**
   * 🧱 Las paredes de una sala: la del fondo (con lo que tapa atrás, como el bloque de antes: desde atrás el techo te
   * tapa las piernas) y su puerta; las dos de los costados; y la de adelante con los huecos de las puertas. Debajo de
   * la ventana la pared choca pero la bala pasa (por la ventana se tira, para los dos lados).
   */
  function paredesDe(e) {
    // (🔁 La pared del fondo choca sólo con su grosor: detrás ya es la calle de atrás —con el techo entero, debajo del
    // techo visto desde la cámara; ver `detras` en `edificio`—.)
    const P = e.A.pared, izq = e.x - e.ancho / 2, der = e.x + e.ancho / 2, fondoY = e.frente - e.fondo, arriba = fondoY;
    const [pw] = MIDE.puerta, [vw] = MIDE.ventana, out = [];
    const tira = (a, b, c, d, bala = true) => out.push({ a, b, c, d, bala, tipo: 'pared', sala: e.id, balaFrente: 0 });
    cortes(izq, der, e.huecosAtras, pw, (a, c) => tira(a, fondoY, c, fondoY + P));
    tira(izq, arriba, izq + P, e.frente); tira(der - P, arriba, der, e.frente);
    cortes(izq + P, der - P, e.huecos, pw, (a, c) => {
      cortes(a, c, e.vidrios.filter((v) => v > a && v < c), vw, (a2, c2) => tira(a2, e.frente - P, c2, e.frente));
      for (const v of e.vidrios) if (v > a && v < c) tira(v - vw / 2, e.frente - P, v + vw / 2, e.frente, false);
    });
    return out;
  }
  /**
   * 🚪 Por dónde pasar para ir de (x0, y0) a (x1, y1), los dos con los pies, si uno está en una sala y el otro no (o en
   * otra): el punto de la puerta que conviene, del lado de adentro o de afuera según dónde estés; null si no hace falta
   * (están del mismo lado). Para la gente y la ley: así entran y salen por la puerta y no por la pared.
   */
  function paso(x0, y0, x1, y1) {
    const a = salaDe(x0, y0), b = salaDe(x1, y1);
    if (!a && !b) return rodeo(x0, y0, x1, y1);
    if (a === b) return null;
    const e = a || b, P = e.A.pared, fondoY = e.frente - e.hondo;
    const puertasDe = [...e.huecos.map((x) => ({ x, dentro: e.frente - P - 6, fuera: e.frente + 6 })),
      ...e.huecosAtras.map((x) => ({ x, dentro: e.sala.y0 + 6, fuera: fondoY - 6 }))];
    const largo = (p) => Math.hypot(p.x - x0, (a ? p.dentro : p.fuera) - y0) + Math.hypot(x1 - p.x, y1 - (a ? p.fuera : p.dentro));
    const p = puertasDe.reduce((m, q) => (!m || largo(q) < largo(m) ? q : m), null);
    // (Primero al punto de su lado de la puerta; ya ahí —o más cerca del umbral que ese punto—, al del otro lado.
    // 🐛 Antes era "a menos de 3 del punto": yendo al otro lado se alejaba más de 3 y volvía; en la prueba, el alguacil
    // que entraba se quedaba temblando en la puerta.)
    const y = a ? p.dentro : p.fuera, y2 = a ? p.fuera : p.dentro, umbral = (p.dentro + p.fuera) / 2;
    const ahi = Math.abs(p.x - x0) < 3 && Math.abs(umbral - y0) <= Math.abs(umbral - y) + 3;
    return ahi ? { x: p.x, y: y2 } : { x: p.x, y };
  }
  /**
   * 🧭 Los dos afuera, pero el camino derecho cruza un edificio de los que se entran: por el costado. 🐛 Si no, el que
   * iba de la calle a la puerta de atrás entraba por una puerta y salía por la otra *(Santi: "el alguacil que se va a esperar en la puerta trasera PASA POR DENTRO DE LA CANTINA PARA LLEGAR")*. Del lado
   * más corto que se pueda pisar: primero a la esquina de su lado, y de ahí derecho por el costado.
   */
  // (🔁 *juez de combate*: si el camino cruza dos, el que se cruza primero —antes tomaba el primero de la lista—.)
  function rodeo(x0, y0, x1, y1) {
    const caja = (e) => ({ izq: e.x - e.ancho / 2 - 2, der: e.x + e.ancho / 2 + 2, atras: e.frente - e.fondo - 2, adelante: e.frente + 2 });
    let primero = null, kMin = 16;
    for (const e of conSala) {
      const b = caja(e);
      for (let k = 1; k < kMin; k++) {
        const t = k / 16, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        if (x > b.izq && x < b.der && y > b.atras && y < b.adelante) { primero = e; kMin = k; break; }
      }
    }
    for (const e of primero ? [primero] : []) {
      const { izq, der, atras, adelante } = caja(e);
      const ya = (y) => (y > (atras + adelante) / 2 ? adelante + 7 : atras - 7);
      const libre = (sx) => { for (let y = atras - 7; y <= adelante + 7; y += 3) if (choca(sx, y, true)) return false; return true; };
      const lados = [izq - 7, der + 7].filter(libre);
      if (!lados.length) return null;
      // (🐛 *juez de código*: ya al costado, se queda de su lado —antes, un poco corrido, ganaba el otro lado y lo
      // mandaba derecho a través de las paredes—; si su lado no se pisa, nada: que no cruce.)
      const alCostado = y0 > atras && y0 < adelante;
      const sx = alCostado ? lados.reduce((m, s) => (Math.abs(x0 - s) < Math.abs(x0 - m) ? s : m))
        : lados.reduce((m, s) => (Math.abs(x0 - s) + Math.abs(x1 - s) < Math.abs(x0 - m) + Math.abs(x1 - m) ? s : m));
      if (alCostado && Math.abs(x0 - sx) > 9) return null;
      const cy = ya(y1);
      if (Math.abs(x0 - sx) > 3) return { x: sx, y: alCostado ? y0 : ya(y0) };
      if (Math.abs(y0 - cy) > 3) return { x: sx, y: cy };
      // (🐛 Ya en la esquina y el destino sigue del otro lado —al costado de enfrente—: a la otra esquina. Antes
      // devolvía el mismo punto donde ya estaba y se quedaba ahí para siempre.)
      return { x: sx < e.x ? der + 7 : izq - 7, y: cy };
    }
    return null;
  }
  /**
   * 🌘 Mientras estás adentro, lo de afuera un poco más oscuro (`velo` de data/adentro.js): así se lee la sala. Va
   * encima de todo lo del mundo (la escena lo llama al final, con la cámara puesta).
   */
  function velo(r, cam, w, h, noche) {
    // (🔁 De noche, no: lo de afuera ya lo oscurece la noche, y la sala queda fuera de ese velo —ver `hueco`—.)
    if (!abierto || noche || !(abierto.A.velo > 0)) return;
    const e = abierto, ctx = r.ctx, { x0, y0, w: sw, h: sh } = hueco();
    ctx.save();
    ctx.globalAlpha = e.A.velo; ctx.fillStyle = COLOR.velo;
    ctx.beginPath(); ctx.rect(cam.x - 2, cam.y - 2, w + 4, h + 4); ctx.rect(x0, y0, sw, sh);
    ctx.fill('evenodd');
    ctx.restore();
  }
  /**
   * 🌙 El rectángulo de la sala donde estás (con sus paredes), en unidades del mundo; `null` si estás afuera. De noche la
   * escena no le pone el velo de la noche: adentro están las lámparas prendidas *(Santi: "es verdad que de noche se ve
   * bastante mal")*.
   */
  function hueco() {
    if (!abierto) return null;
    const e = abierto, x0 = e.x - e.ancho / 2 - 1, y0 = e.frente - e.fondo - (e.A.paredAlta || e.alto) - e.A.pared - 1;
    return { x0, y0, w: e.ancho + 2, h: e.frente + 1 - y0 };
  }
  /**
   * 🍺 LA SALA CON EL TECHO LEVANTADO: la pared del fondo por dentro —con lo que cuelga: las botellas sobre la barra,
   * las lámparas, la puerta de atrás y la de arriba—, las dos de los costados vistas de canto, lo que queda de la de
   * adelante (hasta la rodilla, con los huecos de las puertas), los muebles, las sillas y la escalera. Cada pedazo con
   * su línea del piso, para que la gente quede delante o detrás como corresponde. (El piso de tablas, en `piso`.)
   */
  function piezasAdentro(r, e, noche) {
    const A = e.A, P = A.pared, izq = e.x - e.ancho / 2, der = e.x + e.ancho / 2, fondoY = e.frente - e.fondo;
    // (🔁 Las paredes, cortadas a `paredAlta` *(Santi: "la pared del fondo de la cantina que sea más corta")*.)
    const H = A.paredAlta || e.alto, arriba = fondoY - H, col = COLOR.adentro, [pw, ph] = MIDE.puerta, out = [];
    const ax = (x) => e.x + x, ay = (y) => e.frente + y, es = A.escalera;
    // La pared del fondo, por dentro.
    out.push({ y: fondoY, draw: () => {
      r.rect(izq, arriba - P, e.ancho, P, COLOR.alero);
      // 🔁 La puerta de atrás es un hueco de verdad: la pared se pinta alrededor, y por el hueco se ve lo de atrás —el
      // que viene por la calle de atrás se ve llegar— *(Santi: "es como que se teletransporta")*.
      const sobre = (a, c, y0, h) => {
        r.rect(a, y0, c - a, h, col.pared);
        for (let xx = izq + 8; xx < der - 1; xx += 8) if (xx >= a && xx < c) r.rect(xx, y0, 1, h, col.tabla);
      };
      cortes(izq, der, e.huecosAtras, pw, (a, c) => { sobre(a, c, arriba, H); r.rect(a, fondoY - 3, c - a, 3, col.tabla); });
      for (const px of e.huecosAtras) {
        sobre(px - pw / 2, px + pw / 2, arriba, H - ph - 2);
        r.rect(px - pw / 2 - 2, fondoY - ph - 2, 2, ph + 2, COLOR.marco); r.rect(px + pw / 2, fondoY - ph - 2, 2, ph + 2, COLOR.marco);
        r.rect(px - pw / 2 - 2, fondoY - ph - 2, pw + 4, 2, COLOR.marco);
      }
      // Las botellas, en dos estantes sobre la barra.
      // (🔁 Con la barra parada, los estantes van sobre el pasillo del cantinero: `estantes` de data/adentro.js.)
      if (A.estantes) {
        const bx0 = ax(A.estantes[0]), bw = A.estantes[1] - A.estantes[0];
        for (const [j, hy] of [fondoY - 36, fondoY - 25].entries()) {
          r.rect(bx0 - 2, hy, bw + 4, 2, COLOR.madera);
          for (let k = 0, xx = bx0 + 1; xx < bx0 + bw - 3; k++, xx += 5) {
            const bajo = (k + j) % 3 === 1 ? 2 : 0;
            r.rect(xx, hy - 7 + bajo, 3, 7 - bajo, COLOR.vidrio[(k + j * 2) % COLOR.vidrio.length]);
            r.rect(xx + 1, hy - 9 + bajo, 1, 2, COLOR.vidrio[(k + j * 2) % COLOR.vidrio.length]);
          }
        }
      }
      // Las lámparas de la pared: el brazo, el vidrio y la llama (de noche, con su luz alrededor).
      for (const lx of A.lamparas || []) {
        // (🔁 Juez: con la pared más baja —el sheriff— el vidrio tocaba el borde: a 8 debajo, como mucho a 40.)
        const x = ax(lx), y = fondoY - Math.min(40, H - 8);
        if (noche) r.rect(x - 6, y - 6, 12, 12, COLOR.puertaLuz);
        r.rect(x - 1, y + 4, 2, 4, COLOR.madera); r.rect(x - 3, y - 4, 6, 8, COLOR.frasco); r.rect(x - 1, y - 2, 2, 4, COLOR.luz);
      }
      // ⚖️ (La oficina del sheriff: el armero y el tablero de los buscados, colgados en la pared del fondo.)
      if (A.armero) armero(r, ax(A.armero[0]), ax(A.armero[1]), fondoY);
      if (A.carteles) carteles(r, ax(A.carteles[0]), ax(A.carteles[1]), fondoY);
      // 💰 (La repisa de lo empeñado, en la casa de empeños.)
      if (A.repisa) repisa(r, ax(A.repisa[0]), ax(A.repisa[1]), fondoY);
      // 🐴 (Las herramientas del establo.)
      if (A.herramientas) herramientas(r, ax(A.herramientas[0]), ax(A.herramientas[1]), fondoY);
      // (🔁 Sin la puerta de arriba: con la pared más corta no entra. La escalera sube a lo que se cortó.)
      // (Lo que tapa a la gente de atrás: la pared, menos el hueco de la puerta.)
      cortes(izq, der, e.huecosAtras, pw, (a, c) => taparRect(r.ctx, a, arriba - P, c - a, H + P));
      for (const px of e.huecosAtras) taparRect(r.ctx, px - pw / 2 - 2, arriba - P, pw + 4, H + P - ph);
    } });
    // Las paredes de los costados, de canto: una tira de su ancho, de arriba del fondo hasta el frente.
    for (const x of [izq, der - P]) out.push({ y: e.frente + 0.01, draw: () => {
      r.rect(x, arriba - P, P, e.frente - arriba + P, col.canto);
      taparRect(r.ctx, x, arriba - P, P, e.frente - arriba + P);
    } });
    // Lo que queda de la de adelante: hasta la rodilla, con los huecos de las puertas (y la ventana, que es pared abajo).
    out.push({ y: e.frente, draw: () => {
      const Z = A.zocalo;
      cortes(izq, der, e.huecos, pw, (a, c) => {
        r.rect(a, e.frente - Z, c - a, Z, col.pared);
        for (let xx = a + 4; xx < c - 1; xx += 8) r.rect(xx, e.frente - Z, 1, Z, col.tabla);
        r.rect(a, e.frente - Z - P, c - a, P, col.canto);
        taparRect(r.ctx, a, e.frente - Z - P, c - a, Z + P);
      });
      // 🪟 Las ventanas, desde adentro *(Santi: "que las ventanas se noten estando adentro")*: 🔁 planas, en el zócalo
      // mismo —el marco y una franja de vidrio en el canto, con su palito del medio—, sin subir más *(Santi: "que por
      // dentro se vean más planas, menos invasivas")*.
      const [vw] = MIDE.ventana;
      for (const v of e.vidrios) {
        const x0 = v - vw / 2, arribaV = e.frente - Z - P;
        r.rect(x0 - 1, arribaV, vw + 2, P + 2, COLOR.marco);
        r.rect(x0, arribaV + 1, vw, P, noche ? col.vidrioNoche : col.vidrio);
        r.rect(v - 1, arribaV + 1, 2, P, COLOR.marco);
      }
    } });
    // Los muebles: delante de lo que está detrás de su borde de adelante.
    for (const t of tapas) if (t.mueble === e.id) out.push({ y: t.y + t.hh, draw: () => mueble(r, t, e) });
    // (Las sillas en dos partes: el asiento y el respaldo detrás del que se sienta; el canto y las patas de adelante,
    // delante: si no, sentado parecía parado.)
    for (const si of A.sillas) {
      out.push({ y: ay(si.y) - 0.5, draw: () => silla(r, ax(si.x), ay(si.y), si.mira) });
      out.push({ y: ay(si.y) + 0.5, draw: () => sillaAdelante(r, ax(si.x), ay(si.y)) });
    }
    if (es) out.push({ y: ay(es.y1), draw: () => escalera(r, e, es) });
    if (A.celda) out.push(...celda(r, e));
    return out;
  }
  /**
   * 🍺 UN MUEBLE DE ADENTRO, con su frente, su tabla de arriba y sus patas. `t`: la cosa (data/adentro.js); `e`: el
   * edificio (para no pintar el contorno sobre la pared donde el mueble se apoya).
   * 🔁 (2026-12-04, Santi: "Mejorá un poco la calidad de los muebles dentro de la cantina porque me da dolor en los
   * ojos verlos tan feos".) Antes eran rectángulos del mismo marrón que el piso, sin contorno: se perdían. Ahora como
   * los muebles del tren que aprobó: contorno oscuro, la orilla de arriba a la luz, el canto en sombra, las juntas de
   * las tablas, patas gruesas de un solo tono oscuro con su contorno y una sombra en el piso. La barra, de caoba con
   * paneles y la baranda de bronce; el póker, redondo de verdad, con el paño, el borde de madera y su pie; el piano,
   * con sus paneles y el teclado. Pocas cosas encima (memoria: "muebles grandes que se lean"). Sólo colores de la paleta.
   * (Lo que tapa el borde fino de la gente —`taparRect`— es sólo lo pintado: cada contorno, no el rectángulo entero; si
   * no, al que está sentado detrás le comía el borde del torso.)
   */
  function mueble(r, t, e) {
    const x0 = t.x - t.r, w = t.r * 2, frente = t.y + t.hh, tabla = t.y - t.hh - t.alto, H = t.alto, K = MUEBLE;
    const borde = (x, y, ww, hh) => { if (ww > 0 && hh > 0) { r.rect(x, y, ww, hh, K.contorno); taparRect(r.ctx, x, y, ww, hh); } };
    if (t.rota) return roto(r, t, x0, w, frente, borde);
    if (t.cosa === 'barra') barra(r, t, e, x0, w, frente, tabla, H, borde);
    else if (t.cosa === 'piano') {
      // Parado contra la pared: la caja de caoba oscura, la tapa (con su orilla a la luz y una junta), dos paneles con
      // moldura, el teclado que sale como un estante con su sombra, y las patas de adelante, con los pedales de bronce.
      borde(x0 - 1, tabla - 1, w + 2, frente - tabla + 1);
      r.rect(x0, tabla, w, t.hh * 2, K.caoba); r.rect(x0, tabla, w, 1, K.caobaLuz); r.rect(t.x, tabla + 1, 1, t.hh * 2 - 1, K.oscura);
      r.rect(x0, frente - H, w, H - 1, K.oscura); r.rect(x0, frente - H, w, 1, K.caobaLuz);
      const panel = (y, h) => { if (h < 3) return; r.rect(x0 + 3, y, w - 6, h, K.mad3); r.rect(x0 + 4, y + 1, w - 8, h - 2, K.caoba); r.rect(x0 + 4, y + 1, w - 8, 1, K.caobaClara); };
      panel(frente - H + 2, 5);
      // (Los dos candeleros de bronce, a los costados del panel de arriba.)
      r.rect(x0 + 1, frente - H + 3, 1, 2, K.bronce); r.rect(x0 + w - 2, frente - H + 3, 1, 2, K.bronce);
      // El teclado: el listón de adelante, las blancas y las negras de a grupos, y la sombra que hace debajo.
      const ky = frente - H + 8;
      r.rect(x0 + 1, ky - 1, w - 2, 1, K.contorno);
      r.rect(x0 + 1, ky, w - 2, 2, COLOR.tecla);
      for (let xx = x0 + 3, n = 0; xx < x0 + w - 2; xx += 2, n++) if (n % 7 !== 2 && n % 7 !== 6) r.rect(xx, ky, 1, 1, K.contorno);
      r.rect(x0 + 1, ky + 2, w - 2, 1, K.contorno);
      panel(ky + 3, frente - ky - 4);
      for (const px of [x0 + 1, x0 + w - 3]) r.rect(px, ky + 3, 2, frente - ky - 4, K.caoba);
      r.rect(t.x - 2, frente - 3, 1, 1, K.bronce); r.rect(t.x + 1, frente - 3, 1, 1, K.bronce);
      sombraPiso(r, x0, frente, w);
    } else if (t.cosa === 'escritorio') escritorio(r, t, x0, w, frente, tabla, H, borde);
    else if (t.cosa === 'vitrina') vitrina(r, t, x0, w, frente, tabla, H, borde);
    else if (t.cosa === 'mostrador') mostrador(r, t, x0, w, frente, tabla, H, borde);
    else if (t.cosa === 'cajones') cajones(r, t, x0, w, frente, H, borde);
    else if (t.cosa === 'barriles') barriles(r, t, x0, w, frente, H, borde);
    else if (t.cosa === 'bultos') bultos(r, t, x0, w, frente, H, borde);
    else if (t.cosa === 'catre') catre(r, t, x0, w, frente, tabla, H, borde);
    else if (t.cosa === 'box') box(r, t, x0, w, frente, H, borde);
    else if (t.cosa === 'fardos') fardos(r, t, x0, w, frente, H, borde);
    else if (t.cosa === 'abrevadero') abrevadero(r, t, x0, w, frente, H, borde);
    else if (t.cosa === 'poker') {
      // Redonda: el borde de madera y el paño verde, el canto de adelante, una pata gruesa con su pie en cruz (apoyado
      // bajo el centro de la mesa, no en el borde de adelante), y encima las cartas y dos pilas de fichas.
      const cy = t.y - H, rx = t.r, ry = t.hh, pisoPie = Math.min(frente, t.y + 2);
      // (Un óvalo relleno, fila por fila; si es el contorno, tapa también el borde de la gente.)
      const ovalo = (cx, cy0, a, bb, col) => { for (let dy = -bb; dy <= bb; dy++) { const hw = Math.round(a * Math.sqrt(Math.max(0, 1 - (dy / (bb + 0.5)) ** 2))); if (hw > 0) (col ? r.rect(cx - hw, cy0 + dy, hw * 2, 1, col) : borde(cx - hw, cy0 + dy, hw * 2, 1)); } };
      // El pie, primero (lo tapa la tabla).
      borde(t.x - 3, cy + ry, 6, pisoPie - cy - ry); r.rect(t.x - 2, cy + ry, 4, pisoPie - cy - ry - 1, K.mad3);
      borde(t.x - 5, pisoPie - 2, 10, 2); r.rect(t.x - 4, pisoPie - 2, 8, 1, K.mad3);
      sombraPiso(r, t.x - 5, pisoPie, 10);
      // El contorno, el canto (dos de grueso, adelante), el borde de madera y el paño.
      ovalo(t.x, cy + 2, rx + 1, ry + 1, null); ovalo(t.x, cy, rx + 1, ry + 1, null);
      ovalo(t.x, cy + 2, rx, ry, K.mad4); ovalo(t.x, cy + 1, rx, ry, K.mad5);
      ovalo(t.x, cy, rx, ry, K.mad6);
      r.rect(t.x - Math.round(rx * 0.5), cy - ry, Math.round(rx), 1, K.mad7);
      ovalo(t.x, cy, rx - 2, ry - 2, K.pano);
      // (El paño, con un poco de luz de la lámpara arriba.)
      r.rect(t.x - 3, cy - 2, 6, 1, K.panoLuz);
      // Las cartas (dos, sueltas) y las fichas.
      r.rect(t.x - 3, cy, 2, 2, COLOR.tecla); r.rect(t.x, cy - 1, 2, 2, COLOR.tecla);
      r.rect(t.x + 3, cy + 1, 2, 1, COLOR.ficha); r.rect(t.x + 3, cy, 2, 1, K.oro);
      r.rect(t.x - 6, cy + 1, 2, 1, COLOR.ficha);
    } else {
      // La mesa cuadrada: la tapa de tablas (sus juntas, la orilla a la luz), el canto en sombra, las dos patas de
      // adelante, de un tono oscuro (están debajo de la tapa) con su contorno; encima, una botella y un vaso.
      const fondoTapa = frente - H;
      borde(x0 - 1, tabla - 1, w + 2, fondoTapa - tabla + 4);
      r.rect(x0, tabla, w, fondoTapa - tabla, K.mad6);
      r.rect(x0, tabla, w, 1, K.mad7);
      for (let y = tabla + 3; y < fondoTapa - 1; y += 3) r.rect(x0, y, w, 1, K.mad5);
      r.rect(x0, fondoTapa, w, 2, K.mad4); r.rect(x0, fondoTapa, w, 1, K.mad5);
      for (const px of [x0 + 1, x0 + w - 3]) { borde(px - 1, fondoTapa + 2, 4, frente - fondoTapa - 2); r.rect(px, fondoTapa + 2, 2, frente - fondoTapa - 3, K.mad3); }
      sombraPiso(r, x0, frente, w);
      // (La botella —verde, con su cuello oscuro— y el vaso con whisky.)
      const bx = x0 + w - 5, by = tabla + 2;
      borde(bx - 1, by - 4, 4, 5); r.rect(bx, by - 3, 2, 3, COLOR.botella); r.rect(bx, by - 3, 1, 1, K.botellaLuz); borde(bx, by - 6, 2, 2);
      vaso(r, x0 + 3, by - 1);
    }
  }
  /**
   * ⚖️ EL ESCRITORIO DEL SHERIFF: la tapa de tablas con papeles y el tintero; el frente cerrado —de cara a la puerta—
   * con dos columnas de cajones (sus tiradores de bronce) y el panel del medio, hundido. Grande y simple: que se lea.
   */
  function escritorio(r, t, x0, w, frente, tabla, H, borde) {
    const K = MUEBLE, fondoTapa = frente - H;
    borde(x0 - 1, tabla - 1, w + 2, frente - tabla + 1);
    r.rect(x0, tabla, w, fondoTapa - tabla, K.mad6); r.rect(x0, tabla, w, 1, K.mad7);
    for (let y = tabla + 3; y < fondoTapa - 1; y += 3) r.rect(x0, y, w, 1, K.mad5);
    // El frente: el canto de la tapa, los cajones a los costados y el panel del medio, más oscuro.
    r.rect(x0, fondoTapa, w, H - 1, K.mad4); r.rect(x0, fondoTapa, w, 1, K.mad5);
    const cw = Math.max(5, Math.round(w * 0.28)), ch = Math.floor((H - 4) / 2);
    for (const cx of [x0 + 1, x0 + w - 1 - cw]) for (let k = 0; k < 2; k++) {
      const cy = fondoTapa + 2 + k * (ch + 1);
      r.rect(cx, cy, cw, ch, K.mad3); r.rect(cx + 1, cy, cw - 2, ch - 1, K.mad5); r.rect(cx + Math.floor(cw / 2), cy + Math.floor((ch - 1) / 2), 1, 1, K.bronce);
    }
    r.rect(x0 + cw + 2, fondoTapa + 2, w - 2 * cw - 4, H - 4, K.mad3);
    r.rect(x0, frente - 2, w, 1, K.mad3);
    sombraPiso(r, x0, frente, w);
    // Encima: dos hojas sueltas, una pila de papeles y el tintero con la pluma.
    const py = tabla + 2;
    borde(x0 + 3, py - 1, 7, 4); r.rect(x0 + 4, py, 5, 2, COLOR.tecla); r.rect(x0 + 5, py, 3, 1, COLOR.bolsa);
    borde(x0 + 9, py, 6, 4); r.rect(x0 + 10, py + 1, 4, 2, COLOR.tecla);
    borde(x0 + w - 9, py - 2, 6, 5); r.rect(x0 + w - 8, py - 1, 4, 1, COLOR.tecla); r.rect(x0 + w - 8, py, 4, 2, COLOR.bolsa); r.rect(x0 + w - 8, py + 1, 4, 1, COLOR.tecla);
    const tx = x0 + Math.round(w * 0.55);
    borde(tx - 1, py - 1, 3, 3); r.rect(tx, py, 1, 1, COLOR.charcoBorde); r.rect(tx + 1, py - 3, 1, 2, COLOR.tecla);
  }
  /**
   * 🔫 LA VITRINA DE LA ARMERÍA *(Santi, 2026-12-04: "Ahora hacé la armería y el perista de una")*: la tapa es una caja de vidrio con su marco de
   * madera, y debajo del vidrio los revólveres (el caño de hierro y la culata) y las cajas de balas, con el brillo del
   * vidrio arriba; el frente, de tablas con paneles hundidos. Larga y simple: que se lea desde la puerta.
   */
  function vitrina(r, t, x0, w, frente, tabla, H, borde) {
    const K = MUEBLE, fondoTapa = frente - H;
    borde(x0 - 1, tabla - 1, w + 2, frente - tabla + 1);
    r.rect(x0, tabla, w, fondoTapa - tabla, K.mad5);
    r.rect(x0 + 2, tabla + 1, w - 4, fondoTapa - tabla - 2, COLOR.adentro.vidrio);
    for (let xx = x0 + 4, k = 0; xx < x0 + w - 8; xx += 8, k++) {
      const yy = tabla + 3 + (k % 2);
      if (k % 3 === 2) { r.rect(xx, yy, 4, 3, COLOR.ficha); r.rect(xx, yy, 4, 1, COLOR.tecla); }
      else { r.rect(xx, yy, 5, 1, K.contorno); r.rect(xx + 1, yy, 3, 1, COLOR.piedraOscura); r.rect(xx, yy + 1, 2, 2, K.mad4); }
    }
    r.rect(x0 + 2, tabla + 1, w - 4, 1, K.botellaLuz);
    r.rect(x0, fondoTapa, w, H - 1, K.mad4); r.rect(x0, fondoTapa, w, 1, K.mad6);
    for (let px = x0 + 2; px + 9 <= x0 + w - 2; px += 12) { r.rect(px, fondoTapa + 3, 9, H - 7, K.mad3); r.rect(px + 1, fondoTapa + 4, 7, H - 9, K.mad5); }
    r.rect(x0, frente - 2, w, 1, K.mad3);
    sombraPiso(r, x0, frente, w);
  }
  /** 💰 El mostrador del perista: una tabla gastada, cerrada adelante, con la balanza de bronce y un bulto encima. */
  function mostrador(r, t, x0, w, frente, tabla, H, borde) {
    const K = MUEBLE, fondoTapa = frente - H;
    borde(x0 - 1, tabla - 1, w + 2, frente - tabla + 1);
    r.rect(x0, tabla, w, fondoTapa - tabla, K.mad6); r.rect(x0, tabla, w, 1, K.mad7);
    for (let y = tabla + 3; y < fondoTapa - 1; y += 3) r.rect(x0, y, w, 1, K.mad5);
    r.rect(x0, fondoTapa, w, H - 1, K.mad4); r.rect(x0, fondoTapa, w, 1, K.mad5);
    for (let xx = x0 + 6; xx < x0 + w - 2; xx += 6) r.rect(xx, fondoTapa + 1, 1, H - 2, K.mad3);
    sombraPiso(r, x0, frente, w);
    // La balanza: el pie, el brazo y los dos platillos.
    const bx = x0 + 6, by = tabla + 1;
    borde(bx - 4, by - 5, 9, 6); r.rect(bx, by - 4, 1, 4, K.bronce); r.rect(bx - 3, by - 4, 7, 1, K.bronce);
    r.rect(bx - 3, by - 2, 2, 1, K.bronce); r.rect(bx + 2, by - 2, 2, 1, K.bronce); r.rect(bx - 1, by, 3, 1, K.mad3);
    // El bulto que alguien dejó: una bolsa atada.
    const sx = x0 + w - 9;
    borde(sx - 1, by - 4, 7, 6); r.rect(sx, by - 3, 5, 4, COLOR.bolsa); r.rect(sx + 2, by - 4, 1, 1, K.mad4); r.rect(sx, by, 5, 1, COLOR.zona);
  }
  /** Un cajón de madera visto en 3/4: la tapa (`hondo`) y el frente (`h`) de tablas, con sus esquineros. */
  function cajon(r, x, y, cw, hondo, h, borde, marca = null) {
    const K = MUEBLE;
    borde(x - 1, y - 1, cw + 2, hondo + h + 2);
    r.rect(x, y, cw, hondo, K.mad6); r.rect(x, y, cw, 1, K.mad7);
    r.rect(x, y + hondo, cw, h, K.mad5);
    for (let yy = y + hondo + 3; yy < y + hondo + h - 1; yy += 3) r.rect(x, yy, cw, 1, K.mad4);
    r.rect(x, y + hondo, 1, h, K.mad3); r.rect(x + cw - 1, y + hondo, 1, h, K.mad3);
    if (marca) r.rect(x + Math.floor(cw / 2) - 2, y + hondo + Math.floor(h / 2) - 1, 4, 2, marca);
  }
  /** 🔫 Cajones apilados: dos abajo y uno arriba, corrido. Los de la armería, con la marca roja de la munición. */
  function cajones(r, t, x0, w, frente, H, borde) {
    const hondo = Math.max(3, t.hh * 2 - 2), hB = Math.round(H * 0.55), hT = H - hB, cw = Math.floor(w / 2), marca = t.mueble === 'armeria' ? COLOR.ficha : null;
    cajon(r, x0, frente - hB - hondo, cw - 1, hondo, hB, borde, marca);
    cajon(r, x0 + cw, frente - hB - hondo, w - cw, hondo, hB, borde, marca);
    cajon(r, x0 + Math.floor(w * 0.18), frente - hB - hT - hondo + 1, Math.floor(w * 0.6), hondo, hT, borde, marca);
    sombraPiso(r, x0, frente, w);
  }
  /** Dos barriles parados, uno al lado del otro: la boca de arriba, los aros de hierro y la duela del medio a la luz. */
  function barriles(r, t, x0, w, frente, H, borde) {
    const K = MUEBLE, bw = Math.floor(w / 2) - 1, boca = Math.max(3, t.hh);
    for (const bx of [x0, x0 + bw + 2]) {
      const arriba = frente - H - boca;
      borde(bx - 1, arriba - 1, bw + 2, H + boca + 1);
      r.rect(bx, arriba, bw, boca, K.mad5); r.rect(bx + 1, arriba + 1, bw - 2, boca - 2, K.mad3);
      r.rect(bx, arriba + boca, bw, H, COLOR.barril);
      r.rect(bx + Math.floor(bw / 2) - 1, arriba + boca, 2, H, K.caobaLuz);
      for (const hy of [arriba + boca + 2, frente - 4]) r.rect(bx, hy, bw, 1, COLOR.aro);
    }
    sombraPiso(r, x0, frente, w);
  }
  /** 💰 Lo empeñado, amontonado: un cajón abajo, dos bolsas, una alfombra enrollada arriba y una silla de montar. */
  function bultos(r, t, x0, w, frente, H, borde) {
    const K = MUEBLE, hondo = Math.max(3, t.hh * 2 - 2), hc = Math.round(H * 0.5);
    cajon(r, x0, frente - hc - hondo, Math.floor(w * 0.55), hondo, hc, borde);
    // Las dos bolsas, a la derecha del cajón.
    for (const [bx, bh] of [[x0 + Math.floor(w * 0.58), 9], [x0 + Math.floor(w * 0.78), 7]]) {
      const bw = Math.floor(w * 0.22);
      borde(bx - 1, frente - bh - 1, bw + 2, bh + 1); r.rect(bx, frente - bh, bw, bh, COLOR.bolsa); r.rect(bx, frente - bh, bw, 1, COLOR.tecla);
      r.rect(bx + Math.floor(bw / 2), frente - bh - 1, 1, 1, K.mad4); r.rect(bx, frente - 2, bw, 1, COLOR.zona);
    }
    // La alfombra enrollada, roja, cruzada sobre el cajón.
    const ay = frente - hc - hondo - 4;
    borde(x0 - 1, ay - 1, Math.floor(w * 0.7) + 2, 6); r.rect(x0, ay, Math.floor(w * 0.7), 4, COLOR.ficha); r.rect(x0, ay, Math.floor(w * 0.7), 1, COLOR.toldo[1]);
    for (let xx = x0 + 3; xx < x0 + Math.floor(w * 0.7) - 1; xx += 5) r.rect(xx, ay + 1, 1, 3, K.caoba);
    // La silla de montar, arriba de las bolsas.
    const sx = x0 + Math.floor(w * 0.6), sy = frente - 14;
    borde(sx - 1, sy - 3, 11, 5); r.rect(sx, sy - 2, 9, 3, K.caobaClara); r.rect(sx, sy - 2, 9, 1, K.caobaLuz); r.rect(sx + 1, sy - 3, 2, 1, K.caobaClara);
    sombraPiso(r, x0, frente, w);
  }
  /**
   * 💰 LA REPISA DE LO EMPEÑADO, en la pared del fondo de `x0` a `x1`: dos estantes con lo que la gente dejó en prenda
   * —un reloj de pared, botas, una caja, un candelero, una botella, un marco—, todo distinto, nada para vender.
   */
  function repisa(r, x0, x1, fondoY) {
    const K = MUEBLE, w = x1 - x0;
    for (const hy of [fondoY - 30, fondoY - 18]) { r.rect(x0 - 1, hy - 1, w + 2, 3, K.contorno); r.rect(x0, hy, w, 1, K.mad6); }
    const arriba = fondoY - 31, abajo = fondoY - 19;
    // Arriba: el reloj (redondo, con su cara clara), una caja y el candelero.
    r.rect(x0 + 2, arriba - 7, 7, 7, K.contorno); r.rect(x0 + 3, arriba - 6, 5, 5, K.caoba); r.rect(x0 + 4, arriba - 5, 3, 3, COLOR.tecla); r.rect(x0 + 5, arriba - 5, 1, 2, K.contorno);
    r.rect(x0 + 12, arriba - 5, 8, 5, K.contorno); r.rect(x0 + 13, arriba - 4, 6, 4, K.mad5); r.rect(x0 + 13, arriba - 4, 6, 1, K.mad7);
    r.rect(x0 + 24, arriba - 6, 3, 6, K.contorno); r.rect(x0 + 25, arriba - 5, 1, 5, K.bronce); r.rect(x0 + 25, arriba - 7, 1, 1, COLOR.tecla);
    // Abajo: un par de botas, una botella y un marco de foto.
    for (const bx of [x0 + 2, x0 + 6]) { r.rect(bx, abajo - 7, 4, 7, K.contorno); r.rect(bx + 1, abajo - 6, 2, 6, K.mad4); r.rect(bx + 1, abajo - 2, 3, 2, K.mad4); }
    r.rect(x0 + 14, abajo - 7, 3, 7, K.contorno); r.rect(x0 + 15, abajo - 6, 1, 6, COLOR.botella); r.rect(x0 + 15, abajo - 8, 1, 2, K.contorno);
    if (w > 26) { r.rect(x0 + 20, abajo - 8, 8, 8, K.contorno); r.rect(x0 + 21, abajo - 7, 6, 6, K.bronce); r.rect(x0 + 22, abajo - 6, 4, 4, COLOR.cruz); }
  }
  /**
   * 🐴 UN BOX DEL ESTABLO *(Santi, 2026-12-05: "seguí con el establo")*: la paja en el piso, el caballo de costado (el dibujo del campo,
   * quieto), la media puerta de tablas con su travesaño en diagonal —tapa las patas— y los dos tabiques, de canto, de la
   * pared del fondo hasta el frente. Sin caballo (`animal` vacío), la paja y un balde.
   */
  function box(r, t, x0, w, frente, H, borde) {
    const K = MUEBLE, atras = t.y - t.hh, Hp = H + 8;
    // La paja, en briznas sueltas.
    for (let k = 0; k < 9; k++) r.rect(x0 + 3 + ((k * 13) % (w - 8)), atras + 1 + ((k * 5) % Math.max(1, frente - atras - 2)), 4, 1, COLOR.zona);
    if (t.animal) {
      const ctx = r.ctx;
      ctx.save();
      if (t.mira < 0) { ctx.translate(t.x * 2, 0); ctx.scale(-1, 1); }
      // (`y` es los pies menos 7, como el de la gente: ver entities/caballo.js.)
      dibujarAnimal(r, t.x, t.y - 7, null, 0, 1, 0, t.animal, false);
      ctx.restore();
    } else {
      borde(t.x - 3, t.y - 5, 7, 6); r.rect(t.x - 2, t.y - 4, 5, 4, COLOR.barril); r.rect(t.x - 2, t.y - 3, 5, 1, COLOR.aro);
    }
    // La media puerta: tablas paradas, el travesaño de arriba a la luz y el de abajo, y la diagonal.
    const arribaP = frente - H;
    borde(x0 - 1, arribaP - 1, w + 2, H + 1);
    r.rect(x0, arribaP, w, H, K.mad5);
    for (let xx = x0 + 4; xx < x0 + w - 1; xx += 4) r.rect(xx, arribaP + 2, 1, H - 4, K.mad4);
    r.rect(x0, arribaP, w, 2, K.mad6); r.rect(x0, arribaP, w, 1, K.mad7);
    r.rect(x0, frente - 3, w, 2, K.mad6); r.rect(x0, frente - 1, w, 1, K.mad3);
    for (let i = 0; i < w - 4; i++) r.rect(x0 + 2 + i, arribaP + 2 + Math.round((i * (H - 6)) / (w - 5)), 1, 2, K.mad6);
    sombraPiso(r, x0, frente, w);
    // Los tabiques, de canto: del fondo (alto `Hp`) hasta el poste de adelante.
    for (const px of [x0, x0 + w - 2]) {
      borde(px - 1, atras - Hp - 1, 4, frente - atras + Hp + 1);
      r.rect(px, atras - Hp, 2, frente - atras + Hp, K.mad4);
      r.rect(px, atras - Hp, 2, 1, K.mad6); r.rect(px, frente - Hp, 2, Hp, K.mad5); r.rect(px, frente - Hp, 2, 1, K.mad7);
    }
  }
  /** 🐴 Una paca de pasto en 3/4: la cara de arriba clara, el frente pajizo con sus briznas y los dos hilos que la atan. */
  function paca(r, x, y, cw, hondo, h, borde) {
    const K = MUEBLE;
    borde(x - 1, y - 1, cw + 2, hondo + h + 2);
    // (🔁 Pajiza de verdad: con el claro de las bolsas parecían cajas de papel.)
    r.rect(x, y, cw, hondo, K.mad7); r.rect(x, y, cw, 1, K.oro);
    r.rect(x, y + hondo, cw, h, K.mad6);
    for (let yy = y + hondo + 2; yy < y + hondo + h - 1; yy += 2) r.rect(x + 1 + (yy % 3), yy, cw - 3, 1, K.mad7);
    for (const f of [0.3, 0.7]) { const hx = x + Math.round(cw * f); r.rect(hx, y, 1, hondo + h, K.mad4); }
  }
  /** 🐴 Los fardos: dos abajo y uno arriba, corrido. */
  function fardos(r, t, x0, w, frente, H, borde) {
    const hondo = Math.max(3, t.hh * 2 - 2), hB = Math.round(H * 0.55), hT = H - hB, cw = Math.floor(w / 2);
    paca(r, x0, frente - hB - hondo, cw - 1, hondo, hB, borde);
    paca(r, x0 + cw, frente - hB - hondo, w - cw, hondo, hB, borde);
    paca(r, x0 + Math.floor(w * 0.2), frente - hB - hT - hondo + 1, Math.floor(w * 0.6), hondo, hT, borde);
    sombraPiso(r, x0, frente, w);
  }
  /** 🐴 El abrevadero: un cajón largo y bajo de tablas, lleno de agua, con el brillo arriba. */
  function abrevadero(r, t, x0, w, frente, H, borde) {
    const K = MUEBLE, hondo = Math.max(4, t.hh * 2), arriba = frente - H - hondo;
    borde(x0 - 1, arriba - 1, w + 2, hondo + H + 1);
    r.rect(x0, arriba, w, hondo, K.mad6);
    r.rect(x0 + 2, arriba + 1, w - 4, hondo - 2, COLOR.charco); r.rect(x0 + 4, arriba + 1, w - 10, 1, COLOR.frasco);
    r.rect(x0, arriba + hondo, w, H, K.mad5);
    for (let yy = arriba + hondo + 3; yy < frente - 1; yy += 3) r.rect(x0, yy, w, 1, K.mad4);
    r.rect(x0, arriba + hondo, 2, H, K.mad3); r.rect(x0 + w - 2, arriba + hondo, 2, H, K.mad3);
    sombraPiso(r, x0, frente, w);
  }
  /**
   * 🐴 LAS HERRAMIENTAS DEL ESTABLO, colgadas en la pared del fondo de `x0` a `x1`: un listón con clavijas y, de
   * izquierda a derecha, la horquilla, la pala, un rollo de soga y una cabezada de cuero.
   */
  function herramientas(r, x0, x1, fondoY) {
    // (🔁 El listón más abajo: a 38 los dientes de la horquilla salían por arriba de la pared.)
    const K = MUEBLE, ly = fondoY - 30, w = x1 - x0;
    r.rect(x0 - 1, ly - 1, w + 2, 4, K.contorno); r.rect(x0, ly, w, 2, K.mad4); r.rect(x0, ly, w, 1, K.mad6);
    // La horquilla: el cabo largo y los tres dientes de hierro, arriba.
    const hx = x0 + 4;
    r.rect(hx - 1, ly - 5, 3, 24, K.contorno); r.rect(hx, ly - 4, 1, 22, K.mad6);
    r.rect(hx - 3, ly - 7, 7, 3, K.contorno); r.rect(hx - 2, ly - 6, 5, 1, COLOR.piedra);
    for (const d of [-2, 0, 2]) { r.rect(hx + d - 1, ly - 11, 3, 5, K.contorno); r.rect(hx + d, ly - 10, 1, 4, COLOR.piedra); }
    // La pala: el cabo y la hoja abajo.
    const px = x0 + 12;
    r.rect(px - 1, ly - 4, 3, 16, K.contorno); r.rect(px, ly - 3, 1, 14, K.mad6);
    r.rect(px - 4, ly + 11, 9, 9, K.contorno); r.rect(px - 3, ly + 12, 7, 7, COLOR.piedra); r.rect(px - 3, ly + 18, 7, 1, COLOR.piedraOscura);
    // El rollo de soga, colgado de su clavija.
    const sx = x0 + Math.min(24, w - 14);
    r.rect(sx - 1, ly + 1, 10, 10, K.contorno); r.rect(sx, ly + 2, 8, 8, COLOR.soga); r.rect(sx + 2, ly + 4, 4, 4, K.contorno); r.rect(sx + 3, ly + 5, 2, 2, COLOR.adentro.pared);
    r.rect(sx + 1, ly + 3, 6, 1, COLOR.bolsa);
    // La cabezada: dos tiras de cuero que bajan de la clavija y se juntan en la muserola.
    if (w > 30) {
      const cx = x0 + w - 6;
      r.rect(cx - 4, ly + 1, 9, 14, K.contorno);
      r.rect(cx - 3, ly + 2, 7, 12, COLOR.adentro.pared);
      r.rect(cx - 3, ly + 2, 1, 12, K.caobaClara); r.rect(cx + 3, ly + 2, 1, 12, K.caobaClara);
      r.rect(cx - 3, ly + 9, 7, 1, K.caobaClara); r.rect(cx - 2, ly + 13, 5, 1, K.caobaClara); r.rect(cx, ly + 9, 1, 1, K.bronce);
    }
  }
  /** 🔒 El catre de la celda: el marco de hierro, el colchón de paja y una frazada doblada a los pies; patas de hierro. */
  function catre(r, t, x0, w, frente, tabla, H, borde) {
    const K = MUEBLE, fondoTapa = frente - H;
    borde(x0 - 1, tabla - 1, w + 2, fondoTapa - tabla + 3);
    r.rect(x0, tabla, w, fondoTapa - tabla, COLOR.zona); r.rect(x0, tabla, w, 1, COLOR.bolsa);
    // (🔁 Juez: la luz de la frazada era del color del colchón y parecía una bañera: la luz en `bolsa` y una costura.)
    r.rect(x0 + w - 7, tabla, 1, fondoTapa - tabla, K.contorno);
    r.rect(x0 + w - 6, tabla, 5, fondoTapa - tabla, COLOR.lugar.pared); r.rect(x0 + w - 6, tabla, 5, 1, COLOR.bolsa);
    r.rect(x0, fondoTapa, w, 2, COLOR.piedraOscura); r.rect(x0, fondoTapa, w, 1, COLOR.piedra);
    for (const px of [x0, x0 + w - 2]) { borde(px - 1, fondoTapa + 2, 4, frente - fondoTapa - 2); r.rect(px, fondoTapa + 2, 2, frente - fondoTapa - 3, COLOR.piedraOscura); }
    sombraPiso(r, x0, frente, w);
  }
  /**
   * ⚖️ EL ARMERO, colgado en la pared del fondo de la oficina, de `x0` a `x1`: dos parantes, el estante de abajo donde se
   * apoyan las culatas y el travesaño de arriba con las muescas; los rifles parados —culata de madera, caño de hierro— y
   * una cadena con candado que los cruza (nadie se lleva uno sin la llave).
   */
  function armero(r, x0, x1, fondoY) {
    // (🔁 Juez: los rifles medían 1,9 m —uno de verdad, 1,2—: 15 de alto. Sin el travesaño que cruzaba los caños —parecía
    // un corral—: las muescas son un listón detrás, a la altura de las bocas.)
    const K = MUEBLE, abajo = fondoY - 6, arriba = fondoY - 22, w = x1 - x0;
    for (const px of [x0, x1 - 2]) { r.rect(px - 1, arriba - 1, 4, abajo - arriba + 4, K.contorno); r.rect(px, arriba, 2, abajo - arriba + 2, K.mad4); r.rect(px, arriba, 1, abajo - arriba + 2, K.mad5); }
    r.rect(x0 - 1, abajo, w + 2, 4, K.contorno); r.rect(x0, abajo + 1, w, 2, K.mad5); r.rect(x0, abajo + 1, w, 1, K.mad6);
    r.rect(x0 + 1, arriba + 1, w - 2, 2, K.mad3);
    for (let xx = x0 + 4; xx < x1 - 3; xx += 4) {
      // (El caño, de la muesca de arriba hasta la culata; la culata, más ancha, sobre el estante.)
      r.rect(xx - 1, arriba, 3, abajo - arriba - 5, K.contorno); r.rect(xx, arriba + 1, 1, abajo - arriba - 6, COLOR.piedraOscura); r.rect(xx, arriba + 1, 1, 1, COLOR.piedra);
      r.rect(xx - 1, abajo - 6, 3, 7, K.contorno); r.rect(xx, abajo - 5, 2, 5, K.mad5); r.rect(xx, abajo - 5, 1, 5, K.mad6);
    }
    // (La cadena: eslabones de 2 alternados, que cae 1 en el medio; el candado a la derecha.)
    const cy = abajo - 9;
    for (let xx = x0 + 1, k = 0; xx < x1 - 4; xx += 2, k++) { const cae = Math.abs(xx - (x0 + x1) / 2) < w / 4 ? 1 : 0; r.rect(xx, cy + cae, 2, 1, k % 2 ? K.contorno : COLOR.piedra); }
    r.rect(x1 - 5, cy, 3, 3, K.contorno); r.rect(x1 - 4, cy + 1, 1, 1, K.bronce);
  }
  /**
   * ⚖️ EL TABLERO DE LOS BUSCADOS, en la pared del fondo de `x0` a `x1`: un marco de madera con carteles clavados —el
   * papel, el renglón de arriba, el recuadro con la silueta del buscado (sin cara: como toda la gente) y el precio—. Si
   * tienes recompensa, el del medio es el tuyo: papel nuevo, más grande, con tu sombrero y el precio en rojo.
   */
  function carteles(r, x0, x1, fondoY) {
    // (🔁 Juez: de 1,5 a 2,9 m quedaba alto; 4 más abajo, y los carteles menos largos.)
    const K = MUEBLE, arriba = fondoY - 32, abajo = fondoY - 17, w = x1 - x0;
    r.rect(x0 - 1, arriba - 1, w + 2, abajo - arriba + 2, K.contorno); r.rect(x0, arriba, w, abajo - arriba, K.mad4); r.rect(x0, arriba, w, 1, K.mad5);
    // (Un cartel: el papel con su borde, el título, la silueta en su recuadro, el renglón del precio y el clavo.)
    const cartel = (cx, cy, pw, ph, papel, precio, tuyo) => {
      const px = cx - Math.floor(pw / 2);
      r.rect(px - 1, cy - 1, pw + 2, ph + 2, K.contorno); r.rect(px, cy, pw, ph, papel);
      r.rect(px + 1, cy + 1, pw - 2, 1, K.oscura);
      const fx = px + 1, fy = cy + 3, fw = pw - 2, fh = ph - 6;
      r.rect(fx, fy, fw, fh, COLOR.cruz);
      // (La silueta: los hombros, la cabeza y el sombrero; el tuyo, de ala ancha.)
      const mx = fx + Math.floor(fw / 2);
      r.rect(fx + 1, fy + fh - 1, fw - 2, 1, K.oscura); r.rect(mx - 1, fy + fh - 3, 2, 2, K.oscura);
      r.rect(mx - (tuyo ? 2 : 1), fy + fh - 4, tuyo ? 4 : 3, 1, K.contorno); r.rect(mx - 1, fy + fh - 5, 2, 1, K.contorno);
      r.rect(px + 1, cy + ph - 2, pw - 2, 1, precio);
      r.rect(cx, cy - 1, 1, 1, COLOR.ficha);
    };
    const tuyo = recompensa() > 0, cx = x0 + Math.round(w / 2);
    // (🔁 Juez: el de la izquierda era del color del recuadro y no se veía: papel claro.)
    cartel(x0 + 4, arriba + 3, 5, 8, COLOR.tecla, K.oscura, false);
    cartel(x1 - 4, arriba + 4, 5, 8, COLOR.bolsa, K.oscura, false);
    if (tuyo) cartel(cx, arriba + 2, 6, 10, COLOR.tecla, COLOR.ficha, true);
    else cartel(cx, arriba + 5, 5, 8, COLOR.bolsa, K.oscura, false);
  }
  /**
   * 🔒 LA CELDA (data/adentro.js, `celda`): barrotes de hierro cada 3, con el riel de arriba, uno a media altura y el de
   * abajo. La reja de adelante va de una vez (todos sus barrotes están a la misma hondura); la del costado se ve de
   * canto —como las paredes— y va de a tramos, cada uno a su hondura, para tapar bien al que está más atrás o más
   * adelante. La puerta, abierta hacia adentro, también de canto.
   */
  function celda(r, e) {
    const Ce = e.A.celda, X0 = e.x + Ce.x0, X1 = e.sala.x1, yF = e.frente + Ce.y, H = Ce.alto, out = [];
    const [p0, p1] = Ce.puerta.map((d) => e.x + d), medio = Math.round(H * 0.45);
    const pinta = (x, y, w, h, c) => { if (w > 0 && h > 0) { r.rect(x, y, w, h, c); taparRect(r.ctx, x, y, w, h); } };
    // (Un tramo de canto en x, de la hondura `ya` a la `yb`: los barrotes uno detrás del otro, con los rieles a la luz.)
    // (🔁 Con un punto de luz cada dos de hondura parecía una cadena colgando: liso, como el canto de las paredes.)
    // (🔁 Y de 1 de ancho parecía un palo: de 2, el hierro con su lado a la luz, como un marco.)
    // (🔁 Juez: igual se leía como un caño en L: cada 3 de hondo, la punta de un barrote que asoma 1 por arriba del riel.)
    const canto = (x, ya, yb) => {
      pinta(x, ya - H, 2, yb - ya + H, COLOR.hueco); r.rect(x, ya - H, 1, yb - ya + H, COLOR.piedraOscura);
      for (let y = Math.ceil(ya / 3) * 3; y < yb; y += 3) r.rect(x, y - H - 1, 1, 1, COLOR.piedra);
    };
    // (🔁 Arriba, contra la pared del fondo, el riel donde se clavan los barrotes, de la reja del costado a la pared de la
    // derecha: sin él, la reja del costado —que se ve de canto— parecía un palo suelto.)
    out.push({ y: e.sala.y0, draw: () => { pinta(X0, e.sala.y0 - H - 1, X1 - X0, 2, COLOR.hueco); r.rect(X0, e.sala.y0 - H - 1, X1 - X0, 1, COLOR.piedraOscura); } });
    for (let ya = e.sala.y0; ya < yF; ya += 4) { const yb = Math.min(yF, ya + 4); out.push({ y: yb - 0.01, draw: () => canto(X0, ya, yb) }); }
    // (🔁 Juez: de canto hacia adentro asomaba por arriba de la reja como un palo suelto: entornada, a unos 45°, con
    // dos barrotes a la vista y su riel de arriba.)
    out.push({ y: yF - 0.5, draw: () => {
      for (const [dx, dy] of [[2, 1], [4, 2], [6, 3]]) pinta(p0 + dx, yF - dy - H, 1, H, dx === 6 ? COLOR.hueco : COLOR.piedraOscura);
      for (const [dx, dy] of [[1, 0], [3, 1], [5, 2]]) { pinta(p0 + dx, yF - dy - H - 1, 2, 1, COLOR.hueco); pinta(p0 + dx, yF - dy - medio, 2, 1, COLOR.hueco); }
    } });
    out.push({ y: yF, draw: () => {
      for (let x = X0 + 2; x < X1; x += 3) if (x <= p0 || x >= p1) { pinta(x, yF - H, 1, H, COLOR.piedraOscura); r.rect(x, yF - H, 1, 1, COLOR.piedra); }
      for (const px of [p0, p1]) pinta(px, yF - H, 1, H, COLOR.hueco);
      pinta(X0, yF - H - 1, X1 - X0, 2, COLOR.hueco); r.rect(X0, yF - H - 1, X1 - X0, 1, COLOR.piedra);
      for (const [a, b] of [[X0, p0], [p1, X1]]) { pinta(a, yF - medio, b - a, 1, COLOR.hueco); pinta(a, yF - 2, b - a, 1, COLOR.hueco); }
    } });
    return out;
  }
  /** Un vaso, parado: el vidrio arriba, el whisky abajo y su sombrita. */
  function vaso(r, x, y) { r.rect(x, y, 1, 1, COLOR.vaso); r.rect(x, y + 1, 1, 1, MUEBLE.whisky); r.rect(x, y + 2, 1, 1, MUEBLE.contorno); }
  /** La sombra en el piso, justo debajo del frente de un mueble (fuera del mueble, para no pisarle el contorno). */
  function sombraPiso(r, x, frente, w) { if (w > 0) r.rect(x, frente, w, 1, MUEBLE.sombra); }
  /**
   * 🧨 Un mueble roto por la dinamita: tres o cuatro tablones grandes tirados en su lugar, con su contorno y en los
   * colores del mueble —caoba la barra y el piano, madera clara las mesas—, y algo que diga qué era: las teclas del
   * piano, un pedazo de paño del póker, una pata suelta de la mesa.
   */
  function roto(r, t, x0, w, frente, borde) {
    const K = MUEBLE, caoba = t.cosa === 'barra' || t.cosa === 'piano', luz = caoba ? K.caobaClara : K.mad6, canto = caoba ? K.caoba : K.mad4;
    const n = Math.max(2, Math.min(4, Math.round(w / 8))), fondo = t.y - t.hh;
    for (let i = 0; i < n; i++) {
      const k = (i * 7 + Math.round(t.x)) % 5, largo = Math.max(5, Math.round(w * 0.5) - k), xx = Math.round(x0 + (i * (w - largo)) / Math.max(1, n - 1)), yy = Math.round(fondo + ((i + 0.5) * t.hh * 2) / n) + (k % 2);
      borde(xx - 1, yy - 3, largo + 2, 4); r.rect(xx, yy - 2, largo, 1, luz); r.rect(xx, yy - 1, largo, 1, canto);
    }
    if (t.cosa === 'piano') { borde(x0 + 2, frente - 5, w - 4, 3); r.rect(x0 + 3, frente - 4, w - 6, 1, COLOR.tecla); }
    else if (t.cosa === 'poker') { borde(t.x - 4, frente - 6, 8, 4); r.rect(t.x - 3, frente - 5, 6, 2, K.pano); }
    else if (t.cosa === 'mesa') { borde(x0 + w - 4, frente - 7, 3, 6); r.rect(x0 + w - 3, frente - 6, 1, 4, K.mad3); }
  }
  /**
   * 🍺 La barra: la tabla de caoba con su orilla a la luz y unos vasos, el frente con paneles con moldura, la baranda
   * de bronce para el pie y el zócalo. La larga a lo hondo se ve casi sólo por arriba —la tabla— y por la punta.
   * Donde un tramo se junta con otro, sin la raya del contorno en el medio; contra la pared, sin contorno de ese lado.
   */
  function barra(r, t, e, x0, w, frente, tabla, H, borde) {
    const K = MUEBLE, fondoTapa = frente - H, larga = t.hh > t.r;
    const pegaIzq = e && x0 - 1 <= e.sala.x0, pegaDer = e && x0 + w + 1 >= e.sala.x1;
    borde(x0 - (pegaIzq ? 0 : 1), tabla - 1, w + (pegaIzq ? 0 : 1) + (pegaDer ? 0 : 1), frente - tabla + 1);
    // La tabla.
    r.rect(x0, tabla, w, fondoTapa - tabla, K.caobaClara);
    if (larga) { r.rect(x0, tabla, 1, fondoTapa - tabla, K.caobaLuz); r.rect(x0 + w - 1, tabla, 1, fondoTapa - tabla, K.caoba); }
    else r.rect(x0, tabla, w, 1, K.caobaLuz);
    r.rect(x0, fondoTapa - 1, w, 1, K.caobaLuz);
    // El frente: los paneles con su moldura, la baranda y el zócalo.
    r.rect(x0, fondoTapa, w, H - 1, K.caoba);
    r.rect(x0, fondoTapa, w, 1, K.oscura);
    const ancho = Math.max(4, Math.min(10, w - 4)), n = Math.max(1, Math.floor((w - 2) / (ancho + 2))), paso = (w - 2) / n, alto = H - 9;
    if (alto >= 3) for (let i = 0; i < n; i++) {
      const px = Math.round(x0 + 1 + i * paso + (paso - ancho) / 2);
      r.rect(px, fondoTapa + 2, ancho, alto, K.oscura); r.rect(px + 1, fondoTapa + 3, ancho - 2, alto - 2, K.caoba); r.rect(px + 1, fondoTapa + 3, ancho - 2, 1, K.caobaClara);
    }
    r.rect(x0, frente - 6, w, 1, K.bronce); r.rect(x0, frente - 5, w, 1, K.contorno);
    r.rect(x0, frente - 4, w, 3, K.oscura);
    sombraPiso(r, x0, frente, w);
    // Los vasos, pocos y desparejos —en la larga, a lo largo—.
    if (larga) for (const dy of [0.12, 0.5, 0.62]) vaso(r, t.x, tabla + Math.round((fondoTapa - tabla) * dy));
    else for (const dx of [0.18, 0.7]) vaso(r, x0 + Math.round(w * dx), tabla + 1);
    // (La junta con el tramo largo que llega desde el fondo: la tabla sigue de corrido, sin la raya del contorno.)
    for (const o of tapas) {
      if (o === t || o.cosa !== 'barra' || o.mueble !== t.mueble || o.rota || !(o.hh > o.r)) continue;
      if (Math.abs(o.y + o.hh - (t.y - t.hh)) > 8) continue;
      const a = Math.max(x0, o.x - o.r), b = Math.min(x0 + w, o.x + o.r);
      if (b > a) { r.rect(a, tabla - 1, b - a, 2, K.caobaClara); r.rect(a, tabla - 1, 1, 2, K.caobaLuz); }
    }
  }
  /** 🪑 Lo de adelante de la silla: el canto del asiento y las dos patas, con su contorno, delante de las piernas. */
  function sillaAdelante(r, x, y) {
    const K = MUEBLE, tapa = (xx, yy, ww, hh) => { r.rect(xx, yy, ww, hh, K.contorno); taparRect(r.ctx, xx, yy, ww, hh); };
    tapa(x - 5, y - 7, 10, 3);
    r.rect(x - 4, y - 6, 8, 1, K.mad4);
    for (const px of [x - 4, x + 2]) { tapa(px - 1, y - 5, 4, 5); r.rect(px, y - 5, 2, 4, K.mad3); }
  }
  /**
   * 🪑 Una silla: el asiento y el respaldo, del lado contrario a donde mira el que se sienta. El asiento, un tono más
   * oscuro que la tapa de las mesas (si no, silla y mesa se veían como una sola pieza); el respaldo, a la altura de la
   * cintura de uno parado. (Sólo mira a los costados —0, π— o hacia abajo —π/2—: de espaldas a la cámara el respaldo
   * tendría que ir delante del que se sienta, y no está hecho.)
   */
  function silla(r, x, y, mira) {
    const K = MUEBLE, atras = mira === 0 ? -1 : mira === Math.PI ? 1 : 0;
    // El respaldo: de costado, un parante con su travesaño; de frente, los dos parantes y la tabla de arriba (el hueco
    // del medio, sin pintar: se ve lo que hay detrás).
    if (atras) {
      const px = x + atras * 4 - (atras > 0 ? 1 : 0);
      r.rect(px - 1, y - 15, 3, 9, K.contorno); r.rect(px, y - 14, 1, 8, K.mad4);
      r.rect(px, y - 14, 1, 1, K.mad6);
    } else {
      r.rect(x - 5, y - 15, 10, 4, K.contorno); r.rect(x - 4, y - 14, 8, 2, K.mad5); r.rect(x - 4, y - 14, 8, 1, K.mad6);
      for (const px of [x - 5, x + 2]) { r.rect(px, y - 12, 3, 6, K.contorno); r.rect(px + 1, y - 12, 1, 6, K.mad4); }
    }
    r.rect(x - 5, y - 9, 10, 5, K.contorno);
    r.rect(x - 4, y - 8, 8, 3, K.mad5); r.rect(x - 4, y - 8, 8, 1, K.mad6);
  }
  /**
   * 🪜 La escalera a los cuartos: sube hacia el fondo, escalón por escalón (los de atrás más arriba), hasta un descanso
   * pegado a la pared; con su baranda del lado de la sala.
   */
  function escalera(r, e, es) {
    const X = e.x + es.x0, W = es.x1 - es.x0, yF = e.frente + es.y1, yA = e.frente + es.y0, n = 8, d = (yF - yA) / n, sube = es.sube;
    // El descanso de arriba, contra la pared del fondo.
    r.rect(X, e.sala.y0 - sube, W, yA - e.sala.y0, COLOR.maderaClara);
    r.rect(X, yA - sube, W, sube, COLOR.madera);
    for (let k = n - 1; k >= 0; k--) {
      const y = yF - (k + 1) * d, h = (sube * (k + 1)) / n;
      r.rect(X, y - h, W, d, COLOR.maderaClara);
      r.rect(X, y + d - h, W, sube / n + 0.5, COLOR.madera);
      r.rect(X, y + d - h, W, 1, COLOR.tienda.linea);
    }
    // La baranda: los palos y el pasamanos, a la altura de la cintura sobre cada escalón.
    for (let k = 0; k <= n; k += 2) { const y = yF - k * d, h = (sube * k) / n; r.rect(X, y - h - 11, 1, 11, COLOR.madera); }
    for (let k = 0; k < n; k++) { const y = yF - k * d, h = (sube * k) / n; r.rect(X, y - h - 12, 1, 1, COLOR.maderaClara); r.rect(X, y - d - h - sube / n - 12, 1, d + sube / n, COLOR.maderaClara); }
    taparRect(r.ctx, X, e.sala.y0 - sube, W, yF - e.sala.y0 + sube);
  }

  // ── ⚖️🎯 Para la ley y los cazadores (world/ley.js) ──
  const sheriff = casas.find((e) => e.id === 'sheriff');
  const calleMedio = wy((PLANO.calle.y1 + PLANO.calle.y2) / 2);
  /**
   * Los lugares para atar `n` caballos en el palenque `p`: delante del palo, uno detrás del otro y centrados (se dibujan
   * de costado: a un largo de caballo, `C.entreCaballos`; si son muchos, se pasan de las puntas).
   */
  const atados = (p, n) => Array.from({ length: n }, (_, k) => ({ x: p.x + (k - (n - 1) / 2) * C.entreCaballos, y: p.y + 9 }));
  const palenqueCerca = (x, y) => palenques.reduce((a, p) => (!a || Math.hypot(p.x - x, p.y - y) < Math.hypot(a.x - x, a.y - y) ? p : a), null);
  /**
   * ⚖️ Dónde andan los alguaciles de día: uno parado en la vereda, al lado de la puerta del sheriff, mirando la calle
   * (`puesto`); el otro va y viene por la vereda de la calle principal (`ronda`, de punta a punta, parando en cada
   * punto). Sus caballos, atados en el palenque más cerca de la oficina.
   */
  function ley() {
    if (!sheriff) return null;
    const pal = palenqueCerca(sheriff.x, sheriff.frente);
    return {
      id: C.id, centro: { x: (caja.x0 + caja.x1) / 2, y: calleMedio },
      puesto: { x: sheriff.x - s(14), y: sheriff.frente + s(6), mira: Math.PI / 2 },
      ronda: C.ronda.map(([x, y]) => ({ x: wx(x), y: wy(y) })),
      caballos: pal ? atados(pal, 2) : [],
      // (🎖️ Etapa 4: la puerta de la oficina —por donde salen Dagget y los suyos—, las salidas y esquinas que cierran y los
      // callejones por donde te rodean: los mismos lugares de las emboscadas.)
      puerta: { x: sheriff.x, y: sheriff.frente + s(6) },
      cierres: EMBOSCADAS.filter((e) => e.tipo === 'salida' || e.tipo === 'esquina').map(({ x, y }) => ({ x, y })),
      callejones: EMBOSCADAS.filter((e) => e.tipo === 'callejon').map(({ x, y }) => ({ x, y })),
      // (🧾 Para la multa por galopar: si (x, y) está adentro del pueblo.)
      dentro: (x, y) => dentroDe(x, y),
      // (🍺 Etapa 5: para entrar y salir de la cantina por la puerta, no por la pared; y en qué sala está alguien.)
      paso, salaDe,
      // (⚖️ Los que están siempre en la oficina —data/adentro.js, `ley`—: Dagget y un ayudante, dónde y para dónde miran.)
      oficina: sheriff.A && sheriff.A.ley ? sheriff.A.ley.map((l) => ({ ...l, x: sheriff.x + l.x, y: sheriff.frente + l.y })) : null,
    };
  }
  /**
   * 🎯 Dónde te esperan los cazadores adentro del pueblo *(Santi: "te pueden emboscar en las calles del pueblo o
   * cercanías cuando cabalgues a comprar algo")*: las dos salidas de la calle principal, los palenques, la boca de cada
   * callejón (un poco adentro) y las esquinas donde la cruzan los caminos. Cada uno con dónde atar los caballos: el
   * palenque más cerca.
   */
  const EMBOSCADAS = (() => {
    const out = [], puntos = [];
    // (🔁 La altura de las salidas, la del carril de abajo de la calle.)
    puntos.push(['salida', 30, PLANO.calle.y2 - 14], ['salida', PLANO.ancho - 60, PLANO.calle.y2 - 14]);
    for (const [x, y] of C.palenques) puntos.push(['palenque', x, y - 8]);
    // (Los callejones: entre dos edificios de la misma fila, si queda lugar para una persona.)
    for (const fila of [EDIFICIOS.filter((e) => e.frente === PLANO.calle.y1), EDIFICIOS.filter((e) => e.frente > PLANO.calle.y2)]) {
      const lista = fila.slice().sort((a, b) => a.x - b.x);
      for (let i = 0; i + 1 < lista.length; i++) {
        const a = lista[i], b = lista[i + 1], de = a.x + a.ancho / 2, a2 = b.x - b.ancho / 2;
        if (a2 - de < 6 || a2 - de > 40) continue;
        // (Arriba, la boca da a la calle por el frente; abajo, por el fondo de los edificios.)
        const y = a.frente === PLANO.calle.y1 ? PLANO.calle.y1 - 8 : PLANO.calle.y2 + 8;
        puntos.push(['callejon', (de + a2) / 2, y]);
      }
    }
    for (const c of PLANO.caminos) puntos.push(['esquina', (c.x1 + c.x2) / 2, c.y2 <= PLANO.calle.y1 ? PLANO.calle.y1 - 6 : c.y1 >= PLANO.calle.y2 ? PLANO.calle.y2 + 6 : PLANO.calle.y1 - 6]);
    for (const [tipo, px, py] of puntos) {
      const x = wx(px), y = wy(py), p = palenqueCerca(x, y);
      out.push({ tipo, x, y, caballos: p && Math.hypot(p.x - x, p.y - y) < s(160) ? atados(p, 3) : null });
    }
    return out;
  })();
  /**
   * 🪨 Detrás de qué se cubre alguien a pie (los cazadores escondidos y los alguaciles peleando): las esquinas de cada
   * edificio y del pozo, y las puntas de los palenques. Cada uno se pone del otro lado, si ahí se puede pisar.
   */
  const REPAROS = [];
  for (const o of solidos) {
    if (o.tipo === 'pared') for (const [x, y] of [[o.a, o.b], [o.c, o.b], [o.a, o.d], [o.c, o.d]]) REPAROS.push({ x, y, tipo: 'esquina', pueblo: true });
    if (o.tipo === 'palenque') for (const x of [o.a, o.c]) REPAROS.push({ x, y: o.d, tipo: 'esquina', pueblo: true });
  }
  // (🛢️ Y cada cosa de la calle: el que se cubre se pone del otro lado. La rota ya no sirve.)
  for (const t of tapas) REPAROS.push({ x: t.x, y: t.y, tipo: 'cosa', pueblo: true, tapa: t });
  // 🔒 (Nadie se mete a cubrirse en la celda —detrás del catre o en su rincón—: en la primera prueba Dagget corrió a
  // esconderse ahí, y desde la puerta se lo veía parado encima de la reja.)
  // (🐛 Juez de código: con margen afuera de la pared se llevaba también la esquina de atrás del edificio, que es de la calle.)
  const enCelda = (x, y) => conSala.some((e) => e.A.celda && x > e.x + e.A.celda.x0 - 2 && x < e.sala.x1 && y > e.sala.y0 && y < e.frente + e.A.celda.y + 2);
  for (let i = REPAROS.length - 1; i >= 0; i--) if (enCelda(REPAROS[i].x, REPAROS[i].y)) REPAROS.splice(i, 1);
  const reparos = (x0, y0, x1, y1) => REPAROS.filter((r) => !(r.tapa && r.tapa.rota) && r.x >= x0 && r.x <= x1 && r.y >= y0 && r.y <= y1);

  /**
   * 📟 El poste: un palo de 6 m con su travesaño y dos aisladores de vidrio; un cable baja a la oficina del sheriff y
   * otro sale hacia el este, fuera del pueblo. Cortado, los dos cuelgan hasta el suelo.
   */
  function telegrafo(r) {
    const { x, y } = poste, alto = 72, arriba = y - alto, sh = casas.find((e) => e.id === 'sheriff');
    // (Un cable entre dos puntos, combado: de a un punto.)
    const cable = (x0, y0, x1, y1, comba) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) { const u = i / n; r.rect(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u + comba * 4 * u * (1 - u)), 1, 1, COLOR.velo); } };
    r.rect(x - 2, arriba, 4, alto, COLOR.velo); r.rect(x - 1, arriba + 1, 2, alto - 1, COLOR.madera); r.rect(x - 1, arriba + 1, 1, alto - 1, COLOR.maderaClara);
    r.rect(x - 9, arriba + 5, 18, 3, COLOR.velo); r.rect(x - 8, arriba + 6, 16, 1, COLOR.madera);
    for (const ax of [x - 7, x + 6]) { r.rect(ax - 1, arriba + 2, 3, 3, COLOR.velo); r.rect(ax, arriba + 3, 1, 1, COLOR.frasco); }
    // (El cable entra a la oficina por arriba del frente, debajo del cartel.)
    let ox = sh ? sh.x + sh.ancho / 2 - 26 : x - 30, oy = sh ? sh.frente - 58 : y - 30;
    // (⚖️ Con la oficina abierta —estás adentro— no hay frente: el cable entra por arriba de la pared de la derecha.)
    if (sh && abierto === sh) { ox = sh.x + sh.ancho / 2 - 2; oy = sh.frente - 34; }
    if (cortado()) {
      cable(x - 7, arriba + 3, x - 12, y - 1, 3); cable(ox, oy, ox + 4, y - 2, 2);
      cable(x + 6, arriba + 3, x + 12, y - 1, -3);
    } else {
      cable(x - 7, arriba + 3, ox, oy, 4);
      cable(x + 6, arriba + 3, x + 90, arriba - 6, 6);
    }
  }
  /** ⚖️ Si estás adentro de la oficina, delante del tablero de los buscados. */
  const cartelesCerca = (x, pies) => {
    const A = sheriff && sheriff.A;
    if (!A || !A.carteles || abierto !== sheriff) return false;
    return x > sheriff.x + A.carteles[0] - 4 && x < sheriff.x + A.carteles[1] + 4 && pies < sheriff.sala.y0 + 14;
  };
  /** 📟 Si estás al lado del poste del telégrafo (pies en `pies`). */
  const posteCerca = (x, pies) => Math.abs(x - poste.x) < 12 && Math.abs(pies - poste.y) < 10;
  return { caja, dentroDe, choca, bala, puertaCerca, actualizar, piso, cosas, rotulos, solidos, casas, puertas,
    poste, posteCerca, set cortado(f) { cortado = f; }, cartelesCerca, set recompensa(f) { recompensa = f; },
    // (🍺 Etapa 5: las salas que se caminan.)
    salaDe, paso, velo, hueco, tapadaPorTecho, cerradaEn, cerradaCerca, get abierto() { return abierto; },
    // (🚶 Del plano al campo, para world/vecinos.js.)
    plano: { wx, wy, s, calle: PLANO.calle },
    // (👣 Etapa 3: por dónde anda la gente —la calle principal, de la vereda a los techos de enfrente, y los callejones—,
    // con su rumbo: ahí siembra huellas world/marcas.js.)
    calles: () => [{ x0: wx(0), y0: wy(PLANO.calle.y1 + 8), x1: wx(PLANO.ancho), y1: wy(PLANO.calle.y2 - 11), rumbo: 0 },
      { x0: wx(100), y0: wy(PLANO.calleAtras.y1 + 2), x1: wx(1000), y1: wy(PLANO.calleAtras.y2 - 2), rumbo: 0 },
      ...PLANO.caminos.map((k) => ({ x0: wx(k.x1 + 4), y0: wy(k.y1), x1: wx(k.x2 - 4), y1: wy(k.y2), rumbo: Math.PI / 2 }))],
    // (🐎 Dónde se atan los caballos, para los jinetes de paso.)
    palenques, atados,
    ley, emboscadas: () => EMBOSCADAS, reparos,
    // 🛢️ Las cosas de la calle.
    tapas, tapasCerca, tapaEn, tapaDibujoEn, balazo, bajasCerca, coberturas, normalEn, romper, reponer, paredEntre };
}

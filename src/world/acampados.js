/**
 * ⛺ LOS CAMPAMENTOS DE PASO (etapa 5 del campo con vida, 2026-11-27; los números en CAMPO.acampados, data/campo.js)
 * *(Santi: "dale, vamos con eso y las recomendaciones")*.
 *
 * Gente que acampa unos días en un lugar y se va. **Sin azar**: cada grupo tiene su agenda escrita (dónde está cada
 * día) y lo que le hagas la cambia: si les robas, se van al día siguiente y no vuelven; si les tiras, escapan y dejan
 * el campamento tirado hasta que termine esa parada.
 *
 * Hoy, los **buscadores de oro** (por los arroyos):
 *  - de día, sentados alrededor del fuego: con [E] se charla (un rumor por lugar), se les vende carne, se pide agua
 *    o se les roba el oro con el revólver (te vieron: recompensa, fama y honor);
 *  - de noche duermen en las carpas: a pie llegas sin despertarlos y te puedes llevar la lata del oro (sólo el honor);
 *    a caballo, te oyen y salen;
 *  - un tiro cerca los para a mirar; un tiro al lado, o uno muerto, los hace escapar corriendo. Matar a uno es matar
 *    a un civil, con los otros de testigos.
 *
 * 🔫 ARMADOS (2026-11-28, Santi: "en el desierto de la frontera es imposible andar sin armas"). Cada grupo lleva sus
 * armas (`armas` en CAMPO.acampados: una por persona, null el que no tiene). Si les tiras —una bala al lado, un tiro
 * cerca de ellos, uno herido o muerto—, los armados pelean y los otros escapan. Pelean como los escopeteros de las
 * carretas: buscan reparo detrás de una piedra o de una carpa (del lado contrario a ti), se agachan, recargan
 * escondidos, se asoman a un costado, te tiran una ráfaga y vuelven a cubrirse. Si no hay reparo, te tiran parados.
 * Si te alejas más de `pelea.suelta` metros, dejan de pelear y se van. Tienen 100 de vida y cada bala les saca lo del
 * tren según la zona (`danioEnColumna`, world/cuerpos.js) *(Santi: "Todo el mundo debería tener 100 de vida y ser
 * igual al sistema que ya hay en el tren")*; los que no tienen arma mueren de un tiro, como los pasajeros del tren.
 * Las carpas paran las balas, las tuyas y las de ellos *(memoria: lo que golpea vale igual para todos)*.
 *
 * 🛞 LOS COLONOS VARADOS (2026-11-28, Santi: "vamos con los colonos varados entonces. No hagas nada vinculado a la
 * historia todavía, solo ponelos con sus mecánicas"). Una familia con la rueda de la carreta partida, en el Camino de las
 * Carretas, una sola vez (`unaVez`): el padre con escopeta y el hijo grande con revólver (la madre y los chicos, adentro
 * de la carreta: sólo en el texto; no se dibuja gente nueva). Con [E]: charlar, ayudarlos con carne (honor), arreglarles
 * la rueda (pasa una parte del día; más honor; se van al día siguiente) o robarles: la primera vez el padre se planta; si
 * tiras un tiro, se rinden (no pelean ni escapan: con la carreta rota, no tienen adónde) y ahí sí. Si no haces nada, a los
 * días se van y queda la carreta rota (`restos`).
 *
 * 🦌 LOS CAZADORES DE CUEROS (2026-11-30, Santi: "de animales. Que paguen más el cuero pero menos la carne. Que te digan
 * el dato de la caza. Son 3, Winchester y dos escopetas. Si intentas robarles a punta de pistola, cuando te des vuelta
 * para irte puede que te tiren por la espalda (50-50). Si le disparas a uno, todos se van a las armas"). Por las Lomas
 * del Oeste, con los cueros estaqueados y la carne secándose. Con [E]: charlar, preguntar dónde hay caza (te lo marcan
 * en el mapa), venderles cueros (más que el almacén) y carne (menos que los buscadores), o robarles la plata y el fardo
 * de cueros. Lo que les hagas vale esa parada (`vuelven`): en la próxima están de nuevo.
 *
 * ⚠️ DIBUJO: la gente es la del tren (el pasajero, sentado sobre un tronco). Carpas, fuego, mula y batea: figuras
 * básicas, como el resto de los lugares del campo (las dibuja campoScene en `piezasDe`).
 */
import { dibujarPersona, tendidoNuevo } from '../entities/figura.js';
import { dibujarAnimal, dibujarJinete } from '../entities/caballo.js';
import { CONFIG } from '../data/config.js';
import { sortearAspecto } from '../entities/estiloNuevo/gente.js';
import { dibujarAviso } from '../entities/figura.js';
import { ARMAS_GUARDIA } from '../data/armasGuardia.js';
import { columnaDe, columnaMontado, tocaCuerpo, danioEnColumna } from './cuerpos.js';
import { cartuchoDe, pasoDeEscape, reacciona, olvidar, huida, miraAlEsperar } from './huida.js';

function hash(a, b) {
  let h = 0;
  for (const ch of String(a)) h = Math.imul(h ^ ch.charCodeAt(0), 2654435761);
  h = Math.imul(h ^ (b * 374761393), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const entre = ([a, b], u) => Math.round(a + (b - a) * u);
/** Un azar fijo (siempre el mismo para la misma semilla): para que cada uno tenga siempre la misma cara. */
function azarFijo(semilla) {
  let n = 0;
  return () => hash(semilla, ++n);
}

/** Dónde va cada cosa del campamento, desde el fuego, en unidades del mundo (la `y` ya achatada), según quiénes son. */
const ARMADO = {
  buscadores: {
    carpas: [[-72, -34, '#cdbb92'], [48, -44, '#b8a47a']],
    mulas: [[100, -6]],
    batea: [-40, 30],
    carreta: null, rueda: null,
    // (🛡️ Los barriles y las cajas: cobertura baja —2026-11-28—.)
    bajas: [[-18, -54, 'caja'], [74, -14, 'barril'], [-100, -4, 'caja']],
    // (Los que se sientan alrededor del fuego: el ángulo de cada uno, a `ronda` del fuego.)
    ronda: 30, sentados: [-2.5, -0.45, 1.35, 2.6],
  },
  // 🦌 (Los cazadores: dos carpas, dos caballos, la carreta de carga —sin lona— con la que llevan los cueros, los cueros
  // estaqueados al viento, la carne secándose en su vara y un cajón y un barril. `cosas`: piezas que sólo se dibujan.)
  cazadores: {
    // (🔁 La de la izquierda iba en #b8a47a y en las lomas se perdía con la arena: sólo se veía la puerta.)
    carpas: [[-74, -32, '#968462'], [44, -48, '#a89470']],
    mulas: [[112, -4, '#6b4a30'], [126, 8, '#4a3020']],
    batea: null, carreta: [-64, 48], carretaTipo: 'carga', rueda: null,
    bajas: [[-24, -58, 'caja'], [78, -12, 'barril'], [30, 56, 'caja']],
    cosas: [[-150, -4, 'estaca'], [-134, -22, 'estaca'], [96, -46, 'estaca'], [6, -88, 'secadero'], [58, 30, 'cueros']],
    ronda: 28, sentados: [-2.4, -0.6, 1.4],
  },
  // 🛞 (La carreta, con la rueda partida tirada al lado; una carpa chica y las dos mulas.)
  colonos: {
    carpas: [[-66, -26, '#c8b48a']],
    mulas: [[112, -12], [128, 0]],
    batea: null,
    carreta: [30, -40], rueda: [-6, -24],
    bajas: [[66, -34, 'barril'], [-30, -52, 'caja']],
    ronda: 26, sentados: [-2.2, -0.9],
  },
  // 🏴 (Los contrabandistas: dos carpas oscuras, los caballos atados —`mulas` con su color— y la mercadería que van a
  // cruzar: dos cajones y un barril, que también cubren.)
  // (🔁 2026-11-30, Santi: "no hay muchos lugares para cubrirse en los camps". Más: la carreta en que la llevan, dos
  // cajones juntos, otro cajón y dos barriles, repartidos para que haya reparo de todos lados. Las piedras de alrededor,
  // en CAMPO.acampados.bandidos.rocas.)
  contrabandistas: {
    carpas: [[-72, -30, '#7a6a52'], [58, -42, '#6a5e4a']],
    mulas: [[108, -6, '#5a3e2a'], [122, 6, '#3e2a1e']],
    batea: null, carreta: [-70, 52], rueda: null,
    bajas: [[-22, -56, 'caja'], [22, -58, 'caja'], [-106, -4, 'barril'], [70, 46, 'caja'], [86, 46, 'caja'], [-150, -30, 'barril'], [150, -36, 'caja'], [2, -100, 'barril']],
    ronda: 30, sentados: [-2.6, -1.2, 0.3, 1.6],
  },
  // 🏴 (La guarida del Malpaís: tres carpas, tres caballos, y cajones y barriles —uno de pólvora— alrededor del fuego.)
  salteadores: {
    carpas: [[-78, -30, '#5e5446'], [10, -60, '#6e5e48'], [76, -28, '#5a4e40']],
    mulas: [[124, 4, '#5a3e2a'], [136, 16, '#2e2018'], [112, 18, '#7a5a3a']],
    batea: null, carreta: null, rueda: null,
    // (🔁 2026-11-30: más cajones y barriles alrededor —dos juntos al oeste—, para cubrirse de todos lados.)
    bajas: [[-32, 30, 'caja'], [42, 32, 'caja'], [-112, 2, 'barril'], [-46, -54, 'barril'], [-150, 44, 'caja'], [-134, 50, 'caja'], [10, 74, 'barril'], [160, -30, 'caja'], [60, -96, 'barril'], [-120, -80, 'caja']],
    ronda: 32, sentados: [-2.7, -1.6, -0.5, 0.7, 1.9],
  },
};
/**
 * 🛡️ Los barriles y las cajas de los campamentos (los dibujos del tren: `pintarBarril` y `pintarCajon`, world/caidas.js):
 * `r`, medio ancho (choca como una piedra: medio hondo, la mitad); `alto`, el alto del frente (unidades), para las balas.
 */
// (🏘️ Exportadas: las cosas de la calle del pueblo miden lo mismo —world/pueblo.js—.)
export const BAJAS = { barril: { r: 7, alto: 11 }, caja: { r: 8, alto: 9 } };
/** La carpa choca como una piedra grande: medio ancho y medio hondo. */
const CARPA_CHOCA = [30, 12];
/**
 * 🛞 La carreta de colono de costado (entities/estiloNuevo/carreta.js, 'este': 92×61 puntos de 0,75; el punto de
 * apoyo, a 32 del borde de atrás). `choca`: medio largo, medio hondo y cuánto corrido hacia adelante del punto de apoyo
 * (como la huella de las carretas del camino). `caja`: lo que para las balas en el dibujo —desde, hasta (en x) y alto—;
 * `hondo`: hasta dónde, delante del punto de apoyo, la tapa (la bala que pasa por delante, no).
 */
export const CARRETA = { choca: [28, 10, 2], caja: [-24, 22, 37], hondo: 9 };
const armadoDe = (tipo) => ARMADO[tipo] || ARMADO.buscadores;

/**
 * `C` (CAMPO.acampados), `matar` (CAMPO.carretas.asalto.cuentas.matar), `K` (la columna de las balas,
 * CAMPO.carretas.guardias.columna), `M` (unidades por metro), `PROF`, `deX`/`deY` (del plano al mundo), `g()` (la
 * partida), `estado()` (lo del campo en la partida), `yo()` (James en la escena), `decir`, `menu`, `TC` (textos del
 * campo), `audio`, `subirFama`, `darAgua()`.
 */
// (`libre(x, y)`: si se puede pisar ahí —sin piedra, mata, carpa ni barranca, y dentro de la región—: para los que escapan.)
// (🔫 Para pelear: `james()` —dónde está James para los que tiran: x, y, pecho, aPie, columna—, `soltar` —la bala de
// los escopeteros, world/escopeteros.js—, `alcanceDe(arma)`, `rocas(x0, y0, x1, y1)` —las piedras de ese rectángulo— y
// `tapa(J, x, y)` —si una piedra o una carpa corta la línea de James a ese punto—.)
// (🛞 `pasarParte(texto, luego)`: pasa una parte del día con el cielo, como esperar —para arreglar la rueda—.)
export function crearAcampados({ C, matar, K, M, PROF, deX, deY, g, estado, yo, decir, menu, TC, audio, subirFama, darAgua, libre = () => true,
  james = null, soltar = null, alcanceDe = () => 0, rocas = () => [], tapa = () => false, puedenTirar = () => true, pasarParte = null, puedePasarParte = () => true,
  comoVa = () => ({ ruido: 1, vista: 1, oculto: false }), vistaDeNoche = 0.5, tirarDinamita = null, darDinamita = () => false, bultosMax = 2,
  caza = null, datoCaza = null, crimen = () => {}, ley = () => null, mano = null, cartuchos = null, radioCartucho = 0 }) {
  // (🧨 `cartuchos()`: los prendidos a la vista; `radioCartucho`: hasta dónde lastiman —ver `escaparDe`—.)
  // (🥊 `mano`: el cuerpo a cuerpo del tren —world/manoAMano.js—.)
  // (🚶 `ley()`: world/ley.js, para el testigo que va a pie al pueblo —ver `avisar`—.)
  // (🦌 Para los cazadores: `caza` —CAMPO.caza, lo que vale cada cuero— y `datoCaza(x, y)` —la caza buena de hoy cerca
  // de ahí, [{ tipo, n }], que además queda marcada en el mapa—.)
  // (🏴 Para los bandidos: `comoVa()` —cuánto ruido haces y cuánto se te ve, como para los animales, y si estás metido en
  // una mata—, `tirarDinamita(desde, meta, gastado)`, `darDinamita()` —un cartucho más para ti, si te cabe— y
  // `bultosMax` —lo que te cabe en el caballo—.)
  const P = C.pelea, BA = C.bandidos;
  // (🔁 `libre` mira los pies en y + 7 —como a James, ver `chocaCon`—; los de acá tienen los pies en `y`.)
  const pisa = (x, y) => libre(x, y - 7);
  const grupos = C.grupos.map((gr) => ({
    ...gr,
    paradas: gr.agenda.map((p) => (p.en ? { x: deX(p.en[0]), y: deY(p.en[1]), dias: p.dias, ...(p.otra ? { ox: deX(p.otra[0]), oy: deY(p.otra[1]) } : {}) } : { dias: p.dias })),
    total: gr.agenda.reduce((s, p) => s + p.dias, 0),
  }));
  /**
   * Los de ahora, armados una vez por parada: `${id}|${clave}` → campamento. 🔁 (Juez: uno por partida —se cuelga del
   * objeto `acampados` de lo guardado—: con una partida nueva, la clave '0-0' traía los muertos y los que escaparon de
   * la anterior.)
   */
  const porPartida = new WeakMap();
  const armadosDe = () => {
    const e = estado();
    if (!e.acampados) e.acampados = {};
    let m = porPartida.get(e.acampados);
    if (!m) { m = new Map(); porPartida.set(e.acampados, m); }
    return m;
  };
  let reloj = 0;

  const hoy = () => (g().tiempo ? g().tiempo.dia : 0);
  const deNoche = () => !g().esDeDia;
  /** Lo guardado de un grupo: { fin: { clave, dia, abandonado }, paradas: { clave: { charlo, vendio, oroTomado } }, muertos: [{ clave, i, x, y }] }. */
  function guardadoDe(id) {
    const e = estado();
    if (!e.acampados) e.acampados = {};
    return e.acampados[id] || (e.acampados[id] = { fin: null, paradas: {}, muertos: [] });
  }

  /** La parada de hoy del grupo: { i, lugar (el número de lugar de la agenda), clave, x, y } o null (van de camino). */
  function paradaHoy(gr, dia) {
    let k = dia - (gr.desde || 0);
    if (k < 0 || !gr.total) return null;
    /**
     * 🏴 LA GUARIDA FIJA (los salteadores): siempre en su lugar. `G.gen`: la banda de ahora (cambia la clave, y con ella
     * los muertos y lo robado). `G.proxima`: la que viene (ver `resolver`): el día que quedó vacía todavía se ven el
     * campamento y los cuerpos; después no hay nadie hasta `desde`.
     */
    if (gr.fija) {
      const G = guardadoDe(gr.id), q = gr.paradas[0];
      if (G.proxima) {
        if (dia >= G.proxima.desde) { G.gen = G.proxima.gen; G.gente = G.proxima.gente; G.botinVez = 0; G.robadoDia = null; G.proxima = null; }
        else if (dia > G.proxima.hoy) return null;
      }
      return { i: 0, lugar: 0, vuelta: G.gen || 0, clave: 'g' + (G.gen || 0), x: q.x, y: q.y };
    }
    // (🛞 `unaVez`: la agenda no vuelve a empezar.)
    if (gr.unaVez && k >= gr.total) return null;
    const vuelta = Math.floor(k / gr.total);
    k %= gr.total;
    let lugar = 0;
    for (let i = 0; i < gr.paradas.length; i++) {
      const p = gr.paradas[i];
      // (🏴 Los contrabandistas que se mudaron —se te escapó uno—: al otro lugar, `otra`.)
      const otra = p.ox != null && guardadoDe(gr.id).mudados;
      if (k < p.dias) return p.x == null ? null : { i, lugar, vuelta, clave: vuelta + '-' + i, x: otra ? p.ox : p.x, y: otra ? p.oy : p.y };
      k -= p.dias;
      if (p.x != null) lugar++;
    }
    return null;
  }

  /** Los campamentos que hay ahora (con su gente). */
  function activos() {
    if (!C.activa) return [];
    const dia = hoy(), out = [];
    for (const gr of grupos) {
      const p = paradaHoy(gr, dia);
      if (!p) continue;
      const G = guardadoDe(gr.id);
      let F = G.fin;
      // (Robados, se van al día siguiente; escapados, el campamento queda tirado hasta que termina la parada.)
      // (🏴 Los bandidos: lo que pasó vale sólo esta vuelta de su agenda —o esta banda, en la guarida—. Terminada la pelea,
      // el resto de la vuelta no están; la vuelta que viene, sí: el campo nunca se queda sin bandidos.)
      if (gr.bandidos) {
        if (F && F.vuelta !== p.vuelta) F = null;
        if (F && F.clave !== p.clave) continue;
        // (🔗 Les robaste y siguen ahí: a los `rehace` días juntaron otro botín.)
        if (gr.fija && G.robadoDia != null && dia >= G.robadoDia + BA.cadena.rehace) { G.botinVez = (G.botinVez || 0) + 1; G.robadoDia = null; }
      } else if (gr.vuelven) {
        // (🦌 Lo que pasó vale sólo esta parada. Si los mataste a todos, nadie hasta `vacia` días después.)
        if (F && F.clave !== p.clave) F = null;
        if (F && !(F.abandonado || F.dia === dia)) continue;
        if (!F && G.vacioHasta != null && dia < G.vacioHasta) continue;
      } else if (F && !(F.clave === p.clave && (F.abandonado || F.dia === dia))) continue;
      const llave = gr.id + '|' + p.clave, armados = armadosDe();
      let a = armados.get(llave);
      if (!a) { a = armar(gr, p, G); armados.set(llave, a); }
      a.abandonado = !!(F && F.abandonado);
      // 🔁 (Juez: robados dormidos no se enteraron: siguen durmiendo. Antes salían parados con las manos arriba.)
      a.robados = !gr.bandidos && !!(F && !F.abandonado && !F.dormidos && !F.arreglada);
      // 🔁 (Juez: de día se olvida la noche: si los despertaste anoche, esta noche vuelven a dormir.)
      if (!deNoche()) { a.despiertos = false; a.vistoDeNoche = false; a.comoDesperto = null; }
      out.push(a);
    }
    return out;
  }

  function armar(gr, p, G) {
    const AR = armadoDe(gr.tipo), R = AR.ronda, gente = [];
    // (🏴 La guarida: los de esta banda —`G.gente`: el que se escapó y los nuevos—.)
    const n = gr.fija ? G.gente || gr.gente : gr.gente;
    // (🏴 Quién lleva la dinamita: uno de escopeta o de revólver, fijo para esta banda; el del Winchester, nunca.)
    const conDinamita = gr.bandidos && BA.dinamita.en.includes(gr.tipo)
      ? (() => { const c = (gr.armas || []).slice(0, n).map((w, i) => (BA.dinamita.armas.includes(w) ? i : -1)).filter((i) => i >= 0); return c.length ? c[Math.floor(hash(gr.id + p.clave, 50) * c.length)] : -1; })() : -1;
    let lados = 0;
    for (let i = 0; i < n; i++) {
      const muerto = G.muertos.find((m) => m.clave === p.clave && m.i === i);
      const ang = AR.sentados[i % AR.sentados.length];
      const x = p.x + Math.cos(ang) * R, y = p.y + Math.sin(ang) * R * PROF;
      // (🔫 `arma`: la suya, o null. Los armados, con 100 de vida y su cargador lleno.)
      const arma = (gr.armas || [])[i] || null;
      // (👁️ `miraFuego`: para dónde mira tranquilo, sentado. `sosp`: su sospecha, de 0 a 1 —ver `vigilar`—.)
      gente.push({ i, x: muerto ? muerto.x : x, y: muerto ? muerto.y : y, sx: x, sy: y, mira: Math.atan2(p.y - y, p.x - x), miraFuego: Math.atan2(p.y - y, p.x - x), sosp: 0, sospMem: 0,
        muerto: !!muerto, fuera: !!(G.idos || []).find((m) => m.clave === p.clave && m.i === i), fase: 0, ent: { _aspecto: sortearAspecto('pasajero', azarFijo(gr.id + (gr.bandidos ? p.clave : '') + (gr.vuelven && G.gen ? 'g' + G.gen : '') + i)) },
        arma, vida: 100, balas: arma ? ARMAS_GUARDIA[arma].cargador : 0, recarga: 0, pelea: false, plan: null, oculto: false, camina: false,
        // (🏃 `avanza`: te va a buscar. 🏴 `lado`: rodea por ese costado. `guardia`: el que hace guardia de noche.)
        avanza: !!arma && (gr.avanza || P.avanza.armas).includes(arma),
        lado: arma && (gr.flanco || []).includes(arma) ? (lados++ % 2 ? -1 : 1) : 0,
        dinamita: i === conDinamita ? 1 : 0, guardia: !!gr.bandidos && i === n - 1, ronda: hash(gr.id, i) * 6 });
    }
    const a = { id: gr.id, gr, p, x: p.x, y: p.y, clave: p.clave, oro: entre(gr.oro, hash(gr.id + p.clave, 3)),
      gente, alerta: 0, huyen: false, despiertos: false, abandonado: false, robados: false, nota: 0, avisado: false, enojados: false };
    // (🚶 El testigo que iba a avisar —se armó de nuevo el campamento—: sigue yendo, desde su lugar.)
    const Mj = G.mensajero;
    if (Mj && Mj.clave === p.clave && gente[Mj.i] && !gente[Mj.i].muerto) { gente[Mj.i].mensajero = true; gente[Mj.i].salir = 0; a.aviso = Mj.aviso; }
    return a;
  }

  const vivos = (a) => a.gente.filter((p) => !p.muerto && !p.fuera);
  /** Si se los ve: de día, o despiertos de noche (si no, duermen en las carpas). */
  // (Los que escapan, corriendo, se ven aunque el campamento ya quedó tirado.)
  const aLaVista = (a) => a.huyen || (!a.abandonado && (!deNoche() || a.despiertos || a.robados || a.rendidos));
  const lejosDe = (x, y, o) => Math.hypot(o.x - x, (o.y - y) / PROF);

  function actualizar(dt) {
    reloj += dt;
    const j = yo();
    for (const a of activos()) {
      a.alerta = Math.max(0, a.alerta - dt);
      // 🔪 (El que desmayaste de un culatazo: al despertar da la alarma —como en el tren, se levanta sabiendo—.)
      for (const p of a.gente) if (p.noqueado > 0 && !p.muerto && (p.noqueado -= dt) <= 0) despertarDelNoqueo(a, p);
      // 🧨 (Un cartucho prendido a la vista: escapa, esté en lo que esté —ver `escaparDe`—.)
      if (cartuchos && radioCartucho > 0) for (const p of vivos(a)) escaparDe(a, p, dt);
      // 🛞 (🔁 Juez: el padre plantado y los rendidos duraban toda la parada: un tiro de caza días después los rendía.
      // Si te vas lejos, vuelven a lo de siempre.)
      if ((a.firme || a.rendidos) && !a.robados && lejosDe(j.x, j.y, a) > C.cerca * 3 * M) { a.firme = false; a.rendidos = false; }
      // 🐎 De noche, a caballo, te oyen llegar.
      if (!a.gr.bandidos && deNoche() && !a.abandonado && !a.despiertos && !j.aPie && lejosDe(j.x, j.y, a) < C.cerca * 2 * M) { a.despiertos = true; a.comoDesperto = 'caballo'; audio.play('cock'); }
      // 🏴 Los bandidos te vigilan: de día todos, de noche el de guardia.
      if (a.gr.bandidos && !a.huyen && !a.abandonado && !j.caido) vigilar(a, dt);
      // 🦌 Les robaste a punta de pistola: si te das vuelta para irte, puede que te tiren (se sorteó al robarles).
      if (a.espalda != null && !a.huyen && !j.caido) porLaEspalda(a, j, dt);
      // 🦌 (Los que vuelven: muertos todos, el próximo grupo tarda `vacia` días.)
      if (a.gr.vuelven && !a.vaciado && a.gente.every((p) => p.muerto)) {
        a.vaciado = true;
        const Gv = guardadoDe(a.id);
        Gv.vacioHasta = hoy() + C[a.gr.tipo].vacia; Gv.gen = (Gv.gen || 0) + 1;
      }
      if (a.aviso != null) mensajero(a, dt);
      if (!a.huyen) continue;
      // 🔫 Los armados pelean (ver `pelear`).
      const J = james ? james() : null;
      if (J && !j.caido) for (const p of vivos(a)) if (p.pelea && !p.escape) pelear(a, p, J, dt);
      // (🔁 Juez: con James caído, los que peleaban salían corriendo como los que escapan y se perdían. Se quedan.)
      // 🏃 Escapan: lejos de ti, corriendo, hasta perderse de vista.
      // 🔁 (Juez: atravesaban carpas, piedras y barrancas. Ahora, si lo de adelante no se pisa, doblan; si no hay
      // por dónde, se quedan.)
      // 🏴 Los bandidos: el que está muy herido escapa; el que dejó de pelear —te fuiste lejos— vuelve a su lugar.
      if (a.gr.bandidos) {
        const vv = vivos(a);
        huirOPlantarse(a, vv, J, j, BA.huye);
        for (const p of vv) if (p.vuelve && !p.escape && ir(p, p.sx, p.sy, dt)) { p.vuelve = false; p.mira = Math.atan2(a.y - p.y, a.x - p.x); }
        // (Todos de vuelta: se calman, pero ya te conocen —`enojados`—: la próxima vez no avisan.)
        if (vv.length && vv.every((p) => !p.pelea && !p.vuelve && !p.huye && !p.escape)) {
          a.huyen = false; a.avisado = false; a.nota = 0; a.enojados = true;
          for (const p of vv) { p.plan = null; p.oculto = false; p.camina = false; p.balas = ARMAS_GUARDIA[p.arma].cargador; p.recarga = 0; p.x = p.sx; p.y = p.sy; p.mira = p.miraFuego; p.sosp = 0; }
          continue;
        }
        if (!vv.length && !a.resuelto) resolver(a);
      } else if (C[a.gr.tipo].huye) huirOPlantarse(a, vivos(a), J, j, C[a.gr.tipo].huye);
      for (const p of vivos(a)) {
        if (p.noqueado > 0 || p.escape) continue;   // (🔪 desmayado; 🧨 escapando del cartucho)
        // (🔁 2026-11-30, Santi: "se mueven sin mover las piernas". Acá se le borraba el `camina` que acababa de poner
        // `pelear`: el que corría a cubrirse se dibujaba con las piernas quietas. Ahora lo pone `pelear` cada cuadro;
        // acá sólo con James caído, que ya nadie pelea.)
        if (p.pelea) { if (!J || j.caido) p.camina = false; continue; }
        if (p.vuelve) continue;
        const d = Math.hypot(p.x - j.x, (p.y - j.y) / PROF) || 1, th0 = Math.atan2((p.y - j.y) / PROF / d, (p.x - j.x) / d);
        const paso = C.corren * M * dt;
        p.oculto = false; p.camina = true;
        for (const giro of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
          const th = th0 + giro, nx = p.x + Math.cos(th) * paso, ny = p.y + Math.sin(th) * paso * PROF;
          if (!pisa(nx, ny)) continue;
          p.x = nx; p.y = ny; p.fase += paso; p.mira = Math.atan2(Math.sin(th) * PROF, Math.cos(th));
          break;
        }
        // (🚶 El que escapa y se pierde de vista también lleva la noticia al pueblo.)
        if (lejosDe(p.x, p.y, a) > C.seVan * M) { if (a.gr.bandidos) p.fuera = true; else seFue(a, p); }
      }
      // (🏴 Se fue el último —el que escapaba—: se resuelve la cadena.)
      if (a.gr.bandidos && !vivos(a).length && !a.resuelto) resolver(a);
    }
  }

  /**
   * 🚶 UN CRIMEN CON TESTIGO (2026-11-30, Santi eligió la 1: "que el testigo salga de verdad"; antes el aviso era una
   * cuenta y el colono seguía en su lugar): uno de los que quedaron —no uno que pelea— sale a pie hacia el pueblo de
   * esa área a avisar a los alguaciles, y se lo ve irse. Si lo matas antes de que se pierda de vista, sale otro; si no
   * queda nadie, no avisa nadie. Sin la ley, el aviso de siempre.
   */
  // (💰 `debe`: la recompensa y la fama del crimen; se cobran cuando el aviso llega al pueblo —ver `cobrar` en ley.js—.)
  function avisar(a, x, y, debe = null) {
    const Ly = ley();
    if (!Ly) { cobrarYa(debe); crimen(x, y, { testigo: true }); return; }
    // (🐎 Los que no andan en carreta van a caballo.)
    const av = Ly.crimen(x, y, { testigo: true, aPie: true, aCaballo: aCaballoDe(a), debe });
    if (!av) { cobrarYa(debe); return; }
    // (Ya había salido uno con la noticia de antes: ése avisa.)
    if (!av || !Ly.pendiente(av.id)) return;
    a.aviso = av.id;
    elegirMensajero(a);
  }
  // (🐎 Todos a caballo menos los colonos —la carreta rota—: Santi, "Todos van a caballo salvo los colonos".)
  const aCaballoDe = (a) => !(C.avisanAPie || []).includes(a.gr.tipo);
  /** Sin la ley, como antes: la recompensa y la fama en el momento. */
  function cobrarYa(debe) {
    if (!debe) return;
    const Gm = g();
    Gm.bounty = (Gm.bounty || 0) + (debe.recompensa || 0);
    if (debe.fama > 0) subirFama(Gm, debe.fama, { conRecompensa: false });
  }
  /** Lo que dice la cuenta de un crimen con testigo: con la ley, lo que va a subir si la noticia llega. */
  const cuentasAviso = (recompensa, fama, honor) => (ley() ? TC.ley.siLlega({ recompensa, fama, honor }) : TC.carreta.cuentas({ recompensa, fama, honor, testigo: true }));
  /** El que va a avisar: el último de los que quedaron y no pelean (en los colonos, el hijo). */
  function elegirMensajero(a) {
    if (a.gente.some((p) => p.mensajero && !p.muerto && !p.fuera)) return null;
    const libres = vivos(a).filter((p) => !p.pelea);
    const p = libres[libres.length - 1];
    if (!p) return null;
    p.mensajero = true; p.aCaballo = aCaballoDe(a); p.salir = p.aCaballo ? ley().testigo().ensilla : ley().testigo().sale;
    guardadoDe(a.id).mensajero = { clave: a.clave, i: p.i, aviso: a.aviso };
    return p;
  }
  /** 🚶 Cada cuadro, con un aviso en camino: el testigo camina al pueblo; perdido de vista, la noticia ya va. */
  function mensajero(a, dt) {
    const Ly = ley(), G = guardadoDe(a.id);
    let p = a.gente.find((q) => q.mensajero && !q.muerto && !q.fuera);
    // (Ya va la noticia —pasó el tiempo sin ti, o la llevó otro—: el que caminaba ya no está.)
    if (!Ly || !Ly.pendiente(a.aviso)) { if (p) seFue(a, p); a.aviso = null; G.mensajero = null; return; }
    if (!p) p = elegirMensajero(a);
    if (!p) {
      // (Muertos todos: nadie va a avisar. Si quedan, pero peleando, sale uno cuando dejen.)
      if (!vivos(a).length) { Ly.callado(a.aviso); decir(TC.ley.nadieAvisa, 3); a.aviso = null; G.mensajero = null; }
      return;
    }
    // (Escapando, lo mueve lo de siempre —lejos de ti—; perdido de vista, avisa igual. 🧨 Del cartucho, primero eso.)
    if ((a.huyen && !a.rendidos) || p.escape) return;
    if (p.salir > 0) { p.salir -= dt; return; }
    const meta = Ly.haciaDonde(a.aviso);
    if (!meta) return;
    if (!p.camina) { p.camina = true; p.aCaballo = aCaballoDe(a); p.gallop = 0; p.pose = 0; decir((p.aCaballo ? TC.ley.vaAvisarACaballo : TC.ley.vaAvisar)(meta.nombre), 3.5); }
    const th0 = Math.atan2((meta.y - p.y) / PROF, meta.x - p.x), paso = Ly.velTestigo(p.aCaballo) * dt;
    for (const giro of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
      const th = th0 + giro, nx = p.x + Math.cos(th) * paso, ny = p.y + Math.sin(th) * paso * PROF;
      if (!pisa(nx, ny)) continue;
      p.x = nx; p.y = ny; p.fase += paso; p.mira = Math.atan2(Math.sin(th) * PROF, Math.cos(th));
      // (🐎 El galope y para dónde mira el caballo, como los jinetes de la ley.)
      p.rumbo = th; p.gallop = (p.gallop || 0) + paso / Ly.galope;
      const crudo = Math.sin(th) * 4;
      if (Math.abs(crudo - (p.pose || 0)) > 0.8) p.pose = Math.max(-4, Math.min(4, Math.round(crudo)));
      break;
    }
    if (lejosDe(p.x, p.y, a) > C.seVan * M) seFue(a, p);
  }
  /** Se perdió de vista (escapando o yendo a avisar): no vuelve esta parada; si había un aviso esperando, lo lleva él. */
  function seFue(a, p) {
    p.fuera = true; p.camina = false;
    const G = guardadoDe(a.id), Ly = ley();
    (G.idos || (G.idos = [])).push({ clave: a.clave, i: p.i });
    if (a.aviso != null) {
      if (Ly && Ly.pendiente(a.aviso)) Ly.partio(a.aviso, p.x, p.y);
      a.aviso = null; G.mensajero = null;
    }
  }

  /**
   * 🏃 QUIÉN ESCAPA Y QUIÉN SE PLANTA (`H`: BA.huye para los bandidos, o el `huye` de los cazadores).
   * (🔁 2026-11-30, Santi: "un bandido nunca huya si quedan mínimo 2. O sea, un bandido solo huye cuando tiene 30 de vida
   * o menos y está solo. Y si yo me acerco lo suficiente que se dé vuelta y me dispare". Antes escapaba cualquiera con
   * menos de 20, y el último con menos de 60. Ahora: con `vida` o menos y sin otro que siga peleando. 🔁 Santi: "la
   * cantidad de distancia debería depender del arma, cuando tenga un poco más del margen mínimo para que la bala llegue
   * se planta y dispara hasta que te vayas del rango": si quedas a `margen` del alcance de su arma, se planta y pelea;
   * cuando sales de su alcance, vuelve a escapar. Sin arma, sólo escapa. 🦌 Los cazadores, igual, con 35: "si solo
   * queda uno con menos de 35 de vida escapa".)
   */
  function huirOPlantarse(a, vv, J, j, H) {
    for (const p of vv) {
      const d = J && !j.caido && p.arma ? aTi(J, p.x, p.y, P.pecho) * M : Infinity, alcance = p.arma ? alcanceDe(p.arma) : 0;
      if (p.huye && d < alcance * H.margen) {
        p.huye = false; p.pelea = true; p.acorralado = true; p.plan = null; p.meta = null; p.t = 0; p.oculto = false;
        decir(TC.acampados[a.gr.tipo].encara, 2.5);
        continue;
      }
      const solo = !vv.some((q) => q !== p && q.pelea);
      if (p.pelea && p.vida <= H.vida && solo && !(p.acorralado && d <= alcance)) {
        p.pelea = false; p.huye = true; p.oculto = false; p.vuelve = false;
        decir(TC.acampados[a.gr.tipo].huyen, 3);
      }
    }
  }

  /**
   * 🦌 LES ROBASTE A PUNTA DE PISTOLA (`a.espalda`: true si te van a tirar, sorteado al robarles; false, que no). Mientras
   * los mires, nada. Si te das vuelta —mirando a más de `daLaEspalda` de ellos— a menos de `espaldaHasta` metros, y
   * les tocó tirarte, van a las armas. Lejos, ya está: `espalda` queda null.
   */
  function porLaEspalda(a, j, dt) {
    const B = C[a.gr.tipo];
    if ((a.espaldaT = (a.espaldaT || 0) + dt) < 0.6) return;
    if (lejosDe(j.x, j.y, a) > B.espaldaHasta * M) { a.espalda = null; return; }
    // (A pie, para donde miras; a caballo, para donde vas. En el suelo, sin lo achatado.)
    const mira = j.aPie ? j.mira ?? Math.PI / 2 : null;
    const cara = j.aPie ? Math.atan2(Math.sin(mira) / PROF, Math.cos(mira)) : j.rumbo;
    const alFuego = Math.atan2((a.y - j.y) / PROF, a.x - j.x);
    if (Math.abs(Math.atan2(Math.sin(cara - alFuego), Math.cos(cara - alFuego))) < B.daLaEspalda) return;
    const tiran = a.espalda;
    a.espalda = null;
    if (!tiran) return;
    decir(TC.acampados[a.gr.tipo].porLaEspalda, 3);
    espantar(a);
  }

  /**
   * 🏴 LOS BANDIDOS TE VIGILAN, COMO LOS GUARDIAS DEL TREN (2026-11-30, Santi: "no puede ser que estén de espaldas y aún
   * así me ven a varios metros"; ver `BA.sentidos`). De día, cada uno desde su tronco, mirando al fuego; de noche, sólo el
   * de guardia, que camina alrededor. Cada uno te ve dentro de su cono (nada en el medio, ni metido en una mata, ni
   * pegado a algo del lado de él) y te oye las pisadas; eso le llena la sospecha —se le ve arriba de la cabeza, como en el
   * tren—. Con media, se da vuelta a mirarte (el de guardia se para). Llena: de día te avisan y, si te acercas más,
   * pelean; de noche, el de guardia despierta a todos y pelean.
   */
  function vigilar(a, dt) {
    const J = james ? james() : null, como = comoVa(), Sn = BA.sentidos, T = TC.acampados[a.gr.tipo];
    if (!J) return;
    const deGuardia = deNoche() && !a.despiertos;
    const gu = deGuardia ? vivos(a).find((p) => p.guardia && !(p.noqueado > 0)) : null;
    if (deGuardia && !gu) return;
    // (De día, el de guardia se sienta con los demás.)
    if (!deGuardia) for (const p of vivos(a)) if (p.guardia && !p.pelea && !p.vuelve && !p.escape && !(p.noqueado > 0)) { p.x = p.sx; p.y = p.sy; p.camina = false; }
    if (a.avisado) {
      // (Ya te avisaron: te siguen con la mirada. Si te acercas, pelean; si te vas lejos, se olvidan.)
      a.alerta = 8;
      const dc = lejosDe(J.x, J.y, a) / M;
      if (dc < BA.aviso.tiran) { espantar(a); return; }
      if (dc > BA.aviso.olvida) { a.avisado = false; for (const p of vivos(a)) { p.sosp = 0; p.mira = p.miraFuego; } }
      return;
    }
    // (El de guardia camina su ronda, salvo que algo le llamó la atención: se para a mirar.)
    if (gu) { if (gu.sosp > Sn.mira) gu.camina = false; else rondar(a, gu, dt); }
    const alcance = Sn.vista * (deNoche() ? vistaDeNoche : 1), oye = Sn.pisadas[como.modo] || 0;
    let lleno = false;
    for (const p of gu ? [gu] : vivos(a)) {
      if (p.noqueado > 0) continue;
      const d = lejosDe(J.x, J.y, p) / M;
      let sube = 0;
      // (🔁 Mirar si una piedra te tapa recorre toda la línea: va al final, y sólo a su alcance. Con el campamento en la
      // otra punta del mapa, cada cuadro recorría el mapa entero y el juego se trababa.)
      if (!como.oculto && d < alcance && enSuCono(p, J, d, como) && !(como.cubre && como.cubre(p.x, p.y))
        && !tapado(J, p.x, p.y, gu ? P.pecho : P.agachado)) {
        let v = Sn.cerca + (Sn.lejos - Sn.cerca) * (d / alcance);
        if (como.mueve) v *= Sn.moviendo;
        if (como.agachado) v *= Sn.agachado;
        if (como.montado) v *= Sn.montado;
        // (🔁 2026-11-30: sentados en ronda siempre había uno mirando a tu lado del fuego, y te notaban de todos lados
        // casi como si estuvieran parados. Sentados charlan y miran el fuego: ven `sentados` de lo que ve el de guardia.)
        if (!gu) v *= Sn.sentados;
        sube += v;
      }
      if (d < oye) sube += Sn.oido * (1 - d / oye);
      if (sube > 0) { p.sosp = Math.min(1, p.sosp + sube * dt); p.sospMem = Sn.memoria; }
      else if ((p.sospMem -= dt) <= 0) p.sosp = Math.max(0, p.sosp - Sn.olvido * dt);
      // (Con media sospecha se da vuelta a mirarte; si no, sentado mira el fuego moviendo un poco la cabeza.)
      if (p.sosp > Sn.mira) p.mira = Math.atan2(J.y - p.y, J.x - p.x);
      else if (!gu) p.mira = p.miraFuego + Math.sin((reloj / Sn.alrededor.cada) * Math.PI * 2 + p.i * 1.7) * Sn.alrededor.angulo;
      if (p.sosp >= 1) lleno = true;
    }
    if (!lleno) return;
    for (const p of vivos(a)) p.sosp = 0;
    if (deGuardia) { a.despiertos = true; a.comoDesperto = 'guardia'; decir(T.guardia, 3); audio.play('cock'); espantar(a); return; }
    if (a.enojados) { espantar(a); return; }
    a.avisado = true; a.alerta = 8; decir(T.aviso, 4); audio.play('cock');
  }
  /**
   * 👁️ Si James está dentro del cono de `p` (`BA.sentidos.cono` de cada lado de para donde mira, en el suelo). Pegado a
   * él —a menos de 2 m— y sin agacharte, te siente aunque no te mire, como en el tren.
   */
  function enSuCono(p, J, d, como) {
    if (d < 2 && !como.agachado) return true;
    const cara = Math.atan2(Math.sin(p.mira) / PROF, Math.cos(p.mira)), aJ = Math.atan2((J.y - p.y) / PROF, J.x - p.x);
    return Math.abs(Math.atan2(Math.sin(aJ - cara), Math.cos(aJ - cara))) <= BA.sentidos.cono;
  }
  /** 🌙 El de guardia da vueltas alrededor del fuego, despacio. */
  function rondar(a, p, dt) {
    const R = BA.guardia.ronda * M;
    p.ronda += (dt * BA.guardia.vel * M) / R;
    const x = a.x + Math.cos(p.ronda) * R, y = a.y + Math.sin(p.ronda) * R * PROF;
    p.fase += Math.hypot(x - p.x, (y - p.y) / PROF);
    p.mira = Math.atan2(y - p.y, x - p.x);
    p.x = x; p.y = y; p.camina = true;
  }
  /**
   * 🔗 SE TERMINÓ LA PELEA Y NO QUEDA NADIE (muertos o escapados) *(Santi: "jamás puede quedar el campo sin campamento de
   * bandidos de forma permanente")*. Hoy el campamento queda como está (con lo suyo, para llevárselo). Después: en la
   * guarida, si se escapó alguno, a los `vuelven` días está otra vez con `nuevos` más; si no, a los `vacia` días llega
   * otra banda entera. Los contrabandistas no vuelven esta vuelta; la que viene, sí (al otro lugar si se escapó uno).
   */
  function resolver(a) {
    a.resuelto = true;
    const G = guardadoDe(a.id), BC = BA.cadena, dia = hoy();
    const escapo = a.gente.filter((p) => p.fuera && !p.muerto).length;
    G.fin = { clave: a.clave, vuelta: a.p.vuelta, dia, abandonado: true };
    a.abandonado = true;
    if (a.gr.fija) G.proxima = { gen: (G.gen || 0) + 1, hoy: dia, desde: dia + (escapo ? BC.vuelven : BC.vacia), gente: escapo ? Math.min(a.gr.gente, escapo + BC.nuevos) : a.gr.gente };
    else if (escapo) G.mudados = !G.mudados;
  }

  /**
   * Se van corriendo y dejan todo (hasta que termina la parada). 🔫 Los que tienen arma, no: pelean (`pelear`). Es lo
   * que pasa cuando les tiras.
   */
  function espantar(a) {
    // 🏴 Los bandidos: pelean todos los que tienen arma; no dejan el campamento (es suyo).
    if (a.gr.bandidos) {
      if (a.huyen || a.abandonado) return;
      a.huyen = true; a.enojados = true; a.avisado = false;
      for (const p of a.gente) p.sosp = 0;
      if (deNoche()) a.despiertos = true;
      const armados = james && soltar && puedenTirar() ? vivos(a).filter((p) => p.arma && !p.huye && !(p.noqueado > 0)) : [];
      for (const p of armados) { p.pelea = true; p.vuelve = false; p.plan = 'reaccion'; p.t = P.reaccion * (1 + p.i * 0.25); p.meta = null; p.cubre = null; p.peleaT = 0; p.mira = Math.atan2(yo().y - p.y, yo().x - p.x); }
      decir(TC.acampados[a.gr.tipo].pelean, 3);
      return;
    }
    // (🛞 Los que se rinden —los colonos—: ni escapan ni pelean.)
    if (C[a.gr.tipo].alTirar === 'rendirse') { rendirse(a); return; }
    if (a.huyen) return;
    a.huyen = true;
    const G = guardadoDe(a.id);
    // 🔁 (Juez: a los que ya robaste, un tiro los hacía quedarse toda la parada: ya se iban mañana.)
    if (!G.fin) G.fin = { clave: a.clave, dia: hoy(), abandonado: true };
    // (🔁 Juez: sus balas las mueve world/escopeteros.js; con esa llave apagada quedaban quietas y para siempre. Sin
    // ella, escapan todos.)
    const armados = james && soltar && puedenTirar() ? vivos(a).filter((p) => p.arma) : [];
    for (const p of armados) { p.pelea = true; p.plan = 'reaccion'; p.t = P.reaccion * (1 + p.i * 0.35); p.meta = null; p.mira = Math.atan2(yo().y - p.y, yo().x - p.x); }
    const T = TC.acampados[a.gr.tipo];
    if (armados.length) decir(T.pelean, 3);
    else if (vivos(a).length) decir(T.huyen, 3);
  }

  /** 🙌 Se rinden: con las manos arriba mientras estés cerca; ahora sí se les puede robar. */
  function rendirse(a) {
    if (a.rendidos) return;
    a.rendidos = true; a.alerta = 8; a.despiertos = true;
    if (vivos(a).length) decir(TC.acampados[a.gr.tipo].rinden, 3.5);
  }

  /**
   * 🛞 Lo que tapa (y choca) en un campamento: las carpas y la carreta. [{ forma, clave, x, y }]. (🧨 `rotas`: las claves
   * de lo que voló con la dinamita —'carpa0', 'baja1', 'carreta'—: eso ya no está; ver `rotasDe`.)
   */
  function tapasDe(x, y, tipo, rotas = []) {
    const AR = armadoDe(tipo), out = AR.carpas.map(([dx, dy], i) => ({ forma: 'carpa', clave: 'carpa' + i, i, x: x + dx, y: y + dy }));
    // (🔁 Juez: la carreta hecha pedazos sigue chocando —la pila: 'pila'—, como las del camino; no tapa balas ni dinamita.)
    if (AR.carreta) out.push({ forma: rotas.includes('carreta') ? 'pila' : 'carreta', clave: 'carreta', x: x + AR.carreta[0], y: y + AR.carreta[1] });
    (AR.bajas || []).forEach(([dx, dy, cosa], i) => out.push({ forma: 'baja', clave: 'baja' + i, cosa, x: x + dx, y: y + dy, ...BAJAS[cosa] }));
    return out.filter((t) => t.forma === 'pila' || !rotas.includes(t.clave));
  }
  /**
   * 🧨 Lo que voló en el campamento `a` (en esta parada: si vuelven a acampar en otro lado, traen las carpas de nuevo),
   * y la carreta de los colonos, que es una sola: rota, queda rota.
   */
  function rotasDe(a) {
    const G = guardadoDe(a.id), Pp = G.paradas[a.clave];
    return [...((Pp && Pp.rotas) || []), ...(G.carretaRota ? ['carreta'] : [])];
  }
  /** Las de todos los campamentos de ahora, y las carretas rotas que quedaron (`restos`). */
  function todasLasTapas() {
    const out = [];
    for (const a of activos()) out.push(...tapasDe(a.x, a.y, a.gr.tipo, rotasDe(a)));
    for (const r of restos()) out.push({ forma: guardadoDe(r.gr.id).carretaRota ? 'pila' : 'carreta', x: r.x + armadoDe(r.gr.tipo).carreta[0], y: r.y + armadoDe(r.gr.tipo).carreta[1] });
    return out;
  }
  /** Medio ancho, medio hondo y el corrimiento en x de lo que choca de una tapa. */
  const chocaDe = (t) => (t.forma === 'carreta' || t.forma === 'pila' ? CARRETA.choca : t.forma === 'baja' ? [t.r, t.r * 0.5 + 1, 0] : [...CARPA_CHOCA, 0]);

  // ── 🔫 LA PELEA ──
  const altoDe = (p) => (p.oculto ? P.agachado : P.pecho);
  /** Dónde tiene el pecho (de donde sale su bala). */
  const pechoDe = (p) => ({ x: p.x, y: p.y - altoDe(p) * M });
  /** Si una piedra o una carpa lo tapa de ti en (x, y), con el pecho a `alto` metros. */
  const tapado = (J, x, y, alto) => tapa(J, x, y - alto * M);
  /** Lo lejos que estás (metros, de verdad), del pecho de él al tuyo. */
  const aTi = (J, x, y, alto) => Math.hypot(J.x - x, (J.pecho - (y - alto * M)) / PROF) / M;
  const llega = (J, p, x, y) => aTi(J, x, y, P.pecho) * M <= alcanceDe(p.arma);

  /**
   * 🪨⛺ Dónde cubrirse: detrás de una piedra (a menos de `roca.a` metros del fuego, a `roca.lejos` de su medio) o de una
   * carpa, del lado contrario a ti; que se pueda pisar y que agachado no lo veas. El más cerca de él (cada metro hacia
   * ti cuenta el doble). null si no hay ninguno. `alcanza`: sólo los reparos desde donde, asomado, le llega el tiro.
   * `acercar`: sólo los que quedan por lo menos esos metros más cerca de ti que donde está (para irte a buscar de
   * reparo en reparo). 🔁 Las piedras, alrededor de él (antes, del fuego: yendo a buscarte se quedaba sin ninguna).
   * `hasta`: sólo los que quedan a menos de esos metros de ti, y entonces el más cerca de él, sin más cuentas (después
   * de salir a buscarte: ver `pelear`).
   */
  function reparo(a, p, J, alcanza = false, acercar = 0, hasta = 0) {
    const lista = [];
    const desde = (ox, oy, r) => { const dx = ox - J.x, dy = (oy - J.y) / PROF, d = Math.hypot(dx, dy) || 1; return { x: ox + (dx / d) * r * M, y: oy + (dy / d) * r * M * PROF }; };
    const R = P.roca.a * M;
    for (const ob of rocas(p.x - R, p.y - R * PROF, p.x + R, p.y + R * PROF)) lista.push(desde(ob.x, ob.y, P.roca.lejos));
    for (const t of tapasDe(a.x, a.y, a.gr.tipo, rotasDe(a))) {
      if (t.forma === 'pila') continue;
      const [w, h, corre] = chocaDe(t), cx = t.x + corre, cy = t.y, ex = (cx - J.x) / w, ey = (cy - J.y) / h, n = Math.hypot(ex, ey) || 1;
      lista.push({ x: cx + (ex / n) * w * P.carpa, y: cy + (ey / n) * h * P.carpa });
    }
    let mejor = null, costo = 0;
    // (🔁 El reparo que ya tomó otro de los suyos —o al que va—, no: se escondían de a dos en el mismo lugar.)
    const otros = a.gente.filter((q) => q !== p && !q.muerto && q.pelea).flatMap((q) => [q.cubre, q.meta, q.oculto ? q : null]).filter(Boolean);
    const ocupado = (s) => otros.some((o) => Math.hypot(o.x - s.x, (o.y - s.y) / PROF) < (P.separa || 0) * M);
    // (🔁 Juez: primero lo que cuesta poco; mirar si una piedra lo tapa recorre toda la línea hasta ti.)
    for (const s of lista) {
      if (aTi(J, s.x, s.y, 0) < P.cerca) continue;
      const anda = Math.hypot(s.x - p.x, (s.y - p.y) / PROF) / M, acerca = Math.max(0, aTi(J, p.x, p.y, 0) - aTi(J, s.x, s.y, 0));
      let k = hasta ? anda : anda + acerca;
      if (hasta && aTi(J, s.x, s.y, 0) > hasta) continue;
      // (🏴 El que rodea: cada radián que le falta para estar de su costado cuenta como `flanco.peso` metros.)
      // (🔁 2026-11-30, Santi: "con tal de rodearme se van bastante lejos". Sólo reparos cerca de su fuego y de él.)
      if (p.lado && (lejosDe(s.x, s.y, a) > BA.flanco.radio * M || anda > BA.flanco.anda)) continue;
      if (p.lado) {
        const th = Math.atan2((s.y - J.y) / PROF, s.x - J.x), th0 = Math.atan2((a.y - J.y) / PROF, a.x - J.x);
        let dv = (th - th0) * p.lado;
        dv = Math.atan2(Math.sin(dv), Math.cos(dv));
        k += Math.max(0, BA.flanco.angulo - dv) * BA.flanco.peso;
      }
      if (anda > P.roca.a * 1.5 || (mejor && k >= costo)) continue;
      if (alcanza && !llega(J, p, s.x, s.y)) continue;
      if (acercar && aTi(J, s.x, s.y, 0) > aTi(J, p.x, p.y, 0) - acercar) continue;
      if (p.malo && Math.hypot(s.x - p.malo.x, s.y - p.malo.y) < 4) continue;
      if (ocupado(s)) continue;
      if (!pisa(s.x, s.y) || !tapado(J, s.x, s.y, P.agachado)) continue;
      mejor = s; costo = k;
    }
    return mejor;
  }
  /** Por dónde asomarse desde el reparo: a un costado (o ahí mismo, parado), donde lo veas y le llegue el tiro. */
  function asomo(p, J) {
    const c = p.cubre || p, dx = J.x - c.x, dy = (J.y - c.y) / PROF, d = Math.hypot(dx, dy) || 1;
    const px = -dy / d, py = dx / d;
    for (const k of [0, 1, -1, 2, -2]) {
      const x = c.x + px * k * P.asoma * M, y = c.y + py * k * P.asoma * M * PROF;
      if (k && !pisa(x, y)) continue;
      if (tapado(J, x, y, P.pecho) || !llega(J, p, x, y)) continue;
      return { x, y };
    }
    return null;
  }
  /** Camina (corriendo) hacia (x, y) esquivando lo que no se pisa; true cuando llegó. */
  /**
   * 🧨 ESCAPAR DEL CARTUCHO (2026-12-04) *(Santi: "seguí con lo de huír del cartucho")*: el que ve uno prendido que lo
   * alcanzaría deja lo que hacía —pelear, mirar, ir a avisar— y corre a donde no llega (world/huida.js: lejos, sin
   * pasar al lado). Cuando estalla, el tiro hace lo suyo (`oirTiro`); el bandido que no peleaba vuelve a su lugar.
   */
  function escaparDe(a, p, dt) {
    // (🐛 Juez: los que duermen en las carpas no lo ven: se despiertan con la explosión.)
    if (p.noqueado > 0 || !aLaVista(a)) return;
    const c = cartuchoDe(cartuchos(), p, radioCartucho, M, PROF);
    if (!c) {
      olvidar(p);
      if (p.escape) { p.escape = null; p.camina = false; p.oculto = false; if (a.gr.bandidos && !p.pelea && !p.huye) p.vuelve = true; }
      return;
    }
    // (🔁 Jueces: tarda en darse cuenta; todos corren igual —`huida.corre`—; al llegar, agachado y de espaldas si quedó
    // cerca —`oculto`: agachado para la explosión, como el resto—.)
    // (Ocupado: peleando a la vista o apuntándote.)
    if (!reacciona(p, dt, a.gr.bandidos ? 'bandido' : 'civil', false, c, !!p.pelea && (p.apunta > 0 || !p.oculto), undefined, PROF, M)) return;
    const r = pasoDeEscape(p, c, dt, { radio: radioCartucho, M, PROF, pisa, vel: huida().corre, mover: (q, x, y, t) => ir(q, x, y, t, huida().corre / P.velocidad) });
    p.oculto = r === 'agachado'; p.camina = r === 'corre';
    if (!p.camina) p.mira = miraAlEsperar(p, c, p.oculto, PROF);
  }
  function ir(p, x, y, dt, rapido = 1) {
    const dx = x - p.x, dy = (y - p.y) / PROF, d = Math.hypot(dx, dy);
    const paso = P.velocidad * rapido * M * dt;
    if (d <= paso) { p.x = x; p.y = y; p.camina = false; return true; }
    const th0 = Math.atan2(dy, dx);
    p.camina = true;
    // (🔁 Hasta de costado y un poco para atrás: así rodea la carpa o la piedra que tiene adelante. Con 1,5 como máximo
    // se quedaba trabado contra el frente de la carpa, delante de ella, creyendo que había llegado.)
    for (const giro of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5]) {
      const th = th0 + giro, nx = p.x + Math.cos(th) * paso, ny = p.y + Math.sin(th) * paso * PROF;
      if (!pisa(nx, ny)) continue;
      p.x = nx; p.y = ny; p.fase += paso; p.mira = Math.atan2(Math.sin(th) * PROF, Math.cos(th));
      return false;
    }
    // (Trabado: se queda ahí.)
    p.camina = false;
    p.trabado = true;
    return true;
  }
  /** Te apunta y, pasado lo que tarda su arma, te tira (si le llega). */
  // (`panico`: a quemarropa —world/manoAMano.js—: apunta lo mínimo de su arma y tira más sucio.)
  function apuntarYTirar(p, J, dt, panico = false) {
    const A = ARMAS_GUARDIA[p.arma], c = pechoDe(p);
    p.mira = Math.atan2(J.pecho - c.y, J.x - c.x);
    if (p.balas <= 0 || p.recarga > 0) return;
    if (aTi(J, p.x, p.y, altoDe(p)) * M > alcanceDe(p.arma)) { p.apunta = 0; return; }
    p.apunta += dt;
    const tarda = panico ? mano.panico.espera(p, A) : A.apuntar * P.apuntar;
    if (p.apunta < tarda) return;
    p.apunta = panico ? 0 : A.apuntar * P.apuntar - (A.rafagaPausa ?? 0.6);
    if (panico) mano.panico.tiro(p, A);
    p.balas -= 1; p.tiros += 1;
    soltar(c, p.mira, p.arma, { aPie: true, punteria: (P.punteria[p.arma] ?? 0.06) + (panico ? mano.panico.abre(A) : 0), pies: { x: p.x, y: p.y } });
  }
  /** 🏃 Si es de los que te van a buscar, estás a menos de `avanza.carga` metros, no le llega el tiro y tiene todas: sale. */
  function sale(p, J, A) {
    if (!p.avanza || p.balas < A.cargador || p.recarga > 0) return false;
    if (aTi(J, p.x, p.y, 0) > P.avanza.carga || llega(J, p, p.x, p.y)) return false;
    p.plan = 'carga'; p.t = 0; p.tiros = 0; p.oculto = false; p.meta = null; p.salioDe = aTi(J, p.x, p.y, 0);
    // (Ya sabe dónde estás: el primer tiro sale rápido.)
    p.apunta = A.apuntar * P.apuntar - P.primerTiro;
    return true;
  }
  /**
   * 🧨 Si el que lleva la dinamita te la tira ahora: después de `espera` segundos peleando, si estás entre `cerca` y
   * `lejos` metros y ninguno de los suyos está donde caería.
   */
  // (`yendo`: también si estás más lejos, hasta `acerca` metros: sale a buscarte.)
  function quiereDinamita(a, p, J, yendo = false) {
    const D = BA && BA.dinamita;
    if (!p.dinamita || !D || !tirarDinamita || p.peleaT < D.espera) return false;
    const d = aTi(J, p.x, p.y, 0);
    if (d < D.cerca || d > (yendo ? D.acerca : D.lejos)) return false;
    return !vivos(a).some((q) => q !== p && lejosDe(J.x, J.y, q) / M < 6);
  }
  const recargar = (p) => { if (p.recarga <= 0 && p.balas < ARMAS_GUARDIA[p.arma].cargador) p.recarga = p.recargaTotal = ARMAS_GUARDIA[p.arma].recarga; };
  const entreDos = ([a, b]) => a + Math.random() * (b - a);

  /**
   * 🔫 Uno que pelea: reacciona, va a cubrirse, escondido (agachado) recarga y espera, se asoma, te tira su ráfaga y
   * vuelve. Sin reparo, te tira parado (y recarga ahí). Si te alejas más de `suelta` metros, deja de pelear y se va.
   * 🏃 EL DE ESCOPETA TE VA A BUSCAR (2026-11-28, Santi: "no deberían ir con el pecho al viento sino escabullendose y si
   * estás suficientemente cerca sale a buscarte corriendo (siempre con las dos balas cargadas) y te tira"): si desde su
   * reparo no te alcanza, salta a otro reparo más cerca tuyo (`avanza.salto` metros por lo menos); y si estás a menos de
   * `avanza.carga` metros y tiene el arma cargada entera, sale corriendo hacia ti, te tira las dos y vuelve a cubrirse.
   */
  function pelear(a, p, J, dt) {
    const A = ARMAS_GUARDIA[p.arma];
    p.t = (p.t || 0) + (p.plan === 'reaccion' ? -dt : dt);
    p.peleaT = (p.peleaT || 0) + dt;
    // (Quieto, salvo que en este cuadro camine: lo pone `ir`.)
    p.camina = false;
    // 🔪 (Un golpe de frente lo dejó aturdido: ni tira ni se mueve un momento.)
    if (p.aturdido > 0) { p.aturdido -= dt; return; }
    // 🥊 (Le estás encima —world/manoAMano.js, el del tren—: sin balas te pega; con balas, pánico: se planta y te tira ya.
    // La dinamita que estaba prendiendo, no: te la tiraría encima de los dos.)
    if (mano && mano.quemarropa(p, J)) {
      mano.recargar(p, A, dt);
      if (mano.sinBalas(p)) { mano.pegar(p, J, dt); return; }
      p.oculto = false;
      if (p.plan !== 'asomado' && p.plan !== 'abierto' && p.plan !== 'carga') { p.plan = 'abierto'; p.t = 0; p.tiros = 0; p.apunta = 0; }
      mano.panico.entra(p);
      apuntarYTirar(p, J, dt, true);
      return;
    } else if (mano && (p.manoT > 0 || p.enPanico)) mano.soltar(p);
    if (p.recarga > 0 && (p.plan === 'escondido' || p.plan === 'abierto')) { p.recarga -= dt; if (p.recarga <= 0) p.balas = A.cargador; }
    // (🏴 Los bandidos no se van: vuelven a su lugar —ver `actualizar`—.)
    if (aTi(J, p.x, p.y, 0) > P.suelta) { p.pelea = false; p.oculto = false; if (a.gr.bandidos) p.vuelve = true; return; }
    // 🧨 El que lleva la dinamita: la enciende parado y, a los `prende` segundos, te la tira.
    if (p.plan === 'dinamita') {
      p.mira = Math.atan2(J.y - p.y, J.x - p.x); p.camina = false; p.oculto = false;
      if (p.t < BA.dinamita.prende) return;
      p.dinamita = 0;
      if (tirarDinamita) tirarDinamita({ x: p.x, y: p.y }, { x: J.x, y: J.y }, BA.dinamita.prende);
      decir(TC.acampados[a.gr.tipo].dinamita, 2.5);
      p.plan = 'cubrirse'; p.meta = null; p.cubre = null;
      return;
    }
    // (🔁 Desde su reparo casi nunca estaba a tiro de dinamita —llega a 8,8 m—: si estás más lejos, hasta `acerca`
    // metros, sale corriendo hacia ti hasta tenerte a tiro, o `max` segundos.)
    if (p.plan === 'acercaDinamita') {
      p.oculto = false;
      const d = aTi(J, p.x, p.y, 0);
      if (d <= BA.dinamita.lejos - 1 || p.t > BA.dinamita.max) {
        if (d <= BA.dinamita.lejos && quiereDinamita(a, p, J)) { p.plan = 'dinamita'; p.t = 0; audio.play('fuse'); }
        else { p.plan = 'cubrirse'; p.meta = null; p.cubre = null; p.peleaT = 0; }
        return;
      }
      p.trabado = false;
      ir(p, J.x, J.y, dt, P.avanza.rapido);
      if (p.trabado) { p.plan = 'cubrirse'; p.meta = null; p.cubre = null; p.peleaT = 0; }
      return;
    }
    if ((p.plan === 'escondido' || p.plan === 'abierto') && quiereDinamita(a, p, J, true)) {
      if (aTi(J, p.x, p.y, 0) > BA.dinamita.lejos) { p.plan = 'acercaDinamita'; p.t = 0; p.oculto = false; return; }
      p.plan = 'dinamita'; p.t = 0; p.oculto = false; audio.play('fuse'); return;
    }
    if (p.plan === 'reaccion') { p.mira = Math.atan2(J.y - p.y, J.x - p.x); if (p.t <= 0) { p.plan = 'cubrirse'; p.meta = null; } return; }
    if (p.plan === 'cubrirse') {
      if (!p.meta) {
        // (El reparo que tenía, si todavía lo tapa; si no, otro.)
        const viejo = p.cubre && tapado(J, p.cubre.x, p.cubre.y, P.agachado) ? p.cubre : null;
        p.meta = viejo || reparo(a, p, J);
        if (!p.meta) { p.plan = 'abierto'; p.t = 0; p.tiros = 0; p.apunta = 0; p.oculto = false; return; }
        p.cubre = p.meta; p.oculto = false;
      }
      p.trabado = false;
      if (!ir(p, p.meta.x, p.meta.y, dt)) return;
      // (🔁 Juez: trabado lejos del reparo, se agachaba al descubierto y volvía a elegir el mismo, para siempre. Ese
      // reparo queda descartado y te tira desde ahí.)
      if (p.trabado) { p.malo = p.meta; p.cubre = null; p.meta = null; p.plan = 'abierto'; p.t = 0; p.tiros = 0; p.apunta = 0; p.oculto = false; return; }
      p.plan = 'escondido'; p.oculto = true; p.t = 0; p.espera = entreDos(P.escondido) + (p.heridoEspera || 0); p.heridoEspera = 0;
      p.mira = Math.atan2(J.y - p.y, J.x - p.x);
      recargar(p);
      return;
    }
    if (p.plan === 'escondido') {
      p.mira = Math.atan2(J.y - p.y, J.x - p.x);
      // (Cada tanto mira si todavía lo tapa: si lo flanqueaste, se va a otro reparo.)
      if ((p.chequeo = (p.chequeo || 0) - dt) <= 0) {
        p.chequeo = 0.3;
        if (!tapado(J, p.x, p.y, P.agachado)) { p.plan = 'cubrirse'; p.meta = null; p.cubre = null; return; }
      }
      recargar(p);
      if (p.t < p.espera || p.balas <= 0 || (p.recarga > 0 && p.balas < P.rafaga)) return;
      const m = asomo(p, J);
      if (!m) {
        p.t = p.espera - 0.5;
        if (sale(p, J, A)) return;
        // (🔫 Desde acá no te alcanza —la escopeta llega cerca—: al rato busca otro reparo desde donde sí.)
        if ((p.sinTiro = (p.sinTiro || 0) + 1) >= P.sinTiro) {
          p.sinTiro = 0;
          // (🏃 El de escopeta: si no hay uno desde donde te alcance, uno más cerca tuyo, escabulléndose.)
          const s = reparo(a, p, J, true) || (p.avanza ? reparo(a, p, J, false, P.avanza.salto) : null);
          if (s) { p.plan = 'cubrirse'; p.meta = s; p.cubre = s; p.oculto = false; }
        }
        return;
      }
      p.sinTiro = 0;
      p.plan = 'asomado'; p.meta = m; p.oculto = false; p.recarga = 0; p.t = 0; p.tiros = 0;
      // (Apuntaba escondido: sabe dónde estás.)
      p.apunta = A.apuntar * P.apuntar - P.primerTiro;
      return;
    }
    if (p.plan === 'asomado') {
      // (Mientras va al costado no cuenta el tiempo asomado.)
      if (p.x !== p.meta.x || p.y !== p.meta.y) { if (!ir(p, p.meta.x, p.meta.y, dt)) { p.t = 0; return; } }
      if ((p.chequeo = (p.chequeo || 0) - dt) <= 0) { p.chequeo = 0.3; p.limpio = !tapado(J, p.x, p.y, P.pecho); }
      if (p.balas <= 0 || p.tiros >= P.rafaga || p.t > P.asomadoMax || p.limpio === false) { p.plan = 'cubrirse'; p.meta = null; p.limpio = null; return; }
      apuntarYTirar(p, J, dt);
      return;
    }
    if (p.plan === 'carga') {
      // 🏃 Corre hacia ti; cuando le llega el tiro, se para, te tira las dos y vuelve a cubrirse.
      p.oculto = false;
      const cerca = aTi(J, p.x, p.y, P.pecho) * M <= alcanceDe(p.arma) * P.avanza.llega;
      if (!cerca && p.tiros === 0 && p.t < P.avanza.max) { p.trabado = false; ir(p, J.x, J.y, dt, P.avanza.rapido); if (!p.trabado) return; }
      p.camina = false;
      if (p.balas <= 0 || p.recarga > 0 || p.t > P.avanza.max + 2) {
        // (🔁 2026-11-28, Santi: "quiero que busque el reparo más cercano en vez de volver a la carpa, siempre que avance
        // hacia el jugador". El más cerca de él entre los que quedan más cerca tuyo —`avanza.salto` metros por lo
        // menos— que donde salió a buscarte; si no hay ninguno, el de siempre.)
        const s = reparo(a, p, J, false, 0, p.salioDe - P.avanza.salto);
        p.plan = 'cubrirse'; p.meta = s; p.cubre = s;
        return;
      }
      apuntarYTirar(p, J, dt);
      return;
    }
    // (Al descubierto: tira parado; sin balas, recarga ahí. Cada tanto busca de nuevo dónde cubrirse.)
    if (sale(p, J, A)) return;
    if (p.balas <= 0) recargar(p);
    apuntarYTirar(p, J, dt);
    if (p.t > P.buscaReparo) { p.t = 0; const s = reparo(a, p, J); if (s) { p.plan = 'cubrirse'; p.meta = s; p.cubre = s; } }
  }

  /** ⛺ Las carpas cerca de ese rectángulo (el de un tramo de bala): [[x, y] de la base], o null si ninguna. */
  /** 🛡️ Las coberturas bajas de los campamentos cerca de (x, y): { x, y, r } (los barriles y las cajas; ver `ARMADO`). */
  function bajasCerca(x, y, lejos) {
    const out = [];
    for (const t of todasLasTapas()) if (t.forma === 'baja' && Math.abs(t.x - x) < lejos + t.r && Math.abs(t.y - y) < lejos + t.r) out.push(t);
    return out;
  }
  function carpasCerca(x0, y0, x1, y1) {
    const out = [];
    for (const t of todasLasTapas()) {
      if (t.forma === 'pila') continue;
      const [i, d, H] = t.forma === 'carreta' ? CARRETA.caja : t.forma === 'baja' ? [-t.r, t.r, t.alto] : [-P.carpaDibujo[0], P.carpaDibujo[0], P.carpaDibujo[1]];
      if (t.x + d >= x0 && t.x + i <= x1 && t.y + CARRETA.hondo >= y0 && t.y - H <= y1) out.push(t);
    }
    return out.length ? out : null;
  }
  /**
   * ⛺ Si la bala, en (x, y) de la pantalla y a `alto` unidades del suelo (la altura del pecho), choca con una de esas
   * carpas: cae sobre su dibujo (el frente, un triángulo), como las piedras, y ya pasó el frente (lo que tiene debajo, en
   * el suelo, no está delante de la carpa). 🔁 Sólo con el dibujo, el que estaba parado delante de la carpa quedaba
   * "tapado" por ella: su pecho caía sobre el triángulo. Sólo con el suelo, veías a uno asomado por encima de la carpa y
   * tu bala chocaba igual.
   */
  // (🛞 La carreta, igual: su dibujo es una caja —`CARRETA.caja`— y tapa hasta `CARRETA.hondo` delante de su apoyo.)
  function carpaEn(lista, x, y, alto) {
    const [W, H] = P.carpaDibujo;
    for (const t of lista) {
      const arriba = t.y - y;
      if (t.forma === 'carreta') {
        const [i, d, HC] = CARRETA.caja;
        if (arriba >= 0 && arriba <= HC && y + alto <= t.y + CARRETA.hondo && x >= t.x + i && x <= t.x + d) return true;
        continue;
      }
      // (🛡️ El barril y la caja: su frente, bajo. Lo que va más alto le pasa por encima.)
      if (t.forma === 'baja') {
        if (arriba >= 0 && arriba <= t.alto && y + alto <= t.y + t.r * 0.5 && Math.abs(x - t.x) <= t.r) return true;
        continue;
      }
      if (arriba < 0 || arriba > H || y + alto > t.y + 1) continue;
      if (Math.abs(x - t.x) <= W * (1 - arriba / H)) return true;
    }
    return false;
  }

  /** 🔊 Un tiro en (x, y): cerca, se paran a mirar; al lado de uno de ellos, escapan. */
  function oirTiro(x, y) {
    for (const a of activos()) {
      if (a.abandonado || a.huyen) continue;
      if (lejosDe(x, y, a) > C.oye * M) continue;
      // 🏴 (Los bandidos: un tiro a menos de `pelea.suelta` metros, y salen a pelear —despiertos, si dormían—.)
      if (a.gr.bandidos) { if (lejosDe(x, y, a) < P.suelta * M) { a.despiertos = true; a.comoDesperto = 'tiro'; espantar(a); } continue; }
      a.alerta = 8;
      if (deNoche() && !a.despiertos) { a.despiertos = true; a.comoDesperto = 'tiro'; }
      // (🛞 Los colonos: un tiro a menos de `rinde` metros —o cualquiera, si el padre se plantó— y se rinden.)
      const B = C[a.gr.tipo];
      if (B.alTirar === 'rendirse' && (a.firme || lejosDe(x, y, a) < B.rinde * M)) { rendirse(a); continue; }
      if (vivos(a).some((p) => lejosDe(x, y, p) < C.huyen * M)) espantar(a);
    }
  }
  /**
   * 🐎 Le silbaste al caballo en (x, y): los bandidos a menos de `metros` lo oyen, les sube la sospecha de golpe y se
   * dan vuelta a mirar (ver `vigilar`: si después te ven, se llena). Los colonos y los buscadores, no.
   */
  function oirSilbido(x, y, metros, cuanto) {
    for (const a of activos()) {
      if (a.abandonado || a.huyen || a.avisado || !a.gr.bandidos) continue;
      for (const p of vivos(a)) {
        if (p.pelea || lejosDe(x, y, p) > metros * M) continue;
        p.sosp = Math.min(0.95, Math.max(p.sosp + cuanto, BA.sentidos.mira + 0.05));
        p.sospMem = BA.sentidos.memoria;
        p.mira = Math.atan2(y - p.y, x - p.x);
      }
    }
  }
  /** 💥 Donde cae una bala tuya (la que no le pegó a nadie): si cae al lado de uno de ellos, escapan. */
  function caeBala(x, y) {
    for (const a of activos()) {
      if (a.abandonado || a.huyen || !aLaVista(a)) continue;
      if (vivos(a).some((p) => lejosDe(x, y, p) < C.huyen * M)) { a.alerta = 8; espantar(a); }
    }
  }

  /** 🌙 El de guardia de los bandidos, de noche con los demás durmiendo: se lo ve aunque al campamento no. */
  const guardiaSuelto = (a) => a.gr.bandidos && deNoche() && !a.despiertos && !a.abandonado && !a.huyen;
  /** Los que se ven (y a los que se les puede pegar). */
  // (🚶 El testigo que va a avisar se ve —y se le puede tirar— aunque el campamento duerma.)
  const visibles = (a) => (aLaVista(a) ? vivos(a) : vivos(a).filter((p) => (p.guardia && guardiaSuelto(a)) || (p.mensajero && p.camina)));
  /** La columna de una persona (world/cuerpos.js): sentada tranquila; de pie, alerta o despierta. */
  const sentado = (a) => !deNoche() && !a.alerta && !a.huyen && !a.robados && !a.rendidos;
  // (🐎 El que se va a caballo: la columna del jinete, sobre la silla —como los de la ley—.)
  const columna = (a, p) => p.mensajero && p.camina && p.aCaballo ? columnaMontado(p.x, p.y - 10.5, K, M) : columnaDe(p.x, p.y, p.noqueado > 0 ? 'agachado' : p.pelea ? (p.oculto ? 'agachado' : 'pie') : sentado(a) ? 'sentado' : 'pie', K, M);

  /**
   * 🔫 Una bala de (x0, y0) a (x1, y1): si le pega a alguien devuelve true (la bala se queda ahí). Al que no tiene arma
   * lo mata, como a un pasajero del tren; al armado le saca lo del tren según la zona (`golpe`: ver `danioEnColumna`).
   */
  function bala(x0, y0, x1, y1, golpe = { deJugador: true }) {
    let mejor = null;
    for (const a of activos()) {
      for (const p of visibles(a)) {
        const t = tocaCuerpo(x0, y0, x1, y1, columna(a, p));
        if (t !== null && (!mejor || t < mejor.t)) mejor = { t, a, p };
      }
    }
    // (La que no le pega a nadie igual los asusta donde cae: ver `caeBala`, que la llama campoScene.)
    if (!mejor) return false;
    const { a, p } = mejor;
    // 🛡️ (La cobertura baja delante: la bala se queda en ella —'tapa'—. Igual los asusta.)
    const dano = danioEnColumna(golpe, columna(a, p), 'guardia');
    if (dano.tapada) { espantar(a); return 'tapa'; }
    return golpearA(a, p, dano.puntos);
  }

  /**
   * 🧨 LO QUE ROMPE LA EXPLOSIÓN EN (x, y): las carpas, los barriles, las cajas y la carreta de los colonos que quedan a
   * menos de `radio` (más su medio ancho). Queda guardado (ver `rotasDe`). Los que dormían en una carpa que voló, mueren
   * ahí (cada uno duerme en la carpa `i % carpas`); los otros se despiertan con el ruido (`oirTiro`). Devuelve los
   * pedazos que quedan tirados —[{ tipo: 'carpa' | 'barril' | 'caja', x, y }]—; la carreta queda como pila (`lugares`).
   */
  function romper(x, y, radio) {
    const pedazos = [], lejos = (t, w) => Math.hypot(t.x - x, (t.y - y) / PROF) < radio + w;
    for (const a of activos()) {
      const G = guardadoDe(a.id), Pp = G.paradas[a.clave] || (G.paradas[a.clave] = { charlo: false, vendio: 0, oroTomado: false });
      // (🔁 Juez: durmiendo de verdad —no abandonado, ni despierto—: antes, en uno abandonado, contaba como dormidos a
      // los que ya habían escapado. Y se anota: la explosión que viene después no les pega a los de las carpas enteras,
      // aunque al morir uno el campamento se despierte.)
      const AR = armadoDe(a.gr.tipo), durmiendo = deNoche() && !a.abandonado && !a.despiertos && !a.robados && !a.rendidos && !a.huyen;
      a.dormiaAlVolar = durmiendo;
      for (const t of tapasDe(a.x, a.y, a.gr.tipo, rotasDe(a))) {
        if (t.forma === 'pila') continue;
        const w = t.forma === 'carreta' ? CARRETA.choca[0] : t.forma === 'baja' ? t.r : CARPA_CHOCA[0];
        if (!lejos(t, w)) continue;
        // (🦌 La de los cazadores, como la de los bandidos: rota sólo esta parada.)
        if (t.forma === 'carreta' && !a.gr.bandidos && !a.gr.vuelven) { G.carretaRota = true; continue; }
        if (t.forma === 'carreta') { (Pp.rotas || (Pp.rotas = [])).push('carreta'); continue; }
        (Pp.rotas || (Pp.rotas = [])).push(t.clave);
        pedazos.push({ tipo: t.forma === 'carpa' ? 'carpa' : t.cosa, x: t.x, y: t.y });
        // (Quedan tendidos donde estaba la carpa, no junto al fuego.)
        if (t.forma === 'carpa' && durmiendo) for (const p of vivos(a)) {
          if (p.i % AR.carpas.length !== t.i || (p.guardia && a.gr.bandidos)) continue;
          p.x = t.x + (hash(a.id + p.i, 7) - 0.5) * CARPA_CHOCA[0] * 1.2; p.y = t.y + (hash(a.id + p.i, 8) - 0.5) * CARPA_CHOCA[1];
          golpearA(a, p, 100);
        }
      }
    }
    // (🛞 La carreta que dejaron los colonos al irse, también.)
    for (const r of restos()) {
      const G = guardadoDe(r.gr.id), AR = armadoDe(r.gr.tipo);
      if (!G.carretaRota && lejos({ x: r.x + AR.carreta[0], y: r.y + AR.carreta[1] }, CARRETA.choca[0])) G.carretaRota = true;
    }
    return pedazos;
  }

  /** 🧨 La explosión en (x, y): a cada uno, `danio(x, y, agachado)` (los puntos, ya con la distancia y la cobertura). */
  function explosion(x, y, danio) {
    for (const a of activos()) {
      const dormia = a.dormiaAlVolar;
      a.dormiaAlVolar = false;
      // (🏴 Al de guardia, también: está afuera, despierto.)
      const lista = dormia ? vivos(a).filter((p) => p.guardia && a.gr.bandidos) : visibles(a);
      // (🔁 Juez: sentado no cuenta como agachado —contra la bala tampoco: la misma regla—.)
      for (const p of lista) { const puntos = danio(p.x, p.y, !!p.oculto); if (puntos > 0) golpearA(a, p, puntos); }
      if (lejosDe(x, y, a) < C.oye * M) { a.alerta = 8; if (deNoche() && !a.despiertos) { a.despiertos = true; a.comoDesperto = 'tiro'; } }
    }
  }

  /** Lo que le hace un golpe de `puntos` a `p`, del campamento `a`: al armado le saca vida; al otro lo mata. */
  // 🔪 `callado`: el cuchillo —no hubo tiro—. Con los demás dormidos, nadie se entera: ni se despiertan ni hay testigo.
  function golpearA(a, p, puntos, callado = false) {
    const G = guardadoDe(a.id), Gm = g();
    const nadieVe = callado && deNoche() && !a.despiertos;
    if (p.arma) {
      p.vida -= puntos;
      if (p.vida > 0) {
        // (Herido: si no peleaba, ahora sí; si peleaba, a cubrirse ya, y espera más antes de asomarse.)
        espantar(a);
        if (p.pelea && p.plan !== 'reaccion') { p.plan = 'cubrirse'; p.meta = null; p.heridoEspera = P.herido; }
        return true;
      }
    }
    p.muerto = true;
    // 🧨 (Si estaba prendiendo la dinamita, se le cae a los pies con lo que le queda de mecha. Es suya, no tuya *(Santi,
    // 2026-12-04: "del que la tenía en la mano")*: lo que haga no te lo cobran ni te lo pagan.)
    if (p.plan === 'dinamita' && tirarDinamita && BA && BA.dinamita) { tirarDinamita({ x: p.x, y: p.y }, { x: p.x + 1, y: p.y + 1 }, p.t || 0); p.plan = null; }
    G.muertos.push({ clave: a.clave, i: p.i, x: p.x, y: p.y });
    // 🏴 Un bandido: fama; ni recompensa —nadie va a la ley— ni honor —son bandidos—.
    if (a.gr.bandidos) {
      const f = BA.cuentas.matar.fama;
      if (f) subirFama(Gm, f, { conRecompensa: false });
      decir(TC.acampados[a.gr.tipo].mataste(TC.carreta.cuentas({ recompensa: 0, fama: f, honor: 0, testigo: true })), 4);
      if (!nadieVe) espantar(a);
      return true;
    }
    // 🧾 Un civil muerto: el honor baja siempre; si quedó otro vivo, te vio.
    const testigo = !nadieVe && vivos(a).length > 0;
    Gm.honor = (Gm.honor || 0) + matar.honor;
    // (⚖️ Los alguaciles: con un testigo vivo, cuando llega al pueblo —🚶 a pie, ver `avisar`—; si no quedó nadie, mañana.)
    // (💰 La recompensa y la fama, cuando llegue la noticia: si callas al testigo, no suben.)
    if (testigo) avisar(a, p.x, p.y, { recompensa: matar.recompensa, fama: matar.fama }); else crimen(p.x, p.y, { testigo: false });
    decir(TC.acampados[a.gr.tipo].mataste(testigo ? cuentasAviso(matar.recompensa, matar.fama, matar.honor) : TC.carreta.cuentas({ recompensa: 0, fama: 0, honor: matar.honor, testigo })), 4.5);
    if (!nadieVe) espantar(a);
    return true;
  }

  /**
   * 🔪 CUERPO A CUERPO (2026-12-03) *(Santi: "hacé el ataque cuerpo a cuerpo tal cual está en el tren, con el cuchillo y
   * el culatazo")*: los que se ven a `alcance` metros de los pies (x, pies), para el golpe de campoScene (las reglas del
   * tren están allá). `atento`: peleando o avisándote —de frente o de espaldas, es un forcejeo—. `civil`: sin arma, como
   * un pasajero del tren. `indefenso`: desmayado, o con las manos arriba.
   */
  function aMano(x, pies, alcance) {
    const out = [];
    for (const a of activos()) {
      for (const p of visibles(a)) {
        if (p.mensajero && p.aCaballo && p.camina) continue;   // (a caballo no se le llega)
        if (lejosDe(x, pies, p) / M > alcance) continue;
        out.push({ x: p.x, y: p.y, mira: p.mira, civil: !p.arma, atento: !!p.pelea || !!a.avisado, indefenso: p.noqueado > 0 || !!a.rendidos || !!a.robados,
          matar: () => golpearA(a, p, 1000, true),
          noquear: (dura) => noquear(a, p, dura),
          golpear: (puntos, aturde) => { golpearA(a, p, puntos); if (!p.muerto) { if (mano) mano.aturdir(p, aturde); else p.aturdido = aturde; } },
          empujar: (ang) => mano && mano.empujar(p, ang, pisa) });
      }
    }
    return out;
  }
  /** 🔪 El culatazo por la espalda: tirado `dura` segundos. Si los demás no duermen, lo vieron: a pelear. */
  function noquear(a, p, dura) {
    p.noqueado = dura; p.camina = false; p.pelea = false; p.plan = null; p.sosp = 0;
    const nadieVe = deNoche() && !a.despiertos;
    if (!nadieVe && vivos(a).some((q) => q !== p && !(q.noqueado > 0))) { espantar(a); decir(TC.mano.noqueasteVisto, 3); return; }
    decir(TC.mano.noqueaste, 3);
  }
  /** 🔪 Se despierta: da la alarma —el campamento entero, a pelear (o a escapar, los que no pelean)—. */
  function despertarDelNoqueo(a, p) {
    p.noqueado = 0;
    a.alerta = 8;
    if (deNoche() && !a.despiertos) { a.despiertos = true; a.comoDesperto = 'tiro'; }
    audio.play('cock');
    if (lejosDe(yo().x, yo().y, a) < C.oye * M) decir(TC.mano.despierta, 3);
    espantar(a);
  }

  /** ⛺ El campamento al lado tuyo (a `cerca` metros del fuego), para el [E]. */
  function cerca(j) {
    // (🔫 Con uno peleando, no hay charla ni lata: te están tirando.)
    // (🏴 `cuerpoAqui`: el bandido muerto que tienes al lado, sin registrar: [E] lo registra.)
    for (const a of activos()) {
      if (vivos(a).some((p) => p.pelea)) continue;
      a.cuerpoAqui = a.gr.bandidos ? cuerpoCerca(a, j) : null;
      // (🏴 Con los bandidos despiertos y vivos no hay nada que hacer en su fuego: no se ofrece el [E].)
      const conBandidos = a.gr.bandidos && !a.abandonado && vivos(a).length && !(deNoche() && !a.despiertos);
      if (a.cuerpoAqui || (!conBandidos && lejosDe(j.x, j.y, a) < C.cerca * M)) return a;
    }
    return null;
  }
  /** 🏴 El muerto de `a` a menos de 2 m de `j` que todavía no registraste. */
  function cuerpoCerca(a, j) {
    const G = guardadoDe(a.id);
    let mejor = null, dm = 2 * M;
    for (const p of a.gente) {
      if (!p.muerto) continue;
      const m = G.muertos.find((q) => q.clave === a.clave && q.i === p.i);
      if (!m || m.registrado) continue;
      const d = lejosDe(j.x, j.y, p);
      if (d < dm) { mejor = p; dm = d; }
    }
    return mejor;
  }
  /** 🏴 Registrar el cuerpo: lo del bolsillo (`bolsillo`) y, si no llegó a tirarla, la dinamita. */
  function registrar(a, p) {
    const G = guardadoDe(a.id), m = G.muertos.find((q) => q.clave === a.clave && q.i === p.i), T = TC.acampados[a.gr.tipo];
    if (!m || m.registrado) return;
    m.registrado = true;
    const plata = entre(BA.bolsillo, hash(a.id + a.clave, 60 + p.i));
    g().money += plata;
    const dinamita = p.dinamita > 0 && darDinamita();
    if (dinamita) p.dinamita = 0;
    audio.play('loot');
    decir(T.registraste(plata, dinamita), 3.5);
  }
  /** 🏴 Lo que tiene el campamento de bandidos `a`: la plata y los bultos (siempre lo mismo para la misma banda y vez). */
  function botinDe(a) {
    const G = guardadoDe(a.id), vez = a.gr.fija ? G.botinVez || 0 : 0, k = a.id + a.clave + '|' + vez;
    return {
      clave: a.clave + '|' + vez,
      plata: entre(a.gr.oro, hash(k, 3)),
      bultos: BA.botin[a.gr.tipo].bultos.map((id, i) => ({ id, valor: entre(BA.botin.valor[id], hash(k, 30 + i)) })),
    };
  }
  /**
   * 🏴 [E] en el fuego de los bandidos: dormidos o sin nadie, llevarte la plata y los bultos que te quepan (cada uno, una
   * vez). Robarles da fama la primera vez (`cuentas.robar`): se corre la voz.
   */
  function usarBandidos(a) {
    const T = TC.acampados[a.gr.tipo], G = guardadoDe(a.id), B = botinDe(a);
    const tomados = G.botines || (G.botines = {}), t = tomados[B.clave] || (tomados[B.clave] = {});
    const dormidos = deNoche() && !a.despiertos && !a.huyen && !a.abandonado && vivos(a).length;
    if (!dormidos && !a.abandonado && vivos(a).length) { menu.abrir(T.titulo, [{ id: 'irse', texto: T.opciones.irse }], () => false, T.cerca); return; }
    const opciones = () => [
      ...(t.plata ? [] : [{ id: 'plata', texto: T.opciones.plata(B.plata) }]),
      ...B.bultos.filter((b) => !t[b.id]).map((b) => ({ id: b.id, texto: T.opciones.bulto(T.bultos[b.id], b.valor) })),
      { id: 'irse', texto: T.opciones.irse },
    ];
    const cuerpo = () => (opciones().length > 1 ? (dormidos ? T.dormidos : T.abandonado) : T.vacio);
    const cobrar = (que) => {
      const Gm = g();
      let fama = 0;
      if (!t.fama) { t.fama = true; fama = BA.cuentas.robar.fama; if (fama) subirFama(Gm, fama, { conRecompensa: false }); }
      if (a.gr.fija && G.robadoDia == null) G.robadoDia = hoy();
      audio.play('loot');
      return T.tomaste(que, TC.carreta.cuentas({ recompensa: 0, fama, honor: 0, testigo: false }));
    };
    const responder = (id) => {
      if (id === 'irse') return false;
      let texto;
      if (id === 'plata' && !t.plata) { t.plata = true; g().money += B.plata; texto = cobrar(T.laPlata(B.plata)); }
      const b = B.bultos.find((x) => x.id === id);
      if (b && !t[b.id]) {
        const carga = estado().carga;
        if (!carga.bultos) carga.bultos = [];
        if (carga.bultos.length >= bultosMax) texto = T.sinLugar;
        else {
          t[b.id] = true;
          // (Frías: nadie va a denunciar lo que les robaste a unos bandidos.)
          carga.bultos.push({ id: b.id, nombre: T.nombres[b.id], nivel: 'comun', slots: 4, forma: [2, 2], dibujo: b.id === 'whisky' ? 'botellas' : b.id === 'polvora' ? 'barril' : 'cajon', valor: b.valor, caliente: false });
          texto = cobrar(T.bultos[b.id]);
        }
      }
      menu.abrir(T.titulo, opciones(), responder, texto ? texto + '\n' + cuerpo() : cuerpo());
      return true;
    };
    menu.abrir(T.titulo, opciones(), responder, cuerpo());
  }

  /** 🦌 El fardo de cueros de los cazadores: lo que vale (siempre lo mismo para la misma parada). */
  const fardoDe = (a) => entre(C[a.gr.tipo].fardo, hash(a.id + a.clave, 40));
  /** 🦌 Cargarte el fardo (al perista; `caliente` si te vieron): texto del cartel, o `T.sinLugar` si no te cabe. */
  function llevarFardo(a, Pp, caliente) {
    const T = TC.acampados[a.gr.tipo], carga = estado().carga;
    if (!carga) return T.sinLugar;
    if (!carga.bultos) carga.bultos = [];
    if (carga.bultos.length >= bultosMax) return T.sinLugar;
    Pp.fardoTomado = true;
    carga.bultos.push({ id: 'cueros', nombre: T.nombreFardo, nivel: 'comun', slots: 4, forma: [2, 2], dibujo: 'fardo', valor: fardoDe(a), caliente });
    return null;
  }
  /** 🦌 Lo que valen tus cueros y cuernos con los cazadores (lo del almacén por `cambio.cuero`, menos lo agujereado). */
  function cuerosQueTraes(B) {
    const carga = estado().carga;
    if (!carga || !caza) return { n: 0, valor: 0 };
    let n = carga.cuernos || 0, valor = (carga.cuernos || 0) * (caza.animales.berrendo.trofeo || 0);
    for (const [tipo, k] of Object.entries(carga.cueros || {})) { n += k; valor += k * caza.animales[tipo].cuero; }
    return { n, valor: Math.max(0, Math.round((valor - (carga.menos || 0)) * B.cambio.cuero)) };
  }

  /** La carne buena que llevas (porciones). */
  function carneQueLlevo() {
    const carga = estado().carga, dia = hoy();
    return carga ? carga.carne.filter((c) => c.vence >= dia).reduce((s, c) => s + c.n, 0) : 0;
  }
  function sacarCarne(n) {
    const carga = estado().carga, dia = hoy();
    // (Primero la que vence antes; la vencida no se vende, pero tampoco se tira acá.)
    for (const c of carga.carne.filter((c) => c.vence >= dia).sort((a, b) => a.vence - b.vence)) { const q = Math.min(n, c.n); c.n -= q; n -= q; if (!n) break; }
    carga.carne = carga.carne.filter((c) => c.n > 0);
  }

  /** 🍞 Lo que te llevas de comida al robarles (`robar.comida`: porciones secas, a la carga; ver `descargar` en campoScene). */
  function llevarComida(B) {
    const n = (B.robar && B.robar.comida) || 0, carga = estado().carga;
    if (n && carga) carga.comida = (carga.comida || 0) + n;
  }

  /**
   * 🦌 [E] con los cazadores despiertos: charlar, dónde hay caza, venderles cueros y carne, o robarles a punta de pistola
   * (la plata y el fardo; al darte vuelta, puede que te tiren). `Pp`: lo de esta parada.
   */
  function usarCazadores(a, T, B, G, Pp) {
    const cuentas = (o) => TC.carreta.cuentas(o);
    const opciones = () => {
      if (a.robados) return [{ id: 'irse', texto: T.opciones.irse }];
      const o = [{ id: 'charlar', texto: T.opciones.charlar }, { id: 'dato', texto: T.opciones.dato }];
      const cu = cuerosQueTraes(B);
      if (cu.n > 0) o.push({ id: 'cueros', texto: T.opciones.cueros(cu.n, cu.valor) });
      const puede = Math.min(carneQueLlevo(), B.cambio.max - Pp.vendio);
      if (puede > 0) o.push({ id: 'carne', texto: T.opciones.carne(puede, puede * B.cambio.carne) });
      if (!Pp.oroTomado) o.push({ id: 'robar', texto: T.opciones.robar(a.oro, !Pp.fardoTomado) });
      o.push({ id: 'irse', texto: T.opciones.irse });
      return o;
    };
    const cuerpo = deNoche() && !a.vistoDeNoche ? T.despertaste[a.comoDesperto || 'caballo'] : deNoche() ? T.deNoche : T.cuerpo;
    if (deNoche()) a.vistoDeNoche = true;
    const seguir = (texto) => { menu.abrir(T.titulo, opciones(), responder, texto); return true; };
    const responder = (id) => {
      if (id === 'charlar') {
        const texto = Pp.charlo ? T.yaCharlaron : T.rumores[a.p.lugar % T.rumores.length];
        Pp.charlo = true;
        return seguir(texto);
      }
      if (id === 'dato') {
        if (Pp.dato) return seguir(T.yaDato);
        Pp.dato = true;
        const lista = datoCaza ? datoCaza(a.x, a.y) : [];
        if (!lista.length) return seguir(T.sinDato);
        // (Juntos por animal: "5 venados en dos lugares", no "3 venados y 2 venados".)
        const porTipo = [];
        for (const q of lista) { const t = porTipo.find((x) => x.tipo === q.tipo); if (t) { t.n += q.n; t.lugares++; } else porTipo.push({ tipo: q.tipo, n: q.n, lugares: 1 }); }
        const nombres = porTipo.map((q) => T.bichos(q.tipo, q.n) + (q.lugares > 1 ? T.enLugares(q.lugares) : ''));
        const dicho = nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1] : nombres[0];
        audio.play('cover');
        return seguir(T.dato(dicho));
      }
      if (id === 'cueros') {
        const cu = cuerosQueTraes(B), carga = estado().carga;
        carga.cueros = {}; carga.cuernos = 0; carga.menos = 0;
        g().money += cu.valor;
        audio.play('loot');
        return seguir(T.vendisteCueros(cu.n, cu.valor));
      }
      if (id === 'carne') {
        const n = Math.min(carneQueLlevo(), B.cambio.max - Pp.vendio), plata = n * B.cambio.carne;
        sacarCarne(n); Pp.vendio += n; g().money += plata;
        audio.play('loot');
        return seguir(T.vendiste(n, plata));
      }
      if (id === 'robar') {
        // 🧾 Con ellos mirando: te vieron. La plata y, si te cabe, el fardo (caliente). Se van al día siguiente.
        Pp.oroTomado = true;
        const fardo = !Pp.fardoTomado && !llevarFardo(a, Pp, true);
        const Gm = g(), R = B.robar;
        // (💰 La recompensa y la fama, cuando llegue la noticia.)
        avisar(a, a.x, a.y, { recompensa: R.recompensa, fama: R.fama });
        Gm.money += a.oro; Gm.honor = (Gm.honor || 0) + R.honor;
        G.fin = { clave: a.clave, dia: hoy(), abandonado: false };
        a.robados = true;
        // (🎲 Se sortea ahora si te tiran al darte vuelta: Santi, "50-50".)
        a.espalda = Math.random() < B.espalda; a.espaldaT = 0;
        audio.play('cock');
        decir(T.robaste(a.oro, fardo, cuentasAviso(R.recompensa, R.fama, R.honor)), 4.5);
        return false;
      }
      return false;
    };
    menu.abrir(T.titulo, opciones(), responder, cuerpo);
  }

  /**
   * 🛞 [E] con los colonos despiertos: charlar, ayudarlos con carne, arreglarles la rueda, o robarles (primero el padre
   * se planta; después de un tiro, se rinden). `Pp`: lo de esta parada.
   */
  function usarColonos(a, T, B, G, Pp) {
    const j = yo(), cuentas = (o) => TC.carreta.cuentas(o);
    const F = () => G.fin;
    // (🔁 Juez: el arreglo vivía sólo en `G.fin`, y robarles después lo borraba —volvía la rueda rota y se podía
    // arreglar otra vez, +10 de honor cada vez—. Ahora queda en la parada y `fin` lo conserva.)
    const arreglada = () => !!(Pp.arreglada || (F() && F().clave === a.clave && F().arreglada));
    const nuevoFin = (o) => { G.fin = { ...o, clave: a.clave, dia: hoy(), arreglada: arreglada() || o.arreglada || false }; };
    const opciones = () => {
      if (a.robados) return [{ id: 'irse', texto: T.opciones.irse }];
      const o = [];
      if (!a.rendidos) o.push({ id: 'charlar', texto: T.opciones.charlar });
      if (!a.rendidos && !Pp.ayudo && carneQueLlevo() >= B.ayuda.carne) o.push({ id: 'ayudar', texto: T.opciones.ayudar(B.ayuda.carne) });
      // (🔁 Juez: de noche no —el día cambia en la madrugada y se iban en el acto—; ni con algo pasando alrededor.)
      // (🧨 Ni con la carreta hecha pedazos: no hay rueda que valga.)
      if (!a.rendidos && !arreglada() && !G.carretaRota && pasarParte && !deNoche() && puedePasarParte()) o.push({ id: 'arreglar', texto: T.opciones.arreglar });
      if (!Pp.oroTomado) o.push({ id: 'robar', texto: a.rendidos ? T.opciones.robar(a.oro) : T.opciones.amenazar });
      o.push({ id: 'irse', texto: T.opciones.irse });
      return o;
    };
    const cuerpo = a.robados ? T.robados : a.rendidos ? T.rendidos : arreglada() ? T.arreglada
      : deNoche() && !a.vistoDeNoche ? T.despertaste[a.comoDesperto || 'caballo'] : deNoche() ? T.deNoche : T.cuerpo;
    if (deNoche()) a.vistoDeNoche = true;
    const responder = (id) => {
      if (id === 'charlar') {
        const texto = arreglada() ? T.charlaArreglada : Pp.charlo ? T.yaCharlaron : T.charla;
        Pp.charlo = true;
        menu.abrir(T.titulo, opciones(), responder, texto);
        return true;
      }
      if (id === 'ayudar') {
        // 🤝 Les das carne: honor, una vez.
        sacarCarne(B.ayuda.carne); Pp.ayudo = true;
        const Gm = g(); Gm.honor = (Gm.honor || 0) + B.ayuda.honor;
        audio.play('loot');
        menu.abrir(T.titulo, opciones(), responder, T.ayudaste(cuentas({ honor: B.ayuda.honor, testigo: false })));
        return true;
      }
      if (id === 'arreglar') {
        // 🔧 Pasa una parte del día; al terminar, la rueda está puesta y se van al día siguiente.
        pasarParte(T.arreglando, () => {
          const Gm = g(); Gm.honor = (Gm.honor || 0) + B.arreglo.honor;
          Pp.arreglada = true;
          nuevoFin({ arreglada: true });
          decir(T.arreglaste(cuentas({ honor: B.arreglo.honor, testigo: false })), 4.5);
        }, B.arreglo.partes);
        return false;
      }
      if (id === 'robar') {
        // 🙅 La primera vez, el padre se planta: hace falta un tiro.
        if (!a.rendidos) { a.firme = true; a.alerta = 8; audio.play('cock'); menu.abrir(T.titulo, [{ id: 'irse', texto: T.opciones.irse }], () => false, T.firme); return true; }
        Pp.oroTomado = true;
        const Gm = g(), R = B.robar;
        // (💰 La recompensa y la fama, cuando llegue la noticia.)
        avisar(a, a.x, a.y, { recompensa: R.recompensa, fama: R.fama });
        Gm.money += a.oro; Gm.honor = (Gm.honor || 0) + R.honor;
        llevarComida(B);
        nuevoFin({ abandonado: false });
        a.robados = true;
        audio.play('loot');
        decir(T.robaste(a.oro, R.comida, cuentasAviso(R.recompensa, R.fama, R.honor)), 4.5);
        return false;
      }
      return false;
    };
    menu.abrir(T.titulo, opciones(), responder, cuerpo);
  }

  /** [E] en el campamento. */
  function usar(a) {
    // 🏴 Los bandidos: primero el cuerpo que tienes al lado; si no, el fuego.
    if (a.gr.bandidos) {
      const p = cuerpoCerca(a, yo());
      if (p) registrar(a, p); else usarBandidos(a);
      return;
    }
    const T = TC.acampados[a.gr.tipo], B = C[a.gr.tipo], G = guardadoDe(a.id);
    const P = G.paradas[a.clave] || (G.paradas[a.clave] = { charlo: false, vendio: 0, oroTomado: false });
    const j = yo();
    const cuentas = (o) => TC.carreta.cuentas(o);

    // 🏚️ Escaparon: lo que dejaron. (🔁 Juez: también si ya les habías robado y después escaparon o murieron: salía el
    // menú de charlar con nadie ahí.)
    if (a.abandonado || a.huyen || !vivos(a).length) {
      const op = P.oroTomado ? [] : [{ id: 'tomar', texto: T.opciones.tomar(a.oro) }];
      // (🦌 Los cazadores dejan también el fardo de cueros.)
      if (B.fardo && !P.fardoTomado) op.push({ id: 'fardo', texto: T.opciones.fardo(fardoDe(a)) });
      menu.abrir(T.titulo, [...op, { id: 'irse', texto: T.opciones.irse }], (id) => {
        if (id === 'fardo' && !P.fardoTomado) {
          const no = llevarFardo(a, P, false);
          if (no) { decir(no, 2.5); return false; }
          const Gm = g(); Gm.honor = (Gm.honor || 0) + B.robar.honor;
          decir(T.tomasteFardo(cuentas({ honor: B.robar.honor, testigo: false })), 4);
          audio.play('loot');
          return false;
        }
        if (id !== 'tomar') return false;
        if (P.oroTomado) return false;
        P.oroTomado = true;
        const Gm = g(); Gm.money += a.oro; Gm.honor = (Gm.honor || 0) + B.robar.honor;
        llevarComida(B);
        decir(T.tomaste(a.oro, cuentas({ honor: B.robar.honor, testigo: false })), 4);
        audio.play('loot');
        return false;
      }, P.oroTomado ? T.abandonadoSinLata : T.abandonado);
      return;
    }
    // 🌙 Dormidos (llegaste a pie): llevarte la lata, o despertarlos.
    if (deNoche() && !a.despiertos && !a.robados && !a.rendidos) {
      // (🔁 La lata, una sola vez: después de llevártela, sólo despertarlos o irte.)
      // (🔁 Juez: con los colonos, despertarlos después de llevarte el cajón abría el menú amistoso.)
      const despertar = P.oroTomado && a.gr.tipo === 'colonos' ? [] : [{ id: 'despertar', texto: T.opciones.despertar }];
      const fardo = B.fardo && !P.fardoTomado ? [{ id: 'fardo', texto: T.opciones.fardo(fardoDe(a)) }] : [];
      menu.abrir(T.titulo, [...(P.oroTomado ? [] : [{ id: 'robar', texto: T.opciones.robarDormidos(a.oro) }]), ...fardo, ...despertar,
        { id: 'irse', texto: T.opciones.irse }], (id) => {
        // (🦌 El fardo de los cazadores, sin despertarlos: sólo el honor.)
        if (id === 'fardo' && !P.fardoTomado) {
          const no = llevarFardo(a, P, false);
          if (no) { decir(no, 2.5); return false; }
          const Gm = g(); Gm.honor = (Gm.honor || 0) + B.robar.honor;
          // (⚖️ Dormidos: no te vieron, pero a la mañana se dan cuenta y avisan.)
          crimen(a.x, a.y, { testigo: false });
          decir(T.tomasteFardo(cuentas({ honor: B.robar.honor, testigo: false })), 4);
          audio.play('loot');
          return false;
        }
        if (id === 'robar' && !P.oroTomado) {
          P.oroTomado = true;
          const Gm = g(); Gm.money += a.oro; Gm.honor = (Gm.honor || 0) + B.robar.honor;
          crimen(a.x, a.y, { testigo: false });
          llevarComida(B);
          G.fin = { clave: a.clave, dia: hoy(), abandonado: false, dormidos: true, arreglada: !!(P.arreglada || (G.fin && G.fin.clave === a.clave && G.fin.arreglada)) };
          decir(T.robasteDormidos(a.oro, cuentas({ honor: B.robar.honor, testigo: false })), 4.5);
          audio.play('loot');
          return false;
        }
        if (id === 'despertar') { a.despiertos = true; a.comoDesperto = 'aPie'; usar(a); return true; }
        return false;
      }, P.oroTomado && T.dormidosSinLata ? T.dormidosSinLata : T.dormidos);
      return;
    }
    // 🛞 Los colonos, despiertos: su menú.
    if (a.gr.tipo === 'colonos') { usarColonos(a, T, B, G, P); return; }
    // 🦌 Los cazadores, despiertos: su menú.
    if (a.gr.tipo === 'cazadores') { usarCazadores(a, T, B, G, P); return; }
    // 🔥 Despiertos: charlar, vender carne, agua, o robarles.
    const opciones = () => {
      const o = [];
      if (a.robados) return [{ id: 'irse', texto: T.opciones.irse }];
      o.push({ id: 'charlar', texto: T.opciones.charlar });
      const puede = Math.min(carneQueLlevo(), B.cambio.max - P.vendio);
      if (puede > 0) o.push({ id: 'carne', texto: T.opciones.carne(puede, puede * B.cambio.carne) });
      if (!j.aPie) o.push({ id: 'agua', texto: T.opciones.agua });
      if (!P.oroTomado) o.push({ id: 'robar', texto: T.opciones.robar(a.oro) });
      o.push({ id: 'irse', texto: T.opciones.irse });
      return o;
    };
    const cuerpo = deNoche() && !a.vistoDeNoche ? T.despertaste[a.comoDesperto || 'caballo'] : deNoche() ? T.deNoche : T.cuerpo;
    if (deNoche()) a.vistoDeNoche = true;
    const responder = (id) => {
      if (id === 'charlar') {
        const texto = P.charlo ? T.yaCharlaron : T.rumores[a.p.lugar % T.rumores.length];
        P.charlo = true;
        menu.abrir(T.titulo, opciones(), responder, texto);
        return true;
      }
      if (id === 'carne') {
        const n = Math.min(carneQueLlevo(), B.cambio.max - P.vendio), plata = n * B.cambio.carne;
        sacarCarne(n); P.vendio += n; g().money += plata;
        audio.play('loot');
        menu.abrir(T.titulo, opciones(), responder, T.vendiste(n, plata));
        return true;
      }
      if (id === 'agua') {
        darAgua();
        menu.abrir(T.titulo, opciones(), responder, T.agua);
        return true;
      }
      if (id === 'robar') {
        // 🧾 Con ellos mirando: te vieron. Se van al día siguiente y no vuelven.
        P.oroTomado = true;
        const Gm = g(), R = B.robar;
        // (💰 La recompensa y la fama, cuando llegue la noticia.)
        avisar(a, a.x, a.y, { recompensa: R.recompensa, fama: R.fama });
        Gm.money += a.oro; Gm.honor = (Gm.honor || 0) + R.honor;
        G.fin = { clave: a.clave, dia: hoy(), abandonado: false };
        a.robados = true;
        audio.play('cock');
        decir(T.robaste(a.oro, cuentasAviso(R.recompensa, R.fama, R.honor)), 4.5);
        return false;
      }
      return false;
    };
    menu.abrir(T.titulo, opciones(), responder, cuerpo);
  }

  /**
   * 🚧 Si (x, y) choca con algo del campamento (las carpas). 🔁 (Juez: `desde`, donde estás ahora: si ya estás adentro
   * —el campamento apareció con el día nuevo donde estabas, o entraste al paso—, te deja salir: choca sólo lo que te mete
   * más adentro.)
   */
  // (🧨 `soloNormales`: sin los barriles ni las cajas —la dinamita les pasa por encima—.)
  function choca(x, y, desde = null, soloNormales = false) {
    for (const t of todasLasTapas()) {
      if (soloNormales && (t.forma === 'baja' || t.forma === 'pila')) continue;
      if (Math.abs(t.x - x) > 120 || Math.abs(t.y - y) > 60) continue;
      const [w, h, corre] = chocaDe(t), cx = t.x + corre;
      const hondo = (px, py) => { const ex = (cx - px) / w, ey = (t.y - py) / h; return ex * ex + ey * ey; };
      const n = hondo(x, y);
      if (n >= 1) continue;
      if (desde && n >= hondo(desde[0], desde[1])) continue;
      return true;
    }
    return false;
  }

  /** 🏕️ Las piezas fijas de cada campamento, para que campoScene las dibuje (`piezasDe`): { id: 'acampado', x, y, piezas }. */
  function lugares() {
    const out = activos().map((a) => {
      const AR = armadoDe(a.gr.tipo), F = guardadoDe(a.id).fin, rotas = rotasDe(a), pila = rotas.includes('carreta');
      return {
        id: 'acampado', x: a.x, y: a.y,
        piezas: [
          // (🧨 Lo que voló con la dinamita ya no está: sus pedazos los dibuja world/restosCampo.js un rato.)
          ...AR.carpas.map(([dx, dy, color], i) => ({ tipo: 'carpa', x: a.x + dx, y: a.y + dy, color, i })).filter((p) => !rotas.includes('carpa' + p.i)),
          { tipo: a.abandonado ? 'brasas' : 'fuego', x: a.x, y: a.y },
          // (La mula se queda: escapan a pie.)
          // (🏴 Los caballos de los bandidos, con su color.)
          ...AR.mulas.map(([dx, dy, color]) => ({ tipo: 'mula', x: a.x + dx, y: a.y + dy, color })),
          ...(AR.batea ? [{ tipo: 'batea', x: a.x + AR.batea[0], y: a.y + AR.batea[1] }] : []),
          // (🛞 La carreta; la rueda partida tirada al lado, hasta que se la arreglas.)
          // (🧨 Hecha pedazos: la pila, con la comida que se salvó si no te la llevaste.)
          ...(AR.carreta ? [{ tipo: pila ? 'carretaRota' : 'carreta', x: a.x + AR.carreta[0], y: a.y + AR.carreta[1], modelo: AR.carretaTipo || 'colono', rota: !a.gr.bandidos && !a.gr.vuelven && !(F && F.arreglada) }] : []),
          // (🦌 Los cueros estaqueados, la carne secándose y los cueros apilados: sólo se dibujan.)
          ...(AR.cosas || []).map(([dx, dy, cosa]) => ({ tipo: cosa, x: a.x + dx, y: a.y + dy })),
          ...(AR.rueda && !pila && !(F && F.arreglada) ? [{ tipo: 'rueda', x: a.x + AR.rueda[0], y: a.y + AR.rueda[1] }] : []),
          ...(AR.bajas || []).map(([dx, dy, cosa], i) => ({ tipo: cosa, x: a.x + dx, y: a.y + dy, i })).filter((p) => !rotas.includes('baja' + p.i)),
          // (Los troncos donde se sientan, alrededor del fuego.)
          ...a.gente.map((p) => ({ tipo: 'tronco', x: p.sx, y: p.sy + 1 })),
        ],
      };
    });
    // 🛞 Las carretas rotas que quedaron: la carreta y la rueda, nada más.
    for (const r of restos()) {
      const AR = armadoDe(r.gr.tipo);
      const pila = !!guardadoDe(r.gr.id).carretaRota;
      out.push({ id: 'acampado', x: r.x, y: r.y, piezas: [
        { tipo: pila ? 'carretaRota' : 'carreta', x: r.x + AR.carreta[0], y: r.y + AR.carreta[1], rota: true },
        ...(pila ? [] : [{ tipo: 'rueda', x: r.x + AR.rueda[0], y: r.y + AR.rueda[1] }]),
        { tipo: 'brasas', x: r.x, y: r.y }] });
    }
    return out;
  }

  /**
   * 🛞 Lo que queda de los que se fueron y dejaron la carreta (`restos` en el grupo): pasada su parada —o al otro día de
   * robarles—, la carreta rota en su lugar. No si se la arreglaste (se fueron con ella). [{ gr, x, y }]
   */
  function restos() {
    if (!C.activa) return [];
    const dia = hoy(), out = [];
    for (const gr of grupos) {
      if (!gr.restos || dia < (gr.desde || 0)) continue;
      const G = guardadoDe(gr.id);
      if (G.fin && G.fin.arreglada) continue;
      const p = paradaHoy(gr, dia);
      // (Mientras siguen ahí, la carreta es la de ellos.)
      if (p && !(G.fin && !(G.fin.clave === p.clave && (G.fin.abandonado || G.fin.dia === dia)))) continue;
      const q = gr.paradas.find((s) => s.x != null);
      if (q) out.push({ gr, x: q.x, y: q.y });
    }
    return out;
  }

  /** 📡 El humo de sus fogatas (world/senales.js): las que están prendidas. */
  function fogatas() {
    // (El id, fijo por grupo: con el de la lista, si uno quedaba abandonado el humo de los otros saltaba.)
    return activos().filter((a) => !a.abandonado).map((a) => ({ id: 9000 + grupos.findIndex((gr) => gr.id === a.id) * 10, x: a.x, y: a.y - 10, pie: a.y, fogata: true }));
  }

  /** 🧍 La gente: sentados en sus troncos, de pie si algo los alarmó, corriendo si escapan, tendidos los muertos. [{ y, draw }]. */
  function cosas(r, noche, enVista) {
    const out = [], j = yo();
    for (const a of activos()) {
      for (const p of a.gente) {
        if (!enVista(p.x, p.y)) continue;
        if (p.muerto) {
          out.push({ y: p.y, draw: () => tendidoNuevo(r, p.x, p.y, { tipo: 'pasajero', modo: 'muerto', sangre: true, espejo: p.x > a.x, aspecto: p.ent._aspecto }) });
          continue;
        }
        const deGuardia = p.guardia && guardiaSuelto(a);
        const yendo = p.mensajero && p.camina;
        if (p.fuera || (!aLaVista(a) && !deGuardia && !yendo)) continue;
        const luz = noche ? -1 : 0, aspecto = p.ent._aspecto;
        // 🔪 (El desmayado de un culatazo: tirado, respirando —el del tren—.)
        if (p.noqueado > 0) {
          out.push({ y: p.y, draw: () => tendidoNuevo(r, p.x, p.y, { tipo: 'pasajero', modo: 'desmayado', late: Math.sin(p.noqueado * 3) > 0 ? 1 : 0, espejo: p.x > a.x, aspecto }) });
          continue;
        }
        // 🏴 El de guardia, caminando con el arma; y el que vuelve a su lugar después de pelear.
        // (🔁 2026-11-30: la `fase` entera, sin `/ 4`: las piernas cuentan lo recorrido, como las tuyas. Con `/ 4` iban
        // cuatro veces más lentas que el cuerpo y patinaba *(Santi: "se mueven sin mover las piernas")*.)
        // (👁️ La sospecha, arriba de la cabeza, como en el tren: se llena mientras te nota.)
        const conSospecha = (fig) => { if (fig && p.sosp > 0.02 && !a.avisado && !p.pelea) dibujarAviso(r, p.x, fig.arriba, 'sospecha', p.sosp); };
        // (🐎 El testigo que se va a caballo: el jinete de la banda —gente del tren, con su ropa— en un caballo.)
        if (yendo && p.aCaballo) {
          out.push({ y: p.y + 7, draw: () => {
            const T0 = CONFIG.ambiente.zancadaCada, zancada = { t: ((p.gallop % T0) + T0) % T0, T: T0 };
            const trote = Math.round(Math.cos((zancada.t / T0 - 0.15) * Math.PI * 2) * 1.2), alOeste = Math.cos(p.rumbo || 0) < 0;
            r.ctx.save();
            r.ctx.globalAlpha = 0.25; r.ctx.fillStyle = '#000'; r.ctx.beginPath(); r.ctx.ellipse(p.x, p.y + 7, 12, 2.5, 0, 0, Math.PI * 2); r.ctx.fill(); r.ctx.globalAlpha = 1;
            if (alOeste) { r.ctx.translate(Math.round(p.x) * 2, 0); r.ctx.scale(-1, 1); }
            const montura = dibujarAnimal(r, p.x, p.y, zancada, trote, 1, p.pose || 0, null, noche);
            dibujarJinete(r, montura.asiento.x, montura.asiento.y, p.pose || 0, 2, { detalles: 'banda', aspecto: p.ent._aspecto, ent: p.ent }, montura);
            montura.adelante();
            r.ctx.restore();
          } });
          continue;
        }
        // (🚶 Y el testigo que va al pueblo a avisar.)
        if (deGuardia || p.vuelve || yendo) {
          out.push({ y: p.y + 2, draw: () => conSospecha(dibujarPersona(r, { tipo: 'pasajero', x: p.x, pies: p.y, angulo: p.mira, interior: true, luz,
            fase: p.camina ? p.fase : null, modo: 'caminar', nuevo: { arma: p.arma, empuna: 0, funda: false, aspecto, ...(p.camina ? {} : { piernas: 'quieto' }) } })) });
          continue;
        }
        // 🔫 El que pelea: con su arma; agachado escondido, apuntando asomado, corriendo cuando va a otro lado.
        if (p.pelea) {
          out.push({ y: p.y + 2, draw: () => {
            const nuevo = { arma: p.arma, empuna: p.camina || p.oculto || p.plan === 'reaccion' ? 0 : 1, funda: false, aspecto, ...(mano ? mano.pose(p) : {}) };
            if (p.oculto && !p.camina) nuevo.piernas = 'agachado'; else if (!p.camina) nuevo.piernas = 'quieto';
            const fig = dibujarPersona(r, { tipo: 'pasajero', x: p.x, pies: p.y, angulo: p.mira, interior: true, luz, fase: p.camina ? p.fase : null, modo: 'correr', nuevo });
            if (fig && p.recarga > 0 && p.plan !== 'asomado') dibujarAviso(r, p.x, fig.arriba, 'recarga', 1 - p.recarga / (p.recargaTotal || 1));
            else if (fig && (p.plan === 'reaccion' || p.plan === 'dinamita')) dibujarAviso(r, p.x, fig.arriba, 'alerta');
          } });
          continue;
        }
        if (a.huyen) {
          out.push({ y: p.y, draw: () => dibujarPersona(r, { tipo: 'pasajero', x: p.x, pies: p.y, angulo: p.mira, interior: true, luz,
            fase: p.fase, modo: 'correr', nuevo: { arma: a.gr.bandidos ? p.arma : null, empuna: 0, funda: false, aspecto } }) });
          continue;
        }
        // 🏴 Los bandidos que te avisaron: de pie, apuntándote.
        if (a.gr.bandidos && !sentado(a)) {
          out.push({ y: p.y + 2, draw: () => dibujarPersona(r, { tipo: 'pasajero', x: p.x, pies: p.y, angulo: Math.atan2(j.y - p.y, j.x - p.x), interior: true, luz,
            nuevo: { arma: p.arma, empuna: a.avisado || a.alerta ? 1 : 0, funda: false, aspecto, piernas: 'quieto' } }) });
          continue;
        }
        if (sentado(a)) {
          out.push({ y: p.y + 2, draw: () => conSospecha(dibujarPersona(r, { tipo: 'pasajero', x: p.x, pies: p.y, angulo: p.mira, interior: true, luz,
            nuevo: { arma: null, funda: false, aspecto, piernas: 'sentado', accion: 'quieto' } })) });
          continue;
        }
        // (De pie, mirándote; robados o rendidos, con las manos arriba si estás cerca.)
        out.push({ y: p.y + 2, draw: () => dibujarPersona(r, { tipo: 'pasajero', x: p.x, pies: p.y, angulo: Math.atan2(j.y - p.y, j.x - p.x), interior: true, luz,
          nuevo: { arma: null, funda: false, aspecto, piernas: 'quieto', ...((a.robados || a.rendidos) && lejosDe(j.x, j.y, p) < C.cerca * 3 * M ? { brazos: 'arriba' } : {}) } }) });
      }
    }
    return out;
  }

  return {
    explosion, romper, actualizar, oirTiro, oirSilbido, caeBala, bala, aMano, cerca, usar, choca, lugares, fogatas, cosas, activos, paradaHoy, carpaEn, carpasCerca, restos, bajasCerca,
    /** Si alguien te está peleando ahora (para no viajar en medio). */
    peleando: () => activos().some((a) => vivos(a).some((p) => p.pelea)),
    /** Para el banco de pruebas. */
    grupos, guardadoDe, get reloj() { return reloj; }, reparo, tapado,
  };
}

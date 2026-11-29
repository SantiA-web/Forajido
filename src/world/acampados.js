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
 * ⏭️ Después: los cazadores de cueros y los bandidos.
 *
 * ⚠️ DIBUJO: la gente es la del tren (el pasajero, sentado sobre un tronco). Carpas, fuego, mula y batea: figuras
 * básicas, como el resto de los lugares del campo (las dibuja campoScene en `piezasDe`).
 */
import { dibujarPersona, tendidoNuevo } from '../entities/figura.js';
import { sortearAspecto } from '../entities/estiloNuevo/gente.js';
import { dibujarAviso } from '../entities/figura.js';
import { ARMAS_GUARDIA } from '../data/armasGuardia.js';
import { columnaDe, tocaCuerpo, danioEnColumna } from './cuerpos.js';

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
  // 🛞 (La carreta, con la rueda partida tirada al lado; una carpa chica y las dos mulas.)
  colonos: {
    carpas: [[-66, -26, '#c8b48a']],
    mulas: [[112, -12], [128, 0]],
    batea: null,
    carreta: [30, -40], rueda: [-6, -24],
    bajas: [[66, -34, 'barril'], [-30, -52, 'caja']],
    ronda: 26, sentados: [-2.2, -0.9],
  },
};
/**
 * 🛡️ Los barriles y las cajas de los campamentos (los dibujos del tren: `pintarBarril` y `pintarCajon`, world/caidas.js):
 * `r`, medio ancho (choca como una piedra: medio hondo, la mitad); `alto`, el alto del frente (unidades), para las balas.
 */
const BAJAS = { barril: { r: 7, alto: 11 }, caja: { r: 8, alto: 9 } };
/** La carpa choca como una piedra grande: medio ancho y medio hondo. */
const CARPA_CHOCA = [30, 12];
/**
 * 🛞 La carreta de colono de costado (entities/estiloNuevo/carreta.js, 'este': 92×61 puntos de 0,75; el punto de
 * apoyo, a 32 del borde de atrás). `choca`: medio largo, medio hondo y cuánto corrido hacia adelante del punto de apoyo
 * (como la huella de las carretas del camino). `caja`: lo que para las balas en el dibujo —desde, hasta (en x) y alto—;
 * `hondo`: hasta dónde, delante del punto de apoyo, la tapa (la bala que pasa por delante, no).
 */
const CARRETA = { choca: [28, 10, 2], caja: [-24, 22, 37], hondo: 9 };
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
  james = null, soltar = null, alcanceDe = () => 0, rocas = () => [], tapa = () => false, puedenTirar = () => true, pasarParte = null, puedePasarParte = () => true }) {
  const P = C.pelea;
  // (🔁 `libre` mira los pies en y + 7 —como a James, ver `chocaCon`—; los de acá tienen los pies en `y`.)
  const pisa = (x, y) => libre(x, y - 7);
  const grupos = C.grupos.map((gr) => ({
    ...gr,
    paradas: gr.agenda.map((p) => (p.en ? { x: deX(p.en[0]), y: deY(p.en[1]), dias: p.dias } : { dias: p.dias })),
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
    // (🛞 `unaVez`: la agenda no vuelve a empezar.)
    if (gr.unaVez && k >= gr.total) return null;
    const vuelta = Math.floor(k / gr.total);
    k %= gr.total;
    let lugar = 0;
    for (let i = 0; i < gr.paradas.length; i++) {
      const p = gr.paradas[i];
      if (k < p.dias) return p.x == null ? null : { i, lugar, clave: vuelta + '-' + i, x: p.x, y: p.y };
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
      const G = guardadoDe(gr.id), F = G.fin;
      // (Robados, se van al día siguiente; escapados, el campamento queda tirado hasta que termina la parada.)
      if (F && !(F.clave === p.clave && (F.abandonado || F.dia === dia))) continue;
      const llave = gr.id + '|' + p.clave, armados = armadosDe();
      let a = armados.get(llave);
      if (!a) { a = armar(gr, p, G); armados.set(llave, a); }
      a.abandonado = !!(F && F.abandonado);
      // 🔁 (Juez: robados dormidos no se enteraron: siguen durmiendo. Antes salían parados con las manos arriba.)
      a.robados = !!(F && !F.abandonado && !F.dormidos && !F.arreglada);
      // 🔁 (Juez: de día se olvida la noche: si los despertaste anoche, esta noche vuelven a dormir.)
      if (!deNoche()) { a.despiertos = false; a.vistoDeNoche = false; a.comoDesperto = null; }
      out.push(a);
    }
    return out;
  }

  function armar(gr, p, G) {
    const AR = armadoDe(gr.tipo), R = AR.ronda, gente = [];
    for (let i = 0; i < gr.gente; i++) {
      const muerto = G.muertos.find((m) => m.clave === p.clave && m.i === i);
      const ang = AR.sentados[i % AR.sentados.length];
      const x = p.x + Math.cos(ang) * R, y = p.y + Math.sin(ang) * R * PROF;
      // (🔫 `arma`: la suya, o null. Los armados, con 100 de vida y su cargador lleno.)
      const arma = (gr.armas || [])[i] || null;
      gente.push({ i, x: muerto ? muerto.x : x, y: muerto ? muerto.y : y, sx: x, sy: y, mira: Math.atan2(p.y - y, p.x - x),
        muerto: !!muerto, fuera: false, fase: 0, ent: { _aspecto: sortearAspecto('pasajero', azarFijo(gr.id + i)) },
        arma, vida: 100, balas: arma ? ARMAS_GUARDIA[arma].cargador : 0, recarga: 0, pelea: false, plan: null, oculto: false, camina: false });
    }
    return { id: gr.id, gr, p, x: p.x, y: p.y, clave: p.clave, oro: entre(gr.oro, hash(gr.id + p.clave, 3)),
      gente, alerta: 0, huyen: false, despiertos: false, abandonado: false, robados: false };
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
      // 🛞 (🔁 Juez: el padre plantado y los rendidos duraban toda la parada: un tiro de caza días después los rendía.
      // Si te vas lejos, vuelven a lo de siempre.)
      if ((a.firme || a.rendidos) && !a.robados && lejosDe(j.x, j.y, a) > C.cerca * 3 * M) { a.firme = false; a.rendidos = false; }
      // 🐎 De noche, a caballo, te oyen llegar.
      if (deNoche() && !a.abandonado && !a.despiertos && !j.aPie && lejosDe(j.x, j.y, a) < C.cerca * 2 * M) { a.despiertos = true; a.comoDesperto = 'caballo'; audio.play('cock'); }
      if (!a.huyen) continue;
      // 🔫 Los armados pelean (ver `pelear`).
      const J = james ? james() : null;
      if (J && !j.caido) for (const p of vivos(a)) if (p.pelea) pelear(a, p, J, dt);
      // (🔁 Juez: con James caído, los que peleaban salían corriendo como los que escapan y se perdían. Se quedan.)
      // 🏃 Escapan: lejos de ti, corriendo, hasta perderse de vista.
      // 🔁 (Juez: atravesaban carpas, piedras y barrancas. Ahora, si lo de adelante no se pisa, doblan; si no hay
      // por dónde, se quedan.)
      for (const p of vivos(a)) {
        if (p.pelea) { p.camina = false; continue; }
        const d = Math.hypot(p.x - j.x, (p.y - j.y) / PROF) || 1, th0 = Math.atan2((p.y - j.y) / PROF / d, (p.x - j.x) / d);
        const paso = C.corren * M * dt;
        p.oculto = false; p.camina = true;
        for (const giro of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
          const th = th0 + giro, nx = p.x + Math.cos(th) * paso, ny = p.y + Math.sin(th) * paso * PROF;
          if (!pisa(nx, ny)) continue;
          p.x = nx; p.y = ny; p.fase += paso; p.mira = Math.atan2(Math.sin(th) * PROF, Math.cos(th));
          break;
        }
        if (lejosDe(p.x, p.y, a) > C.seVan * M) p.fuera = true;
      }
    }
  }

  /**
   * Se van corriendo y dejan todo (hasta que termina la parada). 🔫 Los que tienen arma, no: pelean (`pelear`). Es lo
   * que pasa cuando les tiras.
   */
  function espantar(a) {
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
    // (🔁 Juez: primero lo que cuesta poco; mirar si una piedra lo tapa recorre toda la línea hasta ti.)
    for (const s of lista) {
      if (aTi(J, s.x, s.y, 0) < P.cerca) continue;
      const anda = Math.hypot(s.x - p.x, (s.y - p.y) / PROF) / M, acerca = Math.max(0, aTi(J, p.x, p.y, 0) - aTi(J, s.x, s.y, 0));
      const k = hasta ? anda : anda + acerca;
      if (hasta && aTi(J, s.x, s.y, 0) > hasta) continue;
      if (anda > P.roca.a * 1.5 || (mejor && k >= costo)) continue;
      if (alcanza && !llega(J, p, s.x, s.y)) continue;
      if (acercar && aTi(J, s.x, s.y, 0) > aTi(J, p.x, p.y, 0) - acercar) continue;
      if (p.malo && Math.hypot(s.x - p.malo.x, s.y - p.malo.y) < 4) continue;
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
  function apuntarYTirar(p, J, dt) {
    const A = ARMAS_GUARDIA[p.arma], c = pechoDe(p);
    p.mira = Math.atan2(J.pecho - c.y, J.x - c.x);
    if (p.balas <= 0 || p.recarga > 0) return;
    if (aTi(J, p.x, p.y, altoDe(p)) * M > alcanceDe(p.arma)) { p.apunta = 0; return; }
    p.apunta += dt;
    if (p.apunta < A.apuntar * P.apuntar) return;
    p.apunta = A.apuntar * P.apuntar - (A.rafagaPausa ?? 0.6);
    p.balas -= 1; p.tiros += 1;
    soltar(c, p.mira, p.arma, { aPie: true, punteria: P.punteria[p.arma] ?? 0.06, pies: { x: p.x, y: p.y } });
  }
  /** 🏃 Si es de los que te van a buscar, estás a menos de `avanza.carga` metros, no le llega el tiro y tiene todas: sale. */
  function sale(p, J, A) {
    if (!P.avanza.armas.includes(p.arma) || p.balas < A.cargador || p.recarga > 0) return false;
    if (aTi(J, p.x, p.y, 0) > P.avanza.carga || llega(J, p, p.x, p.y)) return false;
    p.plan = 'carga'; p.t = 0; p.tiros = 0; p.oculto = false; p.meta = null; p.salioDe = aTi(J, p.x, p.y, 0);
    // (Ya sabe dónde estás: el primer tiro sale rápido.)
    p.apunta = A.apuntar * P.apuntar - P.primerTiro;
    return true;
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
    if (p.recarga > 0 && (p.plan === 'escondido' || p.plan === 'abierto')) { p.recarga -= dt; if (p.recarga <= 0) p.balas = A.cargador; }
    if (aTi(J, p.x, p.y, 0) > P.suelta) { p.pelea = false; p.oculto = false; return; }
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
          const s = reparo(a, p, J, true) || (P.avanza.armas.includes(p.arma) ? reparo(a, p, J, false, P.avanza.salto) : null);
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
      a.alerta = 8;
      if (deNoche() && !a.despiertos) { a.despiertos = true; a.comoDesperto = 'tiro'; }
      // (🛞 Los colonos: un tiro a menos de `rinde` metros —o cualquiera, si el padre se plantó— y se rinden.)
      const B = C[a.gr.tipo];
      if (B.alTirar === 'rendirse' && (a.firme || lejosDe(x, y, a) < B.rinde * M)) { rendirse(a); continue; }
      if (vivos(a).some((p) => lejosDe(x, y, p) < C.huyen * M)) espantar(a);
    }
  }
  /** 💥 Donde cae una bala tuya (la que no le pegó a nadie): si cae al lado de uno de ellos, escapan. */
  function caeBala(x, y) {
    for (const a of activos()) {
      if (a.abandonado || a.huyen || !aLaVista(a)) continue;
      if (vivos(a).some((p) => lejosDe(x, y, p) < C.huyen * M)) { a.alerta = 8; espantar(a); }
    }
  }

  /** La columna de una persona (world/cuerpos.js): sentada tranquila; de pie, alerta o despierta. */
  const sentado = (a) => !deNoche() && !a.alerta && !a.huyen && !a.robados && !a.rendidos;
  const columna = (a, p) => columnaDe(p.x, p.y, p.pelea ? (p.oculto ? 'agachado' : 'pie') : sentado(a) ? 'sentado' : 'pie', K, M);

  /**
   * 🔫 Una bala de (x0, y0) a (x1, y1): si le pega a alguien devuelve true (la bala se queda ahí). Al que no tiene arma
   * lo mata, como a un pasajero del tren; al armado le saca lo del tren según la zona (`golpe`: ver `danioEnColumna`).
   */
  function bala(x0, y0, x1, y1, golpe = { deJugador: true }) {
    let mejor = null;
    for (const a of activos()) {
      if (!aLaVista(a)) continue;
      for (const p of vivos(a)) {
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
        if (t.forma === 'carreta') { G.carretaRota = true; continue; }
        (Pp.rotas || (Pp.rotas = [])).push(t.clave);
        pedazos.push({ tipo: t.forma === 'carpa' ? 'carpa' : t.cosa, x: t.x, y: t.y });
        // (Quedan tendidos donde estaba la carpa, no junto al fuego.)
        if (t.forma === 'carpa' && durmiendo) for (const p of vivos(a)) {
          if (p.i % AR.carpas.length !== t.i) continue;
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
      if (!aLaVista(a) || dormia) continue;
      // (🔁 Juez: sentado no cuenta como agachado —contra la bala tampoco: la misma regla—.)
      for (const p of vivos(a)) { const puntos = danio(p.x, p.y, !!p.oculto); if (puntos > 0) golpearA(a, p, puntos); }
      if (lejosDe(x, y, a) < C.oye * M) { a.alerta = 8; if (deNoche() && !a.despiertos) { a.despiertos = true; a.comoDesperto = 'tiro'; } }
    }
  }

  /** Lo que le hace un golpe de `puntos` a `p`, del campamento `a`: al armado le saca vida; al otro lo mata. */
  function golpearA(a, p, puntos) {
    const G = guardadoDe(a.id), Gm = g();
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
    G.muertos.push({ clave: a.clave, i: p.i, x: p.x, y: p.y });
    // 🧾 Un civil muerto: el honor baja siempre; si quedó otro vivo, te vio.
    const testigo = vivos(a).length > 0;
    Gm.honor = (Gm.honor || 0) + matar.honor;
    if (testigo) { Gm.bounty = (Gm.bounty || 0) + matar.recompensa; subirFama(Gm, matar.fama, { conRecompensa: false }); }
    decir(TC.acampados[a.gr.tipo].mataste(TC.carreta.cuentas({ recompensa: testigo ? matar.recompensa : 0, fama: testigo ? matar.fama : 0, honor: matar.honor, testigo })), 4.5);
    espantar(a);
    return true;
  }

  /** ⛺ El campamento al lado tuyo (a `cerca` metros del fuego), para el [E]. */
  function cerca(j) {
    // (🔫 Con uno peleando, no hay charla ni lata: te están tirando.)
    for (const a of activos()) if (lejosDe(j.x, j.y, a) < C.cerca * M && !vivos(a).some((p) => p.pelea)) return a;
    return null;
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
        Gm.money += a.oro; Gm.honor = (Gm.honor || 0) + R.honor;
        Gm.bounty = (Gm.bounty || 0) + R.recompensa;
        if (R.fama > 0) subirFama(Gm, R.fama, { conRecompensa: false });
        llevarComida(B);
        nuevoFin({ abandonado: false });
        a.robados = true;
        audio.play('loot');
        decir(T.robaste(a.oro, R.comida, cuentas({ recompensa: R.recompensa, fama: R.fama, honor: R.honor, testigo: true })), 4.5);
        return false;
      }
      return false;
    };
    menu.abrir(T.titulo, opciones(), responder, cuerpo);
  }

  /** [E] en el campamento. */
  function usar(a) {
    const T = TC.acampados[a.gr.tipo], B = C[a.gr.tipo], G = guardadoDe(a.id);
    const P = G.paradas[a.clave] || (G.paradas[a.clave] = { charlo: false, vendio: 0, oroTomado: false });
    const j = yo();
    const cuentas = (o) => TC.carreta.cuentas(o);

    // 🏚️ Escaparon: lo que dejaron. (🔁 Juez: también si ya les habías robado y después escaparon o murieron: salía el
    // menú de charlar con nadie ahí.)
    if (a.abandonado || a.huyen || !vivos(a).length) {
      const op = P.oroTomado ? [] : [{ id: 'tomar', texto: T.opciones.tomar(a.oro) }];
      menu.abrir(T.titulo, [...op, { id: 'irse', texto: T.opciones.irse }], (id) => {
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
      menu.abrir(T.titulo, [...(P.oroTomado ? [] : [{ id: 'robar', texto: T.opciones.robarDormidos(a.oro) }]), ...despertar,
        { id: 'irse', texto: T.opciones.irse }], (id) => {
        if (id === 'robar' && !P.oroTomado) {
          P.oroTomado = true;
          const Gm = g(); Gm.money += a.oro; Gm.honor = (Gm.honor || 0) + B.robar.honor;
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
        Gm.money += a.oro; Gm.honor = (Gm.honor || 0) + R.honor;
        Gm.bounty = (Gm.bounty || 0) + R.recompensa;
        if (R.fama > 0) subirFama(Gm, R.fama, { conRecompensa: false });
        G.fin = { clave: a.clave, dia: hoy(), abandonado: false };
        a.robados = true;
        audio.play('cock');
        decir(T.robaste(a.oro, cuentas({ recompensa: R.recompensa, fama: R.fama, honor: R.honor, testigo: true })), 4.5);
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
          ...AR.mulas.map(([dx, dy]) => ({ tipo: 'mula', x: a.x + dx, y: a.y + dy })),
          ...(AR.batea ? [{ tipo: 'batea', x: a.x + AR.batea[0], y: a.y + AR.batea[1] }] : []),
          // (🛞 La carreta; la rueda partida tirada al lado, hasta que se la arreglas.)
          // (🧨 Hecha pedazos: la pila, con la comida que se salvó si no te la llevaste.)
          ...(AR.carreta ? [{ tipo: pila ? 'carretaRota' : 'carreta', x: a.x + AR.carreta[0], y: a.y + AR.carreta[1], rota: !(F && F.arreglada) }] : []),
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
        if (p.fuera || !aLaVista(a)) continue;
        const luz = noche ? -1 : 0, aspecto = p.ent._aspecto;
        // 🔫 El que pelea: con su arma; agachado escondido, apuntando asomado, corriendo cuando va a otro lado.
        if (p.pelea) {
          out.push({ y: p.y + 2, draw: () => {
            const nuevo = { arma: p.arma, empuna: p.camina || p.oculto || p.plan === 'reaccion' ? 0 : 1, funda: false, aspecto };
            if (p.oculto && !p.camina) nuevo.piernas = 'agachado'; else if (!p.camina) nuevo.piernas = 'quieto';
            const fig = dibujarPersona(r, { tipo: 'pasajero', x: p.x, pies: p.y, angulo: p.mira, interior: true, luz, fase: p.camina ? p.fase / 4 : null, modo: 'correr', nuevo });
            if (fig && p.recarga > 0 && p.plan !== 'asomado') dibujarAviso(r, p.x, fig.arriba, 'recarga', 1 - p.recarga / (p.recargaTotal || 1));
            else if (fig && p.plan === 'reaccion') dibujarAviso(r, p.x, fig.arriba, 'alerta');
          } });
          continue;
        }
        if (a.huyen) {
          out.push({ y: p.y, draw: () => dibujarPersona(r, { tipo: 'pasajero', x: p.x, pies: p.y, angulo: p.mira, interior: true, luz,
            fase: p.fase / 4, modo: 'correr', nuevo: { arma: null, funda: false, aspecto } }) });
          continue;
        }
        if (sentado(a)) {
          out.push({ y: p.y + 2, draw: () => dibujarPersona(r, { tipo: 'pasajero', x: p.x, pies: p.y, angulo: p.mira, interior: true, luz,
            nuevo: { arma: null, funda: false, aspecto, piernas: 'sentado', accion: 'quieto' } }) });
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
    explosion, romper, actualizar, oirTiro, caeBala, bala, cerca, usar, choca, lugares, fogatas, cosas, activos, paradaHoy, carpaEn, carpasCerca, restos, bajasCerca,
    /** Si alguien te está peleando ahora (para no viajar en medio). */
    peleando: () => activos().some((a) => vivos(a).some((p) => p.pelea)),
    /** Para el banco de pruebas. */
    grupos, guardadoDe, get reloj() { return reloj; }, reparo, tapado,
  };
}

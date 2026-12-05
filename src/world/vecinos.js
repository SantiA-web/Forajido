/**
 * 🚶 LA GENTE DE PASO DEL ORO (2026-12-02, etapa 2 de pulir el pueblo) *(Santi: "los civiles y la gente que pasa por la
 * calle debería sentirse más viva y reaccionar a disparos, a choques con mi caballo, etc.")*. Antes vivían en
 * world/pueblo.js y sólo caminaban su tramo, ida y vuelta. Ahora:
 *  - Cada uno tiene sus horas y su casa (CAMPO.pueblo.vecinos: `horas`, `casa`): fuera de hora camina hasta su puerta
 *    y se mete; cuando le toca, sale por ahí y vuelve a su tramo.
 *  - Un tiro o una explosión: el que estaba muy cerca se tira al suelo un momento; todos corren a su casa y se
 *    encierran hasta que pasa un rato sin tiros. El del puesto se agacha detrás del mostrador.
 *  - El arma en la mano cerca: se paran y te miran. Si les apuntas, corren.
 *  - Tu caballo: al galope los tiras al suelo (es falta: multa) —si te ven venir, se apartan—; al trote, se apartan
 *    de un salto.
 *  - Se les puede pegar un tiro: no tienen arma, uno los mata. Es un crimen: si un alguacil estaba cerca, lo vio él;
 *    si no, el vecino que lo vio corre a la oficina del sheriff a contarlo (con el "!" arriba). Si lo matas antes de
 *    que llegue, no lo cuenta. Lo mismo con un atropello: el que tiraste, cuando se levanta, va a quejarse.
 *  - Los muertos no vuelven (lo guarda el campo: `muertosDelPueblo`). El cuerpo queda ese día.
 * Los números, en CAMPO.pueblo.gente (metros y segundos). La multa y el alto, en world/ley.js.
 */
import { dibujarPersona, tendidoNuevo, dibujarAviso } from '../entities/figura.js';
import { sortearAspecto } from '../entities/estiloNuevo/gente.js';
import { columnaDe, columnaMontado, tocaCuerpo, danioEnColumna } from './cuerpos.js';
import { dibujarAnimal, dibujarJinete, dibujarSilla } from '../entities/caballo.js';
import { pintarTapando, pintarCajon } from './caidas.js';
import { CONFIG } from '../data/config.js';
import { ADENTRO } from '../data/adentro.js';
import { cartuchoQueVe, cartuchoDe, pasoDeEscape, reacciona, olvidar, huida } from './huida.js';

/** Un número entre 0 y 1, siempre el mismo para los mismos datos (las caras). */
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Una cara y una ropa sorteadas, siempre las mismas para la misma semilla (gente del tren: no se dibuja gente nueva). */
function aspectoFijo(tipo, semilla) {
  let n = 0;
  return sortearAspecto(tipo, () => hash(semilla, ++n));
}
/**
 * Con qué ropa del tren va cada uno: todos de pasajero. (🔁 La "mujer" y la "tendera" iban de "rico" —galera, saco y
 * guantes— *(Santi: "no debería haber nadie elegante")*.)
 */
const tipoDe = () => 'pasajero';
const azar = (a, b) => a + Math.random() * (b - a);

/**
 * `C`: CAMPO.pueblo. `pueblo`: world/pueblo.js (las puertas, las casas, el plano, lo que choca). `PROF`, `M` (unidades
 * por metro), `K`: la columna del cuerpo (CAMPO.carretas.guardias.columna). `g()`: gameState; `estado()`: lo guardado
 * del campo. `yo()`: James; `mira()`: adónde está la mira. `ley`: world/ley.js (guardiaVe, multar, crimen,
 * denunciaDelPueblo). `matar`: lo que cuesta matar a un civil (CAMPO.carretas.asalto.cuentas.matar).
 */
export function crearVecinos({ C, pueblo, PROF, M, K, g, estado, yo, mira, ley, matar, decir = () => {}, audio = { play() {} }, TC, cartuchos = () => [], radioCartucho = 0, enMano = () => [] }) {
  const V = C.gente, { wx, wy } = pueblo.plano;
  /** Metros entre dos puntos del suelo. */
  const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / PROF) / M;
  const tiempo = () => g().tiempo || { dia: 0, parte: 0 };
  const muertos = () => { const e = estado(); if (!e.muertosDelPueblo) e.muertosDelPueblo = []; return e.muertosDelPueblo; };
  const puertaDe = (id) => pueblo.puertas.find((p) => p.e.id === id && !p.atras) || pueblo.puertas[0];
  const oficina = puertaDe('sheriff');

  // ── Quiénes son ──
  const vecinos = C.vecinos.map((v, k) => {
    const P = v.tramo.map(([x, y]) => [wx(x), wy(y)]);
    let largo = 0;
    for (let i = 1; i < P.length; i++) largo += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    const aspecto = aspectoFijo(tipoDe(v.id), k + 11);
    if (v.id === 'viejo') aspecto.pelo = 'canas';
    const o = { id: v.id, tipo: tipoDe(v.id), aspecto, P, largo, vel: v.vel * C.escala, u: (largo * (0.37 * (k + 1))) % largo, dir: 1,
      x: P[0][0], y: P[0][1], angulo: 0, recorrido: 0, parado: false, horas: v.horas || [0, 1], casa: puertaDe(v.casa),
      estado: 'anda', t: 0, vida: V.vida, meta: null, cuenta: null, reac: 0, espejo: false };
    ubicar(o);
    return o;
  });
  /**
   * 🍺 LOS DE ADENTRO DE LA CANTINA (2026-12-03, etapa 5) *(Santi: "primero hagamos la cantina con tus
   * recomendaciones")*: el cantinero, el que toma en la barra, los que comen y los que juegan al póker (data/adentro.js,
   * `gente`). Son vecinos como los demás —se les habla, se les roba, se les pega un tiro y es un crimen, ven y van a
   * contar—, pero su lugar es una silla o la barra (`local`) en vez de un tramo de la calle:
   *  - A su hora entran por la puerta y van a su lugar; fuera de hora, salen por la puerta y se van.
   *  - Un tiro AFUERA: se agachan ahí mismo hasta que pasa (adentro están más seguros que en la calle).
   *  - Un tiro ADENTRO: el de al lado se tira al suelo; los demás salen corriendo por la puerta. El cantinero no: se
   *    esconde detrás de la barra (`seEsconde`).
   *  - El arma en la mano cerca: te miran (los sentados, sin levantarse); si les apuntas de cerca, las manos arriba.
   */
  for (const e of pueblo.casas) {
    const A = e.sala && ADENTRO[e.id];
    if (!A) continue;
    A.gente.forEach((l, k) => {
      const x = e.x + l.x, y = e.frente + l.y;
      // (Su puerta: la de adelante más cerca de su lugar.)
      const hx = e.huecos.reduce((m, q) => (Math.abs(q - x) < Math.abs(m - x) ? q : m), e.huecos[0]);
      const casa = { x: hx, pies: e.frente + 5 };
      vecinos.push({ id: l.id, tipo: 'pasajero', aspecto: aspectoFijo('pasajero', 40 + k * 3), P: [[x, y], [x, y]], largo: 0, vel: A.paso * C.escala,
        u: 0, dir: 1, x, y, angulo: l.angulo, recorrido: 0, parado: true, horas: l.horas, casa, estado: 'local', t: 0, vida: V.vida,
        meta: null, cuenta: null, reac: 0, espejo: false,
        local: { ...l, x, y, sala: e, adentro: { x: hx, y: e.frente - A.pared - 6 }, ruta: (l.ruta || []).map(([dx, dy]) => ({ x: e.x + dx, y: e.frente + dy })) } });
    });
  }
  /**
   * La primera vez que se mueven (lo guardado del campo recién existe al entrar a la escena): los muertos, muertos; y
   * los que no están en su hora, adentro.
   */
  let listo = false;
  function preparar() {
    if (listo || !estado()) return;
    listo = true;
    for (const o of vecinos) {
      const m = muertos().find((q) => q.id === o.id);
      if (m) Object.assign(o, { estado: 'muerto', x: m.x, y: m.y, muertoDia: m.dia, vida: 0 });
      else if (!o.horas.includes(tiempo().parte)) o.estado = 'adentro';
    }
  }
  /** 🛒 El que atiende el puesto, detrás del mostrador (de día; con tiros, agachado: no se ve). */
  const elPuesto = pueblo.casas.find((e) => e.tipo === 'puesto');
  const vendedor = elPuesto && { aspecto: aspectoFijo('pasajero', 77), x: elPuesto.x, y: elPuesto.frente - elPuesto.fondo / 2 };
  /** Segundos desde el último tiro en el pueblo (salen cuando pasan `vuelven`). */
  let calma = 999;
  // (🔫 Las salas donde ya cobraste el primer tiro: una vez por tiroteo. Se limpian cuando vuelve la calma.)
  const provocadas = new Set();

  /** Dónde está a `u` unidades del principio de su tramo, y para dónde mira. */
  function ubicar(v) {
    let u = v.u;
    for (let i = 1; i < v.P.length; i++) {
      const [ax, ay] = v.P[i - 1], [bx, by] = v.P[i], l = Math.hypot(bx - ax, by - ay);
      if (u <= l || i === v.P.length - 1) {
        const t = l ? Math.min(1, u / l) : 0;
        v.x = ax + (bx - ax) * t; v.y = ay + (by - ay) * t;
        if (!v.parado) v.angulo = Math.atan2((by - ay) * v.dir, (bx - ax) * v.dir);
        return;
      }
      u -= l;
    }
  }
  /** El punto de su tramo más cerca de (x, y), con su `u`. */
  function alTramo(v, x, y) {
    let mejor = null, base = 0;
    for (let i = 1; i < v.P.length; i++) {
      const [ax, ay] = v.P[i - 1], [bx, by] = v.P[i], l = Math.hypot(bx - ax, by - ay) || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (l * l)));
      const px = ax + (bx - ax) * t, py = ay + (by - ay) * t, d = Math.hypot(px - x, py - y);
      if (!mejor || d < mejor.d) mejor = { x: px, y: py, u: base + t * l, d };
      base += l;
    }
    return mejor;
  }
  /** Camina derecho hacia (x, y) a `vel` unidades por segundo; true si llegó. */
  function irA(v, x, y, vel, dt) {
    const dx = x - v.x, dy = y - v.y, d = Math.hypot(dx, dy), paso = vel * dt;
    v.recorrido += Math.min(paso, d);
    if (d <= paso) { v.x = x; v.y = y; return true; }
    v.x += (dx / d) * paso; v.y += (dy / d) * paso;
    v.angulo = Math.atan2(dy, dx);
    return false;
  }
  /** Los que están en la calle, vivos y de pie (o tirados). */
  // (🔫 El que pelea —`pelea`— lo maneja la ley —world/ley.js, `pistolero`—: para lo de acá, no está.)
  const afuera = (v) => v.estado !== 'adentro' && v.estado !== 'muerto' && v.estado !== 'pelea';

  // ── Lo que hacen ──
  function actualizar(dt) {
    preparar();
    calma += dt;
    if (calma >= V.vuelven && provocadas.size) provocadas.clear();
    actualizarJinetes(dt);
    actualizarDescarga(dt);
    const J = yo(), pies = { x: J.x, y: J.y + 7 }, parte = tiempo().parte;
    for (const v of vecinos) {
      if (v.estado === 'muerto') continue;
      v.t -= dt;
      // 🧨 (Un cartucho prendido cerca, a la vista —sin pared en el medio—: corre, esté en lo que esté.)
      // (🔁 2026-12-04, Santi: "seguí con lo de huír del cartucho". Antes corría a su casa por el camino de siempre,
      // aunque el cartucho estuviera en la puerta. Ahora `escapa` —world/huida.js—: detrás de una pared, o lejos, sin
      // pasar al lado; si no hay dónde, se tira al piso. Se queda ahí hasta que estalla; después, a su casa.)
      if (escapar(v, dt)) continue;
      const enHora = v.horas.includes(parte);
      if (v.local) { actualizarLocal(v, dt, J, pies, enHora); continue; }   // (🍺 los de la cantina)
      // (🐎 Tu caballo los alcanza estén en lo que estén, menos adentro o ya tirados.)
      if (afuera(v) && v.estado !== 'caido' && caballo(v, J, pies, dt)) continue;
      switch (v.estado) {
        case 'adentro':
          if (enHora && calma >= V.vuelven) salir(v);
          break;
        case 'anda':
          if (!enHora) { v.estado = 'aCasa'; break; }
          if (arma(v, J, pies)) break;
          caminarTramo(v, pies, dt);
          break;
        case 'mira':
          if (!arma(v, J, pies)) v.estado = 'anda';
          break;
        case 'manos':
          manos(v, J, pies, dt);
          break;
        case 'sale':
          if (irA(v, v.meta.x, v.meta.y, v.vel, dt)) { v.u = v.meta.u; v.estado = 'anda'; }
          break;
        case 'aCasa':
          if (irA(v, v.casa.x, v.casa.pies, v.vel, dt)) v.estado = 'adentro';
          break;
        case 'huye':
          if (irA(v, v.casa.x, v.casa.pies, v.vel * V.corre, dt)) v.estado = 'adentro';
          break;
        case 'avisa':
          if (irA(v, oficina.x, oficina.pies, v.vel * V.corre, dt)) { const c = v.cuenta; v.cuenta = null; v.estado = 'adentro'; entregar(c); }
          break;
        case 'aparta':
          if (irA(v, v.meta.x, v.meta.y, v.vel * V.corre * 1.5, dt)) v.estado = calma < V.vuelven ? 'huye' : 'anda';
          break;
        case 'agachado': case 'caido':
          if (v.t <= 0) huir(v);
          break;
      }
    }
  }
  /** 🍺 Lo que hacen los de la cantina (ver arriba, donde se arman). */
  function actualizarLocal(v, dt, J, pies, enHora) {
    const L = v.local;
    switch (v.estado) {
      case 'adentro':
        if (enHora && calma >= V.vuelven) { v.x = v.casa.x; v.y = v.casa.pies; v.estado = 'entra'; v.vida = V.vida; }
        break;
      case 'entra':
        if (porLaRuta(v, v.vel, dt)) { v.estado = 'local'; v.angulo = L.angulo; }
        break;
      case 'local':
        if (!enHora) { v.estado = 'sale'; break; }
        if (arma(v, J, pies)) break;
        // (De pie, si estás cerca te mira; sentado, sigue en lo suyo.)
        v.angulo = !L.sentado && Math.hypot(v.x - pies.x, v.y - pies.y) < C.para ? Math.atan2(pies.y - v.y, pies.x - v.x) : L.angulo;
        break;
      case 'mira':
        if (!arma(v, J, pies)) v.estado = 'local';
        break;
      case 'manos':
        manos(v, J, pies, dt);
        break;
      case 'anda':
        v.estado = 'local';
        break;
      case 'sale': case 'huye':
        if (porLaRuta(v, v.vel * (v.estado === 'huye' ? V.corre : 1), dt)) v.estado = 'adentro';
        break;
      case 'avisa':
        if (porLaRuta(v, v.vel * V.corre, dt)) { const c = v.cuenta; v.cuenta = null; v.estado = 'adentro'; entregar(c); }
        break;
      case 'escondido':
        if (calma < V.vuelven) break;
        // (Pasó: a su lugar. Si se había agachado en camino, va derecho hasta ahí.)
        if (Math.hypot(v.x - L.x, v.y - L.y) < 4) v.estado = 'local';
        else { v.estado = 'entra'; v.ruta = [{ x: L.x, y: L.y }]; v.rutaDe = 'entra'; }
        break;
      case 'saca':
        // (🔫 El arma en la mano, todavía baja, mirándote: la seña. Pasado `saca`, a los tiros.)
        v.angulo = Math.atan2(pies.y - v.y, pies.x - v.x);
        if (v.t <= 0) desenfundarLocal(v);
        break;
      case 'agachado': case 'caido':
        if (v.t <= 0) huir(v);
        break;
    }
  }
  /** 🍺 Camina su ruta de a un punto; true cuando llegó al último (la ruta se arma según lo que está haciendo). */
  function porLaRuta(v, vel, dt) {
    if (v.rutaDe !== v.estado) { v.ruta = rutaPara(v); v.rutaDe = v.estado; }
    if (v.ruta.length && irA(v, v.ruta[0].x, v.ruta[0].y, vel, dt)) v.ruta.shift();
    if (v.ruta.length) return false;
    v.rutaDe = null;
    return true;
  }
  /**
   * 🍺 Por dónde va: entrando, de la puerta a su lugar (el cantinero, rodeando la barra); saliendo, de su lugar a la
   * puerta y afuera (si ya estaba en camino, derecho a la puerta); el que va a contar algo, después, a la oficina.
   */
  function rutaPara(v) {
    const L = v.local, puerta = { x: v.casa.x, y: v.casa.pies };
    if (v.estado === 'entra') return [puerta, L.adentro, ...[...L.ruta].reverse(), { x: L.x, y: L.y }];
    const enSuLugar = Math.hypot(v.x - L.x, v.y - L.y) < 4;
    const dentro = pueblo.salaDe(v.x, v.y) === L.sala;
    // (🔁 2026-12-04: si ya estaba afuera —salió escapando de un cartucho—, camina hasta la puerta; antes se iba de golpe
    // donde estaba.)
    const sale = [...(enSuLugar ? L.ruta : []), ...(dentro ? [L.adentro, puerta] : [puerta])];
    if (v.estado === 'avisa') sale.push({ x: oficina.x, y: oficina.pies });
    return sale;
  }
  /** Su tramo, ida y vuelta; se para si estás cerca *(como en el pueblo de antes: si no, hablarle es perseguirlo)*. */
  function caminarTramo(v, pies, dt) {
    v.parado = Math.hypot(v.x - pies.x, v.y - pies.y) < C.para;
    if (v.parado) { v.angulo = Math.atan2(pies.y - v.y, pies.x - v.x); return; }
    v.u += v.vel * dt * v.dir;
    v.recorrido += v.vel * dt;
    if (v.u >= v.largo) { v.u = v.largo; v.dir = -1; }
    if (v.u <= 0) { v.u = 0; v.dir = 1; }
    ubicar(v);
  }
  /** Sale por su puerta y camina hasta lo más cerca de su tramo. */
  function salir(v) {
    v.x = v.casa.x; v.y = v.casa.pies;
    v.meta = alTramo(v, v.x, v.y);
    v.estado = 'sale'; v.vida = V.vida;
  }
  /** A su casa, corriendo. El que tiene algo que contar, a la oficina del sheriff. */
  function huir(v) {
    if (!afuera(v) || v.estado === 'avisa') return;
    // (🐛 Juez: el de la cantina que quedó en la calle —salió escapando de un cartucho— no se esconde detrás de una barra
    // que no tiene ni saca el arma en la vereda: se va. Antes el cantinero, ya calmo, volvía a la barra atravesando la pared.)
    if (v.local && pueblo.salaDe(v.x, v.y) !== v.local.sala) { v.estado = v.cuenta ? 'avisa' : 'huye'; v.rutaDe = null; return; }
    // (🔫 Los de la cantina que se animan, en vez de huir, sacan el arma.)
    if (vaAPelear(v)) { sacar(v); return; }
    // (🍺 El cantinero no deja su barra: se agacha detrás. Salvo que tenga algo que contar.)
    if (v.local && v.local.seEsconde && !v.cuenta) { v.estado = 'escondido'; return; }
    v.estado = v.cuenta ? 'avisa' : 'huye';
  }
  /**
   * 🔫 El arma en la mano cerca: se para y te mira. Si le apuntas de cerca (a menos de `robo.manos` metros), levanta las
   * manos *(Santi: "al apuntarle directamente a un civil, este levante las manos y podás robarle")*; de más lejos,
   * corre (🔁 antes corría siempre). True si reaccionó.
   */
  function arma(v, J, pies) {
    const d = dist(v, pies);
    if ((J.empuna || 0) < 0.5 || d > Math.max(V.arma, R.manos)) return false;
    if (apuntado(v, V.apuntado)) { if (d <= R.manos) manosArriba(v); else huir(v); return true; }
    if (d > V.arma) return false;
    v.estado = 'mira'; v.parado = true;
    v.angulo = Math.atan2(pies.y - v.y, pies.x - v.x);
    return true;
  }
  // ── 🙌 ROBARLE A PUNTA DE PISTOLA (2026-12-02; números en CAMPO.pueblo.gente.robo) ──
  const R = V.robo;
  /** Si la mira está a menos de `metros` del pecho de `o`. */
  function apuntado(o, metros) {
    const m = mira();
    return !!m && Math.hypot(m.x - o.x, (m.y - (o.y - 10)) / PROF) / M < metros;
  }
  /** Las manos arriba: quieto, mirándote. Los de alrededor ven lo que pasa y corren a su casa. */
  function manosArriba(o) {
    o.estado = 'manos'; o.suelta = R.suelta; o.parado = true;
    asustar(o.x, o.y, R.asusta, o);
  }
  /**
   * Con las manos arriba: mientras le sigas apuntando (y estés cerca) no se mueve; si no, a los `suelta` segundos sale
   * corriendo (si le robaste, a contárselo al sheriff). True cuando lo soltaste.
   */
  function manos(o, J, pies, dt) {
    o.angulo = Math.atan2(pies.y - o.y, pies.x - o.x);
    if ((J.empuna || 0) >= 0.5 && dist(o, pies) < R.lejos && apuntado(o, R.sigue)) { o.suelta = R.suelta; return false; }
    if ((o.suelta -= dt) > 0) return false;
    o.parado = false;
    if (o.jinete) o.estado = o.cuenta ? 'avisa' : 'corre';
    else { o.estado = 'anda'; huir(o); }
    return true;
  }
  const hoyEs = () => tiempo().dia;
  /** 🙌 El que tiene las manos arriba a menos de `alcance` metros de tus pies (vecino o jinete de paso), o null. */
  function rendidoCerca(x, pies) {
    let mejor = null, dm = R.alcance;
    for (const o of [...vecinos, ...jinetes]) {
      if (o.estado !== 'manos') continue;
      const d = dist(o, { x, y: pies });
      if (d < dm) { dm = d; mejor = o; }
    }
    return mejor;
  }
  /** Lo que dice el cartel de [E]: robarle, o si ya le robaste hoy, el culatazo. */
  const queLeHago = (o) => (o.robadoDia === hoyEs() ? 'culatazo' : 'robar');
  /** [E] con uno de manos arriba: le robas (una vez por día) o, si ya le robaste, el culatazo. */
  function usarRendido(o) {
    if (queLeHago(o) === 'culatazo') { culatazo(o); return; }
    const P = R.plata[o.jinete ? 'jinete' : o.id] || R.plata.vecino, plata = Math.round(azar(P[0], P[1]));
    const Gm = g();
    Gm.money = (Gm.money || 0) + plata;
    Gm.honor = (Gm.honor || 0) + R.honor;
    o.robadoDia = hoyEs(); o.suelta = R.suelta;
    audio.play('loot');
    const debe = { recompensa: R.recompensa, fama: R.fama };
    // (💰 Si un alguacil lo vio, en el acto; si no, cuando él llegue a la oficina —salvo que no llegue—.)
    if (ley.guardiaVe(o.x, o.y)) {
      ley.crimen(o.x, o.y, { testigo: true, yaAvisaron: true, debe });
      decir(TC.gente.robaste(plata, TC.carreta.cuentas({ ...debe, honor: R.honor, testigo: true })), 4);
      return;
    }
    o.cuenta = { clase: 'crimen', x: o.x, y: o.y, debe };
    decir(TC.gente.robaste(plata, 'Honor ' + R.honor + '. ' + TC.gente.vaAContar), 4.5);
  }
  /**
   * 💥 El culatazo: desmayado `culatazo.dura` segundos; al despertar se va a su casa sin contar nada. Si otro lo vio (o
   * un alguacil), ése sí: el robo, si le habías robado; si no, una falta como tirar a alguien con el caballo.
   */
  function culatazo(o) {
    const J = yo(), Gm = g();
    audio.play('hitFlesh');
    Gm.honor = (Gm.honor || 0) + R.culatazo.honor;
    const robado = o.robadoDia === hoyEs();
    o.cuenta = null; o.parado = false; o.espejo = J.x > o.x;
    o.estado = 'caido'; o.t = R.culatazo.dura;
    const vio = robado ? { clase: 'crimen', x: o.x, y: o.y, debe: { recompensa: R.recompensa, fama: R.fama } } : { clase: 'falta', tipo: 'atropello' };
    if (ley.guardiaVe(o.x, o.y)) {
      if (robado) ley.crimen(o.x, o.y, { testigo: true, yaAvisaron: true, debe: vio.debe }); else ley.multar('atropello');
      decir(TC.gente.desmayadoVisto, 4);
      return;
    }
    decir(testigo(o.x, o.y, vio, null, o) ? TC.gente.desmayadoVisto : TC.gente.desmayado, 4);
  }

  /**
   * 🐎 Tu caballo: al galope, si lo alcanzas, lo tiras; si te ve venir de frente, se aparta (tarda un momento en
   * reaccionar: `reac`). Al trote, al tocarlo se aparta de un salto. True si pasó algo.
   */
  function caballo(v, J, pies, dt) {
    if (J.aPie || (J.vel || 0) < 8) { v.reac = 0; return false; }
    const d = dist(v, pies), K2 = V.caballo;
    if (d < K2.choca) {
      if (J.galope) atropellar(v, J); else apartar(v, J);
      return true;
    }
    if (!J.galope || d > K2.esquiva || v.estado === 'aparta') { v.reac = 0; return false; }
    // (De frente: el caballo va hacia él.)
    const ex = (v.x - pies.x) / M, ey = (v.y - pies.y) / PROF / M;
    if (Math.cos(J.rumbo) * ex + Math.sin(J.rumbo) * ey <= 0) { v.reac = 0; return false; }
    v.reac += dt;
    if (v.reac < 0.4) return false;
    apartar(v, J);
    return true;
  }
  /** Un salto al costado del camino del caballo (al lado libre). */
  function apartar(v, J) {
    const px = -Math.sin(J.rumbo), py = Math.cos(J.rumbo), lado = (v.x - J.x) * px + ((v.y - J.y - 7) / PROF) * py >= 0 ? 1 : -1;
    for (const s of [lado, -lado]) {
      const x = v.x + px * s * V.caballo.salto * M, y = v.y + py * s * V.caballo.salto * M * PROF;
      if (!pueblo.choca(x, y, true)) { v.meta = { x, y }; v.estado = 'aparta'; v.reac = 0; return; }
    }
    v.reac = 0;
  }
  /** 💥 Lo tiraste con el caballo: queda en el suelo, golpeado; es falta (o crimen, si muere). */
  function atropellar(v, J) {
    audio.play('hitFlesh');
    v.vida -= V.caballo.golpe;
    v.espejo = J.x > v.x;
    // (Lo empuja para adelante, hacia donde iba el caballo.)
    const x = v.x + Math.cos(J.rumbo) * M, y = v.y + Math.sin(J.rumbo) * M * PROF;
    if (!pueblo.choca(x, y, true)) { v.x = x; v.y = y; }
    asustar(v.x, v.y, V.ven / 2, v);
    if (v.vida <= 0) { morir(v); return; }
    v.estado = 'caido'; v.t = V.caballo.caido;
    falta('atropello', v.x, v.y, v);
  }
  /**
   * 🧨 ESCAPAR DEL CARTUCHO (2026-12-04): el que lo ve —en lo que esté, menos tirado o peleando— va a `escapa`. Lo
   * suelta recién cuando el cartucho ya no está (estalló): si se tapó detrás de una pared, no vuelve a salir a mirarlo.
   * 🔁 (Jueces: antes, al instante; ahora tarda en darse cuenta —`reacciona`—. El que tienes prendido en la mano no es
   * un cartucho del que escapar —se mueve contigo—: a los civiles cerca los asusta y corren a su casa —`asustaMano`—.)
   * True mientras escapa.
   */
  const ESCAPAN = ['local', 'mira', 'manos', 'escondido', 'saca', 'anda', 'sale', 'entra', 'aCasa', 'agachado', 'huye', 'avisa', 'aparta'];
  function escapar(v, dt) {
    const lista = cartuchos();
    if (v.estado === 'escapa') {
      // (Sigue mientras el cartucho exista —`cartuchoDe`—: si ya se puso a salvo, se queda ahí hasta que estalle —antes,
      // a salvo en la vereda, se iba a su casa con el cartucho todavía prendido—.)
      const c = cartuchoDe(lista, v, radioCartucho, M, PROF, pueblo.paredEntre);
      if (!c) { v.escape = null; v.agachaEscape = false; v.rutaDe = null; olvidar(v); v.estado = 'aCasa'; huir(v); return false; }
      pasoEscape(v, c, dt);
      return true;
    }
    if (!ESCAPAN.includes(v.estado)) return false;
    const c = cartuchoQueVe(lista, v, radioCartucho, M, PROF, pueblo.paredEntre);
    if (!c) { olvidar(v); asustaMano(v); return false; }
    if (!reacciona(v, dt, v.local && v.local.seEsconde ? 'cantinero' : 'civil', sentadoAhora(v), c, v.estado === 'saca', pueblo.paredEntre, PROF, M)) return false;
    calma = 0; v.parado = false; v.rutaDe = null; v.escape = null; v.estado = 'escapa';
    pasoEscape(v, c, dt);
    return true;
  }
  function pasoEscape(v, c, dt) {
    const r = pasoDeEscape(v, c, dt, { radio: radioCartucho, M, PROF, pisa: (x, y) => !pueblo.choca(x, y, true), paredEntre: pueblo.paredEntre,
      // (🍺 Los de adentro prueban también salir por la puerta de la sala: afuera, la pared los tapa.)
      rutas: () => (v.local && pueblo.salaDe(v.x, v.y) === v.local.sala ? [[v.local.adentro, { x: v.casa.x, y: v.casa.pies }]] : [])
        .concat([[{ x: v.casa.x, y: v.casa.pies }]]),
      vel: huida().corre, mover: (p, x, y, t) => irA(p, x, y, huida().corre * M, t) });
    v.agachaEscape = r === 'agachado'; v.escapaQuieto = r !== 'corre';
    // (Esperando: agachado, de espaldas al cartucho; de pie —lejos—, mirándolo.)
    if (v.escapaQuieto) v.angulo = v.agachaEscape ? Math.atan2(v.y - c.y, v.x - c.x) : Math.atan2(c.y - v.y, c.x - v.x);
  }
  /**
   * 🧨 Un cartucho prendido en una mano —el tuyo, el del alguacil— a menos de `manoAsusta` metros y a la vista: el civil
   * no espera a ver dónde cae: corre a su casa (después de darse cuenta). El que ya sacó el arma, no: ése te tira.
   */
  function asustaMano(v) {
    if (['saca', 'manos', 'huye', 'avisa', 'escondido', 'agachado'].includes(v.estado)) return;
    const lejos = huida().manoAsusta * M;
    if (!enMano().some((q) => Math.hypot(q.x - v.x, (q.y - v.y) / PROF) < lejos && pueblo.paredEntre(q.x, q.y, v.x, v.y) === null)) return;
    calma = 0; v.parado = false; v.rutaDe = null; huir(v);
  }
  /** Los que están cerca de algo que pasó corren a su casa. */
  function asustar(x, y, metros, excepto = null) {
    calma = 0;
    for (const v of vecinos) if (v !== excepto && afuera(v) && (v.estado === 'anda' || v.estado === 'mira' || v.estado === 'sale' || v.estado === 'aCasa' || v.estado === 'local' || v.estado === 'entra') && dist(v, { x, y }) < metros) huir(v);
  }
  /**
   * 📢 Alguien vio lo que hiciste en (x, y): el que esté más cerca (a menos de `ven` metros) y de pie se lo va a contar
   * al sheriff. `quien`: si es la víctima, va ella (el que tiraste, cuando se levanta). True si alguien va.
   */
  function testigo(x, y, cuenta, quien = null, excepto = null) {
    let w = quien;
    if (!w) {
      let dm = V.ven;
      for (const v of vecinos) {
        if (v === excepto || !afuera(v) || v.estado === 'caido') continue;
        const d = dist(v, { x, y });
        if (d < dm) { dm = d; w = v; }
      }
    }
    if (!w) return false;
    // (Si ya iba a contar una falta y ahora vio un crimen, cuenta el crimen.)
    if (!w.cuenta || cuenta.clase === 'crimen') w.cuenta = cuenta;
    // (🧨 El que escapa de un cartucho, primero escapa: después va a contarlo —`huir` ve la cuenta—.)
    if (w.estado !== 'caido' && w.estado !== 'agachado' && w.estado !== 'escapa') w.estado = 'avisa';
    return true;
  }
  /**
   * ✂️ Un crimen sin víctima —cortar el cable del telégrafo— en (x, y): el honor baja siempre (`honor`); si lo vio un
   * alguacil, en el acto; si no, el vecino más cerca va a contarlo con `debe` ({ recompensa, fama }). Devuelve quién
   * lo vio: 'ley', 'testigo' o 'nadie'.
   */
  function crimenVisto(x, y, debe, honor = 0) {
    const Gm = g();
    Gm.honor = (Gm.honor || 0) + honor;
    if (ley.guardiaVe(x, y)) { ley.crimen(x, y, { testigo: true, yaAvisaron: true, debe }); return 'ley'; }
    if (testigo(x, y, { clase: 'crimen', x, y, debe })) return 'testigo';
    ley.crimen(x, y, { testigo: false });
    return 'nadie';
  }
  /** Una falta: si la vio un alguacil, te cobra él; si no, la víctima (o el que la vio) va a contarla. */
  function falta(tipo, x, y, victima) {
    if (ley.guardiaVe(x, y)) { ley.multar(tipo); return; }
    testigo(x, y, { clase: 'falta', tipo }, victima);
  }
  /** 📢 Llegó a la oficina y contó lo que vio. */
  function entregar(c) {
    if (!c) return;
    if (c.clase === 'crimen') {
      ley.crimen(c.x, c.y, { testigo: true, yaAvisaron: true, debe: c.debe });
      ley.denunciaDelPueblo();
      decir(TC.gente.contoCrimen, 3.5);
    } else if (ley.multar(c.tipo)) decir(TC.gente.contoFalta, 3);
  }
  /**
   * ☠️ Murió (un tiro, el caballo, una explosión). El honor baja siempre; la recompensa y la fama, cuando la ley se
   * entere: en el acto si un alguacil estaba cerca; si no, cuando el testigo llegue a la oficina; si nadie lo vio, lo
   * encuentran a la mañana sin saber quién fue.
   */
  // (🔫 `armado`: te estaba tirando —o sacando el arma—: cuenta como uno que pelea, `muerteArmado`.)
  // (🧨 `ajena`: lo mató la dinamita de otro —la ley, un bandido—: se asustan igual, pero no es cosa tuya.)
  function morir(v, callado = false, armado = false, ajena = false) {
    const lleva = v.cuenta;
    v.estado = 'muerto'; v.vida = 0; v.cuenta = null; v.muertoDia = tiempo().dia;
    muertos().push({ id: v.id, dia: v.muertoDia, x: v.x, y: v.y });
    // (El que iba a contar algo se lo llevó: un crimen que nadie más cuenta lo encuentran a la mañana.)
    if (lleva && lleva.clase === 'crimen') ley.crimen(lleva.x, lleva.y, { testigo: false });
    if (ajena) asustar(v.x, v.y, V.oyen, v);
    else if (armado) muerteArmado(v.x, v.y, v); else muerte(v.x, v.y, v, callado);
  }
  /** ☠️ Lo que pasa con la ley y tu honor por un civil muerto en (x, y). `victima`: no puede ser su propio testigo.
   * `callado`: con el cuchillo —no hubo tiro—, corren sólo los de al lado (`robo.asusta`). */
  function muerte(x, y, victima, callado = false) {
    asustar(x, y, callado ? R.asusta : V.oyen, victima);
    const Gm = g();
    Gm.honor = (Gm.honor || 0) + matar.honor;
    const debe = { recompensa: matar.recompensa, fama: matar.fama }, cuenta = { clase: 'crimen', x, y, debe };
    if (ley.guardiaVe(x, y)) { ley.crimen(x, y, { testigo: true, yaAvisaron: true, debe }); decir(TC.gente.mataste('ley'), 4); }
    else if (testigo(x, y, cuenta, null, victima)) decir(TC.gente.mataste('testigo'), 4);
    else { ley.crimen(x, y, { testigo: false }); decir(TC.gente.mataste('nadie'), 4); }
  }

  // ── Lo que les llega ──
  /** 🔊 Un tiro (o, `fuerte`, una explosión) en (x, y): cerca, al suelo un momento; todos, a su casa. */
  // (🔫 `deJames`: el tiro es tuyo —para el primer tiro en la cantina, `provocar`—. `y`: los pies del que tiró.)
  function oirTiro(x, y, fuerte = false, deJames = false) {
    if (!pueblo.dentroDe(x, y, V.oyen * M * 2)) return;
    if (deJames) provocar(x, y);
    calma = 0;
    jinetesOyen(x, y, fuerte);
    for (const v of vecinos) {
      // (🐛 Juez: el que está sacando el arma —o con las manos arriba— no se distrae con otro tiro: cada tiro le cortaba
      // el desenfunde, y el cantinero nunca llegaba a sacar la escopeta.)
      if (!afuera(v) || v.estado === 'caido' || v.estado === 'agachado' || v.estado === 'avisa' || v.estado === 'huye' || v.estado === 'saca' || v.estado === 'manos' || v.estado === 'escapa') continue;
      const d = dist(v, { x, y });
      if (d > V.oyen * (fuerte ? 2 : 1)) continue;
      // (🍺 Los de la cantina, si el tiro fue afuera y ellos están adentro: se agachan ahí mismo hasta que pase.)
      if (v.local && pueblo.salaDe(v.x, v.y) === v.local.sala && pueblo.salaDe(x, y) !== v.local.sala) { v.estado = 'escondido'; continue; }
      if (vaAPelear(v)) { sacar(v); continue; }   // (🔫 los de la cantina que se animan)
      if (d < V.agacha) { v.estado = 'agachado'; v.t = azar(V.agachados[0], V.agachados[1]); v.angulo = Math.atan2(y - v.y, x - v.x); }
      else huir(v);
    }
  }
  /** La columna del cuerpo de cada uno, para las balas (world/cuerpos.js). */
  // (🍺 El cantinero, mientras saca la escopeta, sigue agachado detrás de la barra.)
  const columna = (v) => columnaDe(v.x, v.y, v.estado === 'agachado' || v.estado === 'caido' || v.estado === 'escondido' || (v.estado === 'escapa' && v.agachaEscape) || (v.estado === 'saca' && v.local && v.local.barra) ? 'agachado' : sentadoAhora(v) ? 'sentado' : 'pie', K, M);
  /** 🍺 Si está sentado en su silla (los de la cantina, en lo suyo o mirándote). */
  const sentadoAhora = (v) => !!v.local && v.local.sentado && (v.estado === 'local' || v.estado === 'mira');
  /** 🔫 Una bala de (x0, y0) a (x1, y1): si le pega a uno, true (o 'tapa', si se la llevó una cobertura baja). */
  function bala(x0, y0, x1, y1, golpe) {
    let mejor = null;
    for (const v of vecinos) {
      if (!afuera(v)) continue;
      const col = columna(v), t = tocaCuerpo(x0, y0, x1, y1, col);
      if (t !== null && (!mejor || t < mejor.t)) mejor = { t, v, col };
    }
    // (🐎 Los jinetes de paso y el de la carreta: igual, sin arma.)
    for (const j of [...jinetes, ...(descargador ? [descargador] : [])]) {
      if (j.muerto || j.estado === 'adentro' || j.estado === 'pelea') continue;
      const col = j.montado ? columnaMontado(j.x, j.y - 10.5, K, M) : columnaDe(j.x, j.y, 'pie', K, M), t = tocaCuerpo(x0, y0, x1, y1, col);
      if (t !== null && (!mejor || t < mejor.t)) mejor = { t, j, col };
    }
    if (!mejor) return false;
    if (mejor.j) {
      const dano = danioEnColumna(golpe, mejor.col, 'guardia');
      if (dano.tapada) return 'tapa';
      matarDePaso(mejor.j);
      return true;
    }
    const dano = danioEnColumna(golpe, mejor.col, 'guardia');
    if (dano.tapada) { huir(mejor.v); return 'tapa'; }
    // (No tienen arma: como un pasajero del tren, un tiro los mata. 🔫 El que estaba sacando la suya, como uno que pelea.)
    // (🔁 Juez: el que saca ya tiene sus 100 de vida —la misma que va a tener peleando—: el daño por zonas, como a todos
    // los que pelean *(Santi: "todo el que pelea, 100 de vida")*. Si no lo mata, termina de sacar herido.)
    if (mejor.v.estado === 'saca') {
      mejor.v.vida -= dano.puntos;
      if (mejor.v.vida > 0) return true;
    }
    morir(mejor.v, false, mejor.v.estado === 'saca');
    return true;
  }
  /** 🧨 La explosión: a cada uno lo que le toque (`danio(x, y, agachado)`); si no lo mata, lo tira. */
  // (🧨 `deJames`: la tiraste tú; si fue la de la ley o la de un bandido, los muertos no son cosa tuya.)
  function explosion(x, y, danio, deJames = true) {
    for (const j of [...jinetes, ...(descargador ? [descargador] : [])]) {
      if (j.muerto || j.estado === 'adentro' || j.estado === 'pelea') continue;
      if (danio(j.x, j.y, false) >= V.vida) matarDePaso(j, false, false, !deJames);
    }
    for (const v of vecinos) {
      if (!afuera(v)) continue;
      // (🔁 Juez: el escondido —detrás de la barra, debajo de la mesa— también está agachado.)
      const puntos = danio(v.x, v.y, v.estado === 'agachado' || v.estado === 'escondido' || (v.estado === 'escapa' && v.agachaEscape));
      if (puntos <= 0) continue;
      v.vida -= puntos;
      // (🐛 Juez: el que sacaba el arma, también como uno que pelea.)
      if (v.vida <= 0) morir(v, false, v.estado === 'saca', !deJames);
      else { v.estado = 'caido'; v.t = V.caballo.caido; v.espejo = x > v.x; }
    }
  }
  /** 🗣️ Con quién se puede hablar desde los pies (x, pies): los que andan en lo suyo. */
  function cerca(x, pies) {
    let mejor = null, dm = C.para;
    for (const v of vecinos) {
      if (v.estado !== 'anda' && v.estado !== 'mira' && v.estado !== 'local') continue;
      const d = Math.hypot(v.x - x, v.y - pies);
      if (d < dm) { dm = d; mejor = v; }
    }
    return mejor;
  }

  // ── 🎨 El dibujo ──
  /** Lo que tiene alto, para ordenar con lo demás del campo: [{ y, draw }]. `luz`: la de la gente del campo. */
  function cosas(r, noche, enVista, luz = 0) {
    const out = [], hoy = tiempo().dia;
    const persona = (v, o) => dibujarPersona(r, {
      tipo: v.tipo, x: v.x, pies: v.y, angulo: v.angulo, interior: true, luz, modo: o.modo, escala: v.id === 'chico' ? 0.72 : 1, fase: o.fase,
      nuevo: { arma: null, empuna: 0, funda: false, aspecto: v.aspecto, ...(o.piernas ? { piernas: o.piernas } : o.fase == null ? { piernas: 'quieto' } : {}),
        ...(o.brazos ? { brazos: o.brazos } : {}) },
    });
    for (const v of vecinos) {
      if (v.estado === 'adentro' || v.estado === 'pelea' || !enVista(v.x, v.y, 60)) continue;
      // (🔫 Sacando el arma —la seña—: el desenfunde de los guardias del tren —la mano a la culata, el revólver para arriba,
      // hacia adelante—, de pie. 🔁 Con el arma baja, el revólver se leía como un arma larga. El cantinero, agachado
      // detrás de la barra: la escopeta está abajo, recién se ve cuando se levanta.)
      if (v.estado === 'saca') {
        const barra = !!v.local.barra, p = 1 - Math.max(0, v.t) / (v.tSaca || 1), d = p < 0.45 ? 0 : p < 0.75 ? 1 : 2;
        out.push({ y: v.y, draw: () => dibujarPersona(r, { tipo: v.tipo, x: v.x, pies: v.y, angulo: v.angulo, interior: true, luz,
          nuevo: barra ? { arma: null, funda: false, aspecto: v.aspecto, piernas: 'agachado' }
            : { arma: v.local.arma, funda: true, desenfunda: d, enfundado: d === 0, aspecto: v.aspecto, piernas: 'quieto' } }) });
        continue;
      }
      if (v.estado === 'muerto') {
        if (v.muertoDia === hoy) out.push({ y: v.y, draw: () => tendidoNuevo(r, v.x, v.y, { tipo: 'pasajero', modo: 'muerto', sangre: true, espejo: v.espejo, aspecto: v.aspecto }) });
        continue;
      }
      if (v.estado === 'caido') { out.push({ y: v.y, draw: () => tendidoNuevo(r, v.x, v.y, { tipo: 'pasajero', modo: 'desmayado', sinZ: true, espejo: v.espejo, aspecto: v.aspecto }) }); continue; }
      // (🍺 Los de la cantina en su silla: sentados como los pasajeros del tren; los del póker, con las cartas, como los
      // guardias de franco.)
      if (sentadoAhora(v)) {
        out.push({ y: v.y, draw: () => dibujarPersona(r, { tipo: v.tipo, x: v.x, pies: v.y, angulo: v.angulo, interior: true, luz,
          nuevo: { arma: null, funda: false, aspecto: v.aspecto, piernas: 'sentado', ...(v.local.cartas && v.estado === 'local' ? { brazos: 'cartas' } : { accion: 'quieto' }) } }) });
        continue;
      }
      const corre = v.estado === 'huye' || v.estado === 'avisa' || v.estado === 'aparta' || v.estado === 'escapa';
      const quieto = v.estado === 'mira' || v.estado === 'manos' || v.estado === 'agachado' || v.estado === 'escondido' || v.estado === 'local' || (v.estado === 'anda' && v.parado) || (v.estado === 'escapa' && v.escapaQuieto);
      out.push({ y: v.y, draw: () => {
        const fig = persona(v, { modo: corre ? 'correr' : 'caminar', fase: quieto ? null : v.recorrido, piernas: v.estado === 'agachado' || v.estado === 'escondido' || (v.estado === 'escapa' && v.agachaEscape) ? 'agachado' : null,
          brazos: v.estado === 'manos' ? 'arriba' : null });
        // (📢 El que corre a contarle al sheriff, con el "!" arriba: si quieres que no llegue, ya sabes quién es.)
        if (fig && v.estado === 'avisa') dibujarAviso(r, v.x, fig.arriba, 'alerta');
      } });
    }
    dibujarJinetes(r, noche, enVista, luz, persona, out);
    if (vendedor && !noche && calma >= V.vuelven && enVista(vendedor.x, vendedor.y, 60)) {
      out.push({ y: vendedor.y, draw: () => persona({ ...vendedor, tipo: 'pasajero', angulo: Math.PI / 2, id: 'vendedor' }, { modo: 'caminar', fase: null }) });
    }
    return out;
  }

  // ── 🐎 LOS JINETES DE PASO Y EL DE LA CARRETA (etapa 2) *(Santi: "hay gente que va a caballo")*. CAMPO.pueblo.jinetes. ──
  // (Llegan y se van por el medio de la calle: 🔁 con la calle angosta, el carril de abajo es el de las carretas
  // estacionadas, y el de arriba el de los caballos atados.)
  const J2 = C.jinetes, calleY = wy(pueblo.plano.calle.y1 + 24);
  let jinetes = [], proximo = azar(5, 15), cuerpos = [], cuenta = 0;
  /** Las dos puntas de la calle principal (por donde llegan y se van). */
  const puntas = [{ x: pueblo.caja.x0 - 30, y: calleY }, { x: pueblo.caja.x1 + 30, y: calleY }];
  /** Los lugares para atar en cada palenque (tres por palenque), menos el de la oficina —ése es de los alguaciles—. */
  const lugares = pueblo.palenques.filter((p) => Math.abs(p.x - oficina.x) > 160)
    .flatMap((p, i) => pueblo.atados(p, 3).map((s, k) => ({ ...s, clave: i * 10 + k, p })));
  // (Ocupado desde que alguien eligió ese lugar hasta que se fue con su caballo.)
  const libre = (s) => !jinetes.some((j) => j.lugar === s && !j.muerto && ['llega', 'entra', 'adentro', 'vuelve', 'corre', 'manos', 'caido', 'avisa', 'pelea'].includes(j.estado));
  /** Uno nuevo: elige adónde va, el lugar libre más cerca de esa puerta, y por qué punta llega. */
  function llega() {
    const destino = J2.destinos[Math.floor(Math.random() * J2.destinos.length)], puerta = puertaDe(destino);
    const s = lugares.filter(libre).sort((a, b) => Math.abs(a.x - puerta.x) - Math.abs(b.x - puerta.x))[0];
    if (!s) return;
    const desde = puntas[Math.random() < 0.5 ? 0 : 1];
    cuenta++;
    jinetes.push({ jinete: true, id: cuenta, aspecto: aspectoFijo('pasajero', 200 + cuenta * 7), x: desde.x, y: desde.y, rumbo: 0, vel: 0, gallop: 0, pose: 0,
      montado: true, de: desde.x, estado: 'llega', camino: [{ x: s.x, y: calleY }, { x: s.x, y: s.y }], lugar: s, puerta, t: 0, recorrido: 0, angulo: 0, caballo: null });
  }
  /** Montado: avanza hacia el próximo punto de su camino. True si llegó al último. */
  function cabalgar(j, vel, dt) {
    const q = j.camino[0];
    if (!q) return true;
    const dx = q.x - j.x, dy = (q.y - j.y) / PROF, d = Math.hypot(dx, dy), paso = vel * dt;
    if (d > 0.01) j.rumbo = Math.atan2(dy, dx);
    j.vel = vel; j.gallop += dt * (vel / J2.galope);
    const crudo = Math.sin(j.rumbo) * 4;
    if (Math.abs(crudo - j.pose) > 0.8) j.pose = Math.max(-4, Math.min(4, Math.round(crudo)));
    if (d <= paso) { j.x = q.x; j.y = q.y; j.camino.shift(); return !j.camino.length; }
    j.x += (dx / d) * paso; j.y += (dy / d) * paso * PROF;
    return false;
  }
  /** A pie, como los vecinos. */
  const caminar = (j, x, y, vel, dt) => irA(j, x, y, vel, dt);
  /** Se va por la punta más cerca: montado (al trote o al galope) o a pie. */
  function irse(j, apurado) {
    const p = puntas.reduce((a, b) => (Math.abs(b.x - j.x) < Math.abs(a.x - j.x) ? b : a));
    j.camino = [{ x: j.x, y: calleY }, p];
    j.estado = j.montado ? (apurado ? 'huye' : 'seVa') : 'seVaAPie';
  }
  function actualizarJinetes(dt) {
    const deDia = tiempo().parte <= 1;
    if (deDia && calma >= V.vuelven && (proximo -= dt) <= 0) {
      proximo = azar(J2.cada[0], J2.cada[1]);
      if (jinetes.filter((j) => !j.muerto).length < J2.max) llega();
    }
    const J = yo(), pies = { x: J.x, y: J.y + 7 };
    for (const j of jinetes) {
      const c = j.caballo;
      // (El caballo suelto se va solo, al galope —también el de uno que mataste—.)
      if (c && c.suelto && !c.fuera) {
        const q = c.camino[0];
        const dx = q.x - c.x, dy = (q.y - c.y) / PROF, d = Math.hypot(dx, dy), paso = J2.galope * dt;
        c.rumbo = Math.atan2(dy, dx); c.gallop += dt;
        if (d <= paso) { c.x = q.x; c.y = q.y; c.camino.shift(); if (!c.camino.length) c.fuera = true; }
        else { c.x += (dx / d) * paso; c.y += (dy / d) * paso * PROF; }
      }
      if (j.muerto) continue;
      // 🧨 (A pie, un cartucho a la vista: escapa —world/huida.js— y después corre a su caballo. Montado, ya se va al
      // galope con el tiro.)
      if (!j.montado && ['entra', 'vuelve', 'corre', 'seVaAPie', 'avisa'].includes(j.estado)) {
        const cj = cartuchoDe(cartuchos(), j, radioCartucho, M, PROF, pueblo.paredEntre);
        if (cj && reacciona(j, dt, 'civil')) {
          if (j.estado === 'entra' || j.estado === 'vuelve') j.estado = 'corre';
          pasoDeEscape(j, cj, dt, { radio: radioCartucho, M, PROF, pisa: (x, y) => !pueblo.choca(x, y, true), paredEntre: pueblo.paredEntre,
            vel: huida().corre, mover: (p, x, y, t) => caminar(p, x, y, huida().corre * M, t) });
          continue;
        }
        if (!cj) { j.escape = null; olvidar(j); }
        // (🧨 Un cartucho prendido en una mano, cerca: corre a su caballo.)
        if ((j.estado === 'entra' || j.estado === 'vuelve') && enMano().some((q) => Math.hypot(q.x - j.x, (q.y - j.y) / PROF) < huida().manoAsusta * M)) j.estado = 'corre';
      }
      // (🙌 A pie, si le apuntas de cerca: las manos arriba —o, uno de cada `saca`, el revólver—.)
      if (!j.montado && ['entra', 'vuelve', 'corre', 'seVaAPie'].includes(j.estado) && (J.empuna || 0) >= 0.5 && dist(j, pies) <= R.manos && apuntado(j, V.apuntado)) {
        if (j.saca == null) j.saca = Math.random() < R.saca;
        if (j.saca) desenfundar(j); else manosArriba(j);
        continue;
      }
      switch (j.estado) {
        case 'manos':
          manos(j, J, pies, dt);
          break;
        case 'caido':
          if ((j.t -= dt) <= 0) j.estado = 'corre';
          break;
        case 'avisa':
          // (📢 Le robaste: a la oficina, y después a su caballo.)
          if (caminar(j, oficina.x, oficina.pies, 14 * V.corre, dt)) { const q = j.cuenta; j.cuenta = null; entregar(q); j.estado = 'corre'; }
          break;
        case 'llega':
          if (cabalgar(j, J2.trote, dt)) {
            // (Se baja: el caballo queda atado, mirando para donde vino.)
            // (Todos los atados mirando para el mismo lado, como los de los alguaciles: 🔁 dados vuelta quedaban cola con cola.)
            j.caballo = { x: j.x, y: j.y, rumbo: 0, suelto: false, gallop: 0 };
            j.montado = false; j.x += 8; j.y += 4; j.estado = 'entra';
          }
          break;
        case 'entra':
          if (caminar(j, j.puerta.x, j.puerta.pies, 14, dt)) { j.estado = 'adentro'; j.t = azar(J2.adentro[0], J2.adentro[1]); }
          break;
        case 'adentro':
          if ((j.t -= dt) <= 0 && calma >= V.vuelven) { j.x = j.puerta.x; j.y = j.puerta.pies; j.estado = j.caballo && !j.caballo.suelto ? 'vuelve' : 'seVaAPie'; if (j.estado === 'seVaAPie') irse(j); }
          break;
        case 'vuelve': case 'corre': {
          const vel = j.estado === 'corre' ? 14 * V.corre : 14;
          if (!j.caballo || j.caballo.suelto) { irse(j, true); break; }
          if (caminar(j, j.caballo.x - 8, j.caballo.y + 4, vel, dt)) {
            j.x = j.caballo.x; j.y = j.caballo.y; j.rumbo = j.caballo.rumbo; j.caballo = null; j.montado = true;
            irse(j, j.estado === 'corre');
          }
          break;
        }
        case 'seVa': case 'huye':
          if (cabalgar(j, j.estado === 'huye' ? J2.galope : J2.trote, dt)) j.fuera = true;
          break;
        case 'seVaAPie':
          if (!j.camino.length || caminar(j, j.camino[0].x, j.camino[0].y, 14 * (calma < V.vuelven ? V.corre : 1), dt)) { j.camino.shift(); if (!j.camino.length) j.fuera = true; }
          break;
      }
    }
    // (Se fueron del todo —él y su caballo—: fuera de la lista.)
    jinetes = jinetes.filter((j) => !(j.fuera && (!j.caballo || j.caballo.fuera || !j.caballo.suelto)) || j.muerto);
  }
  /** 🔊 Un tiro: el montado se va al galope; el de a pie corre a su caballo; los caballos atados se pueden soltar. */
  function jinetesOyen(x, y, fuerte) {
    const lejos = J2.espanta * (fuerte ? 2 : 1);
    for (const j of jinetes) {
      if (j.muerto) continue;
      const c = j.caballo;
      if (c && !c.suelto && dist(c, { x, y }) < lejos && Math.random() < J2.suelta) {
        c.suelto = true;
        const p = puntas.reduce((a, b) => (Math.abs(b.x - c.x - (c.x - x)) < Math.abs(a.x - c.x - (c.x - x)) ? b : a));
        c.camino = [{ x: c.x, y: calleY }, p];
      }
      if (dist(j, { x, y }) > V.oyen * (fuerte ? 2 : 1)) continue;
      if (j.estado === 'llega' || j.estado === 'seVa') irse(j, true);
      else if (j.estado === 'entra' || j.estado === 'vuelve') j.estado = 'corre';
      else if (j.estado === 'adentro') j.t = Math.max(j.t, 5);
    }
  }
  /**
   * 🔫 No levanta las manos: saca el revólver y pelea como un alguacil a pie (world/ley.js, `pistolero`). Sus tiros
   * asustan al pueblo; muerto, es un civil muerto; si te alejas, vuelve a ser un jinete que corre a su caballo.
   */
  function desenfundar(j) {
    j.estado = 'pelea';
    audio.play('cock');
    decir(TC.gente.saca, 2.5);
    asustar(j.x, j.y, R.asusta);
    ley.pistolero({ x: j.x, y: j.y, aspecto: j.aspecto,
      alTirar: (x, y) => oirTiro(x, y),
      // (🔁 Te estaba tirando: como uno que pelea —Santi eligió "como combatiente"—.)
      alMorir: (m, ajena) => { j.x = m.x; j.y = m.y; matarDePaso(j, false, true, ajena); },
      seVa: (m) => { j.x = m.x; j.y = m.y; j.estado = 'corre'; } });
  }
  // ── 🔫 LOS DE LA CANTINA QUE PELEAN (2026-12-03) *(Santi: "los civiles no pueden quedarse sin hacer nada, haría que el cantinero, si no le estás apuntando a él saque una escopeta de doble cañón y me dispare los dos tiros seguidos. Si no lo matás recarga y vuelve a disparar dos escopetazos seguidos. Los que están sentados o por ahí que algunos saquen un revólver y disparen y otros que huyan")*. Quién y hasta qué fama tuya, en
  // data/adentro.js; los números, en CAMPO.pueblo.gente.armados. ──
  const AR = V.armados;
  /**
   * Si éste saca el arma ahora: tiene una, se anima con tu fama (`pelea`), está en su sala y tú también, y no está
   * con las manos arriba, tirado o yendo a contar.
   */
  function vaAPelear(v) {
    const L = v.local;
    if (!AR || !AR.activa || !L || !L.arma || (g().fame || 0) >= L.pelea) return false;
    if (!['local', 'mira', 'escondido', 'entra', 'sale'].includes(v.estado) || v.cuenta) return false;
    const J = yo();
    return pueblo.salaDe(v.x, v.y) === L.sala && pueblo.salaDe(J.x, J.y + 7) === L.sala;
  }
  /** La seña: el arma en la mano, baja, `saca` segundos (se oye el martillo). */
  function sacar(v) {
    // (🔁 Juez: no sacan todos a la vez —con fama 0 eran cinco tiros juntos—: cada uno que ya está sacando en la sala
    // le suma `escalon` segundos al siguiente.)
    const antes = vecinos.filter((o) => o !== v && o.estado === 'saca' && o.local && v.local && o.local.sala === v.local.sala).length;
    v.estado = 'saca'; v.t = v.tSaca = azar(AR.saca[0], AR.saca[1]) + antes * (AR.escalon || 0); v.parado = true;
    audio.play('cock');
  }
  /** 🔫 A los tiros, como un alguacil a pie (world/ley.js, `pistolero`); el cantinero, desde la barra. */
  function desenfundarLocal(v) {
    const L = v.local, primero = !vecinos.some((o) => o !== v && o.estado === 'pelea');
    v.estado = 'pelea';
    if (L.barra) decir(TC.gente.escopeta, 3); else if (primero) decir(TC.gente.sacan, 2.5);
    // (Los demás no se meten en el pasillo del cantinero: `evita`, su lugar.)
    const cantinero = vecinos.find((o) => o.local && o.local.barra && o.local.sala === L.sala);
    ley.pistolero({ x: v.x, y: v.y, aspecto: v.aspecto, arma: L.arma, sala: L.sala, vida: v.vida > 0 ? v.vida : V.vida, barra: L.barra ? AR.barra : null, punteria: AR.punteria,
      evita: !L.barra && cantinero ? { x: cantinero.local.x, y: cantinero.local.y } : null,
      olvidan: AR.olvidan,
      // (El cantinero: si le apuntas, no se levanta.)
      teApunta: (m) => (yo().empuna || 0) >= 0.5 && apuntado(m, V.apuntado),
      alTirar: (x, y) => oirTiro(x, y),
      alMorir: (m, ajena) => { v.x = m.x; v.y = m.y; morir(v, false, true, ajena); },
      // (Lo dejó: el cantinero se queda agachado detrás de la barra; los demás, a su casa.)
      // (🐛 Juez: se lleva la vida que le quedó; si vuelve a sacar, no arranca de nuevo con 100.)
      seVa: (m) => { v.x = m.x; v.y = m.y; v.vida = m.h.vida; v.rutaDe = null; v.estado = L.seEsconde ? 'escondido' : 'huye'; } });
  }
  /**
   * ☠️ Murió uno que te tiraba *(Santi eligió: "como combatiente")*: el honor baja un poco (`muerte.honor`); la
   * recompensa y la fama, como por un alguacil, sólo si alguien lo vio. El asesinato entero queda para el que no te
   * amenazó.
   */
  function muerteArmado(x, y, victima) {

    asustar(x, y, V.oyen, victima);
    const Gm = g(), Mu = AR.muerte;
    Gm.honor = (Gm.honor || 0) + Mu.honor;
    const debe = { recompensa: Mu.recompensa, fama: Mu.fama }, cuenta = { clase: 'crimen', x, y, debe };
    if (ley.guardiaVe(x, y)) { ley.crimen(x, y, { testigo: true, yaAvisaron: true, debe }); decir(TC.gente.matasteArmado('ley'), 4); }
    else if (testigo(x, y, cuenta, null, victima)) decir(TC.gente.matasteArmado('testigo'), 4);
    else decir(TC.gente.matasteArmado('nadie'), 4);
  }
  /**
   * 🔫 EL PRIMER TIRO EN LA CANTINA (2026-12-03) *(Santi eligió: "el primer tiro es un crimen")*: matar al que te saca un
   * arma cuenta como combatiente, pero la pelea la empezaste tú: tu primer tiro en una sala con gente —sin que nadie te
   * estuviera tirando— es un crimen con testigo (`provocar`: honor, recompensa y fama). Lo cuenta uno de los que no
   * pelean, corriendo a la oficina; si todos pelean, se sabe igual. Una vez por tiroteo.
   */
  function provocar(x, y) {
    const P = AR && AR.activa && AR.provocar, sala = pueblo.salaDe(x, y);
    if (!P || !sala || provocadas.has(sala)) return;
    const ahi = vecinos.filter((v) => v.local && v.local.sala === sala && afuera(v) && v.estado !== 'caido' && pueblo.salaDe(v.x, v.y) === sala);
    if (!ahi.length) return;
    // (Ya te tiraban —los de la sala, o hace un momento alguien—: no la empezaste tú.)
    // (🐛 Juez: ni si la ley del pueblo ya está a los tiros contigo —sus tiros no los oye la gente de acá—.)
    if (calma < P.calma || ley.peleando || vecinos.some((v) => v.local && v.local.sala === sala && (v.estado === 'pelea' || v.estado === 'saca'))) return;
    provocadas.add(sala);
    const Gm = g();
    Gm.honor = (Gm.honor || 0) + P.honor;
    const debe = { recompensa: P.recompensa, fama: P.fama };
    if (ley.guardiaVe(x, y)) { ley.crimen(x, y, { testigo: true, yaAvisaron: true, debe }); decir(TC.gente.provocaste('ley'), 4); return; }
    const w = ahi.find((v) => !vaAPelear(v));
    if (w) { testigo(x, y, { clase: 'crimen', x, y, debe }, w); decir(TC.gente.provocaste('testigo'), 4); }
    else { ley.crimen(x, y, { testigo: true, debe }); decir(TC.gente.provocaste('todos'), 4); }
  }
  /** ☠️ Uno de paso (o el de la carreta): como un vecino, un crimen; el cuerpo queda ese día. */
  function matarDePaso(j, callado = false, armado = false, ajena = false) {
    j.muerto = true; j.estado = 'muerto';
    if (j.caballo) { j.caballo.suelto = true; const p = puntas[j.x < (pueblo.caja.x0 + pueblo.caja.x1) / 2 ? 0 : 1]; j.caballo.camino = [{ x: j.caballo.x, y: calleY }, p]; }
    if (j.montado) { j.montado = false; j.caballo = { x: j.x, y: j.y, rumbo: j.rumbo, suelto: true, gallop: 0, camino: [puntas[Math.cos(j.rumbo) < 0 ? 0 : 1]] }; }
    cuerpos.push({ x: j.x, y: j.y, aspecto: j.aspecto, dia: tiempo().dia });
    if (ajena) asustar(j.x, j.y, V.oyen, j);
    else if (armado) muerteArmado(j.x, j.y, j); else muerte(j.x, j.y, j, callado);
  }

  /**
   * 🔪 CUERPO A CUERPO (2026-12-03) *(Santi: "hacé el ataque cuerpo a cuerpo tal cual está en el tren, con el cuchillo y
   * el culatazo")*: los que tienes a `alcance` metros de los pies (x, pies), para el golpe de campoScene. Son civiles,
   * como los pasajeros del tren: no pelean. El cuchillo los mata (callado: corren sólo los de al lado); la culata los
   * deja desmayados (el culatazo de robar). (El de la carreta del almacén, no: no tiene cómo quedar tirado.)
   */
  function aMano(x, pies, alcance) {
    const out = [], P0 = { x, y: pies };
    for (const v of vecinos) {
      if (!afuera(v) || dist(v, P0) > alcance) continue;
      out.push({ x: v.x, y: v.y, civil: true, matar: () => morir(v, true, v.estado === 'saca'), noquear: () => culatazo(v) });
    }
    for (const j of jinetes) {
      if (j.muerto || j.montado || j.estado === 'adentro' || j.estado === 'pelea' || dist(j, P0) > alcance) continue;
      out.push({ x: j.x, y: j.y, civil: true, matar: () => matarDePaso(j, true), noquear: () => culatazo(j) });
    }
    return out;
  }

  // ── 📦 El de la carreta del almacén: de mañana va y viene con un cajón al hombro ──
  const D2 = J2.descarga;
  const carretaP = { x: wx(D2.carreta[0]), y: wy(D2.carreta[1]) }, puestoP = { x: wx(D2.puesto[0]), y: wy(D2.puesto[1]) };
  let descargador = null;
  function actualizarDescarga(dt) {
    const deManana = tiempo().parte === 0;
    if (!descargador && deManana && calma >= V.vuelven) descargador = { aspecto: aspectoFijo('pasajero', 91), x: carretaP.x, y: carretaP.y, angulo: 0, recorrido: 0, lleva: true, estado: 'carga' };
    const d = descargador;
    if (!d || d.muerto) return;
    if (calma < V.vuelven || !deManana) {
      // (Con tiros, o terminada la mañana, se mete en el almacén y no sale hasta mañana.)
      if (caminar(d, puestoP.x, puestoP.y, D2.vel * (calma < V.vuelven ? V.corre : 1), dt)) descargador = null;
      d.estado = 'huye';
      return;
    }
    const meta = d.lleva ? puestoP : carretaP;
    if (caminar(d, meta.x, meta.y, D2.vel, dt)) d.lleva = !d.lleva;
  }

  function dibujarJinetes(r, noche, enVista, luz, persona, out) {
    const T0 = CONFIG.ambiente.zancadaCada, hoy = tiempo().dia;
    const caballoSolo = (c, corriendo) => {
      const alOeste = Math.cos(c.rumbo || 0) < 0;
      r.ctx.save();
      if (alOeste) { r.ctx.translate(Math.round(c.x) * 2, 0); r.ctx.scale(-1, 1); }
      const zancada = corriendo ? { t: ((c.gallop % T0) + T0) % T0, T: T0 } : null;
      const montura = dibujarAnimal(r, c.x, c.y, zancada, zancada ? Math.round(Math.cos((zancada.t / T0 - 0.15) * Math.PI * 2) * 1.2) : 0, 1, 0, null, noche);
      dibujarSilla(r, montura, null);
      r.ctx.restore();
    };
    for (const j of jinetes) {
      const c = j.caballo;
      if (c && !c.fuera && enVista(c.x, c.y)) out.push({ y: c.y + 7, draw: () => caballoSolo(c, c.suelto) });
      if (j.muerto || j.estado === 'adentro' || j.estado === 'pelea' || j.fuera || !enVista(j.x, j.y)) continue;
      if (j.estado === 'caido') { out.push({ y: j.y, draw: () => tendidoNuevo(r, j.x, j.y, { tipo: 'pasajero', modo: 'desmayado', sinZ: true, espejo: j.espejo, aspecto: j.aspecto }) }); continue; }
      if (j.montado) {
        out.push({ y: j.y + 7, draw: () => {
          const zancada = { t: ((j.gallop % T0) + T0) % T0, T: T0 }, trote = Math.round(Math.cos((zancada.t / T0 - 0.15) * Math.PI * 2) * 1.2), alOeste = Math.cos(j.rumbo) < 0;
          r.ctx.save();
          if (alOeste) { r.ctx.translate(Math.round(j.x) * 2, 0); r.ctx.scale(-1, 1); }
          const montura = dibujarAnimal(r, j.x, j.y, zancada, trote, 1, j.pose, null, noche);
          dibujarJinete(r, montura.asiento.x, montura.asiento.y, j.pose, 2, { detalles: 'banda', aspecto: j.aspecto, ent: j }, montura);
          montura.adelante();
          r.ctx.restore();
        } });
        continue;
      }
      const corre = j.estado === 'corre' || j.estado === 'avisa' || (j.estado === 'seVaAPie' && calma < V.vuelven);
      const enManos = j.estado === 'manos';
      out.push({ y: j.y, draw: () => {
        const fig = persona({ ...j, tipo: 'pasajero', id: 'jinete' }, { modo: corre ? 'correr' : 'caminar', fase: enManos ? null : j.recorrido, brazos: enManos ? 'arriba' : null });
        if (fig && j.estado === 'avisa') dibujarAviso(r, j.x, fig.arriba, 'alerta');
      } });
    }
    for (const b of cuerpos) if (b.dia === hoy && enVista(b.x, b.y)) out.push({ y: b.y, draw: () => tendidoNuevo(r, b.x, b.y, { tipo: 'pasajero', modo: 'muerto', sangre: true, aspecto: b.aspecto }) });
    // 📦 (El de la carreta, con el cajón al hombro cuando va al puesto.)
    const d = descargador;
    if (d && !d.muerto && enVista(d.x, d.y)) out.push({ y: d.y, draw: () => {
      const fig = persona({ ...d, tipo: 'pasajero', id: 'descarga' }, { modo: d.estado === 'huye' ? 'correr' : 'caminar', fase: d.recorrido });
      if (d.lleva && d.estado !== 'huye' && fig) {
        const PT = CONFIG.estilo.punto / 4, luzC = noche ? CONFIG.tresCuartos.sueloNoche : 0;
        // (Arriba del hombro, apoyado en la cabeza: 🔁 a la altura del pecho le tapaba la cara.)
        pintarTapando(r.ctx, Math.round(d.x / PT) - 3, Math.round(fig.arriba / PT) - 9, 10, 11, luzC, (R) => pintarCajon(R, 8, 3, 6));
      }
    } });
  }

  return { actualizar, cerca, oirTiro, bala, explosion, cosas, vecinos, get calma() { return calma; }, crimenVisto,
    // 🙌 Robarle a punta de pistola (campoScene: el cartel y [E]).
    rendidoCerca, usarRendido, queLeHago,
    // 🔪 El cuerpo a cuerpo (campoScene).
    aMano,
    get jinetes() { return jinetes; }, get descargador() { return descargador; }, llega,
    /** 🧱 Los caballos atados: con ellos choca James (como con los de los alguaciles). */
    chocaCaballo: (x, y) => jinetes.some((j) => j.caballo && !j.caballo.suelto && Math.abs(x - j.caballo.x) < 14 && Math.abs(y - j.caballo.y) < 4) };
}

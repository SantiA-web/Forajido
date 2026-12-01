/**
 * ⚖️ LA LEY EN EL CAMPO (etapa 6 del campo con vida; los números en CAMPO.ley, data/campo.js) *(Santi, 2026-11-30:
 * "Siempre hay ley, pero no siempre me buscan a mí"; "Los alguaciles salen a buscar por crimen, corren velozmente a
 * dónde ocurrió… si pasan días sin pistas entonces regresan al pueblo de su área original. Pero ellos nunca van a
 * perseguirme exclusivamente a mí, eso lo hacen los soldados")*.
 *
 * ETAPA 1: LAS ÁREAS Y LOS ALGUACILES.
 *  - **Las áreas**: cada pueblo del viaje rápido tiene la suya, invisible: un lugar es del pueblo más cerca (`areaDe`)
 *    *(Santi: "hay areas invisibles que rodean a los puntos y dependiendo de dónde hiciste el delito le va a pertenecer a
 *    un area u otra")*.
 *  - **Los alguaciles**: cada pueblo tiene su patrulla; en el pueblo no se ven. Cuando hay un crimen (`denunciar`) salen
 *    a galope hasta el lugar, dan vueltas por ahí `merodea.dias` días y vuelven al trote. Un crimen nuevo en su área
 *    con ellos afuera: van a ese (la misma patrulla; no sale otra). Son 3; si el testigo dijo "fue el Cuervo", según tu
 *    fama (`cuervo`). La mitad con arma larga y la otra mitad con corta; impares, una corta más.
 *    (Fuerte Bravo: la patrulla del fuerte hace lo mismo, de azul como los soldados.)
 *  - **De noche**: quietos, como las carretas (la luz no corre). Afuera, acampan donde los agarró la noche, con fogón:
 *    uno de guardia sentado, los otros durmiendo, los caballos al lado.
 *  - **Cómo andan**: lejos de ti (a más de `vivoA` metros, donde nadie los ve), derecho hacia donde van. Cerca, de
 *    verdad: el primero busca el camino —el del caballo cuando le silbas: rodea cerros, agua y mesetas— de a tramos
 *    de `tramo` metros, y los otros van en fila por donde pasó él.
 *
 * ETAPA 2: LOS CRÍMENES DE VERDAD (`crimen`; lo llaman world/asaltoCarreta.js y world/acampados.js donde se cuenta
 * cada uno). Con testigo, el testigo va al pueblo y los alguaciles salen cuando llega (lo que tarda galopando del lugar
 * al pueblo de esa área; si ya llegó —la carreta que escapó—, enseguida), y saben que fuiste tú (`cuervo`). Sin
 * testigo, alguien lo encuentra a la mañana siguiente: salen 3, sin saber quién fue.
 * 🚶 EL TESTIGO VA DE VERDAD (`aPie`; Santi eligió la 1: "que el testigo salga de verdad"): en los campamentos, uno de
 * los que quedaron sale a pie hacia el pueblo (world/acampados.js) y se lo ve irse; cuando se pierde de vista
 * (`partio`), el aviso llega cuando él llegaría caminando (`aviso.aPie` m/s). Si lo matas antes y no queda nadie más
 * (`callado`), no avisa nadie: lo encuentran a la mañana. Si pasa el tiempo sin ti (un salto), ya caminó desde el lugar.
 * 🐎 Los que tienen con qué (`aCaballo`: los buscadores y los cazadores) van a galope, como antes; los colonos, con la
 * carreta rota, a pie *(Santi: "los que no andan en carretas, irían a caballo, mucho más rápido")*. Dos crímenes cerca y en el mismo
 * área, antes de que salgan, son un solo aviso. De noche la luz no corre: lo que se avisa de noche sale a la mañana.
 *
 * ETAPA 3: TE VEN *(Santi: "0 a 25 nadie me conoce, 25 a 75 me reconocen si me ven…"; "menos de 25 van si estás haciendo
 * algo y te ven (pelean no porque seas alguien, sino porque alguien está cometiendo un delito)")*.
 *  - **Te reconocen** con la vista de los bandidos: de frente (`ve.cono`) o muy cerca (`ve.siempre`), nunca metido en una
 *    mata, agachado a la mitad de la distancia. La distancia sale de tu fama (`ve.reconoce`); mientras te ven se llena
 *    la sospecha (el "?" arriba del primero), más rápido cerca y si vas al galope.
 *  - **En el acto**: un crimen a menos de `ve.acto` metros de ellos, con tu fama que sea: te dan el alto.
 *  - **Reconocido**: sin recompensa, te vigilan un rato de lejos (`vigila`) *(mío: no tienen de qué acusarte)*; con
 *    recompensa, "¡ALTO! ¡MANOS ARRIBA!" y `alto.ventana` segundos para rendirte con [H], como en el tren (preso, como
 *    caído); si no, o si tiras, pelean. Con `CONFIG.rendicion.recompensaMax` o más, no hay alto: tiran, como en el tren.
 *  - **Pelean** como la escolta de las carretas, cada uno con su arma (los de revólver se arriman más). Si los pierdes
 *    de vista, etapa 4.
 *  - **Lo que cuesta**: cada alguacil muerto con otro vivo que lo vio, lo de un guardia del tren (`cuentas`) *(Santi:
 *    "Matar alguaciles sube la misma recompensa y fama que matar guardias del tren")*; y es un crimen. Muertos todos,
 *    su pueblo queda `reponen` días sin alguaciles.
 *
 * ETAPA 4: LA PERSECUCIÓN. Peleando, mientras alguno te ve (a menos de `pelea.vista` metros, y no metido en una mata)
 * saben dónde estás. Si pasan `pelea.olvidan` segundos sin verte, te perdieron de vista: van a galope a donde te vieron
 * la última vez y buscan tus huellas desde ahí (etapa 5). Mientras te persiguen (`caza`) te conocen la cara: si te
 * vuelven a ver a esa distancia, a los tiros, sin alto. Para perderlos: lejos y fuera de la vista, y después cortar las
 * huellas.
 *
 * ETAPA 5: LAS PISTAS *(Santi: "Si dejé pistas las siguen hasta dónde las lleva, y sí pueden cruzar áreas, si pasan días
 * sin pistas entonces regresan"; "haría que las huellas duren 2 días")*.
 *  - **Tus huellas** (`huellas`): un punto cada `huellas.cada` metros por donde pasas (a caballo o a pie); duran
 *    `huellas.dias` días. En el agua (ríos y vados) y en la piedra (arriba de mesetas, cerros, sierras y malpaís) no
 *    quedan: ahí el rastro se corta. Un salto (viaje rápido) también lo corta. Se ven en el suelo de cerca, como las de
 *    los Rennick, y se van borrando con los días *(Santi: "que se dibujen")* (`dibujarHuellas`).
 *  - **Desde el crimen**: al llegar al lugar, buscan tus huellas de ese momento a menos de `pista.busca` metros; si
 *    las encuentran, las siguen (`rastrea`) a `pista.velocidad`, aunque crucen otras áreas. Si el rastro se corta, dan
 *    vueltas por ahí (`merodea`), y a los `merodea.dias` días sin pistas vuelven a su pueblo.
 *  - **Al final del rastro estás tú**: si te ven a menos de `pista.cerca` metros, el alto, con tu fama que sea (te
 *    encontraron por las huellas, no por la cara).
 *
 * ETAPA 6: LOS SOLDADOS *(Santi: "eso lo hacen los soldados": van por ti, no por el crimen)*.
 *  - **Cuántos**: según tu fama (`soldados.patrullas`: [fama desde, patrullas, hombres]); todas salen de Fuerte Bravo y
 *    andan por toda la región. Con la fama baja, ninguna.
 *  - **Recorren los caminos** (y los pueblos) al trote. Si te reconocen, como los alguaciles: te vigilan, el alto o los
 *    tiros. Persiguiéndote o por tus huellas, igual que ellos.
 *  - **Sus pistas**: tus crímenes con testigo (va la patrulla libre más cerca, cuando el testigo llega al pueblo), tus
 *    huellas desde ahí, y lo que oyen: un tiro a `oyen.tiro` metros, la dinamita a `oyen.dinamita`; van a galope
 *    tendido, también de noche (levantan el campamento) (`alerta`).
 *  - **Sin pistas** `merodea` días: vuelven a recorrer los caminos (no al fuerte).
 *  - **Armas**: uno de revólver y los demás de arma larga; los dos primeros de arma larga con chaleco (el peto del
 *    blindado del tren: el pecho recibe `golpe.danio.blindadoPecho`).
 *  - **Muertos**: el doble que un alguacil (`soldados.cuentas`). Muertos todos, el fuerte arma otra patrulla a los
 *    `reponen` días. Si te rindes ante ellos, vuelven al fuerte y salen otra vez al día (`descansa`).
 *  - **Uniforme**: el de los guardias del tren con lo rojo en azul; los alguaciles de Fuerte Bravo, también.
 * 🧨 La dinamita les hace daño a todos los de la ley que anden cerca (`explosion`).
 *
 * ⚠️ DIBUJO: el jinete de la ley de la huida (el guardia del tren montado), como la escolta de las carretas; de noche, la
 * gente del tren sentada y en la cama. No hay gente nueva *(Santi: "Los alguaciles llevan el uniforme de los guardias del
 * tren, el rojo")*.
 */
import { dibujarAnimal, dibujarJinete, dibujarSilla } from '../entities/caballo.js';
import { dibujarPersona, tendidoNuevo, dibujarAviso, MANTA_AZUL } from '../entities/figura.js';
import { aspectoDe } from '../entities/estiloNuevo/gente.js';
import { CONFIG } from '../data/config.js';
import { ARMAS_GUARDIA } from '../data/armasGuardia.js';
import { columnaDe, columnaMontado, tocaCuerpo, danioEnColumna } from './cuerpos.js';

/**
 * `L` (CAMPO.ley), `M` (unidades por metro), `PROF`, `galope` (el del Criollo), `S` (segundos de luz por parte),
 * `pueblos()` (los lugares de los pueblos, con `puebloId`), `partida()` (gameState.campo: ahí se guarda todo), `g()`
 * (gameState), `yo()`, `buscar(desde, meta)` (el camino del caballo: { paso(ms) }), `puede(sobre, x, y)` (adónde
 * puede pasar un caballo desde `sobre`: { ok, sobre } o null) y `libre(x, y)` (si un caballo puede estar ahí, en el
 * llano).
 * Etapa 3: `Gd` (CAMPO.carretas.guardias: la columna del cuerpo, la altura del pecho y los multiplicadores de las armas),
 * `james()` (dónde estás: x, y, pecho), `comoVa()` ({ oculto, agachado, galope }), `decir`, `TC`, `audio`, `soltar`
 * (las balas de los escopeteros), `subirFama`, `hoy()` (el día) y `nombreDe(pueblo)`.
 */
export function crearLey({ L, M, PROF, galope, S, pueblos, partida, g, yo, buscar, puede, libre,
  Gd, james, comoVa = () => ({}), decir = () => {}, TC, audio = { play() {} }, soltar = () => {}, alcanceDe = () => 0, subirFama = () => {}, hoy = () => 0, nombreDe = (id) => id,
  corta = () => null, caminos = () => [], lugaresDelCampo = () => [] }) {
  // (🪖 `lugaresDelCampo()`: [x, y] de los lugares fuera de los caminos —aguadas, campamentos, la mina, el puesto…—.)
  // (Etapa 5: `corta(x, y)`: 'agua' o 'piedra' si ahí no quedan huellas; si no, null. Etapa 6: `caminos()`: los
  // puntos de cada camino de carretas —por ahí recorren los soldados—.)
  /** Lo guardado: { luz, patrullas: { [pueblo]: patrulla } }. */
  const guardado = () => {
    const p = partida();
    if (!p.ley) p.ley = { luz: null, patrullas: {} };
    if (!p.ley.avisos) p.ley.avisos = [];
    // (👣 Tus huellas: `pts` = [x, y, día, corte] —corte 1: no se sigue desde el anterior—; el número de cada una es
    // `base` + su lugar, y no cambia cuando se borran las viejas.)
    if (!p.ley.huellas) p.ley.huellas = { base: 0, pts: [], cortado: true };
    for (const pu of pueblos()) if (!p.ley.patrullas[pu.puebloId]) p.ley.patrullas[pu.puebloId] = { pueblo: pu.puebloId, estado: 'pueblo', hombres: [] };
    // (🪖 Etapa 6: las patrullas de soldados, todas del fuerte: `soldados0`, `soldados1`… Salen según tu fama. `pueblo` es
    // su nombre —como el de las patrullas de los pueblos— y `casa`, adónde vuelven.)
    const Ls = L.soldados;
    if (Ls) for (let k = 0; k < Ls.patrullas[Ls.patrullas.length - 1][1]; k++) {
      const id = 'soldados' + k;
      if (!p.ley.patrullas[id]) p.ley.patrullas[id] = { pueblo: id, casa: Ls.fuerte, tipo: 'soldados', estado: 'pueblo', hombres: [] };
    }
    return p.ley;
  };
  /** Lo que no se guarda: los jinetes de verdad de cada patrulla que anda cerca tuyo. */
  const vivos = {};
  const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / PROF);
  const puebloDe = (id) => pueblos().find((p) => p.puebloId === id);
  /** 🪖 Si la patrulla es de soldados, y adónde vuelve (su pueblo, o el fuerte). */
  const esSoldado = (P) => P.tipo === 'soldados';
  const casaDe = (P) => puebloDe(P.casa || P.pueblo);
  const luzAhora = () => partida().luzCarretas;
  const azar = (a, b) => a + Math.random() * (b - a);
  /** Si la patrulla anda afuera (ni en el pueblo ni muertos todos). */
  const afuera = (P) => P.estado !== 'pueblo' && P.estado !== 'sinGente';
  /** 🙌 El alto de ahora: { P, t } mientras dura la ventana para rendirte. */
  let alto = null;

  // 👣 Las huellas (etapa 5).
  const huellasG = () => guardado().huellas;
  /** El día de ahora con la parte (para que duren `huellas.dias` días de calendario). */
  const diaAhora = () => { const t = g().tiempo || { dia: 0, parte: 0 }; return t.dia + (t.parte || 0) / 4; };
  /** El número que va a tener la próxima huella. */
  const nAhora = () => { const h = huellasG(); return h.base + h.pts.length; };
  /** La huella número `n` (o null si ya se borró o no existe). */
  // (👢 Las de a pie —el quinto número— duran `huellas.aPie` de lo que duran las del caballo.)
  const pisadaVieja = (q) => !!q[4] && q[2] < diaAhora() - L.huellas.dias * L.huellas.aPie;
  const huella = (n) => { const h = huellasG(), i = n - h.base, q = i >= 0 && i < h.pts.length ? h.pts[i] : null; return q && pisadaVieja(q) ? null : q; };
  /** Días de luz que dan vueltas sin pistas. */
  const sinPistas = (P) => (luzAhora() || 0) + (P && esSoldado(P) ? L.soldados.merodea : L.alguaciles.merodea.dias) * 2 * S;
  /** Dónde miré el suelo la última vez (no se guarda). */
  let mirado = null;
  /** Para el dibujo: por dónde pasaste desde la última huella guardada, cada `huellas.dibujo` metros (no se guarda). */
  let frescas = [];

  /** 🗺️ El área de (x, y): el pueblo más cerca (su id). */
  function areaDe(x, y) {
    let mejor = null, d = Infinity;
    for (const p of pueblos()) { const e = dist(p, { x, y }); if (e < d) { d = e; mejor = p.puebloId; } }
    return mejor;
  }

  /** Cuántos salen: 3; con el testigo diciendo "fue el Cuervo", según la fama. */
  function cuantos(cuervo) {
    const A = L.alguaciles;
    if (!cuervo) return A.base;
    const fama = g().fame || 0;
    let n = A.base;
    for (const [desde, k] of A.cuervo) if (fama >= desde) n = k;
    return n;
  }
  /** Sus armas: la mitad largas; si son impares, una corta más *(Santi: "se prioriza el arma corta")*. */
  function armar(n) {
    const largas = Math.floor(n / 2), out = [];
    for (let i = 0; i < n; i++) out.push({ arma: i < largas ? L.alguaciles.larga : L.alguaciles.corta, vida: 100 });
    // (El primero de la fila, el de arma larga: así la fila no sale ordenada por arma.)
    return out.sort((a, b) => (a.arma === b.arma ? 0 : a.arma === L.alguaciles.larga ? -1 : 1)).map((h, i) => ({ ...h, i }));
  }

  /**
   * 🚨 Un crimen en (x, y): sale la patrulla de esa área (o, si ya anda afuera, va a éste). `cuervo`: el testigo dijo que
   * fuiste tú. Devuelve la patrulla.
   */
  function denunciar(x, y, { cuervo = false, n: desdeN = null } = {}) {
    const G = guardado(), area = areaDe(x, y), P = G.patrullas[area];
    // (Muertos todos: ese pueblo no tiene a quién mandar hasta que lleguen otros.)
    if (!P || P.estado === 'sinGente') return null;
    // (🔁 Si ya te vienen siguiendo —persiguiéndote o por tus huellas—, no los desvía: en la prueba, el aviso del testigo
    // llegaba al pueblo en medio de la persecución y la patrulla te dejaba para volver al lugar del crimen.)
    if (afuera(P) && (P.caza || P.estado === 'rastrea')) return P;
    const n = cuantos(cuervo);
    if (P.estado === 'pueblo') {
      const pu = puebloDe(area);
      Object.assign(P, { x: pu.x, y: pu.y, rumbo: Math.atan2((y - pu.y) / PROF, x - pu.x), hombres: armar(n) });
      delete vivos[area];
    } else if (P.hombres.length < n) {
      // (Si ahora saben que fuiste tú y son menos, se suman los que faltan.)
      const mas = armar(n).slice(P.hombres.length);
      P.hombres.push(...mas.map((h, k) => ({ ...h, i: P.hombres.length + k })));
      delete vivos[area];
    }
    // (✂️ Si otra patrulla ya está con esto, van a cortarte el paso —`cortarOIr`—.)
    if (otraEnLaPista(P, x, y)) { const c = puntoDeCorte(x, y); Object.assign(P, { estado: 'va', meta: c, centro: { ...c }, hasta: sinPistas(P), espera: 0, desdeN: null, caza: false, pista: null, corta: true, recortes: 0 }); if (vivos[area]) { vivos[area].camino = null; vivos[area].busca = null; } return P; }
    // (`desdeN`: desde qué huella buscan las tuyas cuando lleguen. `caza`: si te vienen persiguiendo —etapa 4—.)
    Object.assign(P, { estado: 'va', meta: { x, y }, centro: { x, y }, hasta: sinPistas(P), espera: 0, desdeN, caza: false, pista: null, corta: false });
    if (vivos[area]) { vivos[area].camino = null; vivos[area].busca = null; }
    return P;
  }

  /**
   * El día de la mañana que viene (la madrugada ya es del día de esa mañana). 🔁 Por el calendario y no por la luz de
   * las carretas: cabalgando, la luz sigue corriendo aunque la parte no cambie, y la cuenta "mañana = un día de luz más"
   * caía de noche (en la prueba, un robo sin testigo de noche hacía salir a los alguaciles en el acto).
   */
  function manana() {
    const t = g().tiempo || { dia: 0, parte: 0 };
    return t.parte === 3 ? t.dia : t.dia + 1;
  }

  /**
   * 📨 Un crimen en (x, y). `testigo`: alguien quedó vivo y te vio; `yaAvisaron`: el testigo ya está en el pueblo (la
   * carreta que escapó y llegó). Devuelve el aviso.
   */
  // (💰 `debe`: { recompensa, fama } que se cobran cuando el aviso llega al pueblo —ver `cobrar`—.)
  // (🛞 `vel`: unidades por segundo del que lleva la noticia, si no es a pie ni a caballo —la carreta—.)
  function crimen(x, y, { testigo = false, yaAvisaron = false, aPie = false, aCaballo = false, debe = null, vel = null } = {}) {
    if (!L.activa) return null;
    const G = guardado(), area = areaDe(x, y), pu = puebloDe(area), luz = luzAhora() || 0, A = L.aviso;
    if (!pu) return null;
    enElActo(x, y);
    // (Con testigo, `sale`: la luz en que llega al pueblo. Sin testigo, `dia`: la mañana en que lo encuentran.)
    // (🚶 `aPie`: el testigo todavía no salió: `sale` lo pone `partio` cuando se pierde de vista.)
    const sale = !testigo || aPie ? null : yaAvisaron ? luz : luz + dist(pu, { x, y }) / (L.alguaciles.velocidad * galope);
    const otro = G.avisos.find((a) => a.area === area && Math.hypot(a.x - x, (a.y - y) / PROF) < A.junta * M);
    if (otro) {
      // (Si ahora hay un testigo, manda el testigo: antes y sabiendo quién fue.)
      if (testigo && aPie) { if (otro.sale == null) { if (!otro.aPie) otro.creado = luz; otro.aPie = true; otro.dia = null; otro.aCaballo = !!(otro.aCaballo || aCaballo); if (vel) otro.vel = Math.max(otro.vel || 0, vel); if (otro.id == null) otro.id = ++G.ids; } otro.cuervo = true; }
      else if (testigo) { otro.sale = otro.sale == null ? sale : Math.min(otro.sale, sale); otro.dia = null; otro.cuervo = true; otro.aPie = false; }
      if (debe) otro.debe = { recompensa: ((otro.debe || {}).recompensa || 0) + (debe.recompensa || 0), fama: ((otro.debe || {}).fama || 0) + (debe.fama || 0) };
      otro.x = x; otro.y = y; otro.n = Math.max(0, nAhora() - 2);
      return otro;
    }
    // (`n`: tus huellas de ese momento —un par de antes, las de cuando llegaste—: por ahí te van a seguir.)
    const n = Math.max(0, nAhora() - 2);
    G.ids = (G.ids || 0) + 1;
    const aviso = testigo ? { area, x, y, sale, dia: null, cuervo: true, n, aPie, aCaballo, vel, creado: luz, id: G.ids, debe: debe ? { ...debe } : null } : { area, x, y, sale: null, dia: manana(), cuervo: false, n, id: G.ids };
    G.avisos.push(aviso);
    return aviso;
  }

  // ── 🚶 El testigo a pie (lo maneja world/acampados.js con el `id` del aviso).
  const avisoDe = (id) => guardado().avisos.find((v) => v.id === id && v.aPie) || null;
  /**
   * 💰 La noticia llegó al pueblo: recién ahora suben la recompensa y la fama del crimen *(Santi: que matar al testigo
   * sirva de verdad)*. 🔁 Antes subían en el momento, aunque después lo callaras.
   */
  function cobrar(a) {
    const d = a.debe;
    if (!d) return;
    a.debe = null;
    const Gm = g(), pu = puebloDe(a.area);
    if (d.recompensa) Gm.bounty = (Gm.bounty || 0) + d.recompensa;
    if (d.fama > 0) subirFama(Gm, d.fama, { conRecompensa: false });
    decir(TC.ley.llegoNoticia(pu ? nombreDe(pu.puebloId) : '', d), 4);
  }
  /** 🚶🐎 Unidades por segundo del testigo: a pie, `aviso.aPie` m/s; a caballo, como los alguaciles. */
  const velTestigo = (aCaballo) => (aCaballo ? L.alguaciles.velocidad * galope : L.aviso.aPie * M);
  /** 🛞 La del aviso: el más rápido de los que lo llevan (a pie, a caballo o en la carreta —`vel`—). */
  const velAviso = (a) => Math.max(a.vel || 0, velTestigo(a.aCaballo));
  /** Se perdió de vista en (x, y): el aviso llega cuando él llegaría al pueblo caminando. */
  // (Sin `x` —la carreta que lo llevaba ya no está—: desde donde fue el crimen.)
  function partio(id, x, y) {
    const a = avisoDe(id), pu = a && puebloDe(a.area);
    if (!a || !pu) return;
    a.aPie = false; a.sale = (luzAhora() || 0) + dist(pu, x == null ? a : { x, y }) / velAviso(a);
  }
  /** Lo mataste antes y no quedó nadie: no avisa nadie; lo encuentran a la mañana, sin saber quién fue. */
  function callado(id) {
    const a = avisoDe(id);
    if (!a) return;
    // (💰 Y lo que debías por ese crimen no se cobra: nadie sabe que fuiste tú.)
    a.aPie = false; a.cuervo = false; a.dia = manana(); a.debe = null;
  }
  /**
   * 🚶 Pasó el tiempo sin ti (un salto, o volviste al campo de otro lado): el testigo ya caminó desde el lugar del crimen
   * y el aviso llega cuando él llegaría. 🔁 (En la prueba de Santi —matar, ir al campamento, hacer de noche y volver—
   * el colono seguía al lado del fuego: de noche la luz no corre, y el salto no se notaba.)
   */
  function yaCamino() {
    for (const a of guardado().avisos) if (a.aPie) { const pu = puebloDe(a.area); a.aPie = false; a.sale = (a.creado || 0) + dist(pu, a) / velAviso(a); }
  }
  /** Adónde camina (el pueblo de esa área): { x, y, nombre }. */
  function haciaDonde(id) {
    const a = guardado().avisos.find((v) => v.id === id), pu = a && puebloDe(a.area);
    return pu ? { x: pu.x, y: pu.y, nombre: nombreDe(pu.puebloId) } : null;
  }

  /** Con qué velocidad anda (unidades por segundo): a galope hacia el crimen, al trote dando vueltas y volviendo. */
  // (🪖 Los soldados, a galope tendido —`soldados.velocidad`—; recorriendo los caminos, al trote.)
  const velDe = (P) => (P.estado === 'va' || P.estado === 'persigue' ? (esSoldado(P) ? L.soldados.velocidad : L.alguaciles.velocidad) : P.estado === 'rastrea' ? L.pista.velocidad : L.alguaciles.trote) * galope;

  /** Llegó a donde iba: lo que sigue. */
  function llego(P) {
    const A = L.alguaciles.merodea;
    if (P.estado === 'vuelve') {
      P.estado = 'pueblo'; P.camp = null; delete vivos[P.pueblo];
      // (🪖 Los soldados, al fuerte —después de que te rendiste—: salen otra vez a los `descansa` días.)
      if (esSoldado(P)) P.sale = (luzAhora() || 0) + L.soldados.descansa * 2 * S;
      return;
    }
    // (🪖 Recorriendo los caminos: se paran un rato y van a otro punto.)
    if (P.estado === 'recorre') { P.espera = azar(L.soldados.recorre.para[0], L.soldados.recorre.para[1]); P.meta = puntoDeCamino(P); return; }
    // (👣 Siguiendo tus huellas: el tramo que sigue.)
    if (P.estado === 'rastrea') { seguirPista(P); return; }
    // (Llegaron al crimen, o a donde te vieron la última vez: buscan tus huellas; si no hay, dan vueltas.)
    // (✂️ Llegaron a cortarte y no estás: si tus huellas siguen frescas y te fuiste lejos, se adelantan otra vez —hasta
    // `corta.veces`— *(Santi: "dale, que vuelvan a adelantarse")*. En la prueba, quedaban atrás si seguías huyendo.)
    if (P.estado === 'va' && P.corta && (P.recortes || 0) < L.corta.veces) {
      const c = puntoDeCorte(P.x, P.y);
      if (c.rastro && dist(c, P) > L.corta.adelante * M) {
        P.recortes = (P.recortes || 0) + 1; P.meta = { x: c.x, y: c.y }; P.centro = { x: c.x, y: c.y }; P.hasta = sinPistas(P);
        if (vivos[P.pueblo]) { vivos[P.pueblo].camino = null; vivos[P.pueblo].busca = null; }
        return;
      }
    }
    if (P.estado === 'va' || P.estado === 'persigue') {
      P.estado = 'merodea'; P.alerta = false;
      if (P.desdeN != null && tomarPista(P)) return;
      P.caza = false;
    }
    // (Días sin pistas: los alguaciles vuelven a su pueblo; los soldados, a recorrer los caminos.)
    if ((luzAhora() || 0) >= P.hasta) {
      if (esSoldado(P)) { recorrer(P); return; }
      P.estado = 'vuelve'; const pu = casaDe(P); P.meta = { x: pu.x, y: pu.y }; return;
    }
    // (Dar vueltas: se paran un rato y van a otro lugar cerca de donde pasó.)
    P.espera = azar(A.para[0], A.para[1]);
    P.meta = otroLugar(P);
  }
  // ───────────────────────────────────────────────────────────────── ETAPA 6: los soldados
  /** 🪖 Con tu fama: [cuántas patrullas de soldados te buscan, de cuántos hombres]. */
  function soldadosPorFama() {
    const fama = g().fame || 0;
    let r = [0, 0];
    for (const [desde, n, h] of L.soldados.patrullas) if (fama >= desde) r = [n, h];
    return r;
  }
  /** 🪖 Uno de revólver (el último de la fila) y los demás de arma larga; los dos primeros, con chaleco. */
  function armarSoldados(n) {
    const Ls = L.soldados;
    return Array.from({ length: n }, (_, i) => ({ arma: i === n - 1 ? Ls.corta : Ls.larga, vida: 100, chaleco: i < Ls.chalecos && i < n - 1, i }));
  }
  /** 🪖 Si les toca (tu fama alcanza para esta patrulla, y ya descansaron), salen del fuerte a recorrer los caminos. */
  function salirDelFuerte(P, luz) {
    const [n, hombres] = soldadosPorFama(), k = Number(P.pueblo.slice(8));
    if (k >= n || (P.sale != null && luz < P.sale)) return;
    // (🪖 La primera vez, cada patrulla sale `soldados.escalona` segundos después de la anterior *(Santi: "que de verdad
    // sean patrullas diferentes y no una sola")*: en la prueba, las dos salían juntas del fuerte y andaban pegadas.)
    if (!P.salio && k > 0 && !P.escalonada) { P.escalonada = true; P.sale = luz + k * L.soldados.escalona; return; }
    const pu = casaDe(P);
    if (!pu) return;
    Object.assign(P, { x: pu.x, y: pu.y, rumbo: Math.PI / 2, hombres: armarSoldados(hombres), camp: null, sale: null });
    recorrer(P);
    if (!P.salio) { P.salio = true; decir(TC.ley.salenSoldados(nombreDe(P.casa)), 4.5); }
  }
  /** 🪖 A recorrer los caminos (sin pistas). */
  function recorrer(P) {
    Object.assign(P, { estado: 'recorre', caza: false, pista: null, desdeN: null, alerta: false, espera: 0, corta: false });
    P.meta = puntoDeCamino(P);
    if (vivos[P.pueblo]) { vivos[P.pueblo].camino = null; vivos[P.pueblo].busca = null; }
  }
  /**
   * 🪖 Los puntos de los caminos repartidos en `n` zonas: la primera alrededor del punto más lejos del fuerte, cada una
   * de las otras alrededor del punto más lejos de las anteriores, y cada punto a la zona más cerca. (Se guarda: los
   * caminos no cambian.)
   */
  let zonas = null;
  function zonasDeSoldados(pts, n) {
    if (zonas && zonas.n === n && zonas.largo === pts.length) return zonas.grupos;
    const f = casaDe({ pueblo: 'soldados0', casa: L.soldados.fuerte }) || { x: pts[0][0], y: pts[0][1] };
    const d = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) / PROF);
    const semillas = [];
    let lejos = pts.map((p) => d(p, [f.x, f.y]));
    for (let k = 0; k < n; k++) {
      let i = 0;
      for (let j = 1; j < pts.length; j++) if (lejos[j] > lejos[i]) i = j;
      semillas.push(pts[i]);
      lejos = lejos.map((v, j) => (k === 0 ? d(pts[j], pts[i]) : Math.min(v, d(pts[j], pts[i]))));
    }
    const grupos = semillas.map(() => []);
    for (const p of pts) { let m = 0; for (let k = 1; k < n; k++) if (d(p, semillas[k]) < d(p, semillas[m])) m = k; grupos[m].push(p); }
    zonas = { n, largo: pts.length, grupos, semillas };
    return grupos;
  }
  /** De qué zona es el punto `p` (la de la semilla más cerca). */
  function cercaDe(p, n) {
    if (!zonas || zonas.n !== n) return 0;
    const d = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) / PROF), s = zonas.semillas;
    let m = 0;
    for (let k = 1; k < s.length; k++) if (d(p, s[k]) < d(p, s[m])) m = k;
    return m;
  }
  /** 🪖 Un punto de los caminos (o un pueblo) para ir, a más de `recorre.minimo` metros de donde están. */
  function puntoDeCamino(P) {
    let pts = [...caminos().flat().map((p) => (Array.isArray(p) ? p : [p.x, p.y])), ...pueblos().map((p) => [p.x, p.y])];
    if (!pts.length) return { x: P.x, y: P.y };
    // (🪖 Cada patrulla recorre su zona *(Santi: "que de verdad sean patrullas diferentes")*. 🔁 Primero repartí por
    // para dónde quedan desde el fuerte, pero Fuerte Bravo está en la punta este: todo queda al oeste y las dos iban casi
    // por el mismo lado. Ahora, zonas lejos entre sí —`zonasDeSoldados`—.)
    const [cuantas] = soldadosPorFama(), k = Number(P.pueblo.slice(8)), zonaDe = (p) => (cuantas > 1 && k < cuantas ? cercaDe(p, cuantas) === k : true);
    if (cuantas > 1 && k < cuantas) { const mios = zonasDeSoldados(pts, cuantas)[k]; if (mios && mios.length) pts = mios; }
    // (🏜️ Una parte de las veces —`recorre.campo`— van a un lugar del campo de su zona y no a un camino *(Santi: "como
    // jugador pocas veces paso por caminos, entonces nunca me verían")*. Entre punto y punto ya iban campo traviesa.)
    if (Math.random() < L.soldados.recorre.campo) {
      const campo = lugaresDelCampo().filter(zonaDe);
      if (campo.length) pts = campo;
    }
    let q = null;
    for (let k = 0; k < 10; k++) {
      const [x, y] = pts[Math.floor(Math.random() * pts.length)];
      q = libreCerca(x, y);
      if (dist(P, q) > L.soldados.recorre.minimo * M) break;
    }
    return q;
  }
  /** 🪖 Un crimen tuyo con testigo llega al ejército: va la patrulla de soldados libre más cerca (y busca tus huellas). */
  function avisarSoldados(x, y, n) {
    let mejor = null;
    for (const P of Object.values(guardado().patrullas)) {
      if (!esSoldado(P) || !afuera(P) || P.caza || P.alerta || P.estado === 'rastrea' || P.estado === 'vuelve') continue;
      const V = vivos[P.pueblo];
      if (V && (V.modo === 'pelea' || V.modo === 'alto')) continue;
      if (!mejor || dist(P, { x, y }) < dist(mejor, { x, y })) mejor = P;
    }
    if (mejor) cortarOIr(mejor, x, y, n);
  }
  /**
   * ✂️ RASTREA Y CORTA *(Santi: "Es importante que se separen"; eligió "Rastrea y corta", 2026-12-01)*: si otra patrulla
   * ya está con este crimen o con tus huellas, esta no va al mismo lugar a seguir el mismo rastro: va adelante, para
   * donde llevan tus huellas, a cortarte el paso; ahí da vueltas, y si te ve, pelea. Si nadie está, va al crimen.
   */
  function cortarOIr(P, x, y, n) {
    if (!otraEnLaPista(P, x, y)) { irA(P, x, y, n, false); return; }
    const c = puntoDeCorte(x, y);
    irA(P, c.x, c.y, null, false);
    P.corta = true; P.recortes = 0;
  }
  /** Otra patrulla que ya se ocupa: te persigue, te rastrea, o va (o da vueltas) a menos de `corta.junto` metros de ahí. */
  function otraEnLaPista(P, x, y) {
    const R = L.corta.junto * M;
    for (const Q of Object.values(guardado().patrullas)) {
      if (Q === P || !afuera(Q) || Q.corta || Q.estado === 'vuelve' || Q.estado === 'recorre') continue;
      if (Q.caza || Q.estado === 'rastrea') return Q;
      if ((Q.estado === 'va' || Q.estado === 'merodea') && Q.centro && dist(Q.centro, { x, y }) < R) return Q;
    }
    return null;
  }
  /**
   * Adónde ir a cortarte: `corta.adelante` metros más allá de tus últimas huellas, en la dirección de los últimos
   * `corta.mira` metros de rastro. Sin huellas (se borraron, o fuiste por el agua), a esa distancia del crimen, para
   * cualquier lado —igual no va al mismo lugar que la otra—.
   */
  function puntoDeCorte(x, y) {
    const h = huellasG(), fin = nAhora(), C = L.corta;
    let b = null, a = null;
    for (let n = fin - 1; n >= h.base && n > fin - 4000; n--) {
      const q = huella(n);
      if (!q) break;
      if (!b) { b = q; continue; }
      a = q;
      if (Math.hypot(q[0] - b[0], (q[1] - b[1]) / PROF) >= C.mira * M) break;
    }
    let ox = x, oy = y, ang = Math.random() * Math.PI * 2, rastro = false;
    if (a && b && Math.hypot(b[0] - a[0], b[1] - a[1]) > 1) { ox = b[0]; oy = b[1]; ang = Math.atan2((b[1] - a[1]) / PROF, b[0] - a[0]); rastro = true; }
    // (`rastro`: si salió de tus huellas —para volver a adelantarse— o al azar.)
    return { ...libreCerca(ox + Math.cos(ang) * C.adelante * M, oy + Math.sin(ang) * C.adelante * M * PROF), rastro };
  }
  /** 🪖 Van a (x, y) a galope tendido, y ahí buscan tus huellas desde la `n`. `alerta`: lo oyeron (van también de noche). */
  function irA(P, x, y, n, alerta) {
    if (P.camp) { P.x = P.camp.x; P.y = P.camp.y; P.camp = null; }
    Object.assign(P, { estado: 'va', meta: { x, y }, centro: { x, y }, desdeN: n, alerta, caza: false, pista: null, espera: 0, hasta: sinPistas(P), corta: false });
    const V = vivos[P.pueblo];
    if (V) { V.camino = null; V.busca = null; if (V.modo === 'vigila') V.modo = 'fila'; }
  }

  /** Un lugar al azar a menos de `radio` metros de donde pasó (libre, si se encuentra). */
  function otroLugar(P) {
    const R = L.alguaciles.merodea.radio * M;
    for (let k = 0; k < 12; k++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * R;
      const x = P.centro.x + Math.cos(a) * d, y = P.centro.y + Math.sin(a) * d * PROF;
      if (libre(x, y)) return { x, y };
    }
    return { x: P.centro.x, y: P.centro.y };
  }

  // ───────────────────────────────────────────────────────────────── ETAPA 5: las pistas
  /** 👣 Cada cuadro: una huella cada `huellas.cada` metros por donde vas; en el agua y en la piedra, el rastro se corta. */
  function dejarHuellas() {
    const h = huellasG(), K = L.huellas, J = yo();
    // (Las viejas se borran.)
    let k = 0;
    const hasta = diaAhora() - K.dias;
    while (k < h.pts.length && h.pts[k][2] < hasta) k++;
    if (k) { h.pts.splice(0, k); h.base += k; }
    if (!J || J.caido) return;
    // (Para el dibujo: cada `dibujo` metros desde la última guardada; al guardar la que sigue, las dibuja ese tramo.)
    if (!h.cortado && mirado) {
      const f = frescas[frescas.length - 1] || mirado;
      if (Math.hypot(J.x - f.x, (J.y - f.y) / PROF) >= K.dibujo * M) frescas.push({ x: J.x, y: J.y, r: Math.atan2((J.y - f.y) / PROF, J.x - f.x), pie: !!J.aPie });
    }
    if (mirado && Math.hypot(J.x - mirado.x, (J.y - mirado.y) / PROF) < K.cada * M) return;
    // (Un salto —el viaje rápido, volver de un pueblo—: de acá no se sigue.)
    if (mirado && Math.hypot(J.x - mirado.x, (J.y - mirado.y) / PROF) > K.salto * M) h.cortado = true;
    mirado = { x: J.x, y: J.y };
    const suelo = corta(J.x, J.y);
    if (suelo) {
      // (Si te vienen persiguiendo, que sepas que esto los despista.)
      if (!h.cortado && Object.values(guardado().patrullas).some((P) => P.caza && afuera(P))) decir(suelo === 'agua' ? TC.ley.aguaBorra : TC.ley.piedraBorra, 2.5);
      h.cortado = true; frescas = [];
      return;
    }
    frescas = [];
    // (👢 A pie, el quinto número: pisadas de bota, que se borran antes *(Santi: "dale con la 2": a pie, menos huellas)*.)
    h.pts.push([Math.round(J.x), Math.round(J.y), Math.round(diaAhora() * 100) / 100, h.cortado ? 1 : 0, J.aPie ? 1 : 0]);
    h.cortado = false;
  }
  /**
   * Llegaron (al crimen, o a donde te vieron por última vez): la primera de tus huellas desde `desdeN` que esté a menos
   * de `pista.busca` metros de ahí. Si la hay, la siguen.
   */
  function tomarPista(P) {
    const h = huellasG(), R = L.pista.busca * M, fin = nAhora();
    let n = Math.max(P.desdeN, h.base);
    P.desdeN = null;
    for (let k = 0; k < 2000 && n < fin; k++, n++) {
      const q = huella(n);
      if (!q) continue;
      if (Math.hypot(q[0] - P.centro.x, (q[1] - P.centro.y) / PROF) > R) continue;
      P.estado = 'rastrea'; P.pista = n; P.meta = { x: q[0], y: q[1] }; P.espera = 0; P.hasta = sinPistas(P);
      if (vivos[P.pueblo]) { vivos[P.pueblo].camino = null; vivos[P.pueblo].busca = null; }
      return true;
    }
    return false;
  }
  /**
   * Siguiendo tus huellas: el tramo que sigue (hasta `pista.tramo` metros). Si el rastro se corta (agua, piedra, un
   * salto) o ya se borró, lo perdieron. Al final del rastro estás tú: se paran a mirar.
   */
  function seguirPista(P) {
    let n = P.pista, q = huella(n);
    if (!q) return perderPista(P);
    let d = 0;
    while (d < L.pista.tramo * M) {
      const s = huella(n + 1);
      if (!s || s[3]) break;
      d += Math.hypot(s[0] - q[0], (s[1] - q[1]) / PROF);
      n++; q = s;
    }
    if (n === P.pista) {
      const s = huella(n + 1);
      if (s && s[3]) return perderPista(P);
      // (No hay más: es donde estás —o donde entraste al agua—. Miran un rato.)
      P.espera = L.pista.espera;
      return;
    }
    P.pista = n; P.meta = { x: q[0], y: q[1] }; P.hasta = sinPistas(P);
  }
  /** Perdieron el rastro: dan vueltas por ahí, y a los días sin pistas vuelven. */
  function perderPista(P) {
    const A = L.alguaciles.merodea;
    Object.assign(P, { estado: 'merodea', centro: { x: P.x, y: P.y }, caza: false, pista: null, hasta: sinPistas(P), espera: azar(A.para[0], A.para[1]) });
    P.meta = otroLugar(P);
  }

  /**
   * 👻 Lejos de ti: gasta `s` segundos de luz yendo derecho a donde va (sin terreno: nadie los ve). Sirve también para
   * los saltos de tiempo (esperar, viajar, volver al campo días después).
   */
  function fantasma(P, s) {
    for (let k = 0; k < 500 && s > 0 && P.estado !== 'pueblo'; k++) {
      if (P.espera > 0) { const u = Math.min(s, P.espera); P.espera -= u; s -= u; continue; }
      const d = dist(P, P.meta), v = velDe(P), t = d / v;
      if (t <= s) { P.x = P.meta.x; P.y = P.meta.y; s -= t; llego(P); continue; }
      const u = (s * v) / d;
      P.rumbo = Math.atan2((P.meta.y - P.y) / PROF, P.meta.x - P.x);
      P.x += (P.meta.x - P.x) * u; P.y += (P.meta.y - P.y) * u; s = 0;
    }
  }

  /** Un lugar libre cerca de (x, y) (en espiral), o (x, y) si no hay. */
  function libreCerca(x, y) {
    if (libre(x, y)) return { x, y };
    for (let r = 1; r <= 12; r++) for (let k = 0; k < 8 + r * 2; k++) {
      const a = (k / (8 + r * 2)) * Math.PI * 2, px = x + Math.cos(a) * r * 1.5 * M, py = y + Math.sin(a) * r * 1.5 * M * PROF;
      if (libre(px, py)) return { x: px, y: py };
    }
    return { x, y };
  }

  /** Los jinetes de verdad: el primero donde está la patrulla y los otros en fila detrás. */
  function armarVivos(P) {
    const p = libreCerca(P.x, P.y);
    P.x = p.x; P.y = p.y;
    const rumbo = P.rumbo || 0, fila = L.alguaciles.fila * M;
    const rastro = [];
    for (let d = 0; d <= fila * (P.hombres.length + 1); d += M * 0.5) rastro.push({ x: P.x - Math.cos(rumbo) * d, y: P.y - Math.sin(rumbo) * d * PROF });
    const jinetes = P.hombres.map((h) => ({ h, x: P.x, y: P.y, rumbo, vel: 0, gallop: h.i * 0.37, pose: 0 }));
    // (`modo`: 'fila' andando en lo suyo; 'vigila', 'alto' o 'pelea' cuando te reconocieron. `sosp`: lo que te van notando.)
    return (vivos[P.pueblo] = { rastro, jinetes, camino: null, busca: null, sobre: null, vel: 0, mejor: Infinity, trabado: 0, fallos: 0, modo: 'fila', sosp: 0 });
  }

  /** 🐎 Cerca de ti: el primero sigue el camino que busca de a tramos; los otros, en fila por su rastro. */
  function vivo(P, V, dt) {
    const A = L.alguaciles;
    let quiere = velDe(P);
    if (P.espera > 0) { P.espera -= dt; quiere = 0; }
    else if (!V.camino && !V.busca) {
      // (El tramo de ahora: hasta `tramo` metros hacia donde va.)
      const d = dist(P, P.meta), u = Math.min(1, (A.tramo * M) / Math.max(1, d));
      const punto = u >= 1 ? P.meta : libreCerca(P.x + (P.meta.x - P.x) * u, P.y + (P.meta.y - P.y) * u);
      V.busca = buscar({ x: P.x, y: P.y, sobre: V.sobre }, punto);
      V.fin = u >= 1;
    }
    if (V.busca) {
      const r = V.busca.paso(A.porCuadro);
      if (r !== undefined) {
        V.busca = null;
        if (r) { V.camino = r; V.mejor = Infinity; V.trabado = 0; V.fallos = 0; }
        // (Sin camino: a otro lugar; y si van a uno fijo —el crimen, el pueblo— y tampoco, un rato derecho como de lejos.)
        else if (++V.fallos > 2) { V.fallos = 0; if (P.estado === 'merodea') P.meta = otroLugar(P); else fantasma(P, A.saltoSinCamino); }
      }
      quiere = Math.min(quiere, V.vel);
    }
    // (El primero: de punto en punto, girando de a poco, como tu caballo cuando le silbas.)
    if (V.camino && V.camino.length && quiere > 0) {
      let sig = V.camino[0];
      if (V.camino.length > 1 && dist(P, sig) < 2 * M) { V.camino.shift(); V.mejor = Infinity; sig = V.camino[0]; }
      const falta = dist(P, sig);
      if (V.camino.length === 1 && falta < 2 * M) {
        V.camino = null;
        if (V.fin) llego(P);
      } else {
        if (falta < V.mejor - 1) { V.mejor = falta; V.trabado = 0; } else V.trabado += dt;
        // (Trabado: busca de nuevo desde donde quedó.)
        if (V.trabado > A.trabado) { V.camino = null; V.trabado = 0; }
        const objetivo = Math.atan2((sig.y - P.y) / PROF, sig.x - P.x);
        const dif = Math.atan2(Math.sin(objetivo - P.rumbo), Math.cos(objetivo - P.rumbo)), giro = A.giro * dt;
        P.rumbo += Math.abs(dif) < giro ? dif : Math.sign(dif) * giro;
        if (Math.abs(dif) > 1.2) quiere *= 0.35;
      }
    } else if (!V.busca) quiere = 0;
    avanzarPrimero(P, V, quiere, dt);
  }

  /** El primero avanza hacia su rumbo (si algo lo tapa, un poco para un lado o el otro) y los otros lo siguen en fila. */
  function avanzarPrimero(P, V, quiere, dt) {
    V.vel += (quiere - V.vel) * Math.min(1, dt * 3);
    if (V.vel > 0.5) {
      const paso = V.vel * dt;
      for (const gi of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) {
        const a = P.rumbo + gi, nx = P.x + Math.cos(a) * paso, ny = P.y + Math.sin(a) * paso * PROF;
        const p = puede(V.sobre, nx, ny);
        // (🐎 El primero rodea a James como a una piedra; si no hay por dónde, se para.)
        if (!p || (tocaJames(nx, ny, a) && lejosDeJames(nx, ny) <= lejosDeJames(P.x, P.y))) continue;
        P.x = nx; P.y = ny; V.sobre = p.sobre || null;
        break;
      }
    }
    // (El rastro del primero, de a medio metro: por ahí van los otros.)
    const ult = V.rastro[0];
    if (!ult || dist(P, ult) > M * 0.5) { V.rastro.unshift({ x: P.x, y: P.y }); if (V.rastro.length > 400) V.rastro.length = 400; }
    ponerEnFila(P, V, dt);
  }

  /** Cada uno, a `fila` metros del de adelante, sobre el rastro del primero. */
  function ponerEnFila(P, V, dt) {
    const fila = L.alguaciles.fila * M;
    V.jinetes.forEach((j, n) => {
      let x = P.x, y = P.y;
      if (n > 0) {
        let falta = fila * n, px = P.x, py = P.y, hallado = false;
        for (const q of V.rastro) {
          const l = Math.hypot(q.x - px, (q.y - py) / PROF);
          if (l >= falta && l > 0) { const u = falta / l; x = px + (q.x - px) * u; y = py + (q.y - py) * u; hallado = true; break; }
          falta -= l; px = q.x; py = q.y;
        }
        if (!hallado) { x = px; y = py; }
      }
      // (🐎 Los de atrás van por el rastro del primero; si James quedó parado en él, se abren para un costado.)
      ({ x, y } = fueraDeJames(x, y, j.rumbo));
      const mov = Math.hypot(x - j.x, (y - j.y) / PROF);
      if (mov > 0.01) j.rumbo = Math.atan2((y - j.y) / PROF, x - j.x);
      j.vel = dt > 0 ? mov / dt : 0;
      j.x = x; j.y = y;
      j.gallop += dt * (j.vel / galope);
      const crudo = Math.sin(j.rumbo) * 4;
      if (Math.abs(crudo - j.pose) > 0.8) j.pose = Math.max(-4, Math.min(4, Math.round(crudo)));
    });
  }

  /** 🔥 De noche: el campamento donde los agarró la noche (una vez; queda ahí hasta la mañana). */
  function acampar(P) {
    if (P.camp) return;
    const c = libreCerca(P.x, P.y), R = L.fogon.radio * M;
    const lugares = P.hombres.map((h, k) => {
      const a = (k / P.hombres.length) * Math.PI * 2 + 0.4;
      return { x: c.x + Math.cos(a) * R, y: c.y + Math.sin(a) * R * PROF };
    });
    // (Los caballos en fila, detrás del fuego, ensillados: el mismo caballo que montan, quieto.)
    const caballos = P.hombres.map((h, k) => libreCerca(c.x + (k - (P.hombres.length - 1) / 2) * L.fogon.entreCaballos * M, c.y - L.fogon.caballos * M * PROF));
    P.camp = { x: c.x, y: c.y, lugares, caballos };
    delete vivos[P.pueblo];
  }

  /** Cada cuadro. */
  function actualizar(dt) {
    if (!L.activa) return;
    const G = guardado(), luz = luzAhora();
    if (luz == null) return;
    const dl = G.luz == null ? 0 : Math.max(0, luz - G.luz);
    G.luz = luz;
    const dia = g().esDeDia, j = yo();
    // (🚶 Un salto de tiempo con un testigo caminando: caminó todo ese rato, desde el lugar del crimen.)
    if (dl > L.salto) yaCamino();
    dejarHuellas();
    // (📨 Los avisos que ya llegaron al pueblo: salen.)
    if (G.avisos.length) {
      const hoy = (g().tiempo || { dia: 0 }).dia;
      // (🔁 Con el testigo todavía caminando —`aPie`, sin `sale`— no está listo: `null <= luz` daba true.)
      const listo = (a) => (a.dia != null ? dia && hoy >= a.dia : a.sale != null && a.sale <= luz);
      const listos = G.avisos.filter(listo);
      if (listos.length) { G.avisos = G.avisos.filter((a) => !listo(a)); for (const a of listos) { cobrar(a); denunciar(a.x, a.y, { cuervo: a.cuervo, n: a.n }); if (L.soldados) avisarSoldados(a.x, a.y, a.n); } }
      // (🔁 🪖 También a los que encuentran a la mañana sin testigo —Santi: "arreglá lo que falta"—: antes sólo iban si
      // alguien había visto al Cuervo.)
    }
    if (alto && (!afuera(alto.P) || !vivos[alto.P.pueblo])) alto = null;
    for (const P of Object.values(G.patrullas)) {
      // (Muertos todos: a los `reponen` días el pueblo tiene alguaciles otra vez.)
      if (P.estado === 'sinGente') { if (hoy() >= P.vuelve) { P.estado = 'pueblo'; P.hombres = []; } continue; }
      if (P.estado === 'pueblo') { delete vivos[P.pueblo]; if (esSoldado(P) && dia) salirDelFuerte(P, luz); continue; }
      const V0 = vivos[P.pueblo], peleando = !!V0 && (V0.modo === 'pelea' || V0.modo === 'alto');
      // (🪖 Los soldados que oyeron algo van también de noche: con la luz quieta, de lejos con el tiempo de verdad.)
      // (🔥 Oyeron un tiro cerca del campamento: un momento después, arriba —antes le llega la bala al que dormía—.)
      if (P.camp && P.despierta != null) { P.despierta -= dt; if (P.despierta <= 0) despertar(P); continue; }
      if (!dia && !peleando && !P.alerta) { acampar(P); continue; }
      if (P.camp) { P.x = P.camp.x; P.y = P.camp.y; P.camp = null; }
      const cerca = peleando || (j && dist(P, j) < L.vivoA * M);
      // (Un salto de tiempo —esperar, volver días después—: de lejos, aunque estés cerca; después se arman de nuevo.)
      if (!cerca || (dl > L.salto && !peleando)) { fantasma(P, dia ? dl : dt); delete vivos[P.pueblo]; continue; }
      const V = V0 || armarVivos(P);
      if (peleando) pelea(P, V, dt);
      else if (V.modo === 'vigila') vigilar(P, V, dt);
      else { vivo(P, V, dt); mirar(P, V, dt); }
    }
  }

  // ───────────────────────────────────────────────────────────────── ETAPA 3: te ven, el alto y la pelea
  /** Hasta cuántos metros te reconocen con tu fama (0: nadie te conoce la cara). */
  function reconoce() {
    const fama = g().fame || 0;
    let m = 0;
    for (const [desde, d] of L.ve.reconoce) if (fama >= desde) m = d;
    return m;
  }
  /** Si el jinete `j` te ve a `d` metros: de frente, o muy cerca; nunca metido en una mata. */
  function teVe(j, J, d, como) {
    if (como.oculto) return false;
    if (d < L.ve.siempre) return true;
    const a = Math.atan2((J.y - j.y) / PROF, J.x - j.x);
    return Math.abs(Math.atan2(Math.sin(a - j.rumbo), Math.cos(a - j.rumbo))) < L.ve.cono;
  }
  /** 👁️ Andando en lo suyo: si te ven a la distancia de tu fama, se llena la sospecha; llena, te reconocieron. */
  function mirar(P, V, dt) {
    const J = james(), R = reconoce();
    const olvidar = () => { V.sosp = Math.max(0, V.sosp - dt * L.ve.olvida); };
    // (🏇 Persiguiéndote, te conocen la cara: si te ven, a los tiros. 👣 Siguiendo tus huellas: al final estás tú; si te
    // ven cerca, el alto, con tu fama que sea.)
    // (✂️ Los que fueron a cortarte el paso, igual que los que te persiguen: *(Santi: "y pelea si lo ve")*.)
    if (J && !yo().caido && (P.caza || P.corta || P.estado === 'rastrea')) {
      const como = comoVa(), lejos = P.caza || P.corta ? L.pelea.vista : L.pista.cerca;
      if (V.jinetes.some((j) => { const d = dist(j, J) / M; return d <= lejos && teVe(j, J, d, como); })) {
        if (P.caza || P.corta) { decir(TC.ley.ahiEsta, 2); empezarPelea(P, V); } else reconocido(P, V, true);
        return;
      }
    }
    if (!J || yo().caido || !R || (P.ignora != null && (luzAhora() || 0) < P.ignora)) return olvidar();
    const como = comoVa(), alcance = R * (como.agachado ? L.ve.agachado : 1);
    let dmin = Infinity;
    for (const j of V.jinetes) { const d = dist(j, J) / M; if (d <= alcance && d < dmin && teVe(j, J, d, como)) dmin = d; }
    if (dmin === Infinity) return olvidar();
    V.sosp += (dt / L.ve.tarda) * (2 - dmin / alcance) * (como.galope ? L.ve.galope : 1);
    if (V.sosp >= 1) reconocido(P, V);
  }
  /** 🚨 Un crimen a la vista: los que estén a menos de `ve.acto` metros del lugar y de ti, te dan el alto. */
  function enElActo(x, y) {
    const J = james();
    if (!J) return;
    for (const P of Object.values(guardado().patrullas)) {
      const V = vivos[P.pueblo];
      if (!V || P.camp || !afuera(P) || V.modo === 'pelea' || V.modo === 'alto') continue;
      if (V.jinetes.some((j) => dist(j, { x, y }) / M < L.ve.acto && dist(j, J) / M < L.ve.acto)) reconocido(P, V, true);
    }
  }
  /** Te reconocieron: sin recompensa, te vigilan; con recompensa (o en el acto), el alto; con mucha, a los tiros. */
  function reconocido(P, V, enElActoAhora = false) {
    V.sosp = 0;
    const bounty = g().bounty || 0;
    if (bounty <= 0 && !enElActoAhora) { V.modo = 'vigila'; V.t = L.vigila.dura; decir(TC.ley.teVigilan, 3.5); return; }
    if (bounty >= CONFIG.rendicion.recompensaMax) { decir(TC.ley.fuego, 2.5); empezarPelea(P, V); return; }
    for (const j of V.jinetes) prepararPelea(j);
    V.modo = 'alto';
    alto = { P, t: L.alto.ventana };
    audio.play('cock');
  }
  function prepararPelea(j) {
    if (j.balas == null) { j.balas = ARMAS_GUARDIA[j.h.arma].cargador; j.recarga = 0; j.apunta = 0; j.empuna = 0; }
    j.ang = null; j.reaccion = Gd.reaccion;
  }
  function empezarPelea(P, V) {
    if (alto && alto.P === P) alto = null;
    if (V.modo !== 'alto') for (const j of V.jinetes) prepararPelea(j);
    V.modo = 'pelea';
    const J = james();
    if (J) V.ultimo = { x: J.x, y: J.y, n: nAhora() };
    V.sinVer = 0;
  }
  /** 👀 Te reconocieron pero no tienen de qué acusarte: te siguen un rato de lejos, mirándote, y siguen con lo suyo. */
  function vigilar(P, V, dt) {
    const J = james();
    V.t -= dt;
    if (V.t <= 0 || !J) { V.modo = 'fila'; V.camino = null; V.busca = null; P.ignora = (luzAhora() || 0) + L.vigila.olvida; return; }
    const objetivo = Math.atan2((J.y - P.y) / PROF, J.x - P.x);
    const dif = Math.atan2(Math.sin(objetivo - P.rumbo), Math.cos(objetivo - P.rumbo)), giro = L.alguaciles.giro * dt;
    P.rumbo += Math.abs(dif) < giro ? dif : Math.sign(dif) * giro;
    avanzarPrimero(P, V, dist(P, J) > L.vigila.lejos * M ? L.alguaciles.trote * galope : 0, dt);
  }

  // (La silla y el pecho del jinete en el mundo, como la escolta: de donde tira y donde le pega tu bala.)
  const silla = (j) => ({ x: j.x + (j.asiento ? j.asiento.dx : 0), y: j.y + (j.asiento ? j.asiento.dy : -10.5) });
  const pecho = (j) => { const s = silla(j); return { x: s.x, y: s.y - Gd.james.montado * M }; };

  /** 🔫 El alto y la pelea: cada uno por su lado, como la escolta de las carretas. */
  function pelea(P, V, dt) {
    const J = james();
    if (!J) return;
    const enAlto = V.modo === 'alto';
    if (enAlto && alto && alto.P === P && (alto.t -= dt) <= 0) { empezarPelea(P, V); decir(TC.ley.fuego, 2); }
    // (🏇 Etapa 4: mientras alguno te ve, saben dónde estás; `olvidan` segundos sin verte, te perdieron de vista.)
    if (!enAlto) {
      const como = comoVa();
      const visto = V.jinetes.some((j) => { const d = dist(j, J) / M; return d < L.pelea.vista && (!como.oculto || d < L.ve.siempre); });
      if (visto) { V.ultimo = { x: J.x, y: J.y, n: nAhora() }; V.sinVer = 0; }
      else if ((V.sinVer = (V.sinVer || 0) + dt) > L.pelea.olvidan) { perderDeVista(P, V); return; }
    }
    for (const j of V.jinetes) pelear(j, V, J, dt, V.modo === 'alto');
  }
  function pelear(j, V, J, dt, enAlto) {
    const K = L.pelea, A = ARMAS_GUARDIA[j.h.arma], vmax = L.alguaciles.velocidad * galope;
    if (j.reaccion > 0) j.reaccion -= dt;
    const d = dist(j, J);
    if (j.ang == null) j.ang = Math.atan2((j.y - J.y) / PROF, j.x - J.x);
    j.ang += K.orbita * dt;
    for (const o of V.jinetes) {
      if (o === j || o.ang == null) continue;
      const da = Math.atan2(Math.sin(j.ang - o.ang), Math.cos(j.ang - o.ang));
      if (Math.abs(da) < K.separa) j.ang += (da >= 0 ? 1 : -1) * K.aparta * dt;
    }
    // (En el alto, se arriman a `alto.cerca`. Peleando, entre `cerca` y `lejos`; los de revólver, más cerca: su bala
    // llega menos lejos.)
    // (🔁 El alcance, el de los escopeteros —`alcanceDe`, en unidades—: el revólver del guardia no lo trae escrito, y
    // con `A.alcance` los de revólver quedaban sin número y desaparecían.)
    const alcance = alcanceDe(j.h.arma), lejos = Math.min(K.lejos, (alcance / M) * K.dentro);
    const quiere = (enAlto ? L.alto.cerca : Math.max(K.cerca, Math.min(lejos, d / M))) * M;
    ir(j, J.x + Math.cos(j.ang) * quiere, J.y + Math.sin(j.ang) * quiere * PROF, vmax, dt);
    const p = pecho(j), dd = Math.hypot(J.x - p.x, (J.pecho - p.y) / PROF);
    j.mira = Math.atan2(J.pecho - p.y, J.x - p.x);
    const aTiro = dd < alcance;
    j.empuna = Math.max(0, Math.min(1, j.empuna + (aTiro || enAlto ? dt * 2 : -dt * 2)));
    if (enAlto || j.reaccion > 0 || yo().caido) { j.apunta = 0; return; }
    if (j.recarga > 0) { j.recarga -= dt; if (j.recarga <= 0) j.balas = A.cargador; return; }
    if (!aTiro || j.empuna < 1) { j.apunta = 0; return; }
    j.apunta += dt;
    if (j.apunta < A.apuntar * Gd.apuntar) return;
    j.apunta = -A.cadencia * Gd.cadencia;
    j.balas -= 1;
    if (j.balas <= 0) { j.recarga = A.recarga; audio.play('recargaGuardia'); }
    soltar(p, j.mira, j.h.arma, { aPie: false, de: null, punteria: j.vel > galope * 0.3 ? K.punteria.andando : K.punteria.quieto });
  }
  /** Mover a un jinete hacia (tx, ty), girando de a poco y esquivando lo que tiene adelante (el `ir` de la escolta). */
  function ir(j, tx, ty, vmax, dt) {
    const K = L.pelea;
    const vx = tx - j.x, vy = (ty - j.y) / PROF, l = Math.hypot(vx, vy);
    const quiere = l < 2 ? 0 : Math.min(vmax, l * 2);
    j.vel += (quiere - j.vel) * Math.min(1, dt * 3);
    if (j.giro == null) j.giro = j.h.i % 2 ? 1 : -1;
    if (l > 2) {
      let objetivo = Math.atan2(vy, vx);
      // (🐎 James también es algo que se esquiva: Santi, "lo que choca vale igual para todos".)
      const lejos = Math.min(K.esquiva * M, l), hay = (a) => !libre(j.x + Math.cos(a) * lejos, j.y + Math.sin(a) * lejos * PROF) || !libre(j.x + Math.cos(a) * lejos * 0.5, j.y + Math.sin(a) * lejos * 0.5 * PROF)
        || tocaJames(j.x + Math.cos(a) * lejos * 0.5, j.y + Math.sin(a) * lejos * 0.5 * PROF, a);
      if (hay(objetivo)) for (const dd of [0.4, 0.8, 1.2, 1.6, 2.1, 2.6]) {
        if (!hay(objetivo + dd * j.giro)) { objetivo += dd * j.giro; break; }
        if (!hay(objetivo - dd * j.giro)) { objetivo -= dd * j.giro; break; }
      }
      const dif = Math.atan2(Math.sin(objetivo - j.rumbo), Math.cos(objetivo - j.rumbo)), paso = K.giro * dt;
      j.rumbo += Math.abs(dif) < paso ? dif : Math.sign(dif) * paso;
    }
    const nx = j.x + Math.cos(j.rumbo) * j.vel * dt, ny = j.y + Math.sin(j.rumbo) * j.vel * PROF * dt;
    // (Encima de James no se pisa; si ya están encimados —él se metió—, sí pueden salir.)
    if (libre(nx, ny) && (!tocaJames(nx, ny, j.rumbo) || lejosDeJames(nx, ny) > lejosDeJames(j.x, j.y))) { j.x = nx; j.y = ny; } else j.vel *= 0.3;
    j.gallop += dt * (j.vel / galope);
    const crudo = Math.sin(j.rumbo) * 4;
    if (Math.abs(crudo - j.pose) > 0.8) j.pose = Math.max(-4, Math.min(4, Math.round(crudo)));
  }
  /**
   * 🏇 Te perdieron de vista: en fila otra vez (estás lejos: no los ves acomodarse), a galope a donde te vieron la última
   * vez, y ahí buscan tus huellas (`caza`: te persiguen; si te ven, a los tiros).
   */
  function perderDeVista(P, V) {
    const j0 = V.jinetes[0], u = V.ultimo || { x: P.x, y: P.y, n: nAhora() };
    if (j0) { P.x = j0.x; P.y = j0.y; P.rumbo = j0.rumbo; }
    Object.assign(P, { estado: 'persigue', meta: { x: u.x, y: u.y }, centro: { x: u.x, y: u.y }, desdeN: Math.max(0, u.n - 2), caza: true, pista: null, espera: 0, hasta: sinPistas(P), corta: false });
    armarVivos(P);
    decir(TC.ley.teSoltaron, 2.5);
  }

  /** 💥 Tu bala (este tramo): si le pega a un alguacil, 'carne'; si no, false. Le pegues a uno, pelean todos. */
  function bala(x0, y0, x1, y1, golpe) {
    if (!L.activa) return false;
    let mejor = null;
    for (const P of Object.values(guardado().patrullas)) {
      // (🔥 Los del campamento de noche: el de guardia sentado y los otros en la cama.)
      if (P.camp) {
        if (afuera(P)) P.hombres.forEach((h, k) => {
          const col = columnaDormido(P, k), u = col && (col.cama ? tocaCama(x0, y0, x1, y1, col) : tocaCuerpo(x0, y0, x1, y1, col));
          if (u != null && u !== false && (!mejor || u < mejor.u)) mejor = { u, P, k, col };
        });
        continue;
      }
      const V = vivos[P.pueblo];
      if (!V || !afuera(P)) continue;
      for (const j of V.jinetes) {
        const s = silla(j), u = tocaCuerpo(x0, y0, x1, y1, columnaMontado(s.x, s.y, Gd.columna, M));
        if (u !== null && (!mejor || u < mejor.u)) mejor = { u, P, V, j };
      }
    }
    if (!mejor) return false;
    if (mejor.k != null) {
      const h = mejor.P.hombres[mejor.k], c = mejor.col;
      const d = c.cama ? danioEnCama(golpe, c, x0 + (x1 - x0) * mejor.u) : danioEnColumna(golpe, c, 'guardia');
      dormidoHerido(mejor.P, mejor.k, d.zona === 'torso' && h.chaleco ? Math.round(d.puntos * CONFIG.golpe.danio.blindadoPecho) : d.puntos);
      return 'carne';
    }
    const { P, V, j } = mejor, s = silla(j), d = danioEnColumna(golpe, columnaMontado(s.x, s.y, Gd.columna, M), 'guardia');
    // (🪖 El chaleco: en el pecho, lo del blindado del tren.)
    herir(P, V, j, d.zona === 'torso' && j.h.chaleco ? Math.round(d.puntos * CONFIG.golpe.danio.blindadoPecho) : d.puntos);
    return 'carne';
  }
  function herir(P, V, j, puntos) {
    j.h.vida -= puntos;
    if (V.modo !== 'pelea') empezarPelea(P, V);
    j.reaccion = Math.min(j.reaccion || 0, 0.2);
    if (j.h.vida <= 0) morir(P, V, j);
  }
  /** 🧨 La dinamita: a los de la ley que anden cerca, el daño de la explosión (`danio(x, y, agachado)`, el de campoScene). */
  function explosion(x, y, danio) {
    if (!L.activa) return;
    for (const P of Object.values(guardado().patrullas)) {
      // (🔥 En el campamento: a cada uno donde está tendido —agachado, para la cuenta—; si le llega, despiertan todos.)
      if (P.camp) {
        if (!afuera(P)) continue;
        const golpes = P.hombres.map((h, k) => { const p = P.camp.lugares[k]; return p ? danio(p.x, p.y, true) : 0; });
        if (!golpes.some((n) => n > 0)) continue;
        const { V, c } = despertar(P), js = [...V.jinetes];
        js.forEach((j, k) => {
          if (!(golpes[k] > 0) || !c.lugares[k] || P.estado === 'sinGente') return;
          j.x = c.lugares[k].x; j.y = c.lugares[k].y;
          herir(P, V, j, golpes[k]);
          if (j.h.vida > 0 && c.caballos[k]) { j.x = c.caballos[k].x; j.y = c.caballos[k].y; }
        });
        continue;
      }
      const V = vivos[P.pueblo];
      if (!V || !afuera(P)) continue;
      for (const j of [...V.jinetes]) {
        const puntos = danio(j.x, j.y + 7, false);
        if (puntos > 0 && afuera(P)) herir(P, V, j, puntos);
      }
    }
  }
  /**
   * 🔥 LOS QUE DUERMEN (Santi: "dale con la 2"; antes no se les podía tirar): el de guardia, sentado junto al fuego; los
   * otros, tendidos en la cama (`fogon.cama`: lo alto y lo ancho del bulto, en metros).
   */
  function columnaDormido(P, k) {
    const p = P.camp.lugares[k];
    if (!p) return null;
    if (k === 0) return columnaDe(p.x, p.y, 'sentado', Gd.columna, M);
    // (🔁 Acostado, no es una columna sino lo que ocupa el dibujo en la cama, de la cabeza a los pies —medido—. `s`: -1 si
    // está dado vuelta —la cabeza a la derecha—, como lo dibuja `cosas`.)
    const D = L.fogon.cama, s = p.x > P.camp.x ? -1 : 1, a = p.x + s * D.de * M, b = p.x + s * D.a * M;
    return { cama: true, px: p.x, s, x0: Math.min(a, b), x1: Math.max(a, b), y0: p.y - D.arriba * M, y1: p.y + D.abajo * M };
  }
  /** En qué parte del tramo de bala (0 a 1) entra al rectángulo de la cama; null si no lo toca. */
  function tocaCama(x0, y0, x1, y1, c) {
    let t0 = 0, t1 = 1;
    const dx = x1 - x0, dy = y1 - y0;
    for (const [p, q] of [[-dx, x0 - c.x0], [dx, c.x1 - x0], [-dy, y0 - c.y0], [dy, c.y1 - y0]]) {
      if (p === 0) { if (q < 0) return null; continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return t0;
  }
  /**
   * 🛏️ El daño al acostado *(Santi: que dependa "de dónde tiene la cabeza", no de qué tan alto apuntas)*: la parte es
   * la de a lo largo del cuerpo —cabeza hasta `cama.cabeza`, torso hasta `cama.torso`, después las piernas—, donde estaba
   * tu mira si estaba sobre él, o donde entró la bala (`hx`). Con esa parte, la cuenta del tren (la chance de errarle
   * a la parte apuntada, la distancia, el arma).
   */
  function danioEnCama(golpe, c, hx) {
    const g0 = golpe || {}, m = g0.meta, D = L.fogon.cama, Gc = CONFIG.golpe;
    const sobre = !!m && m[0] >= c.x0 && m[0] <= c.x1 && m[1] >= c.y0 && m[1] <= c.y1;
    const rel = ((sobre ? m[0] : hx) - c.px) * c.s / M;
    const f = rel < D.cabeza ? Gc.cabeza / 2 : rel < D.torso ? Gc.cabeza + Gc.torso / 2 : (1 + Gc.cabeza + Gc.torso) / 2;
    // (Una columna de mentira de alto 1, con la mira a la altura de esa parte: así la elige `danioEnColumna`.)
    return danioEnColumna({ ...g0, deJugador: true, baja: null, meta: [0, f] }, { x: 0, arriba: 0, abajo: 1, radio: 1 }, 'guardia');
  }
  /** Se despiertan a los tiros: cada uno a su caballo (tardan `pelea.despiertan` segundos en tirar), y a pelear. */
  function despertar(P) {
    const c = P.camp;
    P.x = c.x; P.y = c.y; P.camp = null; P.despierta = null;
    const V = armarVivos(P);
    V.jinetes.forEach((j, k) => { const cb = c.caballos[k]; if (cb) { j.x = cb.x; j.y = cb.y; } });
    empezarPelea(P, V);
    for (const j of V.jinetes) j.reaccion = Math.max(j.reaccion || 0, L.pelea.despiertan);
    decir(TC.ley.despiertan, 2.5);
    return { V, c };
  }
  /** Le pegaste al `k` mientras dormía: queda donde estaba tendido si muere; si no, va a su caballo como los otros. */
  function dormidoHerido(P, k, puntos) {
    const { V, c } = despertar(P), j = V.jinetes[k], p = c.lugares[k];
    if (!j) return;
    j.x = p.x; j.y = p.y;
    herir(P, V, j, puntos);
    if (j.h.vida > 0 && c.caballos[k]) { j.x = c.caballos[k].x; j.y = c.caballos[k].y; }
  }
  /**
   * 🐎 Si (x, y) —donde pisa James— cae sobre un caballo de la ley: los que andan y los atados en el campamento
   * (`choca`: medio largo y medio ancho, en metros) *(Santi: "dale con la 2": los jinetes de la ley chocan con James)*.
   */
  // (🐎 Lo mismo, del lado de ellos: el caballo de rumbo `rumbo` en (x, y) contra James. `u`, `v`: en el óvalo, < 1 adentro.)
  // (`k`: el óvalo agrandado; para esquivarlo se usa `choca.aparta`, que no pasen rozándolo.)
  function enJames(x, y, rumbo = 0, k = 1) {
    const J = yo();
    if (!J) return null;
    const R = L.choca, ex = x - J.x, ey = (y - J.y) / PROF, co = Math.cos(rumbo), si = Math.sin(rumbo);
    return { u: (ex * co + ey * si) / (R.largo * k * M), v: (-ex * si + ey * co) / (R.ancho * k * M), co, si, J };
  }
  function tocaJames(x, y, rumbo) { const e = enJames(x, y, rumbo, L.choca.aparta); return !!e && e.u * e.u + e.v * e.v < 1; }
  const lejosDeJames = (x, y) => { const J = yo(); return J ? Math.hypot(x - J.x, (y - J.y) / PROF) : Infinity; };
  /** El punto más cerca de (x, y) que no pisa a James: corrido para el costado del caballo. */
  function fueraDeJames(x, y, rumbo) {
    const e = enJames(x, y, rumbo);
    if (!e || e.u * e.u + e.v * e.v >= 1) return { x, y };
    const R = L.choca, v = (e.v < 0 ? -1 : 1) * Math.sqrt(Math.max(0, 1 - e.u * e.u)) * 1.02;
    const gx = e.u * R.largo * M * e.co - v * R.ancho * M * e.si, gy = e.u * R.largo * M * e.si + v * R.ancho * M * e.co;
    return { x: e.J.x + gx, y: e.J.y + gy * PROF };
  }
  function choca(x, y) {
    if (!L.activa) return false;
    const R = L.choca;
    for (const P of Object.values(guardado().patrullas)) {
      if (!afuera(P)) continue;
      const caballos = P.camp ? P.camp.caballos : vivos[P.pueblo] ? vivos[P.pueblo].jinetes : [];
      for (const j of caballos) {
        const ex = x - j.x, ey = (y - j.y) / PROF, co = Math.cos(j.rumbo || 0), si = Math.sin(j.rumbo || 0);
        const largo = (ex * co + ey * si) / (R.largo * M), ancho = (-ex * si + ey * co) / (R.ancho * M);
        if (largo * largo + ancho * ancho < 1) return true;
      }
    }
    return false;
  }
  /** ☠️ Un alguacil muerto: lo de un guardia del tren si otro lo vio, y un crimen. Muertos todos, su pueblo queda solo. */
  function morir(P, V, j) {
    V.jinetes = V.jinetes.filter((o) => o !== j);
    P.hombres = P.hombres.filter((h) => h !== j.h);
    P.muertos = (P.muertos || []).filter((m) => m.dia >= hoy() - 1);
    P.muertos.push({ x: j.x, y: j.y, espejo: Math.cos(j.rumbo) < 0, aspecto: aspecto(j.h, P), tipo: tipoDe(j.h), azul: esAzul(P), pose: j.pose, dia: hoy() });
    // (🪖 Un soldado, el doble.)
    const Gm = g(), testigo = V.jinetes.length > 0, K = esSoldado(P) ? L.soldados.cuentas : L.cuentas;
    if (testigo) { Gm.bounty = (Gm.bounty || 0) + K.recompensa; subirFama(Gm, K.fama, { conRecompensa: false }); }
    crimen(j.x, j.y, { testigo });
    let texto = (esSoldado(P) ? TC.ley.matasteSoldado : TC.ley.mataste)(TC.carreta.cuentas({ recompensa: testigo ? K.recompensa : 0, fama: testigo ? K.fama : 0, honor: 0, testigo }));
    if (!P.hombres.length) {
      P.estado = 'sinGente'; P.vuelve = hoy() + (esSoldado(P) ? L.soldados.reponen : L.alguaciles.reponen); P.camp = null;
      delete vivos[P.pueblo];
      if (alto && alto.P === P) alto = null;
      texto += ' ' + (esSoldado(P) ? TC.ley.sinSoldados : TC.ley.sinAlguaciles(nombreDe(P.pueblo)));
    }
    decir(texto, 4.5);
  }
  /**
   * 💥 Un tiro tuyo en (x, y) (o la dinamita): si estaban dándote el alto, empieza la pelea. 🪖 Los soldados que lo oyen
   * (a `oyen.tiro` metros; la dinamita, a `oyen.dinamita`) van a galope tendido, también de noche.
   */
  function oirTiro(x, y, { dinamita = false } = {}) {
    if (alto) {
      const V = vivos[alto.P.pueblo];
      if (V) empezarPelea(alto.P, V);
      decir(TC.ley.fuego, 2);
    }
    // 🔥 Los que duermen a menos de `fogon.oyen` metros (un tiro; la dinamita, más lejos) se despiertan *(Santi: "Un
    // tiro cerca del campamento de la ley que no le pega a nadie" tenía que despertarlos)*. Tardan `fogon.despiertaEn`.
    if (x != null) for (const P of Object.values(guardado().patrullas)) {
      if (!P.camp || !afuera(P) || P.despierta != null) continue;
      if (dist(P.camp, { x, y }) < (dinamita ? L.fogon.oyen.dinamita : L.fogon.oyen.tiro) * M) P.despierta = L.fogon.despiertaEn;
    }
    if (x == null || !L.soldados) return;
    const R = (dinamita ? L.soldados.oyen.dinamita : L.soldados.oyen.tiro) * M;
    for (const P of Object.values(guardado().patrullas)) {
      if (!esSoldado(P) || !afuera(P) || P.caza || P.estado === 'vuelve' || P.despierta != null) continue;
      const V = vivos[P.pueblo];
      if (V && (V.modo === 'pelea' || V.modo === 'alto')) continue;
      if (dist(P.camp || P, { x, y }) > R) continue;
      irA(P, x, y, Math.max(0, nAhora() - 2), true);
    }
  }
  /** 🙌 Te rendiste (con [H] en el alto): se te llevan; la patrulla vuelve a su pueblo. */
  function rendirse() {
    if (!alto) return false;
    const P = alto.P, pu = casaDe(P);
    alto = null;
    P.estado = 'vuelve'; P.meta = { x: pu.x, y: pu.y }; P.espera = 0; P.caza = false; P.desdeN = null; P.pista = null;
    delete vivos[P.pueblo];
    return true;
  }

  /** 🔥 Los fogones prendidos, para el humo de lejos (world/senales.js). */
  function fogatas() {
    if (!L.activa) return [];
    return Object.values(guardado().patrullas).filter((P) => P.camp && afuera(P))
      .map((P) => ({ id: 9500 + Object.keys(guardado().patrullas).indexOf(P.pueblo), x: P.camp.x, y: P.camp.y - 10, pie: P.camp.y, fogata: true }));
  }

  /** ⛺ Lo fijo del campamento de noche (el fuego, los troncos y los caballos), como los de los campamentos de paso. */
  function lugares() {
    if (!L.activa) return [];
    return Object.values(guardado().patrullas).filter((P) => P.camp && afuera(P)).map((P) => ({
      id: 'acampado', x: P.camp.x, y: P.camp.y,
      piezas: [
        { tipo: 'fuego', x: P.camp.x, y: P.camp.y },
      ],
    }));
  }

  /** 🐎 Lo que se dibuja, para ordenarlo con lo demás: [{ y, draw }]. */
  function cosas(r, noche, enVista) {
    if (!L.activa) return [];
    const out = [], T0 = CONFIG.ambiente.zancadaCada;
    for (const P of Object.values(guardado().patrullas)) {
      // ☠️ Los muertos, tirados hasta el otro día; y su caballo, ensillado y quieto al lado (como la escolta).
      for (const m of P.muertos || []) {
        if (m.dia < hoy() - 1 || !enVista(m.x, m.y)) continue;
        out.push({ y: m.y + 4, draw: () => tendidoNuevo(r, m.x, m.y + 4, { tipo: m.tipo || 'guardia', modo: 'muerto', sangre: true, espejo: m.espejo, aspecto: m.aspecto }) });
        const hx = m.x + (m.espejo ? 1 : -1) * 2.2 * M, hy = m.y - 0.6 * M;
        out.push({ y: hy + 7, draw: () => {
          sombra(r, hx, hy);
          r.ctx.save();
          if (m.espejo) { r.ctx.translate(Math.round(hx) * 2, 0); r.ctx.scale(-1, 1); }
          dibujarSilla(r, dibujarAnimal(r, hx, hy, null, 0, 1, m.pose, null, noche), m.azul ? MANTA_AZUL : null);
          r.ctx.restore();
        } });
      }
      if (!afuera(P)) continue;
      // 🔥 De noche: uno de guardia sentado mirando al fuego; los otros, en la cama.
      if (P.camp) {
        P.hombres.forEach((h, k) => {
          const p = P.camp.lugares[k];
          if (!p || !enVista(p.x, p.y)) return;
          const asp = aspecto(h, P), tipo = tipoDe(h), haciaFuego = Math.atan2(P.camp.y - p.y, P.camp.x - p.x);
          if (k === 0) out.push({ y: p.y + 2, draw: () => dibujarPersona(r, { tipo, x: p.x, pies: p.y, angulo: haciaFuego, interior: true, luz: noche ? -1 : 0,
            nuevo: { arma: null, funda: false, aspecto: asp, piernas: 'sentado', accion: 'quieto' } }) });
          else out.push({ y: p.y, draw: () => tendidoNuevo(r, p.x, p.y, { tipo, modo: 'cama', espejo: p.x > P.camp.x, aspecto: asp }) });
        });
        P.camp.caballos.forEach((c, k) => {
          if (!enVista(c.x, c.y)) return;
          out.push({ y: c.y + 7, draw: () => {
            sombra(r, c.x, c.y);
            r.ctx.save();
            if (k % 2) { r.ctx.translate(Math.round(c.x) * 2, 0); r.ctx.scale(-1, 1); }
            dibujarSilla(r, dibujarAnimal(r, c.x, c.y, null, 0, 1, 0, null, noche), esAzul(P) ? MANTA_AZUL : null);
            r.ctx.restore();
          } });
        });
        continue;
      }
      const V = vivos[P.pueblo];
      if (!V) continue;
      const armados = V.modo === 'pelea' || V.modo === 'alto';
      for (const j of V.jinetes) {
        if (!enVista(j.x, j.y)) continue;
        out.push({ y: j.y + 7, draw: () => {
          const quieto = j.vel < 8, zancada = quieto ? null : { t: ((j.gallop % T0) + T0) % T0, T: T0 };
          const trote = zancada ? Math.round(Math.cos((zancada.t / T0 - 0.15) * Math.PI * 2) * 1.2) : 0;
          const alOeste = Math.cos(j.rumbo) < 0;
          sombra(r, j.x, j.y);
          r.ctx.save();
          if (alOeste) { r.ctx.translate(Math.round(j.x) * 2, 0); r.ctx.scale(-1, 1); }
          const montura = dibujarAnimal(r, j.x, j.y, zancada, trote, 1, j.pose, null, noche);
          // (Hacia dónde apunta, en el dibujo: dado vuelta si el caballo va al oeste. El de revólver, con el Colt del
          // guardia de a pie del tren.)
          let ang = j.mira || 0;
          if (alOeste) ang = Math.atan2(Math.sin(Math.PI - ang), Math.cos(Math.PI - ang));
          aspecto(j.h, P);
          const persona = dibujarJinete(r, montura.asiento.x, montura.asiento.y, j.pose, 2, { detalles: 'ley', ent: j.h, tipoLey: tipoDe(j.h),
            armaLey: j.h.arma === 'revolver' ? 'colt' : 'winchester', empuna: armados && j.empuna > 0 ? j.empuna : undefined, ang }, montura);
          j.asiento = { dx: (alOeste ? -1 : 1) * (montura.asiento.x - j.x), dy: montura.asiento.y - j.y };
          montura.adelante();
          r.ctx.restore();
          // (👁️ Arriba del primero: la sospecha mientras te va notando; el "!" en el alto y vigilándote.)
          if (j === V.jinetes[0] && persona && persona.arriba != null) {
            const sx = silla(j).x;
            if (V.modo === 'fila' && V.sosp > 0.02) dibujarAviso(r, sx, persona.arriba, 'sospecha', Math.min(1, V.sosp));
            else if (V.modo === 'fila' && (P.caza || P.estado === 'rastrea')) dibujarAviso(r, sx, persona.arriba, 'sospecha', 1);
            else if (V.modo === 'alto' || V.modo === 'vigila') dibujarAviso(r, sx, persona.arriba, 'alerta');
          }
        } });
      }
    }
    return out;
  }

  /**
   * 👕 El aspecto de un hombre de la ley: los soldados y los alguaciles de Fuerte Bravo, de azul (el uniforme de los
   * guardias del tren con lo rojo en azul, como pidió Santi); los de chaleco, con el peto del blindado.
   */
  const tipoDe = (h) => (h.chaleco ? 'blindado' : 'guardia');
  const esAzul = (P) => !!L.soldados && (esSoldado(P) || P.pueblo === L.soldados.fuerte);
  function aspecto(h, P) {
    const a = aspectoDe(h, tipoDe(h));
    if (esAzul(P)) a.uniforme = 'azul';
    return a;
  }

  /**
   * 👣 Tus huellas en el suelo, de cerca (como las de los Rennick): cada `huellas.dibujo` metros; las más viejas, más
   * borradas. Donde el rastro se corta (agua, piedra, un salto) no hay.
   */
  function dibujarHuellas(r) {
    const J = yo(), h = huellasG(), K = L.huellas;
    if (!L.activa || !J || (!h.pts.length && !frescas.length)) return;
    const lejos = K.seVen * M, paso = K.dibujo * M, ahora = diaAhora();
    const marca = (x, y, rumbo, edad, pie = false, k = 0) => {
      const d = Math.hypot(x - J.x, (y - J.y) / PROF);
      if (d > lejos) return;
      r.ctx.globalAlpha = Math.min(1, 1.6 * (1 - d / lejos)) * (1 - 0.6 * Math.min(1, edad / (K.dias * (pie ? K.aPie : 1))));
      // (👢 A pie: una bota por vez, un pie y el otro, más chica que la herradura.)
      if (pie) {
        const lado = k % 2 ? 1 : -1, hx = x - Math.sin(rumbo) * 2 * lado, hy = y + Math.cos(rumbo) * 2 * lado * PROF;
        r.rect(hx - 1, hy - 0.75, 2, 1.5, '#3a2a1c');
        r.rect(hx - 1, hy - 1.25, 2, 0.5, '#c8a878');
        return;
      }
      const px = -Math.sin(rumbo) * 4, py = Math.cos(rumbo) * 4 * PROF;
      for (const [hx, hy] of [[x + px, y + py], [x - px + Math.cos(rumbo) * 7, y - py + Math.sin(rumbo) * 7 * PROF]]) {
        r.rect(hx - 1.5, hy - 1, 3, 2, '#3a2a1c');
        r.rect(hx - 1.5, hy - 1.75, 3, 0.75, '#c8a878');
      }
    };
    const P = h.pts;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i];
      if (b[3] || pisadaVieja(b) || Math.hypot(a[0] - J.x, (a[1] - J.y) / PROF) > lejos + 2 * K.cada * M) continue;
      const l = Math.hypot(b[0] - a[0], (b[1] - a[1]) / PROF), rumbo = Math.atan2((b[1] - a[1]) / PROF, b[0] - a[0]);
      // (Un poco para un lado y para el otro, que no queden en fila de regla.)
      for (let d = paso / 2, k = 0; d < l; d += paso, k++) {
        const u = d / l, n = (((i * 7 + k * 13) % 5) - 2) * 0.8;
        marca(a[0] + (b[0] - a[0]) * u - Math.sin(rumbo) * n, a[1] + (b[1] - a[1]) * u + Math.cos(rumbo) * n * PROF, rumbo, ahora - b[2], !!b[4], k);
      }
    }
    frescas.forEach((f, k) => marca(f.x, f.y, f.r, 0, f.pie, k));
    r.ctx.globalAlpha = 1;
  }

  function sombra(r, x, y) {
    r.ctx.save();
    r.ctx.globalAlpha = 0.25; r.ctx.fillStyle = '#000';
    r.ctx.beginPath(); r.ctx.ellipse(x, y + 7, 12, 2.5, 0, 0, Math.PI * 2); r.ctx.fill();
    r.ctx.restore();
  }

  return {
    actualizar, denunciar, crimen, areaDe, cuantos, fogatas, lugares, cosas, bala, oirTiro, rendirse, reconoce,
    explosion, dibujarHuellas, soldadosPorFama, partio, callado, haciaDonde, choca,
    /** 🚶 Al volver al campo (campoScene `enter`): los testigos que caminaban ya se fueron. */
    alVolver: () => { if (L.activa) yaCamino(); },
    /** 🚶 Si el testigo del aviso `id` todavía no se perdió de vista. */
    pendiente: (id) => !!avisoDe(id),
    /** 🚶 Segundos antes de salir (`sale`; a caballo, `ensilla`). */
    testigo: () => L.aviso,
    velTestigo, galope,
    /** 🙌 El alto de ahora ({ t, total }), o null: la escena muestra "[H] RENDIRTE" y le da la tecla. */
    alto: () => (alto ? { t: alto.t, total: L.alto.ventana } : null),
    get avisos() { return guardado().avisos; },
    /** Para probar desde la consola. */
    get patrullas() { return guardado().patrullas; }, vivos, get huellas() { return huellasG(); },
  };
}

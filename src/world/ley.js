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
 *    quedan: ahí el rastro se corta; 🏘️ en el pueblo tampoco: se mezclan con las de todos (world/marcas.js) *(Santi:
 *    "en el pueblo tu rastro se mezcla y se pierde")*. Un salto (viaje rápido) también lo corta. Se ven en el suelo de cerca, como las de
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
import { aspectoDe, aspectoSheriff } from '../entities/estiloNuevo/gente.js';
import { CONFIG } from '../data/config.js';
import { ARMAS_GUARDIA } from '../data/armasGuardia.js';
import { columnaDe, columnaMontado, tocaCuerpo, danioEnColumna } from './cuerpos.js';
import { cartuchoDe, pasoDeEscape, reacciona, olvidar, huida } from './huida.js';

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
  corta = () => null, caminos = () => [], lugaresDelCampo = () => [], Z = null, esperas = () => [], pisa = () => true, reparos = () => [], tapa = () => false,
  guardiaDelPueblo = () => null, emboscadasDelPueblo = () => [], gente = () => [], civilesEn = null, mano = null,
  cartuchos = () => [], radioCartucho = 0, mechaCartucho = 3, paredEntre = () => null, tirarDinamita = null }) {
  // (🧨 `cartuchos()`: los prendidos a la vista; `radioCartucho`: hasta dónde lastiman; `paredEntre`: la pared del
  // pueblo en el medio; `tirarDinamita(desde, meta, mecha)`: la que tira la ley por la ventana.)
  // (🥊 `mano`: el cuerpo a cuerpo del tren —world/manoAMano.js—: el pánico a quemarropa, el culatazo sin balas.)
  // (🍺 `gente()`: la gente del pueblo que está a la vista —{ x, y } con los pies—: no se le tira *(etapa 5)*.)
  // (🏘️ Etapa 8: `guardiaDelPueblo()` —dónde andan de día los alguaciles del pueblo que se camina— y
  // `emboscadasDelPueblo()` —dónde te esperan los cazadores adentro—: world/pueblo.js.)
  // (🎯 Etapa 7: `Z` = CAMPO.cazadores; `esperas()`: [x, y, radio] de adonde vas seguido —el agua, tu campamento, los
  // pueblos, el puesto, la granja, la mina—, donde te esperan los Dade. 🪨 Para esperar a pie: `pisa(x, y)` —si una
  // persona puede pararse ahí, con los pies en y—, `reparos(x0, y0, x1, y1)` —las piedras, troncos y matas de ese
  // rectángulo— y `tapa(J, x, y)` —si una piedra corta la línea de James a ese punto—, como los bandidos.)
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
    // (🎯 Etapa 7: cada cazarrecompensas es una "patrulla" más —`caz_` + su id—, con la maquinaria de la ley. `caza`: el
    // día en que se tiró la suerte, las `visitas` a cada lugar adonde vas —`esperas`— y tu `ultimo` crimen.)
    if (Z) for (const id of Object.keys(Z.lista)) if (!p.ley.patrullas['caz_' + id]) p.ley.patrullas['caz_' + id] = { pueblo: 'caz_' + id, cazador: id, estado: 'pueblo', hombres: [] };
    if (!p.ley.caza) p.ley.caza = { dia: null, visitas: {}, ultimo: null };
    return p.ley;
  };
  /** Lo que no se guarda: los jinetes de verdad de cada patrulla que anda cerca tuyo. */
  const vivos = {};
  const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / PROF);
  const puebloDe = (id) => pueblos().find((p) => p.puebloId === id);
  /** 🪖 Si la patrulla es de soldados, y adónde vuelve (su pueblo, o el fuerte). */
  const esSoldado = (P) => P.tipo === 'soldados';
  /** 🎯 Si la patrulla es un cazarrecompensas, y su ficha (CAMPO.cazadores.lista). */
  const esCazador = (P) => !!P.cazador;
  const fichaDe = (P) => Z.lista[P.cazador];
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
  const sinPistas = (P) => (luzAhora() || 0) + (P && esCazador(P) ? Z.abandona : P && esSoldado(P) ? L.soldados.merodea : L.alguaciles.merodea.dias) * 2 * S;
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
    // (🚧 La patrulla ya salió a pie hoy, al cerco: está en el pueblo peleando, no sale otra vez.)
    if (P.estado === 'pueblo' && P.enCerco === hoy()) return P;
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
    G.caza.ultimo = { x, y, n, dia: hoy() };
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
  const velDe = (P) => (P.estado === 'va' || P.estado === 'persigue' || P.estado === 'huye' ? (esSoldado(P) ? L.soldados.velocidad : L.alguaciles.velocidad)
    : P.estado === 'rastrea' ? (esCazador(P) && fichaDe(P).pista) || L.pista.velocidad : L.alguaciles.trote) * galope;

  /** Llegó a donde iba: lo que sigue. */
  function llego(P) {
    const A = L.alguaciles.merodea;
    if (esCazador(P) && llegoCazador(P)) return;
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
    // (📟 Los del telegrama, si sigues en el pueblo: los vecinos les señalan dónde estás y van ahí —en la prueba, uno
    // llegaba, no te veía detrás de las casas y se quedaba dando vueltas afuera—.)
    if (P.estado === 'va' && P.telegrafo === hoy()) {
      const J = james();
      if (J && dist(J, P.centro) < L.alguaciles.merodea.radio * M && dist(J, P) > L.pelea.cerca * M) {
        P.meta = { x: J.x, y: J.y }; P.centro = { x: J.x, y: J.y };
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
      if (esCazador(P)) { abandonar(P); return; }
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
      if (Q === P || !afuera(Q) || Q.corta || Q.estado === 'vuelve' || Q.estado === 'recorre' || esCazador(Q)) continue;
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
      // (🏘️ Etapa 3 del pueblo: en el pueblo, tus huellas se mezclan con las de todos —world/marcas.js—.)
      if (!h.cortado && Object.values(guardado().patrullas).some((P) => P.caza && afuera(P))) decir(suelo === 'agua' ? TC.ley.aguaBorra : suelo === 'pueblo' ? TC.ley.puebloBorra : TC.ley.piedraBorra, 2.5);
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

  /**
   * Un lugar libre cerca de (x, y) (en espiral), o (x, y) si no hay. 🔁 Si en 18 m no hay, sigue buscando más lejos, de a
   * `L.libreLejos.paso` metros, hasta `L.libreLejos.hasta`: los que vienen de lejos van derecho —`fantasma`— y a veces se
   * arman justo adentro de una meseta grande; antes quedaban ahí trabados para siempre (en la prueba, los Dade).
   */
  function libreCerca(x, y) {
    if (libre(x, y)) return { x, y };
    for (let r = 1; r <= 12; r++) for (let k = 0; k < 8 + r * 2; k++) {
      const a = (k / (8 + r * 2)) * Math.PI * 2, px = x + Math.cos(a) * r * 1.5 * M, py = y + Math.sin(a) * r * 1.5 * M * PROF;
      if (libre(px, py)) return { x: px, y: py };
    }
    const F = L.libreLejos;
    if (F) for (let d = 18 + F.paso; d <= F.hasta; d += F.paso) {
      const n = Math.ceil((2 * Math.PI * d) / F.paso);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2, px = x + Math.cos(a) * d * M, py = y + Math.sin(a) * d * M * PROF;
        if (libre(px, py)) return { x: px, y: py };
      }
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
    horaSala += dt;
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
    if (Z && Z.activa) { cazaDelDia(); contarVisitas(dt); }
    if (alto && !alto.pueblo && (!afuera(alto.P) || !vivos[alto.P.pueblo])) alto = null;
    for (const P of Object.values(G.patrullas)) {
      // (Muertos todos: a los `reponen` días el pueblo tiene alguaciles otra vez.)
      if (P.estado === 'sinGente') { if (hoy() >= P.vuelve) { P.estado = 'pueblo'; P.hombres = []; } continue; }
      if (P.estado === 'pueblo') { delete vivos[P.pueblo]; if (esSoldado(P) && dia) salirDelFuerte(P, luz); continue; }
      // (🪨 Los que te esperan a pie y escondidos: aparte, también de noche —no prenden fuego en una emboscada—.)
      if (P.pie) { aPie(P, dt, dl); continue; }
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
    // (🏘️ Los alguaciles a pie en el pueblo: etapa 8.)
    actualizarGuardia(dt);
    actualizarTelegrama(dt);
    actualizarSueltos(dt);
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
    // (🔪 2026-12-03: agachado, ni de cerca te ven si no miran para tu lado —como en el tren, te les llegas por la
    // espalda para el cuerpo a cuerpo—. Antes, a menos de `siempre` te veían aunque estuvieras detrás.)
    if (d < L.ve.siempre && !como.agachado) return true;
    const a = Math.atan2((J.y - j.y) / PROF, J.x - j.x);
    return Math.abs(Math.atan2(Math.sin(a - j.rumbo), Math.cos(a - j.rumbo))) < L.ve.cono;
  }
  /** 👁️ Andando en lo suyo: si te ven a la distancia de tu fama, se llena la sospecha; llena, te reconocieron. */
  function mirar(P, V, dt) {
    if (esCazador(P)) { mirarCazador(P, V); return; }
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
      if (!V || P.camp || !afuera(P) || V.modo === 'pelea' || V.modo === 'alto' || esCazador(P)) continue;
      if (V.jinetes.some((j) => dist(j, { x, y }) / M < L.ve.acto && dist(j, J) / M < L.ve.acto)) reconocido(P, V, true);
    }
    // (🏘️ Y los del pueblo.)
    if (guardia && calmos(guardia) && guardia.hombres.some((m) => !(m.noqueado > 0) && veDesde(m, x, y) && dist(m, { x, y }) / M < L.ve.acto && dist(m, J) / M < L.ve.acto)) reconocidoGuardia(guardia, true);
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
    // (🎯 El que te quiere vivo tira a las piernas —`cazadores.piernas`—: te quiere derribar, no matar. 🔁 Las otras, al
    // cuerpo: en la prueba, una de las que no iban a las piernas le dio en la cabeza, 49.)
    const zona = j.h.cazador && Z.lista[j.h.cazador].quiere === 'vivo' ? (Math.random() < Z.piernas ? 'piernas' : 'torso') : null;
    soltar(p, j.mira, j.h.arma, { aPie: false, de: null, punteria: j.vel > galope * 0.3 ? K.punteria.andando : K.punteria.quieto, zona });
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
    // (🔁 Si ya está parado donde no se puede —adentro de una meseta—, que pueda salir: si no, quedaba quieto para siempre.)
    if ((libre(nx, ny) || !libre(j.x, j.y)) && (!tocaJames(nx, ny, j.rumbo) || lejosDeJames(nx, ny) > lejosDeJames(j.x, j.y))) { j.x = nx; j.y = ny; } else j.vel *= 0.3;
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
      // (🪨 Los de a pie: agachados detrás de su reparo, o parados cuando se asoman.)
      if (P.pie) {
        for (const m of P.pie.hombres) {
          const col = columnaDe(m.x, m.y, m.oculto ? 'agachado' : 'pie', Gd.columna, M), u = tocaCuerpo(x0, y0, x1, y1, col);
          if (u != null && u !== false && (!mejor || u < mejor.u)) mejor = { u, P, m, col };
        }
        continue;
      }
      const V = vivos[P.pueblo];
      if (!V || !afuera(P)) continue;
      for (const j of V.jinetes) {
        const s = silla(j), u = tocaCuerpo(x0, y0, x1, y1, columnaMontado(s.x, s.y, Gd.columna, M));
        if (u !== null && (!mejor || u < mejor.u)) mejor = { u, P, V, j };
      }
    }
    // (🏘️ Los de guardia en el pueblo, a pie como los Dade.)
    if (guardia) for (const m of guardia.hombres) {
      const col = columnaDe(m.x, m.y, m.oculto || m.noqueado > 0 ? 'agachado' : 'pie', Gd.columna, M), u = tocaCuerpo(x0, y0, x1, y1, col);
      if (u != null && u !== false && (!mejor || u < mejor.u)) mejor = { u, Gu: guardia, gm: m, col };
    }
    // (🔫 El jinete de paso que sacó el revólver.)
    for (const m of sueltos) {
      const col = columnaDe(m.x, m.y, m.oculto ? 'agachado' : 'pie', Gd.columna, M), u = tocaCuerpo(x0, y0, x1, y1, col);
      if (u != null && u !== false && (!mejor || u < mejor.u)) mejor = { u, suelto: m, col };
    }
    if (!mejor) return false;
    if (mejor.suelto) {
      const d = danioEnColumna(golpe, mejor.col, 'guardia');
      if (d.tapada) return 'tapa';
      herirSuelto(mejor.suelto, d.puntos);
      return 'carne';
    }
    if (mejor.gm) {
      const d = danioEnColumna(golpe, mejor.col, 'guardia');
      if (d.tapada) { if (calmos(mejor.Gu) || mejor.Gu.modo === 'alto') peleaGuardia(mejor.Gu); return 'tapa'; }
      herirGuardia(mejor.Gu, mejor.gm, d.puntos);
      return 'carne';
    }
    if (mejor.m) {
      const d = danioEnColumna(golpe, mejor.col, 'guardia');
      // (🛡️ La piedra baja de adelante se la llevó: no le pega, pero saben que los viste.)
      if (d.tapada) { if (mejor.P.pie.fase === 'espera') saltar(mejor.P); return 'tapa'; }
      herirPie(mejor.P, mejor.m, d.puntos);
      return 'carne';
    }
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
    // (🎯 El cazador que huye, con `huyeCon` de vida la primera vez, se va herido; huyendo no pelea.)
    if (esCazador(P) && j.h.vida > 0) {
      if (P.estado === 'huye') return;
      if (fichaDe(P).huye && !P.huyo && j.h.vida <= Z.huyeCon) { huir(P, V); decir(TC.cazadores.huye(j.h.nombre), 3.5); return; }
    }
    if (V.modo !== 'pelea' && P.estado !== 'huye') empezarPelea(P, V);
    j.reaccion = Math.min(j.reaccion || 0, 0.2);
    if (j.h.vida <= 0) morir(P, V, j);
  }
  /** 🧨 La dinamita: a los de la ley que anden cerca, el daño de la explosión (`danio(x, y, agachado)`, el de campoScene). */
  // (🧨 `deJames`: la tiraste tú. Si fue la de la ley —o la de un bandido—, los que mata no te suman recompensa ni
  // fama: `ajena`, mientras dura la cuenta.)
  function explosion(x, y, danio, deJames = true) {
    if (!L.activa) return;
    ajena = !deJames;
    try { explosionDe(x, y, danio); } finally { ajena = false; }
  }
  let ajena = false;
  function explosionDe(x, y, danio) {
    for (const m of [...sueltos]) { const n = danio(m.x, m.y, m.oculto); if (n > 0) herirSuelto(m, n); }
    // (🐛 Los de guardia del pueblo —el cerco— no los alcanzaba nunca.)
    if (guardia) for (const m of [...guardia.hombres]) { const n = danio(m.x, m.y, !!m.oculto); if (n > 0 && guardia && guardia.hombres.includes(m)) herirGuardia(guardia, m, n); }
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
      if (P.pie) {
        for (const m of [...P.pie.hombres]) { const n = danio(m.x, m.y, m.oculto); if (n > 0 && P.pie && P.pie.hombres.includes(m)) herirPie(P, m, n); }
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
  /** 🔥 Cuál de los del campamento está de guardia, sentado (🔪 -1 si lo degollaste). */
  const guardiaDe = (P) => P.camp.guardia ?? 0;
  function columnaDormido(P, k) {
    const p = P.camp.lugares[k];
    if (!p) return null;
    if (k === guardiaDe(P)) return columnaDe(p.x, p.y, 'sentado', Gd.columna, M);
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
    if (chocaGuardia(x, y)) return true;
    const R = L.choca;
    for (const P of Object.values(guardado().patrullas)) {
      if (!afuera(P)) continue;
      const caballos = P.camp ? P.camp.caballos : P.pie ? P.pie.caballos : vivos[P.pueblo] ? vivos[P.pueblo].jinetes : [];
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
    if (esCazador(P)) { morirCazador(P, V, j); return; }
    V.jinetes = V.jinetes.filter((o) => o !== j);
    P.hombres = P.hombres.filter((h) => h !== j.h);
    P.muertos = (P.muertos || []).filter((m) => m.dia >= hoy() - 1);
    P.muertos.push({ x: j.x, y: j.y, espejo: Math.cos(j.rumbo) < 0, aspecto: aspecto(j.h, P), tipo: tipoDe(j.h), azul: esAzul(P), pose: j.pose, dia: hoy() });
    // (🪖 Un soldado, el doble.)
    const Gm = g(), testigo = V.jinetes.length > 0, K = esSoldado(P) ? L.soldados.cuentas : L.cuentas;
    if (testigo && !ajena) { Gm.bounty = (Gm.bounty || 0) + K.recompensa; subirFama(Gm, K.fama, { conRecompensa: false }); }
    if (!ajena) crimen(j.x, j.y, { testigo });
    // (🐛 Juez: si lo mató la dinamita de otro, no hay "mataste".)
    let texto = ajena ? '' : (esSoldado(P) ? TC.ley.matasteSoldado : TC.ley.mataste)(TC.carreta.cuentas({ recompensa: testigo ? K.recompensa : 0, fama: testigo ? K.fama : 0, honor: 0, testigo }));
    if (!P.hombres.length) {
      P.estado = 'sinGente'; P.vuelve = hoy() + (esSoldado(P) ? L.soldados.reponen : L.alguaciles.reponen); P.camp = null;
      delete vivos[P.pueblo];
      if (alto && alto.P === P) alto = null;
      texto += ' ' + (esSoldado(P) ? TC.ley.sinSoldados : TC.ley.sinAlguaciles(nombreDe(P.pueblo)));
    }
    if (texto.trim()) decir(texto.trim(), 4.5);
  }
  /**
   * 💥 Un tiro tuyo en (x, y) (o la dinamita): si estaban dándote el alto, empieza la pelea. 🪖 Los soldados que lo oyen
   * (a `oyen.tiro` metros; la dinamita, a `oyen.dinamita`) van a galope tendido, también de noche.
   */
  function oirTiro(x, y, { dinamita = false } = {}) {
    // (🍺 Cuándo tiraste —la escena llama acá con cada tiro tuyo—: los que entraron a la sala reaccionan.)
    if (!dinamita && x != null) tiroJames = horaSala;
    // (🧾 Un tiro mientras te cobran la multa: a los tiros.)
    if (multa && guardia) { multa = null; decir(TC.ley.fuego, 2); peleaGuardia(guardia); }
    else if (alto && alto.pueblo) { if (guardia) peleaGuardia(guardia); decir(TC.ley.fuego, 2); }
    else if (alto) {
      const V = vivos[alto.P.pueblo];
      if (V) empezarPelea(alto.P, V);
      decir(TC.ley.fuego, 2);
    }
    // (🏘️ Un tiro en el pueblo: los de guardia miran para ahí, y te empiezan a notar.)
    if (x != null && guardia && calmos(guardia) && guardia.hombres.some((m) => dist(m, { x, y }) / M < LP.oyen)) {
      for (const m of guardia.hombres) { m.mira = miraA(m, x, y); if (m.plan === 'ronda') m.para = Math.max(m.para, 2); }
      guardia.sosp = Math.max(guardia.sosp, LP.tiroSosp);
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
    // (🏘️ En el pueblo: te llevan los de guardia; la patrulla no sale.)
    if (alto.pueblo) { soltarGuardia(); return true; }
    const P = alto.P, pu = casaDe(P);
    alto = null;
    // (🎯 Al cazador: te lleva y cobra; vuelve a buscarte, si hace falta, a los `abandona` días.)
    if (esCazador(P)) { P.estado = 'pueblo'; P.vuelveDia = hoy() + Z.abandona; P.caza = false; delete vivos[P.pueblo]; return true; }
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
    const out = Object.values(guardado().patrullas).filter((P) => P.camp && afuera(P)).map((P) => ({
      id: 'acampado', x: P.camp.x, y: P.camp.y,
      piezas: [
        { tipo: 'fuego', x: P.camp.x, y: P.camp.y },
      ],
    }));
    // (🎯 Donde te esperan los Dade, de día: un fuego apagado —la señal de "el que espera" en CAZARRECOMPENSAS.md—. 🪨 A
    // pie, al lado de los caballos atados, atrás.)
    for (const P of Object.values(guardado().patrullas)) {
      if (!esCazador(P) || P.estado !== 'acecha' || P.camp || !P.acecho) continue;
      const c = P.pie && P.pie.caballos[0];
      const x = c ? c.x + 4 * M : P.acecho.x + 7 * M, y = c ? c.y + 1.5 * M * PROF : P.acecho.y - 2 * M * PROF;
      out.push({ id: 'acampado', x, y, piezas: [{ tipo: 'brasas', x, y }] });
    }
    return out;
  }

  /** 🐎 Lo que se dibuja, para ordenarlo con lo demás: [{ y, draw }]. */
  /** 🐎 Un jinete de la ley, con su caballo (los de las patrullas, y los del cerco que llegan). Devuelve la persona. */
  function jineteLey(r, j, P, armados, noche) {
    const T0 = CONFIG.ambiente.zancadaCada;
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
    return persona;
  }
  function cosas(r, noche, enVista) {
    if (!L.activa) return [];
    const out = [], T0 = CONFIG.ambiente.zancadaCada;
    for (const P of Object.values(guardado().patrullas)) {
      // ☠️ Los muertos, tirados hasta el otro día; y su caballo, ensillado y quieto al lado (como la escolta).
      for (const m of P.muertos || []) {
        if (m.dia < hoy() - 1 || !enVista(m.x, m.y)) continue;
        out.push({ y: m.y + 4, draw: () => tendidoNuevo(r, m.x, m.y + 4, { tipo: m.tipo || 'guardia', modo: 'muerto', sangre: true, espejo: m.espejo, aspecto: m.aspecto }) });
        // (🪨 El que murió a pie: su caballo quedó atado atrás.)
        if (m.aPie) continue;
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
          if (k === guardiaDe(P)) out.push({ y: p.y + 2, draw: () => dibujarPersona(r, { tipo, x: p.x, pies: p.y, angulo: haciaFuego, interior: true, luz: noche ? -1 : 0,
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
      // 🪨 Los que te esperan a pie: agachados detrás de su reparo (parados cuando se asoman a tirar); y sus caballos,
      // atados atrás, ensillados.
      if (P.pie) {
        const luz = noche ? -1 : 0;
        P.pie.caballos.forEach((c, k) => {
          if (!enVista(c.x, c.y)) return;
          out.push({ y: c.y + 7, draw: () => {
            sombra(r, c.x, c.y);
            r.ctx.save();
            if (k % 2) { r.ctx.translate(Math.round(c.x) * 2, 0); r.ctx.scale(-1, 1); }
            dibujarSilla(r, dibujarAnimal(r, c.x, c.y, null, 0, 1, 0, null, noche), null);
            r.ctx.restore();
          } });
        });
        for (const m of P.pie.hombres) {
          if (!enVista(m.x, m.y)) continue;
          out.push({ y: m.y + 2, draw: () => {
            // (La recortada se dibuja como la escopeta, como en el tren.)
            const nuevo = { arma: m.h.arma === 'recortada' ? 'escopeta' : m.h.arma, empuna: m.camina || m.oculto ? 0 : 1, funda: false, aspecto: m.h._aspecto, ...(mano ? mano.pose(m) : {}) };
            if (!m.camina) nuevo.piernas = m.oculto ? 'agachado' : 'quieto';
            const fig = dibujarPersona(r, { tipo: 'pasajero', x: m.x, pies: m.y, angulo: m.mira, interior: true, luz, fase: m.camina ? m.fase : null, modo: 'correr', nuevo });
            if (fig && m.plan === 'reaccion') dibujarAviso(r, m.x, fig.arriba, 'alerta');
            else if (fig && m.recarga > 0 && m.plan !== 'asomado') dibujarAviso(r, m.x, fig.arriba, 'recarga', 1 - m.recarga / (ARMAS_GUARDIA[m.h.arma].recarga || 1));
          } });
        }
        continue;
      }
      const V = vivos[P.pueblo];
      if (!V) continue;
      const armados = V.modo === 'pelea' || V.modo === 'alto';
      for (const j of V.jinetes) {
        if (!enVista(j.x, j.y)) continue;
        out.push({ y: j.y + 7, draw: () => {
          const persona = jineteLey(r, j, P, armados, noche);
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
    dibujarGuardia(r, noche, enVista, out);
    dibujarSueltos(r, noche, enVista, out);
    return out;
  }

  /**
   * 👕 El aspecto de un hombre de la ley: los soldados y los alguaciles de Fuerte Bravo, de azul (el uniforme de los
   * guardias del tren con lo rojo en azul, como pidió Santi); los de chaleco, con el peto del blindado.
   */
  // (🎯 Los cazadores, con la ropa de la gente del tren —la de los pasajeros—: su `aspecto` de la ficha.)
  const tipoDe = (h) => (h.sheriff ? 'sheriff' : h.cazador ? 'pasajero' : h.chaleco ? 'blindado' : 'guardia');
  const esAzul = (P) => !!L.soldados && (esSoldado(P) || P.pueblo === L.soldados.fuerte);
  function aspecto(h, P) {
    if (h.cazador || h.sheriff) return h._aspecto;
    const a = aspectoDe(h, tipoDe(h));
    if (esAzul(P)) a.uniforme = 'azul';
    return a;
  }

  // ───────────────────────────────────────────────────────────────── ETAPA 7: los cazarrecompensas
  /**
   * 🎯 LOS CAZARRECOMPENSAS (CAZARRECOMPENSAS.md manda) *(Santi: "siempre se mueva con la recompensa"; "tipos que sean
   * rastreadores de verdad"; "dependiendo quien te cace te va a pasar una cosa o la otra")*. Cada mañana, con tu
   * recompensa en una franja, la suerte de que uno tome tu cartel (`cazaDelDia`). Por ahora dos:
   *  - **Eli Pruitt** (rastreador, te quiere vivo): sale a tu último crimen —o a tus huellas de hace un rato— y sigue tu
   *    rastro más rápido que la ley. Si te ve, el alto ([H] te rinde); si no, tira a las piernas. Huye herido una vez.
   *  - **Los Dade** (el que espera, te quieren muerto): van al lugar adonde más vas (el agua, tu campamento, un
   *    pueblo…) y te esperan en su borde, a pie y escondidos, con los caballos atados atrás y un fuego apagado; a
   *    `emboscada` metros, salen a matarte (🪨 ver `esconderse`). Si muere un hermano, el otro huye y vuelve solo.
   * Si caés con uno que te quiere muerto peleando cerca, te remata (`remata`): el final.
   */
  const caza = () => guardado().caza;
  const cazadores = () => Object.values(guardado().patrullas).filter(esCazador);
  /** En qué franja está tu recompensa (0…), o -1. */
  function franja() {
    const b = g().bounty || 0;
    let k = -1;
    Z.franjas.forEach((f, i) => { if (b >= f) k = i; });
    return k;
  }
  /** 🌅 Una vez por día: el que vuelve a vengarse, y la suerte de que alguien tome tu cartel. */
  function cazaDelDia() {
    const C = caza(), d = hoy();
    if (C.dia === d) return;
    C.dia = d;
    for (const P of cazadores()) if (P.venganza && P.estado === 'pueblo' && d >= P.vuelveDia) { P.venganza = false; tomarCartel(P); }
    const k = franja();
    if (k < 0) return;
    if (cazadores().filter(afuera).length >= Z.aLaVez[k] || Math.random() >= Z.toma[k]) return;
    const P = elegir(k);
    if (P) tomarCartel(P);
  }
  /** Quién toma tu cartel en la franja `k`: los de esa franja o menos, libres; pesan más según lo que hiciste. */
  function elegir(k) {
    const d = hoy(), muertes = (g().stats || {}).kills || 0, W = Z.pesos;
    const libres = cazadores().filter((P) => P.estado === 'pueblo' && !P.venganza && fichaDe(P).franja <= Z.franjas[k] && !(P.vuelveDia > d));
    const peso = (P) => (fichaDe(P).quiere === 'muerto' && muertes >= W.muchasMuertes ? W.doble : 1) * (P.huyo ? W.vuelve : 1);
    let total = libres.reduce((s, P) => s + peso(P), 0), r = Math.random() * total;
    for (const P of libres) { r -= peso(P); if (r <= 0) return P; }
    return libres[libres.length - 1] || null;
  }
  /** 🎯 `P` toma tu cartel: sale de un pueblo con los suyos que quedan vivos y va a buscarte a su manera. */
  function tomarCartel(P) {
    const F = fichaDe(P), vivosIds = P.quedan || F.hombres.map((h, i) => i);
    if (!vivosIds.length) return;
    P.hombres = vivosIds.map((i, k) => {
      const h = F.hombres[i];
      return { i: k, n: i, nombre: h.nombre, arma: h.arma, hermano: !!h.hermano, cazador: P.cazador, vida: P.huyo ? Z.vuelveConVida : 100, _aspecto: { ...h.aspecto } };
    });
    const pus = pueblos(), pu = pus[Math.floor(Math.random() * pus.length)];
    Object.assign(P, { x: pu.x, y: pu.y, rumbo: 0, camp: null, caza: false, corta: false, alerta: false, pista: null, espera: 0, hasta: sinPistas(P), tomoDia: hoy(), avisado: false });
    delete vivos[P.pueblo];
    if (F.metodos.includes('espera')) { const a = esperaFavorita(null); Object.assign(P, { estado: 'va', meta: a, centro: { ...a }, acecho: a, desdeN: null }); }
    else { const r = ultimoRastro(); Object.assign(P, { estado: 'va', meta: { x: r.x, y: r.y }, centro: { x: r.x, y: r.y }, desdeN: r.n }); }
    decir((P.huyo || P.quedan ? TC.cazadores.vuelve : TC.cazadores.tomo)(nombreCazador(P)), 4.5);
    return P;
  }
  /** El nombre para los carteles: el del que queda, si queda uno solo (el hermano que se venga). */
  const nombreCazador = (P) => (P.hombres.length === 1 ? P.hombres[0].nombre : fichaDe(P).nombre);
  /**
   * 👣 Por dónde arranca el rastreador: tu último crimen, si fue hoy o ayer (y quedan sus huellas); si no, tus huellas
   * de hace un rato (60 huellas atrás, unos 480 m: lo que se cuenta en los pueblos de por dónde te vieron).
   */
  function ultimoRastro() {
    const u = caza().ultimo, h = huellasG(), J = yo() || { x: 0, y: 0 };
    if (u && hoy() - u.dia <= 1 && huella(Math.max(u.n, h.base))) return u;
    const n = Math.max(h.base, nAhora() - 60), q = huella(n);
    return q ? { x: q[0], y: q[1], n } : { x: J.x, y: J.y, n: Math.max(h.base, nAhora() - 1) };
  }
  /**
   * 🪨 El lugar adonde más vas (sin contar `salvo`); sin visitas, el más cerca de donde andas *(Santi: "no deberían
   * estar solo en las zonas de aguas, son muy pocas")*. Te esperan en su borde (`puntoDeEspera`).
   */
  function esperaFavorita(salvo) {
    const A = esperas(), V = caza().visitas, J = yo() || { x: 0, y: 0 };
    if (!A.length) return { x: J.x, y: J.y, mira: 0 };
    let mejor = -1;
    for (const k of Object.keys(V)) if (A[k] && String(k) !== String(salvo) && (mejor < 0 || V[k].n > V[mejor].n)) mejor = Number(k);
    if (mejor < 0) { let dm = Infinity; A.forEach(([x, y], k) => { const d = Math.hypot(x - J.x, (y - J.y) / PROF); if (String(k) !== String(salvo) && d < dm) { dm = d; mejor = k; } }); }
    return puntoDeEspera(mejor);
  }
  /**
   * 🪨 Dónde se ponen en el lugar `k`: en su borde (`esperas.borde` metros más allá de su radio), del lado de donde
   * estás ahora —por ahí vienes—; de los lados cercanos, el que tiene más piedras y matas para esconderse.
   * `mira`: hacia dónde vienes (en metros, como `rumbo`).
   */
  function puntoDeEspera(k) {
    if ((esperas()[k] || [])[3] === 'pueblo') { const p = puntoEnElPueblo(k); if (p) return p; }
    const [x, y, radio = 0] = esperas()[k], J = yo() || { x, y }, E = Z.esperas, lejos = radio + E.borde * M, R = Z.pie.busca * M;
    // (Si estás ahí mismo, no se sabe por dónde vas a volver: un lado cualquiera.)
    let a0 = Math.atan2((J.y - y) / PROF, J.x - x);
    if (Math.hypot(J.x - x, (J.y - y) / PROF) < lejos + E.cerca * M) a0 = Math.random() * Math.PI * 2;
    let mejor = null;
    for (const da of [0, 0.5, -0.5, 1, -1]) {
      const a = a0 + da, p = libreCerca(x + Math.cos(a) * lejos, y + Math.sin(a) * lejos * PROF);
      const n = reparos(p.x - R, p.y - R * PROF, p.x + R, p.y + R * PROF).filter((ob) => Math.hypot(ob.x - p.x, (ob.y - p.y) / PROF) <= R).length;
      if (!mejor || n > mejor.n) mejor = { x: p.x, y: p.y, k, mira: a, n };
    }
    return mejor;
  }
  /**
   * 🏘️ En el pueblo que se camina no te esperan en el borde sino adentro *(Santi: "te pueden emboscar en las calles del
   * pueblo o cercanías cuando cabalgues a comprar algo")*: en una salida, en un callejón, en una esquina o junto a un
   * palenque (`emboscadasDelPueblo()`). Uno de los tres más cerca de donde estás —por ahí vienes—; si ya andas adentro,
   * cualquiera. Los caballos, atados en el palenque más cerca.
   */
  function puntoEnElPueblo(k) {
    const lista = emboscadasDelPueblo();
    if (!lista.length) return null;
    const [x, y, radio = 0] = esperas()[k], J = yo() || { x, y };
    const lejos = (s) => Math.hypot(s.x - J.x, (s.y - J.y) / PROF);
    const adentro = Math.hypot(J.x - x, (J.y - y) / PROF) < radio;
    const opciones = adentro ? lista : lista.slice().sort((a, b) => lejos(a) - lejos(b)).slice(0, 3);
    const s = opciones[Math.floor(Math.random() * opciones.length)];
    return { x: s.x, y: s.y, k, mira: Math.atan2((J.y - s.y) / PROF, J.x - s.x), n: 0, tipo: s.tipo, caballos: s.caballos };
  }
  /** 🪨 Cada `esperas.cada` segundos: si estás a menos de `cerca` metros del borde de un lugar, una visita (una por día). */
  let reloj = 0;
  function contarVisitas(dt) {
    if ((reloj += dt) < Z.esperas.cada) return;
    reloj = 0;
    const J = yo(), A = esperas();
    if (!J || !A.length) return;
    let mejor = -1, dm = Z.esperas.cerca * M;
    A.forEach(([x, y, radio = 0], k) => { const d = Math.hypot(x - J.x, (y - J.y) / PROF) - radio; if (d < dm) { dm = d; mejor = k; } });
    if (mejor < 0) return;
    const V = caza().visitas, v = V[mejor] || (V[mejor] = { n: 0, dia: null });
    if (v.dia !== hoy()) { v.n += 1; v.dia = hoy(); }
  }
  /** Llegaron adonde iban: true si lo resolvió el cazador (si no, sigue como cualquier patrulla). */
  function llegoCazador(P) {
    if (P.estado === 'huye') { retirar(P); return true; }
    // (🪨 Llegaron: a esperarte ahí `espera` días, a pie y escondidos —`pie`—.)
    if (P.estado === 'va' && P.acecho) { P.estado = 'acecha'; P.espera = fichaDe(P).espera * 2 * S; if (Z.pie && Z.pie.activa) esconderse(P); return true; }
    // (No viniste: al otro lugar adonde vas; o, a los `abandona` días sin verte, dejan de buscarte. Primero, a caballo.)
    if (P.estado === 'acecha') {
      if (P.pie) { const c0 = P.pie.caballos[0]; if (c0) { P.x = c0.x; P.y = c0.y; } delete P.pie; }
      if ((luzAhora() || 0) >= P.hasta) { abandonar(P); return true; }
      const a = esperaFavorita(P.acecho.k);
      Object.assign(P, { estado: 'va', meta: a, centro: { ...a }, acecho: a });
      if (vivos[P.pueblo]) { vivos[P.pueblo].camino = null; vivos[P.pueblo].busca = null; }
      return true;
    }
    return false;
  }
  /** Dejó de buscarte (se corre la voz). Puede volver a tomar tu cartel otro día. */
  function abandonar(P) {
    P.estado = 'pueblo'; P.caza = false; P.acecho = null; P.vuelveDia = hoy() + 1;
    delete vivos[P.pueblo];
    decir(TC.cazadores.abandona(nombreCazador(P)), 4);
  }
  /** 🏃 Huye: a galope, lejos de ti; cuando llega, se va a curar y vuelve a los `vuelveEn` días. */
  function huir(P, V) {
    const J = james() || P, j0 = V.jinetes[0];
    if (j0) { P.x = j0.x; P.y = j0.y; P.rumbo = j0.rumbo; }
    const a = Math.atan2((P.y - J.y) / PROF, P.x - J.x), m = libreCerca(P.x + Math.cos(a) * 400 * M, P.y + Math.sin(a) * 400 * M * PROF);
    Object.assign(P, { estado: 'huye', meta: m, centro: { ...m }, caza: false, corta: false, alerta: false, pista: null, espera: 0, acecho: null });
    if (alto && alto.P === P) alto = null;
    armarVivos(P);
  }
  function retirar(P) {
    P.estado = 'pueblo'; P.huyo = true;
    if (!P.venganza) P.vuelveDia = hoy() + Math.round(azar(Z.vuelveEn[0], Z.vuelveEn[1]));
    delete vivos[P.pueblo];
  }
  /** 👁️ El cazador te conoce la cara: esperando, salta a `emboscada`; si no, te ve a la distancia de la pelea. */
  function mirarCazador(P, V) {
    const J = james();
    if (!J || yo().caido || P.estado === 'huye') return;
    const como = comoVa(), F = fichaDe(P);
    const lejos = P.estado === 'acecha' ? Z.emboscada : L.pelea.vista;
    const te = V.jinetes.some((j) => { const d = dist(j, J) / M; return d <= lejos && (P.estado === 'acecha' ? !como.oculto || d < L.ve.siempre : teVe(j, J, d, como)); });
    if (!te) return;
    P.hasta = sinPistas(P);
    if (P.estado === 'acecha') { P.estado = 'persigue'; P.acecho = null; decir(TC.cazadores.emboscada(nombreCazador(P)), 3.5); empezarPelea(P, V); return; }
    // (El que te quiere vivo: primero el alto, la primera vez que te ve; el que te quiere muerto, a los tiros.)
    if (F.quiere === 'vivo' && !P.avisado) {
      P.avisado = true;
      for (const j of V.jinetes) prepararPelea(j);
      V.modo = 'alto'; alto = { P, t: L.alto.ventana };
      audio.play('cock'); decir(TC.cazadores.alto(nombreCazador(P)), 3.5);
      return;
    }
    decir(TC.cazadores.fuego(nombreCazador(P)), 2.5);
    empezarPelea(P, V);
  }
  /** ☠️ Un cazador muerto: no es un crimen (no son la ley), sólo fama. Lo que deja queda anotado para la historia. */
  function morirCazador(P, V, j) {
    if (V) V.jinetes = V.jinetes.filter((o) => o !== j);
    P.hombres = P.hombres.filter((h) => h !== j.h);
    P.quedan = P.hombres.map((h) => h.n);
    P.muertos = (P.muertos || []).filter((m) => m.dia >= hoy() - 1);
    P.muertos.push({ x: j.x, y: j.y, espejo: Math.cos(j.rumbo) < 0, aspecto: j.h._aspecto, tipo: 'pasajero', azul: false, pose: j.pose, dia: hoy(), aPie: !!j.aPie });
    const Gm = g();
    if (!ajena) subirFama(Gm, Z.cuentas.fama, { conRecompensa: false });
    // (📜 Para las cadenas escritas a mano —"si pasó X, en N días pasa Z"—: quién murió y cuándo.)
    Gm.flags = Gm.flags || {};
    Gm.flags['murio_' + P.cazador + '_' + j.h.n] = hoy();
    let texto = ajena ? '' : TC.cazadores.mataste(j.h.nombre);
    // (Los Dade: muerto un hermano, el otro huye y jura volver —solo, sin el peón— a los `venganza` días.)
    const otro = j.h.hermano && P.hombres.find((h) => h.hermano);
    if (otro) {
      P.quedan = [otro.n]; P.venganza = true; P.vuelveDia = hoy() + fichaDe(P).venganza;
      texto += ' ' + TC.cazadores.jura(otro.nombre);
      // (🪨 A pie: primero corre a su caballo —acá, de una—.)
      huir(P, P.pie ? montar(P) : V);
    } else if (!P.hombres.length || (fichaDe(P).hombres[j.h.n].hermano && !P.hombres.some((h) => h.hermano))) {
      // (Sin nadie —o sin los hermanos: el peón se va—: no vuelve nunca más.)
      P.estado = 'sinGente'; P.hombres = []; P.quedan = []; P.camp = null; P.venganza = false; delete P.pie;
      Gm.flags['murio_' + P.cazador] = hoy();
      delete vivos[P.pueblo];
      if (alto && alto.P === P) alto = null;
    }
    decir(texto, 4.5);
  }
  // ───────────────────────────────────────────────── 🪨 los que te esperan a pie y escondidos
  /**
   * 🪨 A PIE Y ESCONDIDOS *(Santi, 2026-12-01: "que los Dade esperen de pie y escondidos")*. Llegaron adonde te
   * esperan: atan los caballos `pie.caballos` metros a un costado, por el borde (🔁 atrás quedaban adentro de tu
   * campamento o del pueblo: el lugar está atrás de ellos) y un poco hacia el lugar; y cada uno
   * se agacha detrás de una piedra, un tronco o una mata, del lado contrario a ti; si no hay, en el llano.
   * Cuando llegas a `emboscada` metros, saltan y te tiran desde ahí, como los bandidos de los campamentos (agachados
   * recargan; se asoman, te tiran su ráfaga y vuelven). Si te alejas a más de `pie.monta` metros, o no te ven
   * `pie.olvidan` segundos, corren a los caballos y te persiguen como la ley.
   */
  function esconderse(P) {
    const K = Z.pie, c = P.acecho, a = c.mira || 0, co = Math.cos(a), si = Math.sin(a), n = P.hombres.length;
    // (Los caballos: a un costado, por el lado donde se puede, uno al lado del otro.)
    const lado = [1, -1].find((s) => pisa(c.x - si * s * K.caballos * M, c.y + co * s * K.caballos * M * PROF)) || 1;
    // (🏘️ En el pueblo, en el palenque más cerca.)
    const caballos = c.caballos ? P.hombres.map((h, k) => ({ ...c.caballos[k % c.caballos.length] })) : P.hombres.map((h, k) => {
      const o = lado * (K.caballos + k * K.entreCaballos) * M, D = K.atrasCaballos * M;
      return libreCerca(c.x - co * D - si * o, c.y + (-si * D + co * o) * PROF);
    });
    // (Los reparos: primero las matas —metido adentro, agachado, la mata lo tapa, como a ti—; después detrás de cada
    // piedra o tronco, del lado contrario a por donde vienes. Los más cerca primero, y cada uno a `separa` metros de
    // los otros. 🔁 En la primera prueba, agachados al lado de una piedra chica se los veía enteros.)
    const R = K.busca * M, atras = K.detras * M;
    const lista = reparos(c.x - R, c.y - R * PROF, c.x + R, c.y + R * PROF)
      .map((ob) => ({ ...(ob.tipo === 'arbusto' ? { x: ob.x, y: ob.y - K.enMata, mata: ob } : { x: ob.x - co * atras, y: ob.y - si * atras * PROF }), d: Math.hypot(ob.x - c.x, (ob.y - c.y) / PROF) }))
      .filter((s) => s.d <= R && pisa(s.x, s.y)).sort((p, q) => (p.mata ? 0 : 1) - (q.mata ? 0 : 1) || p.d - q.d);
    const tomados = [], lejosDe = (s) => tomados.every((t) => Math.hypot(t.x - s.x, (t.y - s.y) / PROF) >= K.separa * M);
    const hombres = P.hombres.map((h, k) => {
      let s = lista.find(lejosDe);
      if (!s) { const o = (k - (n - 1) / 2) * K.separa * M; s = { x: c.x - si * o, y: c.y + co * o * PROF }; }
      tomados.push(s);
      return { h, x: s.x, y: s.y, cubre: { x: s.x, y: s.y }, mata: s.mata || null, caballo: caballos[k], mira: Math.atan2(si * PROF, co), oculto: true, plan: 'espera',
        t: 0, espera: 0, tiros: 0, balas: ARMAS_GUARDIA[h.arma].cargador, recarga: 0, apunta: 0, fase: 0, camina: false };
    });
    P.pie = { fase: 'espera', hombres, caballos, sinVer: 0, ultimo: null, t: 0 };
    P.x = c.x; P.y = c.y;
    delete vivos[P.pueblo];
  }
  /** 🪨 Cada cuadro: esperando, saltan si llegas; peleando, tiran desde su reparo; si te vas, a los caballos. */
  function aPie(P, dt, dl) {
    const Q = P.pie, K = Z.pie, J = james();
    if (Q.fase === 'espera') {
      // (No viniste en `espera` días: a caballo, al otro lugar —ver `llegoCazador`—.)
      if ((P.espera -= dl) <= 0) { llegoCazador(P); return; }
      if (!J || yo().caido) return;
      const como = comoVa();
      if (Q.hombres.some((m) => { const d = dist(m, J) / M; return d <= Z.emboscada && (!como.oculto || d < L.ve.siempre); })) saltar(P);
      return;
    }
    if (Q.fase === 'monta') {
      Q.t += dt;
      let todos = true;
      for (const m of Q.hombres) if (!andar(m, m.caballo.x, m.caballo.y, K.corre * K.rapido, dt)) todos = false;
      if (todos || Q.t > K.montaMax) montar(P);
      return;
    }
    if (!J) return;
    // (Como la ley peleando: mientras alguno te ve, saben dónde estás.)
    const como = comoVa();
    let cerca = Infinity;
    for (const m of Q.hombres) cerca = Math.min(cerca, dist(m, J) / M);
    if (cerca < L.pelea.vista && (!como.oculto || cerca < L.ve.siempre)) { Q.ultimo = { x: J.x, y: J.y, n: nAhora() }; Q.sinVer = 0; } else Q.sinVer += dt;
    // (🍺 Metido en una sala: saben dónde estás —no se van a los caballos—.)
    if (salaDeJames(J)) Q.sinVer = 0;
    // (🏇 Te vas: a los caballos, a perseguirte *(Santi: "si escapás, corren a los caballos")*.)
    if (!yo().caido && (cerca > K.monta || Q.sinVer > K.olvidan)) {
      Q.fase = 'monta'; Q.t = 0;
      for (const m of Q.hombres) { m.oculto = false; m.plan = 'corre'; }
      decir(TC.cazadores.aCaballo(nombreCazador(P)), 2.5);
      return;
    }
    asaltarSala(Q, J, dt);
    for (const m of Q.hombres) { if (escapar(m, dt)) continue; if (m.asalto) enLaSala(m, J, dt, Q); else tirarAPie(m, J, dt, Q); }
  }
  /** ¡Saltan! Cada uno reacciona un momento (uno después del otro) y empieza a tirar. */
  function saltar(P) {
    const Q = P.pie, J = james();
    if (Q.fase !== 'espera') return;
    Q.fase = 'tira'; Q.sinVer = 0; Q.ultimo = J ? { x: J.x, y: J.y, n: nAhora() } : null;
    P.hasta = sinPistas(P);
    Q.hombres.forEach((m, k) => { m.plan = 'reaccion'; m.t = 0; m.espera = Z.pie.reaccion * (1 + k * 0.3); });
    audio.play('cock');
    decir(TC.cazadores.emboscada(nombreCazador(P)), 3.5);
  }
  /** 🔫 Uno a pie: agachado recarga y espera; se asoma (a un costado, donde la piedra no le tape el tiro), tira y vuelve. */
  function tirarAPie(m, J, dt, Q) {
    const K = Z.pie, A = ARMAS_GUARDIA[m.h.arma];
    // 🔪 (Un golpe de frente lo dejó aturdido: ni tira ni se mueve un momento.)
    if (m.aturdido > 0) { m.aturdido -= dt; m.camina = false; return; }
    if (aQuemarropa(m, J, dt, Q)) return;
    // (🎖️ Lo suyo de cada uno: `rafaga`, tiros por asomada; `lento`, cuántas veces más tarda en apuntar.)
    const rafaga = m.rafaga ?? K.rafaga, tarda = A.apuntar * K.apuntar * (m.lento || 1);
    m.t += dt;
    if (m.recarga > 0) { m.recarga -= dt; if (m.recarga <= 0) m.balas = A.cargador; }
    if (m.plan === 'reaccion' || m.plan === 'escondido') {
      m.oculto = true; m.camina = false;
      m.mira = Math.atan2(J.y - m.y, J.x - m.x);
      if (m.balas < A.cargador && m.recarga <= 0) m.recarga = A.recarga;
      // (🔁 Como los bandidos: con balas para una ráfaga se asoma aunque esté recargando —deja de recargar—. Antes el del
      // Winchester recargaba las diez cada vez: en la prueba, 6 tiros en 12 segundos entre los tres.)
      if (m.t < m.espera || (m.recarga > 0 && m.balas < rafaga) || m.balas <= 0 || yo().caido) return;
      const s = asomoPie(m, J);
      // (De ningún lado le llega el tiro: sigue agachado y vuelve a mirar en un rato. 🏃 Si así no te alcanza nunca —la
      // escopeta llega cerca—, con el arma cargada entera y a menos de `carga` metros, sale corriendo a buscarte, como
      // el de escopeta de los bandidos.)
      if (!s) {
        m.t = m.espera - 0.5;
        // (🎖️ Dagget no carga nunca; y sin él, nadie.)
        if ((m.sinTiro = (m.sinTiro || 0) + 1) >= K.sinTiro && m.balas >= A.cargador && dist(m, J) / M < K.carga && !m.noCarga && !(Q && Q.sinJefe) && !(Q && Q.sala && !m.asalto)) {
          m.plan = 'carga'; m.t = 0; m.tiros = 0; m.sinTiro = 0; m.recarga = 0; m.apunta = A.apuntar * K.apuntar - K.primerTiro;
        }
        return;
      }
      m.sinTiro = 0;
      m.plan = 'asomado'; m.meta = s; m.t = 0; m.tiros = 0; m.recarga = 0;
      // (Apuntaba escondido: sabe dónde estás. 🎖️ Dagget no: se lleva el Winchester al hombro a la vista —desde 0—.)
      // (🏰 Salvo en su oficina: ahí te esperaba con el Winchester al hombro —`preparado`— y se asoma apuntando.)
      m.apunta = m.preparado ? Math.max(0, tarda - ((LP.dagget.adentro || {}).asoma ?? 0.4))
        : m.lento ? 0 : A.apuntar * K.apuntar - K.primerTiro;
      return;
    }
    if (m.plan === 'asomado') {
      m.oculto = false;
      if (!andar(m, m.meta.x, m.meta.y, K.corre, dt)) { m.t = 0; return; }
      if (m.balas <= 0 || m.tiros >= rafaga || m.t > K.asomadoMax + (m.lento ? tarda : 0) || yo().caido) {
        m.plan = 'vuelve';
        // (🎖️ Dagget, después de cada tiro, a otro reparo —lejos de ti—.)
        if (m.cambia) { const s = reparoCerca(m, J, Q, { lejos: m.distancia, evita: m.cubre }); m.cubre = { x: s.x, y: s.y }; }
        return;
      }
      dispararPie(m, J, dt, Q);
      return;
    }
    if (m.plan === 'carga') {
      // 🏃 Corre hacia ti; cuando le llega el tiro, se para y te tira las que tiene; después, al reparo más cerca.
      m.oculto = false;
      const c = { x: m.x, y: m.y - K.pecho * M }, llega = Math.hypot(J.x - c.x, (J.pecho - c.y) / PROF) <= alcanceDe(m.h.arma) * K.llega;
      if (!llega && m.tiros === 0 && m.t < K.cargaMax) { andar(m, J.x, J.y, K.corre * K.rapido, dt); return; }
      m.camina = false;
      if (m.balas <= 0 || m.t > K.cargaMax + 2 || yo().caido) { const s = reparoCerca(m, J, Q); m.cubre = { x: s.x, y: s.y }; m.mata = s.mata || null; m.plan = 'vuelve'; return; }
      dispararPie(m, J, dt, Q);
      return;
    }
    if (m.plan === 'vuelve') {
      m.oculto = false;
      if (!andar(m, m.cubre.x, m.cubre.y, K.corre, dt)) return;
      // (🎖️ Sin Dagget, se asoman menos: esperan `sinJefe` veces más.)
      const flojos = Q && Q.sinJefe ? LP.dagget.sinJefe : 1;
      m.plan = 'escondido'; m.t = 0; m.espera = azar(K.escondido[0], K.escondido[1]) * flojos + (m.herido || 0); m.herido = 0;
    }
  }
  /**
   * 🥊 LE ESTÁS ENCIMA (world/manoAMano.js, el del tren) *(Santi: "no funciona el ataque cuerpo a cuerpo, quiero que lo pongas tal cual está en el tren con todos los NPC del campo")*: sin balas cargadas, te pega;
   * con balas, pánico: no se esconde ni se va, se planta y te tira enseguida, más sucio. true si ya hizo lo suyo.
   */
  function aQuemarropa(m, J, dt, Q) {
    if (!mano) return false;
    if (!mano.quemarropa(m, J)) { if (m.manoT > 0 || m.enPanico) mano.soltar(m); return false; }
    mano.recargar(m, ARMAS_GUARDIA[m.h.arma], dt);
    if (mano.sinBalas(m)) { mano.pegar(m, J, dt); return true; }
    m.oculto = false; m.camina = false; m.rafagaSala = null;
    if (m.plan !== 'asomado' && m.plan !== 'carga') { m.plan = 'asomado'; m.meta = { x: m.x, y: m.y }; m.t = 0; m.tiros = 0; }
    mano.panico.entra(m);
    dispararPie(m, J, dt, Q, true);
    return true;
  }
  /** Te apunta y, pasado lo que tarda su arma, te tira (si le llega). `panico`: a quemarropa —ver `aQuemarropa`—. */
  function dispararPie(m, J, dt, Q = null, panico = false) {
    const K = Z.pie, A = ARMAS_GUARDIA[m.h.arma], c = { x: m.x, y: m.y - K.pecho * M };
    m.mira = Math.atan2(J.pecho - c.y, J.x - c.x);
    if (Math.hypot(J.x - c.x, (J.pecho - c.y) / PROF) > alcanceDe(m.h.arma)) { m.apunta = 0; return; }
    m.apunta += dt;
    // (🎖️ Dagget plantado —ver `lejosDeTi`—: ya tiene el Winchester al hombro, no tarda lo suyo.)
    const tarda = panico ? mano.panico.espera(m, A) : A.apuntar * K.apuntar * (m.plantado ? 1 : m.lento || 1);
    if (m.apunta < tarda) return;
    // (🍺 Un vecino o uno de los suyos en el medio: no tira; sigue apuntando, por si se corre.)
    if (alguienEnElTiro(m, J, Q)) { m.apunta = tarda - 0.2; return; }
    m.apunta = panico ? 0 : tarda - (A.rafagaPausa ?? 0.6);
    if (panico) mano.panico.tiro(m, A);
    m.balas -= 1; m.tiros += 1;
    // (🏘️ Los alguaciles a pie del pueblo no tienen ficha de cazador: al cuerpo.)
    const zona = m.h.cazador && fichaDe({ cazador: m.h.cazador }).quiere === 'vivo' ? (Math.random() < Z.piernas ? 'piernas' : 'torso') : null;
    soltar(c, m.mira, m.h.arma, { aPie: true, punteria: (m.punteria ?? K.punteria[m.h.arma] ?? 0.06) + (panico ? mano.panico.abre(A) : 0), pies: { x: m.x, y: m.y }, zona });
  }
  /**
   * 🪨 El reparo más cerca de él (a menos de `salto` metros), del lado contrario a ti y libre (🔁 en la prueba, dos se
   * escondieron en la misma piedra, uno encima del otro); si no hay, ahí mismo.
   */
  // (🎖️ `o.lejos`: a más de esos metros de ti —busca el doble de lejos; los de más cerca, sólo si no hay otro—; `o.evita`:
  // no ése —el reparo de recién—.)
  function reparoCerca(m, J, Q, o = {}) {
    // (🎖️ Con `o.lejos` se busca alrededor tuyo, hasta donde llega su arma —no alrededor de él—.)
    // (🎖️ `o.retira`: sin Dagget, el reparo más lejos de ti de los que tiene a `salto` × 2 metros.)
    // (🍺 `o.salto`: buscar sólo a menos de esos metros. Y cada uno de su lado de la pared: el que entró a la sala, adentro;
    // los demás, afuera —si no, el de afuera se metía a cubrirse detrás de la barra—.)
    const K = Z.pie, R = o.salto ? o.salto * M : o.lejos ? alcanceDe(m.h.arma) : K.salto * M * (o.retira ? 2 : 1), atras = K.detras * M, c0 = o.lejos ? J : m;
    // (🔫 `m.enSala`: el de la cantina que pelea, siempre adentro de la suya.)
    const sala = m.enSala || (m.asalto && Q && Q.sala ? Q.sala.e : null);
    // (🍺 🐛 Y donde está parado otro de los suyos —en la cantina, dos terminaban uno encima del otro—, y el lugar que
    // tiene que dejar libre —`m.evita`: el pasillo del cantinero—.)
    const ocupado = (s) => Q.hombres.some((q) => q !== m && (Math.hypot(q.cubre.x - s.x, (q.cubre.y - s.y) / PROF) < K.separa * M || Math.hypot(q.x - s.x, (q.y - s.y) / PROF) < 1.5 * M))
      || (m.evita && Math.hypot(m.evita.x - s.x, (m.evita.y - s.y) / PROF) < 2 * M)
      || (o.evita && Math.hypot(o.evita.x - s.x, (o.evita.y - s.y) / PROF) < K.separa * M);
    let mejor = { x: m.x, y: m.y, nada: true }, dm = Infinity;   // (`nada`: no encontró ninguno)
    // (🐛 *(Santi: "Hay un guardia que quedó bugueado entre la pared de la oficina del sheriff y un barril")*: al salir
    // de la oficina detrás de ti, se iban a un reparo al costado o atrás del edificio —afuera, sí, pero del otro lado de
    // la pared—; `andar` va derecho, así que salían por la puerta y se quedaban contra la pared para siempre. Un reparo
    // de afuera tiene que verse —sin pared en el medio— desde donde está él, o desde su puerta si todavía está adentro.)
    // (`o.de`: el hombre de verdad, cuando `m` es un lugar más adelante —ver `acercarse`—: camina desde donde está él.)
    const yo0 = o.de || m, salaM = salaEn(yo0.x, yo0.y), hx = salaM && salaM.huecos && salaM.huecos.length
      ? salaM.huecos.reduce((a, b) => (Math.abs(b - yo0.x) < Math.abs(a - yo0.x) ? b : a)) : null;
    const desde = salaM && hx != null ? { x: hx, y: salaM.frente + 2 } : yo0;
    for (const ob of reparos(c0.x - R, c0.y - R * PROF, c0.x + R, c0.y + R * PROF)) {
      const dx = ob.x - J.x, dy = (ob.y - J.y) / PROF, l = Math.hypot(dx, dy) || 1;
      const s = ob.tipo === 'arbusto' ? { x: ob.x, y: ob.y - K.enMata, mata: ob } : { x: ob.x + (dx / l) * atras, y: ob.y + (dy / l) * atras * PROF };
      const d = Math.hypot(s.x - m.x, (s.y - m.y) / PROF);
      // (🎖️ Y desde ahí tiene que poder asomarse y tirarte: si no, sólo si no hay otro.)
      const dJ = Math.hypot(s.x - J.x, (s.y - J.y) / PROF);
      if ((o.lejos ? dJ : d) >= R) continue;
      if (salaEn(s.x, s.y) !== sala) continue;
      if (!sala && paredEntre(desde.x, desde.y, s.x, s.y) !== null) continue;
      // (🐛 *(Santi: "Hay un guardia que quedó bugueado entre la pared de la oficina del sheriff y un barril cerca de la
      // entrada")*: con James adentro, "detrás" del barril del porche quedaba pegado a la pared —un hueco donde se
      // trababa, y desde donde además no te podía tirar—. De afuera, sólo reparos desde donde se te ve por la puerta o
      // la ventana.)
      const salaJ = salaDeJames(J);
      if (salaJ && salaEn(s.x, s.y) !== salaJ && paredEntre(s.x, s.y, J.x, J.y + 7) !== null) continue;
      const pena = o.retira ? -dJ - d : !o.lejos ? 0 : (dJ / M < o.lejos ? 1e6 : 0) + (asomoPie({ cubre: s, h: m.h }, J) ? 0 : 1e5);
      if (d + pena < dm && pisa(s.x, s.y) && !ocupado(s)) { mejor = s; dm = d + pena; }
    }
    return mejor;
  }
  /** Por dónde asomarse desde su reparo: ahí mismo parado, o a un costado; donde la piedra no tape y le llegue el tiro. */
  function asomoPie(m, J) {
    const K = Z.pie, c = m.cubre, dx = J.x - c.x, dy = (J.y - c.y) / PROF, d = Math.hypot(dx, dy) || 1, px = -dy / d, py = dx / d;
    for (const k of [0, 1, -1, 2, -2]) {
      const x = c.x + px * k * K.asoma * M, y = c.y + py * k * K.asoma * M * PROF, pecho = y - K.pecho * M;
      if (k && !pisa(x, y)) continue;
      // (🍺 No a asomarse encima de otro de los suyos.)
      // (1,5 m: uno un poco más atrás que el otro, en la pantalla, igual quedaban encimados.)
      if (m.Q && m.Q.hombres.some((q) => q !== m && Math.hypot(q.x - x, (q.y - y) / PROF) < 1.5 * M)) continue;
      if (tapa(J, x, pecho) || Math.hypot(J.x - x, (J.pecho - pecho) / PROF) > alcanceDe(m.h.arma)) continue;
      return { x, y };
    }
    return null;
  }
  /** Corre hacia (x, y) a `vel` m/s, rodeando lo que no se pisa; true cuando llegó. */
  function andar(m, x, y, vel, dt, derecho = false) {
    // (🍺 Etapa 5: si tú estás en la cantina —o él—, por la puerta: primero ahí, y recién del otro lado sigue derecho.)
    // (🐛 Hasta el punto de la puerta, derecho —`derecho`—: pidiendo el paso otra vez, en el umbral se iba de un lado al
    // otro de la puerta sin fin y se colgaba el juego.)
    const D = !derecho ? delPueblo() : null, w = D && D.paso && D.paso(m.x, m.y, x, y);
    if (w) { andar(m, w.x, w.y, vel, dt, true); return false; }
    const dx = x - m.x, dy = (y - m.y) / PROF, d = Math.hypot(dx, dy), paso = vel * M * dt;
    if (d <= paso) { m.x = x; m.y = y; m.camina = false; return true; }
    const th0 = Math.atan2(dy, dx);
    let th = th0;
    for (const giro of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
      const t = th0 + giro;
      if (pisa(m.x + Math.cos(t) * paso, m.y + Math.sin(t) * paso * PROF)) { th = t; break; }
    }
    m.x += Math.cos(th) * paso; m.y += Math.sin(th) * paso * PROF; m.fase += paso; m.camina = true;
    m.mira = Math.atan2(Math.sin(th) * PROF, Math.cos(th));
    return false;
  }
  /** 🐎 A caballo: cada uno donde estaba atado el suyo, y a pelear como la ley (si no te ven, a tus huellas). */
  function montar(P) {
    const Q = P.pie, J = james(), c0 = Q.hombres.length ? Q.hombres[0].caballo : Q.caballos[0];
    delete P.pie;
    P.x = c0.x; P.y = c0.y;
    P.rumbo = J ? Math.atan2((J.y - P.y) / PROF, J.x - P.x) : 0;
    Object.assign(P, { estado: 'persigue', acecho: null, caza: true, meta: { x: P.x, y: P.y }, centro: { x: P.x, y: P.y }, espera: 0, pista: null, hasta: sinPistas(P) });
    const V = armarVivos(P);
    V.jinetes.forEach((j) => { const m = Q.hombres.find((q) => q.h === j.h); if (m) { j.x = m.caballo.x; j.y = m.caballo.y; } j.rumbo = P.rumbo; });
    empezarPelea(P, V);
    if (Q.ultimo) V.ultimo = Q.ultimo;
    return V;
  }
  /** Le pegaste a uno de a pie: si esperaban, saltan; herido, tarda más en asomarse. */
  function herirPie(P, m, puntos) {
    m.h.vida -= puntos;
    saltar(P);
    if (m.h.vida <= 0) {
      P.pie.hombres = P.pie.hombres.filter((q) => q !== m);
      morirCazador(P, null, { h: m.h, x: m.x, y: m.y, rumbo: Math.cos(m.mira) < 0 ? Math.PI : 0, pose: 0, aPie: true });
      return;
    }
    m.herido = Z.pie.herido;
    if (fichaDe(P).huye && !P.huyo && m.h.vida <= Z.huyeCon) { huir(P, montar(P)); decir(TC.cazadores.huye(m.h.nombre), 3.5); }
  }
  /** 💀 Si caíste ahora: el nombre del que te quiere muerto y pelea a menos de `remata` metros (te remata), o null. */
  function remata() {
    const J = james();
    if (!Z || !Z.activa || !J) return null;
    for (const P of cazadores()) {
      if (!afuera(P) || fichaDe(P).quiere !== 'muerto') continue;
      // (🪨 Los de a pie, si ya saltaron.)
      if (P.pie) {
        const m = P.pie.fase !== 'espera' && P.pie.hombres.find((o) => dist(o, J) / M < Z.remata);
        if (m) return m.h.nombre;
        continue;
      }
      const V = vivos[P.pueblo];
      if (!V || V.modo !== 'pelea') continue;
      const j = V.jinetes.find((o) => dist(o, J) / M < Z.remata);
      if (j) return j.h.nombre;
    }
    return null;
  }
  /** 🧪 El atajo [9]: recompensa $200 y un cazador (`id`, o el que toque) toma tu cartel ahora. */
  function probarCazador(id = null) {
    const Gm = g();
    Gm.bounty = Math.max(Gm.bounty || 0, Z.franjas[0]);
    const P = id ? guardado().patrullas['caz_' + id] : elegir(Math.max(0, franja()));
    if (!P || afuera(P) || P.estado === 'sinGente') return null;
    P.vuelveDia = null; P.venganza = false;
    tomarCartel(P);
    return nombreCazador(P);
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

// ───────────────────────────────────────────────────────────────── ETAPA 8: la ley adentro del pueblo
  /**
   * 🏘️ LA LEY ADENTRO DEL PUEBLO *(Santi aprobó, 2026-12-01: "los alguaciles andan por la calle u oficina y te reconocen
   * como en el campo; si están afuera por un crimen, el pueblo queda más libre")*. De día, los alguaciles que están en
   * casa andan a pie (`L.pueblo.guardia`): uno parado en la vereda, al lado de la puerta del sheriff, y otro yendo y
   * viniendo por la calle principal; sus caballos, atados en el palenque de enfrente. Si la patrulla salió por un crimen,
   * queda sólo el de la puerta (`afuera`); sin alguaciles, nadie. De noche, adentro de la oficina.
   * Te notan como en el campo (hasta la distancia de tu fama, y no a través de las paredes): sin recompensa te miran; con
   * recompensa, el alto ([H] te rinde); con mucha, a los tiros. Peleando, a pie como los Dade: corren a una esquina, se
   * asoman y tiran. Si te alejas, corren a los caballos y te persiguen como la patrulla.
   * `guardiaDelPueblo()` (de la escena): { id, centro, puesto: { x, y, mira }, ronda: [{ x, y }…], caballos: [{ x, y }…] }.
   * (No se guarda: se arma cuando llegas, con los que hay ese día.)
   */
  let guardia = null;
  const LP = L.pueblo;
  // (`mira` es el ángulo en la pantalla —como los de a pie—; `rumbo`, en el mundo —como los jinetes—.)
  const rumboDe = (mira) => Math.atan2(Math.sin(mira) / PROF, Math.cos(mira));
  const miraA = (m, x, y) => Math.atan2(y - m.y, x - m.x);
  const calmos = (Gu) => Gu.modo === 'ronda' || Gu.modo === 'vigila';
  /** Cuántos andan por el pueblo: en casa, `guardia`; con la patrulla afuera, `afuera`; menos los que mataste. */
  function cuantosDeGuardia(P) {
    if (!LP || !LP.activa || !P || P.estado === 'sinGente') return 0;
    // (`salieron`: los de guardia montaron para perseguirte; hasta que vuelvan, no queda nadie.)
    if (!afuera(P)) P.salieron = false;
    if (afuera(P) && P.salieron) return 0;
    const bajas = P.bajas && hoy() < P.bajas.vuelve ? P.bajas.n : 0;
    return Math.max(0, (afuera(P) ? LP.afuera : LP.guardia) - bajas);
  }
  /**
   * ⚖️ LOS DE LA OFICINA (2026-12-04) *(Santi aprobó: "adentro Dagget y un ayudante; entrar armado con recompensa es
   * pelea segura")*: Dagget —si vive— y un ayudante —si no faltan por los que mataste—, siempre adentro, de día y de
   * noche, cada uno en su lugar (data/adentro.js, `ley`). Tranquilos, ahí se quedan y te miran si entras. A los tiros:
   * si estás en la oficina, pelean ahí adentro (como los que entran a una sala); si no, salen por la puerta en las tandas
   * de siempre (`salirDeLaOficina`).
   */
  // (🐛 Juez de coherencia: con las bajas de la calle, al ayudante que matabas lo reponían en el cuadro siguiente,
  // delante tuyo. Los de la oficina se cuentan aparte —`P.bajasOficina`—, y vuelven cuando vuelven los de la calle.)
  const bajasOficina = (P) => (P.bajasOficina && hoy() < P.bajasOficina.vuelve ? P.bajasOficina.n : 0);
  // (🏰 Cuántos ayudantes quedan, de los `lugares` que tiene la oficina —data/adentro.js—.)
  function ayudantesEnLaOficina(P, lugares) {
    return Math.max(0, lugares - bajasOficina(P));
  }
  const lugaresDeAyudante = (D) => D.oficina.filter((l) => l.quien !== 'dagget').length;
  function deLaOficina(P, D) {
    const DG = LP.dagget;
    if (!D.oficina || !DG || !DG.activa || !P || P.estado === 'sinGente') return [];
    let ayudantes = ayudantesEnLaOficina(P, lugaresDeAyudante(D));
    const out = [];
    for (const l of D.oficina) {
      if (l.quien === 'dagget' ? !daggetVivo() : ayudantes-- <= 0) continue;
      // (🏰 El que tiene su arma en data/adentro.js —la escopeta del armero—, ésa.)
      const h = l.quien === 'dagget' ? hDeDagget() : Object.assign(armar(1)[0], l.arma ? { arma: l.arma } : {});
      const m = { h, x: l.x, y: l.y, cubre: { x: l.x, y: l.y }, mira: l.mira, oculto: false, plan: 'oficina', oficina: true, lugar: l,
        t: 0, espera: 0, tiros: 0, balas: ARMAS_GUARDIA[h.arma].cargador, recarga: 0, apunta: 0, fase: 0, camina: false, para: 0,
        caballo: D.caballos[1] || D.caballos[0] || D.puerta };
      if (h.sheriff) Object.assign(m, conDagget());
      out.push(m);
    }
    return out;
  }
  function cuantosEnLaOficina(P, D) {
    const DG = LP.dagget;
    if (!D.oficina || !DG || !DG.activa || !P || P.estado === 'sinGente') return 0;
    return (daggetVivo() && D.oficina.some((l) => l.quien === 'dagget') ? 1 : 0) + ayudantesEnLaOficina(P, lugaresDeAyudante(D));
  }
  /** (Los de la oficina ven lo que tienen a la vista —adentro, o por la puerta y la ventana—: no a través de las paredes.) */
  // (🔁 Juez de coherencia: era "sólo en la oficina", y al reconocerte miraban por la puerta: una sola regla.)
  const veDesde = (m, x, y) => !m.oficina || paredEntre(m.x, m.y, x, y) === null;
  /** ⚖️ Entraste a la oficina con recompensa y el arma en la mano, y uno de adentro te ve: pelea segura. */
  function armadoEnLaOficina(Gu, J) {
    if (!J || yo().caido || !((g().bounty || 0) > 0) || (yo().empuna || 0) < 0.5) return false;
    const e = salaDeJames(J);
    return !!e && Gu.hombres.some((m) => m.oficina && !(m.noqueado > 0) && salaEn(m.x, m.y) === e);
  }
  function armarGuardia(P, D, n) {
    const r0 = Math.floor(Math.random() * D.ronda.length);
    const hombres = armar(n).map((h, k) => {
      const p = k === 0 ? D.puesto : D.ronda[r0];
      return { h, x: p.x, y: p.y, cubre: { x: p.x, y: p.y }, mira: k === 0 ? D.puesto.mira : 0, oculto: false, plan: k === 0 ? 'puesto' : 'ronda',
        t: 0, espera: 0, tiros: 0, balas: ARMAS_GUARDIA[h.arma].cargador, recarga: 0, apunta: 0, fase: 0, camina: false,
        tramo: r0 + 1 < D.ronda.length ? r0 + 1 : r0 - 1, dir: r0 + 1 < D.ronda.length ? 1 : -1, para: 0, caballo: D.caballos[k] || D.caballos[0] };
    });
    hombres.push(...deLaOficina(P, D));
    return { P, D, hombres, caballos: D.caballos.slice(0, n), modo: 'ronda', sosp: 0, t: 0, sinVer: 0, ultimo: null, avisaron: false };
  }
  // (🐛 Juez: si la guardia se suelta —murió el último, te fuiste lejos— con un cartucho prendido en la mano, se le cae
  // a los pies: no desaparece.)
  function soltarCartucho(Gu) {
    const K = Gu && Gu.cerco, t = K && K.tirador;
    if (!t || t.prende == null || !tirarDinamita) return;
    tirarDinamita({ x: t.x, y: t.y }, { x: t.x + 1, y: t.y + 1 }, mechaCartucho - t.prende);
    t.prende = null; K.tirador = null;
  }
  function soltarGuardia() { soltarCartucho(guardia); if (alto && alto.pueblo) alto = null; guardia = null; multa = null; }

  /** Cada cuadro (desde `actualizar`). */
  function actualizarGuardia(dt) {
    const D = delPueblo();
    if (!D) { soltarGuardia(); return; }
    const P = guardado().patrullas[D.id], J = james();
    const peleando = !!guardia && !calmos(guardia);
    const cerca = !!J && Math.hypot(J.x - D.centro.x, (J.y - D.centro.y) / PROF) < L.vivoA * M;
    if (!cerca) { soltarGuardia(); return; }
    // (⚖️ De noche, o con todos afuera, en la calle no queda nadie; en la oficina, Dagget y su ayudante siempre.)
    const n = g().esDeDia ? cuantosDeGuardia(P) : 0, nOf = cuantosEnLaOficina(P, D);
    if (!peleando && !n && !nOf) { soltarGuardia(); return; }
    if (!guardia || (!peleando && guardia.hombres.length !== n + nOf)) guardia = armarGuardia(P, D, n);
    const Gu = guardia;
    // (⚖️ Peleando sin nadie afuera todavía —de noche, los de la oficina recién salen—: no se suelta.)
    if (!Gu.hombres.length && !(Gu.modo === 'pelea' && Gu.tandas && Gu.tandas.length)) { soltarGuardia(); return; }
    // 🔪 (El que desmayaste de un culatazo: al despertar, a los tiros —se levanta sabiendo—.)
    for (const m of Gu.hombres) if (m.noqueado > 0 && (m.noqueado -= dt) <= 0) {
      m.noqueado = 0;
      audio.play('cock');
      if (calmos(Gu) || Gu.modo === 'multa') { decir(TC.mano.despiertaLey, 3); peleaGuardia(Gu); }
    }
    if ((calmos(Gu) || Gu.modo === 'multa') && armadoEnLaOficina(Gu, J)) { multa = null; decir(TC.ley.oficina.armado, 2.5); peleaGuardia(Gu); return; }
    if (Gu.modo === 'ronda') {
      // (🧾 Galopar en el pueblo a la vista de un alguacil: la multa.)
      if (LM && veGalope(Gu) && multar('galope')) return;
      for (const m of Gu.hombres) if (!(m.noqueado > 0)) rondar(m, Gu, dt);
      mirarGuardia(Gu, dt);
      return;
    }
    if (Gu.modo === 'multa') { if (!multa || !J) Gu.modo = 'ronda'; else actualizarMulta(Gu, dt, J); return; }
    if (Gu.modo === 'vigila') {
      // (👀 Te reconocieron sin tener de qué acusarte: se paran y te miran un rato.)
      Gu.t -= dt;
      for (const m of Gu.hombres) { m.camina = false; if (J && !(m.noqueado > 0)) m.mira = miraA(m, J.x, J.y); }
      if (Gu.t <= 0 || !J) { Gu.modo = 'ronda'; P.ignora = (luzAhora() || 0) + L.vigila.olvida; }
      return;
    }
    if (!J) return;
    if (Gu.modo === 'alto') {
      for (const m of Gu.hombres) { m.camina = false; m.mira = miraA(m, J.x, J.pecho); }
      if (!alto || !alto.pueblo) alto = { P, t: L.alto.ventana, pueblo: true };
      if ((alto.t -= dt) <= 0) { decir(TC.ley.fuego, 2); peleaGuardia(Gu); }
      return;
    }
    // (⚖️ Todavía nadie afuera: sólo las tandas que salen de la oficina.)
    if (Gu.modo === 'pelea' && !Gu.hombres.length) { salenDeLaOficina(Gu, dt, J); return; }
    if (Gu.modo === 'pelea') {
      // (Como la ley peleando: mientras alguno te ve, saben dónde estás.)
      const como = comoVa();
      let lejos = Infinity;
      for (const m of Gu.hombres) lejos = Math.min(lejos, dist(m, J) / M);
      if (lejos < L.pelea.vista && (!como.oculto || lejos < L.ve.siempre)) { Gu.ultimo = { x: J.x, y: J.y, n: nAhora() }; Gu.sinVer = 0; } else Gu.sinVer += dt;
      // (🍺 Metido en una sala: saben dónde estás —no se van a los caballos—.)
      if (salaDeJames(J)) Gu.sinVer = 0;
      if (!yo().caido && (lejos > LP.monta || Gu.sinVer > Z.pie.olvidan)) {
        // (🏇 Te vas: a los caballos *(Santi: "si escapás, corren a los caballos")*. Con la patrulla afuera, el que quedó
        // no sale solo: avisa —la patrulla viene para acá— y sigue cuidando el pueblo.)
        if (afuera(P)) {
          if (!Gu.avisaron) { Gu.avisaron = true; const u = Gu.ultimo || J; denunciar(u.x, u.y, { cuervo: true, n: u.n }); }
        } else {
          Gu.modo = 'monta'; Gu.t = 0;
          for (const m of Gu.hombres) { m.oculto = false; m.plan = 'corre'; }
          decir(TC.ley.aCaballoPueblo, 2.5);
          return;
        }
      }
      salenDeLaOficina(Gu, dt, J);
      if (Gu.tregua > 0) { soltarCartucho(Gu); treguaDeDagget(Gu, dt, J); return; }
      cercar(Gu, J, dt);
      asaltarSala(Gu, J, dt);
      for (const m of Gu.hombres) {
        if (m.noqueado > 0) continue;
        if (m.prende == null && escapar(m, dt)) continue;
        if (m.asalto) { enLaSala(m, J, dt, Gu); continue; }
        if (m.puesto) { vigia(m, J, dt, Gu); continue; }
        // (🎖️ Dagget no se deja arrimar; el que cierra una salida no la deja; sin Dagget, nadie avanza.)
        if (m.dagget) lejosDeTi(m, J, Gu);
        else if (m.rol !== 'salida' && !Gu.sinJefe) acercarse(m, J, Gu);
        tirarAPie(m, J, dt, Gu);
      }
      return;
    }
    if (Gu.modo === 'monta') {
      Gu.t += dt;
      let todos = true;
      for (const m of Gu.hombres) if (!m.dagget && !(m.noqueado > 0) && !andar(m, m.caballo.x, m.caballo.y, Z.pie.corre * Z.pie.rapido, dt)) todos = false;
      if (todos || Gu.t > Z.pie.montaMax) montarGuardia(Gu);
    }
  }
  // ── 🧾 LA MULTA (2026-12-02, etapa 2 de pulir el pueblo) *(Santi: multa por galopar o atropellar: "alguacil te para;
  // si no pagás, alto")*. El más cerca viene caminando, te dice cuánto y espera; con [E] pagas (campoScene). Si te vas
  // o no pagas, la falta pasa a la recompensa y te da el alto. Un tiro en el medio: pelea. CAMPO.ley.pueblo.multa.
  let multa = null;
  const LM = LP && LP.multa;
  /** Si un alguacil de guardia está a menos de `ve.acto` metros de (x, y): lo vio él (si no, se lo cuenta un vecino). */
  function guardiaVe(x, y) {
    return !!guardia && guardia.hombres.some((m) => !(m.noqueado > 0) && veDesde(m, x, y) && dist(m, { x, y }) / M < L.ve.acto);
  }
  /** 🐎 Si alguno te ve galopar adentro del pueblo. */
  function veGalope(Gu) {
    const J = james(), D = Gu.D, como = comoVa();
    if (!J || yo().caido || !como.galope || !D.dentro || !D.dentro(J.x, J.y)) return false;
    return Gu.hombres.some((m) => { if (m.noqueado > 0) return false; const d = dist(m, J) / M; return d < LM.ve && teVe({ x: m.x, y: m.y, rumbo: rumboDe(m.mira) }, J, d, como) && !tapa(J, m.x, m.y - LP.pecho * M); });
  }
  /** Una falta (`galope` o `atropello`): si los de guardia están tranquilos, el más cerca viene a cobrarte. */
  function multar(tipo) {
    const Gu = guardia, J = james();
    if (!LM || !Gu || !J || !calmos(Gu) || multa || alto) return false;
    // (⚖️ Uno de la calle: los de la oficina no salen a cobrar.)
    const calle = Gu.hombres.filter((o) => !o.oficina);
    if (!calle.length) return false;
    const m = calle.reduce((a, b) => (dist(b, J) < dist(a, J) ? b : a));
    multa = { m, tipo, monto: LM.montos[tipo] || LM.montos.galope, t: LM.espera, llego: false };
    Gu.modo = 'multa';
    decir(TC.ley.multaLlama, 2.5);
    return true;
  }
  function actualizarMulta(Gu, dt, J) {
    const mu = multa, m = mu.m;
    for (const o of Gu.hombres) if (o !== m) { o.camina = false; o.mira = miraA(o, J.x, J.y); }
    const d = dist(m, J) / M;
    if (!mu.llego) {
      if (d <= LM.habla) { mu.llego = true; m.camina = false; m.mira = miraA(m, J.x, J.y); decir(TC.ley.multa(mu.tipo, mu.monto), 5); return; }
      // (Si te vas mientras viene —más lejos que el doble de `lejos`—, es como no pagar.)
      if (d > LM.lejos * 2) { noPaga(Gu); return; }
      andar(m, J.x, J.y, LP.paso * LM.paso, dt);
      m.mira = miraA(m, J.x, J.y);
      return;
    }
    m.camina = false; m.mira = miraA(m, J.x, J.y);
    if ((mu.t -= dt) <= 0 || d > LM.lejos) noPaga(Gu);
  }
  /** No pagaste: la falta pasa a la recompensa, y el alto. */
  function noPaga(Gu) {
    multa = null;
    const Gm = g();
    Gm.bounty = (Gm.bounty || 0) + LM.recompensa;
    decir(TC.ley.noPagaste(LM.recompensa), 3.5);
    Gu.modo = 'ronda';
    reconocidoGuardia(Gu, true);
  }
  /** [E]: pagar la multa. Sin plata, es como no pagar. */
  function pagarMulta() {
    if (!multa || !multa.llego) return false;
    const Gm = g(), monto = multa.monto;
    if ((Gm.money || 0) < monto) { decir(TC.ley.multaSinPlata, 3); if (guardia) noPaga(guardia); return true; }
    Gm.money -= monto;
    multa = null;
    decir(TC.ley.multaPagada(monto), 3);
    audio.play('cover');
    if (guardia) { guardia.modo = 'ronda'; guardia.P.ignora = (luzAhora() || 0) + L.vigila.olvida; }
    return true;
  }
  /** 🚶 Un vecino llegó a la oficina a contar un crimen: los de guardia te dan el alto (o, con mucha recompensa, fuego). */
  function denunciaDelPueblo() {
    if (guardia && calmos(guardia)) reconocidoGuardia(guardia, true);
  }

  /** 🚶 En lo suyo: el de la puerta mira la calle (y a ti, si pasas cerca); el otro va y viene parando en cada punto. */
  function rondar(m, Gu, dt) {
    // (🔪 Te miran pasar si te ven: por la espalda, agachado, no se dan vuelta —ver `teVe`—.)
    const D = Gu.D, J = james(), dJ = J ? dist(m, J) / M : Infinity;
    const cercaJ = dJ < LP.miran && teVe({ x: m.x, y: m.y, rumbo: rumboDe(m.mira) }, J, dJ, comoVa());
    // (⚖️ Los de la oficina, en su lugar: te miran si te ven —adentro, o por la puerta—.)
    if (m.oficina) {
      const l = m.lugar;
      if (Math.hypot(m.x - l.x, (m.y - l.y) / PROF) > M) { andar(m, l.x, l.y, LP.paso, dt); m.mira = miraA(m, l.x, l.y); return; }
      m.camina = false; m.mira = cercaJ && !tapa(J, m.x, m.y - LP.pecho * M) ? miraA(m, J.x, J.y) : l.mira;
      // (🏰 Con recompensa y adentro de la oficina, el que tiene algo delante ya te espera agachado detrás.)
      m.oculto = !!(l.cubierto && J && (g().bounty || 0) > 0 && salaDeJames(J) && salaDeJames(J) === salaEn(m.x, m.y));
      return;
    }
    if (m.plan === 'puesto') {
      // (🧾 Si fue a cobrarte una multa, vuelve a su lugar.)
      if (Math.hypot(m.x - D.puesto.x, (m.y - D.puesto.y) / PROF) > M) { andar(m, D.puesto.x, D.puesto.y, LP.paso, dt); m.mira = miraA(m, D.puesto.x, D.puesto.y); return; }
      m.camina = false;
      if (cercaJ) m.mira = miraA(m, J.x, J.y);
      else if ((m.t -= dt) <= 0) { m.t = azar(LP.gira[0], LP.gira[1]); m.mira = D.puesto.mira + azar(-0.9, 0.9); }
      return;
    }
    if (m.para > 0) { m.para -= dt; m.camina = false; if (cercaJ) m.mira = miraA(m, J.x, J.y); return; }
    const q = D.ronda[m.tramo];
    if (andar(m, q.x, q.y, LP.paso, dt)) {
      m.para = azar(LP.para[0], LP.para[1]);
      if (m.tramo + m.dir < 0 || m.tramo + m.dir >= D.ronda.length) m.dir = -m.dir;
      m.tramo += m.dir;
    }
  }
  /** 👁️ Como `mirar` en el campo: a la distancia de tu fama, de frente o muy cerca, y si no hay una pared en el medio. */
  function mirarGuardia(Gu, dt) {
    const J = james(), R = reconoce(), P = Gu.P;
    const olvidar = () => { Gu.sosp = Math.max(0, Gu.sosp - dt * L.ve.olvida); };
    if (!J || yo().caido || !R || (P.ignora != null && (luzAhora() || 0) < P.ignora)) return olvidar();
    const como = comoVa(), alcance = R * (como.agachado ? L.ve.agachado : 1);
    let dmin = Infinity;
    for (const m of Gu.hombres) {
      if (m.noqueado > 0) continue;
      const d = dist(m, J) / M;
      if (d <= alcance && d < dmin && teVe({ x: m.x, y: m.y, rumbo: rumboDe(m.mira) }, J, d, como) && !tapa(J, m.x, m.y - LP.pecho * M)) dmin = d;
    }
    if (dmin === Infinity) return olvidar();
    Gu.sosp += (dt / L.ve.tarda) * (2 - dmin / alcance) * (como.galope ? L.ve.galope : 1);
    if (Gu.sosp >= 1) reconocidoGuardia(Gu);
  }
  /** Te reconocieron (o te vieron en el acto): como `reconocido` en el campo. */
  function reconocidoGuardia(Gu, enElActoAhora = false) {
    Gu.sosp = 0;
    const bounty = g().bounty || 0;
    if (bounty <= 0 && !enElActoAhora) { Gu.modo = 'vigila'; Gu.t = L.vigila.dura; decir(TC.ley.teVigilan, 3.5); return; }
    if (bounty >= CONFIG.rendicion.recompensaMax) { decir(TC.ley.fuego, 2.5); peleaGuardia(Gu); return; }
    Gu.modo = 'alto';
    for (const m of Gu.hombres) { m.camina = false; m.plan = 'alto'; }
    alto = { P: Gu.P, t: L.alto.ventana, pueblo: true };
    audio.play('cock');
  }
  /**
   * 📟 EL TELEGRAMA (2026-12-04, Santi: "deberían llegar jinetes más rápido de otros lugares y apretarme más"): a los
   * `manda` segundos de empezar los tiros, la oficina pide ayuda —aunque ya hayas matado a los de afuera: el
   * telegrafista está adentro—. Los números y el porqué, en `CAMPO.ley.pueblo.telegrafo`.
   */
  let telegrama = null;
  /** 📟 [E] al lado del poste: hoy no sale ningún telegrama (si ya salió, ya está). */
  const cortarCable = () => { guardado().cableCortado = hoy(); };
  const cableCortado = () => guardado().cableCortado === hoy();
  function actualizarTelegrama(dt) {
    // (🗑️ Lo de "con James en la oficina no sale": 🏰 en la fortaleza el telegrama sale igual —uno de los ayudantes lo
    // manda apenas oye los tiros—.)
    if (!telegrama || (telegrama.t -= dt) > 0) return;
    const { x, y } = telegrama;
    telegrama = null;
    if (guardado().telegrafo === hoy() || cableCortado()) return;
    guardado().telegrafo = hoy();
    const vienen = telegrafiar(x, y);
    if (vienen.length) decir(TC.ley.telegrafo(vienen.join(', ')), 4);
  }
  /**
   * 📟 Las patrullas de los `tandas` pueblos más cerca de (x, y) —las que están en su pueblo— salen hacia ahí sabiendo
   * que fuiste tú. Cada una arranca de un punto del camino desde su pueblo para llegar a los `primera + k·entre`
   * segundos (o de su pueblo, si está más cerca). Devuelve los nombres de los pueblos.
   */
  function telegrafiar(x, y) {
    const T = L.pueblo.telegrafo, G = guardado(), aqui = areaDe(x, y), vel = L.alguaciles.velocidad * galope, ahi = { x, y };
    const otras = Object.values(G.patrullas)
      .filter((P) => !esSoldado(P) && !esCazador(P) && P.pueblo !== aqui && P.estado === 'pueblo' && puebloDe(P.pueblo))
      .map((P) => ({ P, pu: puebloDe(P.pueblo) }))
      .sort((a, b) => dist(a.pu, ahi) - dist(b.pu, ahi))
      .slice(0, T.tandas);
    return otras.map(({ P, pu }, k) => {
      const d = dist(pu, ahi) || 1, u = Math.min(1, (vel * (T.primera + k * T.entre)) / d);
      const sx = x + (pu.x - x) * u, sy = y + (pu.y - y) * u;
      Object.assign(P, { x: sx, y: sy, rumbo: Math.atan2((y - sy) / PROF, x - sx), hombres: armar(cuantos(true)),
        // (`corta`: como los que van a cortarte el paso: si te ven, a los tiros —saben que fuiste tú—.)
        estado: 'va', meta: { x, y }, centro: { x, y }, hasta: sinPistas(P), espera: 0, desdeN: null, caza: false, pista: null, corta: true, recortes: 0, telegrafo: hoy() });
      delete vivos[P.pueblo];
      return nombreDe(P.pueblo);
    });
  }
  /** 🔫 A los tiros: cada uno corre a la esquina más cerca (del lado contrario a ti) y desde ahí se asoma y tira. */
  function peleaGuardia(Gu) {
    if (alto && alto.pueblo) alto = null;
    // (🎖️ Ya peleando —un tiro en la tregua de Dagget—: se termina la tregua y listo.)
    if (Gu.modo === 'pelea') { Gu.tregua = 0; return; }
    const J = james();
    // ⚖️ (Los de la oficina: si estás ahí adentro, pelean ahí —como los que entraron a una sala, con sus reparos de
    // adentro—; si no, se van de la lista y salen por la puerta en las tandas de `salirDeLaOficina`.)
    const ofi = Gu.hombres.filter((m) => m.oficina && !(m.noqueado > 0));
    const salaOf = ofi.length ? salaEn(ofi[0].lugar.x, ofi[0].lugar.y) : null;
    const adentro = !!(J && salaOf && LS && LS.activa && !yo().caido && salaDeJames(J) === salaOf);
    // (🔁 Juez de coherencia: con `Gu.salio` acá, peleando adentro había uno menos que afuera —siempre 5—. Ahora el que
    // falta sale igual, después, por la puerta: `salirDeLaOficina` ya descuenta a los que pelean adentro.)
    if (adentro) {
      Gu.sala = { e: salaOf, espera: LS.primero, n: ofi.length };
      for (const m of ofi) m.asalto = { fase: 'adentro', t: LS.segundo, reacciono: horaSala };
      // (🏰 En su oficina, Dagget no es lento: `dagget.adentro`.)
      const DA = LP.dagget.adentro;
      if (DA) for (const m of ofi) if (m.dagget) { m.lento = DA.apunta; m.preparado = true; }
      Gu.cubiertos = ofi.filter((m) => m.lugar.cubierto);
    } else Gu.hombres = Gu.hombres.filter((m) => !ofi.includes(m));
    Gu.modo = 'pelea'; Gu.sinVer = 0; Gu.ultimo = J ? { x: J.x, y: J.y, n: nAhora() } : null;
    // (📟 Empieza la cuenta del telegrama.)
    // (Desde el pueblo mismo: su patrulla, en el pueblo, no tiene lugar.)
    const aca = puebloDe(Gu.P.pueblo);
    if (!telegrama && aca && L.pueblo.telegrafo && guardado().telegrafo !== hoy()) telegrama = { t: L.pueblo.telegrafo.manda, x: aca.x, y: aca.y };
    Gu.hombres.forEach((m, k) => {
      m.camina = false; m.oculto = false; m.mata = null;
      const s = J ? reparoCerca(m, J, Gu) : { x: m.x, y: m.y };
      m.cubre = { x: s.x, y: s.y }; m.plan = 'vuelve'; m.t = 0; m.espera = Z.pie.reaccion * (1 + k * 0.3);
    });
    // (🏰 Los de la oficina con algo delante —Dagget y el escritorio—: se tiran ahí mismo, agachados, y se asoman a tirar.)
    for (const m of Gu.cubiertos || []) { m.cubre = { x: m.x, y: m.y }; m.plan = 'escondido'; m.oculto = true; m.t = 0; m.espera = (LP.dagget.adentro || {}).espera ?? Z.pie.reaccion; }
    Gu.cubiertos = null;
    if (!Gu.salio) salirDeLaOficina(Gu);
  }

  // ── 🎖️ EL SHERIFF DAGGET Y LOS DE LA OFICINA (2026-12-03, etapa 4 del pueblo; los números y el porqué en
  // `CAMPO.ley.pueblo.dagget`). Los de guardia empiezan a tirar: de la oficina salen Dagget —si vive— y los que tu
  // recompensa amerita, en dos tandas. No se guardan: si te vas, vuelven adentro; la próxima vez salen otra vez. ──
  // (🐛 Lo encontró el simulador de la fortaleza: muerto el día 0, la marca era 0 —falso— y Dagget volvía a aparecer.)
  const daggetVivo = () => guardado().daggetMuerto == null;
  function salirDeLaOficina(Gu) {
    Gu.salio = true;
    const DG = LP.dagget, D = Gu.D;
    if (!DG || !DG.activa || !D.puerta) return;
    const b = g().bounty || 0;
    let extras = 0;
    for (const [desde, n] of DG.salen) if (b >= desde) extras = n;
    if (afuera(Gu.P)) extras = Math.max(0, extras - 1);
    // (🔁 🚧 Siempre los mismos: `oficina`, menos los muertos que no entraron en los de guardia *(Santi: "Siempre 5")*.)
    if (DG.oficina != null) { const P = Gu.P, bajas = P.bajas && hoy() < P.bajas.vuelve ? P.bajas.n : 0; extras = Math.max(0, DG.oficina - Math.max(0, bajas - LP.guardia)); }
    // (⚖️ Los de la oficina que ya están peleando adentro no salen de nuevo.)
    extras = Math.max(0, extras - Gu.hombres.filter((m) => m.oficina && !m.dagget).length - bajasOficina(Gu.P));
    const primera = Math.ceil(extras / 2);
    Gu.tandas = [];
    if (daggetVivo() && !Gu.hombres.some((m) => m.dagget)) Gu.tandas.push({ t: DG.sale, dagget: true });
    armar(extras).forEach((h, k) => Gu.tandas.push({ t: DG.sale + 0.5 * (k + 1) + (k < primera ? 0 : DG.tanda), h, rol: k % 2 ? 'rodea' : 'salida' }));
  }
  /** Cada cuadro de la pelea: los que ya tienen que salir, salen por la puerta de la oficina. */
  function salenDeLaOficina(Gu, dt, J) {
    if (!Gu.tandas || !Gu.tandas.length) return;
    for (const s of Gu.tandas) s.t -= dt;
    const ya = Gu.tandas.filter((s) => s.t <= 0);
    if (!ya.length) return;
    Gu.tandas = Gu.tandas.filter((s) => s.t > 0);
    let n = 0;
    for (const s of ya) { if (s.dagget) sacarADagget(Gu, J); else { sacarAlguacil(Gu, s.h, s.rol, J); n++; } }
    if (n) decir(TC.ley.dagget.salen(n), 2.5);
  }
  /** Uno nuevo en la puerta de la oficina, armado como los de guardia. */
  function nuevoEnLaPuerta(Gu, h) {
    const p = Gu.D.puerta, k = Gu.hombres.length;
    return { h, x: p.x, y: p.y, cubre: { x: p.x, y: p.y }, mira: Math.PI / 2, oculto: false, plan: 'vuelve', t: 0, espera: Z.pie.reaccion,
      tiros: 0, balas: ARMAS_GUARDIA[h.arma].cargador, recarga: 0, apunta: 0, fase: 0, camina: false, para: 0,
      caballo: Gu.D.caballos[k % Math.max(1, Gu.D.caballos.length)] || { x: p.x, y: p.y } };
  }
  /** 🎖️ Sale Dagget: "¡Suelta el arma!" —por `avisa` segundos nadie tira y puedes rendirte— y a un reparo lejos de ti. */
  /** (Quién es Dagget: su arma, su vida y su cara —la misma siempre—; y cómo pelea.) */
  function hDeDagget() {
    const DG = LP.dagget, G = guardado();
    if (!G.daggetAspecto) G.daggetAspecto = aspectoSheriff();
    return { arma: DG.arma, vida: DG.vida, i: 99, sheriff: true, nombre: 'Dagget', _aspecto: G.daggetAspecto };
  }
  const conDagget = () => ({ dagget: true, lento: LP.dagget.apunta, punteria: LP.dagget.punteria, rafaga: 1, noCarga: true, cambia: true, distancia: LP.dagget.distancia });
  function sacarADagget(Gu, J) {
    const DG = LP.dagget;
    const m = Object.assign(nuevoEnLaPuerta(Gu, hDeDagget()), conDagget());
    if (J) { const s = reparoCerca(m, J, Gu, { lejos: DG.distancia }); m.cubre = { x: s.x, y: s.y }; m.mira = miraA(m, J.x, J.y); }
    Gu.hombres.push(m);
    audio.play('cock');
    decir(TC.ley.dagget.sale + ' ' + TC.ley.dagget.suelta, 3);
    Gu.tregua = DG.avisa;
    alto = { P: Gu.P, t: DG.avisa, pueblo: true, dagget: true };
  }
  /** 🎖️ Uno de la oficina: `salida`, a cerrar la salida del pueblo más cerca tuyo; `rodea`, por un callejón, de costado. */
  function sacarAlguacil(Gu, h, rol, J) {
    const m = Object.assign(nuevoEnLaPuerta(Gu, h), { rol });
    Gu.hombres.push(m);
    if (!J) return;
    const D = Gu.D, cerca = (lista, x, y, no = []) => lista.filter((p) => !no.includes(p))
      .reduce((a, p) => (!a || Math.hypot(p.x - x, (p.y - y) / PROF) < Math.hypot(a.x - x, (a.y - y) / PROF) ? p : a), null);
    let meta = null;
    if (rol === 'salida') {
      Gu.cerradas = Gu.cerradas || [];
      meta = cerca(D.cierres || [], J.x, J.y, Gu.cerradas);
      if (meta) Gu.cerradas.push(meta);
    } else {
      // (De costado tuyo, a 12 m, del lado que le toca —uno por cada lado—; si hay un callejón cerca de ahí, por el callejón.)
      Gu.lado = -(Gu.lado || 1);
      const dx = J.x - D.puerta.x, dy = (J.y - D.puerta.y) / PROF, l = Math.hypot(dx, dy) || 1;
      const px = J.x + (-dy / l) * Gu.lado * 12 * M, py = J.y + (dx / l) * Gu.lado * 12 * M * PROF;
      const c = cerca(D.callejones || [], px, py);
      meta = c && Math.hypot(c.x - px, (c.y - py) / PROF) < 20 * M ? c : { x: px, y: py };
    }
    if (meta) { const s = reparoCerca({ ...m, x: meta.x, y: meta.y }, J, Gu); m.cubre = { x: s.x, y: s.y }; }
  }
  /** 🎖️ La tregua del aviso: van a sus reparos sin tirar; pasada, a los tiros (si no te rendiste). */
  function treguaDeDagget(Gu, dt, J) {
    Gu.tregua -= dt;
    if (alto && alto.dagget) alto.t = Math.max(0, Gu.tregua);
    for (const m of Gu.hombres) {
      if (m.noqueado > 0) continue;
      if (m.plan === 'vuelve') { if (!andar(m, m.cubre.x, m.cubre.y, Z.pie.corre, dt)) continue; m.plan = 'escondido'; m.t = 0; m.espera = Z.pie.reaccion; }
      m.camina = false; m.oculto = !m.dagget; m.mira = miraA(m, J.x, J.y);
    }
    if (Gu.tregua <= 0) { Gu.tregua = 0; if (alto && alto.dagget) alto = null; decir(TC.ley.fuego, 2); }
  }
  /** 🎖️ Te le acercaste a menos de la mitad de su `distancia`, más un poco: a otro reparo, lejos. */
  function lejosDeTi(m, J, Gu) {
    // 🐛 Pegado a ti, se planta: corriendo a otro reparo te daba la espalda y nunca tiraba *(Santi: "está en Dagget, siempre intenta escapar por más de que literalmente esté pegado a él")*. Si ya iba
    // corriendo, ahí mismo se queda y pelea.
    // 🔁 *(juez de combate: "se planta agachado en campo abierto y no tira")*: plantado, se queda PARADO ahí y te tira
    // (con el arma ya al hombro: sin lo que tarda él —`plantado`—). Con el arma vacía, se agacha a recargar ahí mismo.
    if (dist(m, J) / M < LP.dagget.planta) {
      m.plantado = true;
      if (m.plan === 'vuelve') { m.cubre = { x: m.x, y: m.y }; m.plan = 'escondido'; m.t = 0; m.espera = 0; }
      const rafaga = m.rafaga ?? Z.pie.rafaga;
      if (m.plan === 'escondido' && m.balas > 0 && (!(m.recarga > 0) || m.balas >= rafaga)) {
        const A = ARMAS_GUARDIA[m.h.arma];
        m.plan = 'asomado'; m.meta = { x: m.x, y: m.y }; m.cubre = { x: m.x, y: m.y }; m.oculto = false; m.t = 0; m.tiros = 0; m.recarga = 0;
        m.apunta = Math.max(m.apunta || 0, A.apuntar * Z.pie.apuntar - Z.pie.primerTiro);
      }
      return;
    }
    m.plantado = false;
    // (O si desde ahí no le llega el tiro: a otro.)
    if (m.plan !== 'escondido' || (dist(m, J) / M > m.distancia * 0.6 && (m.sinTiro || 0) < Z.pie.sinTiro)) return;
    m.sinTiro = 0;
    const s = reparoCerca(m, J, Gu, { lejos: m.distancia, evita: m.cubre });
    m.cubre = { x: s.x, y: s.y }; m.plan = 'vuelve'; m.oculto = false;
  }
  /** 🎖️ Cayó Dagget: no salen más, los suyos dejan de avanzar y se van a reparos más lejos. */
  function sinDagget(Gu, J) {
    Gu.sinJefe = true; Gu.tandas = []; Gu.tregua = 0;
    if (alto && alto.dagget) alto = null;
    if (!J) return;
    for (const m of Gu.hombres) {
      m.rol = null; m.noCarga = true;
      const s = reparoCerca(m, J, Gu, { retira: true, evita: m.cubre });
      m.cubre = { x: s.x, y: s.y }; m.plan = 'vuelve'; m.oculto = false;
    }
  }
  /**
   * 🏃 El que quedó lejos, sin tiro desde su esquina (🔁 en la prueba, el de la ronda se escondió a 38 m con el revólver
   * y no se asomó nunca): corre `acerca` metros hacia ti, a la esquina que haya por ahí.
   */
  function acercarse(m, J, Gu) {
    if (m.plan !== 'escondido' || (m.sinTiro || 0) < Z.pie.sinTiro) return;
    const d = dist(m, J) / M;
    if (d <= Z.pie.carga) return;
    const u = Math.min(1, LP.acerca / d), p = { ...m, x: m.x + (J.x - m.x) * u, y: m.y + (J.y - m.y) * u };
    const s = reparoCerca(p, J, Gu, { de: m });
    // (🐛 Sin reparo por ahí, `reparoCerca` devolvía el lugar `p` mismo: un punto a tantos metros en línea recta hacia ti,
    // que desde la oficina del sheriff caía en el pasillo de al lado, del otro lado de la pared —salía por la puerta y
    // quedaba trabado contra la pared—. Sin reparo, se queda donde está.)
    if (s.nada) { m.sinTiro = 0; return; }
    m.sinTiro = 0; m.cubre = { x: s.x, y: s.y }; m.plan = 'vuelve'; m.oculto = false;
  }
  // ── 🍺 ENTRAR A LA SALA (2026-12-03, etapa 5 del pueblo) *(Santi: "El Sheriff nunca entra a la cantina, ni él ni los
  // de Winchester. Si hay uno de escopeta se prioriza ese y sino uno de revólver. Entra uno a ver, si no lo matan rápido,
  // entra otro con él. Si justo aparece el jugador disparando buscan rápidamente una cobertura, sino la hay tiran una
  // ráfaga rapidísima (la de los guardias del tren cuando el jugador está detrás de una puerta)")*. Para cualquier
  // pelea a pie en el pueblo: los de guardia y los cazadores con los suyos (`Q`). Los números, en
  // `CAMPO.ley.pueblo.sala`. Los que no entran siguen como siempre: desde afuera te tiran por la puerta y las ventanas. ──
  const LS = LP && LP.sala;
  /** (Segundos de juego, y cuándo tiraste la última vez.) */
  let horaSala = 0, tiroJames = -1e9;
  /** La sala de world/pueblo.js donde está (x, pies), o null. */
  // (El pueblo se pide una vez por cuadro: `reparoCerca` pregunta por cada reparo.)
  // (🔁 Juez de código: `andar` y la guardia lo pedían por cada hombre en cada cuadro, y la escena lo arma de nuevo cada
  // vez: una vez por cuadro, para todos.)
  let dVez = -1, dSala = null;
  function delPueblo() {
    if (dVez !== horaSala) { dVez = horaSala; dSala = LP && LP.activa ? guardiaDelPueblo() : null; }
    return dSala;
  }
  const salaEn = (x, y) => {
    const D = delPueblo();
    return D && D.salaDe ? D.salaDe(x, y) : null;
  };
  // (Y con balas: no entra a ver con el arma vacía o recargando.)
  // (🚧 Con el cerco, sólo los de la patrulla que se bajaron —o, sin patrulla, pasada la espera, los de los puestos—.)
  const puedeEntrar = (m, Q) => !m.dagget && !m.h.sheriff && !LS.nunca.includes(m.h.arma) && !(m.noqueado > 0) && !m.asalto && m.balas > 0 && !(m.recarga > 0)
    && (!Q.cerco || m.deJinete || Q.cerco.entranTodos);
  /** Si hay gente del pueblo en la sala `e`. */
  // (🔁 Juez: con `civilesEn`, toda la gente de la sala —también la tirada en el piso y la escondida—: la ley no
  // tira dinamita sobre un herido.)
  const hayCiviles = (e) => !!e && (civilesEn || gente)().some((v) => salaEn(v.x, v.y) === e);
  /** (Tus pies: `J.y` es el suelo de la escena, 7 más arriba que los pies con que se miden las salas.) */
  const salaDeJames = (J) => salaEn(J.x, J.y + 7);
  const conEscopeta = (m) => m.h.arma === 'escopeta' || m.h.arma === 'recortada';
  /** Si te tiene a la vista y a tiro (ninguna pared ni mueble en el medio). */
  const teTiene = (m, J) => { const c = m.y - Z.pie.pecho * M; return !tapa(J, m.x, c) && Math.hypot(J.x - m.x, (J.pecho - c) / PROF) <= alcanceDe(m.h.arma); };
  /**
   * Cada cuadro de una pelea a pie: si estás en una sala, de a uno entran (el de escopeta primero); si a los `segundo`
   * segundos sigue vivo, otro con él. Si te vas de la sala, los de adentro salen a cubrirse afuera.
   */
  function asaltarSala(Q, J, dt) {
    const e = LS && LS.activa && !yo().caido ? salaDeJames(J) : null;
    if (!e) { if (Q.sala) dejarSala(Q, J); return; }
    if (!Q.sala || Q.sala.e !== e) {
      dejarSala(Q, J);
      Q.sala = { e, espera: LS.primero, n: 0 };
      // (El que venía corriendo hacia ti se queda afuera: a un reparo.)
      for (const m of Q.hombres) if (m.plan === 'carga') { const s = reparoCerca(m, J, Q); m.cubre = { x: s.x, y: s.y }; m.plan = 'vuelve'; }
    }
    const A = Q.sala, dentro = Q.hombres.filter((m) => m.asalto);
    // (Cayó uno de los que entraron: los de afuera esperan `reintenta` segundos antes de mandar a otro.)
    if (dentro.length < A.n) A.espera = LS.reintenta;
    A.n = dentro.length;
    if (A.espera > 0) { A.espera -= dt; return; }
    // (El tiempo del primero cuenta desde que está adentro, no desde que salió para la puerta.)
    if (dentro.length >= 2 || (dentro.length === 1 && (dentro[0].asalto.fase !== 'adentro' || dentro[0].asalto.t < LS.segundo))) return;
    const m = Q.hombres.filter((q) => puedeEntrar(q, Q)).sort((a, b) => (conEscopeta(b) ? 1 : 0) - (conEscopeta(a) ? 1 : 0) || dist(a, J) - dist(b, J))[0];
    if (!m) return;
    if (m.puesto) { m.puesto.m = null; m.puesto = null; }
    m.asalto = { fase: 'entra', t: 0, reacciono: horaSala }; m.plan = 'entra'; m.oculto = false; m.mata = null; m.rafagaSala = null;
    A.n++;
  }
  /** Saliste de la sala (o caíste): los que estaban adentro vuelven a pelear desde afuera. */
  function dejarSala(Q, J) {
    Q.sala = null;
    for (const m of Q.hombres) {
      if (!m.asalto) continue;
      m.asalto = null; m.rafagaSala = null;
      // (🏰 Fuera de su oficina, Dagget vuelve a ser el de siempre: lento para apuntar.)
      if (m.preparado) { m.preparado = false; m.lento = LP.dagget.apunta; }
      const s = J ? reparoCerca(m, J, Q) : m;
      m.cubre = { x: s.x, y: s.y }; m.plan = 'vuelve'; m.oculto = false;
    }
  }
  /** El que entra: hasta la puerta y adentro; ya adentro, pelea como siempre, salvo cuando aparece tirando. */
  function enLaSala(m, J, dt, Q) {
    const S = m.asalto, e = Q.sala && Q.sala.e;
    S.t += dt;
    if (m.aturdido > 0) { m.aturdido -= dt; m.camina = false; return; }
    if (aQuemarropa(m, J, dt, Q)) return;
    if (m.rafagaSala) { rafagaSala(m, J, dt, Q); return; }
    if (S.fase === 'entra') {
      // (`andar` ya pasa por la puerta. Si algo lo trabó —`tarda` segundos sin avanzar un metro—, lo deja: vuelve a
      // cubrirse afuera. 🔁 Antes contaba el tiempo entero: desde la oficina del sheriff son 47 m, y no llegaba.)
      if (salaEn(m.x, m.y) !== e) {
        if (!S.desde || dist(m, S.desde) > M) { S.desde = { x: m.x, y: m.y }; S.quieto = 0; }
        if ((S.quieto += dt) > LS.tarda) { m.asalto = null; const s = reparoCerca(m, J, Q); m.cubre = { x: s.x, y: s.y }; m.plan = 'vuelve'; return; }
        andar(m, J.x, J.y, Z.pie.corre, dt);
        return;
      }
      S.fase = 'adentro'; S.t = 0;
      // (Entra a ver: si te tiene a la vista, reacciona ya; si no, a un reparo de la sala, y desde ahí se asoma.)
      if (teTiene(m, J)) { reaccionar(m, J, Q); return; }
      const s = reparoCerca(m, J, Q); m.cubre = { x: s.x, y: s.y }; m.plan = 'vuelve';
      return;
    }
    // (Le tiraste recién, está a la vista —no agachado detrás de algo ni corriendo a cubrirse— y te ve: reacciona.)
    // (🏰 Dagget, en su oficina, no se desespera: no sale corriendo ni tira la ráfaga a lo loco —sigue asomándose a
    // apuntar desde el escritorio—.)
    if (!m.dagget && tiroJames > S.reacciono && horaSala - tiroJames < LS.reaccion && !m.oculto && m.plan !== 'vuelve' && teTiene(m, J)) { reaccionar(m, J, Q); return; }
    tirarAPie(m, J, dt, Q);
  }
  /** Apareciste tirando: un reparo de la sala a `reparo` metros, corriendo; si no hay, la ráfaga. */
  function reaccionar(m, J, Q) {
    m.asalto.reacciono = horaSala;
    const s = reparoCerca(m, J, Q, { salto: LS.reparo });
    // (🐛 Ya parado en su reparo, el más cerca es ése mismo: eso no es "no hay" —se agacha ahí—.)
    if (!s.nada) { m.cubre = { x: s.x, y: s.y }; m.plan = 'vuelve'; m.oculto = false; return; }
    const A = ARMAS_GUARDIA[m.h.arma];
    // (🚧 Con gente del pueblo adentro, más corta y más lenta —ver `rafagaSala`—.)
    const civ = LC && hayCiviles(Q.sala && Q.sala.e);
    m.rafagaSala = { quedan: Math.min(m.balas, A.rafagaPanico ?? LS.rafaga, civ ? LC.civiles.rafaga : Infinity), t: civ ? LC.civiles.apunta : LS.apunta, civ };
    m.plan = 'rafaga'; m.recarga = 0;
    audio.play('cock');
  }
  /** 💥 La ráfaga: parado, una bala detrás de la otra al ritmo de su arma, sucias; después, a cubrirse. */
  function rafagaSala(m, J, dt, Q) {
    const R = m.rafagaSala, A = ARMAS_GUARDIA[m.h.arma], c = { x: m.x, y: m.y - Z.pie.pecho * M };
    m.camina = false; m.oculto = false;
    m.mira = Math.atan2(J.pecho - c.y, J.x - c.x);
    if ((R.t -= dt) > 0) return;
    // (Como los del tren: el compañero —y acá, la gente— se mira tiro a tiro; ese tiro no sale, la ráfaga sigue.)
    if (m.balas > 0 && !alguienEnElTiro(m, J, Q)) { m.balas -= 1; soltar(c, m.mira, m.h.arma, { aPie: true, punteria: R.civ ? LC.civiles.punteria : LS.punteria, pies: { x: m.x, y: m.y } }); }
    R.quedan -= 1;
    R.t = R.civ ? LC.civiles.pausa : Math.max(0.12, A.rafagaPausa || 0);
    if (R.quedan > 0 && m.balas > 0) return;
    m.rafagaSala = null;
    const s = reparoCerca(m, J, Q); m.cubre = { x: s.x, y: s.y }; m.plan = 'vuelve';
  }
  /** Si hay un vecino (o uno de los suyos) a menos de `linea` metros de la línea de su tiro hasta ti. */
  function alguienEnElTiro(m, J, Q) {
    if (!LS) return false;
    const ax = m.x, ay = m.y / PROF, bx = J.x - ax, by = J.y / PROF - ay, l2 = bx * bx + by * by || 1, lim = LS.linea * M;
    const cruza = (p) => {
      const u = ((p.x - ax) * bx + (p.y / PROF - ay) * by) / l2;
      return u > 0 && u < 1 && Math.hypot(ax + bx * u - p.x, ay + by * u - p.y / PROF) < lim;
    };
    return gente().some(cruza) || (!!Q && Q.hombres.some((o) => o !== m && !(o.noqueado > 0) && cruza(o)));
  }
  // ── 🚧 EL CERCO (2026-12-03) *(Santi: "deberían rodear el edificio, poné que en el pueblo hayan 5 alguaciles incluyendo al sheriff. Tres se quedan en la puerta principal, cada uno pone en su mira a un orificio (puerta, y dos ventanas), cuando ven movimiento dentro automáticamente empiezan a disparar, con puntería sucia y gatillo veloz. Los otros dos tienen en la mira la puerta de atrás. Si no hay movimiento esperan a que vengan los tres jinetes, se bajan y de ahí van entrando. Si hay civiles dentro, los alguaciles son más precavidos con las ráfagas")*. Los de guardia y los de la oficina rodean la sala; la patrulla llega a
  // caballo, se baja y entra. Los números, en `CAMPO.ley.pueblo.cerco`. (Sólo con los del pueblo: los cazadores siguen
  // con `asaltarSala` solo.) ──
  const LC = LP && LP.cerco;
  const armaLarga = (m) => !!m.dagget || m.h.arma === 'winchester';
  /** Los puestos de la sala `e`, en orden: la puerta, las ventanas y los dos de atrás. `mx`, `my`: adónde apunta. */
  function puestosDe(e) {
    const out = [], fondoY = e.frente - e.hondo, dF = LC.frente * M * PROF, dA = LC.atras * M * PROF;
    // (Si ahí no se puede parar —un barril, el palenque, la casa de enfrente—, un poco más cerca o más lejos.)
    const poner = (tipo, x, y, paso, mx, my) => {
      for (const k of [0, -1, 1, -2, 2, -3, 3, -4]) if (pisa(x, y + k * paso)) { out.push({ tipo, x, y: y + k * paso, mx, my, m: null }); return; }
    };
    for (const hx of e.huecos) poner('puerta', hx, e.frente + dF, 0.5 * M * PROF, hx, e.frente - 14);
    for (const vx of e.vidrios) poner('ventana', vx, e.frente + dF, 0.5 * M * PROF, vx, e.frente - 14);
    for (const hx of e.huecosAtras) for (const lado of [-1, 1]) poner('atras', hx + lado * LC.lado * M, fondoY - dA, -0.25 * M * PROF, hx, fondoY - 8);
    return out;
  }
  /** Cada cuadro de la pelea de los del pueblo: si estás en una sala, el cerco; si saliste, se levanta. */
  function cercar(Gu, J, dt) {
    const e = LC && LC.activa && !yo().caido ? salaDeJames(J) : null;
    if (!e) { if (Gu.cerco) levantarCerco(Gu, J); return; }
    if (!Gu.cerco || Gu.cerco.e !== e) { levantarCerco(Gu, J); Gu.cerco = armarCerco(Gu, e); }
    const K = Gu.cerco;
    K.civiles = hayCiviles(e);
    if (K.llegan > 0 && (K.llegan -= dt) <= 0) sacarJinetes(K, Gu);
    moverJinetes(Gu, K, J, dt);
    if (K.espera > 0 && (K.espera -= dt) <= 0) K.entranTodos = true;
    repartirPuestos(Gu, K);
    dinamitaCerco(Gu, K, J, dt);
  }
  /** Se arma: los puestos y la patrulla (de la oficina, o la que andaba afuera; si no hay, la espera). */
  function armarCerco(Gu, e) {
    const K = { e, puestos: puestosDe(e), jinetes: [], hs: [], llegan: 0, desde: null, espera: 0, entranTodos: false, bajaron: false, civiles: false };
    const P = Gu.P, D = Gu.D, frente = { x: e.x, y: e.frente };
    // (🔁 La que está en la oficina sale a pie —está en el mismo pueblo— *(Santi: "la patrulla cuando viene al pueblo viene bugueada, como que su caballo se mueve rapidísimo. Además, si yo estoy en el pueblo no tiene sentido que vengan a caballo si están dentro del pueblo estos tipos")*.)
    // (🐛 *juez de coherencia*: una sola vez por día —`enCerco`—. Si no, cada vez que volvías a entrar salían tres
    // nuevos: un tiroteo sin fin, y fama y recompensa para juntar.)
    // (⚖️ Si la sala es la oficina misma —estás adentro—, no salen de ahí: llegan por la calle, de la salida más cerca.)
    const deLaCalle = () => (D.cierres || []).reduce((a, c) => (!a || dist(c, frente) < dist(a, frente) ? c : a), null) || D.puerta;
    const oficina = D.oficina && D.oficina.length && salaEn(D.oficina[0].x, D.oficina[0].y) === e;
    if (P.estado === 'pueblo' && P.enCerco !== hoy()) { K.hs = armar(LC.jinetes); K.desde = oficina ? deLaCalle() : D.puerta; K.llegan = LC.salen; K.aPie = true; }
    else if (afuera(P) && !P.camp && P.hombres.length) {
      // (La que te buscaba por el campo vuelve: deja de andar allá y entra por la entrada del pueblo más cerca.)
      K.hs = P.hombres.map((h) => ({ ...h }));
      delete vivos[P.pueblo]; P.estado = 'pueblo'; P.hombres = [];
      K.desde = (D.cierres || []).reduce((a, c) => (!a || dist(c, frente) < dist(a, frente) ? c : a), null) || D.puerta;
      K.llegan = LC.vuelven;
    } else K.espera = LC.sinJinetes;
    decir(TC.ley.cerco.rodean, 3.5);
    return K;
  }
  /** A cada puesto vacío, uno libre: los de arma larga adelante, los de revólver atrás (si no hay de lo suyo, a cualquiera). */
  function repartirPuestos(Gu, K) {
    for (const p of K.puestos) if (p.m && (!Gu.hombres.includes(p.m) || p.m.puesto !== p)) p.m = null;
    // (Los de la patrulla que van a entrar no hacen guardia.)
    const libres = Gu.hombres.filter((m) => !m.puesto && !m.asalto && !(m.noqueado > 0) && !(m.deJinete && !LS.nunca.includes(m.h.arma)));
    for (const m of libres) {
      // (Si un puesto de adelante lo tiene uno de revólver y hay lugar atrás, éste se va atrás y le deja el suyo.)
      if (armaLarga(m) && !K.puestos.some((q) => !q.m && q.tipo !== 'atras')) {
        const corto = K.puestos.find((q) => q.m && q.tipo !== 'atras' && !armaLarga(q.m)), atras = K.puestos.find((q) => !q.m && q.tipo === 'atras');
        if (corto && atras) { const o = corto.m; atras.m = o; o.puesto = atras; o.disparo = false; o.vigia = 0; corto.m = null; }
      }
      const suyo = armaLarga(m) ? (q) => q.tipo !== 'atras' : (q) => q.tipo === 'atras';
      const p = K.puestos.find((q) => !q.m && suyo(q)) || K.puestos.find((q) => !q.m);
      if (!p) break;
      p.m = m; m.puesto = p; m.plan = 'puesto'; m.oculto = false; m.vigia = 0; m.disparo = false; m.rol = null;
    }
  }
  /**
   * 🎯 En su puesto, mirando su hueco: si te ve, tira enseguida (`gatillo`) y sigue al ritmo de su arma, sucio; con
   * gente del pueblo adentro, despacio y limpio (`civiles`). Sin balas, recarga agachado ahí mismo.
   */
  function vigia(m, J, dt, Gu) {
    const p = m.puesto, A = ARMAS_GUARDIA[m.h.arma], K = Gu.cerco;
    if (m.aturdido > 0) { m.aturdido -= dt; m.camina = false; return; }
    // (🧨 El que tiene el cartucho prendido en la mano: parado, a la vista, mirándote —ver `dinamitaCerco`—.)
    if (m.prende != null) { m.oculto = false; m.camina = false; return; }
    if (aQuemarropa(m, J, dt, Gu)) return;
    if (m.recarga > 0) { m.recarga -= dt; if (m.recarga <= 0) m.balas = A.cargador; }
    // (🔁 *juez de combate*: los tres de adelante te tiraban en el mismo cuadro, a 0,2 s; ahora cada uno un poco después
    // que el otro —`escalon`—, y el primero, con el aviso del tren.)
    const orden = K ? K.puestos.indexOf(p) % 3 : 0;
    if (dist(m, p) > 0.3 * M) { andar(m, p.x, p.y, Z.pie.corre, dt); m.oculto = false; m.disparo = false; m.vigia = 0; return; }
    m.camina = false;
    const c = { x: m.x, y: m.y - Z.pie.pecho * M };
    if (m.balas <= 0 && !(m.recarga > 0)) m.recarga = A.recarga;
    if (m.recarga > 0) { m.oculto = true; return; }
    m.oculto = false;
    if (!teTiene(m, J)) { m.mira = Math.atan2(p.my - c.y, p.mx - c.x); m.disparo = false; m.vigia = 0; return; }
    // (🔊 Te tomó en la mira: el martillo se oye —el aviso—.)
    if (!m.disparo && m.vigia === 0) audio.play('cock');
    m.mira = Math.atan2(J.pecho - c.y, J.x - c.x);
    const C = K && K.civiles ? LC.civiles : null;
    m.vigia += dt;
    // (🎖️ Dagget tarda lo suyo en el primero, y tira con su puntería.)
    const espera = m.disparo ? (C ? C.pausa : Math.max(0.12, A.rafagaPausa || 0)) : (C ? C.apunta : LC.gatillo + orden * LC.escalon) * (m.lento || 1);
    if (m.vigia < espera || alguienEnElTiro(m, J, Gu)) return;
    m.vigia = 0; m.disparo = true; m.balas -= 1;
    soltar(c, m.mira, m.h.arma, { aPie: true, punteria: m.punteria ?? (C ? C.punteria : LC.punteria), pies: { x: m.x, y: m.y } });
  }
  /** 🐎 Salen los de la patrulla, uno detrás del otro, hacia el costado de la sala. */
  function sacarJinetes(K, Gu) {
    const e = K.e;
    // (🏃 Los de la oficina: salen por su puerta, corriendo, como los que salen con Dagget.)
    if (K.aPie) {
      const J = james();
      // (⚖️ Si estás en la oficina, vienen corriendo por la calle desde `K.desde` —ver `armarCerco`—, uno detrás del otro.)
      const calle = K.desde && K.desde !== Gu.D.puerta;
      for (const [k, h] of K.hs.entries()) {
        const m = Object.assign(nuevoEnLaPuerta(Gu, h), { deJinete: true });
        if (calle) { m.x = K.desde.x + k * 1.5 * M; m.y = K.desde.y + k * 0.4 * M * PROF; m.cubre = { x: m.x, y: m.y }; }
        if (J) { const s = reparoCerca(m, J, Gu); m.cubre = { x: s.x, y: s.y }; }
        Gu.hombres.push(m);
      }
      if (K.hs.length) { decir(calle ? TC.ley.cerco.lleganCalle : TC.ley.cerco.salen, 3); Gu.P.enCerco = hoy(); }
      K.hs = []; K.bajaron = true;
      return;
    }
    K.hs.forEach((h, k) => {
      let mx = e.x - e.ancho / 2 - (k + 1) * LC.entre * M, my = e.frente + LC.bajan * M * PROF;
      for (let i = 0; i < 6 && !pisa(mx, my); i++) my += 0.5 * M * PROF;
      K.jinetes.push({ h, x: K.desde.x - k * 2 * M, y: K.desde.y + k * 0.5 * M * PROF, rumbo: 0, vel: 0, gallop: 0, pose: 0, mira: 0, fase: 0, camina: false, meta: { x: mx, y: my } });
    });
    K.hs = [];
  }
  function moverJinetes(Gu, K, J, dt) {
    for (const j of [...K.jinetes]) {
      // 🐛 La zancada se contaba con la distancia y no con el tiempo: las patas iban rapidísimo *(Santi: "la patrulla cuando viene al pueblo viene bugueada, como que su caballo se mueve rapidísimo. Además, si yo estoy en el pueblo no tiene sentido que vengan a caballo si están dentro del pueblo estos tipos")*. Ahora,
      // como los demás jinetes de la ley (`j.gallop += dt * vel / galope`), y a la velocidad de los alguaciles.
      const x0 = j.x, y0 = j.y, llego = andar(j, j.meta.x, j.meta.y, L.alguaciles.velocidad * galope / M, dt, true);
      const d = Math.hypot(j.x - x0, (j.y - y0) / PROF);
      j.vel = dt > 0 ? d / dt : 0; j.gallop += dt * (j.vel / galope);
      if (d > 0.01) j.rumbo = Math.atan2((j.y - y0) / PROF, j.x - x0);
      { const crudo = Math.sin(j.rumbo) * 4; if (Math.abs(crudo - j.pose) > 0.8) j.pose = Math.max(-4, Math.min(4, Math.round(crudo))); }
      if (llego) bajarJinete(Gu, K, j, J);
    }
  }
  /** Se baja: el caballo queda ahí, ensillado; él, a pie, a un reparo, y de ahí a entrar (o a un puesto, el de Winchester). */
  function bajarJinete(Gu, K, j, J) {
    K.jinetes = K.jinetes.filter((q) => q !== j);
    const c = { x: j.x, y: j.y }, x = pisa(j.x + 1.5 * M, j.y) ? j.x + 1.5 * M : j.x;
    Gu.caballos.push(c);
    const m = { h: j.h, x, y: j.y, cubre: { x, y: j.y }, mira: 0, oculto: false, plan: 'vuelve', t: 0, espera: Z.pie.reaccion, tiros: 0,
      balas: ARMAS_GUARDIA[j.h.arma].cargador, recarga: 0, apunta: 0, fase: 0, camina: false, para: 0, caballo: c, deJinete: true };
    if (J) { const s = reparoCerca(m, J, Gu); m.cubre = { x: s.x, y: s.y }; }
    Gu.hombres.push(m);
    if (!K.bajaron) { K.bajaron = true; decir(TC.ley.cerco.llegan, 3); }
  }
  /** Saliste de la sala: los de los puestos vuelven a pelear como siempre; los que venían a caballo, se bajan ahí. */
  function levantarCerco(Gu, J) {
    const K = Gu.cerco;
    if (!K) return;
    // (🧨 El que tenía el cartucho prendido: lo tira igual, hacia donde estabas.)
    if (K.tirador && K.tirador.prende != null) { const t = K.tirador; if (tirarDinamita && J) tirarDinamita({ x: t.x, y: t.y }, { x: J.x, y: J.y + 7 }, mechaCartucho - t.prende); t.prende = null; K.tirador = null; }
    K.bajaron = true;
    for (const j of [...K.jinetes]) bajarJinete(Gu, K, j, J);
    for (const m of Gu.hombres) if (m.puesto) {
      m.puesto = null; m.plan = 'vuelve'; m.oculto = false;
      if (J) { const s = reparoCerca(m, J, Gu); m.cubre = { x: s.x, y: s.y }; }
    }
    Gu.cerco = null;
  }
  /** 🐎 Montaron: la patrulla del pueblo sale detrás de ti con ellos, como la de siempre. */
  function montarGuardia(Gu) {
    // (🎖️ Dagget no sale a perseguirte: se queda en el pueblo —vuelve a la oficina—. Los demás, sí.)
    // (🐛 Juez de código: ni el ayudante de la oficina —si no, perseguía y a la vez seguía en su lugar—.)
    Gu.hombres = Gu.hombres.filter((m) => !m.dagget && !m.oficina);
    if (!Gu.hombres.length) { soltarGuardia(); return; }
    const P = Gu.P, J = james(), c0 = Gu.hombres[0].caballo;
    Gu.hombres.forEach((m, i) => { m.h.i = i; });
    P.hombres = Gu.hombres.map((m) => m.h);
    P.x = c0.x; P.y = c0.y;
    P.rumbo = J ? Math.atan2((J.y - P.y) / PROF, J.x - P.x) : 0;
    Object.assign(P, { estado: 'persigue', caza: true, corta: false, meta: { x: P.x, y: P.y }, centro: { x: P.x, y: P.y }, espera: 0, pista: null, desdeN: null, hasta: sinPistas(P), salieron: true, camp: null });
    soltarGuardia();
    const V = armarVivos(P);
    V.jinetes.forEach((j) => { const m = Gu.hombres.find((q) => q.h === j.h); if (m) { j.x = m.caballo.x; j.y = m.caballo.y; } j.rumbo = P.rumbo; });
    empezarPelea(P, V);
    if (Gu.ultimo) V.ultimo = Gu.ultimo;
  }
  /** Le pegaste a uno: pelean todos (a un alguacil no se le tira); muerto, lo de matar a un alguacil. */
  function herirGuardia(Gu, m, puntos) {
    m.h.vida -= puntos;
    // (🐛 Juez: si fue la dinamita de otro, no se ponen a pelear contigo.)
    if (!ajena && (calmos(Gu) || Gu.modo === 'alto' || Gu.modo === 'multa')) { if (Gu.modo !== 'alto') decir(TC.ley.fuego, 2); multa = null; peleaGuardia(Gu); }
    if (m.h.vida <= 0) { morirGuardia(Gu, m); return; }
    m.herido = Z.pie.herido;
  }
  function morirGuardia(Gu, m) {
    const P = Gu.P, Gm = g(), K = L.cuentas;
    if (m.dagget) { morirDagget(Gu, m); return; }
    Gu.hombres = Gu.hombres.filter((o) => o !== m);
    if (m.oficina) P.bajasOficina = { n: bajasOficina(P) + 1, vuelve: hoy() + L.alguaciles.reponen };
    else P.bajas = P.bajas && hoy() < P.bajas.vuelve ? { n: P.bajas.n + 1, vuelve: P.bajas.vuelve } : { n: 1, vuelve: hoy() + L.alguaciles.reponen };
    P.muertos = (P.muertos || []).filter((q) => q.dia >= hoy() - 1);
    P.muertos.push({ x: m.x, y: m.y, espejo: Math.cos(m.mira) < 0, aspecto: aspecto(m.h, P), tipo: tipoDe(m.h), azul: esAzul(P), pose: 0, dia: hoy(), aPie: true });
    // (En el pueblo siempre te ve alguien: la recompensa y la fama, en el acto.)
    if (!ajena) { Gm.bounty = (Gm.bounty || 0) + K.recompensa; subirFama(Gm, K.fama, { conRecompensa: false }); }
    let texto = ajena ? '' : TC.ley.mataste(TC.carreta.cuentas({ recompensa: K.recompensa, fama: K.fama, honor: 0, testigo: true }));
    if (!Gu.hombres.length) {
      // (Muertos los de guardia: el pueblo arma una partida —sale la patrulla, o vuelve la que andaba afuera—.)
      soltarGuardia();
      if (!ajena) crimen(m.x, m.y, { testigo: true, yaAvisaron: true });
      texto += ' ' + TC.ley.partida(nombreDe(P.pueblo));
    }
    if (texto.trim()) decir(texto.trim(), 4.5);
  }
  // ── 🔫 EL JINETE DE PASO QUE NO SE DEJA ROBAR (2026-12-02) *(Santi aprobó: "1 de cada 4 no levanta las manos y saca
  // el arma")*: le apuntaste y en vez de rendirse sacó el revólver. Pelea a pie como un alguacil del pueblo (`tirarAPie`:
  // corre a una esquina, se asoma y tira), con 100 de vida y el daño por zonas. Si te alejas más de `Z.pie.monta`
  // metros, lo deja: vuelve a ser un jinete (world/vecinos.js) y se va. `o`: { x, y, aspecto, alTirar(x, y),
  // alMorir(m), seVa(m) } —lo de la gente del pueblo: su tiro asusta a los vecinos; muerto, es un civil muerto—. ──
  let sueltos = [];
  // (🔫 2026-12-03, los de la cantina que pelean —world/vecinos.js—: `o.arma`, la suya; `o.sala`, la sala donde pelea
  // —se cubre ahí adentro y no sale a buscarte—; `o.punteria`, cuántas veces peor que un alguacil; `o.barra`, el
  // cantinero —ver `escopetaDeBarra`—; `o.teApunta(m)`; `o.olvidan`: segundos sin ti en la sala hasta que lo deja.)
  function pistolero(o) {
    const arma = o.arma || 'revolver';
    const m = { h: { arma, vida: o.vida ?? 100 }, x: o.x, y: o.y, cubre: { x: o.x, y: o.y }, mira: 0, oculto: !!o.barra, plan: o.barra ? 'abajo' : 'vuelve', t: 0,
      espera: Z.pie.reaccion, tiros: 0, balas: ARMAS_GUARDIA[arma].cargador, recarga: 0, apunta: 0, fase: 0, camina: false, o,
      enSala: o.sala || null, noCarga: !!o.sala, barra: o.barra || null, evita: o.evita || null,
      punteria: o.punteria ? (Z.pie.punteria[arma] ?? 0.06) * o.punteria : undefined };
    // (🍺 Los de la misma sala, un grupo: no se esconden dos en el mismo reparo ni se tiran a través del otro. 🐛 Cada
    // uno en el suyo, dos del póker terminaron en el mismo lugar.)
    const mismo = o.sala && sueltos.find((q) => q.enSala === o.sala);
    if (mismo) { m.Q = mismo.Q; m.Q.hombres.push(m); } else m.Q = { hombres: [m] };
    const J = james();
    if (J && !m.barra) { const s = reparoCerca(m, J, m.Q); m.cubre = { x: s.x, y: s.y }; }
    sueltos.push(m);
    return m;
  }
  function actualizarSueltos(dt) {
    if (!sueltos.length) return;
    const J = james();
    for (const m of [...sueltos]) {
      if (!J || dist(m, J) / M > Z.pie.monta) { sueltos = sueltos.filter((q) => q !== m); m.Q.hombres = m.Q.hombres.filter((q) => q !== m); m.o.seVa(m); continue; }
      // (🍺 El de la cantina: si saliste de su sala y no vuelves en `olvidan` segundos, lo deja.)
      if (m.enSala) {
        // (🔁 Juez: sólo cuenta mientras no te ve —parado en la puerta o en la ventana, te sigue tirando—.)
        m.fuera = salaDeJames(J) === m.enSala || paredEntre(m.x, m.y, J.x, J.y + 7) === null ? 0 : (m.fuera || 0) + dt;
        if (m.fuera > (m.o.olvidan || 8)) { sueltos = sueltos.filter((q) => q !== m); m.Q.hombres = m.Q.hombres.filter((q) => q !== m); m.o.seVa(m); continue; }
      }
      if (escapar(m, dt)) continue;
      const antes = m.balas;
      if (m.barra) escopetaDeBarra(m, J, dt); else tirarAPie(m, J, dt, m.Q);
      if (m.balas < antes) m.o.alTirar(m.x, m.y);
    }
  }
  /**
   * 🧨 SE ALEJAN DEL CARTUCHO QUE VEN *(Santi: "dejaste de lado la dinamita. Haz todo su sistema también")*: uno prendido cerca —a menos de lo que lastima, más
   * un metro— y sin pared en el medio: deja lo que estaba haciendo y corre lejos de él; cuando estalla (o ya no lo ve),
   * vuelve a lo suyo. True mientras corre.
   */
  function escapar(m, dt) {
    // (🔁 2026-12-04: el que ya escapa sigue hasta que estalle, aunque una pared se lo tape: si no, volvía a asomarse
    // y escapaba de nuevo, ida y vuelta.)
    const c = cartuchoDe(cartuchos(), m, radioCartucho, M, PROF, paredEntre);
    if (!c) {
      olvidar(m);
      if (!m.escape) return false;
      // (Pasó: el cantinero se agacha donde quedó; los demás, a su reparo —o a su puesto—.)
      m.escape = null; m.t = 0; m.oculto = false;
      if (m.barra) { m.plan = 'abajo'; m.espera = 1; } else { m.plan = 'vuelve'; m.asalto = null; }
      return false;
    }
    // (🔁 2026-12-04, Santi: "seguí con lo de huír del cartucho". Antes, al instante y derecho para el otro lado aunque
    // ahí hubiera una pared o tuviera que pasar al lado. Ahora world/huida.js: tarda en darse cuenta; detrás de una
    // pared, o lejos, sin acercarse y llegando antes de la mecha; si no, al piso —`oculto`: agachado, para la explosión—.)
    // (Ocupado: apuntándote o tirando a la vista.)
    if (!reacciona(m, dt, 'ley', false, c, m.apunta > 0 || !m.oculto, paredEntre, PROF, M)) return false;
    m.rafagaSala = null; m.manoT = 0; m.apunta = 0;
    const r = pasoDeEscape(m, c, dt, { radio: radioCartucho, M, PROF, pisa, paredEntre, vel: huida().corre, mover: (q, x, y, t) => andar(q, x, y, huida().corre, t) });
    m.oculto = r === 'agachado';
    if (r !== 'corre') m.camina = false;
    return true;
  }
  /**
   * 🧨 LA LEY TIRA DINAMITA POR LA VENTANA (2026-12-03) *(Santi: "la ley tira dinamita por la ventana si estás
   * atrincherado"; eligió "sólo sin civiles")*: con el cerco armado, tú `espera` segundos en la sala y ningún vecino
   * adentro (los que te tiran no cuentan: ésos pelean), uno de los de adelante grita, prende un cartucho y lo tiene a la
   * vista `prende` segundos —la mecha corre—; después lo tira por su hueco hacia ti (si desde ahí hay pared en el medio,
   * adentro, detrás del hueco). Si lo matas o lo tumbas con el cartucho prendido, se le cae a los pies.
   */
  // (🔁 Juez: las que tiró hoy la ley de ese pueblo, en la patrulla: entrar y salir de la sala no lo reinicia.)
  const tiradasHoy = (P) => (P.dinamitaHoy && P.dinamitaHoy.dia === hoy() ? P.dinamitaHoy.n : 0);
  function contarTirada(Gu, K) {
    Gu.P.dinamitaHoy = { dia: hoy(), n: tiradasHoy(Gu.P) + 1 };
    K.tirador = null; K.proxima = LC.dinamita.cada;
  }
  function dinamitaCerco(Gu, K, J, dt) {
    const LD = LC.dinamita;
    if (!LD || !tirarDinamita) return;
    // (🐛 Juez de coherencia: con Dagget y el ayudante peleando en la oficina, tiraban el cartucho sobre los suyos. Con
    // uno de la ley adentro, nadie prende.)
    if (!K.tirador && Gu.hombres.some((m) => m.asalto && !(m.noqueado > 0))) return;
    const t = K.tirador;
    if (t) {
      const mecha = mechaCartucho - t.prende;
      // (🐛 Juez: entró un civil con el cartucho ya prendido: no lo tira adentro, lo tira para la calle.)
      if (K.civiles && Gu.hombres.includes(t)) {
        tirarDinamita({ x: t.x, y: t.y }, { x: t.x, y: t.y + LD.lejos * M * PROF }, mecha);
        t.prende = null; contarTirada(Gu, K);
        return;
      }
      if (!Gu.hombres.includes(t) || t.aturdido > 0 || t.noqueado > 0) {
        tirarDinamita({ x: t.x, y: t.y }, { x: t.x + 1, y: t.y + 1 }, mecha);
        t.prende = null; contarTirada(Gu, K);
        return;
      }
      t.prende += dt;
      t.mira = Math.atan2(J.y + 7 - t.y, J.x - t.x);
      if (t.prende < LD.prende) return;
      const p = t.puesto;
      let meta = paredEntre(t.x, t.y, J.x, J.y + 7) === null || !p ? { x: J.x, y: J.y + 7 } : { x: p.mx, y: K.e.frente - 20 };
      // (🔁 Juez de realismo: no te la clava en las botas: un error de `error` veces la distancia, para cualquier lado. Si
      // con el error queda pared en el medio, al medio de su hueco.)
      const d = Math.hypot(meta.x - t.x, (meta.y - t.y) / PROF), a = azar(0, 2 * Math.PI), e = d * (LD.error || 0) * Math.random();
      const errada = { x: meta.x + Math.cos(a) * e, y: meta.y + Math.sin(a) * e * PROF };
      if (paredEntre(t.x, t.y, errada.x, errada.y) === null) meta = errada;
      else if (p && paredEntre(t.x, t.y, meta.x, meta.y) !== null) meta = { x: p.mx, y: K.e.frente - 20 };
      tirarDinamita({ x: t.x, y: t.y }, meta, mecha);
      t.prende = null; contarTirada(Gu, K);
      return;
    }
    if (K.civiles || !salaDeJames(J)) { K.adentro = 0; return; }
    K.adentro = (K.adentro || 0) + dt;
    if (K.proxima > 0) { K.proxima -= dt; return; }
    if (K.adentro < LD.espera || tiradasHoy(Gu.P) >= LD.max) return;
    const cand = Gu.hombres.filter((m) => m.puesto && m.puesto.tipo !== 'atras' && !m.dagget && !(m.aturdido > 0) && !m.escape && dist(m, m.puesto) < 0.5 * M);
    if (!cand.length) return;
    const m = cand.find((q) => paredEntre(q.x, q.y, J.x, J.y + 7) === null) || cand[0];
    K.tirador = m; m.prende = 0;
    audio.play('fuse');
    decir(TC.ley.cerco.dinamita, 3);
  }
  /**
   * 🍺 EL CANTINERO Y SU ESCOPETA DE DOS CAÑOS *(Santi: "si no le estás apuntando a él saque una escopeta de doble
   * cañón y me dispare los dos tiros seguidos. Si no lo matás recarga y vuelve a disparar dos escopetazos seguidos")*:
   * agachado detrás de la barra mientras le apuntas; si no, y te ve, se levanta, apunta `apunta` segundos y tira los
   * dos caños (al ritmo de la escopeta, `rafagaPausa`); se agacha, recarga los dos y espera un poco. Si le apuntas
   * antes de que tire, se vuelve a agachar. Los números, en `m.barra` (CAMPO.pueblo.gente.armados.barra).
   */
  function escopetaDeBarra(m, J, dt) {
    const B = m.barra, A = ARMAS_GUARDIA[m.h.arma], K = Z.pie;
    if (m.aturdido > 0) { m.aturdido -= dt; return; }
    if (aQuemarropa(m, J, dt, m.Q)) return;
    m.camina = false; m.t += dt;
    const pecho = m.y - K.pecho * M;
    if (m.plan === 'arriba') {
      m.oculto = false;
      const apuntado = m.tiros === 0 && m.o.teApunta(m);
      if (apuntado || m.balas <= 0 || m.tiros >= A.cargador || m.t > B.arribaMax || yo().caido) {
        m.plan = 'abajo'; m.t = 0; m.espera = apuntado ? B.agacha : azar(B.espera[0], B.espera[1]);
        return;
      }
      dispararPie(m, J, dt, m.Q);
      return;
    }
    // (Agachado: recarga los dos, mira por dónde andas, y se levanta cuando no le apuntas y te puede tirar.)
    m.oculto = true;
    m.mira = Math.atan2(J.y - m.y, J.x - m.x);
    if (m.balas < A.cargador && !(m.recarga > 0)) m.recarga = A.recarga;
    if (m.recarga > 0) { m.recarga -= dt; if (m.recarga <= 0) { m.recarga = 0; m.balas = A.cargador; } return; }
    if (m.t < m.espera || yo().caido || m.o.teApunta(m)) return;
    if (tapa(J, m.x, pecho) || Math.hypot(J.x - m.x, (J.pecho - pecho) / PROF) > alcanceDe(m.h.arma)) return;
    // (🔁 Juez: se oye el martillo cuando se levanta: el aviso para agacharte o apuntarle.)
    m.plan = 'arriba'; m.t = 0; m.tiros = 0; m.apunta = A.apuntar * K.apuntar - B.apunta;
    audio.play('cock');
  }
  function herirSuelto(m, puntos) {
    m.h.vida -= puntos;
    if (m.h.vida > 0) { m.herido = Z.pie.herido; return; }
    sueltos = sueltos.filter((q) => q !== m);
    m.Q.hombres = m.Q.hombres.filter((q) => q !== m);
    m.o.alMorir(m, ajena);
  }
  function dibujarSueltos(r, noche, enVista, out) {
    for (const m of sueltos) {
      if (!enVista(m.x, m.y)) continue;
      out.push({ y: m.y + 2, draw: () => {
        const nuevo = { arma: m.h.arma, empuna: !m.camina && !m.oculto ? 1 : 0, funda: false, aspecto: m.o.aspecto, ...(mano ? mano.pose(m) : {}) };
        if (!m.camina) nuevo.piernas = m.oculto ? 'agachado' : 'quieto';
        const fig = dibujarPersona(r, { tipo: 'pasajero', x: m.x, pies: m.y, angulo: m.mira, interior: true, luz: noche ? -1 : 0,
          fase: m.camina ? m.fase : null, modo: 'correr', nuevo });
        if (fig && m.recarga > 0 && m.plan !== 'asomado') dibujarAviso(r, m.x, fig.arriba, 'recarga', 1 - m.recarga / (ARMAS_GUARDIA[m.h.arma].recarga || 1));
      } });
    }
  }

  // ── 🔪 CUERPO A CUERPO (2026-12-03) *(Santi: "hacé el ataque cuerpo a cuerpo tal cual está en el tren, con el cuchillo
  // y el culatazo")*: los de la ley a `alcance` metros de los pies (x, pies), para el golpe de campoScene (las reglas del
  // tren están allá). Los de guardia del pueblo (tranquilos, se les llega por la espalda), el que sacó el revólver y los
  // que te esperan a pie (ésos pelean: siempre de frente) y los del campamento de noche (dormidos: el cuchillo los mata
  // sin despertar a nadie). A caballo no se le llega a nadie. ──
  const aturdir = (m, seg) => { if (mano) mano.aturdir(m, seg); else m.aturdido = seg; };
  function aMano(x, pies, alcance) {
    if (!L.activa) return [];
    const out = [], lejos = (o) => Math.hypot(o.x - x, (o.y - pies) / PROF) / M;
    const Gu = guardia;
    if (Gu) for (const m of Gu.hombres) {
      if (lejos(m) > alcance) continue;
      out.push({ x: m.x, y: m.y, mira: m.mira, atento: !calmos(Gu), indefenso: m.noqueado > 0,
        // (En el pueblo siempre te ve alguien: la recompensa, en el acto. Si otro de guardia lo vio, a los tiros.)
        matar: () => { morirGuardia(Gu, m); if (guardia === Gu && Gu.hombres.length && calmos(Gu) && guardiaVe(m.x, m.y)) peleaGuardia(Gu); },
        noquear: (dura) => {
          m.noqueado = dura; m.camina = false; m.oculto = false;
          if (calmos(Gu) && guardiaVe(m.x, m.y)) { decir(TC.mano.noqueasteVisto, 3); peleaGuardia(Gu); } else decir(TC.mano.noqueaste, 3);
        },
        // (🥊 De frente: tambalea y lo echa atrás; y el forcejeo se oye —los de guardia, a los tiros—.)
        golpear: (puntos, aturde) => { herirGuardia(Gu, m, puntos); aturdir(m, aturde); if (guardia === Gu && Gu.hombres.includes(m) && calmos(Gu)) peleaGuardia(Gu); },
        empujar: (ang) => mano && mano.empujar(m, ang, pisa) });
    }
    for (const m of sueltos) {
      if (lejos(m) > alcance) continue;
      out.push({ x: m.x, y: m.y, mira: m.mira, atento: true, matar: () => herirSuelto(m, 1000), noquear: () => {},
        golpear: (puntos, aturde) => { herirSuelto(m, puntos); aturdir(m, aturde); }, empujar: (ang) => mano && mano.empujar(m, ang, pisa) });
    }
    for (const P of Object.values(guardado().patrullas)) {
      if (P.pie) for (const m of P.pie.hombres) {
        if (lejos(m) > alcance) continue;
        // (🔁 *juez de combate*: mientras te espera sin saber que llegaste, se le llega por la espalda, como en el tren.)
        out.push({ x: m.x, y: m.y, mira: m.mira, atento: P.pie.fase !== 'espera', matar: () => herirPie(P, m, 1000), noquear: () => {},
          golpear: (puntos, aturde) => { herirPie(P, m, puntos); aturdir(m, aturde); }, empujar: (ang) => mano && mano.empujar(m, ang, pisa) });
      }
      if (!P.camp || !afuera(P)) continue;
      P.hombres.forEach((h, k) => {
        const p = P.camp.lugares[k];
        if (!p || lejos(p) > alcance) return;
        const sentado = k === guardiaDe(P);
        // (🔁 El culatazo no les cambia nada: dormidos ya estaban, y el de guardia no vigila —sólo los despierta un tiro—.)
        out.push({ x: p.x, y: p.y, mira: Math.atan2(P.camp.y - p.y, P.camp.x - p.x), dormido: !sentado,
          matar: () => degollarDormido(P, k), noquear: () => decir(TC.mano.noqueaste, 3),
          golpear: (puntos) => dormidoHerido(P, k, puntos) });
      });
    }
    return out;
  }
  /** 🔪 Degollado mientras dormía: no despierta a nadie, y nadie lo vio (`crimen` sin testigo: lo encuentran después). */
  function degollarDormido(P, k) {
    const c = P.camp, h = P.hombres[k], p = c.lugares[k];
    if (!h || !p) return;
    const gu = guardiaDe(P);
    c.guardia = k === gu ? -1 : k < gu ? gu - 1 : gu;
    c.lugares.splice(k, 1);
    const j = { h, x: p.x, y: p.y, rumbo: p.x > c.x ? 0 : Math.PI, pose: 0, aPie: true };
    if (esCazador(P)) morirCazador(P, null, j); else morir(P, { jinetes: [] }, j);
  }

  /** 🎖️ Dagget muerto: no vuelve. Lo de `dagget.cuentas`, la marca para la historia, y los suyos se desarman. */
  function morirDagget(Gu, m) {
    const P = Gu.P, Gm = g(), K = LP.dagget.cuentas;
    Gu.hombres = Gu.hombres.filter((o) => o !== m);
    guardado().daggetMuerto = hoy();
    Gm.flags = Gm.flags || {};
    Gm.flags.murio_dagget = hoy();
    P.muertos = (P.muertos || []).filter((q) => q.dia >= hoy() - 1);
    P.muertos.push({ x: m.x, y: m.y, espejo: Math.cos(m.mira) < 0, aspecto: m.h._aspecto, tipo: 'sheriff', azul: false, pose: 0, dia: hoy(), aPie: true });
    if (!ajena) { Gm.bounty = (Gm.bounty || 0) + K.recompensa; subirFama(Gm, K.fama, { conRecompensa: false }); }
    decir(ajena ? TC.ley.dagget.volado : TC.ley.dagget.muere(TC.carreta.cuentas({ recompensa: K.recompensa, fama: K.fama, honor: 0, testigo: true })), 5);
    if (!Gu.hombres.length) { soltarGuardia(); if (!ajena) crimen(m.x, m.y, { testigo: true, yaAvisaron: true }); return; }
    sinDagget(Gu, james());
  }

  /** 🎨 Los de guardia y sus caballos atados (desde `cosas`). */
  function dibujarGuardia(r, noche, enVista, out) {
    const Gu = guardia;
    if (!Gu) return;
    const luz = noche ? -1 : 0, armados = Gu.modo === 'alto' || Gu.modo === 'pelea';
    // (🚧 Los de la patrulla que vienen a caballo al cerco.)
    if (Gu.cerco) for (const j of Gu.cerco.jinetes) if (enVista(j.x, j.y)) out.push({ y: j.y + 7, draw: () => jineteLey(r, j, Gu.P, false, noche) });
    // (Atados uno detrás del otro, todos mirando para el mismo lado: 🔁 dados vuelta de a uno quedaban nariz con nariz.)
    Gu.caballos.forEach((c) => {
      if (!enVista(c.x, c.y)) return;
      out.push({ y: c.y + 7, draw: () => {
        sombra(r, c.x, c.y);
        dibujarSilla(r, dibujarAnimal(r, c.x, c.y, null, 0, 1, 0, null, noche), esAzul(Gu.P) ? MANTA_AZUL : null);
      } });
    });
    for (const m of Gu.hombres) {
      if (!enVista(m.x, m.y)) continue;
      // 🔪 (El desmayado de un culatazo: tirado, respirando —el del tren—.)
      if (m.noqueado > 0) { out.push({ y: m.y, draw: () => tendidoNuevo(r, m.x, m.y, { tipo: tipoDe(m.h), modo: 'desmayado', late: Math.sin(m.noqueado * 3) > 0 ? 1 : 0, espejo: Math.cos(m.mira) < 0, aspecto: aspecto(m.h, Gu.P) }) }); continue; }
      out.push({ y: m.y + 2, draw: () => {
        // (🔁 Tranquilos, el revólver en la funda: en la mano, aunque no apuntara, quedaba con el brazo estirado.)
        const enFunda = !armados && Gu.modo !== 'monta' && m.h.arma === 'revolver';
        // (🎖️ Dagget asomado: el Winchester sube al hombro mientras apunta —lo que tarda es lo que se ve—.)
        const tarda = m.lento ? ARMAS_GUARDIA[m.h.arma].apuntar * Z.pie.apuntar * m.lento : 0;
        const empuna = !armados || m.camina || m.oculto ? 0 : m.lento && m.plan === 'asomado' ? Math.min(1, m.apunta / tarda) : 1;
        const nuevo = { arma: enFunda ? null : m.h.arma, empuna, funda: enFunda, aspecto: aspecto(m.h, Gu.P), ...(mano ? mano.pose(m) : {}) };
        // (🧨 Con el cartucho prendido: la pose de tirar dinamita del tren, de a cuadros mientras corre la mecha.)
        if (m.prende != null && LC && LC.dinamita) Object.assign(nuevo, { arma: null, empuna: 0, funda: true, dinamita: Math.min(7, Math.floor((m.prende / LC.dinamita.prende) * 8)) });
        if (!m.camina) nuevo.piernas = m.oculto ? 'agachado' : 'quieto';
        const fig = dibujarPersona(r, { tipo: tipoDe(m.h), x: m.x, pies: m.y, angulo: m.mira, interior: true, luz, fase: m.camina ? m.fase : null,
          modo: Gu.modo === 'pelea' || Gu.modo === 'monta' ? 'correr' : 'caminar', nuevo });
        if (!fig) return;
        // (👁️ Arriba de la cabeza: la sospecha mientras te va notando; el "!" en el alto y vigilándote.)
        if (Gu.modo === 'ronda' && Gu.sosp > 0.02) dibujarAviso(r, m.x, fig.arriba, 'sospecha', Math.min(1, Gu.sosp));
        else if (Gu.modo === 'alto' || Gu.modo === 'vigila' || (Gu.modo === 'multa' && multa && multa.m === m) || (m.dagget && Gu.tregua > 0)) dibujarAviso(r, m.x, fig.arriba, 'alerta');
        else if (m.recarga > 0 && m.plan !== 'asomado') dibujarAviso(r, m.x, fig.arriba, 'recarga', 1 - m.recarga / (ARMAS_GUARDIA[m.h.arma].recarga || 1));
      } });
    }
  }
  /** 🧱 Los caballos atados de los de guardia: con ellos choca James, como con cualquier caballo de la ley. */
  function chocaGuardia(x, y) {
    if (!guardia) return false;
    const R = L.choca;
    return guardia.caballos.some((c) => { const a = (x - c.x) / (R.largo * M), b = (y - c.y) / PROF / (R.ancho * M); return a * a + b * b < 1; });
  }

  function sombra(r, x, y) {
    r.ctx.save();
    r.ctx.globalAlpha = 0.25; r.ctx.fillStyle = '#000';
    r.ctx.beginPath(); r.ctx.ellipse(x, y + 7, 12, 2.5, 0, 0, Math.PI * 2); r.ctx.fill();
    r.ctx.restore();
  }

  return {
    cortarCable, cableCortado,
    actualizar, denunciar, crimen, areaDe, cuantos, fogatas, lugares, cosas, bala, oirTiro, rendirse, reconoce,
    // 🔪 El cuerpo a cuerpo (campoScene).
    aMano,
    explosion, dibujarHuellas, soldadosPorFama, partio, callado, haciaDonde, choca, remata, probarCazador,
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
    get esperas() { return esperas(); }, get caza() { return guardado().caza; }, get guardia() { return guardia; },
    /** 🧨 El cartucho que tiene prendido en la mano el del cerco, si hay: [{ x, y }]. */
    enMano() { const t = guardia && guardia.cerco && guardia.cerco.tirador; return t && t.prende != null ? [{ x: t.x, y: t.y }] : []; }, get peleando() { return !!guardia && guardia.modo === 'pelea'; },
    // 🧾🚶 La multa y lo que cuentan los vecinos (world/vecinos.js).
    guardiaVe, multar, pagarMulta, denunciaDelPueblo,
    // 🔫 El jinete de paso que sacó el revólver (world/vecinos.js).
    pistolero, get sueltos() { return sueltos; },
    multa: () => (multa ? { monto: multa.monto, tipo: multa.tipo, llego: multa.llego, t: multa.t, total: LM.espera } : null),
    /** 🌿 Las matas donde hay un cazador escondido —el pie de cada uno—: la escena las dibuja encima, como la tuya. */
    enMatas: () => { const m = new Map(); for (const P of Object.values(guardado().patrullas)) if (P.pie) for (const h of P.pie.hombres) if (h.mata && h.x === h.cubre.x && h.y === h.cubre.y) m.set(h.mata.x + ',' + h.mata.y, h.y); return m; },
  };
}

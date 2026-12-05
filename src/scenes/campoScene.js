/**
 * 🌵 EL CAMPO — LA PRUEBA CHICA (los números y los lugares, en data/campo.js; los textos, en text/campo.js)
 * *(Santi, 2026-11-24: "con tu caballo recorrés el lugar… como en la huida pero zoom, prácticamente ya está creada…
 * podés cazar, ir por caminos, ver granjas… y podés dar con el campamento de los Rennick pero te tomaría mucho tiempo si
 * no tenés pistas o rastros que seguir"; "vamos con la prueba chica")*.
 *
 * Lo que hay en la prueba:
 *  - **Cabalgar libre** con W/A/S/D, como en la huida: al trote por defecto, a galope con [SHIFT] mientras dure el
 *    aguante. Sin teclas, el caballo se queda quieto.
 *  - **El mundo es el mapa de rutas agrandado**: las vías, los pueblos, la mina y tu campamento donde están en el papel.
 *    [M] muestra el mapa con dónde estás.
 *  - **El tiempo pasa mientras cabalgás** (`segundosPorParte`): una parte del día cada tanto, con su historia.
 *  - **La granja de los Hale**: hablar con la gente; te dan la pista de los Rennick (una zona en el mapa).
 *  - **Las huellas** de la granja al sur, y **el campamento de los Rennick** escondido al final.
 *  - **La caza** (world/fauna.js, CAMPO.caza): liebres, berrendos, venados, coyotes, zorros y la tropilla de guanacos;
 *    con el clic se les tira, se carnean con [E] (lleva un rato) y la carne y los cueros van en el caballo.
 *  - **Entrar al pueblo** (Piedra Roja) y **volver al campamento** con [E].
 *
 * ⚠️ DIBUJO DE PRUEBA: el suelo, las piedras, el caballo y James son los de la huida; los lugares, la gente y los
 * animales son cuadrados y colores básicos *(Santi: "lo del dibujo lo hacemos con cuadrados y figuras y colores básicos
 * o cosas ya hechas")*.
 */
import { CONFIG } from '../data/config.js';
import { dibujoCarreta } from '../entities/estiloNuevo/carreta.js';
import { dibujarMira as dibujarMiraNueva } from '../entities/estiloNuevo/mira.js';
import { CAMPO } from '../data/campo.js';
import { REGION } from '../data/region.js';
import { TIEMPO } from '../data/tiempo.js';
import { COMIDA } from '../data/comida.js';
import { WEAPONS, DEFAULT_WEAPON } from '../data/weapons.js';
import { caballoActual, APROXIMACION as A, HORSES } from '../data/horse.js';
import { gameState, numero } from '../state/gameState.js';
import { tasarLote } from '../data/perista.js';
import { TRATOS } from '../data/tratos.js';
import { abrirVenta } from './trato.js';
import { T } from '../text/es.js';
import { TC } from '../text/campo.js';
import { pasar, fechaDe, partesHasta } from '../systems/tiempo.js';
import { despensa } from '../systems/comida.js';
import { anotar, hay, subirFama } from '../systems/historia.js';
import { revisarHistoria } from '../data/momentos.js';
import { crearMenu, papel, TINTAS } from '../engine/menu.js';
import { estiloNuevo } from '../engine/estiloNuevo.js';
import { DENSIDAD } from '../engine/renderer.js';
import { PALETA } from '../engine/paleta.js';
import { dibujarAnimal, dibujarJinete, dibujarSilla, GOLPES } from '../entities/caballo.js';
import { dibujarPersona, faseDeAndar } from '../entities/figura.js';
import { dibujarFogonazo } from '../entities/bullet.js';
import { crearPolvo } from '../world/polvoDeCascos.js';
import { dibujarSueloAbierto } from '../world/estiloNuevo/suelo.js';
import { dibujarObstaculoNuevo, piedraEn, COBERTURA, huellaDe } from '../world/estiloNuevo/obstaculos.js';
import { pintarTapando, pintarBarril, pintarCajon } from '../world/caidas.js';
import { crearDinamitaCampo } from '../world/dinamitaCampo.js';
import { crearRestos, pintarCarretaRota } from '../world/restosCampo.js';
import { ACHATA } from '../world/destinos.js';
import { armarVias, dibujarVias, crearPintor } from '../world/campoVias.js';
import { armarRelieve } from '../world/campoRelieve.js';
import { crearSenales } from '../world/senales.js';
import { crearFauna } from '../world/fauna.js';
import { crearCarretas } from '../world/carretas.js';
import { crearAsaltoCarreta } from '../world/asaltoCarreta.js';
import { crearAcampados } from '../world/acampados.js';
import { crearLey } from '../world/ley.js';
import { crearPueblo } from '../world/pueblo.js';
import { crearVecinos } from '../world/vecinos.js';
import { crearManoAMano } from '../world/manoAMano.js';
import { crearMarcas } from '../world/marcas.js';
import { crearTiendaDelPueblo } from '../systems/tiendaPueblo.js';
import { INTERIORES } from '../data/interiors.js';
import { columnaDe, columnaMontado } from '../world/cuerpos.js';
import { PLANO } from '../data/plano.js';
import { HUIDA } from '../data/huida.js';
import { meleeActual, MELEE } from '../data/melee.js';

const PROF = ACHATA;
/** Las patas que levantan polvo en cada zancada (las mismas que la huida). */
const PISADAS = [[GOLPES.traseraAlla, -8], [GOLPES.traseraAca, -6], [GOLPES.delanteraAca, 6]];
const TIPOS_OBSTACULO = ['roca', 'arbusto', 'cactus'];
/** Cuánto se agranda cada pieza de los lugares (dibujadas chiquitas): a la medida del caballo y de James. */
const ESCALA_PIEZA = { casa: 2.8, carpa: 2.6, fuego: 2, persona: 1.5, caballo: 2, cerco: 2.4 };

/** Un número fijo por celda (sin azar: el mismo lugar tiene siempre las mismas piedras). */
function hash(a, b, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** La distancia de un punto a un segmento. */
function aSegmento(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function createCampoScene(services) {
  const { renderer, input, scenes, hud, audio } = services;
  const colors = CONFIG.colors;
  const menu = crearMenu(audio);
  const polvo = crearPolvo(colors.polvo);

  // ── El mundo: el plano (data/plano.js) agrandado ──
  // 🔁 Desde el 2026-11-24 sale del plano y no del mapa de papel *(Santi: "que sí quede coherente… visto desde un
  // ingeniero")*: el papel es lo que se redibuja después desde el plano.
  const caballoBase = () => caballoActual(gameState);
  const M = { x: 6, y: 6, w: 372, h: 204 };
  /** Unidades del mundo por punto del papel. */
  const ESCALA = (CAMPO.minutosDeAncho * 60 * caballoBase().sprintSpeed) / M.w;
  const deX = (px) => (px - M.x) * ESCALA;
  const deY = (py) => (py - M.y) * ESCALA * PROF;
  const ANCHO = M.w * ESCALA, ALTO = M.h * ESCALA * PROF;

  const aMundo = (px, py) => [deX(px), (py - M.y) * ESCALA];
  // 🛤️ Las líneas del plano, a la medida del galope y con las esquinas en curva (world/campoVias.js).
  // 🔺 (Más las patas de los triángulos de vuelta, como vías aparte al final: las de PLANO.lineas no cambian de número.)
  const red = armarVias([...PLANO.lineas, ...PLANO.lineas.flatMap((l) => (l.triangulo || []).map((puntos, i) => (
    { id: l.id + '-vuelta' + i, puntos, radio: 500 })))], aMundo);
  // ⛰️ El relieve (world/campoRelieve.js): lo alto, lo hondo, el agua, las lomas y los caminos.
  const relieve = armarRelieve(PLANO, aMundo, CAMPO.relieve);
  relieve.cortarCon(red, 70);
  /** Donde termina una línea con mesa giratoria (San Cristóbal): el pozo con su puente que gira. */
  const MESAS = PLANO.lineas.filter((l) => l.vuelta === 'mesa').map((l) => { const p = l.puntos[l.puntos.length - 1]; return [deX(p[0]), deY(p[1])]; });
  /** Lo que no se mueve, pintado una vez por pedazo: el suelo del relieve, las vías y lo que va debajo. */
  // (🏔️ Uno de día y otro de noche: las lomas cambian de color con la luz, como el suelo.)
  const pintorFijo = (noche) => crearPintor((c, x0, y0, lado) => {
    relieve.pintarSuelo(c, x0, y0, lado, noche);
    for (const [mx, my] of MESAS) {
      c.fillStyle = '#6e655c'; c.beginPath(); c.ellipse(mx, my, 70, 70 * PROF, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4a4038'; c.beginPath(); c.ellipse(mx, my + 3, 62, 62 * PROF, 0, 0, Math.PI * 2); c.fill();
    }
    dibujarVias(c, red, { x: x0, y: y0 }, lado, lado, (a, b) => relieve.debajoDeLaVia(c, a, b));
  }, (x0, y0, lado) => relieve.hayAlgo(x0, y0, lado) || red.tramosEn(x0 - 60, y0 - 60, x0 + lado + 60, y0 + lado + 60).length > 0
    || MESAS.some(([mx, my]) => mx > x0 - 80 && mx < x0 + lado + 80 && my > y0 - 80 && my < y0 + lado + 80));
  const pintoresFijos = { dia: pintorFijo(false), noche: pintorFijo(true) };
  const pintarFijo = (ctx, cam, w, h, noche) => pintoresFijos[noche ? 'noche' : 'dia'](ctx, cam, w, h);

  // 🏚️ Los lugares, del plano. Los nombres de los pueblos, del mapa de papel.
  const nombreDe = (id) => (REGION.lugares.find((l) => l.id === id) || {}).nombre || id;
  const TIPO_DE = { piedraroja: 'pueblo', pasodeloro: 'pueblo', fuertebravo: 'pueblo', alamoseco: 'pueblo', sancristobal: 'pueblo',
    laviuda: 'mina', puestoseco: 'puesto', campamento: 'campamento', granja: 'granja', rennick: 'rennick' };
  const LUGARES = PLANO.lugares.map((l) => {
    const tipo = TIPO_DE[l.id] || l.id, lugar = { id: tipo, x: deX(l.x), y: deY(l.y), nombre: nombreDe(l.id) };
    if (tipo === 'pueblo') lugar.puebloId = l.id;
    // El pueblo y el puesto crecen AL LADO de la estación, no encima de la vía: las casas, del lado de allá.
    if (tipo === 'pueblo' || tipo === 'puesto') {
      const v = red.masCerca(lugar.x, lugar.y, 900);
      if (v && v.d < 600) { lugar.dibujo = [v.x, v.y - 230 * PROF]; lugar.estacion = [v.x + 60, v.y - 34]; }
    }
    return lugar;
  });
  // Los tanques de agua, al lado de la vía.
  for (const l of PLANO.lineas) for (const [px, py] of l.tanques || []) LUGARES.push({ id: 'tanque', x: deX(px), y: deY(py) - 40 });
  /** Las bocas de los túneles: donde la vía se mete en la sierra. */
  for (const l of PLANO.lineas) for (const [a] of l.tuneles || []) relieve.agregarBoca(deX(a[0]), deY(a[1]));
  const lugar = (id) => LUGARES.find((l) => l.id === id);
  /** El pueblo que existe (townScene): el más cerca de tu campamento. */
  const pueblos = LUGARES.filter((l) => l.id === 'pueblo');
  const PUEBLO_DE_VERDAD = pueblos.slice().sort((a, b) => Math.hypot(a.x - lugar('campamento').x, a.y - lugar('campamento').y)
    - Math.hypot(b.x - lugar('campamento').x, b.y - lugar('campamento').y))[0].puebloId;
  /**
   * 🏘️ EL PUEBLO DENTRO DEL CAMPO (2026-12-01, world/pueblo.js, CAMPO.pueblo) *(Santi: "arrancá con el pueblo. Es
   * importante que tenga buenas colisiones")*: sus casas, sus choques, sus puertas y su gente. Por ahora, el que existe.
   */
  const pueblo = CAMPO.pueblo.activa ? crearPueblo({ C: CAMPO.pueblo, PROF }) : null;
  const esElPueblo = (l) => !!pueblo && l.puebloId === CAMPO.pueblo.id;
  /** 🛒 El almacén y el diario, los mismos del pueblo de antes (systems/tiendaPueblo.js). */
  const tienda = crearTiendaDelPueblo({ menu, audio, rng: services.rng });

  /** Las huellas: un punto cada `cada` unidades, de la granja al campamento de los Rennick. */
  const huellas = [];
  {
    const P = CAMPO.huellas.puntos.map(([x, y]) => [deX(x), deY(y)]);
    for (let i = 0; i < P.length - 1; i++) {
      const [ax, ay] = P[i], [bx, by] = P[i + 1], largo = Math.hypot(bx - ax, by - ay);
      const rumbo = Math.atan2(by - ay, bx - ax);
      for (let d = 0; d < largo; d += CAMPO.huellas.cada) {
        const t = d / largo, n = huellas.length;
        huellas.push({ x: ax + (bx - ax) * t + (hash(n, 7) - 0.5) * 10, y: ay + (by - ay) * t + (hash(n, 9) - 0.5) * 6, rumbo });
      }
    }
  }

  let yo, estado, arma, tiempoParte, carteles, tiros, cerca, mapaAbierto, vista, casco;
  /** 🐎 Hace cuánto sonó tu último tiro (para las carretas que lo oyen). */
  let tiroReciente = 0;
  /** 🌇 La espera hasta la noche: { t, salto } mientras dura (el cielo tapa el desierto). */
  let espera = null;
  /** 🧭 El viaje rápido en curso: { t, destino, salto } mientras dura el fundido (ver `CAMPO.viaje`). */
  let viaje = null;
  /** 🔪 Lo que estás carneando ({ presa, t, total }), y cuánto hace que no te movés (para el berrendo curioso). */
  let carneo = null, quieto = 0, quietoEn = null;
  /** 🚶 El caballo que dejaste al bajarte: { x, y, rumbo, pose, sobre, alto }, o null si vas montado. */
  let caballo = null;

  /** Lo que se guarda en la partida: dónde quedaste, el aguante, lo que encontraste. */
  function guardado() {
    if (!gameState.campo) gameState.campo = { x: null, y: null, rumbo: 0, aguante: 1, vistos: [], enPueblo: false };
    // 🦌 (Lo que lleva el caballo: la carne con su vencimiento, los cueros por animal y los cuernos de berrendo.)
    if (!gameState.campo.carga) gameState.campo.carga = { carne: [], cueros: {}, cuernos: 0 };
    return gameState.campo;
  }

  /** 🔍 La lupa: la del galope de cerca, o la de lejos (la mitad) según lo que estés haciendo. Ver `moverLupa`. */
  let lupaMeta = 1, lupaVista = 1, lupaPide = 1, lupaEspera = 0;
  function lupa() {
    return CAMPO.zoom * lupaVista;
  }
  /** Lo que pide la lupa ahora: 1 (normal) o `CAMPO.lupa.lejos`. */
  function lupaQuePide() {
    const L = CAMPO.lupa;
    // 🚶 A pie, siempre la de cerca: la gente no tiene dibujo chico.
    if (yo.aPie) return 1;
    // Apuntando (clic derecho), la de cerca: se prefiere puntería.
    if (input.mouse.right) return 1;
    // 🐎 (🔁 2026-11-30, Santi: "al estar sobre el caballo quiero que SIEMPRE esté la vista alejada (salvo que apunte con
    // click derecho)". Antes al trote, cerca de un pueblo, una granja o tu campamento, volvía la de cerca.)
    return L.lejos;
  }
  function moverLupa(dt) {
    const L = CAMPO.lupa, pide = lupaQuePide();
    if (pide !== lupaPide) { lupaPide = pide; lupaEspera = 0; }
    lupaEspera += dt;
    const espera = input.mouse.right ? 0 : pide < 1 ? L.esperaLejos : L.esperaCerca;
    if (lupaEspera >= espera) lupaMeta = pide;
    const paso = (dt * (1 - L.lejos)) / L.pase;
    lupaVista = lupaVista < lupaMeta ? Math.min(lupaMeta, lupaVista + paso) : Math.max(lupaMeta, lupaVista - paso);
  }
  function medirVista() {
    const c = renderer.canvas, z = lupa();
    // 🔁 (Sin redondear: mientras la lupa pasa de un tamaño al otro, la vista crecía a saltos de una unidad y la cámara
    // —que se centra con la mitad— temblaba.)
    vista = { w: (c && c.width ? c.width : 1920) / z, h: (c && c.height ? c.height : 1080) / z };
  }

  function enter(params = {}) {
    hud.hide();
    medirVista();
    estado = guardado();
    arma = WEAPONS[gameState.weapon] || WEAPONS[DEFAULT_WEAPON];
    const desde = params.volviendo && estado.x != null
      ? { x: estado.x, y: estado.y }
      : { x: lugar('campamento').x + 60, y: lugar('campamento').y + 50 };
    if (!params.volviendo) estado.fuePueblo = false;
    estado.enPueblo = false;
    yo = { x: desde.x, y: desde.y, rumbo: estado.rumbo || 0, vel: 0, pose: 0, galope: false, reventado: false, fuego: 0, boca: null, choque: 0,
      sobre: null, alto: 0, escondido: false };
    // (Si quedaste arriba de algo al irte, volvés arriba.)
    const f = relieve.formaEn(yo.x, yo.y);
    if (f) { yo.sobre = f; yo.alto = f.alto; }
    tiempoParte = 0;
    // (🚶 Mientras no estabas, el testigo que iba a avisar siguió caminando: ya no está.)
    if (CAMPO.ley.activa) ley.alVolver();
    espera = null;
    viaje = null;
    carteles = [];
    tiros = [];
    yo.balas = arma.magazine; yo.recargando = 0; yo.fila = 0; yo.apuntado = 0; yo.retroceso = 0;
    // 🩸 Tu vida en el campo (CAMPO.carretas.guardias.james): la que te quedó la última vez; se cura en el campamento.
    yo.vida = estado.vida ?? CAMPO.carretas.guardias.james.vida; yo.invuln = 0; yo.perdigon = null; yo.caido = null;
    mapaAbierto = false;
    lupaMeta = lupaVista = lupaPide = 1; lupaEspera = 0;
    casco = 0;
    polvo.limpiar();
    carneo = null; quieto = 0; quietoEn = null; caballo = null;
    // 🏘️ (Volviendo de un interior del pueblo: a pie, en la puerta por donde entraste, con el caballo donde lo dejaste.)
    if (params.puerta && estado.puerta) {
      const p = estado.puerta;
      Object.assign(yo, { x: p.x, y: p.y, aPie: true, mira: Math.PI / 2, sobre: null, alto: 0 });
      caballo = { ...(p.caballo || { x: p.x, y: p.y - 20, rumbo: 0, pose: 0 }), sobre: null, alto: 0 };
    }
    estado.puerta = null;
    asalto.reiniciar();
    // 🧭 (Desde el poste del campamento, de viaje a un pueblo: llegas allá, con el tiempo que tardarías, desde negro.)
    if (params.viaje && destinoLugar(params.viaje)) {
      llegar(params.viaje, lugar('campamento'));
      viaje = { t: CAMPO.viaje.fundido + CAMPO.viaje.negro, destino: params.viaje, salto: true };
    }
    audio.ambiente('galope', { cutoff: 420, q: 0.6, type: 'lowpass', gain: CONFIG.ambiente.galopeVientoGain * 0.6,
      respira: { profundidad: CONFIG.ambiente.vientoProfundidad, cada: CONFIG.ambiente.vientoCada } });

    // Para mirar y probar desde la consola: FORAJIDO.services.campo
    services.campo = {
      get yo() { return yo; }, get animales() { return fauna.activos; }, get estado() { return estado; }, fauna, get carneo() { return carneo; },
      LUGARES, huellas, ANCHO, ALTO, ESCALA, deX, deY, red, relieve, M, senales, carretas, asalto, acampados, ley, pueblo, get vecinos() { return vecinos; }, get marcas() { return marcas; }, chocaCon: (...a) => chocaCon(...a),
      ir(id) { const l = lugar(id); if (l) { yo.x = l.x + 40; yo.y = l.y + 40; } },
      get cerca() { return queHayCerca(); }, get lupa() { return lupa(); }, get caballo() { return caballo; }, bajarOSubir: () => bajarOSubir(), obstaculosCerca, bajaDelante: (...a) => bajaDelante(...a), dinamita, restosRotos, explotar: (x, y, de) => explotar(x, y, de), piedraEnElTiro: (...a) => piedraEnElTiro(...a), get tiros() { return tiros; }, mouse: () => mouseEnElMundo(),
      usar() { const c = queHayCerca(); if (c) usar(c); return c && c.tipo; },
      menu, get mapa() { return mapaAbierto; }, set mapa(v) { mapaAbierto = v; },
      tirarA(a) { a.vivo = false; a.vx = a.vy = 0; },
    };
  }

  function exit() {
    audio.quitarAmbiente('galope');
    dinamita.reiniciar();
    restosRotos.reiniciar();
    { const lienzo = renderer && (renderer.canvas || renderer.ctx.canvas); if (lienzo) lienzo.style.cursor = ''; }
    asalto.terminar();
    if (yo && yo.caido) { estado.x = estado.y = null; estado.vida = CAMPO.carretas.guardias.james.vida; return; }
    if (yo) { const c = yo.aPie && caballo ? caballo : yo; estado.x = c.x; estado.y = c.y; estado.rumbo = c.rumbo; estado.vida = yo.vida; }
  }

  /** 🌵 Cuánto verde hay en (x, y): ver `verdor` (world/campoRelieve.js) y `CAMPO.suelo`. */
  const verdorDelSuelo = (x, y) => relieve.verdor(x, y, CAMPO.suelo);

  /** 📡 Las señales de lejos: el humo, los remolinos y los buitres (world/senales.js, CAMPO.senales). */
  const senales = crearSenales({ LUGARES, deX, deY, verdor: verdorDelSuelo, animales: () => fauna.paraBuitres(), PROF, S: CAMPO.senales,
    extra: () => [...(CAMPO.acampados.activa ? acampados.fogatas() : []), ...(CAMPO.ley.activa ? ley.fogatas() : [])] });

  /** 🦌 Los animales (world/fauna.js, CAMPO.caza). Las velocidades, en galopes del Criollo. */
  const fauna = crearFauna({ relieve, deX, deY, PROF, C: CAMPO.caza, galope: HORSES.criollo.sprintSpeed, ANCHO, ALTO, partida: () => guardado() });
  /** 🛞 Las carretas de los caminos (world/carretas.js, CAMPO.carretas). */
  const carretas = crearCarretas({ relieve, PROF, C: CAMPO.carretas, galope: HORSES.criollo.sprintSpeed, segundosPorParte: CAMPO.segundosPorParte, partida: () => guardado() });
  /**
   * 🥊 El cuerpo a cuerpo de los que pelean a pie, el del tren (world/manoAMano.js) *(Santi: "no funciona el ataque
   * cuerpo a cuerpo, quiero que lo pongas tal cual está en el tren con todos los NPC del campo")*: a quemarropa te tiran
   * en pánico, sin balas te pegan, y tu golpe los echa atrás y los deja tambaleando.
   */
  // (🔁 *juez de coherencia: "lo que golpea vale igual"*: el golpe a ti también te echa atrás —`CONFIG.player.knockback`,
  // como en el tren— y deja la marca de dónde vino. No pasa por tu reparo: es cuerpo a cuerpo, no una bala.)
  const mano = crearManoAMano({ M: carretas.POR_METRO, PROF, audio, herirJames: (puntos, desde, angulo) => {
    const antes = yo.vida;
    herirJames(puntos, null, null);
    if (!desde || yo.vida >= antes) return;
    yo.tiroDe = { x: desde.x, y: desde.y, t: CAMPO.cubrirse.marca };
    if (!yo.aPie || yo.caido) return;
    const total = CONFIG.player.knockback * 0.12;
    for (let k = 0; k < 6; k++) {
      const x = yo.x + (Math.cos(angulo) * total) / 6, y = yo.y + (Math.sin(angulo) * total * PROF) / 6;
      if (chocaCon(x, y, true)) break;
      yo.x = x; yo.y = y;
    }
  } });
  /** 🔫 Asaltarlas (world/asaltoCarreta.js, CAMPO.carretas.asalto). */
  const asalto = crearAsaltoCarreta({ mano, cartuchos: () => cartuchos(), radioCartucho: CAMPO.dinamita.lastima, carretas, C: CAMPO.carretas, PROF, g: () => gameState, decir: (t, v) => decir(t, v), menu, TC, audio, subirFama,
    james: () => dondeEstaJames(), herirJames: (...a) => herirJames(...a), galope: HORSES.criollo.sprintSpeed,
    piedra: (x0, y0, x1, y1, b) => piedraEnElTiro(x0, y0, x1, y1, b), pierde: CAMPO.dinamita.pierde,
    // (🛡️ La cobertura baja delante de alguien: ver bajaDelante.)
    baja: (sx, sy, col) => bajaDelante(sx, sy, col), reventarBaja: (de) => reventarBaja(de),
    // (🪨 Las piedras de un rectángulo: el escopetero se cubre detrás de ellas.)
    rocas: (x0, y0, x1, y1) => obstaculosCerca(x0, y0, x1, y1).filter((ob) => ob.tipo === 'roca' && !ob.golpeado),
    // (Adónde escapa campo traviesa una diligencia: los pueblos.)
    pueblos: () => pueblos,
    // (⚖️ Cada crimen, a los alguaciles de su área: world/ley.js.)
    crimen: (...a) => (CAMPO.ley.activa ? ley.crimen(...a) : null),
    // (🛞 Los testigos de la carreta llevan la noticia —ver `denunciar` en world/asaltoCarreta.js—.)
    ley: () => (CAMPO.ley.activa ? ley : null),
    // (Dónde puede estar el caballo de un guardia: sin piedra, mata ni carreta, y en el llano —no sube a las mesetas—.
    // 🔁 `aPie`: los escopeteros a pie se meten en las matas, como James —Santi: lo mismo para todos—.)
    libre: (x, y, aPie = false) => { if (chocaCon(x, y, aPie)) return false; const p = relieve.moverse(null, x, y, (a, b) => red.cerca(a, b, 70)); return p.ok && !p.sobre; } });

  /**
   * ⚖️ La ley (world/ley.js, CAMPO.ley): los alguaciles de cada pueblo. Buscan el camino como tu caballo cuando le
   * silbas, y pasan por donde pasa un caballo.
   */
  /**
   * 💧 El agua del campo, de una vez (no cambia): vados, orillas de los ríos y tanques, adentro del mapa. 🔁 Sin los
   * arroyos: son de arena, secos, y en la prueba los Dade esperaban en uno.
   */
  let aguadasCache = null;
  function aguadasDelCampo() {
    if (aguadasCache) return aguadasCache;
    const comoPunto = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
    aguadasCache = [
      ...relieve.rios.flatMap((r) => r.vados.map(comoPunto)),
      ...relieve.rios.flatMap((r) => r.pts.filter((_, i) => i % 3 === 0).map(comoPunto)),
      ...LUGARES.filter((l) => l.id === 'tanque').map((l) => [l.x, l.y]),
    ].filter(([x, y]) => x > 500 && y > 500 && x < ANCHO - 500 && y < ALTO - 500);
    return aguadasCache;
  }
  /**
   * 🪨 Adonde vas seguido, donde te pueden esperar los cazadores *(Santi: "no deberían estar solo en las zonas de
   * aguas, son muy pocas")*: el agua y los lugares —tu campamento, los pueblos, el puesto, la granja, la mina, los
   * Rennick—, cada uno con su radio: [x, y, radio].
   */
  let esperasCache = null;
  function esperasDelCampo() {
    if (esperasCache) return esperasCache;
    esperasCache = [
      ...aguadasDelCampo().map(([x, y]) => [x, y, 0]),
      // (🏘️ El pueblo que se camina lleva la marca 'pueblo': ahí te esperan adentro —world/ley.js, `puntoEnElPueblo`—.
      // 🔁 Con su centro y su ancho de verdad: el del lugar es el de la estación, al costado.)
      ...LUGARES.filter((l) => l.id !== 'tanque' && l.x > 500 && l.y > 500 && l.x < ANCHO - 500 && l.y < ALTO - 500).map((l) => (esElPueblo(l)
        ? [pueblo.ley().centro.x, pueblo.ley().centro.y, (pueblo.caja.x1 - pueblo.caja.x0) / 2, 'pueblo'] : [l.x, l.y, CAMPO.radios[l.id] || 200])),
    ];
    return esperasCache;
  }
  // (🧨 Lo de la dinamita para la ley: de qué cartuchos alejarse, qué pared hay en el medio y la que tiran ellos.)
  const ley = crearLey({ mano, cartuchos: () => cartuchos(), radioCartucho: CAMPO.dinamita.lastima, mechaCartucho: CAMPO.dinamita.mecha, paredEntre: (...a) => (pueblo ? pueblo.paredEntre(...a) : null),
    tirarDinamita: (desde, meta, mecha) => dinamita.tirarDe(desde, meta, Math.max(0.3, mecha), 'ley'), L: CAMPO.ley, M: carretas.POR_METRO, PROF, galope: HORSES.criollo.sprintSpeed, S: CAMPO.segundosPorParte,
    pueblos: () => pueblos, partida: () => guardado(), g: () => gameState, yo: () => yo,
    buscar: (desde, meta) => caminoDelCaballo(desde, meta),
    puede: (sobre, x, y) => { if (x < 0 || y < 0 || x > ANCHO || y > ALTO || chocaCon(x, y)) return null; const p = relieve.moverse(sobre, x, y, (a, b) => red.cerca(a, b, 70)); return p.ok ? p : null; },
    libre: (x, y) => x > 0 && y > 0 && x < ANCHO && y < ALTO && libreParaLlegar(x, y),
    // (Etapa 3: te ven, te dan el alto y pelean, con las balas de los escopeteros.)
    Gd: CAMPO.carretas.guardias, james: () => dondeEstaJames(), decir: (t, v) => decir(t, v), TC, audio, subirFama,
    soltar: (...a) => asalto.escopeteros.soltar(...a), alcanceDe: (arma) => asalto.escopeteros.alcanceDe(arma), hoy: () => (gameState.tiempo || { dia: 0 }).dia,
    // (👣 Etapa 5: en el agua y en la piedra —arriba de lo alto— no quedan huellas.)
    // (🏘️ Y en el pueblo, donde se mezclan con las de todos: world/marcas.js.)
    corta: (x, y) => (pueblo && pueblo.dentroDe(x, y) ? 'pueblo' : relieve.sueloEn(x, y).agua ? 'agua' : yo.sobre ? 'piedra' : null),
    // (🪖 Etapa 6: por los caminos de carretas recorren los soldados.)
    caminos: () => relieve.caminos.map((c) => c.pts),
    // (🎯 Etapa 7: los cazarrecompensas; `esperas`: el agua y los lugares adonde vas seguido —donde te esperan los Dade—.)
    Z: CAMPO.cazadores, esperas: () => esperasDelCampo(),
    // (🪨 Los que te esperan a pie: dónde puede pararse una persona —como los bandidos—, las piedras, troncos y matas
    // donde se esconden, y si una piedra corta tu línea hasta ellos.)
    pisa: (x, y) => { const yy = y - 7; if (x < 0 || yy < 0 || x > ANCHO || yy > ALTO || chocaCon(x, yy, true)) return false; const p = relieve.moverse(null, x, yy, (a, b) => red.cerca(a, b, 70)); return p.ok && !p.sobre; },
    // (🏘️ En el pueblo, también las esquinas de los edificios y las puntas de los palenques.)
    reparos: (x0, y0, x1, y1) => [...obstaculosCerca(x0, y0, x1, y1).filter((ob) => (COBERTURA[ob.tipo] || ob.tipo === 'arbusto') && !ob.golpeado),
      ...(pueblo ? pueblo.reparos(x0, y0, x1, y1) : [])],
    // (🏘️ Etapa 8: los alguaciles a pie en el pueblo, y dónde te esperan los cazadores adentro: world/pueblo.js.)
    guardiaDelPueblo: () => (pueblo ? pueblo.ley() : null), emboscadasDelPueblo: () => (pueblo ? pueblo.emboscadas() : []),
    // (🍺 La gente del pueblo a la vista: la ley no tira si hay uno en el medio.)
    // (🔫 Los que pelean, no: los maneja la ley, y su lugar de acá quedó viejo —la silla—; el cantinero no tiraba nunca.)
    gente: () => (vecinos ? vecinos.vecinos.filter((v) => v.estado !== 'adentro' && v.estado !== 'muerto' && v.estado !== 'caido' && v.estado !== 'pelea') : []),
    // (🧨 Para saber si hay civiles en la sala: todos los vivos, también los tirados en el piso.)
    civilesEn: () => (vecinos ? vecinos.vecinos.filter((v) => v.estado !== 'adentro' && v.estado !== 'muerto' && v.estado !== 'pelea') : []),
    tapa: (J, x, y) => !!piedraEnElTiro(J.x, J.pecho, x, y, { alto: !J.aPie, sx: J.x, sy: J.pecho, largo: Math.hypot(x - J.x, y - J.pecho) }),
    // (🏜️ Y también por el campo: los lugares que no son pueblos, los campamentos, los vados y las orillas del agua
    // —donde bebe la caza— *(Santi: "como jugador pocas veces paso por caminos")*.)
    lugaresDelCampo: () => [
      ...LUGARES.filter((l) => l.id !== 'pueblo').map((l) => [l.x, l.y]),
      ...(CAMPO.acampados.activa ? acampados.lugares().map((l) => [l.x, l.y]) : []),
      ...relieve.rios.flatMap((r) => r.vados.map((v) => (Array.isArray(v) ? v : [v.x, v.y]))),
      ...[...relieve.rios, ...relieve.arroyos].flatMap((r) => r.pts.filter((_, i) => i % 4 === 0).map((p) => (Array.isArray(p) ? p : [p.x, p.y]))),
    // (🔁 Sólo los de adentro del mapa, a 40 m del borde: los ríos siguen más allá, y en la prueba iban a x = -97 m.)
    ].filter(([x, y]) => x > 500 && y > 500 && x < ANCHO - 500 && y < ALTO - 500),
    // (Los nombres del mapa están en mayúsculas: "PASO DEL ORO" → "Paso del Oro" para los mensajes.)
    nombreDe: (id) => ((pueblos.find((p) => p.puebloId === id) || {}).nombre || id).toLowerCase()
      .replace(/(^|\s)(\S)/g, (t, a, b) => a + b.toUpperCase()).replace(/ (De|Del|La|Las|Los|El|Y) /g, (t) => t.toLowerCase()),
    comoVa: () => { const modo = comoVoy(); return { oculto: !!(yo.aPie && yo.arbusto), agachado: modo === 'agachado' || modo === 'agachadoQuieto', galope: !yo.aPie && !!yo.galope }; } });
  // (📟 El pueblo dibuja el cable cortado según la ley.)
  if (pueblo) pueblo.cortado = () => ley.cableCortado();
  // (⚖️ Y tu cartel en la oficina del sheriff, según tu recompensa.)
  if (pueblo) pueblo.recompensa = () => gameState.bounty || 0;

  /**
   * 🚶 LA GENTE DEL PUEBLO (2026-12-02, etapa 2: world/vecinos.js, CAMPO.pueblo.gente): sus horas, los tiros, tu caballo,
   * el arma en la mano; el que vio algo corre al sheriff.
   */
  const vecinos = pueblo ? crearVecinos({ C: CAMPO.pueblo, pueblo, PROF, M: carretas.POR_METRO, K: CAMPO.carretas.guardias.columna,
    g: () => gameState, estado: () => estado, yo: () => yo, mira: () => mouseEnElMundo(), ley, matar: CAMPO.carretas.asalto.cuentas.matar,
    cartuchos: () => cartuchos(), radioCartucho: CAMPO.dinamita.lastima,
    // (🧨 2026-12-04: los cartuchos prendidos en una mano —el tuyo, el del alguacil del cerco—: a los civiles los
    // asustan —un civil no se queda a ver qué haces con él—. Los que pelean, no: ésos te tiran.)
    enMano: () => [...(dinamita.encendida ? [{ x: yo.x, y: yo.y + 7 }] : []), ...(CAMPO.ley.activa ? ley.enMano() : [])],
    decir: (t, v) => decir(t, v), audio, TC }) : null;
  // 👣 Las huellas de todos (etapa 3 del pueblo): world/marcas.js. Las calles del pueblo ya vienen pisadas.
  const marcas = CAMPO.marcas.activa ? crearMarcas({ H: CAMPO.marcas, M: carretas.POR_METRO, PROF, S: CAMPO.segundosPorParte,
    // (🍺 Ni en el piso de madera de la cantina.)
    noDeja: (x, y, tipo) => { if (pueblo && pueblo.salaDe(x, y)) return true; const s = relieve.sueloEn(x, y); return !!s.agua || (tipo === 'surco' && !!s.camino); } }) : null;
  if (marcas && pueblo) marcas.sembrar(pueblo.calles());
  /** 👣 Cada cuadro, lo que anda deja sus marcas: la gente a pie, botas; los caballos, herraduras; las carretas, surcos. */
  function pisarTodos(dt) {
    marcas.actualizar(dt, yo);
    // (Tú y tu caballo, sólo adentro del pueblo: afuera, tus huellas las guarda la ley —world/ley.js—.)
    if (pueblo && pueblo.dentroDe(yo.x, yo.y)) marcas.pisar(yo, yo.aPie ? 'bota' : 'herradura');
    if (pueblo && caballo && yo.aPie && pueblo.dentroDe(caballo.x, caballo.y)) marcas.pisar(caballo, 'herradura');
    if (vecinos) {
      for (const o of vecinos.vecinos) marcas.pisar(o, 'bota');
      for (const j of vecinos.jinetes) { marcas.pisar(j, j.montado ? 'herradura' : 'bota'); if (j.caballo) marcas.pisar(j.caballo, 'herradura'); }
      if (vecinos.descargador) marcas.pisar(vecinos.descargador, 'bota');
    }
    if (CAMPO.ley.activa) {
      if (ley.guardia) for (const m of ley.guardia.hombres) marcas.pisar(m, 'bota');
      for (const m of ley.sueltos) marcas.pisar(m, 'bota');
      for (const v of Object.values(ley.vivos)) for (const j of v.jinetes) marcas.pisar(j, 'herradura');
    }
    if (CAMPO.carretas.activa) for (const c of carretas.activas) marcas.pisar(c, 'surco');
    if (CAMPO.acampados.activa) for (const a of acampados.activos()) for (const p of a.gente) marcas.pisar(p, p.aCaballo && p.camina ? 'herradura' : 'bota');
    if (CAMPO.caza.activa) for (const a of fauna.visibles()) if (a.vivo) marcas.pisar(a, 'pezuna');
  }

  /** 🧨 La dinamita (world/dinamitaCampo.js, CAMPO.dinamita): el daño lo reparte `explotar`. */
  /** 🧨 Los pedazos de lo que rompe la dinamita (world/restosCampo.js). */
  const restosRotos = crearRestos({ D: CAMPO.dinamita.restos });
  const dinamita = crearDinamitaCampo({ D: CAMPO.dinamita, PROF, audio, normalEnElCamino: (...a) => normalEnElCamino(...a), explotar: (x, y, de) => explotar(x, y, de),
    paredEnElCamino: (...a) => (pueblo ? pueblo.paredEntre(...a) : null) });
  /** 🧨 Los cartuchos a la vista —en el suelo y los que vuelan, donde van a caer—: de ésos se alejan los del pueblo. */
  // (`de`: null si es tuyo; `x0, y0`: de dónde salió; `aLaVista`: si lo prendiste de pie —ver world/huida.js—.)
  const cartuchos = () => [...dinamita.enElSuelo, ...dinamita.vuelan.map((v) => ({ x: v.x1, y: v.y1, mecha: v.mecha, de: v.de, x0: v.x0, y0: v.y0, aLaVista: v.aLaVista }))];

  /** ⛺ Los campamentos de paso (world/acampados.js, CAMPO.acampados): los buscadores de oro, por ahora. */
  const acampados = crearAcampados({ mano, cartuchos: () => cartuchos(), radioCartucho: CAMPO.dinamita.lastima, C: CAMPO.acampados, matar: CAMPO.carretas.asalto.cuentas.matar, K: CAMPO.carretas.guardias.columna,
    M: carretas.POR_METRO, PROF, deX, deY, g: () => gameState, estado: () => estado, yo: () => yo, decir: (t, v) => decir(t, v), menu, TC, audio,
    subirFama, darAgua: () => { estado.aguante = 1; yo.reventado = false; },
    // (Por dónde pueden escapar: sin piedra, en el llano y dentro de la región. 🔁 Van a pie: a las matas se meten, como
    // James.)
    libre: (x, y) => { if (x < 0 || y < 0 || x > ANCHO || y > ALTO || chocaCon(x, y, true)) return false; const p = relieve.moverse(null, x, y, (a, b) => red.cerca(a, b, 70)); return p.ok && !p.sobre; },
    // (🔫 Para los que pelean: tiran con las balas de los escopeteros y se cubren detrás de piedras y carpas.)
    james: () => dondeEstaJames(), soltar: (...a) => asalto.escopeteros.soltar(...a), alcanceDe: (arma) => asalto.escopeteros.alcanceDe(arma),
    rocas: (x0, y0, x1, y1) => obstaculosCerca(x0, y0, x1, y1).filter((ob) => ob.tipo === 'roca' && !ob.golpeado),
    puedenTirar: () => CAMPO.carretas.activa && CAMPO.carretas.guardias.activa,
    // (🛞 Arreglarles la rueda a los colonos: pasa el tiempo con el cielo, como esperar.)
    pasarParte: (texto, luego, partes = 1) => {
      const t = gameState.tiempo || { dia: 0, parte: 0 };
      espera = { t: 0, salto: false, hacia: (t.parte + partes) % 4 >= 2 ? 'noche' : 'dia', partes, texto, luego };
      audio.play('cover');
    },
    // (🔁 Juez: lo mismo que bloquea esperar —un asalto, una carreta defendiéndose, carnear— y no con una pelea.)
    puedePasarParte: () => !espera && !carneo && !dinamita.encendida && !dinamita.vuelan.length && !dinamita.enElSuelo.length && !dinamita.pendientes.length && !(CAMPO.carretas.activa && (asalto.ahora || Object.keys(asalto.defensas).length))
      && !(acampados && acampados.peleando()),
    tapa: (J, x, y) => !!piedraEnElTiro(J.x, J.pecho, x, y, { alto: !J.aPie, sx: J.x, sy: J.pecho, largo: Math.hypot(x - J.x, y - J.pecho) }),
    // (🦌 Los cazadores: lo que vale cada cuero, y la caza de hoy cerca de ellos, que queda marcada en el mapa hasta mañana.)
    caza: CAMPO.caza,
    crimen: (...a) => (CAMPO.ley.activa ? ley.crimen(...a) : null),
    // (🚶 El testigo que va a pie al pueblo: world/ley.js.)
    ley: () => (CAMPO.ley.activa ? ley : null),
    datoCaza: (x, y) => {
      const K = CAMPO.acampados.cazadores.dato, dia = gameState.tiempo ? gameState.tiempo.dia : 0;
      const lista = fauna.cazaCerca(x, y, K.radio * carretas.POR_METRO, dia, K.cuantos);
      estado.datoCaza = { dia, marcas: lista.map((q) => ({ tipo: q.tipo, x: q.x, y: q.y })) };
      return lista;
    },
    // (🏴 Los bandidos te notan como los animales: por cómo vas, y metido en una mata no te ven.)
    // (👁️ 2026-11-30: y para los sentidos de los bandidos, como en el tren —BA.sentidos—: cómo vas, si te movés, si vas
    // agachado o montado, y `cubre(x, y)`: si estás pegado a algo que te tapa de alguien parado ahí.)
    comoVa: () => { const modo = comoVoy(); return { ...CAMPO.caza.sentidos.como[modo], modo, oculto: !!(yo.aPie && yo.arbusto),
      mueve: yo.vel > 0, agachado: modo === 'agachado' || modo === 'agachadoQuieto', montado: !yo.aPie, cubre: (x, y) => cubiertoDe(x, y) }; },
    vistaDeNoche: CAMPO.caza.sentidos.noche,
    // (🧨 La dinamita del salteador: vuela y explota como la tuya. `gastado`: lo que ardió la mecha en su mano.)
    tirarDinamita: (desde, meta, gastado) => dinamita.tirarDe(desde, meta, Math.max(0.3, CAMPO.dinamita.mecha - gastado), 'bandido'),
    // (🏴 La que le encuentras en el bolsillo: si te cabe.)
    darDinamita: () => { const cd = gameState.campo; if (cd.dinamita == null) cd.dinamita = CAMPO.dinamita.lleva; if (cd.dinamita >= CAMPO.dinamita.max) return false; cd.dinamita += 1; return true; },
    bultosMax: CAMPO.carretas.asalto.bultosMax });

  /**
   * 🛞 Dónde puede estar una carreta (para el rodeo y para la que escapa campo traviesa): sin piedra ni mata, en el
   * llano (no sube a una meseta), y no encima tuyo ni de tu caballo.
   */
  carretas.terreno = (x, y) => {
    // (🔁 Dentro de la región: la que escapa, esquivando cerca del borde, podía salirse del mapa.)
    if (x < 0 || x > ANCHO || y < 0 || y > ALTO) return false;
    const M = carretas.POR_METRO, lejos = (o) => !o || Math.hypot(o.x - x, (o.y - y) / PROF) > CAMPO.carretas.huida.aTi * M;
    if (!lejos(yo) || !lejos(caballo)) return false;
    for (const ob of obstaculosCerca(x - 40, y - 40, x + 40, y + 40)) {
      const radio = A.obstaculoRadios[ob.tipo] ?? A.obstaculoRadio;
      const dx = (ob.x - x) / radio, dy = (ob.y - y) / (radio * 0.5 + 2);
      if (dx * dx + dy * dy < 1) return false;
    }
    const p = relieve.moverse(null, x, y, (a, b) => red.cerca(a, b, 70));
    return p.ok && !p.sobre;
  };

  /**
   * 🧍 Dónde está James para los guardias: el suelo, el pecho (adonde te apuntan) y la `columna` donde les pegan sus
   * balas (world/cuerpos.js; la misma medida que a ellos). Montado, desde la silla del último dibujo (`yo.asiento`).
   */
  function dondeEstaJames() {
    const G = CAMPO.carretas.guardias, K = G.james, M = carretas.POR_METRO, agachado = !!(yo.aPie && yo.agachado);
    const suelo = yo.y - yo.alto;
    if (!yo.aPie) {
      const sx = yo.x + (yo.asiento ? yo.asiento.dx : 0), sy = suelo + (yo.asiento ? yo.asiento.dy : -10.5);
      // (🐛 *juez de código*: `caido`, para que a quemarropa no te sigan pegando y tirando estando en el suelo.)
      return { x: yo.x, y: suelo, pecho: sy - K.montado * M, agachado: false, aPie: false, caido: !!yo.caido, columna: columnaMontado(sx, sy, G.columna, M) };
    }
    return { x: yo.x, y: suelo, pecho: suelo - (agachado ? K.agachado : K.pecho) * M, agachado, aPie: true, caido: !!yo.caido,
      columna: columnaDe(yo.x, suelo, agachado ? 'agachado' : 'pie', G.columna, M) };
  }

  /**
   * 🩸 Te pegan (los escopeteros): como en el tren, `invulnerable` segundos sin que te vuelvan a pegar, salvo los
   * perdigones del mismo tiro. En 0, caes herido: te esposan ahí mismo y vas preso, como en el tren; lo que llevabas en
   * el caballo se pierde.
   */
  // (🛡️ `desde`: los pies del que tiró —{ x, y }—. Si estás pegado a algo del lado de él, la bala queda ahí. Si te pega,
  // queda anotado de dónde vino, para la marca del borde de la pantalla —ver `dibujarDeDonde`—.)
  /**
   * 🩹 LA VIDA QUE VUELVE *(Santi, 2026-12-04: "después de esperar un ratito sin que te peguen y sin moverte tanto suba
   * la vida a 30")*: `yo.calma`, los segundos quieto sin que te peguen; pasada la espera, sube hasta `hasta`. Números en
   * CAMPO.carretas.guardias.james.repone.
   */
  function reponerVida(dt) {
    const R = CAMPO.carretas.guardias.james.repone;
    if (!R || yo.caido || yo.vida <= 0) return;
    if (yo.vel > R.quieto) { yo.calma = 0; return; }
    yo.calma = (yo.calma || 0) + dt;
    if (yo.calma >= R.espera && yo.vida < R.hasta) yo.vida = Math.min(R.hasta, yo.vida + R.porSeg * dt);
  }
  function herirJames(puntos, perdigon, desde = null) {
    if (yo.caido) return;
    if (desde && cubiertoDe(desde.x, desde.y)) { audio.play('hitWall'); return; }
    if (desde) yo.tiroDe = { x: desde.x, y: desde.y, t: CAMPO.cubrirse.marca };
    if (yo.invuln > 0 && !(perdigon && perdigon === yo.perdigon)) return;
    if (yo.invuln <= 0) yo.invuln = CAMPO.carretas.guardias.james.invulnerable;
    yo.perdigon = perdigon;
    yo.vida -= puntos; yo.calma = 0;
    audio.play('playerHurt');
    if (yo.vida > 0) return;
    yo.vida = 0;
    yo.caido = { t: CAMPO.carretas.guardias.james.caido };
    // (A caballo, caes al suelo: el caballo queda ahí, ensillado.)
    if (!yo.aPie) { caballo = { x: yo.x, y: yo.y, rumbo: yo.rumbo, pose: yo.pose, sobre: yo.sobre, alto: yo.alto }; yo.aPie = true; yo.vel = 0; yo.y += CAMPO.aPie.bajaAdelante; yo.mira = Math.PI / 2; }
    // (💀 Si hay cerca uno que te quiere muerto, lo dice: va a rematarte.)
    const remata = CAMPO.ley.activa ? ley.remata() : null;
    decir(remata ? TC.cazadores.teRemata(remata) : TC.carreta.caiste, 3);
  }

  // ── Las piedras y las matas: por celda, siempre las mismas ──
  // (Cada celda se arma una sola vez y se guarda: mirar si cae cerca de una vía o de un lugar cuesta.)
  const celdas = new Map();
  function obstaculosDeLaCelda(cx, cy) {
    const clave = cx + ',' + cy;
    if (celdas.has(clave)) return celdas.get(clave);
    const O = CAMPO.obstaculos, lista = [];
    const n = Math.floor(hash(cx, cy) * (O.max + 1));
    for (let i = 0; i < n; i++) {
      const x = (cx + hash(cx, cy, i * 2 + 1)) * O.celda, y = (cy + hash(cx, cy, i * 2 + 2)) * O.celda;
      if (LUGARES.some((l) => Math.hypot(l.x - x, (l.y - y) / PROF) < O.lejosDeLugares)) continue;
      if (pueblo && pueblo.dentroDe(x, y, CAMPO.pueblo.sinPiedras)) continue;   // (🏘️ ni en el pueblo)
      // (🔁 Tampoco donde para un campamento de paso: salía un algarrobo encima de la carreta de los colonos.)
      if (paradasDeCampamentos().some((l) => Math.hypot(l.x - x, (l.y - y) / PROF) < O.lejosDeCampamentos)) continue;
      if (red.cerca(x, y, O.lejosDeVias)) continue;
      if (relieve.cercaDeForma(x, y, O.lejosDeRelieve) || relieve.enAguaOCamino(x, y, 30)) continue;
      // 🌵 En la arena lisa, pocas (una piedra o un cactus solo se lee mejor); en lo tupido, todas.
      const P = CAMPO.suelo.piedras;
      if (hash(cx, cy, i + 70) > P + (1 - P) * Math.min(1, verdorDelSuelo(x, y))) continue;
      // 🛡️ (Cada tipo según su peso; el algarrobo, más donde hay verde. El mojón, solo en su celda.)
      const tipo = tipoDeObstaculo(hash(cx, cy, i + 40), verdorDelSuelo(x, y));
      // (🔁 El mojón es grande —tres piedras—: lejos del agua, los caminos, las vías y las mesetas, con su ancho de más.)
      if (tipo === 'mojon') {
        // (Tampoco en el lecho de un arroyo seco: se mira el medio y cuatro puntos alrededor, a su ancho.)
        const enLecho = [[0, 0], [-70, 0], [70, 0], [0, -40], [0, 40]].some(([dx, dy]) => { const s = relieve.sueloEn(x + dx, y + dy); return s && (s.arroyo || s.agua || s.camino); });
        if (lista.length || enLecho || relieve.enAguaOCamino(x, y, 110) || red.cerca(x, y, O.lejosDeVias + 90) || relieve.cercaDeForma(x, y, O.lejosDeRelieve + 60)) continue;
        lista.push({ x, y, tipo, golpeado: false }); break;
      }
      lista.push({ x, y, tipo, golpeado: false });
    }
    // 🪨 (2026-11-30: las piedras de alrededor de cada campamento de bandidos —CAMPO.acampados.bandidos.rocas—, las de
    // esta celda.)
    for (const ro of rocasDeCampamentos()) if (Math.floor(ro.x / O.celda) === cx && Math.floor(ro.y / O.celda) === cy) lista.push({ x: ro.x, y: ro.y, tipo: ro.tipo, golpeado: false });
    celdas.set(clave, lista);
    return lista;
  }
  let rocasFijas = null;
  /** 🪨 Las piedras de alrededor de cada parada de los bandidos (de su agenda, también `otra`), en el mundo. */
  function rocasDeCampamentos() {
    if (rocasFijas) return rocasFijas;
    const R = (CAMPO.acampados.bandidos && CAMPO.acampados.bandidos.rocas) || {};
    rocasFijas = CAMPO.acampados.grupos.filter((gr) => gr.bandidos && R[gr.tipo]).flatMap((gr) => gr.agenda.filter((p) => p.en)
      .flatMap((p) => [p.en, ...(p.otra ? [p.otra] : [])])
      .flatMap((e) => R[gr.tipo].map(([dx, dy, tipo]) => ({ x: deX(e[0]) + dx, y: deY(e[1]) + dy, tipo }))));
    return rocasFijas;
  }
  let paradasFijas = null;
  /** Dónde paran los campamentos de paso (todas las paradas de la agenda, cualquier día). */
  function paradasDeCampamentos() {
    // (🏴 También el lugar adonde se mudan los contrabandistas, `otra`.)
    if (!paradasFijas) paradasFijas = CAMPO.acampados.grupos.flatMap((gr) => gr.agenda.filter((p) => p.en).flatMap((p) => [p.en, ...(p.otra ? [p.otra] : [])]).map((e) => ({ x: deX(e[0]), y: deY(e[1]) })));
    return paradasFijas;
  }
  function tipoDeObstaculo(h, verdor) {
    const O = CAMPO.obstaculos, pesos = { ...O.pesos };
    if (verdor > 0.8) pesos.algarrobo *= O.algarroboAgua;
    const total = Object.values(pesos).reduce((s, p) => s + p, 0);
    let v = h * total;
    for (const [t, p] of Object.entries(pesos)) { if ((v -= p) < 0) return t; }
    return 'roca';
  }
  function obstaculosCerca(x0, y0, x1, y1) {
    const O = CAMPO.obstaculos, lista = [];
    for (let cx = Math.floor(x0 / O.celda); cx <= Math.floor(x1 / O.celda); cx++) {
      for (let cy = Math.floor(y0 / O.celda); cy <= Math.floor(y1 / O.celda); cy++) lista.push(...obstaculosDeLaCelda(cx, cy));
    }
    return lista;
  }

  /**
   * 🪨 Dónde se queda en una piedra la bala que va de (x0, y0) a (x1, y1) en este cuadro: { x, y }, o null *(Santi,
   * 2026-11-26: "arreglá que las lonas y piedras paren las balas")*. Se mira sobre el dibujo de la roca, como la lona sobre
   * el de la carreta. `b`: la bala, con dónde salió (`sx`, `sy`), hasta dónde apuntaba (`largo`) y si salió de arriba
   * de un caballo o de un pescante (`alto`): ésa pasa por encima, salvo cerca de adonde iba (`CAMPO.balaEnPiedra`).
   * Vale igual para tus balas y las de los guardias *(memoria: lo que golpea vale igual para todos)*.
   */
  function piedraEnElTiro(x0, y0, x1, y1, b) {
    // (🛡️ Todas las coberturas: las bajas y las normales. El mojón es grande: se busca más lejos.)
    const rocas = obstaculosCerca(Math.min(x0, x1) - 50, Math.min(y0, y1) - 10, Math.max(x0, x1) + 50, Math.max(y0, y1) + 60)
      .filter((ob) => COBERTURA[ob.tipo] && !ob.golpeado);
    // ⛺ (Las carpas de los campamentos de paso también: las tuyas y las de ellos.)
    const carpas = CAMPO.acampados.activa && acampados.carpasCerca(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1));
    // 🏘️ (Las paredes del pueblo, si el tiro pasa por ahí: world/pueblo.js.)
    const PC = pueblo && pueblo.caja, G = 40;
    const porElPueblo = PC && Math.max(x0, x1) > PC.x0 - G && Math.min(x0, x1) < PC.x1 + G && Math.max(y0, y1) > PC.y0 - G && Math.min(y0, y1) < PC.y1 + G;
    // 🛢️ (Las cosas de la calle del pueblo: barriles, cajas, bebederos, carretas.)
    const cosasPueblo = porElPueblo && pueblo.tapasCerca(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1));
    if (!rocas.length && !carpas && !porElPueblo) return null;
    const pechoBala = (b.alto ? CAMPO.acampados.pelea.pechoMontado : CAMPO.acampados.pelea.pecho) * carretas.POR_METRO;
    const pasos = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.5));
    for (let i = 1; i <= pasos; i++) {
      const x = x0 + ((x1 - x0) * i) / pasos, y = y0 + ((y1 - y0) * i) / pasos;
      // (Desde arriba de un caballo pasa por encima de las bajas; las normales la paran igual.)
      const alto = b.alto && Math.hypot(x - b.sx, y - b.sy) < CAMPO.balaEnPiedra.altoPasa * b.largo;
      for (const ob of rocas) if (!(alto && COBERTURA[ob.tipo] === 'baja') && piedraEn(ob, x, y)) return { x, y };
      // (La pared la para a cualquier altura: se mira el suelo debajo de la bala, que va a la altura del pecho.)
      if (porElPueblo && pueblo.bala(x, y + pechoBala)) return { x, y };
      if (alto) continue;
      // (La bala va a la altura del pecho: a pie, `pecho`; desde arriba de un caballo, más.)
      if (carpas && acampados.carpaEn(carpas, x, y, (b.alto ? CAMPO.acampados.pelea.pechoMontado : CAMPO.acampados.pelea.pecho) * carretas.POR_METRO)) return { x, y };
      const cosa = cosasPueblo && pueblo.tapaEn(cosasPueblo, x, y, pechoBala);
      // 🎯 (Si apuntaste justo a una —un barril, una caja—, al llegar adonde ibas le pega: la bala baja hasta ahí.)
      if (!cosa && porElPueblo && b.vx != null && b.meta && Math.hypot(x - b.sx, y - b.sy) >= b.largo) {
        const [mx, my] = b.meta, apuntada = pueblo.tapaDibujoEn(mx, my);
        if (apuntada) {
          if (pueblo.balazo(apuntada, mx, my) === 'explota') dinamita.estallarEn(apuntada.x, apuntada.y, CAMPO.pueblo.cosas.polvora.demora);
          return { x: mx, y: my };
        }
      }
      if (cosa) {
        // (Sólo un tiro de verdad —lleva velocidad—, no las preguntas de "¿te ve?" de la ley y los bandidos.)
        // (🐛 Juez: si el barril lo reventó la bala de otro —`otro`—, la explosión no es tuya.)
        if (b.vx != null && pueblo.balazo(cosa, x, y) === 'explota') dinamita.estallarEn(cosa.x, cosa.y, CAMPO.pueblo.cosas.polvora.demora, b.otro ? 'ley' : null);
        return { x, y };
      }
    }
    return null;
  }

  /**
   * 🛡️ LA COBERTURA BAJA DELANTE (2026-11-28, como la barra del tren): la bala viene de (sx, sy) —los pies del que tira—
   * hacia la persona de la columna `col` (con `pies` y `postura`). Si a menos de `pegado` delante de sus pies, en el
   * camino de la bala, hay una cobertura baja: 'entero' si está agachado y bien pegado (no le pega ninguna), 'piernas'
   * si no (la que iba a las piernas pega en ella). Si no hay, null. Vale igual para todos.
   */
  // (🛢️ `ultimaBaja`: la cosa del pueblo —un barril— que tapó en la última pregunta; ver `reventarBaja`.)
  let ultimaBaja = null;
  function bajaDelante(sx, sy, col) {
    ultimaBaja = null;
    if (!col || col.pies == null || col.postura === 'sentado') return null;
    const K = CAMPO.coberturaBaja, px = col.x, py = col.pies;
    const d = Math.hypot(px - sx, (py - sy) / PROF) || 1, ux = (px - sx) / d, uy = (py - sy) / d;
    const bajas = obstaculosCerca(px - K.pegado - 20, py - K.pegado - 20, px + K.pegado + 20, py + K.pegado + 20)
      .filter((ob) => COBERTURA[ob.tipo] === 'baja' && !ob.golpeado);
    const delPueblo = pueblo ? pueblo.bajasCerca(px, py, K.pegado + 20) : [];
    const extra = [...(CAMPO.acampados.activa ? acampados.bajasCerca(px, py, K.pegado + 20) : []), ...delPueblo];
    if (!bajas.length && !extra.length) return null;
    for (let k = 2; k <= K.pegado; k += 1.5) {
      const x = px - ux * k, y = py - uy * k;
      const en = bajas.some((ob) => { const r = A.obstaculoRadios[ob.tipo] ?? A.obstaculoRadio, ex = (ob.x - x) / r, ey = (ob.y - y) / (r * 0.5 + 1); return ex * ex + ey * ey < 1; })
        || extra.some((o) => { const ex = (o.x - x) / o.r, ey = (o.y - y) / (o.hh ?? o.r * 0.5 + 1); const d = ex * ex + ey * ey < 1; if (d && delPueblo.includes(o)) ultimaBaja = o; return d; });   // (🍺 la barra: larga y angosta)
      if (en) return col.postura === 'agachado' && k <= K.pegadoEntero ? 'entero' : 'piernas';
    }
    return null;
  }

  /**
   * 🛢️ La bala pegó en la cobertura baja de la última pregunta: si era un barril de pólvora, revienta. `de`: de quién
   * es la explosión —null, tuya—. *(Santi, 2026-12-04: las balas que revientan barriles, "la de todos".)* Antes
   * sólo reventaba el barril al que le apuntabas o el que cruzaba la bala; el que tapaba a alguien, no.
   */
  function reventarBaja(de) {
    const t = ultimaBaja; ultimaBaja = null;
    if (t && pueblo && pueblo.balazo(t, t.x, t.y) === 'explota') dinamita.estallarEn(t.x, t.y, CAMPO.pueblo.cosas.polvora.demora, de);
  }
  /** 🧨 Si (x, y) cae en una cobertura normal (mojón, algarrobo, carpa, carreta): lo que para la dinamita tirada a pie. */
  // (🔁 Juez: `excepto`, el id de una carreta que no cuenta —la del conductor o el escopetero sentados en ella: su
  // propia carreta no los tapa de una explosión de afuera—.)
  /**
   * 👣 El óvalo con que choca un obstáculo: el de su dibujo si lo tiene medido (huellaDe: la roca, el tronco y la roca
   * grande), si no el de su radio. `borde`: lo que se le suma al ancho para alguien que camina (medio cuerpo).
   */
  function ovaloDe(ob) {
    const r = A.obstaculoRadios[ob.tipo] ?? A.obstaculoRadio, h = huellaDe(ob);
    return h ? { cx: h.cx, rx: h.rx, r, borde: 4 } : { cx: ob.x, rx: r, r, borde: 7 };
  }
  function normalEn(x, y, cerca, excepto = null) {
    for (const ob of cerca) {
      const o = ovaloDe(ob), r = o.r, ex = (o.cx - x) / o.rx, ey = (ob.y - y) / (r * 0.5 + 1);
      if (ex * ex + ey * ey < 1) return true;
    }
    if (CAMPO.acampados.activa && acampados.choca(x, y, null, true)) return true;
    if (pueblo && pueblo.normalEn(x, y)) return true;   // (🛢️ la carreta estacionada del pueblo)
    const c = CAMPO.carretas.activa ? carretas.choca(x, y, true) : null;
    return !!c && c.id !== excepto;
  }
  /** Las coberturas de un rectángulo, de un tipo ('normal' o 'baja'). */
  const coberturasEn = (x0, y0, x1, y1, tipo) => obstaculosCerca(Math.min(x0, x1) - 40, Math.min(y0, y1) - 40, Math.max(x0, x1) + 40, Math.max(y0, y1) + 40)
    .filter((ob) => COBERTURA[ob.tipo] === tipo && !ob.golpeado);
  /** 🧨 En qué parte (0 a 1) del camino por el suelo de (x0, y0) a (x1, y1) hay una cobertura normal, o null. */
  function normalEnElCamino(x0, y0, x1, y1) {
    const cerca = coberturasEn(x0, y0, x1, y1, 'normal'), largo = Math.hypot(x1 - x0, (y1 - y0) / PROF), n = Math.max(1, Math.ceil(largo / 2));
    for (let i = 1; i <= n; i++) { const u = i / n; if (normalEn(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, cerca)) return u; }
    return null;
  }
  /**
   * 🧨 LA EXPLOSIÓN EN (x, y) (2026-11-28): a cada uno, según lo lejos —a menos de `mata`, 100; hasta `lastima`, de
   * `borde[0]` a `borde[1]`— salvo que lo tape algo: una cobertura normal en el medio, siempre; una baja pegada a él, si
   * está agachado. Vale igual para todos: James, los acampados, los de las carretas y los animales.
   */
  function danioDeExplosion(x, y, px, py, agachado, excepto = null) {
    const D = CAMPO.dinamita, d = Math.hypot(px - x, (py - y) / PROF);
    if (d >= D.lastima) return 0;
    // 🧱 (2026-12-03) La pared del pueblo la para: la de adentro no lastima afuera, ni al revés —por la puerta o la
    // ventana, sí—. Vale igual para todos.
    if (pueblo && pueblo.paredEntre(x, y, px, py) !== null) return 0;
    // 🧱 (2026-12-04, Santi: "que la carreta lo tape".) Una carreta en el medio, también —la que está justo donde cae, o
    // el que está arriba de ella, no—. Vale igual para todos.
    if (CAMPO.carretas.activa) {
      const EC = asalto.escopeteros;
      if (carretas.activas.some((c) => !EC.enCaja(c, x, y) && !EC.enCaja(c, px, py) && EC.cajaEntre(c, x, y, px, py))) return 0;
    }
    // (🔁 Juez: la que cae encima de un mojón o de un algarrobo —tirada a caballo— no queda tapada por él: esa
    // cobertura no está en el medio. Antes no lastimaba a nadie.)
    const n = Math.max(1, Math.ceil(d / 2)), normales = coberturasEn(x, y, px, py, 'normal').filter((ob) => !adentro(ob, x, y));
    // (No cuenta lo que esté justo donde cae: un cartucho al pie de una piedra igual te alcanza del otro lado si no está en el medio.)
    for (let i = 1; i < n; i++) { const u = i / n; if (normalEn(x + (px - x) * u, y + (py - y) * u, normales, excepto)) return 0; }
    if (agachado && bajaDelante(x, y, { x: px, pies: py, postura: 'agachado' }) === 'entero') return 0;
    return d < D.mata ? 100 : Math.round(D.borde[0] + (D.borde[1] - D.borde[0]) * (d - D.mata) / (D.lastima - D.mata));
  }
  /** Si (x, y) cae dentro de la huella del obstáculo `ob`. */
  function adentro(ob, x, y) {
    const o = ovaloDe(ob), r = o.r, ex = (o.cx - x) / o.rx, ey = (ob.y - y) / (r * 0.5 + 1);
    return ex * ex + ey * ey < 1;
  }
  // (🧨 `de`: quién la tiró —null: tú—. La de la ley o la de un bandido: los muertos no te los cobran.)
  function explotar(x, y, de = null) {
    const deJames = !de;
    const danio = (px, py, agachado, excepto = null) => danioDeExplosion(x, y, px, py, agachado, excepto);
    // (Tú: a pie, desde tus pies; a caballo, igual —el caballo no te tapa—.)
    // (Primero lo que rompe —carpas, barriles, cajas, carretas: lo de la gente, no lo natural—; así lo que voló ya no
    // tapa a nadie. Sus pedazos quedan debajo del humo y aparecen cuando se va.)
    const D = CAMPO.dinamita;
    if (CAMPO.acampados.activa) restosRotos.dejar(acampados.romper(x, y, D.rompe));
    if (CAMPO.carretas.activa) asalto.romper(x, y, D.rompe);
    // 🛢️ (Las cosas de la calle del pueblo; el barril de pólvora que alcanzó, estalla también un rato después.)
    if (pueblo) {
      const P = pueblo.romper(x, y, D.rompe, D.mata);
      restosRotos.dejar(P.pedazos);
      for (const e of P.explotan) dinamita.estallarEn(e.x, e.y, CAMPO.pueblo.cosas.polvora.cadena, de);
    }
    const tuyo = danio(yo.x, yo.y + 7, !!(yo.aPie && yo.agachado));
    if (tuyo > 0) { yo.invuln = 0; herirJames(tuyo, null); }
    if (CAMPO.acampados.activa) { acampados.explosion(x, y, danio); acampados.oirTiro(x, y); }
    if (CAMPO.carretas.activa) { asalto.explosion(x, y, danio); asalto.oirTiro(x, y); }
    if (CAMPO.ley.activa) { ley.explosion(x, y, danio, deJames); ley.oirTiro(x, y, { dinamita: true }); }
    // (🐛 Juez: tu cartucho también es tu primer tiro en la cantina —`deJames`—.)
    if (vecinos) { vecinos.explosion(x, y, danio, deJames); vecinos.oirTiro(x, y, true, deJames); }   // (🚶 la gente del pueblo)
    if (CAMPO.caza.activa) {
      for (const a of fauna.activos) {
        if (a.muerto || a.vivo === false) continue;
        const puntos = danio(a.x, a.y, false);
        if (puntos <= 0) continue;
        const aguante = (CAMPO.caza.animales[a.tipo] || {}).aguante || 1;
        fauna.herir(a, puntos >= 100 ? aguante * 10 : aguante * puntos / 100, 'cuerpo', a.x, a.y, [x, y]);
      }
      fauna.espantar(x, y, CAMPO.caza.espantaTiro * 2);
    }
    tiroReciente = 0.2;
  }
  /** 🧨 [Q] la enciende; con la encendida, el clic derecho la tira. */
  function moverDinamita(dt) {
    const D = CAMPO.dinamita, cd = gameState.campo;
    if (!D.activa) return;
    if (cd.dinamita == null) cd.dinamita = D.lleva;
    if (input.wasPressed('KeyQ') && !dinamita.encendida && cd.dinamita > 0 && !carneo && !yo.caido && !menu.activo() && !mapaAbierto) {
      // (🧨 2026-12-04, Santi: "si me ve de pie prendiéndola seguro que la esquiva": agachado —detrás de una
      // cobertura— no se ve.)
      if (dinamita.encender(!(yo.aPie && yo.agachado))) cd.dinamita -= 1;
    } else if (dinamita.encendida && input.mouse.rightPressed && !yo.caido) dinamita.tirar({ x: yo.x, y: yo.y + 7 }, mouseEnElMundo(), !!yo.aPie);
    dinamita.actualizar(dt, yo);
    restosRotos.actualizar(dt);
  }
  /** El clic derecho apunta… salvo con la dinamita encendida, que la tira. */
  const derecho = () => input.mouse.right && !dinamita.encendida;

  // (🌿 `aPie`: a pie, al arbusto te metés; ver arbustoEn.)
  function chocaCon(x, y, aPie = false) {
    // 🏘️ (Las paredes, los cercos, el pozo y los palenques del pueblo: a pie, con la caja angosta; si no, la del caballo.)
    if (pueblo) { const s = pueblo.choca(x, y + 7, aPie) || pueblo.cerradaEn(x, y + 7); if (s) return s; }
    if (vecinos && vecinos.chocaCaballo(x, y + 7)) return { tipo: 'caballo', pueblo: true };   // (🐎 los caballos atados de los de paso)
    // 🛞 (La carreta choca igual que una piedra: montado te frena el golpe; a pie, no pasás.)
    if (CAMPO.carretas.activa && carretas.choca(x, y + 7)) return { tipo: 'carreta' };
    // ⛺ (Las carpas de los campamentos de paso, igual.)
    if (CAMPO.acampados.activa && acampados.choca(x, y + 7, yo ? [yo.x, yo.y + 7] : null)) return { tipo: 'carpa' };
    for (const ob of obstaculosCerca(x - 60, y - 40, x + 60, y + 40)) {
      if (aPie && ob.tipo === 'arbusto') continue;
      const o = ovaloDe(ob), radio = o.r;
      const dx = (o.cx - x) / (o.rx + o.borde), dy = (ob.y - (y + 7)) / (radio * 0.5 + 2);
      if (dx * dx + dy * dy < 1) return ob;
    }
    return null;
  }

  // (🐎 Lo que choca con James: lo de siempre y, además, los caballos de la ley —sólo con él: ellos esquivan con `libre`—.)
  const chocaYo = (x, y, aPie = false) => chocaCon(x, y, aPie) || (CAMPO.ley.activa && ley.choca(x, y) ? { tipo: 'caballo' } : null);

  // ── Mover ──
  function update(dt) {
    medirVista();
    polvo.actualizar(dt, 0);
    senales.actualizar(dt);
    // (🏠 `otros`: los pies de los de la ley, para el techo transparente si alguno está debajo —world/pueblo.js—.)
    // (🔒 `deNoche`: la armería cierra —data/adentro.js, `soloDeDia`—.)
    if (pueblo) pueblo.actualizar(dt, { x: yo.x, pies: yo.y + 7, dia: (gameState.tiempo || {}).dia, deNoche: !gameState.esDeDia,
      otros: ley.guardia ? ley.guardia.hombres.map((m) => ({ x: m.x, pies: m.y })) : [] });   // (🏘️ las cosas de la calle)
    if (vecinos) vecinos.actualizar(dt);   // (🚶 la gente del pueblo)
    for (const c of carteles) c.vida -= dt;
    carteles = carteles.filter((c) => c.vida > 0);

    if (espera) { esperar(dt); return; }
    if (viaje) { moverViaje(dt); return; }
    if (menu.update(input)) return;
    if (mapaAbierto) {
      if (input.wasPressed('KeyM') || input.wasPressed('Escape')) { mapaAbierto = false; return; }
      elegirEnElMapa();
      return;
    }
    if (input.wasPressed('KeyM')) { mapaAbierto = true; audio.play('cover'); return; }

    /**
     * 🧪 [9] RECOMPENSA $200 Y UN CAZARRECOMPENSAS TOMA TU CARTEL YA *(Santi: "un atajo para ponerme en 200 de
     * recompensa automaticamente")*. Shift + [9]: los Dade (si no, el que toque: Eli Pruitt o los Dade).
     * ⚠️ SACARLO antes de mostrar el juego, con los otros.
     */
    if (CAMPO.ley.activa && CAMPO.cazadores.activa && input.wasPressed('Digit9')) {
      const quien = ley.probarCazador(input.isDown('ShiftLeft') || input.isDown('ShiftRight') ? 'dade' : null);
      if (quien) decir(TC.cazadores.prueba(quien), 4.5);
    }
    if (!carneo && input.wasPressed('KeyF')) bajarOSubir();
    // (⚖️ En el alto de los alguaciles, [H] es rendirte, como en el tren: preso, como caído.)
    if (CAMPO.ley.activa && ley.alto() && !yo.caido && input.wasPressed('KeyH')) { rendirseALaLey(); return; }
    if (!carneo && yo.aPie && !yo.caido && input.wasPressed('KeyH')) silbar();
    yo.invuln = Math.max(0, yo.invuln - dt);
    reponerVida(dt);
    // 🩸 Caído: no te mueves; a los `caido` segundos, preso.
    if (yo.caido) {
      // (🔁 Santi: "cuando a James le explota en la mano también tiene que aparecer el humo". Caído, no se movía nada: el
      // humo de la que lo tiró quedaba congelado en su primer instante, antes de nacer. El humo y los restos siguen.)
      dinamita.actualizar(dt, yo);
      restosRotos.actualizar(dt);
      if ((yo.caido.t -= dt) <= 0 && !yo.caido.ido) {
        yo.caido.ido = true;
        const carga = estado.carga;
        carga.carne = []; carga.cueros = {}; carga.cuernos = 0; carga.comida = 0; carga.bultos = [];
        asalto.terminar();
        // (💀 Con uno que te quiere muerto peleando cerca: te remata, y es el final —CAZARRECOMPENSAS.md—.)
        const quien = CAMPO.ley.activa ? ley.remata() : null;
        if (quien) { scenes.goTo('prision', { muerte: { quien } }); return; }
        gameState.stats.captures += 1;
        scenes.goTo('prision');
      }
      return;
    }
    if (yo.tiroDe) yo.tiroDe.t -= dt;   // (🔴 la marca de dónde te tiraron se apaga)
    if (yo.aPie && caballo && caballo.busca) buscarCamino();
    if (yo.aPie && caballo && caballo.va) andarCaballo(dt);
    if (carneo) carnear(dt); else if (yo.aPie) moverAPie(dt); else moverme(dt);
    moverLupa(dt);
    moverAnimales(dt);
    moverCarretas(dt);
    if (CAMPO.acampados.activa) acampados.actualizar(dt);
    if (CAMPO.ley.activa) ley.actualizar(dt);
    if (marcas) pisarTodos(dt);
    apuntar(dt);
    disparar(dt);
    mano.tick(dt);
    cuerpoACuerpo(dt);
    moverDinamita(dt);
    moverBalas(dt);
    pasarElTiempo(dt);
    mirarAlrededor();

    cerca = queHayCerca();
    if (cerca && input.wasPressed('KeyE')) usar(cerca);
    if (input.wasPressed('KeyN') && puedeEsperar()) { espera = { t: 0, salto: false, hacia: gameState.esDeDia ? 'noche' : 'dia' }; audio.play('cover'); }
  }

  // ── 🧭 El viaje rápido (CAMPO.viaje) ──
  /** El lugar de un destino: 'campamento' o el id de un pueblo del plano. */
  const destinoLugar = (id) => (id === 'campamento' ? lugar('campamento') : pueblos.find((p) => p.puebloId === id));
  const nombreDestino = (id) => (id === 'campamento' ? TC.mapa.campamento : nombreDe(id));
  /** Dónde estás: 'campamento', el id del pueblo, o null (en el medio de la nada). */
  function dondeEstoy() {
    for (const l of LUGARES) {
      if (l.id !== 'pueblo' && l.id !== 'campamento') continue;
      if (Math.hypot(l.x - yo.x, (l.y - yo.y) / PROF) < (CAMPO.radios[l.id] || 200)) return l.id === 'campamento' ? 'campamento' : l.puebloId;
    }
    return null;
  }
  /** Adónde puedes ir desde donde estás *(Santi: "desde el campamento base hacia cualquier pueblo. Desde los pueblos podés
   * volver al campamento o ir a otros pueblos. Si estás en el medio de la nada solo podés ir a tu campamento")*. */
  function destinosDeViaje() {
    const aqui = dondeEstoy(), P = pueblos.map((p) => p.puebloId);
    if (aqui === 'campamento') return P;
    if (aqui) return ['campamento', ...P.filter((p) => p !== aqui)];
    return ['campamento'];
  }
  /** Por qué no puedes viajar ahora (el texto), o null si puedes. */
  function porQueNoViajar() {
    if (yo.caido || carneo) return TC.viaje.ocupado;
    // (🧨 Con la mecha prendida o una por explotar, no.)
    // (🐛 Juez: y un barril de pólvora prendido, tampoco.)
    if (dinamita.encendida || dinamita.vuelan.length || dinamita.enElSuelo.length || dinamita.pendientes.length) return TC.viaje.ocupado;
    if (yo.aPie) return TC.viaje.aPie;
    if (CAMPO.carretas.activa && (asalto.ahora || Object.keys(asalto.defensas).length)) return TC.viaje.asalto;
    // (🔁 Juez: con acampados tirándote, tampoco.)
    if (CAMPO.acampados.activa && acampados.peleando()) return TC.viaje.asalto;
    return null;
  }
  /** Si (x, y) sirve para pararse con el caballo: ni piedra, ni mata, ni carreta, ni arriba de una meseta. */
  function libreParaLlegar(x, y) {
    if (chocaCon(x, y)) return false;
    const p = relieve.moverse(null, x, y, (a, b) => red.cerca(a, b, 70));
    return p.ok && !p.sobre;
  }
  /** Te pone a la entrada de `id`, del lado de `desde`, montado y quieto; y pasa lo que tardarías galopando. */
  function llegar(id, desde) {
    const l = destinoLugar(id), V = CAMPO.viaje, radio = (CAMPO.radios[l.id] || 200) * V.llega;
    const a0 = Math.atan2((desde.y - l.y) / PROF, desde.x - l.x);
    let p = null;
    for (const d of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.2, -2.2, Math.PI]) {
      const q = { x: l.x + Math.cos(a0 + d) * radio, y: l.y + Math.sin(a0 + d) * radio * PROF };
      if (q.x > 0 && q.y > 0 && q.x < ANCHO && q.y < ALTO && libreParaLlegar(q.x, q.y)) { p = q; break; }
    }
    if (!p) p = { x: l.x + Math.cos(a0) * radio, y: l.y + Math.sin(a0) * radio * PROF };
    tiempoParte += Math.hypot(p.x - desde.x, (p.y - desde.y) / PROF) / caballoBase().sprintSpeed;
    Object.assign(yo, { x: p.x, y: p.y, vel: 0, galope: false, sobre: null, alto: 0, choque: 0 });
    yo.rumbo = Math.atan2(l.y - p.y, l.x - p.x);
    const f = relieve.formaEn(yo.x, yo.y);
    if (f) { yo.sobre = f; yo.alto = f.alto; }
    polvo.limpiar();
    lupaMeta = lupaVista = lupaPide = 1; lupaEspera = 0;
  }
  function viajar(id) {
    const no = porQueNoViajar();
    if (no) { decir(no, 2.2); return; }
    mapaAbierto = false;
    viaje = { t: 0, destino: id, salto: false };
    audio.play('escape');
  }
  /** El fundido del viaje: a negro, el salto, y desde negro. Al campamento, entras directo. */
  function moverViaje(dt) {
    const V = CAMPO.viaje;
    viaje.t += dt;
    if (!viaje.salto && viaje.t >= V.fundido) {
      viaje.salto = true;
      if (viaje.destino === 'campamento') { viaje = null; usar({ tipo: 'campamento' }); return; }
      llegar(viaje.destino, { x: yo.x, y: yo.y });
      moverCarretas(0);
    }
    if (viaje.t >= 2 * V.fundido + V.negro) { decir(TC.viaje.llegaste(nombreDestino(viaje.destino)), 2.5); viaje = null; }
  }
  /** Dónde va cada destino en el mapa abierto (en el panel), para elegirlo con el mouse. */
  function destinosEnElMapa(w, h) {
    const G = geometriaMapa(w, h);
    return destinosDeViaje().map((id, i) => { const l = PLANO.lugares.find((o) => o.id === id), [x, y] = G.P(l.x, l.y); return { id, i, x, y }; });
  }
  /** En el mapa: el número o un clic sobre un destino, y vas. */
  function elegirEnElMapa() {
    if (!CAMPO.viaje.activa) return;
    const w = Math.floor(renderer.canvas.width / DENSIDAD), h = Math.floor(renderer.canvas.height / DENSIDAD);
    const D = destinosEnElMapa(w, h);
    for (const d of D) if (d.i < 9 && input.wasPressed('Digit' + (d.i + 1))) { viajar(d.id); return; }
    if (input.mouse.pressed) {
      const m = input.mouse, sobre = D.find((d) => Math.hypot(d.x - m.x, d.y - m.y) < 9);
      if (sobre) viajar(sobre.id);
    }
  }

  /** 🌇 Si se puede esperar (hasta la noche, o hasta el día): cerca de un lugar (no el campamento) o de una carreta. */
  function puedeEsperar() {
    const E = CAMPO.esperar;
    if (!E.activa || carneo) return false;
    // (🔁 No en medio de un asalto ni con una carreta defendiéndose: el salto de horas la movía kilómetros, con el conductor
    // y los pasajeros parados en el desierto.)
    if (CAMPO.carretas.activa && (asalto.ahora || Object.keys(asalto.defensas).length)) return false;
    // (🔁 Juez: ni con dinamita encendida, volando o en el suelo: la espera congelaba la mecha y estallaba horas después.)
    if (dinamita.encendida || dinamita.vuelan.length || dinamita.enElSuelo.length) return false;
    if (cerca && cerca.lugar && cerca.tipo !== 'campamento') return true;
    return CAMPO.carretas.activa && carretas.activas.some((c) => Math.hypot(c.x - yo.x, (c.y - yo.y) / PROF) < E.carretaA);
  }

  /** 🌇 La espera: el cielo tapa, a la mitad pasa el tiempo hasta la noche, y destapa. El mundo, quieto. */
  function esperar(dt) {
    const E = CAMPO.esperar;
    espera.t += dt;
    if (!espera.salto && espera.t >= E.tapa + E.cielo / 2) {
      espera.salto = true;
      const t = gameState.tiempo || { dia: 0, parte: 0 };
      // (de la mañana o la tarde, a la noche; de la noche o la madrugada, a la mañana)
      // (🛞 `partes`: las que se pidieron —arreglar una rueda—.)
      const hasta = espera.partes || (espera.hacia === 'noche' ? 2 - t.parte : partesHasta(gameState, 0));
      if (hasta > 0) { pasar(gameState, hasta); revisarHistoria(gameState); }
      tiempoParte = 0;
      moverCarretas(0);
    }
    if (espera.t >= E.tapa + E.cielo + E.destapa) {
      const luego = espera.luego;
      if (!luego) decir(espera.hacia === 'noche' ? TC.esperar.yaNoche : TC.esperar.yaDia, 2.5);
      espera = null;
      if (luego) luego();
    }
  }

  /** 🦌 Los animales, con lo que necesitan saber de ti: dónde estás, si galopás y cuánto hace que estás quieto. */
  function moverAnimales(dt) {
    if (!CAMPO.caza.activa) return;
    if (!quietoEn || Math.hypot(yo.x - quietoEn.x, yo.y - quietoEn.y) > 0.5) { quieto = 0; quietoEn = { x: yo.x, y: yo.y }; } else quieto += dt;
    const t = gameState.tiempo || { dia: 0, parte: 0 };
    const SN = CAMPO.caza.sentidos;
    tapan = !yo.aPie ? [] : obstaculosCerca(yo.x - SN.tapan - 20, yo.y - SN.tapan - 20, yo.x + SN.tapan + 20, yo.y + SN.tapan + 20)
      .filter((ob) => (COBERTURA[ob.tipo] || ob.tipo === 'arbusto') && Math.hypot(ob.x - yo.x, (ob.y - yo.y - 7) / PROF) < SN.tapan);
    fauna.actualizar(dt, { yo, quieto, dia: t.dia, parte: TIEMPO.partes[t.parte], como: SN.como[comoVoy()], tapado: tapadoPara, noche: !gameState.esDeDia });
  }

  /** 🛞 Las carretas: donde dice la hora; se paran si estás delante (tú o tu caballo suelto). */
  function moverCarretas(dt) {
    if (!CAMPO.carretas.activa) return;
    const t = gameState.tiempo || { dia: 0, parte: 0 };
    tiroReciente = Math.max(0, tiroReciente - dt);
    const TR = CAMPO.carretas.susto, M = carretas.POR_METRO;
    // 🐎 Lo que la asusta: tu tiro cerca, o tú viniendo al galope hacia ella.
    const asusta = (c) => {
      const ex = c.x - yo.x, ey = (c.y - yo.y) / PROF, d = Math.hypot(ex, ey);
      if (tiroReciente > 0 && d < TR.oye * M) return true;
      return !yo.aPie && yo.galope && d < TR.ve * M && Math.cos(yo.rumbo) * ex + Math.sin(yo.rumbo) * ey > 0;
    };
    // (Las que escapan campo traviesa no frenan porque estés delante: te esquivan —ver `carretas.terreno`—.)
    carretas.actualizar(dt, { dia: t.dia, parte: t.parte, va: tiempoParte }, (c) => asalto.retiene(c) || (!c.suelta && (carretas.delante(c, yo.x, yo.y + 7) || !!(caballo && carretas.delante(c, caballo.x, caballo.y + 7)))), asusta);
    asalto.actualizar(dt, { yo, apuntando: derecho() && !carneo, mira: mouseEnElMundo(), empuna: yo.empuna || 0 });
  }

  /** 👂👁️ Cómo vas, para los sentidos de los animales (ver CAMPO.caza.sentidos.como). */
  function comoVoy() {
    if (!yo.aPie) return yo.vel < 8 ? 'montadoQuieto' : yo.galope ? 'galope' : 'trote';
    if (yo.agachado) return yo.vel > 0 ? 'agachado' : 'agachadoQuieto';
    return yo.vel > 0 ? 'aPie' : 'aPieQuieto';
  }
  /**
   * 🌿 SI ESE ANIMAL NO TE PUEDE VER *(Santi: "estando entre los arbustos no te ven"; "las rocas también tapan")*: metido
   * en un arbusto, nadie; agachado, el que tiene una roca o un arbusto de los de al lado tuyo (`tapan`) en el medio.
   */
  let tapan = [];
  function tapadoPara(a) {
    if (!yo.aPie) return false;
    if (yo.arbusto) return true;
    if (!yo.agachado) return false;
    const px = yo.x, py = (yo.y + 7) / PROF, vx = a.x - px, vy = a.y / PROF - py, L2 = vx * vx + vy * vy;
    for (const ob of tapan) {
      const ox = ob.x - px, oy = ob.y / PROF - py, t = (ox * vx + oy * vy) / L2;
      if (t <= 0 || t >= 1) continue;
      const ex = ox - t * vx, ey = oy - t * vy, R = (A.obstaculoRadios[ob.tipo] ?? A.obstaculoRadio) + 3;
      if (ex * ex + ey * ey < R * R) return true;
    }
    return false;
  }
  /** 🌿 El arbusto en el que estás metido (a pie), o null. */
  function arbustoEn(x, y) {
    const radio = A.obstaculoRadios.arbusto;
    for (const ob of obstaculosCerca(x - 30, y - 30, x + 30, y + 30)) {
      if (ob.tipo !== 'arbusto') continue;
      const dx = (ob.x - x) / radio, dy = (ob.y - (y + 7)) / (radio * 0.5 + 2);
      if (dx * dx + dy * dy < 1) return ob;
    }
    return null;
  }

  /**
   * 🔪 CARNEAR lleva un rato: `carnear` segundos quieto, y mientras tanto el día corre más rápido (`rapidezCarnear`).
   * Si te movés, lo dejás. Al terminar, la carne y el cuero van al caballo, hasta lo que carga (`CAMPO.caza.carga`).
   */
  function empezarCarneo(presa) {
    carneo = { presa, t: 0, total: CAMPO.caza.animales[presa.tipo].carnear };
    yo.vel = 0; yo.galope = false; yo.empuna = 0; yo.trasTiro = 0;
    audio.play('cover');
  }
  function carnear(dt) {
    const mueve = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].some((k) => input.isDown(k));
    if (mueve || carneo.presa.comido) { carneo = null; decir(TC.carneoCortado, 2.5); return; }
    carneo.t += dt;
    tiempoParte += dt * (CAMPO.caza.rapidezCarnear - 1);
    if (carneo.t < carneo.total) return;
    const p = carneo.presa, A = CAMPO.caza.animales[p.tipo], K = CAMPO.caza.carga, carga = estado.carga;
    carneo = null;
    p.carneado = true;
    const n = A.carne[0] + Math.floor(Math.random() * (A.carne[1] - A.carne[0] + 1));
    const llevo = carga.carne.reduce((s, c) => s + c.n, 0), entra = Math.max(0, Math.min(n, K.carne - llevo));
    if (entra > 0) carga.carne.push({ n: entra, vence: (gameState.tiempo ? gameState.tiempo.dia : 0) + COMIDA.caza.desierto.dura });
    const cueros = Object.values(carga.cueros).reduce((s, k) => s + k, 0), cabe = cueros < K.cueros;
    if (cabe) carga.cueros[p.tipo] = (carga.cueros[p.tipo] || 0) + 1;
    // 🩸 El cuero agujereado vale menos: cada tiro que no fue a la cabeza le saca `tiros.cueroAgujero` (lo descuenta el almacén).
    const roto = Math.min(1, CAMPO.caza.tiros.cueroAgujero * (p.agujeros || 0));
    if (cabe && roto > 0) carga.menos = (carga.menos || 0) + A.cuero * roto;
    if (A.trofeo) carga.cuernos = (carga.cuernos || 0) + 1;
    decir(TC.carneaste({ animal: TC.animal[p.tipo], carne: entra, piel: cabe ? TC.piel(p.tipo) : null, cuernos: !!A.trofeo }), 3.5);
    if (n > entra) decir(TC.noCargaCarne(n - entra), 3.5);
    if (!cabe) decir(TC.noCargaCuero, 3.5);
    else if (roto > 0) decir(TC.cueroAgujereado(TC.piel(p.tipo), Math.round(roto * 100)), 3.5);
    audio.play('loot');
  }
  /** Al llegar al campamento, la carne baja a la despensa de la banda (la que se pudrió en el camino, no). */
  function descargar() {
    const carga = estado.carga, hoy = gameState.tiempo ? gameState.tiempo.dia : 0;
    const buena = carga.carne.filter((c) => c.vence >= hoy), n = buena.reduce((s, c) => s + c.n, 0);
    for (const c of buena) despensa(gameState).push({ n: c.n, vence: c.vence, carne: true });
    carga.carne = [];
    // 🔫 Lo de las carretas: la comida (seca, dura como la que se compra) a la despensa, y los bultos con lo demás que
    // se le vende al perista (gameState.owned.objetos).
    const comida = carga.comida || 0, bultos = (carga.bultos || []).length;
    if (comida) despensa(gameState).push({ n: comida, vence: hoy + COMIDA.duraProvision, carne: false });
    if (bultos) gameState.owned.objetos.push(...carga.bultos.map((o) => ({ ...o, dia: hoy })));
    carga.comida = 0; carga.bultos = [];
    if (comida || bultos) decir(TC.carreta.descargaste(bultos, comida), 3);
    return n;
  }

  function moverme(dt) {
    const K = CAMPO.caballo, cab = caballoBase();
    const dx = (input.isDown('KeyD') || input.isDown('ArrowRight') ? 1 : 0) - (input.isDown('KeyA') || input.isDown('ArrowLeft') ? 1 : 0);
    const dy = (input.isDown('KeyS') || input.isDown('ArrowDown') ? 1 : 0) - (input.isDown('KeyW') || input.isDown('ArrowUp') ? 1 : 0);
    const anda = dx !== 0 || dy !== 0;
    // El aguante: a galope se gasta, al trote o quieto se recupera.
    yo.galope = anda && !yo.reventado && (input.isDown('ShiftLeft') || input.isDown('ShiftRight'));
    // El suelo que pisás: las lomas, el arroyo, el vado frenan; el camino ayuda al trote.
    const RL = CAMPO.relieve, suelo = yo.sobre ? null : relieve.sueloEn(yo.x, yo.y);
    yo.escondido = !!(suelo && suelo.arroyo);
    let freno = 1;
    if (suelo) {
      if (suelo.lomas) freno *= RL.lento.lomas;
      if (suelo.arroyo) freno *= RL.lento.arroyo;
      if (suelo.vado) freno *= RL.lento.vado;
      if (suelo.camino && !yo.galope) freno *= RL.camino;
    }
    if (yo.galope) estado.aguante = Math.max(0, estado.aguante - (dt / K.galopeDura) * (suelo && suelo.lomas ? RL.galopeLomas : 1));
    else estado.aguante = Math.min(1, estado.aguante + dt / K.recupera);
    if (estado.aguante <= 0 && !yo.reventado) { yo.reventado = true; decir(TC.cansado); }
    if (yo.reventado && estado.aguante > 0.3) yo.reventado = false;

    if (anda) {
      const objetivo = Math.atan2(dy / PROF, dx);
      const dif = Math.atan2(Math.sin(objetivo - yo.rumbo), Math.cos(objetivo - yo.rumbo));
      const paso = K.giro * dt;
      yo.rumbo += Math.abs(dif) < paso ? dif : Math.sign(dif) * paso;
    }
    const fondo = freno * (!anda ? 0 : yo.reventado ? cab.sprintSpeed * K.paso : yo.galope ? cab.sprintSpeed : cab.sprintSpeed * K.trote);
    yo.vel += (fondo - yo.vel) * Math.min(1, dt * 4);
    if (yo.choque > 0) { yo.choque -= dt; yo.vel *= 0.3; }
    const nx = yo.x + Math.cos(yo.rumbo) * yo.vel * dt, ny = yo.y + Math.sin(yo.rumbo) * yo.vel * PROF * dt;
    pisar(nx, ny, dt);

    const crudo = Math.sin(yo.rumbo) * 4;
    if (Math.abs(crudo - yo.pose) > 0.8) yo.pose = Math.max(-4, Math.min(4, Math.round(crudo)));
    // El reloj de la zancada: más lento al trote. Cada zancada suena y levanta polvo, como en la huida.
    const antes = Math.floor(casco / CONFIG.ambiente.zancadaCada);
    casco += dt * (yo.vel / cab.sprintSpeed);
    if (yo.vel > 30 && Math.floor(casco / CONFIG.ambiente.zancadaCada) !== antes) {
      audio.play('zancada');
      polvo.sembrar({ x: yo.x, y: yo.y - yo.alto, suelo: 0, rumbo: yo.rumbo, fuerza: yo.galope ? 1 : 0.5, cuantas: yo.galope ? 5 : 3, pisadas: PISADAS });
    }
  }

  /**
   * 🚶 A PIE *(Santi: "las mecánicas del jugador dentro de este campo")*: James camina como en el tren (la misma
   * velocidad y los mismos dibujos, 8 direcciones y 8 cuadros) y con [ESPACIO] va agachado, más despacio. Los animales
   * te notan desde más cerca (`CAMPO.caza.sentidos`): así se puede acechar. El caballo descansa mientras tanto.
   * 🌿 Al arbusto te metés casi adentro, más despacio, y te tapa.
   */
  function moverAPie(dt) {
    const P = CAMPO.aPie;
    const dx = (input.isDown('KeyD') || input.isDown('ArrowRight') ? 1 : 0) - (input.isDown('KeyA') || input.isDown('ArrowLeft') ? 1 : 0);
    const dy = (input.isDown('KeyS') || input.isDown('ArrowDown') ? 1 : 0) - (input.isDown('KeyW') || input.isDown('ArrowUp') ? 1 : 0);
    // 🛡️ [SHIFT]: pegarte a lo que tengas al lado, o despegarte (ver `CAMPO.cubrirse`).
    if (input.wasPressed('ShiftLeft') || input.wasPressed('ShiftRight')) {
      if (yo.cubierto) yo.cubierto = null;
      else { yo.cubierto = coberturaAlLado(); if (yo.cubierto) audio.play('cover'); else decir(TC.sinCobertura, 1.4); }
    }
    seguirCubierto();
    // (Pegado, agachado; con clic derecho te asomas: parado, a la vista.)
    yo.agachado = input.isDown('Space') || (!!yo.cubierto && !input.mouse.right);
    yo.galope = false;
    estado.aguante = Math.min(1, estado.aguante + dt / CAMPO.caballo.recupera);
    if (yo.reventado && estado.aguante > 0.3) yo.reventado = false;
    const suelo = yo.sobre ? null : relieve.sueloEn(yo.x, yo.y);
    yo.escondido = !!(suelo && suelo.arroyo);
    if (!dx && !dy) { yo.vel = 0; pisar(yo.x, yo.y, dt); yo.arbusto = arbustoEn(yo.x, yo.y); return; }
    const largo = Math.hypot(dx, dy);
    yo.vel = (yo.agachado ? P.agachado : P.trota) * (yo.arbusto ? P.enArbusto : 1);
    yo.mira = Math.atan2(dy, dx);
    pisar(yo.x + (dx / largo) * yo.vel * dt, yo.y + (dy / largo) * yo.vel * PROF * dt, dt);
    yo.arbusto = arbustoEn(yo.x, yo.y);
  }

  /**
   * 🛡️ LO QUE TE PUEDE TAPAR, CERCA DE (x, y) (2026-11-30, cubrirse con [SHIFT]): las piedras, troncos y algarrobos (las
   * coberturas del campo) y lo de los campamentos (carpas, cajones, barriles, carretas). [{ x, y, r }]: el medio de lo
   * que choca y su medio ancho.
   */
  function coberturasCerca(x, y, lejos) {
    const out = [];
    for (const ob of obstaculosCerca(x - lejos - 80, y - lejos - 80, x + lejos + 80, y + lejos + 80)) {
      if (!COBERTURA[ob.tipo] || ob.golpeado) continue;
      const hu = huellaDe(ob);
      out.push({ x: hu ? hu.cx : ob.x, y: ob.y, r: hu ? hu.rx : (A.obstaculoRadios[ob.tipo] ?? A.obstaculoRadio) });
    }
    if (CAMPO.acampados.activa) {
      for (const t of acampados.carpasCerca(x - lejos - 40, y - lejos - 40, x + lejos + 40, y + lejos + 40) || []) {
        out.push(t.forma === 'carreta' ? { x: t.x + 2, y: t.y, r: 28 } : t.forma === 'baja' ? { x: t.x, y: t.y, r: t.r } : { x: t.x, y: t.y, r: 30 });
      }
    }
    if (pueblo) out.push(...pueblo.coberturas(x, y, lejos));   // (🛢️ las cosas de la calle)
    return out;
  }
  /** La cobertura más cerca de tus pies, si está a menos de `alcance` metros de su borde: { x, y, r, nx, ny }, o null. */
  function coberturaAlLado() {
    const K = CAMPO.cubrirse, M = carretas.POR_METRO, px = yo.x, py = yo.y + 7;
    let mejor = null, dm = Infinity;
    for (const c of coberturasCerca(px, py, K.alcance * M)) {
      const d = Math.hypot(px - c.x, (py - c.y) / PROF) - c.r;
      if (d < K.alcance * M && d < dm) { dm = d; mejor = c; }
    }
    if (!mejor) return null;
    const c = { ...mejor };
    ponerLado(c);
    return c;
  }
  /** Para qué lado de la cobertura estás (`nx`, `ny`: de ella hacia ti, en el suelo). */
  function ponerLado(c) {
    const vx = yo.x - c.x, vy = (yo.y + 7 - c.y) / PROF, d = Math.hypot(vx, vy) || 1;
    c.nx = vx / d; c.ny = vy / d;
    return d - c.r;
  }
  /** Pegado: te seguís moviendo alrededor de ella (agachado). Si te alejás de más, te despegás. */
  function seguirCubierto() {
    if (!yo.cubierto) return;
    if (!yo.aPie || ponerLado(yo.cubierto) > CAMPO.cubrirse.alcance * carretas.POR_METRO) yo.cubierto = null;
  }
  /**
   * 🛡️ Si estás pegado a algo que te tapa de alguien parado en (x, y): del otro lado de la cobertura, dentro de `cubre`
   * radianes de la línea que va de ti a ella. Asomado (clic derecho), no te tapa.
   */
  function cubiertoDe(x, y) {
    const c = yo.cubierto;
    if (!c || !yo.aPie || input.mouse.right) return false;
    const vx = x - yo.x, vy = (y - (yo.y + 7)) / PROF, d = Math.hypot(vx, vy) || 1;
    return (vx / d) * -c.nx + (vy / d) * -c.ny > Math.cos(CAMPO.cubrirse.cubre);
  }

  /**
   * 🏘️ Si lo que se pisa es un golpe (una piedra, una carreta: te frena de un saque) o no. Lo del pueblo —paredes,
   * cercos, palenques— no: contra eso te deslizas, a pie y a caballo, para que andar por las calles no sea pegarse.
   */
  const golpea = (c) => !!c && !c.pueblo;

  /** Pisar un lugar nuevo (montado o a pie): lo alto, el agua, las cosas con que se choca y el borde de la región. */
  function pisar(nx, ny, dt) {
    // Lo alto no se cruza: se sube y se baja por las subidas; el agua, por los vados.
    const paso = relieve.moverse(yo.sobre, nx, ny, (x, y) => red.cerca(x, y, 70));
    if (!paso.ok) {
      yo.vel *= 0.2;
      decir(TC.noSePasa[paso.motivo] || TC.noSePasa.barranca, 1.6);
    } else if (!yo.aPie && yo.vel > 20 && !paso.sobre && golpea(chocaYo(nx, ny))) {
      yo.choque = 0.35;
      audio.play('hitWall');
    } else if (!paso.sobre && chocaYo(nx, ny, yo.aPie) && !chocaYo(yo.x, yo.y, yo.aPie)) {
      // 🔁 (2026-11-29, Santi: arreglar los choques. Antes, a pie te quedabas clavado aunque sólo rozaras la piedra, y a
      // caballo despacio la atravesabas: ahora, a pie o al paso, te deslizás por el borde: se busca, girando de a poco
      // para un lado y para el otro, el rumbo más parecido al que querés que esté libre, y se avanza por ahí, más lento
      // cuanto más giró. Si no hay por dónde, frenás. Si ya estás encimado —al bajarte del caballo—, salís.)
      const puede = (x, y) => { if (chocaYo(x, y, yo.aPie)) return false; const p = relieve.moverse(yo.sobre, x, y, (a, b) => red.cerca(a, b, 70)); return p.ok && p.sobre === yo.sobre; };
      const mx = nx - yo.x, my = (ny - yo.y) / PROF;
      let salio = false;
      for (const giro of [0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.45, -1.45]) {
        const c = Math.cos(giro), s = Math.sin(giro), gx = (mx * c - my * s) * c, gy = (mx * s + my * c) * c;
        if (puede(yo.x + gx, yo.y + gy * PROF)) { yo.x += gx; yo.y += gy * PROF; salio = true; break; }
      }
      // (🏘️ De frente contra una pared del pueblo, a galope: el golpe, pero sin rebotar.)
      if (!salio) { if (!yo.aPie && yo.vel > CAMPO.aPie.bajarHasta * 4) { yo.choque = 0.2; audio.play('hitWall'); } yo.vel = 0; }
    } else {
      if (paso.sobre !== yo.sobre) decir(paso.sobre ? TC.subiste(paso.sobre.nombre) : TC.bajaste, 1.8);
      yo.sobre = paso.sobre; yo.x = nx; yo.y = ny;
    }
    // La altura se sube y se baja de a poco (el sendero).
    const meta = yo.sobre ? yo.sobre.alto : 0, sube = (Math.max(meta, yo.alto) / CAMPO.relieve.subidaTarda) * dt;
    yo.alto = Math.abs(meta - yo.alto) <= sube ? meta : yo.alto + Math.sign(meta - yo.alto) * sube;
    // El borde de la región.
    // 🧱 (Al norte y al oeste no se llega: la sierra y el malpaís. Al este y al sur sí: el cartel dice qué hay más allá.)
    const lado = yo.x < 0 ? 'oeste' : yo.x > ANCHO ? 'este' : yo.y < 0 ? 'norte' : yo.y > ALTO ? 'sur' : null;
    yo.x = Math.max(0, Math.min(ANCHO, yo.x)); yo.y = Math.max(0, Math.min(ALTO, yo.y));
    if (lado && !carteles.some((c) => c.texto === TC.borde[lado])) decir(TC.borde[lado], 3);
  }

  /** 🚶 [F]: bajarte del caballo (frenado) o volver a subir (al lado de él). */
  function bajarOSubir() {
    const P = CAMPO.aPie;
    if (!yo.aPie) {
      if (yo.vel > P.bajarHasta) { decir(TC.frenaParaBajar, 1.6); return; }
      caballo = { x: yo.x, y: yo.y, rumbo: yo.rumbo, pose: yo.pose, sobre: yo.sobre, alto: yo.alto };
      yo.cubierto = null;
      // (Te bajás adelante del caballo, un poco más cerca de la cámara: así no te tapa.)
      yo.aPie = true; yo.vel = 0; yo.y += P.bajaAdelante; yo.mira = Math.PI / 2;
      audio.play('cover');
      return;
    }
    if (Math.hypot(caballo.x - yo.x, (caballo.y - yo.y) / PROF) > P.subir) { decir(TC.caballoLejos, 1.6); return; }
    Object.assign(yo, { x: caballo.x, y: caballo.y, rumbo: caballo.rumbo, pose: caballo.pose, sobre: caballo.sobre, alto: caballo.alto });
    yo.aPie = false; yo.agachado = false; yo.arbusto = null; yo.vel = 0; caballo = null; yo.cubierto = null;
    audio.play('cover');
  }

  /** El tiempo pasa mientras cabalgás (no en los menús ni con el mapa abierto). */
  function pasarElTiempo(dt) {
    // 🔁 Sólo el reloj de adentro (las carretas): la parte del día, y la luz, quedan las de la salida. Antes, cada
    // `segundosPorParte` pasaba una parte y la luz cambiaba de golpe *(Santi: "se ve muy directo y fuerte el
    // cambio")*. El tiempo pasa esperando hasta la noche ([N]) y al volver al campamento.
    tiempoParte += dt;
  }

  /** Lo que se ve de lejos: la granja (queda en el mapa) y el campamento de los Rennick. */
  function mirarAlrededor() {
    const g = lugar('granja');
    if (!estado.vistos.includes('granja') && Math.hypot(g.x - yo.x, (g.y - yo.y) / PROF) < 500) estado.vistos.push('granja');
    const r = lugar('rennick');
    if (!estado.vistos.includes('rennick') && Math.hypot(r.x - yo.x, (r.y - yo.y) / PROF) < CAMPO.rennick.seVeDesde) {
      estado.vistos.push('rennick');
      anotar(gameState, 'encontrasteRennick');
      decir(TC.rennick.encontraste, 3.5);
      audio.play('relincho');
    }
  }

  // ── Disparar (a los berrendos) ──
  function mouseEnElMundo() {
    const m = input.mouse;
    const px = m.px !== undefined ? m.px : m.x * DENSIDAD, py = m.py !== undefined ? m.py : m.y * DENSIDAD;
    return { x: camara().x + px / lupa(), y: camara().y + py / lupa() };
  }

  /**
   * 🆕 APUNTAR: con el clic derecho apretado, o un rato después de tirar, James saca el arma y apunta al mouse (el dibujo
   * del tren, ver lienzoJineteApunta). Si no, va con las dos manos en las riendas y el arma en la funda.
   */
  function apuntar(dt) {
    yo.trasTiro = Math.max(0, (yo.trasTiro || 0) - dt);
    yo.fogonazo = Math.max(0, (yo.fogonazo || 0) - dt);
    const quiere = !carneo && (derecho() || yo.trasTiro > 0);
    yo.empuna = Math.max(0, Math.min(1, (yo.empuna || 0) + (quiere ? dt / CAMPO.apuntar.saca : -dt / CAMPO.apuntar.guarda)));
    // 🎯 La mira, como en el asalto: el clic derecho la cierra en `mira.tiempoCierre`, y cada tiro la abre (el retroceso).
    const M = CONFIG.mira, objetivo = derecho() && !carneo ? 1 : 0, paso = dt / M.tiempoCierre;
    yo.apuntado = yo.apuntado < objetivo ? Math.min(1, yo.apuntado + paso) : Math.max(0, yo.apuntado - paso);
    yo.retroceso = Math.max(0, yo.retroceso - (arma.retroceso || 0) / M.retrocesoDecayTiempo * dt);
    // 🔫 Recargar, bala por bala (CAMPO.recarga): cada [R] mete una; las que apretás mientras entra una, en fila.
    if (yo.recargando > 0) {
      yo.recargando -= dt;
      if (yo.recargando <= 0) {
        yo.recargando = 0; yo.balas = Math.min(arma.magazine, yo.balas + 1);
        audio.play('recargaGuardia');
        if (yo.fila > 0 && yo.balas < arma.magazine) { yo.fila -= 1; yo.recargando = porBala(); } else yo.fila = 0;
      }
    }
    if (input.wasPressed('KeyR') && !carneo) {
      const entrando = yo.recargando > 0 ? 1 : 0;
      if (yo.balas + entrando + yo.fila < arma.magazine) { if (entrando) yo.fila += 1; else yo.recargando = porBala(); }
    }
  }
  /** Lo que tarda tu arma en meter una bala. */
  const porBala = () => CAMPO.recarga.porBala[arma.id] ?? CAMPO.recarga.otra;

  /**
   * 🎯 CUÁNTO SE PUEDE IR LA BALA (en radianes), la misma cuenta del asalto (`dispersionActual`): la del arma suelta o
   * apuntada, más el retroceso. A caballo andando, por `dispersionACaballo` de la huida; montado y quieto, por
   * `tiros.montadoQuieto`; a pie, como en el asalto.
   */
  function dispersion() {
    const suelta = arma.spread, apuntada = arma.spreadApuntado ?? suelta;
    const base = suelta + (apuntada - suelta) * yo.apuntado + yo.retroceso;
    return base * (yo.aPie ? 1 : yo.vel > 8 ? HUIDA.jugador.dispersionACaballo : CAMPO.caza.tiros.montadoQuieto);
  }

  /**
   * 💥 EL TIRO, COMO EN LA HUIDA Y EL ASALTO *(Santi: "haz el apuntado del jugador como en la huida y el asalto")*: la
   * bala sale de la boca del caño hacia la mira, corrida por la dispersión, y viaja con la velocidad y el alcance del
   * arma. La escopeta, sus perdigones en abanico. La fuerza es la del arma en el asalto (`damage` × `factorBala`, o
   * `factorPerdigon` cada perdigón) y baja con la distancia igual que allá (`caida`).
   */
  function disparar(dt) {
    yo.fuego = Math.max(0, yo.fuego - dt);
    // (Disparar corta la fila de la recarga: la bala que está entrando termina, las demás no.)
    if (input.mouse.pressed && yo.fila > 0) yo.fila = 0;
    // (🔁 También el recién apretado: con un clic cortito —apretar y soltar entre dos cuadros— `down` ya era false y el tiro se
    // perdía. Santi: "arreglá el click cortito".)
    if (!(input.mouse.down || input.mouse.pressed) || yo.fuego > 0 || carneo || yo.recargando > 0) return;
    // 🛡️ (Pegado a una cobertura, primero te asomas —clic derecho—, como en el tren.)
    if (yo.cubierto && yo.aPie && !input.mouse.right) { if (input.mouse.pressed) audio.play('cock'); return; }
    // 🧨 (Con la dinamita encendida en una mano, sólo un arma corta: el revólver. Santi: "si tenés revólver o arma corta
    // con click izquierdo podés seguir disparando".)
    if (dinamita.encendida && (arma.perdigones || arma.id === 'winchester')) return;
    // (Sin balas: clic, y nada. No recarga solo.)
    if (yo.balas <= 0) { if (input.mouse.pressed) audio.play('cock'); return; }
    yo.fuego = arma.fireRate || 0.4;
    yo.balas -= 1;
    tiroReciente = 0.2;   // (🐎 las carretas que lo oyen se ponen al trote)
    if (CAMPO.carretas.activa) asalto.oirTiro(yo.x, yo.y);
    if (CAMPO.acampados.activa) acampados.oirTiro(yo.x, yo.y);   // (⛺ los acampados se paran a mirar, o escapan)
    if (CAMPO.ley.activa) ley.oirTiro(yo.x, yo.y);   // (⚖️ en el alto, tirar es pelear)
    // (🐛 Juez: con los pies —`oirTiro` mira en qué sala estás por los pies—, y avisando que el tiro es tuyo.)
    if (vecinos) vecinos.oirTiro(yo.x, yo.y + 7, false, true);   // (🚶 la gente del pueblo corre)
    // (El tiro sale en el momento: el brazo se levanta de golpe y queda arriba un rato.)
    yo.empuna = 1; yo.trasTiro = CAMPO.apuntar.queda; yo.fogonazo = 0.08;
    audio.play(arma.perdigones ? 'escopetazo' : arma.id === 'winchester' ? 'rifleGuardia' : 'playerShot');
    const m = mouseEnElMundo(), C = CAMPO.caza, rng = services.rng;
    const [bx, by] = yo.boca || [yo.x, yo.y - 12];
    const hacia = Math.atan2(m.y - by, m.x - bx), medio = dispersion(), mira = CONFIG.mira;
    // (`meta`: adonde iba la mira, ya corrida por la dispersión: ahí pega si cae sobre el animal; ver fauna.impacto.)
    const lejos = Math.hypot(m.x - bx, m.y - by);
    const bala = (a, fuerza) => {
      const meta = [bx + Math.cos(a) * lejos, by + Math.sin(a) * lejos];
      // (`apuntado` y `factor`: para el daño a la gente, el del tren —ver `golpeDe`—.)
      tiros.push({ x: bx, y: by, vx: Math.cos(a) * arma.bulletSpeed, vy: Math.sin(a) * arma.bulletSpeed, recorrido: 0, fuerza, meta, aPie: !!yo.aPie, sx: bx, sy: by, largo: lejos, alto: !yo.aPie, conductor: CAMPO.carretas.activa ? asalto.apuntado(meta) : null,
        apuntado: yo.apuntado || 0, factor: arma.perdigones ? arma.factorPerdigon : 1, px: yo.x, py: yo.y + 7 });
    };
    if (arma.perdigones) {
      for (let i = 0; i < arma.perdigones; i++) bala(hacia + (i / (arma.perdigones - 1) - 0.5) * 2 * medio + rng.spread(medio / arma.perdigones), arma.damage * arma.factorPerdigon);
    } else bala(hacia + rng.spreadDeTiro(medio, mira.fallaChance, mira.fallaMultiplicador), arma.damage * (arma.factorBala ?? 1));
    yo.retroceso += arma.retroceso || 0;
    // El tiro (pegue o no) espanta todo lo que hay alrededor… un instante después: la bala llega antes que el susto.
    espantos.push({ t: C.tiros.reaccion, x: yo.x, y: yo.y });
  }

  /**
   * 🔪 EL CUERPO A CUERPO, EL DEL TREN (2026-12-03) *(Santi: "hacé el ataque cuerpo a cuerpo tal cual está en el tren, con
   * el cuchillo y el culatazo y sus funciones y todo eso")*: la ruedita del mouse, a pie. Lo que tienes para pegar es lo
   * del tren (`gameState.melee`, data/melee.js: la culata, o el cuchillo si lo compraste), con sus tiempos: el brazo
   * arranca ya y el golpe cuenta a los `impacto` segundos, cuando el dibujo pega (con el arma larga, `armaLarga`). Las
   * reglas son las de systems/melee.js:
   *  - al civil (no pelea, como un pasajero): el cuchillo lo mata, callado; la culata lo deja desmayado;
   *  - por la espalda a uno que no te está peleando, al dormido y al indefenso (desmayado o con las manos arriba): el
   *    cuchillo lo mata sin un tiro; la culata lo desmaya `CONFIG.melee.noqueoDuracion` segundos —y al despertar da la
   *    alarma—;
   *  - de frente, el forcejeo: el daño del arma (`damage`, en tiros de los de antes) y lo deja aturdido un momento.
   * A quién: el más cerca a `CONFIG.melee.range` y dentro del arco del golpe, hacia la mira; los que pelean, primero.
   */
  function cuerpoACuerpo(dt) {
    yo.manoEspera = Math.max(0, (yo.manoEspera || 0) - dt);
    if (yo.mano) {
      yo.mano.t += dt;
      if (yo.caido || !yo.aPie) yo.mano = null;
      else {
        if (yo.mano.pendiente && yo.mano.t >= yo.mano.impacto) { yo.mano.pendiente = false; pegarConLaMano(yo.mano); }
        if (yo.mano && yo.mano.t >= yo.mano.dura) yo.mano = null;
      }
    }
    if (!input.wheelMoved() || yo.manoEspera > 0 || carneo || yo.caido) return;
    if (!yo.aPie) { decir(TC.mano.bajate, 2); return; }
    const mel = meleeActual(gameState), larga = arma.id === 'winchester' || arma.id === 'escopeta';
    const t = larga && mel.armaLarga ? { ...mel, ...mel.armaLarga } : mel;
    yo.manoEspera = mel.cooldown;
    audio.play('swing');
    // (Sin animación —el hacha—, pega en el acto, como en el tren.)
    yo.mano = { t: 0, pendiente: true, mel, impacto: t.impacto || 0, dura: t.impacto ? t.golpeDura : 0, aturde: t.stagger || CONFIG.melee.stagger };
  }
  const difAng = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  /** 🔪 Un culatazo con su animación que, al pegar, hace `alPegar` (el del que tiene las manos arriba). */
  function culatazoA(alPegar) {
    const mel = MELEE.culata, larga = arma.id === 'winchester' || arma.id === 'escopeta';
    const t = larga ? { ...mel, ...mel.armaLarga } : mel;
    audio.play('swing');
    yo.mano = { t: 0, pendiente: true, mel, impacto: t.impacto, dura: t.golpeDura, aturde: 0, alPegar };
  }
  /** 🔪 El golpe, en el cuadro del impacto. */
  function pegarConLaMano(g) {
    if (g.alPegar) { g.alPegar(); return; }
    const Mc = CONFIG.melee, Me = carretas.POR_METRO, mel = g.mel, pies = yo.y + 7, alcance = Mc.range / Me, m = mouseEnElMundo();
    // (Desde tu pecho —13 sobre los pies— hacia la mira, que va sobre el cuerpo del otro: queda la dirección por el suelo.)
    const hacia = Math.atan2((m.y - (pies - 13)) / PROF, m.x - yo.x);
    const lista = [
      ...(vecinos ? vecinos.aMano(yo.x, pies, alcance) : []),
      ...(CAMPO.acampados.activa ? acampados.aMano(yo.x, pies, alcance) : []),
      ...(CAMPO.ley.activa ? ley.aMano(yo.x, pies, alcance) : []),
      ...(CAMPO.carretas.activa ? asalto.aMano(yo.x, pies, alcance) : []),
    ];
    let b = null, mejor = Infinity;
    for (const o of lista) {
      const dx = o.x - yo.x, dy = (o.y - pies) / PROF, d = Math.hypot(dx, dy);
      if (d > 2 && Math.abs(difAng(hacia, Math.atan2(dy, dx))) > Mc.arc) continue;
      const peso = d + (o.civil ? 1000 : 0);   // (los que pelean, primero: como los guardias en el tren)
      if (peso < mejor) { mejor = peso; b = o; }
    }
    if (!b) return;   // (al aire)
    // (¿Por la espalda? Desde él hacia ti, contra para dónde mira —el ángulo de la pantalla, como su `mira`—.)
    const aMi = Math.atan2(pies - b.y, yo.x - b.x);
    const deEspaldas = b.mira != null && Math.abs(difAng(b.mira, aMi)) > Math.PI - Mc.backArc;
    if (b.civil || b.dormido || b.indefenso || (!b.atento && deEspaldas)) {
      audio.play('takedown');
      if (mel.noquea) b.noquear(Mc.noqueoDuracion); else b.matar();
      return;
    }
    audio.play('melee');
    b.golpear(mel.damage * CONFIG.golpe.danio.puntosPorTiro.guardia, g.aturde);
    // 🥊 (Y lo echa para atrás, lejos de ti, como en el tren: un respiro para el segundo golpe o para irte.)
    if (b.empujar) b.empujar(Math.atan2((b.y - pies) / PROF, b.x - yo.x));
  }

  /**
   * 💥 Lo que lleva tu bala para pegarle a una persona como en el tren (`danioEnColumna`, world/cuerpos.js): adonde
   * estaba la mira, cuánto apuntaste, qué parte del alcance recorrió, la caída de tu arma y el factor del perdigón.
   */
  const golpeDe = (b) => ({ deJugador: true, meta: b.meta, apuntado: b.apuntado, lejos: b.recorrido / arma.range, caida: arma.caida, factor: b.factor,
    // (🛡️ La cobertura baja delante del que recibe: desde tus pies cuando tiraste. Montado, tu bala le pasa por encima.)
    baja: b.aPie ? (col) => bajaDelante(b.px, b.py, col) : null, alTapar: () => reventarBaja(null) });
  /** 💥 Las balas en vuelo: avanzan, pegan en el primer animal que cruzan (ver fauna.impacto) o se pierden. */
  let espantos = [];
  function moverBalas(dt) {
    // (Las balas del juego van más lentas que las de verdad, para que se vean: el susto espera a que terminen su vuelo.)
    for (const e of espantos) if (!tiros.length && (e.t -= dt) <= 0) fauna.espantar(e.x, e.y, CAMPO.caza.espantaTiro);
    espantos = espantos.filter((e) => e.t > 0);
    const caida = arma.caida || { plenoHasta: 1, alFinal: 1 };
    for (const b of tiros) {
      const x0 = b.x, y0 = b.y;
      b.x += b.vx * dt; b.y += b.vy * dt; b.antes = [x0, y0];
      b.recorrido += Math.hypot(b.x - x0, (b.y - y0) / PROF);
      if (b.recorrido > arma.range) { b.fin = true; if (CAMPO.acampados.activa) acampados.caeBala(b.x, b.y); continue; }
      // 🪨 (Una piedra en el medio: la bala llega hasta ahí y no sigue. Lo que esté antes de la piedra, sí le pega.)
      const pi = piedraEnElTiro(x0, y0, b.x, b.y, b), hx = pi ? pi.x : b.x, hy = pi ? pi.y : b.y;
      // 🔫 (El conductor de una carreta: la bala lo mata. La lona la para; la madera, sólo si tiraste a pie.)
      const enCarreta = CAMPO.carretas.activa && asalto.bala(x0, y0, hx, hy, b.conductor, b.aPie, golpeDe(b));
      if (enCarreta) { b.fin = true; audio.play(enCarreta === 'tela' || enCarreta === 'madera' ? 'hitWall' : 'hitFlesh'); continue; }
      // ⛺ (La gente de un campamento de paso.)
      const enGente = CAMPO.acampados.activa && acampados.bala(x0, y0, hx, hy, golpeDe(b));
      if (enGente) { b.fin = true; audio.play(enGente === 'tapa' ? 'hitWall' : 'hitFlesh'); continue; }
      // ⚖️ (Los alguaciles.)
      // (🪨 'tapa': la piedra baja delante de un cazador agachado se la llevó.)
      const enLey = CAMPO.ley.activa && ley.bala(x0, y0, hx, hy, golpeDe(b));
      if (enLey) { b.fin = true; audio.play(enLey === 'tapa' ? 'hitWall' : 'hitFlesh'); continue; }
      // 🚶 (La gente del pueblo: no tiene arma, un tiro la mata.)
      const enVecino = vecinos && vecinos.bala(x0, y0, hx, hy, golpeDe(b));
      if (enVecino) { b.fin = true; audio.play(enVecino === 'tapa' ? 'hitWall' : 'hitFlesh'); continue; }
      const golpe = fauna.impacto(x0, y0, hx, hy, b.meta);
      if (!golpe) { if (pi) { b.fin = true; audio.play('hitWall'); if (CAMPO.acampados.activa) acampados.caeBala(pi.x, pi.y); } continue; }
      b.fin = true;
      const lejos = b.recorrido / arma.range;
      const fuerza = b.fuerza * (lejos > caida.plenoHasta ? 1 + (caida.alFinal - 1) * (lejos - caida.plenoHasta) / Math.max(0.001, 1 - caida.plenoHasta) : 1);
      const murio = fauna.herir(golpe.a, fuerza, golpe.zona, golpe.x, golpe.y, [yo.x, yo.y]);
      audio.play('hitFlesh');
      if (!murio) decir(TC.heriste(TC.animal[golpe.a.tipo]), 2.5);
    }
    tiros = tiros.filter((b) => !b.fin);
  }

  // ── Usar con [E] ──
  function queHayCerca() {
    // 🧾 (El alguacil que vino a cobrarte la multa: lo primero.)
    const multa = CAMPO.ley.activa ? ley.multa() : null;
    if (multa && multa.llego) return { tipo: 'multa', multa };
    const al = CAMPO.alcance;
    const presa = fauna.presaCerca(yo.x, yo.y, al);
    // 🔪 Se carnea a pie *(paso 4: "hoy James carnea montado, y eso no tiene sentido")*: montado, te dice que te bajes.
    if (presa) return { tipo: 'presa', presa, montado: !yo.aPie };
    // 🔫 La carreta que frenaste (montado o a pie).
    const carreta = CAMPO.carretas.activa ? asalto.cerca(yo) : null;
    if (carreta) return { tipo: 'carreta', carreta };
    // ⛺ Un campamento de paso (montado o a pie: no se "entra", se llega al fuego).
    const acamp = CAMPO.acampados.activa ? acampados.cerca(yo) : null;
    if (acamp) return { tipo: 'acampado', acamp };
    // 🏘️ En el pueblo: la gente y las puertas (world/pueblo.js). A pie se entra; a caballo, te dice que te bajes.
    if (pueblo && pueblo.dentroDe(yo.x, yo.y, 20)) {
      const pies = yo.y + 7;
      // (🙌 El que tiene las manos arriba: robarle —a pie—, o el culatazo.)
      const rh = vecinos && vecinos.rendidoCerca(yo.x, pies);
      if (rh) return { tipo: 'rendido', rendido: rh, montado: !yo.aPie };
      const v = vecinos && vecinos.cerca(yo.x, pies);
      if (v) return { tipo: 'vecino', vecino: v };
      // (📟 El poste del telégrafo, a pie y con el cable entero.)
      if (yo.aPie && CAMPO.ley.activa && pueblo.posteCerca(yo.x, pies) && !ley.cableCortado()) return { tipo: 'cable' };
      // (⚖️ El tablero de los buscados, en la oficina del sheriff.)
      if (yo.aPie && pueblo.cartelesCerca(yo.x, pies)) return { tipo: 'carteles' };
      // (🔒 La armería, de noche: la puerta cerrada.)
      const ce = yo.aPie && pueblo.cerradaCerca(yo.x, pies);
      if (ce) return { tipo: 'cerrada', e: ce };
      const p = pueblo.puertaCerca(yo.x, pies);
      if (p) return { tipo: !yo.aPie && seEntra(p.e) ? 'puertaMontado' : 'puerta', puerta: p };
    }
    // 🚶 A pie no se entra a ningún lado: primero, el caballo.
    if (yo.aPie) return caballo && Math.hypot(caballo.x - yo.x, (caballo.y - yo.y) / PROF) <= CAMPO.aPie.subir ? { tipo: 'montar' } : null;
    let mejor = null, dMejor = Infinity;
    for (const l of LUGARES) {
      if (l.id === 'rennick' && !estado.vistos.includes('rennick')) continue;
      if (esElPueblo(l)) continue;   // (🏘️ a éste ya no se "entra": se cabalga adentro)
      const d = Math.hypot(l.x - yo.x, (l.y - yo.y) / PROF);
      const radio = CAMPO.radios[l.id] || al * 2;
      if (d < radio && d < dMejor) { mejor = l; dMejor = d; }
    }
    return mejor ? { tipo: mejor.id, lugar: mejor } : null;
  }

  /** 🏘️ Las puertas que llevan adentro: las de un interior (pantalla aparte). (El almacén es un puesto en la calle: se
   * compra también a caballo.) */
  const seEntra = (e) => !!INTERIORES[e.id];
  /** Cómo se llama, para los carteles de [E]: "la cantina"; null si no se entra. */
  const nombreDePuerta = (e) => TC.pueblo.nombres[e.id] || null;

  /**
   * 🏘️ Una puerta del pueblo: las tiendas llevan a su interior (scenes/interiorScene.js) y el almacén abre el mostrador,
   * como en el pueblo de antes (cerrados de noche los que cierran); las demás dicen lo suyo.
   */
  function usarPuerta(p) {
    const e = p.e, I = INTERIORES[e.id];
    if (e.id === 'almacen') {
      if (COMIDA.soloDeDia && !gameState.esDeDia) { decir(T.pueblo.cerrado(T.pueblo.almacen.nombre), 3); audio.play('hitWall'); return; }
      audio.play('cover');
      tienda.abrirAlmacen();
      return;
    }
    if (!I) { decir(e.frase || TC.pueblo.nada, 3); audio.play('cover'); return; }
    if (I.soloDeDia && !gameState.esDeDia) { decir(T.pueblo.cerrado(I.nombre), 3); audio.play('hitWall'); return; }
    // (Al salir vuelves a esta puerta, a pie, con el caballo donde lo dejaste: ver enter.)
    estado.puerta = { x: yo.x, y: yo.y, caballo: caballo ? { x: caballo.x, y: caballo.y, rumbo: caballo.rumbo, pose: caballo.pose } : null };
    estado.fuePueblo = true;
    audio.play('cover');
    scenes.goTo('interior', { id: e.id });
  }

  /** 🚶 Hablar con la gente del pueblo: lo mismo que decían antes; el chico te vende el diario. */
  function hablarConVecino(v) {
    if (v.id === 'chico') { tienda.abrirDiario(); return; }
    // (🔫💰 *(Santi, 2026-12-04: "Ahora hacé la armería y el perista de una")*: el armero y el perista, ahora detrás de su mostrador en el pueblo mismo,
    // te atienden como en la pantalla de antes —scenes/interiorScene.js—.)
    if (v.id === 'armero') { hablarConElArmero(); return; }
    if (v.id === 'perista') { venderAlPerista(); return; }
    // (🐴 *(Santi, 2026-12-05: "seguí con el establo")*: el caballerizo, en el pasillo del establo.)
    if (v.id === 'caballerizo') { hablarConElCaballerizo(); return; }
    // (🍺 Los de la cantina dicen lo de la pantalla vieja de adentro.)
    decir(T.pueblo.dichos[v.id] || T.interior.dichos[v.id], 3);
    audio.play('cover');
  }

  /** 🔫 El armero pregunta qué buscas: comprar un arma o ver acero y filos (la tienda de antes, scenes/shopScene.js). */
  function hablarConElArmero() {
    const I = T.interior;
    menu.abrir(I.preguntas.armero, ['verArmas', 'verAcero', 'nada'].map((id) => ({ id, texto: I.opciones[id] })), (id) => {
      if (id === 'nada') { decir(I.dichos.armero, 3); audio.play('cover'); return false; }
      irALaTienda(id === 'verArmas' ? 'armeria' : 'armeriaCuerpo');
      return false;
    });
  }
  /** 🐴 El caballerizo pregunta qué deseas: ver los caballos en venta (la tienda de antes, scenes/shopScene.js) o nada. */
  function hablarConElCaballerizo() {
    const I = T.interior;
    menu.abrir(I.preguntas.caballerizo, ['verCaballos', 'nada'].map((id) => ({ id, texto: I.opciones[id] })), (id) => {
      if (id === 'nada') { decir(I.dichos.caballerizo, 3); audio.play('cover'); return false; }
      irALaTienda('establo');
      return false;
    });
  }
  /** La pantalla de la tienda; al salir, vuelves a este mismo lugar del local, con el caballo donde lo dejaste. */
  function irALaTienda(id) {
    estado.puerta = { x: yo.x, y: yo.y, caballo: caballo ? { x: caballo.x, y: caballo.y, rumbo: caballo.rumbo, pose: caballo.pose } : null };
    estado.fuePueblo = true;
    audio.play('loot');
    scenes.goTo('tienda', { id, campo: true });
  }
  /**
   * 💰 VENDERLE AL PERISTA lo que traes (lo de la historia no se vende): con los tratos (TRATOS.md, scenes/trato.js), o
   * el lote entero de un gesto (data/perista.js). Lo mismo que en la pantalla de antes (scenes/interiorScene.js).
   */
  function venderAlPerista() {
    const todos = gameState.owned.objetos, objetos = todos.filter((o) => !o.historia), I = T.interior;
    if (!objetos.length) { decir(I.dichos.peristaVacio, 3.5); audio.play('cover'); return; }
    if (TRATOS.activo) {
      abrirVenta({ g: gameState, id: 'perista', objetos, menu, figuras: [],
        decir: (lineas) => [].concat(lineas).forEach((l) => decir(l, 4.5)),
        sonar: (s) => audio.play(s),
        cobrar: (m) => { gameState.money += numero(m, 'lo que te paga el perista'); } });
      return;
    }
    const t = tasarLote(objetos, gameState.honor);
    gameState.money += numero(t.total, 'lo que te paga el perista');
    const quedan = todos.filter((o) => o.historia);
    todos.length = 0; todos.push(...quedan);
    const dice = I.venta(t);
    [].concat(dice).forEach((l) => decir(l, 4.5));
    audio.play('loot');
  }

  function usar(c) {
    if (c.tipo === 'montar') { bajarOSubir(); return; }
    if (c.tipo === 'cerrada') { decir(T.pueblo.cerrado(c.e.nombre), 3); audio.play('hitWall'); return; }
    if (c.tipo === 'vecino') { hablarConVecino(c.vecino); return; }
    if (c.tipo === 'rendido') {
      if (c.montado) { decir(TC.gente.bajate, 2); return; }
      // (🔪 El culatazo, con la animación del tren *(Santi: "ya existe una animación para el culatazo. Ponele esa")*: el
      // golpe cuenta cuando el dibujo pega.)
      if (vecinos.queLeHago(c.rendido) === 'culatazo') { if (!yo.mano) culatazoA(() => vecinos.usarRendido(c.rendido)); return; }
      vecinos.usarRendido(c.rendido);
      return;
    }
    if (c.tipo === 'multa') { ley.pagarMulta(); return; }
    if (c.tipo === 'carteles') { decir(TC.pueblo.carteles(gameState.bounty || 0), 5); return; }
    if (c.tipo === 'cable') {
      ley.cortarCable(); audio.play('hitWall');
      // (✂️ Es un crimen: ver `CAMPO.ley.pueblo.telegrafo.corte`.)
      const K = CAMPO.ley.pueblo.telegrafo.corte, quien = vecinos ? vecinos.crimenVisto(yo.x, yo.y + 7, { recompensa: K.recompensa, fama: K.fama }, K.honor) : 'nadie';
      decir(TC.pueblo.cableCortado(quien), 3.5);
      return;
    }
    if (c.tipo === 'puerta') { usarPuerta(c.puerta); return; }
    if (c.tipo === 'puertaMontado') { decir(TC.pueblo.aCaballo(nombreDePuerta(c.puerta.e)), 2); return; }
    if (c.tipo === 'carreta') { asalto.usar(c.carreta, estado.carga); return; }
    if (c.tipo === 'acampado') { acampados.usar(c.acamp); return; }
    if (c.tipo === 'presa') {
      if (c.montado) { decir(TC.bajateParaCarnear, 2); return; }
      empezarCarneo(c.presa);
      return;
    }
    if (c.tipo === 'campamento') {
      const n = descargar();
      if (n) decir(TC.descargaste(n), 3);
      yo.vida = CAMPO.carretas.guardias.james.vida;   // (🩸 en el campamento te curan)
      audio.play('escape');
      scenes.goTo('camp', { desde: estado.fuePueblo ? 'pueblo' : 'campo' });
      return;
    }
    if (c.tipo === 'pueblo') {
      if (c.lugar.puebloId !== PUEBLO_DE_VERDAD) { decir(TC.noHayNada(c.lugar.nombre), 3); return; }
      estado.enPueblo = true;
      estado.fuePueblo = true;
      audio.play('escape');
      scenes.goTo('town');
      return;
    }
    if (c.tipo === 'mina') { decir(TC.mina, 3.5); return; }
    if (c.tipo === 'tanque') { estado.aguante = 1; yo.reventado = false; decir(TC.tanque, 3); audio.play('loot'); return; }
    if (c.tipo === 'puesto') { decir(TC.puesto, 3.5); return; }
    if (c.tipo === 'granja') { hablarEnLaGranja(); return; }
    if (c.tipo === 'rennick') {
      const R = TC.rennick;
      menu.abrir(R.titulo, [{ id: 'mirar', texto: R.opciones.mirar }, { id: 'irse', texto: R.opciones.irse }], (op) => {
        if (op === 'mirar') menu.abrir(R.titulo, [{ id: 'irse', texto: R.opciones.irse }], () => false, R.mirar);
        return op === 'mirar';
      }, R.cuerpo);
    }
  }

  function hablarEnLaGranja() {
    const G = TC.granja;
    const opciones = [{ id: 'rennick', texto: G.opciones.rennick }, { id: 'agua', texto: G.opciones.agua }, { id: 'irse', texto: G.opciones.irse }];
    menu.abrir(G.titulo, opciones, (op) => {
      if (op === 'rennick') {
        const ya = hay(gameState, 'pistaRennick');
        if (!ya) { anotar(gameState, 'pistaRennick'); decir(TC.pistaEnElMapa, 3.5); }
        menu.abrir(G.titulo, [{ id: 'irse', texto: G.opciones.irse }], () => false, ya ? G.rennickYa : G.rennick);
        return true;
      }
      if (op === 'agua') {
        estado.aguante = 1;
        yo.reventado = false;
        menu.abrir(G.titulo, [{ id: 'irse', texto: G.opciones.irse }], () => false, G.agua);
        return true;
      }
      return false;
    }, G.cuerpo);
  }

  function decir(texto, vida = 2.4) {
    carteles = carteles.filter((c) => c.texto !== texto);
    carteles.push({ texto, vida });
  }

  // ── Dibujar ──
  const PASO_CAM = () => (estiloNuevo.activo ? CONFIG.estilo.punto / lupa() : 1 / lupa());
  /**
   * 🔁 La cámara se pega a la grilla sólo con la lupa quieta, como en el galope (`pegarCamara` en rideScene)
   * *(Santi: "se ve raro la diferencia de zoom en la camara, ponelo igual que en el galope")*: durante el pase, pegada
   * a una grilla que cambia de tamaño cada cuadro, saltaba de a pedazos en vez de acercarse o alejarse parejo.
   */
  function camara() {
    const quieta = lupaVista === lupaMeta;
    const p = PASO_CAM(), aPunto = (v) => (quieta ? Math.round(v / p) * p : v);
    return { x: aPunto(yo.x - vista.w / 2), y: aPunto(yo.y - yo.alto - vista.h / 2) };
  }

  function render(r) {
    // 🔁 (`lupa` redondea a entero: en el pase el dibujo saltaba 4 → 3 → 2 mientras la cámara iba con decimales, y
    // quedaba una franja sin pintar y James corrido. En el pase, la lupa libre; quieta es entera igual.)
    r.lupaLibre(lupa());
    medirVista();
    const dia = gameState.esDeDia, noche = !dia;
    r.clear(dia ? colors.desiertoDia : colors.desiertoNoche);
    const cam = camara();
    camDibujo = cam;
    // (El punto del polvo y del humo en el aire: de lejos, el doble, como en el galope.)
    const celdaAire = (CONFIG.estilo.punto / 2) * (lupaVista >= 0.75 ? 1 : 2), conSenales = CAMPO.senales.activa;
    r.ctx.save();
    r.ctx.translate(-cam.x, -cam.y);
    // (🌵 Con los manchones del campo: zonas de matas y zonas de arena lisa, más verde cerca del agua.)
    if (estiloNuevo.activo) dibujarSueloAbierto(r.ctx, cam.x, cam.y, vista.w, vista.h, noche, false, verdorDelSuelo, CAMPO.suelo.sueltas, CAMPO.suelo.textura);

    // 🔁 (Ya no hay sombra negra afuera de la región: el terreno de los bordes sigue del otro lado —ver data/plano.js—
    // y donde se llega al borde lo marcan los mojones.)

    pintarFijo(r.ctx, cam, vista.w, vista.h, noche);
    if (pueblo) pueblo.piso(r, noche);   // (🏘️ las calles y las veredas)
    dibujarHuellas(r, noche);
    if (CAMPO.ley.activa) ley.dibujarHuellas(r);   // (👣 las tuyas: world/ley.js)
    if (marcas) marcas.dibujar(r, yo);   // (👣 las de todos: world/marcas.js)
    if (conSenales) senales.dibujarSuelo(r.ctx, cam, vista, dia, celdaAire / 2);
    polvo.dibujar(r, 0, noche);

    const cosas = [];
    const enVista = (x, y, m = 200) => x > cam.x - m && x < cam.x + vista.w + m && y > cam.y - m && y < cam.y + vista.h + m;
    const matasConCazador = CAMPO.ley.activa ? ley.enMatas() : new Map();
    for (const ob of obstaculosCerca(cam.x - 40, cam.y - 40, cam.x + vista.w + 40, cam.y + vista.h + 60)) {
      // (🌿 El arbusto en que estás metido va encima tuyo: te tapa. 🪨 Y el de un cazador escondido, encima de él.)
      const escondido = matasConCazador.get(ob.x + ',' + ob.y);
      cosas.push({ y: ob === yo.arbusto ? yo.y + 7.01 : escondido != null ? escondido + 2.01 : ob.y, draw: () => dibujarObstaculoNuevo(r.ctx, ob, ob.x, noche, false, { chico: lupa() < 3 }) });
    }
    for (const l of LUGARES) {
      if (!enVista(l.x, l.y, 300)) continue;
      for (const pieza of piezasDe(l, noche)) cosas.push({ y: pieza.y, draw: () => pieza.draw(r) });
    }
    if (pueblo) cosas.push(...pueblo.cosas(r, noche, enVista, gameState.luzCarretas || 0));   // (🏘️ las casas y su gente)
    if (vecinos) cosas.push(...vecinos.cosas(r, noche, enVista, gameState.luzCarretas || 0));   // (🚶 la gente del pueblo)
    // (🍺 Los muebles de adentro no: los dibuja la sala, y sólo con el techo levantado.)
    if (pueblo) for (const t of pueblo.tapas) if (!t.mueble && enVista(t.x, t.y, 60)) { const p = piezaDeCosa(t, noche); cosas.push({ y: p.y, draw: () => p.draw(r) }); }   // (🛢️ las cosas de la calle)
    // ⛺ Los campamentos de paso: lo fijo (carpas, fuego, troncos) y su gente.
    if (CAMPO.acampados.activa) {
      for (const l of acampados.lugares()) {
        if (!enVista(l.x, l.y, 300)) continue;
        for (const pieza of piezasDe(l, noche)) cosas.push({ y: pieza.y, draw: () => pieza.draw(r) });
      }
      cosas.push(...acampados.cosas(r, noche, enVista));
    }
    // ⚖️ Los alguaciles: andando de día; de noche, su campamento con fogón.
    if (CAMPO.ley.activa) {
      for (const l of ley.lugares()) {
        if (!enVista(l.x, l.y, 300)) continue;
        for (const pieza of piezasDe(l, noche)) cosas.push({ y: pieza.y, draw: () => pieza.draw(r) });
      }
      cosas.push(...ley.cosas(r, noche, enVista));
    }
    // (La cámara sin pegar a la grilla: los que se mueven se cuentan desde ella, para no dar saltitos a tu lado.)
    const camCruda = { x: yo.x - vista.w / 2, y: yo.y - yo.alto - vista.h / 2 };
    if (CAMPO.caza.activa) for (const a of fauna.visibles()) if (enVista(a.x, a.y)) cosas.push({ y: a.y, draw: () => fauna.dibujar(r, a, noche, camCruda, cam) });
    if (CAMPO.carretas.activa) cosas.push(...carretas.cosas(r, cam, vista, noche, camCruda, (rr, c, gx, gy, antes) => asalto.dibujarConductor(rr, c, gx, gy, noche, antes)));
    if (CAMPO.carretas.activa) cosas.push(...asalto.cosas(r, noche, enVista));
    // 🧨 (La dinamita: la que vuela, la del suelo y el humo; y la de tu mano, chispeando.)
    cosas.push(...dinamita.cosas(r, fauna.reloj));
    cosas.push(...restosRotos.cosas(r, noche, enVista));
    if (dinamita.encendida) cosas.push({ y: yo.y + 7.02, draw: () => dinamita.dibujarEnMano(r.ctx, yo.x + (Math.cos(yo.mira || 0) >= 0 ? 5 : -5), yo.y + (yo.aPie ? -2 : -10), fauna.reloj) });
    for (const [mx, my] of mojonesEn(cam)) cosas.push({ y: my, draw: () => dibujarMojon(r, mx, my, noche) });
    // Lo alto: delante o detrás de James según de qué lado de su borde de abajo esté (en la columna de James).
    for (const f of relieve.formas) {
      const c = f.caja;
      if (c.x1 < cam.x || c.x0 > cam.x + vista.w || c.y1 < cam.y || c.y0 - f.alto > cam.y + vista.h) continue;
      const y = yo.x >= c.x0 && yo.x <= c.x1 ? relieve.bordeSur(f, yo.x) : c.y1;
      cosas.push({ y, draw: () => relieve.dibujarForma(r.ctx, f, cam, vista.w, vista.h) });
    }
    // (Arriba de algo, James va después de eso aunque su pie esté "detrás" de la barranca.)
    const miY = yo.sobre ? Math.max(yo.y + 7, relieve.bordeSur(yo.sobre, yo.x) + 1) : yo.y + 7;
    cosas.push({ y: miY, draw: () => dibujarme(r, noche) });
    if (yo.aPie && caballo) cosas.push({ y: caballo.y + 7, draw: () => dibujarCaballoSolo(r, noche) });
    if (conSenales) cosas.push(...senales.cosas(r.ctx, cam, vista, dia, celdaAire));
    if (CAMPO.caza.activa) fauna.dibujarSangre(r);
    cosas.sort((a, b) => a.y - b.y);
    for (const c of cosas) c.draw();
    if (pueblo) pueblo.velo(r, cam, vista.w, vista.h, noche);   // (🍺 adentro de la cantina, lo de afuera un poco más oscuro)
    if (estiloNuevo.activo) polvo.dibujarAire(r, 0, noche, celdaAire);
    // 🛞 (El polvo de las carretas: de día, que es cuando andan.)
    if (CAMPO.carretas.activa && dia) carretas.dibujarAire(r.ctx, cam, vista, celdaAire);
    if (conSenales) senales.dibujarAire(r.ctx, cam, vista, dia, TIEMPO.partes[gameState.tiempo.parte], celdaAire);
    // 💥 Las balas: una raya corta de donde estaban a donde están.
    // (🏠 *(Santi, 2026-12-04: "al disparar estando fuera del techo las balas deberían pasar por debajo, o sea, no verse. Y si hay un guardia en el techo también debería verse transparente como cuando está el jugador")*: la que va por debajo de un techo, no se ve.)
    const pechoDe = (alto) => (alto ? CAMPO.acampados.pelea.pechoMontado : CAMPO.acampados.pelea.pecho) * carretas.POR_METRO;
    const tapada = pueblo ? (b) => pueblo.tapadaPorTecho(b.x, b.y + (b.py != null && b.sy != null ? b.py - b.sy : pechoDe(b.alto))) : null;
    for (const t of tiros) {
      if (tapada && tapada(t)) continue;
      const [x0, y0] = t.antes || [t.x - t.vx / 60, t.y - t.vy / 60];
      r.ctx.strokeStyle = '#f3e2a0'; r.ctx.lineWidth = 0.6;
      r.ctx.beginPath(); r.ctx.moveTo(x0, y0); r.ctx.lineTo(t.x, t.y); r.ctx.stroke();
    }
    if (CAMPO.carretas.activa) asalto.dibujarBalas(r, tapada);
    // 🎯 La mira: el punto relleno, el mismo que en el asalto (entities/estiloNuevo/mira.js); en rojo, recargando.
    // 🔁 (Antes un círculo que crecía con la distancia. Santi: "eso no debería haber estado desde un principio".)
    // El cursor de Windows, escondido mientras se ve la mira; con el menú o el mapa, vuelve.
    const conMira = !menu.activo() && !mapaAbierto && !carneo;
    const lienzo = r.canvas || r.ctx.canvas;
    if (lienzo) lienzo.style.cursor = conMira ? 'none' : '';
    // (Se toma acá, con el lienzo del mundo, y se dibuja al final, encima del velo de la noche: si no, la apagaba.)
    const miraEn = conMira ? { m: mouseEnElMundo(), T: r.ctx.getTransform() } : null;
    r.ctx.restore();

    // 🌙 (De noche, un velo encima del mundo, más claro alrededor de James: el suelo nuevo no tiene noche propia.)
    if (noche) {
      // (Parejo: la grilla del estilo nuevo pasa todo a la paleta, y un degradé quedaba en anillos.)
      r.ctx.fillStyle = 'rgba(10,12,34,0.5)';
      // (🍺 Menos la sala donde estás: adentro, las lámparas prendidas *(Santi: "de noche se ve bastante mal")*.)
      const sala = pueblo && pueblo.hueco();
      if (sala) { r.ctx.beginPath(); r.ctx.rect(0, 0, vista.w, vista.h); r.ctx.rect(sala.x0 - cam.x, sala.y0 - cam.y, sala.w, sala.h); r.ctx.fill('evenodd'); }
      else r.ctx.fillRect(0, 0, vista.w, vista.h);
      // (El brillo del fuego, encima del velo: es luz.)
      if (conSenales) { r.ctx.save(); r.ctx.translate(-cam.x, -cam.y); senales.dibujarNoche(r.ctx, cam, vista, celdaAire / 2); r.ctx.restore(); }
    }

    if (miraEn) {
      r.ctx.save(); r.ctx.setTransform(miraEn.T);
      // 🧨 (El arco de la dinamita encendida, encima del velo de la noche, como la mira.)
      if (dinamita.encendida) dinamita.dibujarArco(r.ctx, { x: yo.x, y: yo.y + 7 }, miraEn.m, !!yo.aPie, fauna.reloj);
      // (`abre`: lo que falta para el próximo tiro —la cadencia del arma—.)
      dibujarMiraNueva(r, miraEn.m.x, miraEn.m.y, { apuntado: yo.apuntado, escopeta: !!arma.perdigones, bloqueada: yo.recargando > 0 || (!!yo.cubierto && yo.aPie && !input.mouse.right), abre: Math.max(0, Math.min(1, yo.fuego / (arma.fireRate || 0.4))) });
      r.ctx.restore();
    }

    // El panel, con la lupa de siempre.
    r.lupa(DENSIDAD);
    const w = Math.floor(renderer.canvas.width / DENSIDAD), h = Math.floor(renderer.canvas.height / DENSIDAD);
    dibujarPanel(r, w, h, cam);
    if (mapaAbierto) dibujarMapa(r, w, h);
    if (espera) dibujarEspera(r, w, h);
    if (viaje) dibujarViaje(r, w, h);
    menu.render(r, colors, T.interior.dialogoAyuda);
  }

  /**
   * 🧱 LOS MOJONES: piedras blanqueadas cada tanto sobre el borde de la región, donde se puede llegar (no adentro de lo
   * alto, ni en el agua, ni encima de la vía). Dicen "hasta aquí" sin un cartel ni una pared invisible a secas.
   */
  function mojonesEn(cam) {
    const CADA = 220, out = [];
    const sirve = (x, y) => !relieve.formaEn(x, y) && !relieve.sueloEn(x, y).agua && !red.cerca(x, y, 60);
    if (cam.y + vista.h > ALTO - 40) {
      for (let x = Math.max(0, Math.floor(cam.x / CADA) * CADA); x <= Math.min(ANCHO, cam.x + vista.w + CADA); x += CADA) if (sirve(x, ALTO)) out.push([x, ALTO]);
    }
    if (cam.x + vista.w > ANCHO - 40) {
      const C = CADA * PROF;
      for (let y = Math.max(0, Math.floor(cam.y / C) * C); y <= Math.min(ALTO, cam.y + vista.h + C); y += C) if (sirve(ANCHO, y)) out.push([ANCHO, y]);
    }
    return out;
  }
  function dibujarMojon(r, x, y, noche) {
    r.ctx.fillStyle = 'rgba(40,24,12,0.35)'; r.ctx.beginPath(); r.ctx.ellipse(x + 2, y, 9, 3, 0, 0, Math.PI * 2); r.ctx.fill();
    r.rect(x - 5, y - 16, 10, 16, noche ? '#7e7464' : '#a89c86');
    r.rect(x + 2, y - 16, 3, 16, noche ? '#5e5648' : '#857a66');
    r.rect(x - 5, y - 20, 10, 5, noche ? '#a8a296' : '#ece4d2');
    r.rect(x - 3, y - 10, 5, 1, noche ? '#4a443a' : '#6e6454');
  }

  function dibujarHuellas(r, noche) {
    const H = CAMPO.huellas;
    for (const h of huellas) {
      const d = Math.hypot(h.x - yo.x, (h.y - yo.y) / PROF);
      if (d > H.seVenDesde) continue;
      r.ctx.globalAlpha = Math.min(1, 1.6 * (1 - d / H.seVenDesde));
      const c = '#3a2a1c', px = -Math.sin(h.rumbo) * 4, py = Math.cos(h.rumbo) * 4 * PROF;
      for (const [hx, hy] of [[h.x + px, h.y + py], [h.x - px + Math.cos(h.rumbo) * 7, h.y - py + Math.sin(h.rumbo) * 7 * PROF]]) {
        r.rect(hx - 1.5, hy - 1, 3, 2, c);
        r.rect(hx - 1.5, hy - 1.75, 3, 0.75, '#c8a878');
      }
    }
    r.ctx.globalAlpha = 1;
  }

  /**
   * 🏚️ UN LUGAR EN PIEZAS, cada una por dónde pisa (para que James pase por delante y por detrás). Cada pieza se dibuja
   * chiquita alrededor de su pie y se agranda con su `escala` (`ESCALA_PIEZA`), así queda a la medida del caballo; y
   * las distancias entre piezas se agrandan con `SEPARA`.
   */
  /**
   * 🛢️ EL DIBUJO DE UNA COSA (los barriles, cajas y carretas de los campamentos y las de la calle del pueblo): { y, draw }.
   * `t`: { cosa, x, y } con la línea del piso en y; las del pueblo traen además `rota` (la voló una explosión),
   * `contenido` y los `agujeros` con el `agua` que les queda. El barril y la caja, los dibujos del tren (16 × 17 puntos el
   * barril; la caja, el cajón chico de la torre); la pila, dos cajones; el bebedero, figuras básicas; la carreta, la de
   * los colonos de costado.
   */
  function piezaDeCosa(t, noche) {
    const PT = CONFIG.estilo.punto / 4, luz = noche ? CONFIG.tresCuartos.sueloNoche : 0;
    const gx = Math.round(t.x / PT), gy = Math.round(t.y / PT);
    if (t.cosa === 'carreta') return { y: t.y, draw: (r) => {
      // (🧨 La del pueblo que voló: la pila de tablas con sus bultos.)
      if (t.rota) { pintarCarretaRota(r.ctx, t.x, t.y, 'bultos', luz); return; }
      // (🛞 `rotaRueda`: la de los colonos varados, sin la rueda de atrás, el eje sobre un cajón.)
      const D = dibujoCarreta({ tipo: t.modelo || 'colono', tam: 'grande', vista: 'este', pose: t.rotaRueda ? 'rota' : 'rueda' }, noche);
      const x0 = t.x - D.x * PT, y0 = t.y - D.y * PT, w = D.lienzo.width * PT, h = D.lienzo.height * PT;
      const prev = r.ctx.imageSmoothingEnabled; r.ctx.imageSmoothingEnabled = false;
      r.ctx.drawImage(D.lienzo, x0, y0, w, h);
      r.ctx.imageSmoothingEnabled = prev;
      estiloNuevo.taparGente(r.ctx, D.lienzo, x0, y0, w, h);
    } };
    if (t.rota) return { y: t.y, draw: () => {} };   // (sus pedazos los dibuja world/restosCampo.js)
    // 💧 Los agujeros (un punto oscuro en el frente) y, si el agua está más arriba, el chorro hasta el piso. `ancho`:
    // el del dibujo en puntos; `piso`: la fila del piso.
    const agujeros = (R, ancho, piso) => {
      for (const h of t.agujeros || []) {
        const lx = Math.max(1, Math.min(ancho - 2, Math.round(ancho / 2 + h.dx / PT))), ly = piso - Math.max(1, Math.round(h.h / PT));
        R(lx, ly, 1, 1, 0);
        if (h.h < (t.agua || 0) * t.alto) { R(lx, ly + 1, 1, piso - ly, 21); R(lx - 1, piso, 3, 1, 22); }
      }
    };
    if (t.cosa === 'barril') return { y: t.y, draw: (r) => pintarTapando(r.ctx, gx - 8, gy - 16, 16, 17, luz, (R) => {
      pintarBarril(R, 'parado', 0, 0);
      // (🧨 El de pólvora, con su banda roja pintada para que se lo reconozca.)
      if (t.contenido === 'polvora') { R(3, 8, 10, 2, 10); R(7, 5, 2, 1, 10); }
      agujeros(R, 16, 16);
    }) };
    if (t.cosa === 'caja') return { y: t.y, draw: (r) => pintarTapando(r.ctx, gx - 10, gy - 19, 20, 20, luz, (R) => pintarCajon(R, 18, 7, 11)) };
    // (La pila: un cajón sobre otro, el de arriba un poco corrido.)
    if (t.cosa === 'pila') return { y: t.y, draw: (r) => pintarTapando(r.ctx, gx - 10, gy - 30, 21, 31, luz, (R) => {
      pintarCajon((x, y, w, h, i) => R(x, y + 11, w, h, i), 18, 7, 11);
      pintarCajon((x, y, w, h, i) => R(x + 1, y, w, h, i), 18, 7, 11);
    }) };
    // 🐴 El bebedero: un cajón largo de tablas, el agua arriba, dos patas cortas.
    if (t.cosa === 'bebedero') return { y: t.y, draw: (r) => pintarTapando(r.ctx, gx - 17, gy - 14, 35, 15, luz, (R) => {
      R(0, 0, 35, 5, 35); R(2, 1, 31, 3, t.agua > 0.15 ? 20 : 32);
      if (t.agua > 0.15) { R(5, 1, 6, 1, 21); R(20, 2, 4, 1, 21); }
      R(0, 5, 35, 6, 34); R(0, 8, 35, 1, 33); R(0, 10, 35, 1, 32); R(0, 5, 1, 6, 33); R(34, 5, 1, 6, 33);
      R(2, 11, 3, 3, 32); R(30, 11, 3, 3, 32);
      agujeros(R, 35, 14);
    }) };
    return { y: t.y, draw: () => {} };
  }

  function piezasDe(l, noche) {
    const os = (c) => c;
    const [x, y] = l.dibujo || [l.x, l.y], SEPARA = 3, E = ESCALA_PIEZA;
    const en = (dx, dy) => [x + dx * SEPARA, y + dy * SEPARA];
    const pieza = ([px, py], s, fn) => ({ y: py, draw: (r) => {
      r.ctx.save(); r.ctx.translate(px, py); r.ctx.scale(s, s); fn(r); r.ctx.restore();
    } });
    // (📡 `chimenea`: las casas que humean la tienen; el humo sale de su punta, world/senales.js.)
    const casa = (p, w, alto, pared, techo, chimenea = false) => pieza(p, E.casa, (r) => {
      r.rect(-w / 2, -alto, w, alto, os(pared));
      if (chimenea) r.rect(w / 2 - 8, -alto - 11, 3, 6, os('#5a4a3c'));
      r.rect(-w / 2 - 1, -alto - 6, w + 2, 6, os(techo));
      r.rect(-2, -7, 4, 7, os('#2a1d14'));
      r.rect(-w / 2 + 3, -alto + 4, 3, 3, noche ? '#e8c060' : '#33281f');
    });
    // (⛺ La carpa, en un lienzo guardado por color: así le tapa el contorno a la gente que está detrás —el contorno se
    // pinta al final, encima de todo—. 🔁 2026-11-28: el que se agachaba detrás de la carpa se veía dibujado en línea
    // por encima de ella.)
    const carpa = (p, color) => pieza(p, E.carpa, (r) => {
      const c1 = os(color), c2 = os('#2a1d14'), cv = lienzoCarpa(c1, c2);
      r.ctx.drawImage(cv, -10, -12, 20, 13);
      estiloNuevo.taparGente(r.ctx, cv, -10, -12, 20, 13);
    });
    const fuego = (p) => pieza(p, E.fuego, (r) => {
      r.rect(-4, -1, 8, 2, os('#4a3a2a'));
      const t = performance.now() / 120;
      r.rect(-2, -4 - Math.round(Math.sin(t)), 4, 3, '#e08a2a');
      r.rect(-1, -6 - Math.round(Math.cos(t * 1.3)), 2, 2, '#f3d060');
    });
    const persona = (p, ropa) => pieza(p, E.persona, (r) => {
      r.rect(-2, -10, 4, 7, os(ropa)); r.rect(-2, -3, 1, 3, os('#2b2420')); r.rect(1, -3, 1, 3, os('#2b2420'));
      r.rect(-1, -13, 3, 3, os('#c89870')); r.rect(-3, -14, 7, 1, os('#3b2d22')); r.rect(-1, -16, 3, 2, os('#3b2d22'));
    });
    const caballoQuieto = (p, pelaje) => pieza(p, E.caballo, (r) => {
      r.rect(-7, -9, 14, 5, os(pelaje)); r.rect(6, -13, 3, 6, os(pelaje)); r.rect(7, -14, 4, 3, os(pelaje));
      for (const lx of [-6, -3, 3, 5]) r.rect(lx, -4, 1, 4, os('#2b2018'));
    });
    const cerco = (p, w, alto) => pieza(p, E.cerco, (r) => {
      r.rect(0, -4, w, 1, os('#7a5a3a')); r.rect(0, -7, w, 1, os('#7a5a3a'));
      for (let k = 0; k <= w; k += 6) r.rect(k, -8, 1, 8, os('#5e4634'));
      r.rect(0, -alto - 4, 1, alto, os('#5e4634')); r.rect(w, -alto - 4, 1, alto, os('#5e4634'));
    });

    if (l.id === 'campamento') return [carpa(en(0, 0), '#cdbb92'), fuego(en(26, 8)), caballoQuieto(en(-30, 4), '#6b4a30')];
    if (l.id === 'granja') return [casa(en(0, 0), 36, 18, '#a88a62', '#6e4b33', true), cerco(en(22, 24), 40, 14),
      persona(en(12, 10), '#6a7a8a'), caballoQuieto(en(44, 20), '#8a6a4a')];
    if (l.id === 'rennick') {
      if (!estado.vistos.includes('rennick')) return [];
      return [carpa(en(-30, -10), '#9c8a6a'), carpa(en(8, -16), '#8a7a5a'), carpa(en(40, -6), '#a08c68'), fuego(en(8, 10)),
        persona(en(-4, 14), '#5a3a3a'), persona(en(18, 14), '#3a4a3a'),
        caballoQuieto(en(-60, 20), '#4a3020'), caballoQuieto(en(-44, 26), '#6b4a30'), caballoQuieto(en(64, 20), '#2e2218')];
    }
    if (l.id === 'mina') return [pieza(en(0, -10), E.casa, (r) => {
      r.rect(-40, -24, 80, 24, os('#6e5a48')); r.rect(20, -46, 5, 14, os('#3a3430')); r.rect(-30, -34, 60, 12, os('#7c6652'));
      r.rect(-8, -14, 16, 14, os('#1a130e')); r.rect(-10, -16, 20, 2, os('#5e4634'));
    }), casa(en(50, 6), 26, 14, '#8a7258', '#4e3a2a'), persona(en(20, 12), '#5a5048')];
    /** La estación: un galpón largo y bajo con su andén de tablas, pegado a la vía. */
    const estacion = (p, viejo) => pieza(p, E.casa, (r) => {
      r.rect(-26, 0, 52, 3, os(viejo ? '#7a6a58' : '#8a6a48'));
      r.rect(-18, -12, 36, 12, os(viejo ? '#8a7a66' : '#a8865e'));
      r.rect(-20, -16, 40, 4, os(viejo ? '#5a4a3c' : '#6e4b33'));
      r.rect(-4, -8, 5, 8, os('#2a1d14'));
      r.rect(8, -9, 4, 3, viejo ? '#2a1d14' : noche ? '#e8c060' : '#33281f');
    });
    /** El tanque de agua: una tina de madera sobre cuatro patas, con su caño. */
    const tanque = (p) => pieza(p, E.casa, (r) => {
      for (const lx of [-9, -4, 3, 8]) r.rect(lx, -16, 1.5, 16, os('#4e3a2a'));
      r.rect(-11, -30, 22, 14, os('#7a5a3a')); r.rect(-11, -26, 22, 1, os('#4e3a2a')); r.rect(-11, -20, 22, 1, os('#4e3a2a'));
      r.rect(-12, -32, 24, 3, os('#5e4634')); r.rect(10, -22, 6, 2, os('#3a3430')); r.rect(15, -22, 2, 6, os('#3a3430'));
    });
    if (l.id === 'tanque') return [tanque([x, y])];
    // ⛺ Un campamento de paso (world/acampados.js dice dónde va cada cosa).
    if (l.id === 'acampado') {
      return l.piezas.map((p) => {
        const en = [p.x, p.y];
        if (p.tipo === 'carpa') return carpa(en, p.color);
        if (p.tipo === 'fuego') return fuego(en);
        if (p.tipo === 'mula') return caballoQuieto(en, p.color || '#7a6a5a');
        // 🛡️ (Los barriles y las cajas: los dibujos del tren. El barril, 16 × 17 puntos; la caja, el cajón chico de la torre.)
        // (🛢️ 2026-12-02: el dibujo pasó a `piezaDeCosa`, que usan también las cosas de la calle del pueblo.)
        if (p.tipo === 'barril' || p.tipo === 'caja') return piezaDeCosa({ cosa: p.tipo, x: p.x, y: p.y }, noche);
        if (p.tipo === 'carreta') return piezaDeCosa({ cosa: 'carreta', x: p.x, y: p.y, modelo: p.modelo, rotaRueda: p.rota }, noche);
        // 🧨 (La de los colonos, hecha pedazos: la pila, con sus bolsas.)
        if (p.tipo === 'carretaRota') return { y: p.y - 6, draw: (r) => pintarCarretaRota(r.ctx, p.x, p.y, 'sacos', noche ? CONFIG.tresCuartos.sueloNoche : 0) };
        // (La rueda partida, tirada en el suelo: el aro oscuro visto de arriba —un óvalo—, los rayos y el cubo; le falta un
        // pedazo del aro a la derecha, que está tirado al lado.)
        if (p.tipo === 'rueda') return pieza(en, E.fuego, (r) => {
          const aro = os('#3a2618'), rayo = os('#7a5434'), cubo = os('#22160e');
          r.rect(-4, -7, 8, 1, aro); r.rect(-6, -6, 2, 1, aro); r.rect(-7, -5, 1, 3, aro); r.rect(-6, -2, 2, 1, aro);
          r.rect(-4, -1, 8, 1, aro); r.rect(4, -2, 2, 1, aro); r.rect(4, -6, 1, 1, aro);
          r.rect(-6, -4, 5, 1, rayo); r.rect(1, -4, 5, 1, rayo); r.rect(0, -6, 1, 1, rayo); r.rect(-1, -2, 1, 1, rayo);
          r.rect(-1, -5, 2, 2, cubo);
          // (el pedazo de aro partido)
          r.rect(9, -3, 3, 1, aro); r.rect(11, -4, 1, 1, aro);
        });
        if (p.tipo === 'brasas') return pieza(en, E.fuego, (r) => { r.rect(-4, -1, 8, 2, os('#3a2e24')); r.rect(-1, -2, 2, 1, os('#5a4434')); });
        // 🦌 (El cuero estaqueado: dos palos y un travesaño, y el cuero estirado con sus tientos —figuras básicas—.)
        if (p.tipo === 'estaca') return pieza(en, E.fuego, (r) => {
          const palo = os('#5e4634'), cuero = os('#b08a5a'), borde = os('#7a5a38'), tiento = os('#3a2a1e');
          // (El cuero con la forma del animal abierto: el cuerpo, las cuatro patas estiradas hasta las esquinas, el lomo
          // más oscuro por el medio; las patas atadas al marco con tientos.)
          r.rect(-7, -14, 1, 14, palo); r.rect(6, -14, 1, 14, palo); r.rect(-7, -14, 14, 1, palo); r.rect(-7, -3, 14, 1, palo);
          r.rect(-3, -11, 6, 6, cuero); r.rect(-4, -10, 8, 4, cuero); r.rect(-2, -12, 4, 1, cuero); r.rect(-2, -5, 4, 1, cuero);
          r.rect(-5, -12, 2, 1, cuero); r.rect(3, -12, 2, 1, cuero); r.rect(-5, -5, 2, 1, cuero); r.rect(3, -5, 2, 1, cuero);
          r.rect(-4, -11, 1, 1, cuero); r.rect(3, -11, 1, 1, cuero); r.rect(-4, -6, 1, 1, cuero); r.rect(3, -6, 1, 1, cuero);
          r.rect(0, -12, 1, 8, borde); r.rect(-4, -10, 1, 4, borde);
          r.rect(-6, -13, 1, 1, tiento); r.rect(5, -13, 1, 1, tiento); r.rect(-6, -4, 1, 1, tiento); r.rect(5, -4, 1, 1, tiento);
        });
        // 🦌 (La carne secándose: una vara sobre dos horquetas, con las tiras colgando.)
        if (p.tipo === 'secadero') return pieza(en, E.fuego, (r) => {
          const palo = os('#5e4634'), carne = os('#7a2e22'), seca = os('#5a221a');
          r.rect(-9, -11, 1, 11, palo); r.rect(8, -11, 1, 11, palo); r.rect(-10, -12, 3, 1, palo); r.rect(7, -12, 3, 1, palo);
          r.rect(-9, -11, 18, 1, palo);
          for (const [x, l, c] of [[-7, 4, carne], [-4, 5, seca], [-1, 3, carne], [2, 5, carne], [5, 4, seca]]) r.rect(x, -10, 2, l, c);
        });
        // 🦌 (Los cueros apilados en el suelo, doblados.)
        if (p.tipo === 'cueros') return pieza(en, E.fuego, (r) => {
          r.rect(-6, -2, 12, 2, os('#8a6844')); r.rect(-5, -4, 10, 2, os('#a07c52')); r.rect(-4, -5, 8, 1, os('#b8925e'));
          r.rect(-6, -2, 1, 2, os('#6a4c30')); r.rect(5, -4, 1, 2, os('#7a5a38'));
        });
        // (La batea, con una pala clavada al lado.)
        if (p.tipo === 'batea') return pieza(en, E.fuego, (r) => {
          r.rect(-5, -2, 10, 2, os('#6a5a48')); r.rect(-4, -3, 8, 1, os('#8a7a64'));
          r.rect(8, -10, 1, 9, os('#5e4634')); r.rect(7, -2, 3, 2, os('#5a5a5a'));
        });
        // (El tronco donde se sienta cada uno.)
        return pieza(en, E.fuego, (r) => { r.rect(-4, -2, 8, 2, os('#7a5a3e')); r.rect(-4, -2, 8, 1, os('#9a7a56')); r.rect(-5, -2, 1, 2, os('#b09068')); });
      });
    }
    if (l.id === 'puesto') return [estacion(l.estacion || [x, y], true), casa(en(30, -10), 22, 12, '#8a7a66', '#5a4a3c', true)];
    if (l.id === 'pueblo') {
      const piezas = l.estacion ? [estacion(l.estacion, false)] : [];
      if (esElPueblo(l)) return piezas;   // (🏘️ las casas de verdad las dibuja world/pueblo.js)
      for (let k = 0; k < 6; k++) {
        piezas.push(casa(en((k % 3 - 1) * 42 + (k > 2 ? 18 : 0), k > 2 ? 34 : 0), 30, 16 + (k % 2) * 6, k % 2 ? '#9a7c58' : '#b09068', '#5e4430', k % 2 === 0));
      }
      piezas.push(persona(en(-10, 16), '#7a5a4a'), persona(en(30, 18), '#4a5a6a'));
      return piezas;
    }
    return [];
  }

  /** ⛺ El dibujo de la carpa (de x -10 a 10 y de y -12 a 1, a 5 puntos por unidad), uno por color. */
  const lienzosCarpa = new Map();
  function lienzoCarpa(c1, c2) {
    const k = c1 + c2;
    let cv = lienzosCarpa.get(k);
    if (cv) return cv;
    cv = document.createElement('canvas'); cv.width = 100; cv.height = 65;
    const x = cv.getContext('2d');
    x.scale(5, 5); x.translate(10, 12);
    x.fillStyle = c1;
    for (let i = 0; i < 10; i++) x.fillRect(-10 + i, -i * 1.2 - 1, 20 - 2 * i, 1.2);
    x.fillStyle = c2; x.fillRect(-1, -5, 2, 5);
    lienzosCarpa.set(k, cv);
    return cv;
  }

  function oscurecer(c) {
    const n = parseInt(c.slice(1), 16), f = 0.55;
    const rr = Math.round(((n >> 16) & 255) * f), gg = Math.round(((n >> 8) & 255) * f), bb = Math.round((n & 255) * f * 1.15);
    return '#' + ((1 << 24) + (rr << 16) + (gg << 8) + Math.min(255, bb)).toString(16).slice(1);
  }

  /**
   * 🐛 DONDE SE DIBUJA JAMES: justo donde la cámara lo centra *(Santi: "al avanzar con el caballo de forma en diagonal
   * se traba")*. La cámara va de a un cuadradito de la grilla y James no: en pantalla quedaba medio cuadradito para un
   * lado o para el otro, y el caballo (que se pega a la grilla de la pantalla) saltaba al de al lado varias veces por
   * segundo. En diagonal, en los dos ejes a la vez. Ahora queda quieto en el medio y lo que se mueve es el suelo.
   */
  let camDibujo = null;
  function dondeMeDibujo() {
    if (!camDibujo) return { x: yo.x, y: yo.y };
    return { x: camDibujo.x + vista.w / 2, y: camDibujo.y + vista.h / 2 + yo.alto };
  }
  /**
   * 🐎 [H]: le silbas al caballo (CAMPO.silbido). Si te oye, elige un lugar libre al azar cerca de donde silbaste y va
   * ahí al trote; si después te movés, no te sigue. Los bandidos cerca también lo oyen.
   */
  function silbar() {
    const K = CAMPO.silbido, M = carretas.POR_METRO, px = yo.x, py = yo.y;
    audio.play('silbido');
    if (CAMPO.acampados.activa) acampados.oirSilbido(px, py + 7, K.bandidos, K.sospecha);
    if (!caballo) return;
    if (Math.hypot(caballo.x - px, (caballo.y - py) / PROF) > K.oye * M) { decir(TC.caballoNoOye, 2); return; }
    let meta = null;
    for (let i = 0; i < 16 && !meta; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * K.zona * M;
      const x = px + Math.cos(a) * d, y = py + Math.sin(a) * d * PROF;
      if (libreParaLlegar(x, y)) meta = { x, y };
    }
    if (!meta) meta = { x: px, y: py };
    setTimeout(() => audio.play('relincho'), 350);
    caballo.va = null; caballo.camino = null; caballo.vel = 0;
    caballo.busca = caminoDelCaballo(caballo, meta);
  }
  /**
   * 🙌 Te rendiste a los alguaciles ([H] en el alto): preso, como caído *(Santi: "Rendirte: vas preso, como en el
   * tren")*. Te sacan lo que llevas y sales del campo como el que cae (`yo.caido`, para que `exit` no te guarde ahí).
   */
  function rendirseALaLey() {
    ley.rendirse();
    const carga = estado.carga;
    carga.carne = []; carga.cueros = {}; carga.cuernos = 0; carga.comida = 0; carga.bultos = [];
    asalto.terminar();
    gameState.stats.captures += 1;
    yo.caido = { t: 0, ido: true };
    scenes.goTo('prision');
  }
  /** 🐎 Sigue buscando el camino (`porCuadro` milisegundos en cada cuadro); cuando lo tiene, sale. */
  function buscarCamino() {
    const c = caballo, r = c.busca.paso(CAMPO.silbido.porCuadro);
    if (r === undefined) return;
    c.busca = null;
    if (!r) { decir(TC.caballoTrabado, 2); return; }
    c.va = r[r.length - 1]; c.camino = r; c.trabado = 0; c.mejor = Infinity;
    c.casco = c.casco || 0; c.vel = c.vel || 0;
  }
  /**
   * 🐎 Por dónde ir de donde está el caballo a `meta`, rodeando cerros, la sierra, el agua sin vado, las mesetas (sube y
   * baja por sus subidas) y lo que choca: A* en una grilla de `CAMPO.silbido.casilla` metros. Devuelve los puntos
   * [{ x, y }] (sin el primero; el último es `meta`), o null si no hay camino. Busca de a poco: devuelve { paso(ms) },
   * que busca `ms` milisegundos más y da undefined si todavía no terminó.
   */
  function caminoDelCaballo(c, meta) {
    const K = CAMPO.silbido, L = K.casilla * carretas.POR_METRO, LY = L * PROF;
    const celda = (x, y) => [Math.round(x / L), Math.round(y / LY)];
    const [ix0, iy0] = celda(c.x, c.y), [ix1, iy1] = celda(meta.x, meta.y);
    const cerca = (a, b) => red.cerca(a, b, 70);
    const nombre = (s) => (s ? s.nombre || 'alto' : '');
    const llave = (ix, iy, s) => ix + ',' + iy + ',' + nombre(s);
    const h = (ix, iy) => Math.hypot(ix - ix1, iy - iy1);
    // (Montón binario chico: lo que falta menos, primero.)
    const monton = [], meter = (n) => { monton.push(n); let i = monton.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (monton[p].f <= n.f) break; monton[i] = monton[p]; i = p; } monton[i] = n; };
    const sacar = () => { const top = monton[0], ult = monton.pop(); if (monton.length) { let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; const v = (k) => (k === i ? ult.f : monton[k].f); if (a < monton.length && monton[a].f < v(m)) m = a; if (b < monton.length && monton[b].f < v(m)) m = b; if (m === i) break; monton[i] = monton[m]; i = m; } monton[i] = ult; } return top; };
    const vistos = new Map();
    const ini = { ix: ix0, iy: iy0, s: c.sobre || null, g: 0, f: h(ix0, iy0), de: null };
    meter(ini); vistos.set(llave(ix0, iy0, ini.s), 0);
    const VEC = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    // (Lo que choca en cada casilla se mira una sola vez: a cada una se llega desde ocho vecinas.)
    const chocan = new Map(), choca = (ix, iy, x, y) => { const k = ix * 100003 + iy; let v = chocan.get(k); if (v === undefined) { v = !!chocaCon(x, y); chocan.set(k, v); } return v; };
    let n = 0, fin = null;
    const paso = (ms) => {
      const hasta = performance.now() + ms;
      for (let k = 0; ; k++) {
        // (🔁 2026-11-30: mira el reloj cada 4 casillas, no cada 32: cada una prueba ocho vecinas contra el relieve, y con
        // 32 la búsqueda de los alguaciles se pasaba a 10 ms en un cuadro aunque tuviera 4.)
        if ((k & 3) === 3 && performance.now() > hasta) return undefined;
        if (!monton.length || n++ >= K.busca) return armar(null);
        const a = sacar();
        if (vistos.get(llave(a.ix, a.iy, a.s)) < a.g) continue;
        if (a.ix === ix1 && a.iy === iy1) return armar(a);
        abrir(a);
      }
      return undefined;
    };
    const abrir = (a) => {
      for (const [dx, dy] of VEC) {
        const ix = a.ix + dx, iy = a.iy + dy, x = ix * L, y = iy * LY;
        if (x < 0 || y < 0 || x > ANCHO || y > ALTO) continue;
        // (El de la meta: aunque esté pegado a algo, ahí te paraste tú.)
        const esMeta = ix === ix1 && iy === iy1;
        if (!esMeta && choca(ix, iy, x, y)) continue;
        // (Del medio del paso también: así no cruza una punta de cerro en diagonal.)
        const p0 = relieve.moverse(a.s, (a.ix * L + x) / 2, (a.iy * LY + y) / 2, cerca);
        if (!p0.ok) continue;
        const p = relieve.moverse(p0.sobre, x, y, cerca);
        if (!p.ok) continue;
        const g = a.g + (dx && dy ? 1.414 : 1), k = llave(ix, iy, p.sobre || null);
        if (vistos.has(k) && vistos.get(k) <= g) continue;
        vistos.set(k, g);
        meter({ ix, iy, s: p.sobre || null, g, f: g + h(ix, iy), de: a });
      }
    };
    const armar = (fin) => {
    if (!fin) return null;
    const pts = [];
    for (let q = fin.de; q && q.de; q = q.de) pts.unshift({ x: q.ix * L, y: q.iy * LY });
    // (Saltea los puntos de una recta: con menos puntos no zigzaguea en la grilla.)
    const lisos = [];
    for (let i = 0; i < pts.length; i++) {
      const a = lisos.length ? lisos[lisos.length - 1] : { x: c.x, y: c.y }, b = pts[i + 1];
      if (b && Math.abs((pts[i].x - a.x) * (b.y - a.y) - (pts[i].y - a.y) * (b.x - a.x)) < 1) continue;
      lisos.push(pts[i]);
    }
    lisos.push({ x: meta.x, y: meta.y });
    return lisos;
    };
    return { paso };
  }
  /**
   * 🐎 El caballo va solo a donde silbaste, al trote, girando de a poco. Choca con lo mismo que montado; si algo le
   * corta el paso lo bordea como tú (girando de a poco para un lado y otro); si no encuentra por dónde, se para.
   */
  function andarCaballo(dt) {
    const c = caballo, K = CAMPO.caballo, cab = caballoBase(), S = CAMPO.silbido;
    // (Va de punto en punto del camino; el último es donde silbaste.)
    let sig = c.camino[0];
    const ultimo = c.camino.length === 1;
    if (!ultimo && Math.hypot(sig.x - c.x, (sig.y - c.y) / PROF) < S.casilla * carretas.POR_METRO * 0.8) { c.camino.shift(); c.mejor = Infinity; sig = c.camino[0]; }
    const vx = sig.x - c.x, vy = (sig.y - c.y) / PROF, falta = Math.hypot(vx, vy);
    const alFinal = Math.hypot(c.va.x - c.x, (c.va.y - c.y) / PROF);
    if (alFinal < 4) { c.va = null; c.camino = null; c.vel = 0; return; }
    // (Si no se acerca al próximo punto en `trabado` segundos, se para donde está.)
    if (falta < c.mejor - 1) { c.mejor = falta; c.trabado = 0; } else c.trabado += dt;
    const objetivo = Math.atan2(vy, vx);
    const dif = Math.atan2(Math.sin(objetivo - c.rumbo), Math.cos(objetivo - c.rumbo)), giro = K.giro * dt;
    c.rumbo += Math.abs(dif) < giro ? dif : Math.sign(dif) * giro;
    // (Frena al llegar, y si tiene que girar mucho, gira casi en el lugar.)
    const fondo = cab.sprintSpeed * K.trote * Math.min(1, alFinal / 30) * (Math.abs(dif) > 1.2 ? 0.3 : 1);
    c.vel += (fondo - c.vel) * Math.min(1, dt * 4);
    const paso = c.vel * dt, mx = Math.cos(c.rumbo) * paso, my = Math.sin(c.rumbo) * paso;
    const puede = (x, y) => { if (chocaCon(x, y)) return null; const p = relieve.moverse(c.sobre, x, y, (a, b) => red.cerca(a, b, 70)); return p.ok ? p : null; };
    let fue = false;
    for (const g of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.5, -1.5]) {
      const co = Math.cos(g), si = Math.sin(g), gx = (mx * co - my * si) * co, gy = (mx * si + my * co) * co;
      const p = puede(c.x + gx, c.y + gy * PROF);
      if (!p) continue;
      c.x += gx; c.y += gy * PROF; c.sobre = p.sobre; fue = true;
      if (g !== 0) c.rumbo += g * 0.15;   // (bordeando, va tomando el rumbo que lo saca)
      break;
    }
    if (!fue) c.vel *= 0.5;
    if (c.trabado > S.trabado) { c.va = null; c.camino = null; c.vel = 0; decir(TC.caballoTrabado, 2); return; }
    const meta = c.sobre ? c.sobre.alto : 0, sube = (Math.max(meta, c.alto) / CAMPO.relieve.subidaTarda) * dt;
    c.alto = Math.abs(meta - c.alto) <= sube ? meta : c.alto + Math.sign(meta - c.alto) * sube;
    const crudo = Math.sin(c.rumbo) * 4;
    if (Math.abs(crudo - c.pose) > 0.8) c.pose = Math.max(-4, Math.min(4, Math.round(crudo)));
    // (Cada zancada suena y levanta polvo, como montado.)
    const antes = Math.floor(c.casco / CONFIG.ambiente.zancadaCada);
    c.casco += dt * (c.vel / cab.sprintSpeed);
    if (c.vel > 30 && Math.floor(c.casco / CONFIG.ambiente.zancadaCada) !== antes) {
      audio.play('zancada');
      polvo.sembrar({ x: c.x, y: c.y - c.alto, suelo: 0, rumbo: c.rumbo, fuerza: 0.5, cuantas: 3, pisadas: PISADAS });
    }
  }

  /** 🐎 El caballo que dejaste, ensillado: quieto donde lo dejaste, o trotando a donde le silbaste. */
  function dibujarCaballoSolo(r, noche) {
    const c = caballo, cab = caballoBase();
    const T0 = CONFIG.ambiente.zancadaCada, anda = c.va && c.vel > 3;
    const zancada = anda ? { t: ((c.casco % T0) + T0) % T0, T: T0 } : null;
    const trote = zancada ? Math.round(Math.cos((zancada.t / T0 - 0.15) * Math.PI * 2) * 1.2) : 0;
    r.ctx.save();
    r.ctx.translate(0, -c.alto);
    r.ctx.save();
    r.ctx.globalAlpha = 0.25; r.ctx.fillStyle = '#000';
    r.ctx.beginPath(); r.ctx.ellipse(c.x, c.y + 7, 12, 2.5, 0, 0, Math.PI * 2); r.ctx.fill();
    r.ctx.restore();
    if (Math.cos(c.rumbo) < 0) { r.ctx.translate(c.x * 2, 0); r.ctx.scale(-1, 1); }
    const montura = dibujarAnimal(r, c.x, c.y, zancada, trote, 1, c.pose, cab.id, noche);
    dibujarSilla(r, montura);
    r.ctx.restore();
  }

  /**
   * 🚶 JAMES A PIE: el dibujo del tren (ver jugadorNuevo en entities/figura.js). Sin apuntar mira para donde camina,
   * sin el arma en la mano; apuntando mira al mouse, con su arma.
   */
  function dibujarmeAPie(r, noche) {
    const { x: X, y: Y } = dondeMeDibujo();
    r.ctx.save();
    r.ctx.translate(0, -yo.alto);
    r.ctx.save();
    r.ctx.globalAlpha = 0.25; r.ctx.fillStyle = '#000';
    r.ctx.beginPath(); r.ctx.ellipse(X, Y + 7, 5, 1.5, 0, 0, Math.PI * 2); r.ctx.fill();
    r.ctx.restore();
    const m = mouseEnElMundo();
    const alMouse = Math.atan2(m.y + Math.round(yo.alto) - (yo.y - 10), m.x - yo.x);
    // 🔪 (Pegando con la mano: el culatazo o el tajo del tren, con el arma en la mano y hacia la mira.)
    const mano = yo.mano && yo.mano.dura > 0 ? yo.mano : null, mel = meleeActual(gameState);
    const apunta = yo.empuna > 0 || !!mano;
    // 🔪 Carneando: agachado y mirando al animal.
    const presa = carneo && carneo.presa;
    const angulo = presa ? Math.atan2(presa.y - yo.y, presa.x - yo.x) : apunta ? alMouse : yo.mira ?? Math.PI / 2;
    const enMano = !apunta ? null : arma.perdigones ? 'escopetaListo' : arma.id === 'winchester' ? 'winchesterListo' : { angulo, largo: 7, color: '#8a8074' };
    const fig = dibujarPersona(r, {
      tipo: 'jugador', mascara: false, x: X, pies: Y + 7, angulo, interior: true, luz: noche ? -1 : 0,
      fase: faseDeAndar(yo), postura: yo.agachado || presa || yo.caido ? 'agachado' : 'pie',   // (🩸 caído herido: agachado; no hay James tirado dibujado)
      arma: enMano, armaId: arma.id, empuna: mano ? 1 : yo.empuna, alza: mano ? 1 : yo.empuna,
      golpe: mano && mano.mel.id !== 'cuchillo' ? Math.min(1, mano.t / mano.dura) : null,
      tajo: mano && mano.mel.id === 'cuchillo' ? Math.min(1, mano.t / mano.dura) : null,
      vaina: mel.id === 'cuchillo',
    });
    yo.boca = fig && fig.boca ? [fig.boca.x, fig.boca.y - yo.alto] : null;
    yo.chico = false; yo.hacia = null;
    if (estiloNuevo.activo && yo.fogonazo > 0 && yo.boca) {
      dibujarFogonazo(r, yo.boca[0], yo.boca[1] + yo.alto, alMouse, yo.fogonazo > 0.04 ? 1 : 0.4, null, CONFIG.estilo.punto / 4);
    }
    r.ctx.restore();
  }

  function dibujarme(r, noche) {
    if (yo.aPie) { dibujarmeAPie(r, noche); return; }
    const cab = caballoBase();
    const { x: X, y: Y } = dondeMeDibujo();
    const quieto = yo.vel < 8;
    const T0 = CONFIG.ambiente.zancadaCada;
    const zancada = quieto ? null : { t: (casco % T0 + T0) % T0, T: T0 };
    const trote = zancada ? Math.round(Math.cos((zancada.t / T0 - 0.15) * Math.PI * 2) * 1.2) : 0;
    r.ctx.save();
    r.ctx.translate(0, -yo.alto);
    r.ctx.save();
    r.ctx.globalAlpha = 0.25; r.ctx.fillStyle = '#000';
    r.ctx.beginPath(); r.ctx.ellipse(X, Y + 7, 12, 2.5, 0, 0, Math.PI * 2); r.ctx.fill();
    r.ctx.restore();
    const m = mouseEnElMundo();
    const a = Math.atan2(m.y + Math.round(yo.alto) - (yo.y - 12), m.x - yo.x);
    const armaDir = Math.atan2(Math.sin(a) * PROF, Math.cos(a));
    const alOeste = Math.cos(yo.rumbo) < 0;
    r.ctx.save();
    if (alOeste) { r.ctx.translate(X * 2, 0); r.ctx.scale(-1, 1); }
    const montura = dibujarAnimal(r, X, Y, zancada, trote, 1, yo.pose, cab.id, noche);
    // 🆕 Apuntando: hacia dónde, en el dibujo (dado vuelta si el caballo va al oeste). Sin apuntar, las riendas.
    let enDibujo = Math.atan2(m.y + Math.round(yo.alto) - (yo.y - 16), m.x - yo.x);
    if (alOeste) enDibujo = Math.atan2(Math.sin(Math.PI - enDibujo), Math.cos(Math.PI - enDibujo));
    const larga = arma.id === 'winchester' || arma.id === 'escopeta' ? arma.id : null;
    const ropa = yo.empuna > 0 ? {
      arma: true, armaDir, armaLarga: larga, empuna: yo.empuna, ang: enDibujo,
      armaNueva: larga || (arma.id === 'smith' ? 'smith' : 'colt'),
      apuntaChico: ((Math.round(enDibujo / (Math.PI / 4)) % 8) + 8) % 8,
    } : {};
    const persona = dibujarJinete(r, montura.asiento.x, montura.asiento.y, yo.pose, 2, ropa, montura);
    // (Dónde quedó la silla, para que las balas de los guardias te peguen donde te ves. Dado vuelta, del otro lado.)
    yo.asiento = { dx: (alOeste ? -1 : 1) * (montura.asiento.x - X), dy: montura.asiento.y - Y };
    yo.chico = !!montura.chico;
    yo.hacia = persona && persona.boca && persona.boca.hacia || null;
    const b = persona && persona.boca;
    if (b && (Array.isArray(b) || b.x != null)) {
      const [bx, by] = Array.isArray(b) ? b : [b.x, b.y];
      yo.boca = [alOeste ? X * 2 - bx : bx, by - yo.alto];
    } else yo.boca = null;
    montura.adelante();
    r.ctx.restore();
    // 🆕 El fogonazo dibujado, el del tren (con el punto del jinete chico, de lejos).
    if (estiloNuevo.activo && yo.fogonazo > 0 && yo.boca) {
      const hacia = Math.atan2(m.y + Math.round(yo.alto) - yo.boca[1] - yo.alto, m.x - yo.boca[0]);
      dibujarFogonazo(r, yo.boca[0], yo.boca[1] + yo.alto, hacia, yo.fogonazo > 0.04 ? 1 : 0.4, yo.hacia, CONFIG.estilo.punto / (yo.chico ? 2 : 4));
    }
    r.ctx.restore();
  }

  /**
   * 🔴 DE DÓNDE TE TIRARON (2026-11-30, Santi: "me bajan vida estando detrás de algo que me cubre y no entiendo de dónde").
   * Si el que te pegó no se ve en la pantalla, una marca roja en el borde, de su lado, por `CAMPO.cubrirse.marca` segundos.
   */
  function dibujarDeDonde(r, w, h, cam) {
    const t = yo.tiroDe;
    if (!t || t.t <= 0) return;
    const z = lupa() / DENSIDAD, sx = (t.x - cam.x) * z, sy = (t.y - 12 - cam.y) * z;
    if (sx >= 0 && sx <= w && sy >= 0 && sy <= h) return;
    const jx = (yo.x - cam.x) * z, jy = (yo.y - 12 - cam.y) * z, ang = Math.atan2(sy - jy, sx - jx);
    // (Hasta el borde, por la línea que va de ti a él, dejando un margen.)
    const m = 10, k = Math.min(Math.abs(((ang > -Math.PI / 2 && ang < Math.PI / 2 ? w - m : m) - jx) / (Math.cos(ang) || 1e-6)),
      Math.abs(((ang > 0 ? h - m : m) - jy) / (Math.sin(ang) || 1e-6)));
    const x = jx + Math.cos(ang) * k, y = jy + Math.sin(ang) * k, c = r.ctx;
    c.save(); c.globalAlpha = Math.min(1, t.t / 0.3); c.fillStyle = '#d0402c';
    c.translate(x, y); c.rotate(ang);
    c.beginPath(); c.moveTo(7, 0); c.lineTo(-3, -6); c.lineTo(-1, 0); c.lineTo(-3, 6); c.closePath(); c.fill();
    c.restore();
  }

  /**
   * 🩸 LA VIÑETA ROJA *(Santi, 2026-12-04: "cuando el jugador llegue a vida en rojo que se pongan unas viñetas rojas que
   * alerten al jugador")*: marcos rojos uno dentro de otro desde el borde —el de afuera, el más fuerte—, que laten.
   * Números en CAMPO.carretas.guardias.james (`roja`, `vineta`).
   */
  function vinetaRoja(r, w, h) {
    const J = CAMPO.carretas.guardias.james, V = J.vineta;
    if (!V || yo.vida > J.roja || yo.vida <= 0) return;
    const falta = 1 - yo.vida / J.roja, late = 1 - V.late + V.late * Math.sin((performance.now() / 1000) * V.latido * Math.PI * 2);
    const a = (V.alfa[0] + (V.alfa[1] - V.alfa[0]) * falta) * late;
    // (Un marco de `t` de grueso a `d` del borde.)
    const marco = (d, t, c) => { r.rect(d, d, w - 2 * d, t, c); r.rect(d, h - d - t, w - 2 * d, t, c); r.rect(d, d + t, t, h - 2 * d - 2 * t, c); r.rect(w - d - t, d + t, t, h - 2 * d - 2 * t, c); };
    marco(0, V.linea, `rgba(220,24,24,${(V.lineaAlfa * late).toFixed(3)})`);
    for (let i = 0; i < V.ancho; i++) marco(V.linea + i, 1, `rgba(170,28,28,${(a * (1 - i / V.ancho) ** 2).toFixed(3)})`);
  }
  function dibujarPanel(r, w, h, cam) {
    const { TINTA } = TINTAS;
    // 🩸 Con la vida en rojo, el borde de la pantalla en rojo, latiendo (antes que lo demás: los letreros quedan encima).
    vinetaRoja(r, w, h);
    // La fecha y la parte del día, arriba.
    const t = gameState.tiempo || { dia: 0, parte: 0 }, f = fechaDe(t.dia);
    const fecha = `${T.tiempo.fecha(f.dia, T.tiempo.meses[f.mes])} · ${T.tiempo.partesMin[TIEMPO.partes[t.parte]]}`;
    r.rect(w / 2 - 70, 3, 140, 12, 'rgba(20,14,10,0.7)');
    r.text(fecha, w / 2, 12, '#e8d8b0', 'center', { tam: 8 });
    // El aguante del caballo.
    r.text(TC.aguante, 8, h - 22, '#e8d8b0', 'left', { tam: 7 });
    // 💥 Las balas que quedan en el arma (o recargando).
    r.text(yo.recargando > 0 ? TC.cargando(yo.balas, arma.magazine, yo.fila) : TC.balas(yo.balas, arma.magazine), 8, h - 40, '#e8d8b0', 'left', { tam: 7 });
    // 🧨 La dinamita: cuántas llevas; encendida, la mecha.
    if (CAMPO.dinamita.activa) {
      if (dinamita.encendida) r.text(TC.mecha(dinamita.mecha), 8, h - 50, dinamita.mecha < 1 ? '#ff8060' : '#f3c070', 'left', { tam: 7 });
      else if (gameState.campo.dinamita > 0) r.text(TC.dinamita(gameState.campo.dinamita), 8, h - 50, '#e8d8b0', 'left', { tam: 7 });
    }
    r.rect(8, h - 18, 60, 5, 'rgba(20,14,10,0.7)');
    r.rect(9, h - 17, Math.round(58 * estado.aguante), 3, yo.reventado ? '#b04030' : '#d8b060');
    // (🔁 2026-11-30: con [SHIFT] y [H] la ayuda a pie no entraba en un renglón y se pisaba con lo de la izquierda: larga,
    // va en dos, cortada por el medio entre una tecla y otra.)
    // 🙌 (El alto de los alguaciles: "[H] RENDIRTE" y lo que queda de la ventana, en el medio, debajo de ti.)
    const altoLey = CAMPO.ley.activa ? ley.alto() : null;
    if (altoLey) {
      r.text(TC.ley.alto, w / 2, h / 2 + 34, '#e8604a', 'center', { tam: 9 });
      r.text(TC.ley.rendirse, w / 2, h / 2 + 46, '#e8d8b0', 'center', { tam: 7 });
      r.rect(w / 2 - 30, h / 2 + 50, 60, 3, '#1a1512');
      r.rect(w / 2 - 30, h / 2 + 50, Math.round(60 * Math.max(0, altoLey.t / altoLey.total)), 3, '#e8604a');
    }
    // 🧾 (La multa: cuánto y lo que queda para pagar, en el mismo lugar.)
    const multaLey = CAMPO.ley.activa && !altoLey ? ley.multa() : null;
    if (multaLey && multaLey.llego) {
      r.text(TC.ley.multaCartel(multaLey.monto), w / 2, h / 2 + 34, '#e8b84a', 'center', { tam: 9 });
      r.rect(w / 2 - 30, h / 2 + 40, 60, 3, '#1a1512');
      r.rect(w / 2 - 30, h / 2 + 40, Math.round(60 * Math.max(0, multaLey.t / multaLey.total)), 3, '#e8b84a');
    }
    const ayuda = yo.aPie ? (yo.cubierto ? TC.ayudaCubierto : TC.ayudaAPie) : TC.ayuda;
    if (ayuda.length > 90) {
      const partes = ayuda.split(' · '), mitad = Math.ceil(partes.length / 2);
      r.text(partes.slice(0, mitad).join(' · '), w - 6, h - 15, '#e8d8b0', 'right', { tam: 6 });
      r.text(partes.slice(mitad).join(' · '), w - 6, h - 6, '#e8d8b0', 'right', { tam: 6 });
    } else r.text(ayuda, w - 6, h - 6, '#e8d8b0', 'right', { tam: 6 });
    dibujarDeDonde(r, w, h, cam);
    if (yo.escondido) r.text(TC.escondido, 8, h - 30, '#c8d8a8', 'left', { tam: 7 });
    // 🩸 La vida, cuando no está entera.
    if (yo.vida < CAMPO.carretas.guardias.james.vida) r.text(TC.vida(yo.vida), 8, h - 50, yo.vida <= CAMPO.carretas.guardias.james.roja ? '#e06040' : '#e8d8b0', 'left', { tam: 7 });
    // 🦌 Lo que lleva el caballo (si lleva algo).
    const carga = estado.carga, carne = carga.carne.reduce((s, c) => s + c.n, 0), cueros = Object.values(carga.cueros).reduce((s, k) => s + k, 0);
    const bultos = (carga.bultos || []).length;
    if (carne || cueros || carga.cuernos || bultos || carga.comida) r.text(TC.carga(carne, CAMPO.caza.carga.carne, cueros, CAMPO.caza.carga.cueros, carga.cuernos, bultos, carga.comida), 76, h - 22, '#e8d8b0', 'left', { tam: 6 });
    // 🔪 Carneando: la barrita sobre James.
    if (carneo) {
      const sx = Math.round(((yo.x - cam.x) * lupa()) / DENSIDAD), sy = Math.round(((yo.y - yo.alto - cam.y) * lupa()) / DENSIDAD) - 26;
      r.text(TC.carneando, sx, sy - 4, '#f3e2a0', 'center', { tam: 7 });
      r.rect(sx - 20, sy, 40, 4, 'rgba(20,14,10,0.75)');
      r.rect(sx - 19, sy + 1, Math.round(38 * Math.min(1, carneo.t / carneo.total)), 2, '#d8b060');
    }
    // 🔐 Forzando el cofre: la barrita sobre James, como al carnear.
    // (🔁 Y tomando la plata, la carga o lo de los pasajeros, que ahora lleva tiempo; y frenándola, mientras le apuntas al
    // conductor: antes no se sabía si la mira estaba bien puesta.)
    const que = CAMPO.carretas.activa ? asalto.forzandoQue : null;
    const frenando = CAMPO.carretas.activa ? asalto.frenando : null;
    const seVa = CAMPO.carretas.activa && !que && frenando == null ? asalto.seVa : null;
    const forzando = CAMPO.carretas.activa ? asalto.forzando ?? frenando ?? seVa : null;
    if (forzando != null) {
      // (Más arriba que la del carneo: abajo va el cartel de lo que se puede usar.)
      const sx = Math.round(((yo.x - cam.x) * lupa()) / DENSIDAD), sy = Math.round(((yo.y - yo.alto - cam.y) * lupa()) / DENSIDAD) - 40;
      const texto = que === 'cofre' ? TC.carreta.forzando : que ? TC.carreta.tomando[que] : frenando != null ? TC.carreta.frenando : TC.carreta.seVaBarra;
      r.text(texto, sx, sy - 4, '#f3e2a0', 'center', { tam: 7 });
      r.rect(sx - 20, sy, 40, 4, 'rgba(20,14,10,0.75)');
      r.rect(sx - 19, sy + 1, Math.round(38 * forzando), 2, '#d8b060');
    }
    // 🪧 Los carteles de los frentes del pueblo, con la letra de los carteles (de lejos, con la lupa chica, no).
    if (pueblo && lupa() >= 2) {
      for (const s of pueblo.rotulos()) {
        const sx = Math.round(((s.x - cam.x) * lupa()) / DENSIDAD), sy = Math.round(((s.y - cam.y) * lupa()) / DENSIDAD);
        if (sx < -60 || sx > w + 60 || sy < -20 || sy > h + 20) continue;
        r.text(s.texto, sx, sy + 3, '#f0e6c0', 'center', { tam: 6 });
      }
    }
    // Lo que se puede usar, sobre la cabeza.
    if (cerca && !carneo && !yo.caido && !menu.activo() && !mapaAbierto) {   // (🩸 caído, nada que usar)
      const U = TC.usar;
      const txt = cerca.tipo === 'pueblo' ? (cerca.lugar.puebloId === PUEBLO_DE_VERDAD ? U.pueblo(cerca.lugar.nombre) : U.puebloLejos(cerca.lugar.nombre))
        : cerca.tipo === 'presa' ? (cerca.montado ? U.presaMontado(TC.animal[cerca.presa.tipo]) : U.presa(TC.animal[cerca.presa.tipo]))
        : cerca.tipo === 'acampado' ? (cerca.acamp.cuerpoAqui ? TC.acampados[cerca.acamp.gr.tipo].registrar : U.acampado(TC.acampados[cerca.acamp.gr.tipo].titulo))
        : cerca.tipo === 'vecino' ? TC.pueblo.hablar(cerca.vecino.id)
        : cerca.tipo === 'rendido' ? (cerca.montado ? TC.gente.bajate : TC.gente[vecinos.queLeHago(cerca.rendido)])
        : cerca.tipo === 'multa' ? TC.ley.multaPagar(cerca.multa.monto)
        : cerca.tipo === 'cable' ? TC.pueblo.cortarCable
        : cerca.tipo === 'carteles' ? TC.pueblo.verCarteles
        : cerca.tipo === 'cerrada' ? TC.pueblo.cerrada
        : cerca.tipo === 'puerta' ? (cerca.puerta.e.tipo === 'puesto' ? TC.pueblo.puesto : nombreDePuerta(cerca.puerta.e) && seEntra(cerca.puerta.e) ? TC.pueblo.entrar(nombreDePuerta(cerca.puerta.e)) : TC.pueblo.mirar)
        : cerca.tipo === 'puertaMontado' ? TC.pueblo.bajate(nombreDePuerta(cerca.puerta.e)) : U[cerca.tipo];
      const sx = ((yo.x - cam.x) * lupa()) / DENSIDAD, sy = ((yo.y - yo.alto - cam.y) * lupa()) / DENSIDAD - 22;
      r.text(txt, Math.round(sx), Math.round(sy), '#f3e2a0', 'center', { tam: 7 });
    }
    if (!espera && !menu.activo() && !mapaAbierto && puedeEsperar()) {
      const sx = ((yo.x - cam.x) * lupa()) / DENSIDAD, sy = ((yo.y - yo.alto - cam.y) * lupa()) / DENSIDAD - (cerca ? 32 : 22);
      r.text(gameState.esDeDia ? TC.esperar.noche : TC.esperar.dia, Math.round(sx), Math.round(sy), '#f3e2a0', 'center', { tam: 7 });
    }
    // Los carteles: abajo, en el medio.
    let cy = h - 40;
    for (const c of carteles.slice(-3).reverse()) {
      r.ctx.globalAlpha = Math.min(1, c.vida * 2);
      const lw = Math.min(w - 40, r.medir(c.texto, 7) + 12);
      r.rect(w / 2 - lw / 2, cy - 9, lw, 12, 'rgba(20,14,10,0.75)');
      r.text(c.texto, w / 2, cy, '#f3e2a0', 'center', { tam: 7 });
      cy -= 14;
    }
    r.ctx.globalAlpha = 1;
    void TINTA;
  }

  /**
   * 🌇 EL CIELO DE LA ESPERA. 🔁 Era de franjas de la paleta que cambiaban de a escalones, y el paso a la grilla de 48
   * colores lo hacía saltar *(Santi: "la animación para que se haga noche es muy tildada y trabada")*. Ahora se pinta en
   * la capa fina, la que va encima de la grilla: degradés que se mueven parejo, el sol que baja (o sube) con su brillo,
   * las estrellas que se prenden (o se apagan) titilando y el perfil de las mesetas.
   * Cada cielo: los colores de arriba abajo hasta el horizonte, el del sol y el de la tierra.
   */
  const CIELOS = {
    manana:     { cielo: ['#5a8ccf', '#7aa8d8', '#9cc4e0', '#c4dce6', '#e6eee4'], tierra: '#6a4a32', sol: '#fff6c8' },
    tarde:      { cielo: ['#4a78b0', '#6a98c8', '#8cb6d6', '#b4d2e0', '#dce8e4'], tierra: '#6a4a32', sol: '#fff0a0' },
    atardecer:  { cielo: ['#2e4466', '#5a5a86', '#9a6a86', '#e0884a', '#f4b45a'], tierra: '#4e3424', sol: '#f8a040' },
    crepusculo: { cielo: ['#121a38', '#2a2a52', '#5a3a62', '#a04a4a', '#d4784a'], tierra: '#2e1e1c', sol: '#e05a30' },
    noche:      { cielo: ['#060a1a', '#0a1026', '#111a36', '#1a2444', '#263252'], tierra: '#120c12', sol: '#e05a30' },
    alba:       { cielo: ['#1c2244', '#3a3a6a', '#7a5a86', '#d08a7a', '#f0c088'], tierra: '#3a2620', sol: '#ffd080' },
  };
  const ESTRELLAS = Array.from({ length: 70 }, (_, i) => [((i * 97) % 211) / 211, (((i * 61) % 89) / 89) * 0.62, 0.6 + (i % 4) * 0.25, i * 1.7]);
  const hexA = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const mezclar = (a, b, k) => { const A = hexA(a), B = hexA(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
  const suave = (k) => k * k * (3 - 2 * k);
  /** El cielo a u (0 a 1) del camino: entre los de la lista, parejo. */
  function cieloEn(lista, u) {
    const n = lista.length - 1, x = Math.max(0, Math.min(n, u * n)), i = Math.min(n - 1, Math.floor(x)), k = suave(x - i);
    const A = CIELOS[lista[i]], B = CIELOS[lista[i + 1]];
    return { cielo: A.cielo.map((c, j) => mezclar(c, B.cielo[j], k)), tierra: mezclar(A.tierra, B.tierra, k), sol: mezclar(A.sol, B.sol, k) };
  }
  /** 🧭 El fundido del viaje rápido: a negro y desde negro. */
  function dibujarViaje(r, w, h) {
    const V = CAMPO.viaje, t = viaje.t;
    const k = t < V.fundido ? t / V.fundido : t < V.fundido + V.negro ? 1 : 1 - (t - V.fundido - V.negro) / V.fundido;
    const f = estiloNuevo.activo ? estiloNuevo.lienzoFino(r.ctx) : r.ctx;
    f.save(); f.globalAlpha = suave(Math.max(0, Math.min(1, k))); f.fillStyle = '#000'; f.fillRect(0, 0, w, h); f.restore();
  }

  function dibujarEspera(r, w, h) {
    const E = CAMPO.esperar, t = espera.t, aNoche = espera.hacia === 'noche';
    // (tapa y destapa parejo)
    const tapa = t < E.tapa ? t / E.tapa : t > E.tapa + E.cielo ? 1 - (t - E.tapa - E.cielo) / E.destapa : 1;
    const opaco = suave(Math.max(0, Math.min(1, tapa)));
    if (opaco <= 0) return;
    const u = Math.max(0, Math.min(1, (t - E.tapa) / E.cielo));
    const C = cieloEn(aNoche ? ['tarde', 'atardecer', 'crepusculo', 'noche'] : ['noche', 'alba', 'manana'], u);
    // En la capa fina: encima de la grilla de la paleta, y de las letras y el borde de la gente de antes.
    const f = estiloNuevo.activo ? estiloNuevo.lienzoFino(r.ctx) : r.ctx;
    const horizonte = h * 0.72;
    f.save();
    f.globalAlpha = opaco;
    const g = f.createLinearGradient(0, 0, 0, horizonte);
    C.cielo.forEach((c, j) => g.addColorStop(j / (C.cielo.length - 1), c));
    f.fillStyle = g;
    f.fillRect(0, 0, w, horizonte + 1);
    // las estrellas: se prenden al oscurecer (o se apagan al aclarar), titilando
    const brillo = aNoche ? Math.max(0, (u - 0.55) / 0.4) : Math.max(0, 1 - u / 0.4);
    if (brillo > 0) {
      for (const [ex, ey, tam, fase] of ESTRELLAS) {
        f.globalAlpha = opaco * Math.min(1, brillo) * (0.65 + 0.35 * Math.sin(t * 2.6 + fase));
        f.fillStyle = '#f4f0dc';
        f.fillRect(ex * w, ey * horizonte, tam, tam);
      }
      f.globalAlpha = opaco;
    }
    // el sol: baja a la derecha (o sube a la izquierda), con su brillo alrededor
    const altura = aNoche ? 1 - suave(Math.min(1, u / 0.72)) : suave(Math.max(0, (u - 0.3) / 0.7));
    const R = h * 0.055, sx = w * (aNoche ? 0.64 : 0.36), sy = horizonte + R * 1.2 - altura * (horizonte * 0.62 + R * 1.2);
    if (sy - R < horizonte) {
      const halo = f.createRadialGradient(sx, sy, R * 0.6, sx, sy, R * 4.5);
      halo.addColorStop(0, C.sol); halo.addColorStop(1, 'rgba(0,0,0,0)');
      f.globalAlpha = opaco * 0.35;
      f.fillStyle = halo; f.fillRect(0, 0, w, horizonte);
      f.globalAlpha = opaco;
      f.save();
      f.beginPath(); f.rect(0, 0, w, horizonte); f.clip();
      f.fillStyle = C.sol; f.beginPath(); f.arc(sx, sy, R, 0, Math.PI * 2); f.fill();
      f.restore();
    }
    // la tierra: el desierto lejos, con el perfil de las mesetas (con sus faldas)
    f.fillStyle = C.tierra;
    f.beginPath();
    f.moveTo(0, h); f.lineTo(0, horizonte);
    for (const [x0, ancho, alto] of [[0.05, 0.17, 0.07], [0.31, 0.08, 0.04], [0.68, 0.24, 0.09], [0.9, 0.06, 0.05]]) {
      const a = x0 * w, b = (x0 + ancho) * w, y = horizonte - alto * h;
      f.lineTo(a - 0.035 * w, horizonte); f.lineTo(a, y + alto * h * 0.12); f.lineTo(a + 0.01 * w, y);
      f.lineTo(b - 0.01 * w, y); f.lineTo(b, y + alto * h * 0.15); f.lineTo(b + 0.045 * w, horizonte);
    }
    f.lineTo(w, horizonte); f.lineTo(w, h); f.closePath(); f.fill();
    f.restore();
    // la fecha y la parte, arriba: se ve pasar a la noche (o a la mañana)
    if (opaco > 0.95) {
      const tt = gameState.tiempo || { dia: 0, parte: 0 }, fe = fechaDe(tt.dia);
      r.text(`${T.tiempo.fecha(fe.dia, T.tiempo.meses[fe.mes])} · ${T.tiempo.partesMin[TIEMPO.partes[tt.parte]]}`, Math.round(w / 2), 14, '#f3e2a0', 'center', { tam: 8 });
    }
  }

  /** 🗺️ El mapa: el papel de la región, con lo que sabés y dónde estás. */
  /** Dónde va el papel del mapa en el panel, y `P`: de un punto del plano al panel. */
  function geometriaMapa(w, h) {
    const esc = Math.min((w - 40) / M.w, (h - 50) / M.h);
    const ox = Math.round((w - M.w * esc) / 2), oy = Math.round((h - M.h * esc) / 2) + 4;
    const P = (x, y) => [ox + (Math.max(M.x, Math.min(M.x + M.w, x)) - M.x) * esc, oy + (Math.max(M.y, Math.min(M.y + M.h, y)) - M.y) * esc];
    return { esc, ox, oy, P };
  }
  function dibujarMapa(r, w, h) {
    const { TINTA, TINTA_SUAVE, SELLO } = TINTAS;
    r.ctx.globalAlpha = 0.5; r.rect(0, 0, w, h, '#000'); r.ctx.globalAlpha = 1;
    const { esc, ox, oy } = geometriaMapa(w, h);
    papel(r, ox - 10, oy - 18, Math.round(M.w * esc) + 20, Math.round(M.h * esc) + 30);
    r.text(TC.mapa.titulo, ox, oy - 6, SELLO, 'left', { tam: 9, halo: false });
    // (Lo que el plano pone del otro lado del marco —los bordes—, pegado al marco.)
    const P = (x, y) => [ox + (Math.max(M.x, Math.min(M.x + M.w, x)) - M.x) * esc, oy + (Math.max(M.y, Math.min(M.y + M.h, y)) - M.y) * esc];
    const trazo = (puntos, color, cada = 1) => {
      for (let i = 0; i < puntos.length - 1; i++) {
        const [ax, ay] = P(...puntos[i]), [bx, by] = P(...puntos[i + 1]), n = Math.ceil(Math.hypot(bx - ax, by - ay));
        for (let k = 0; k <= n; k += cada) r.rect(Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n), 1, 1, color);
      }
    };
    // 🔁 Desde el plano (data/plano.js): lo alto en contorno, el agua, los caminos punteados, las líneas.
    for (const t of PLANO.relieve) {
      if (t.tipo === 'rio') trazo(t.puntos, '#4f7fa8');
      else if (t.tipo === 'arroyo') trazo(t.puntos, '#7fa3c0', 2);
      else if (t.tipo !== 'lomas') trazo([...t.puntos, t.puntos[0]], TINTA_SUAVE, 2);
    }
    for (const c of PLANO.caminos) trazo(c.puntos, '#9a7a52', 3);
    for (const l of PLANO.lineas) trazo(l.puntos, l.servicio === false ? TINTA_SUAVE : TINTA);
    for (const l of PLANO.lugares) {
      if (!['pueblo', 'mina', 'puesto'].includes(TIPO_DE[l.id])) continue;
      const [x, y] = P(l.x, l.y);
      r.rect(Math.round(x) - 2, Math.round(y) - 2, 4, 4, TINTA);
      r.text(nombreDe(l.id), Math.round(x), Math.round(y) - 4, TINTA, 'center', { tam: 6, halo: false });
    }
    const marca = (px, py, texto, color, arriba = false) => {
      const [x, y] = P(px, py);
      r.rect(Math.round(x) - 2, Math.round(y) - 2, 4, 4, color);
      r.text(texto, Math.round(x), Math.round(y) + (arriba ? -4 : 9), color, 'center', { tam: 6, halo: false });
    };
    const enPlano = (id) => PLANO.lugares.find((l) => l.id === id);
    marca(enPlano('campamento').x, enPlano('campamento').y, TC.mapa.campamento, SELLO);
    if (estado.vistos.includes('granja')) marca(enPlano('granja').x, enPlano('granja').y, TC.mapa.granja, TINTA, true);
    if (hay(gameState, 'pistaRennick') && !estado.vistos.includes('rennick')) {
      const Pi = CAMPO.pistaRennick, [cx, cy] = P(Pi.x, Pi.y), rad = Pi.radio * esc;
      for (let k = 0; k < 48; k++) {
        const a = (k / 48) * Math.PI * 2;
        r.rect(Math.round(cx + Math.cos(a) * rad), Math.round(cy + Math.sin(a) * rad), 1, 1, SELLO);
      }
      r.text(TC.mapa.pista, Math.round(cx), Math.round(cy), SELLO, 'center', { tam: 6, halo: false });
    }
    if (estado.vistos.includes('rennick')) marca(enPlano('rennick').x, enPlano('rennick').y, TC.mapa.rennick, SELLO);
    // 🦌 (Lo que te dijeron los cazadores: dónde vieron caza hoy. Mañana ya no vale.)
    const dc = estado.datoCaza;
    if (dc && dc.dia === (gameState.tiempo ? gameState.tiempo.dia : 0)) {
      for (const q of dc.marcas) {
        const [x, y] = P(q.x / ESCALA + M.x, q.y / (ESCALA * PROF) + M.y), cx = Math.round(x), cy = Math.round(y);
        r.rect(cx - 2, cy - 2, 1, 1, TINTA); r.rect(cx + 1, cy - 2, 1, 1, TINTA); r.rect(cx - 1, cy - 1, 2, 2, TINTA);
        r.rect(cx - 2, cy + 1, 1, 1, TINTA); r.rect(cx + 1, cy + 1, 1, 1, TINTA);
        r.text(TC.mapa.caza[q.tipo], cx, cy + 9, TINTA, 'center', { tam: 6, halo: false });
      }
    }
    // 🧪 (Para probar: los campamentos de paso, cada grupo con su color —CAMPO.depurar—. Lleno, donde está hoy; hueco,
    // las otras paradas de su agenda. Abajo a la izquierda, qué es cada color.)
    const DP = CAMPO.depurar;
    if (DP && DP.campamentosEnMapa && CAMPO.acampados.activa) {
      const hoyEn = new Map(acampados.activos().map((a) => [a.id, [a.x / ESCALA + M.x, a.y / (ESCALA * PROF) + M.y]]));
      let fila = 0;
      for (const gr of CAMPO.acampados.grupos) {
        const color = (DP.colores && DP.colores[gr.id]) || '#444';
        for (const p of gr.agenda) for (const e of [p.en, p.otra]) {
          if (!e) continue;
          const [x, y] = P(e[0], e[1]), cx = Math.round(x), cy = Math.round(y);
          r.rect(cx - 3, cy - 3, 7, 1, color); r.rect(cx - 3, cy + 3, 7, 1, color); r.rect(cx - 3, cy - 3, 1, 7, color); r.rect(cx + 3, cy - 3, 1, 7, color);
        }
        const h = hoyEn.get(gr.id);
        if (h) { const [x, y] = P(h[0], h[1]); r.rect(Math.round(x) - 3, Math.round(y) - 3, 7, 7, color); }
        const titulo = (TC.acampados[gr.tipo] && TC.acampados[gr.tipo].titulo) || gr.id;
        const ly = oy + Math.round(M.h * esc) - 4 - (CAMPO.acampados.grupos.length - 1 - fila) * 9;
        r.rect(ox + 4, ly - 5, 5, 5, color);
        r.text(titulo + (h ? '' : ' (hoy no están)'), ox + 12, ly, color, 'left', { tam: 6, halo: false });
        fila++;
      }
    }
    // Tú: un punto que titila.
    const tx = yo.x / ESCALA + M.x, ty = yo.y / (ESCALA * PROF) + M.y, [x, y] = P(tx, ty);
    if (Math.floor(performance.now() / 300) % 2) r.rect(Math.round(x) - 2, Math.round(y) - 2, 5, 5, '#b02020');
    // 🧭 Los destinos del viaje rápido: un círculo con su número; el que tiene el mouse encima, más marcado.
    let ayuda = TC.ayudaMapa;
    if (CAMPO.viaje.activa) {
      const no = porQueNoViajar(), m = input.mouse;
      for (const d of destinosEnElMapa(w, h)) {
        const encima = !no && Math.hypot(d.x - m.x, d.y - m.y) < 9, rad = encima ? 7 : 6, color = no ? TINTA_SUAVE : SELLO;
        for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2; r.rect(Math.round(d.x + Math.cos(a) * rad), Math.round(d.y + Math.sin(a) * rad), 1, 1, color); }
        if (encima) r.rect(Math.round(d.x) - 1, Math.round(d.y) - 1, 3, 3, SELLO);
        r.text(String(d.i + 1), Math.round(d.x) + rad + 3, Math.round(d.y) + 2, color, 'left', { tam: 6, halo: false });
      }
      ayuda = no || TC.viaje.ayuda;
    }
    r.text(ayuda, ox + Math.round(M.w * esc), oy + Math.round(M.h * esc) + 8, TINTA_SUAVE, 'right', { tam: 6, halo: false });
  }

  return { enter, exit, update, render };
}

/**
 * El jugador: el forajido.
 *
 * Tiene dos modos de moverse:
 *  - libre: WASD y disparás cuando querés.
 *  - a cubierto: pegado a una pared o a un asiento. No te pueden ver ni dar
 *    de frente, pero tampoco podés disparar hasta asomarte (clic derecho).
 *
 * El modo cubierto es lo que convierte el tiroteo en una decisión: asomarse
 * cuesta, porque mientras estás asomado sos un blanco.
 */

import { CONFIG } from '../data/config.js';
import { dibujarPersona, dibujarTendido, faseDeAndar, poseTecho } from "./figura.js";
import { estorbosEn } from "../world/estiloNuevo/trenDeAfuera.js";
import { dibujarFogonazo } from './bullet.js';
import { piezaDinamita } from './explosive.js';
import { WEAPONS, DEFAULT_WEAPON } from '../data/weapons.js';
import { MELEE, DEFAULT_MELEE } from '../data/melee.js';
import { EXPLOSIVES, DEFAULT_EXPLOSIVE } from '../data/explosives.js';
import { moveAndCollide, overlapsSolid } from '../engine/collision.js';
import { findCoverSurface, coverStillValid } from '../systems/cover.js';
import { playerMelee } from '../systems/melee.js';
import { throwTarget } from '../systems/explosives.js';
import { chanceContraElTecho } from '../systems/riders.js';
import { geoTecho, enLaCurva } from '../world/techoGeometria.js';
import { PIEL, PIEL_S } from './gente/dibujo.js';
import { estiloNuevo } from '../engine/estiloNuevo.js';

export function createPlayer(x, y, weaponId = DEFAULT_WEAPON, meleeId = DEFAULT_MELEE) {
  const c = CONFIG.player;
  const weapon = WEAPONS[weaponId];
  // Siempre hay una: la culata es "no tener nada" y por eso es el piso.
  const melee = MELEE[meleeId] || MELEE[DEFAULT_MELEE];

  return {
    x, y,
    hw: c.hw, hh: c.hh,
    health: c.health,
    maxHealth: c.health,
    alive: true,

    aim: 0,
    moving: false,
    sneaking: false,
    // Hacia dónde CAMINÁS (no hacia dónde apuntás) — lo usa la IA para saber
    // si venís derecho hacia un guardia. Ver `updateFree` más abajo.
    moveDirX: 0,
    moveDirY: 0,

    // El techo (ver updateOnRoof más abajo). `techoSalto` > 0 = estás en el
    // aire; `techoCaido` > 0 = te llevaste un cartel por delante y estás en
    // el piso; `techoAgachado` = estás pasando por debajo de algo.
    enTecho: false,
    techoSalto: 0,
    techoCaido: 0,
    techoAgachado: false,
    // 🧗 Resbalando por la curva: -1 hacia el borde de allá, +1 hacia el de
    // acá, 0 en el lomo. Y colgado del alero: { lado, t, subir } o null.
    techoResbalando: 0,
    techoColgado: null,

    // Cobertura
    cover: null,       // { nx, ny, sx, sy } normal y eje de deslizamiento
    coverX: x,         // posición pegada a la pared (sin contar la asomada)
    coverY: y,
    peek: 0,           // 0 = escondido, 1 = totalmente asomado
    peekSide: 1,

    /**
     * CUÁNTO ESTÁS APUNTANDO: 0 = suelto, 1 = la mira cerrada del todo.
     *
     * Se mueve solo hacia el clic derecho (ver `actualizarApuntado`), y de él
     * salen dos cosas a la vez: el radio del círculo de la mira y la
     * dispersión real del próximo tiro. Que sean el MISMO número es todo el
     * punto — el círculo no representa la precisión, es la precisión.
     */
    apuntado: 0,

    weapon,
    /** El arma cuerpo a cuerpo equipada (data/melee.js). Nunca es null. */
    melee,
    ammo: weapon.magazine,
    fireTimer: 0,
    reloadTimer: 0,

    meleeTimer: 0,
    meleeSwing: 0,

    // Dinamita. Por ahora la cuenta arranca de cero en cada asalto; cuando haya
    // inventario de verdad, este número va a salir de gameState.
    explosiveId: DEFAULT_EXPLOSIVE,
    dynamite: c.dynamite,
    fuse: 0,             // >0 = tenés una encendida en la mano

    invuln: 0,
    hitFlash: 0,
    muzzle: 0,
    recoil: 0,     // el salto VISUAL del cañón — cosmético, se apaga en un instante
    /**
     * EL RETROCESO MECÁNICO — no confundir con `recoil` de arriba, que sólo
     * mueve la línea del arma en el dibujo. Éste se suma de verdad a
     * `dispersionActual()`, así que ensucia el próximo tiro y se ve en el
     * círculo. Sube con cada disparo (`shoot`, más abajo) y baja solo con el
     * tiempo (`updatePlayer`). Ver CONFIG.mira.retrocesoDecayTiempo.
     */
    retroceso: 0,
    knockX: 0,
    knockY: 0,

    /**
     * Segundos que te quedan en el piso después de que te lleve puesto un
     * barril (ver `tumbar`). Mientras corre no podés hacer NADA: ni moverte,
     * ni disparar, ni cubrirte. Es el equivalente adentro del vagón de lo que
     * `techoCaido` es arriba.
     */
    tumbado: 0,
    tumboDir: 1,

    /**
     * Cuánto te frena la plata que llevás encima (0 = nada, 0,35 = el tope).
     * Lo pisa la escena en cada cuadro y sólo pasa de cero con la alarma
     * sonando: ver `lastreActual` en scenes/raidScene.js y CONFIG.peso.
     */
    lastre: 0,
  };
}

/** ¿Está tapado ahora mismo? Lo usan los guardias para decidir si te ven. */
/**
 * 🆕 ¿TIRA POR ENCIMA DE LA COBERTURA BAJA? Con el clic derecho apretado, parado o agachado, de cerca o de
 * lejos *(Santi: "con click derecho desde lejos parado o agachado desde cerca, sí o sí tiene que pasar")*.
 * Mira el botón y no cuánto se cerró la mira (`apuntado` tarda en subir): si no, el tiro apenas apretado
 * pegaba en la madera.
 */
export function tiraPorEncima(p, world) {
  return !!((world.input && world.input.mouse && world.input.mouse.right) || (p.apuntado || 0) > 0.5);
}

export function isHidden(p) {
  return !!p.cover && p.peek < 0.4;
}

/**
 * LA DISPERSIÓN REAL DE ESTE INSTANTE — una sola fuente de verdad.
 *
 * La usan las DOS cosas que tienen que coincidir sí o sí: el radio del círculo
 * de la mira (scenes/raidScene.js) y el ángulo del disparo (`shoot`, más
 * abajo). Si cada uno la calculara por su cuenta, la mira mentiría en cuanto
 * alguien tocara un número — que es exactamente el tipo de error que este
 * proyecto ya se comió dos veces (el comentario decía una cosa y el código
 * hacía otra).
 *
 * `dispersionExtra` es el sacudón del traqueteo (CONFIG.traqueteo) y `p.
 * retroceso` es el kick que dejaron tus últimos disparos (ver CONFIG.mira,
 * `weapons.js` y `shoot()` más abajo) — los dos se SUMAN al final, después de
 * interpolar: te ensucian el tiro apuntes o no. Por eso el círculo se abre en
 * tu cara durante un traqueteo, o después de disparar rápido, aunque tengas
 * el clic derecho apretado — que es justamente lo que se buscaba mostrar.
 */
export function dispersionActual(p, world) {
  const w = p.weapon;
  const suelto = w.spread;
  const apuntado = w.spreadApuntado ?? suelto;
  const t = p.apuntado || 0;
  return suelto + (apuntado - suelto) * t
    + (p.retroceso || 0)
    + ((world && world.dispersionExtra) || 0);
}

export function updatePlayer(p, dt, world) {
  p.fireTimer = Math.max(0, p.fireTimer - dt);
  p.invuln = Math.max(0, p.invuln - dt);
  p.hitFlash = Math.max(0, p.hitFlash - dt);
  p.muzzle = Math.max(0, p.muzzle - dt);
  p.recoil = Math.max(0, p.recoil - dt * 12);
  /**
   * El retroceso baja LINEAL, a la velocidad propia del arma equipada: un
   * solo kick tarda exactamente `retrocesoDecayTiempo` en llegar a cero (ver
   * CONFIG.mira). Si se acumularon dos kicks seguidos, tarda el doble — no
   * hay timer que se reinicia por tiro, es una cantidad que sube y baja.
   */
  p.retroceso = Math.max(0, (p.retroceso || 0) -
    dt * (p.weapon.retroceso / CONFIG.mira.retrocesoDecayTiempo));
  p.meleeTimer = Math.max(0, p.meleeTimer - dt);
  p.meleeSwing = Math.max(0, p.meleeSwing - dt);
  /**
   * EL CULATAZO EN CURSO (`p.culatazo`, segundos desde que apretaste): a los
   * `impacto` segundos pega de verdad; a los `golpeDura` termina el dibujo.
   * Si te tiran al piso o morís en el medio, se corta sin pegar.
   */
  /**
   * CÓMO LLEVÁS EL ARMA LARGA (`p.empuna`, sólo para el dibujo: no toca cómo
   * se juega). 1 es apuntando: quieto de pie, a cubierto, con clic derecho, o
   * recién disparaste (`p.tiroLargo`). 0 es cruzada delante del pecho:
   * moviéndote o agachado. Pasa de una a otra en `CONFIG.player.empunaCambio`
   * segundos; al disparar salta a apuntar en el mismo cuadro.
   */
  {
    const c = CONFIG.player;
    p.tiroLargo = Math.max(0, (p.tiroLargo || 0) - dt);
    const movio = Math.hypot(p.x - (p._empX ?? p.x), p.y - (p._empY ?? p.y)) > 0.2;
    p._empX = p.x; p._empY = p.y;
    p._quieto = movio ? 0 : (p._quieto || 0) + dt;
    const apunta = p.cover || (p.apuntado || 0) > 0.5 || p.tiroLargo > 0 || (!p.sneaking && p._quieto > 0.1);
    const paso = dt / c.empunaCambio;
    p.empuna = p.empuna ?? 1;
    p.empuna = apunta ? Math.min(1, p.empuna + paso) : Math.max(0, p.empuna - paso);
    /**
     * 🆕 EL BRAZO DEL REVÓLVER (`p.alza`, sólo el dibujo) *(Santi: "el personaje
     * podría tener un poco el brazo más abajo, como si estuviera flexionando el
     * codo y cuando apunta (click derecho), que ahí ponga recto el brazo y se
     * levante apenas")*. 0 es con el codo doblado y el revólver a la altura del
     * pecho; 1 es el brazo recto: con clic derecho o recién disparaste.
     */
    const alza = (p.apuntado || 0) > 0.5 || p.tiroLargo > 0;
    p.alza = p.alza ?? 0;
    p.alza = alza ? Math.min(1, p.alza + paso) : Math.max(0, p.alza - paso);
  }
  if (p.culatazo != null) {
    p.culatazo += dt;
    if (!p.alive || p.tumbado > 0) p.culatazo = null;
    else {
      if (p.culatazoPendiente && p.culatazo >= p.culatazoTiempos.impacto) {
        p.culatazoPendiente = false;
        playerMelee(p, world, true);
      }
      if (p.culatazo >= p.culatazoTiempos.golpeDura) p.culatazo = null;
    }
  }
  p.stepPhase = (p.stepPhase || 0) + dt;

  if (!p.alive) return;

  // Caminando por el techo es un modo aparte, no una variación del libre:
  // ahí no hay cobertura, ni arma, ni dinamita. Sólo caminar una franja
  // angosta esquivando obstáculos.
  if (p.enTecho) { updateOnRoof(p, dt, world); return; }
  // Abajo no se corre ni se pierde pie del techo: se limpia para la próxima subida.
  p.techoPerdio = 0; p.techoSprintT = 0; p.techoCorre = 0; p.techoTendido = false;

  // Te llevó puesto un barril: estás en el piso y no hacés nada hasta
  // levantarte. Va ANTES que todo lo demás justamente por eso.
  if (p.tumbado > 0) { updateTumbado(p, dt, world); return; }
  // 🦵 Trastabillando en un enganche: lo mismo, más corto (ver `trastabillar`).
  if (p.trastabilla > 0) { updateTrastabilla(p, dt, world); return; }

  /**
   * REVOLVIENDO LA MOCHILA ([TAB]) — no te movés, no apuntás y no disparás.
   *
   * *(Santi: "yo podría elegir soltar cosas que ya no me sirven o cambiarlas por
   * otras. Debería aparecer un cursor cuando veo el interior de la mochila")*
   *
   * Y EL MUNDO SIGUE ANDANDO. Es la decisión central de todo esto: la mochila
   * no es una pantalla de gestión con el tiempo detenido, es **un tipo parado
   * en un pasillo con la bolsa abierta**. Los guardias siguen caminando, el
   * reloj sigue bajando y los jinetes siguen tirando por la ventanilla.
   *
   * O SEA QUE CUESTA LO MISMO QUE TODO LO DEMÁS ACÁ: tiempo y exposición. Es la
   * misma familia que la caja fuerte (ocho segundos quieto, de espaldas) y que
   * el barril que te tumba. Reacomodar la carga en el medio de un tiroteo se
   * paga; hacerlo en un vagón vacío es gratis, y elegir dónde hacerlo es parte
   * del juego.
   *
   * Se congela con `return`, igual que `tumbado`, y por el mismo motivo: es más
   * seguro no dejar correr nada que acordarse de apagar cada cosa. `moving` en
   * false es lo que apaga el aro del ruido de las pisadas — parado revolviendo
   * no hacés ruido de caminar.
   */
  if (world.revolviendo) {
    p.moving = false;
    p.moveDirX = 0;
    p.moveDirY = 0;
    return;
  }

  p.aim = Math.atan2(world.aimY - p.y, world.aimX - p.x);

  const input = world.input;
  let dx = 0, dy = 0;
  if (input.anyDown('KeyA', 'ArrowLeft')) dx -= 1;
  if (input.anyDown('KeyD', 'ArrowRight')) dx += 1;
  if (input.anyDown('KeyW', 'ArrowUp')) dy -= 1;
  if (input.anyDown('KeyS', 'ArrowDown')) dy += 1;

  // La barra espaciadora es AGACHARSE. Cubrirse quedó solo en Shift: antes la
  // barra hacía las dos cosas y no se podía tener una en cada mano.
  p.sneaking = input.isDown('Space');

  const wantsCoverToggle = input.wasPressed('ShiftLeft') || input.wasPressed('ShiftRight');

  // El apuntado va ANTES de moverse: es lo que decide a qué velocidad caminás
  // este cuadro (ver `updateFree`).
  actualizarApuntado(p, dt, world);

  if (p.cover) updateInCover(p, dt, world, dx, dy, wantsCoverToggle);
  else updateFree(p, dt, world, dx, dy, wantsCoverToggle);

  /**
   * Degollar con la ruedita del mouse.
   *
   * Alcanza con moverla apenas, en cualquier dirección. La gracia es que la
   * mano del mouse ya está apuntando: no tenés que soltar el apuntado ni
   * estirar el meñique para matar a alguien que tenés pegado a la espalda.
   * (🔁 La [F] era el respaldo de la ruedita y el empujón del cajón: ahora es la tecla de las órdenes al compañero
   * *(Santi: "que la tecla a apretar sea la F, y lo que haya en la F eliminalo")*. El cajón se empuja con la [E],
   * ver `updateInteraction` en scenes/raidScene.js.)
   */
  /**
   * Y `F` TIENE UN SEGUNDO USO: EMPUJAR UN CAJÓN DE PÓLVORA (Fase 6a).
   *
   * Si tenés uno al lado, `F` lo destraba y sale rodando hacia la cola en vez
   * de dar un culatazo al aire. Es el mismo criterio contextual que ya tiene
   * `[E]` —que roba, amenaza, abre una tranquera o escapa según qué tengas más
   * cerca— y la escena es la que sabe qué hay alrededor, así que la decisión
   * vive allá (`world.empujarCajon`) y acá sólo se pregunta.
   *
   * LA RUEDITA NO EMPUJA NUNCA, sólo `F`. Así las dos formas de pegar dejan de
   * ser idénticas pero ninguna se pierde: al lado de un cajón, la ruedita
   * sigue siendo el cuchillo.
   */
  const quiereCuchillo = input.wheelMoved();
  if (quiereCuchillo && p.meleeTimer <= 0) {
    if (p.melee.impacto) empezarCulatazo(p, world);
    else playerMelee(p, world);
  }

  // La dinamita va ANTES que el arma y puede quedarse con el clic: si tenés una
  // encendida en la mano, el clic izquierdo la lanza en vez de disparar.
  const lanzó = updateDynamite(p, dt, world);
  if (!lanzó) updateWeapon(p, dt, world);
}

/** Arranca el culatazo: los tiempos y el ruido del brazo ya; el golpe, en el impacto. */
function empezarCulatazo(p, world) {
  p.meleeTimer = p.melee.cooldown;
  p.meleeSwing = p.melee.swingTime;
  world.audio.play('swing');
  p.culatazo = 0;
  p.culatazoPendiente = true;
  // Con el arma larga, sus tiempos (ver `armaLarga` en data/melee.js); se
  // fijan al empezar, así cambiar de arma en el medio no corta el golpe.
  const larga = p.weapon && (p.weapon.id === 'winchester' || p.weapon.id === 'escopeta');
  p.culatazoTiempos = larga && p.melee.armaLarga ? { ...p.melee, ...p.melee.armaLarga } : p.melee;
}

// ---------------------------------------------------------------- dinamita

/**
 * Encender con Q, lanzar con clic izquierdo.
 *
 * La mecha corre desde que la encendés, no desde que la tirás. Si te quedás
 * pensando, te explota en la mano. Esa es toda la tensión del arma: cocinarla
 * un segundo más significa que no lleguen a correrse, y también que estés a un
 * segundo de volarte vos.
 *
 * A cubierto valen las mismas reglas que para disparar: primero hay que
 * asomarse (clic derecho). Tiene sentido — nadie tira nada con la espalda
 * pegada a una pared.
 *
 * Devuelve true si este cuadro se consumió lanzando, para que el revólver no
 * dispare también con el mismo clic.
 */
function updateDynamite(p, dt, world) {
  const input = world.input;
  const tipo = EXPLOSIVES[p.explosiveId];

  // --- Encender ---
  if (input.wasPressed('KeyQ') && p.fuse <= 0 && p.dynamite > 0) {
    p.fuse = tipo.fuse;
    p.dynamite -= 1;
    world.audio.play('fuse');
    world.bus.emit('fuseLit', { x: p.x, y: p.y });
  }

  if (p.fuse <= 0) return false;

  p.fuse -= dt;

  // --- Se te quemó entera en la mano ---
  if (p.fuse <= 0) {
    p.fuse = 0;
    world.spawnExplosive({
      x: p.x, y: p.y, targetX: p.x, targetY: p.y,
      typeId: p.explosiveId, owner: 'player', fuse: 0.0001,
    });
    return true;
  }

  // --- Lanzar ---
  const puedeLanzar = !p.cover || p.peek >= CONFIG.player.peekShootAt;
  if (input.mouse.pressed && puedeLanzar) {
    const destino = throwTarget(
      p.x, p.y, world.aimX, world.aimY, tipo.throwRange, world.map
    );
    world.spawnExplosive({
      x: p.x, y: p.y,
      targetX: destino.x, targetY: destino.y,
      typeId: p.explosiveId, owner: 'player', fuse: p.fuse,
    });
    p.fuse = 0;
    world.audio.play('swing');
    return true;
  }

  return false;
}

// -------------------------------------------------------------------- techo

/**
 * CAMINANDO POR EL TECHO.
 *
 * No usa `moveAndCollide` contra el tilemap: el techo no es un segundo mapa
 * de paredes: es el ancho entero del vagón, con un lomo plano en el medio y
 * una curva a cada lado que te hace resbalar (`CONFIG.techo.superficie`).
 * Por eso no choca con los asientos de adentro del vagón — ahí está la
 * respuesta a "arriba no chocás con las paredes de adentro" de las notas.
 *
 * LAS TECLAS CAMBIAN ACÁ ARRIBA, a propósito. Abajo, Espacio es agacharse y
 * Shift es cubrirse. Acá no existe la cobertura (no hay contra qué), así que
 * Shift queda libre para AGACHARSE y Espacio pasa a ser SALTAR, que es lo
 * único que hace saltar en cualquier juego del mundo. Son las dos respuestas
 * posibles a lo que te viene de frente, y por eso están una en cada mano.
 *
 * Los obstáculos NO se chequean acá: los maneja la escena (`updateTecho` en
 * raidScene.js), porque chocarse tiene que despertar guardias y esta función
 * no sabe nada del tren.
 */
function updateOnRoof(p, dt, world) {
  // 🕳️ Cayendo al enganche no manejás nada: la caída la mueve la escena.
  if (p.caidaEnganche) { p.moving = false; return; }
  const cp = CONFIG.player;
  const ct = CONFIG.techo;
  const input = world.input;

  p.aim = 0;
  p.techoResbalando = 0;
  // (🆕 El reloj de las poses del techo que no dependen de cuánto caminaste.)
  p.relojPose = (p.relojPose || 0) + dt;
  if (p.techoColgado) { updateColgado(p, dt, world); return; }
  p.techoSalto = Math.max(0, p.techoSalto - dt);

  // En el piso después de un golpe: no se mueve ni se agacha, sólo se
  // levanta. Ese medio segundo largo es el castigo real de chocar.
  if (p.techoCaido > 0) {
    p.techoCaido -= dt;
    p.moving = false;
    p.sneaking = false;
    p.techoAgachado = false;
    return;
  }

  /**
   * 🦵 LAS TRES POSTURAS DE ARRIBA (`CONFIG.techo.postura`): agachado por
   * defecto, cuerpo a tierra con [Shift], sprint con doble toque de [A]/[D].
   */
  const PO = ct.postura;
  // ⛈️ Con tormenta el sprint te hace perder pie antes y agazapado vas más lento.
  const tormenta = world.train && world.train.clima && world.train.clima.id === 'tormenta';
  const sprintResbala = tormenta ? ct.tormenta.sprintResbala : PO.sprintResbala;
  const velAgachado = tormenta ? ct.tormenta.velAgachado : PO.velAgachado;
  p.techoReloj = (p.techoReloj || 0) + dt;
  const izq = input.anyDown('KeyA', 'ArrowLeft');
  const der = input.anyDown('KeyD', 'ArrowRight');
  for (const [lado, teclas, abajo] of [[-1, ['KeyA', 'ArrowLeft'], izq], [1, ['KeyD', 'ArrowRight'], der]]) {
    if (teclas.some((t) => input.wasPressed(t))) {
      const ultimo = lado < 0 ? p.toqueIzq : p.toqueDer;
      if (ultimo !== undefined && p.techoReloj - ultimo < PO.dobleToque) p.techoCorre = lado;
      if (lado < 0) p.toqueIzq = p.techoReloj; else p.toqueDer = p.techoReloj;
    }
    if (p.techoCorre === lado && !abajo) p.techoCorre = 0;
  }
  p.techoTendido = (input.isDown('ShiftLeft') || input.isDown('ShiftRight')) && p.techoSalto <= 0;
  if (p.techoTendido) p.techoCorre = 0;
  const corriendo = !!p.techoCorre && !p.techoPerdio;

  // El sprint seguido se acumula; al soltarlo se descuenta. A los
  // `sprintResbala` segundos perdés pie: te vas hacia el borde más cercano.
  if (corriendo && p.techoSalto <= 0) p.techoSprintT = (p.techoSprintT || 0) + dt;
  else if (!p.techoPerdio) p.techoSprintT = Math.max(0, (p.techoSprintT || 0) - dt * PO.recupera);
  if (!p.techoPerdio && p.techoSprintT >= sprintResbala) {
    const g0 = geoTecho(world.map.height);
    p.techoPerdio = p.y < g0.medio ? -1 : 1;
    p.techoCorre = 0;
    world.audio.play('raspon');
  }

  // Agachado es lo normal: parado sólo corriendo (o en el aire, saltando).
  p.techoAgachado = !corriendo && !p.techoTendido && p.techoSalto <= 0 && !p.techoSaltoLargo;

  if (input.wasPressed('Space') && p.techoSalto <= 0 && !p.techoTendido && !p.techoPerdio) {
    p.techoSalto = ct.saltoDuracion;
    // Sólo el salto desde el sprint tiene envión: es el que cruza los huecos.
    p.techoSaltoLargo = corriendo;
    p.techoAgachado = false;
    world.audio.play('swing');
  }
  if (p.techoSalto <= 0) p.techoSaltoLargo = false;

  let dx = 0, dy = 0;
  if (izq) dx -= 1;
  if (der) dx += 1;
  if (input.anyDown('KeyW', 'ArrowUp')) dy -= 1;
  if (input.anyDown('KeyS', 'ArrowDown')) dy += 1;
  // Perdiste pie: no manejás nada, te vas.
  if (p.techoPerdio) { dx = 0; dy = 0; }

  p.moving = dx !== 0 || dy !== 0;
  // 🧗 Para dónde mirás en la vista de costado: lo dice la mira (`armaEnElTecho`).
  // 🔁 Antes era el último lado al que caminaste.

  // Agachado vas lento y en silencio; cuerpo a tierra casi no avanzás;
  // corriendo vas a la velocidad de siempre. En el aire, sólo el salto desde
  // el sprint tiene envión: es lo que cruza el hueco entre dos vagones.
  let speed = p.techoTendido ? PO.velTendido
    : (corriendo || p.techoSaltoLargo) ? cp.speed
      : velAgachado;
  if (p.techoSalto > 0 && p.techoSaltoLargo) speed *= ct.saltoBoost;
  // 🔗 En el aire sobre un enganche: uno estirado es más largo de cruzar y uno encogido, más corto (ver `pasoEn`).
  if (p.techoSalto > 0 && world.pasoEnganche) speed *= world.pasoEnganche(p.x);
  // El arma pesada frena también en el techo (ver `velocidadPortando`).
  speed *= (p.weapon && p.weapon.velocidadPortando) ?? 1;

  // Por arriba de la góndola se camina sobre el mismo carbón: frena igual.
  const tren = world.train;
  if (tren && tren.tramoAt(p.x) === 'vagon' && (tren.wagons[tren.wagonAt(p.x)] || {}).carbon) {
    speed *= CONFIG.casillasQueFrenan.carbon;
  }

  // 🎯 C3b · EL ARMA ARRIBA (ver `armaEnElTecho`).
  armaEnElTecho(p, dt, world);

  // Agachado o cuerpo a tierra no hacés ruido de pisadas, igual que abajo
  // (systems/ai.js lo lee de `sneaking`). Corriendo, sí.
  p.sneaking = !corriendo && !p.techoSaltoLargo;

  if (dx !== 0 && dy !== 0) {
    const inv = 1 / Math.SQRT2;
    dx *= inv; dy *= inv;
  }

  const xAntes = p.x, yAntes = p.y;
  p.x = Math.max(p.hw, Math.min(world.map.width - p.hw, p.x + dx * speed * dt));

  /**
   * 🧗 A LO ANCHO, POR TODO EL TECHO. Tu `y` arriba es la del vagón de abajo
   * (0 a 160), pero el techo se DIBUJA más angosto (ver world/techoGeometria.js).
   * Para que de costado se vea igual de rápido que a lo largo, el paso en `y`
   * se agranda en la misma proporción.
   */
  const H = world.map.height;
  const g = geoTecho(H);
  let ny = p.y + (dy * speed * dt) / g.escala;

  const sobreCarbon = tren && tren.tramoAt(p.x) === 'vagon' && (tren.wagons[tren.wagonAt(p.x)] || {}).carbon;
  if (sobreCarbon) {
    // La góndola tiene paredes a los costados: arriba del carbón no se resbala.
    ny = Math.max(8, Math.min(H - 8, ny));
  } else {
    /**
     * RESBALAR POR LA CURVA. Pasado el lomo, la curva te tira para afuera cada
     * vez más rápido cuanto más cerca del borde (`a × (hondo + arranque)`).
     * La cuenta sale de `tiempoAlBorde`: quieto donde empieza la curva,
     * tardás exactamente eso en llegar al borde. Agachado te agarrás.
     * En el aire no se resbala; si caés afuera, te caés.
     */
    const curva = enLaCurva(ny, H);
    if (curva.lado && p.techoSalto <= 0) {
      const R = ct.resbalar;
      const b = g.curva * R.arranque;
      const a = Math.log((g.curva + b) / b) / R.tiempoAlBorde;
      let v = a * (curva.hondo * g.curva + b);
      if (p.techoTendido) v *= PO.resbalaTendido;
      else if (p.techoAgachado) v *= R.agachado;
      ny += curva.lado * v * dt;
      p.techoResbalando = curva.lado;
    }
    // Pasar el borde lo decide la escena (te agarrás o te caés): acá sólo se
    // deja salir un poquito para que se note.
    // Perdiste pie: te vas al borde, rápido, sin poder hacer nada.
    if (p.techoPerdio) {
      ny += p.techoPerdio * PO.perdidaVel * dt;
      p.techoResbalando = p.techoPerdio;
    }
    ny = Math.max(-2, Math.min(H + 2, ny));
  }
  /**
   * 🧱 LOS VENTILADORES Y LAS CHIMENEAS CHOCAN *(Santi)*, en el 3/4. Saltando pasás por encima. Se prueba cada eje por
   * separado para que te deslices al costado en vez de clavarte; y si ya estabas adentro de uno (te tiraron ahí), no te traba.
   */
  if (estiloNuevo.activo && p.techoSalto <= 0) {
    const lista = estorbosEn(world.train, p.x);
    const pisa = (x, y) => lista.some((e) => Math.abs(x - e.x) < e.rx + 3 && Math.abs(y - e.y) < e.ry + 6);
    if (pisa(p.x, ny) && !pisa(xAntes, yAntes)) {
      if (!pisa(xAntes, ny)) p.x = xAntes;
      else if (!pisa(p.x, yAntes)) ny = yAntes;
      else { p.x = xAntes; ny = yAntes; }
    }
  }
  p.y = ny;
}

/**
 * 🧗 COLGADO DEL ALERO. No podés hacer nada salvo subir: mantenés hacia el
 * techo (`W` si te colgaste del lado de acá, `S` del de allá) durante
 * `colgarse.subir`. Si soltás, lo que llevabas se va perdiendo de a poco. Si
 * pasan `colgarse.aguanta` segundos, te soltás (lo resuelve la escena).
 */
function updateColgado(p, dt, world) {
  const C = CONFIG.techo.colgarse;
  const col = p.techoColgado;
  const input = world.input;
  col.t += dt;
  p.moving = false;
  p.sneaking = false;
  p.techoAgachado = false;
  p.techoSalto = 0;

  // Si aflojás, lo que ya habías trepado se va perdiendo (el doble de rápido).
  const haciaElTecho = col.lado > 0
    ? input.anyDown('KeyW', 'ArrowUp')
    : input.anyDown('KeyS', 'ArrowDown');
  col.subir = haciaElTecho ? col.subir + dt : Math.max(0, col.subir - dt * 2);

  if (col.subir >= C.subir) {
    // Arriba de nuevo, donde termina el lomo: a salvo, pero al lado de la curva.
    const g = geoTecho(world.map.height);
    p.y = g.medio + col.lado * (g.lomo - 2);
    p.techoColgado = null;
    p.techoPerdio = 0;
    p.techoSprintT = 0;
    world.audio.play('cover');
    return;
  }
  if (col.t >= C.aguanta) col.suelta = true;
}

/**
 * Te llevaste un cartel por delante.
 *
 * NO te teletransporta a ningún lado: te caés ahí mismo, sobre el techo, y
 * tardás en levantarte. Lo caro no es la vida (que también) — es que el
 * porrazo suena tanto que los guardias de abajo dejan de estar adivinando y
 * pasan a saber exactamente dónde estás (lo resuelve la escena).
 */
/**
 * TE LLEVÓ PUESTO UN BARRIL.
 *
 * NO SACA VIDA — decidido así a propósito. El precio es tiempo y exposición:
 * segundo y medio tirado en el piso, sin poder disparar ni cubrirte, en un
 * vagón donde hay gente apuntándote. Eso ya es de los castigos más caros del
 * juego; sumarle daño encima lo volvería el peor castigo por el error más
 * fácil de cometer, y este juego cobra los errores en posición y en reloj
 * mucho más que en vida (ver el salto sucio, o pisar el vacío del techo).
 *
 * Te suelta de la cobertura, y tiene que ser así: no se puede seguir pegado a
 * una pared cuando te acaban de barrer del piso.
 */
export function tumbar(p, desdeX, world) {
  if (!p.alive || p.tumbado > 0) return false;
  const c = CONFIG.rodante;

  p.tumbado = c.levantarse;
  p.tumboDir = p.x < desdeX ? -1 : 1;   // salís despedido para el lado contrario
  p.cover = null;
  p.peek = 0;
  p.sneaking = false;
  p.fuse = 0;
  p.knockX = p.tumboDir * c.empuje;
  p.knockY = 0;

  world.audio.play('hitWall');
  world.camera.shake(CONFIG.feel.shakeHit, 0.3);
  return true;
}

/**
 * 🦵 TRASTABILLAR (fase 3 de "LOS ENGANCHES") *(Santi: "al estar debajo y justo se movió mucho el enganche
 * trastabillarás quedando vulnerable por un tiempo muy corto a disparos")*: el enganche en el que estás chocó contra su
 * tope. Perdés pie `CONFIG.enganches.trastabilla` segundos: no te movés, no tirás, se te cae la cobertura y el golpe te
 * corre para el lado contrario al tirón (estirado, el vagón de adelante se va y vos quedás atrás). Se dibuja con el
 * tambaleo de los guardias golpeados (`aturdido`). Devuelve true si te agarró.
 */
export function trastabillar(p, sentido, world) {
  if (!p.alive || p.tumbado > 0 || p.trastabilla > 0 || p.enTecho) return false;
  const K = CONFIG.enganches;
  p.trastabilla = K.trastabilla;
  p.cover = null;
  p.peek = 0;
  p.culatazo = null;
  p.knockX = -sentido * K.trastabillaEmpuje;
  p.knockY = 0;
  world.camera.shake(CONFIG.feel.shakeHit * 0.6, 0.2);
  return true;
}

function updateTrastabilla(p, dt, world) {
  p.trastabilla = Math.max(0, p.trastabilla - dt);
  p.moving = false;
  p.moveDirX = 0;
  p.moveDirY = 0;
  const solid = world.solidoParaJugador || world.map.isSolidForMovementAt || world.map.isSolidAt;
  moveAndCollide(p, p.knockX * dt, p.knockY * dt, solid);
  p.knockX *= 0.82;
  p.knockY *= 0.82;
}

/** El cuadro del tambaleo a los `t` segundos (el mismo reloj que el guardia golpeado, entities/enemy.js). */
function cuadroTrastabilla(t) {
  return t < 0.08 ? 0 : t < 0.18 ? 1 : 2 + (Math.floor((t - 0.18) / 0.12) % 2);
}

/** En el piso: sólo te seguís deslizando por el envión, y nada más. */
function updateTumbado(p, dt, world) {
  p.tumbado -= dt;
  p.moving = false;

  // `solidoParaJugador`: el carbón es pared hasta que trepás (scenes/raidScene.js).
  const solid = world.solidoParaJugador || world.map.isSolidForMovementAt || world.map.isSolidAt;
  moveAndCollide(p, p.knockX * dt, p.knockY * dt, solid);
  p.knockX *= 0.82;
  p.knockY *= 0.82;

  if (p.tumbado <= 0) {
    p.tumbado = 0;
    p.knockX = 0;
    p.knockY = 0;
  }
}

export function golpearEnTecho(p, x, y, world) {
  if (p.techoCaido > 0) return false;
  p.techoCaido = CONFIG.techo.levantarse;
  p.techoSalto = 0;
  p.techoAgachado = false;
  damagePlayer(p, CONFIG.techo.obstaculoDanio * CONFIG.golpe.danio.puntosPorTiro.jugador, x, y);
  world.audio.play('hitWall');
  return true;
}

// ---------------------------------------------------------------- movimiento

function updateFree(p, dt, world, dx, dy, toggle) {
  const c = CONFIG.player;
  p.moving = dx !== 0 || dy !== 0;

  // Agachado (barra espaciadora): la mitad de velocidad, pero tardan mucho más
  // en descubrirte. El estado lo fija updatePlayer, para que valga también
  // estando a cubierto y no quede "pegado" al salir de la cobertura.
  //
  // `p.lastre` (0..1) es lo que pesa la plata que llevás encima, y sólo existe
  // después de que suene la alarma (lo calcula `lastreActual` en raidScene,
  // ver CONFIG.peso). Un tren limpio no te frena nunca; uno despierto te cobra
  // cada botín que cargues.
  //
  // Y apuntando (clic derecho) caminás a `CONFIG.mira.velocidad`, que es el
  // MISMO 40 que ya cuestan agacharse y deslizarse pegado a una pared: el
  // juego tiene un solo precio de movimiento y esto no inventa otro. Se aplica
  // proporcional a `p.apuntado`, así que el frenazo entra junto con el cierre
  // de la mira en vez de golpear en el cuadro en que apretás.
  let base = p.sneaking ? c.sneakSpeed : c.speed;
  if (p.apuntado > 0) {
    base = base + (CONFIG.mira.velocidad - base) * p.apuntado;
  }

  /**
   * RECARGANDO CAMINÁS COMO SI FUERAS DE COSTADO.
   *
   * *(pedido de Santi, jugándolo: "recargar debería penalizar el movimiento,
   * debería quedar como si caminara de costado, con esa velocidad")*
   *
   * Reusa `direccionCostado` (0,70) en vez de inventar un número nuevo: es el
   * precio que el juego ya tiene escrito para "estás haciendo otra cosa con
   * el cuerpo mientras caminás". Recargar un revólver con las dos manos
   * mientras corrés es exactamente eso.
   *
   * SE MULTIPLICA, no se pisa: si además vas agachado, apuntando o de
   * espaldas, los precios se suman como se suman todos los de este juego —
   * recargar de espaldas y agachado es lo más lento que podés ir, y tiene que
   * serlo. Y cobra en lo mismo de siempre: tiempo y exposición, nunca vida.
   *
   * No frena el resto: seguís pudiendo cubrirte, agacharte y moverte. Lo
   * único que no podés es disparar, que ya era así.
   */
  if (p.reloadTimer > 0) base *= c.direccionCostado;

  // 🎯 Un arma pesada frena un poco al que la lleva (`velocidadPortando`,
  // data/weapons.js). Se multiplica como todos los demás precios.
  base *= (p.weapon && p.weapon.velocidadPortando) ?? 1;

  if (dx !== 0 && dy !== 0) {
    const inv = 1 / Math.SQRT2;
    dx *= inv; dy *= inv;
  }

  /**
   * HACIA DÓNDE CAMINÁS — no hacia dónde apuntás. Lo lee la IA de los
   * guardias para decidir si "venís hacia él" (ver `CONFIG.enemy.panicoCoseno`
   * y `doCombat` en systems/ai.js): con mouse+WASD podés apuntar para un lado
   * y correr para otro, así que el gesto de "cargar" tiene que leerse del
   * movimiento, no de la mira. Vector unitario, o (0,0) si estás quieto.
   */
  p.moveDirX = dx;
  p.moveDirY = dy;

  /**
   * DE COSTADO O DE ESPALDAS RESPECTO A TU PROPIA MIRA, CAMINÁS MÁS LENTO.
   * Ver CONFIG.player.direccionCostado/direccionAtras para el porqué completo.
   *
   * `dx,dy` ya es unitario (recién normalizado arriba si es diagonal), y
   * `(cos(p.aim), sin(p.aim))` también — el producto punto de dos vectores
   * unitarios ES el coseno del ángulo entre ambos, sin `atan2` ni comparar
   * ángulos: 1 de frente, 0 de costado, −1 de espaldas.
   *
   * Quieto (`dx=dy=0`) el coseno da 0 y no importa: no hay velocidad que
   * penalizar.
   */
  if (p.moving) {
    const coseno = dx * Math.cos(p.aim) + dy * Math.sin(p.aim);
    const factorDireccion = coseno >= 0
      ? c.direccionCostado + (1 - c.direccionCostado) * coseno
      : c.direccionCostado + (c.direccionCostado - c.direccionAtras) * coseno;
    base *= factorDireccion;
  }

  // Entre las reses del refrigerado, a la mitad (world/tilemap.js, `frenoAt`).
  const freno = world.map.frenoAt ? world.map.frenoAt(p.x, p.y) : 1;
  const speed = base * (1 - (p.lastre || 0)) * freno;

  const moveX = dx * speed * dt + p.knockX * dt;
  const moveY = dy * speed * dt + p.knockY * dt;
  p.knockX *= 0.86;
  p.knockY *= 0.86;

  // isSolidForMovementAt (si existe) suma la puerta blindada al choque real,
  // sin meterla en isSolidAt puro — eso es lo que usa el sistema de
  // cobertura, y una puerta angosta flotando en el aire no debería contar
  // como pared para pegarse (systems/cover.js).
  moveAndCollide(p, moveX, moveY, world.solidoParaJugador || world.map.isSolidForMovementAt || world.map.isSolidAt);

  if (toggle) tryEnterCover(p, world);
}

function tryEnterCover(p, world) {
  const c = CONFIG.player;
  const surface = findCoverSurface(p.x, p.y, p.hw, p.hh, world.map, c.coverReach);
  if (!surface) return;

  p.cover = { nx: surface.nx, ny: surface.ny, sx: surface.sx, sy: surface.sy };
  p.coverX = surface.x;
  p.coverY = surface.y;
  p.x = surface.x;
  p.y = surface.y;
  p.peek = 0;
  p.knockX = 0;
  p.knockY = 0;
  world.bus.emit('playerCover', { entered: true });
}

function leaveCover(p, world) {
  p.cover = null;
  p.peek = 0;
  world.bus.emit('playerCover', { entered: false });
}

/**
 * APUNTAR CON EL CLIC DERECHO — y por qué a cubierto es instantáneo.
 *
 * Suelto en el pasillo, la mira tarda `CONFIG.mira.tiempoCierre` en cerrarse y
 * lo mismo en volver a abrirse. Ése es el precio de apuntar, junto con caminar
 * a media velocidad: sin los dos, "apuntá siempre" sería la respuesta correcta
 * a todo y el clic derecho sería un botón que hay que tener apretado, no una
 * decisión.
 *
 * A CUBIERTO, EN CAMBIO, LA MIRA YA ESTÁ CERRADA — pedido de Santi, y encaja
 * con una regla que este juego ya tenía escrita en otro lado: *estar pegado a
 * una pared es estar afianzado*. Es exactamente el mismo motivo por el que el
 * sacudón del traqueteo no te arrastra si estás cubierto (CONFIG.traqueteo).
 * Un tipo apoyado contra un marco no necesita ese tercio de segundo: ya tiene
 * dónde apoyar el brazo.
 *
 * Y eso le da a la cobertura, por primera vez, una razón OFENSIVA para
 * existir. Hasta acá cubrirse era puramente defensivo —te tapa, pero no podés
 * disparar hasta asomarte— así que la única pregunta era cuándo salir. Ahora
 * también es el lugar desde donde mejor se tira. El contrapeso ya está
 * construido y no hubo que agregar ninguno: asomado sos un blanco, los jinetes
 * de afuera te cazan en la ventanilla, y los guardias del blindado te tiran
 * dinamita justamente cuando te ven parapetado.
 *
 * Ojo con el orden: se pone en 1 mientras estás EN COBERTURA, no mientras
 * estás asomado. Escondido y sin asomarte, la mira se ve cerrada pero en rojo
 * (no podés disparar): estás listo, te falta salir.
 */
function actualizarApuntado(p, dt, world) {
  if (p.cover) { p.apuntado = 1; return; }

  const m = CONFIG.mira;
  const paso = dt / m.tiempoCierre;
  const objetivo = world.input.mouse.right ? 1 : 0;

  if (p.apuntado < objetivo) p.apuntado = Math.min(objetivo, p.apuntado + paso);
  else if (p.apuntado > objetivo) p.apuntado = Math.max(objetivo, p.apuntado - paso);
}

function updateInCover(p, dt, world, dx, dy, toggle) {
  const c = CONFIG.player;
  const cover = p.cover;

  // Deslizarse pegado a una pared no es "cargar" a nadie.
  p.moveDirX = 0;
  p.moveDirY = 0;

  if (toggle) { leaveCover(p, world); return; }

  // Apretar en dirección contraria a la pared te despega.
  if (dx * cover.nx + dy * cover.ny > 0.5) { leaveCover(p, world); return; }

  // Deslizarse a lo largo de la pared.
  const slide = dx * cover.sx + dy * cover.sy;
  p.moving = slide !== 0;

  const anchor = { x: p.coverX, y: p.coverY, hw: p.hw, hh: p.hh };
  moveAndCollide(
    anchor,
    cover.sx * slide * c.coverSpeed * dt,
    cover.sy * slide * c.coverSpeed * dt,
    world.solidoParaJugador || world.map.isSolidForMovementAt || world.map.isSolidAt
  );
  p.coverX = anchor.x;
  p.coverY = anchor.y;

  // Si te deslizaste hasta el borde y ya no hay pared detrás, se acabó la cobertura.
  if (!coverStillValid(p.coverX, p.coverY, p.hw, p.hh, cover, world.map)) {
    leaveCover(p, world);
    return;
  }

  // Asomarse: clic derecho. Te asomás hacia el lado al que estés apuntando.
  const wantsPeek = world.input.mouse.right;
  const aimSlide = Math.cos(p.aim) * cover.sx + Math.sin(p.aim) * cover.sy;
  /**
   * 🐛 Ya asomado, sólo se pasa al otro lado si apuntás claramente para allá. Con el blanco casi enfrente (el
   * guardia del otro lado de la barra) se asomaba a un lado, el blanco le quedaba del otro, se asomaba al otro… y
   * cada tiro salía apuntado desde donde estaba un momento antes: erraba siempre por unos 10 (se vio con el
   * compañero en la barra).
   */
  const umbralLado = p.peek > 0.1 ? 0.3 : 0.05;
  if (wantsPeek && Math.abs(aimSlide) > umbralLado) p.peekSide = Math.sign(aimSlide);

  // No se asoma del todo: solo hasta peekMax. Menos cuerpo expuesto = menos
  // castigo por asomarse, pero también más difícil pegarle al que se asoma.
  const target = wantsPeek ? c.peekMax : 0;
  p.peek += (target - p.peek) * Math.min(1, c.peekSpeed * dt);
  if (p.peek < 0.01) p.peek = 0;

  const desiredX = p.coverX + cover.sx * c.peekOffset * p.peek * p.peekSide;
  const desiredY = p.coverY + cover.sy * c.peekOffset * p.peek * p.peekSide;

  const previous = { x: p.x, y: p.y };
  p.x = desiredX;
  p.y = desiredY;
  if (overlapsSolid(p, world.solidoParaJugador || world.map.isSolidForMovementAt || world.map.isSolidAt)) {
    p.x = previous.x;
    p.y = previous.y;
  }
}

// ------------------------------------------------------------------ el arma

function updateWeapon(p, dt, world, puedeTirar = true) {
  const input = world.input;

  if (p.reloadTimer > 0) {
    /**
     * 💥 LA ESCOPETA CARGA DE A UN CARTUCHO (`recargaPorBala`): cada uno tarda
     * `reloadTime`, y si apretás el gatillo con uno adentro, cortás la
     * recarga y tirás *(Santi: "puedes recargar una o las dos")*.
     */
    if (p.weapon.recargaPorBala && p.ammo > 0 && input.mouse.down) {
      p.reloadTimer = 0;
    } else {
      p.reloadTimer -= dt;
      if (p.reloadTimer <= 0) {
        if (p.weapon.recargaPorBala) {
          p.ammo = Math.min(p.weapon.magazine, p.ammo + 1);
          if (p.ammo < p.weapon.magazine) p.reloadTimer = p.weapon.reloadTime;
        } else {
          p.ammo = p.weapon.magazine;
        }
      }
      return;
    }
  }

  if (input.wasPressed('KeyR') && p.ammo < p.weapon.magazine) {
    startReload(p, world);
    return;
  }

  // Escondido detrás de una pared no se puede disparar: primero hay que asomarse.
  // 🎯 Arriba, además, sólo donde te pueden pegar (`puedeTirarDesdeElTecho`).
  const canShoot = puedeTirar && (!p.cover || p.peek >= CONFIG.player.peekShootAt);

  // (🔁 También el recién apretado: con un clic cortito —apretar y soltar entre dos cuadros— `down` ya era false y el tiro se
  // perdía. Santi: "arreglá el click cortito".)
  if ((input.mouse.down || input.mouse.pressed) && p.fireTimer <= 0 && canShoot) {
    if (p.ammo > 0) shoot(p, world);
    else startReload(p, world);
  }
}

/**
 * 🎯 C3b · EL ARMA ARRIBA. La misma de adentro (balas, recarga, la mira que se
 * cierra con el clic derecho), apuntada en la vista de costado
 * (`world.miraCostado`). Le tirás a un jinete sólo si él te puede pegar a vos
 * *(la regla del espejo, elegida por Santi)*: cuerpo a tierra en el medio no le
 * tirás a nadie, tenés que ir a la curva, que es peligrosa. Colgado tenés las
 * manos ocupadas, y cayendo o perdiendo pie tampoco.
 */
export function puedeTirarDesdeElTecho(p, world) {
  if (p.techoColgado || p.caidaEnganche || p.techoPerdio) return false;
  const H = world.map.height;
  return chanceContraElTecho(p, 1, H) > 0 || chanceContraElTecho(p, -1, H) > 0;
}

function armaEnElTecho(p, dt, world) {
  actualizarApuntado(p, dt, world);
  const mira = world.miraCostado;
  if (mira && p.piesCostado != null) {
    /**
     * 🎯 E3 · MIRÁS HACIA LA MIRA, SIEMPRE, como adentro del vagón: te movés
     * con las teclas y el cuerpo mira al cursor (este u oeste por el lado,
     * sur o norte por la altura: ver `CONFIG.techo.mirada`).
     * Se apunta DESDE EL HOMBRO DEL ARMA (el del cuadro anterior, que lo sabe
     * el esqueleto): así el brazo dibujado cae justo sobre la mira.
     * 🔁 Antes mirabas para donde caminabas, y sólo apuntando te dabas vuelta.
     */
    // (Si quedó de otro lado, de antes de bajar al vagón, no sirve.)
    const h = p.hombroCostado && Math.abs(p.hombroCostado.x - p.x) < 12
      ? p.hombroCostado : { x: p.x, y: p.piesCostado - 12 };
    p.aim = Math.atan2(mira.y - h.y, mira.x - h.x);
    const lado = mira.x - p.x;
    if (Math.abs(lado) > CONFIG.techo.mirada.zonaMuerta) p.techoMira = lado > 0 ? 1 : -1;
    p.techoHacia = mira.hacia || 'lado';
    p.techoAbierto = !!mira.abierto;
  }
  // Tirar no te expone de más *(Santi: "tirar nunca te expone de más")*:
  // ya pagaste el riesgo al ponerte donde te pueden pegar.
  // Recargar se puede siempre; tirar, no.
  updateWeapon(p, dt, world, puedeTirarDesdeElTecho(p, world));
}

function startReload(p, world) {
  p.reloadTimer = p.weapon.reloadTime;
  /**
   * EL AVISO ES DEL COMIENZO, NUNCA DEL FINAL *(Santi: "un guardia podría
   * saber cuándo empezás a recargar, pero no cuándo terminaste")*. Los
   * guardias que te ven o te oyen se enteran acá (ver systems/escuadra.js), y
   * no hay ningún aviso cuando el arma vuelve a estar llena.
   */
  if (world && world.bus) world.bus.emit('jugadorRecarga', { x: p.x, y: p.y });
}

function shoot(p, world) {
  const w = p.weapon;
  // 🎯 C3b · Arriba la bala no viaja por la grilla de adentro: la escena la
  // resuelve en la vista de costado (`tiroDesdeElTecho`).
  const soltarBala = p.enTecho && world.tiroDesdeElTecho ? world.tiroDesdeElTecho : world.spawnBullet;
  /**
   * La dispersión sale de `dispersionActual`, la MISMA función que le da el
   * radio al círculo de la mira — el arma, cuánto estás apuntando y el
   * sacudón del tren (CONFIG.traqueteo), que se suma para vos igual que para
   * los guardias.
   *
   * `spreadDeTiro` en vez de `spread`: el círculo es la referencia, no un
   * techo. La mayoría de los tiros usan exactamente esa dispersión, y de vez
   * en cuando (`CONFIG.mira.fallaChance`) se te va el pulso de verdad. Ver
   * el porqué completo en CONFIG.mira y en `rng.spreadDeTiro`.
   */
  /**
   * 💥 LA ESCOPETA: seis perdigones repartidos parejo en el abanico que marca
   * la mira (`dispersionActual` es medio abanico), cada uno con un poquito de
   * temblor, todos con el mismo número de disparo (`perdigon`).
   */
  if (w.perdigones) {
    const medio = dispersionActual(p, world);
    const disparo = (world.perdigonesId = (world.perdigonesId || 0) + 1);
    for (let i = 0; i < w.perdigones; i++) {
      const a = p.aim + (i / (w.perdigones - 1) - 0.5) * 2 * medio + world.rng.spread(medio / w.perdigones);
      soltarBala({
        x: p.x + Math.cos(p.aim) * 8,
        y: p.y + Math.sin(p.aim) * 8,
        angle: a,
        speed: w.bulletSpeed,
        damage: w.damage,
        range: w.range,
        owner: 'player',
        alto: world.aimAlto ?? undefined,
        distancia: world.aimAlto != null ? Math.hypot(world.aimX - p.x, world.aimY - p.y) : 0,
        zona: world.aimZona || undefined,
        apuntado: p.apuntado || 0,
        // (🆕 Con el clic derecho apretado y sin agacharte, por encima de la cobertura baja.)
        porEncima: tiraPorEncima(p, world),
        caida: w.caida,
        factor: w.factorPerdigon,
        perdigon: disparo,
        delCompanero: !!p.esCompanero,
      });
    }
  }

  const angle = p.aim + world.rng.spreadDeTiro(
    dispersionActual(p, world), CONFIG.mira.fallaChance, CONFIG.mira.fallaMultiplicador
  );

  if (!w.perdigones) soltarBala({
    // El Winchester pesa más por bala (`factorBala`, data/weapons.js).
    factor: w.factorBala,
    x: p.x + Math.cos(p.aim) * 8,
    y: p.y + Math.sin(p.aim) * 8,
    angle,
    speed: w.bulletSpeed,
    damage: w.damage,
    range: w.range,
    owner: 'player',
    // Si le apuntaste a alguien: a qué altura del cuerpo y qué zona (ver
    // `blancoBajoLaMira`, systems/golpe.js). Es para dibujar la bala y para
    // cuando la zona cambie el daño.
    alto: world.aimAlto ?? undefined,
    distancia: world.aimAlto != null ? Math.hypot(world.aimX - p.x, world.aimY - p.y) : 0,
    zona: world.aimZona || undefined,
    // Apuntar (clic derecho) hace que la bala vaya más seguido a la zona que
    // tenía la mira; y cada arma pierde distinto con la distancia.
    apuntado: p.apuntado || 0,
    // 🆕 Con el clic derecho apretado y parado (suelto o asomado con Shift), la bala pasa por encima de la
    // cobertura baja (la barra), esté donde esté; agachado o sin apuntar, pega en la madera. Ver
    // `tapaLaBala`, systems/combat.js.
    porEncima: tiraPorEncima(p, world),
    caida: w.caida,
    // 🤝 Si el que tira es el compañero (ver systems/companero.js).
    delCompanero: !!p.esCompanero,
  });

  p.ammo -= 1;
  p.fireTimer = w.fireRate;
  p.muzzle = CONFIG.feel.muzzleTime;
  // El arma larga salta al frente para el tiro y después vuelve; el revólver
  // estira el brazo (sólo el dibujo).
  p.empuna = 1;
  p.alza = 1;
  p.tiroLargo = CONFIG.player.empunaTrasTiro;
  p.recoil = 1;

  /**
   * EL KICK DE ESTE DISPARO — se suma DESPUÉS de haber calculado el ángulo de
   * arriba, a propósito: el retroceso de un tiro afecta al PRÓXIMO, no a sí
   * mismo (así funciona de verdad un arma). Apuntando pesa la mitad —misma
   * regla que ya usa `spreadApuntado`— interpolada por `p.apuntado` en vez de
   * un golpe seco al cruzar el umbral, para que no salte de golpe justo
   * cuando la mira termina de cerrar.
   */
  const kick = w.retroceso * (1 - 0.5 * (p.apuntado || 0));
  p.retroceso = Math.min(CONFIG.mira.retrocesoMax, (p.retroceso || 0) + kick);

  world.camera.shake(CONFIG.feel.shakeShoot * (w.perdigones ? 2 : 1), 0.1);
  world.audio.play(w.perdigones ? 'escopetazo' : w.id === 'winchester' ? 'rifleGuardia' : 'playerShot');

  // El ruido va con DOS alcances y son cosas distintas: `radius` es en píxeles
  // y sirve para que los de alrededor vengan a mirar qué pasó; `wagons` es en
  // vagones y es el que despierta el tren cuando la alarma ya está sonando.
  // El segundo sale del arma, no de una constante — y el tren le puede sumar
  // algo encima: con `ruidoExtra` (data/train.js) retumba más vagones que lo
  // que ya dice el arma, sin tocar el número del arma.
  world.bus.emit('noise', {
    x: p.x, y: p.y,
    radius: world.train ? world.train.hearRadius : CONFIG.enemy.hearRadius,
    // 🐛 `?? 1`, NO `|| 1` — con `||`, un arma en `noiseWagons: 0` (el Colt y
    // el Smith, ahora) se leía como "no puesto" y volvía a subir a 1 solo,
    // porque 0 es falsy en JS. `??` sólo cae al default con `undefined`/`null`.
    wagons: (w.noiseWagons ?? 1) + (world.train ? world.train.ruidoExtra : 0),
  });
}

export function damagePlayer(p, amount, fromX, fromY) {
  if (!p.alive || p.invuln > 0) return false;

  p.health -= amount;
  p.invuln = CONFIG.player.invulnTime;
  p.hitFlash = CONFIG.feel.hitFlash;

  if (!p.cover) {
    const angle = Math.atan2(p.y - fromY, p.x - fromX);
    p.knockX = Math.cos(angle) * CONFIG.player.knockback;
    p.knockY = Math.sin(angle) * CONFIG.player.knockback;
  }

  if (p.health <= 0) {
    p.health = 0;
    p.alive = false;
  }
  return true;
}

// ------------------------------------------------------------------- dibujo

export function drawPlayer(r, p, hearStepRadius = CONFIG.enemy.hearStepRadius) {
  const col = CONFIG.colors;

  if (!p.alive) {
    dibujarTendido(r, p.x, p.y, { tipo: "jugador", sangre: true, cinta: CINTA_JUGADOR });
    return;
  }

  if (p.enTecho) { drawPlayerOnRoof(r, p, col, hearStepRadius); return; }

  /**
   * TIRADO EN EL PISO. Se dibuja acostado y con el sombrero volado al lado:
   * de un vistazo tiene que quedar clarísimo que no estás peleando, porque
   * durante ese segundo y medio no podés hacer nada y hay que entender por
   * qué. La rayita que se vacía arriba es cuánto falta para levantarte —
   * mismo lenguaje que la barra de sospecha de los guardias.
   */
  if (p.tumbado > 0) {
    r.ctx.globalAlpha = 0.25;
    r.box(p.x, p.y + 5, 7, 2, '#000');
    r.ctx.globalAlpha = 1;

    dibujarTendido(r, p.x, p.y + 1, {
      tipo: "jugador", color: p.hitFlash > 0 ? "#fff" : undefined, cinta: CINTA_JUGADOR,
    });

    const falta = p.tumbado / CONFIG.rodante.levantarse;
    r.rect(p.x - 7, p.y - 10, 14, 2, '#241c18');
    r.rect(p.x - 7, p.y - 10, 14 * (1 - falta), 2, col.text);
    return;
  }

  /**
   * El aro del ruido de tus pisadas.
   *
   * Sin esto el sigilo sería adivinanza: te descubrirían por el ruido y no
   * tendrías forma de saber por qué. El aro muestra exactamente hasta dónde te
   * están oyendo, y desaparece del todo al agacharte. Un sistema de sigilo que
   * no se ve se siente injusto, aunque sea perfectamente justo.
   */
  if (p.moving && !p.sneaking) {
    const pulso = (p.stepPhase % 0.75) / 0.75;
    r.circle(p.x, p.y, hearStepRadius * (0.45 + pulso * 0.55), col.noiseRing, 0.28 * (1 - pulso));
  }

  if (p.invuln > 0 && Math.floor(p.invuln * 20) % 2 === 0) return;

  const retro = p.recoil * 1.5;
  const bx = p.x - Math.cos(p.aim) * retro;
  const by = p.y - Math.sin(p.aim) * retro;

  /**
   * VOS, CON EL ARTE NUEVO (ver entities/figura.js y entities/gente/):
   * sombrero de vaquero y pañuelo rojo. Los pies van en el borde de abajo de la
   * caja con la que chocás (`p.hh`), que no cambió: la bala sigue pegando donde
   * pegaba.
   *
   * 🔁 PEGADO A LA COBERTURA NO SE APLASTA: SE AGACHA. Asomado (`peek`) se para
   * y apunta. Y también va agachado en sigilo, que es la otra forma de no hacer
   * ruido que ya tenías.
   *
   * 🔁 EL COLOR "A CUBIERTO" DEL CUERPO SE FUE con el cuerpo negro: lo sigue
   * diciendo la raya verde sobre la pared que te tapa, y la postura agachada.
   */
  const pies = by + p.hh;
  const agachado = p.sneaking || (p.cover && p.peek <= 0.15);

  // (Hundido en el carbón no tiene sombrita: ver `dibujarPiesEnCarbon`, world/caidas.js.)
  if (!p.sinSombra) {
    r.ctx.globalAlpha = 0.25;
    r.box(p.x, p.y + p.hh, 5, 2, '#000');
    r.ctx.globalAlpha = 1;
  }

  const llenado = p.mochila || 0;
  const bulto = llenado > 0 ? 1 + Math.round(llenado * 3) : 0;
  const fig = dibujarPersona(r, {
    // En el asalto, con el pañuelo subido (ver CARA_ASALTO en estiloNuevo/jugador.js).
    tipo: 'jugador', mascara: !p.sinMascara, x: bx, pies, angulo: p.aim,
    // 🤝 El compañero: los colores del jugador cambiados, provisorios (ver systems/companero.js).
    colores: p.colores || null,
    // 🎨 Adentro del vagón: con la prueba del estilo nuevo ([F9]) va el dibujo nuevo.
    interior: true,
    // A cubierto no caminás: los pies se quedan pegados a la pared y lo que
    // sale a asomarse es el cuerpo (ver `ancla` en figura.js).
    fase: p.cover ? null : faseDeAndar(p),
    ancla: p.cover ? { x: p.coverX, pies: p.coverY + p.hh } : null,
    postura: agachado ? 'agachado' : 'pie',
    destello: p.hitFlash > 0,
    arma: !p.cover || p.peek > 0.15 ? armaDibujada(p) : null,
    armaId: p.weapon && p.weapon.id,
    mochila: bulto,
    // El culatazo en curso, de 0 a 1 (sólo lo usa el dibujo nuevo).
    golpe: p.culatazo != null && p.melee.id !== 'cuchillo' ? p.culatazo / p.culatazoTiempos.golpeDura : null,
    // El tajo del cuchillo en curso, de 0 a 1, y si lo llevás en la vaina (sólo el dibujo nuevo).
    tajo: p.culatazo != null && p.melee.id === 'cuchillo' ? p.culatazo / p.culatazoTiempos.golpeDura : null,
    vaina: p.melee.id === 'cuchillo',
    // Cómo llevás el arma larga: 0 cruzada, 1 apuntando (sólo el dibujo nuevo).
    empuna: p.empuna ?? 1,
    // El brazo del revólver: 0 con el codo doblado, 1 recto apuntando.
    alza: p.alza ?? 0,
    // 🦵 Trastabillando: el tambaleo de los guardias (0 el golpe, 1 se aflojan las piernas, 2 y 3 de un lado al otro).
    aturdido: p.trastabilla > 0 ? cuadroTrastabilla(CONFIG.enganches.trastabilla - p.trastabilla) : null,
  });
  const manoY = fig.manoY;

  // Marca de que estás a cubierto: una línea sobre la pared que te tapa.
  if (p.cover) {
    const c = p.cover;
    r.line(
      p.coverX - c.nx * 7 - c.sx * 7, p.coverY - c.ny * 7 - c.sy * 7,
      p.coverX - c.nx * 7 + c.sx * 7, p.coverY - c.ny * 7 + c.sy * 7,
      '#9fd8b8', 0.8
    );
  }

  if (p.muzzle > 0) {
    /**
     * EN LA PUNTA DEL CAÑO, no más allá. Con el cuadrado viejo daba igual dónde
     * caía el centro porque era grande y lo tapaba todo; el fogonazo nuevo SALE
     * de un punto hacia adelante, así que si ese punto no es la boca del arma
     * queda un hueco entre el caño y el fuego (medido: tres unidades).
     */
    // El caño va 2,5 unidades más arriba que `manoY` (medido): sin esa cuenta
    // el fuego sale de abajo del arma, no de la boca.
    // 🎨 Con el dibujo nuevo, el dibujo sabe dónde está la boca del caño.
    if (fig.boca) dibujarFogonazo(r, fig.boca.x, fig.boca.y, p.aim, p.muzzle / CONFIG.feel.muzzleTime);
    else dibujarFogonazo(r, bx + Math.cos(p.aim) * 6.5, manoY - 2.5 + Math.sin(p.aim) * 6.5,
      p.aim, p.muzzle / CONFIG.feel.muzzleTime);
  }

  /**
   * La dinamita encendida en la mano.
   *
   * La chispa parpadea cada vez más rápido a medida que se acaba la mecha, y
   * sobre el final aparece el aro de lo que va a volar. Es la misma información
   * que ve el jugador en el cartucho tirado en el piso, para que no haya que
   * aprender dos lenguajes distintos para la misma cosa.
   */
  if (p.fuse > 0) {
    const tipo = EXPLOSIVES[p.explosiveId];
    const restante = p.fuse / tipo.fuse;
    const hx = p.x + Math.cos(p.aim) * 7;
    const hy = manoY + Math.sin(p.aim) * 7 - 2;

    // El mismo cartucho que el tirado en el piso: es la misma cosa en otra
    // situación, y si se vieran distinto habría que aprender dos.
    const cart = piezaDinamita(col.dynamite, col.dynamiteBand);
    r.ctx.drawImage(cart, hx - (cart.width * 0.25) / 2, hy - (cart.height * 0.25) / 2,
      cart.width * 0.25, cart.height * 0.25);
    const ritmo = 6 + (1 - restante) * 26;
    if (Math.floor(p.stepPhase * ritmo) % 2 === 0) {
      r.box(hx, hy - 4, 1 + Math.round((1 - restante) * 2), 1, '#fff4c0');
    }
    if (restante < 0.4) {
      r.circle(p.x, p.y, tipo.lethalRadius, '#ff7a4a', 0.14 + (1 - restante) * 0.25);
    }
  }

  drawKnifeArc(r, p);
}

const CINTA_JUGADOR = '#c8342a';
/** Gris y no negro: sobre la silueta negra un caño oscuro no se vería. */
const ARMA_JUGADOR = '#8a8074';

/**
 * QUÉ ARMA SE TE VE EN LA MANO. El revólver, una rayita que apunta; la escopeta,
 * la misma de los guardias, apuntando desde la cadera (`escopetaListo`, ver
 * entities/gente/dibujo.js).
 */
function armaDibujada(p) {
  if (p.weapon && p.weapon.perdigones) return 'escopetaListo';
  if (p.weapon && p.weapon.id === 'winchester') return 'winchesterListo';
  return { angulo: p.aim, largo: 7, color: ARMA_JUGADOR };
}
/**
 * EL JUGADOR EN EL TECHO.
 *
 * Las tres posturas tienen que leerse de un vistazo, porque el juego de acá
 * arriba es elegir la correcta a tiempo:
 *
 *  - **Saltando:** el cuerpo se despega y la sombra se queda abajo y se
 *    achica. Ver la sombra separada es lo que dice "estás en el aire" sin
 *    ningún cartel que lo explique.
 *  - **Agachado:** el cuerpo se dobla y el sombrero baja.
 *  - **Caído:** tirado, parpadeando mientras te levantás.
 */
function drawPlayerOnRoof(r, p, col, hearStepRadius) {
  const ct = CONFIG.techo;
  // 🧗 Dónde se te DIBUJA: el techo se ve más angosto que el vagón de abajo
  // (world/techoGeometria.js). La escena lo pone en `yPantalla` cada cuadro.
  const py = p.yPantalla ?? p.y;

  if (p.techoColgado) { dibujarColgado(r, p, col); return; }

  // 🆕 Lo que llevás encima, como adentro: se ve en todas las poses.
  const mochilaTecho = (p.mochila || 0) > 0 ? 1 + Math.round(p.mochila * 3) : 0;
  const luzTecho = p.luzTecho ?? 0;

  /**
   * 🆕 CAÍDO POR UN GOLPE (el cartel te llevó puesto): el golpe hacia atrás, el tirado de espaldas y se levanta, en 8
   * cuadros repartidos en lo que dura estar caído.
   */
  if (p.techoCaido > 0 && estiloNuevo.activo && p.vistaCostado) {
    const k = Math.min(7, Math.floor((1 - p.techoCaido / CONFIG.techo.levantarse) * 8));
    poseTecho(r, { x: p.x, y: py + p.hh, espejo: (p.techoMira || 1) < 0, luz: luzTecho, destello: p.hitFlash > 0, pose: 'caido', k, mochila: mochilaTecho });
    if (Math.floor(p.techoCaido * 10) % 2 === 0) r.text('!', p.x, py - 22, col.enemyAlert);
    return;
  }
  if (p.techoCaido > 0) {
    r.ctx.globalAlpha = 0.3;
    r.box(p.x, py + 5, 6, 2, '#000');
    r.ctx.globalAlpha = 1;
    dibujarTendido(r, p.x, py + 2, {
      tipo: "jugador", color: p.hitFlash > 0 ? "#fff" : undefined, cinta: CINTA_JUGADOR,
    });
    if (Math.floor(p.techoCaido * 10) % 2 === 0) {
      r.text('!', p.x, py - 12, col.enemyAlert);
    }
    return;
  }

  /**
   * 🦴 CUERPO A TIERRA Y CAYENDO, con el esqueleto (gente/costado.js): acostado
   * boca abajo, arrastrándose; o cayendo al enganche con los brazos arriba.
   * 🔁 El cuerpo a tierra se había dibujado aparte, a mano, y quedaba como
   * manchas: el torso no se podía acostar.
   */
  if (p.vistaCostado && (p.techoTendido || (p.caidaEnganche && p.caidaEnganche.aterrizo < 0))) {
    const cae = p.caidaEnganche && p.caidaEnganche.aterrizo < 0 ? p.caidaEnganche : null;
    if (!cae) {
      r.ctx.save();
      r.ctx.globalAlpha = 0.25;
      r.rect(p.x - 11, py + p.hh - 0.5, 22, 1, '#000');
      r.ctx.restore();
    }
    if (p.invuln > 0 && Math.floor(p.invuln * 20) % 2 === 0) return;
    /**
     * 🆕 CUERPO A TIERRA Y CAYENDO, A MANO (estiloNuevo/jugadorTecho.js): quieto podés apuntar con el brazo estirado, de a
     * 22,5°; arrastrándote, 8 cuadros con el brazo y la rodilla contrarios; cayendo, los brazos arriba y el sombrero que
     * se te levanta.
     */
    if (estiloNuevo.activo) {
      const espejo = ((cae ? cae.mira : p.techoMira) || 1) < 0;
      if (cae) {
        poseTecho(r, { x: p.x, y: py + p.hh, espejo, luz: luzTecho, destello: p.hitFlash > 0, pose: 'cayendo', k: Math.floor(cae.t * 15) % 8, mochila: mochilaTecho });
        return;
      }
      const ang = brazoAcostado(p.aim, espejo ? -1 : 1);
      const dir = espejo ? Math.PI - ang : ang;
      const dirArma = Math.max(-4, Math.min(2, Math.round(Math.atan2(Math.sin(dir), Math.cos(dir)) / (Math.PI / 8))));
      const t = poseTecho(r, {
        x: p.x, y: py + p.hh, espejo, luz: luzTecho, destello: p.hitFlash > 0,
        pose: p.moving ? 'arrastre' : 'tierra', k: Math.floor(((Math.abs(p.x) % 12) / 12) * 8) % 8, mochila: mochilaTecho,
        arma: p.moving ? null : p.weapon && p.weapon.id, r: dirArma,
      });
      p.hombroCostado = t.hombro;
      p.bocaCostado = t.boca;
      return;
    }
    const mira = cae ? cae.mira : p.techoMira;
    const tierra = dibujarPersona(r, {
      tipo: 'jugador', mascara: true, x: p.x, pies: py + p.hh,
      escala: cae ? 1 : (p.escalaTecho || 1),
      angulo: mira < 0 ? Math.PI : 0,
      /**
       * 🐛 EL ARRASTRE NO SE MOVÍA *(Santi: "cuando me muevo con D o con A
       * estando en cuerpo a tierra el tipo no mueve las extremidades")*.
       * `faseDeAndar` cuenta como parado a quien avanza menos de 3 unidades
       * cada 10 cuadros, y cuerpo a tierra vas a 15 por segundo (2,5): nunca
       * pasaba de la primera pose. Acá el paso sale directo de dónde estás.
       */
      fase: cae || !p.moving ? null : Math.abs(p.x),
      postura: cae ? 'cayendo' : 'tierra',
      giro: cae ? Math.abs(cae.giro) : 0,
      reloj: cae ? cae.t : 0,
      destello: p.hitFlash > 0,
      // 🎯 E3 · Quieto en la curva podés tirar: el brazo estira el arma a la mira.
      // Arrastrándote, los dos brazos van al piso.
      arma: !cae && !p.moving ? armaDibujada(p) : null,
      armaDir: !cae && !p.moving ? brazoAcostado(p.aim, mira < 0 ? -1 : 1) : null,
    });
    p.hombroCostado = tierra.hombro;
    p.bocaCostado = tierra.boca;
    return;
  }

  const enElAire = p.techoSalto > 0;
  // Una parábola: sube y baja a lo largo del salto. De costado se ve el alto
  // de verdad, así que sube más (`costado.saltoAlto`).
  const t = enElAire ? 1 - p.techoSalto / ct.saltoDuracion : 0;
  const altoSalto = p.vistaCostado ? ct.costado.saltoAlto : 9;
  const alto = enElAire ? Math.sin(t * Math.PI) * altoSalto : 0;

  // La sombra se queda en el techo y se achica: es el aviso de altura.
  // (Una elipse y no una caja: es la misma sombra que tenés en el campamento
  // y en el pueblo, y sobre las tablas del techo la caja se leía como un
  // agujero.)
  r.ctx.save();
  r.ctx.globalAlpha = 0.3 + (enElAire ? -0.12 * Math.min(1, alto / altoSalto) : 0);
  r.ctx.fillStyle = '#000';
  r.ctx.beginPath();
  const k = Math.min(1, alto / altoSalto);
  r.ctx.ellipse(p.x, py + p.hh, 6 - k * 2, 2.4 - k * 0.8, 0, 0, Math.PI * 2);
  r.ctx.fill();
  r.ctx.restore();

  if (p.invuln > 0 && Math.floor(p.invuln * 20) % 2 === 0) return;

  // El aro del ruido, igual que abajo: agachado no hacés ninguno.
  if (p.moving && !p.techoAgachado && !enElAire && !p.vistaCostado) {
    const pulso = (p.stepPhase % 0.75) / 0.75;
    r.circle(p.x, py, hearStepRadius * (0.45 + pulso * 0.55), col.noiseRing, 0.28 * (1 - pulso));
  }

  const by = py - alto;

  /**
   * 🎯 E3 · PARA DÓNDE MIRA EL CUERPO (ver `armaEnElTecho`): este u oeste, o
   * tres cuartos hacia los jinetes de acá (sur) o de allá (norte). Corriendo
   * (el sprint) el cuerpo va para donde corrés y sólo el brazo apunta: correr
   * de espaldas se veía ridículo.
   */
  const corre = p.vistaCostado && !!p.techoCorre && !p.techoPerdio;
  const frente = corre ? p.techoCorre : (p.techoMira || 1);
  const hacia = p.vistaCostado && !corre ? (p.techoHacia || 'lado') : 'lado';
  const angulo = !p.vistaCostado ? p.aim
    : hacia === 'sur' ? (frente > 0 ? Math.PI / 4 : (3 * Math.PI) / 4)
      : hacia === 'norte' ? (frente > 0 ? -Math.PI / 4 : (-3 * Math.PI) / 4)
        : (frente > 0 ? 0 : Math.PI);
  const M = CONFIG.techo.mirada;

  /** 🆕 PERDIENDO PIE: se va para atrás, las piernas tropiezan y los brazos dan la vuelta (estiloNuevo/jugadorTecho.js). */
  if (estiloNuevo.activo && p.vistaCostado && p.techoPerdio && !enElAire) {
    poseTecho(r, { x: p.x, y: by + p.hh, espejo: (p.techoMira || 1) < 0, luz: luzTecho, destello: p.hitFlash > 0, pose: 'perderPie', k: Math.floor((p.relojPose || 0) * 15) % 8, mochila: mochilaTecho });
    return;
  }
  /**
   * 🆕 SALTANDO Y CORRIENDO, CON EL DIBUJO NUEVO: en el aire, 8 cuadros de principio a fin del salto (empuja, recoge las
   * rodillas, las estira y amortigua), con el cuerpo mirando a la mira. Corriendo, el trote de 8 cuadros de adentro; el
   * cuerpo va para donde corrés y el arma para adelante, un poco hacia la mira.
   */
  if (estiloNuevo.activo && p.vistaCostado && (enElAire || corre)) {
    const comun = {
      tipo: 'jugador', mascara: true, x: p.x, pies: by + p.hh, interior: true, luz: luzTecho, destello: p.hitFlash > 0,
      arma: armaDibujada(p), armaId: p.weapon && p.weapon.id, mochila: mochilaTecho, vaina: p.melee.id === 'cuchillo', empuna: p.empuna ?? 1, alza: p.alza ?? 0,
    };
    let nuevo;
    if (enElAire) nuevo = dibujarPersona(r, { ...comun, angulo: p.aim, piernas: 'S' + Math.min(7, Math.floor(t * 8)) });
    else {
      const adelante = frente > 0 ? 0 : Math.PI;
      const dif = Math.atan2(Math.sin(p.aim - adelante), Math.cos(p.aim - adelante));
      nuevo = dibujarPersona(r, { ...comun, angulo: adelante, armaDir: adelante + Math.max(-Math.PI / 8, Math.min(Math.PI / 8, dif)), fase: pasoEnElTecho(p, frente, hacia) });
    }
    p.hombroCostado = nuevo.hombro;
    p.bocaCostado = nuevo.boca;
    return;
  }

  /**
   * 🆕 AGAZAPADO, CON EL DIBUJO NUEVO *(Santi: "vamos con el jugador")*: el mismo agachado de adentro del vagón, quieto y
   * con sus 8 cuadros de avanzar, en todas sus vistas. El cuerpo mira a la mira, como adentro. La grilla no achica: del
   * lado de allá del techo ya no te ves más chico. Las otras poses del techo siguen con el dibujo viejo hasta que lleguen.
   */
  if (estiloNuevo.activo && p.vistaCostado && p.techoAgachado && !enElAire) {
    const llenado = p.mochila || 0;
    const nuevo = dibujarPersona(r, {
      tipo: 'jugador', mascara: true, x: p.x, pies: by + p.hh, angulo: p.aim, interior: true,
      fase: pasoEnElTecho(p, frente, hacia),
      postura: 'agachado',
      luz: p.luzTecho ?? 0,
      destello: p.hitFlash > 0,
      arma: armaDibujada(p),
      armaId: p.weapon && p.weapon.id,
      mochila: llenado > 0 ? 1 + Math.round(llenado * 3) : 0,
      vaina: p.melee.id === 'cuchillo',
      empuna: p.empuna ?? 1,
      alza: p.alza ?? 0,
    });
    p.hombroCostado = nuevo.hombro;
    p.bocaCostado = nuevo.boca;
    return;
  }

  // Igual que abajo: agachado se dobla, saltando sube entero.
  const fig = dibujarPersona(r, {
    tipo: 'jugador', mascara: true, x: p.x, pies: by + p.hh,
    // Del lado de allá del techo te achicás un poco: te alejás (vista lateral).
    escala: p.vistaCostado ? (p.escalaTecho || 1) : 1,
    angulo,
    fase: enElAire ? null : p.vistaCostado ? pasoEnElTecho(p, frente, hacia) : faseDeAndar(p),
    armaDir: p.vistaCostado ? p.aim : null,
    // La submirada, sobre la línea abierta: acá girás más hacia la cámara;
    // allá levantás la vista.
    tresCuartos: hacia === 'lado' ? null : {
      g: hacia === 'sur' && p.techoAbierto ? M.subGiro : 1,
      baja: hacia === 'norte' && p.techoAbierto ? M.subBaja : 1,
    },
    // Arriba, de costado, el agachado es AGAZAPADO: tiene que leerse de un vistazo.
    postura: p.techoAgachado ? (p.vistaCostado ? 'agazapado' : 'agachado') : 'pie',
    // 🏃 En el sprint el torso se echa más adelante (`CONFIG.esqueleto.sprint`).
    sprint: corre,
    destello: p.hitFlash > 0,
    arma: armaDibujada(p),
  });
  if (p.vistaCostado) {
    p.hombroCostado = fig.hombro;
    p.bocaCostado = fig.boca;
  }
}

/**
 * 🎯 ACOSTADO, EL BRAZO NO ATRAVIESA EL TECHO: apuntando a los jinetes de acá
 * desde el lomo, el brazo se iba derecho para abajo, adentro de la chapa. Como
 * mucho baja 0,9 (unos 50°): sobre la curva de acá eso ya cae sobre ellos, y la
 * bala igual va a la mira (es tiro de galería).
 */
function brazoAcostado(a, lado) {
  let d = lado > 0 ? a : Math.PI - a;
  d = Math.max(-1.4, Math.min(0.9, Math.atan2(Math.sin(d), Math.cos(d))));
  return lado > 0 ? d : Math.PI - d;
}

/**
 * 🦵 EL PASO ARRIBA: avanza cuando vas para donde mirás y va PARA ATRÁS cuando
 * retrocedés (las piernas caminan de espaldas, como adentro). Mirando al sur o
 * al norte, acercarte a la cámara o alejarte también cuenta. Es sólo dibujo.
 */
function pasoEnElTecho(p, frente, hacia) {
  let dx = p.x - (p._pasoTechoX ?? p.x), dy = p.y - (p._pasoTechoY ?? p.y);
  p._pasoTechoX = p.x; p._pasoTechoY = p.y;
  if (Math.abs(dx) > 12 || Math.abs(dy) > 12) dx = dy = 0;   // un salto, no un paso
  const hondo = hacia === 'sur' ? dy : hacia === 'norte' ? -dy : Math.abs(dy);
  p._pasoTecho = (p._pasoTecho || 0) + dx * frente + hondo;
  return p.moving ? p._pasoTecho : null;
}

/**
 * 🧗 COLGADO DEL ALERO.
 *
 * Del lado de ACÁ estás contra la pared que ves: de espaldas, con los brazos
 * arriba agarrando el borde. Del lado de ALLÁ el cuerpo queda detrás del
 * techo: sólo asoman las dos manos aferradas al filo. Y en los dos, las
 * piernas pataleando, que es lo que dice "esto es urgente".
 */
function dibujarColgado(r, p, col) {
  // Los filos del techo donde estás: los de la vista de costado si la escena
  // los puso, si no los de la vista de arriba.
  const g = p.bordesTecho || geoTecho(160);
  const c = p.techoColgado;
  const t = c.t;
  /**
   * 🆕 CON EL DIBUJO NUEVO (estiloNuevo/jugadorTecho.js), 8 cuadros: de este lado de espaldas, agarrado del filo y
   * pataleando; del otro, sólo la copa del sombrero y las dos manos que tiemblan.
   */
  if (estiloNuevo.activo && p.vistaCostado) {
    const mochila = (p.mochila || 0) > 0 ? 1 + Math.round(p.mochila * 3) : 0;
    const k = Math.floor(t * 15) % 8;
    if (c.lado > 0) poseTecho(r, { x: p.x + Math.sin(t * 5) * 0.8, y: g.abajo, luz: p.luzTecho ?? 0, destello: p.hitFlash > 0, pose: 'colgadoAca', k, mochila });
    else poseTecho(r, { x: p.x, y: g.arriba, luz: p.luzTecho ?? 0, destello: p.hitFlash > 0, pose: 'colgadoAlla', k });
    if (Math.floor(t * 4) % 2 === 0) r.text('!', p.x, (c.lado > 0 ? g.abajo : g.arriba) - 8, col.enemyAlert);
    return;
  }
  if (c.lado > 0) {
    const borde = g.abajo;
    // Un vaivén chiquito de lado a lado: estás colgado de los dedos.
    const x = p.x + Math.sin(t * 5) * 0.8;
    dibujarPersona(r, {
      tipo: 'jugador', mascara: true, x, pies: borde + 19, angulo: -Math.PI / 2,
      fase: Math.sin(t * 9) > 0 ? 0.25 : 0.75,
      postura: 'pie', manosArriba: true, destello: p.hitFlash > 0,
    });
    // Las manos, aferradas al filo del alero (las de la figura quedan bajo el ala).
    r.rect(x - 7, borde - 1, 3, 2.5, PIEL);
    r.rect(x + 4, borde - 1, 3, 2.5, PIEL);
    r.rect(x - 7, borde + 1, 3, 0.5, PIEL_S);
    r.rect(x + 4, borde + 1, 3, 0.5, PIEL_S);
  } else {
    // Del lado de allá: la copa del sombrero asomando y las dos manos en el filo.
    const borde = g.arriba;
    const temblor = Math.sin(t * 14) > 0 ? 0.5 : 0;
    r.rect(p.x - 3, borde - 2.5 + temblor, 6, 2, '#4a3426');
    r.rect(p.x - 3, borde - 2.5 + temblor, 6, 0.5, '#6a4c36');
    r.rect(p.x - 7, borde - 1 + temblor, 3, 2.5, PIEL);
    r.rect(p.x - 7, borde + 1 + temblor, 3, 0.5, PIEL_S);
    r.rect(p.x + 4, borde - 1, 3, 2.5, PIEL);
    r.rect(p.x + 4, borde + 1, 3, 0.5, PIEL_S);
  }
  if (Math.floor(t * 4) % 2 === 0) r.text('!', p.x, (c.lado > 0 ? g.abajo : g.arriba) - 8, col.enemyAlert);
}

function drawKnifeArc(r, p) {
  // Arco del cuchillo. (El culatazo del dibujo nuevo tiene su animación: sin arco.)
  if (p.culatazo != null && estiloNuevo.activo) {
    // 🔁 El tajo del cuchillo tampoco: su curva blanca va en el dibujo (ver
    // TAJO en estiloNuevo/jugador.js) *(Santi: "no quiero que esté esa línea
    // abajo blanca, sino una curva blanca que indique el movimiento del cuchillo")*.
    return;
  }
  if (p.meleeSwing > 0) {
    const m = CONFIG.melee;
    const progress = 1 - p.meleeSwing / m.swingTime;
    const angle = p.aim - m.arc * 0.7 + m.arc * 1.4 * progress;
    r.line(
      p.x, p.y,
      p.x + Math.cos(angle) * m.range,
      p.y + Math.sin(angle) * m.range,
      '#fff6d0', 0.9
    );
  }
}

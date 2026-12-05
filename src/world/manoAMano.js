/**
 * 🥊 EL CUERPO A CUERPO DE LOS DEL CAMPO, EL DEL TREN (2026-12-03) *(Santi: "no funciona el ataque cuerpo a cuerpo,
 * quiero que lo pongas tal cual está en el tren con todos los NPC del campo")*.
 *
 * Lo mismo que hacen los guardias del tren (systems/ai.js, `doEnemyMelee` y el pánico; systems/melee.js; el dibujo,
 * `poseNueva` en entities/enemy.js), para todos los que pelean a pie en el campo —la ley, los cazadores, los bandidos,
 * los escopeteros y los vecinos que te tiran—:
 *  - **A quemarropa** (a menos de `CONFIG.enemy.meleeRange`, 1,2 m) **y con balas**: pánico. No se esconde ni se va a
 *    otro lado: se planta y te tira enseguida, más sucio (`panico`).
 *  - **A quemarropa y sin balas** (vacío o recargando) *(Santi, del tren: "los guardias sólo deberían hacer el ataque
 *    cuerpo a cuerpo cuando ya no tienen balas cargadas")*: levanta el arma `meleeWindup` segundos y te pega
 *    (`meleeDamage`, en tiros de los de antes); si te corriste a tiempo, pega al aire. Entre golpe y golpe,
 *    `meleeCooldown`.
 *  - **Tu golpe de frente** lo echa para atrás (`CONFIG.melee.knockback`, lo del tren) y lo deja tambaleando
 *    (`aturdido`), con la animación del guardia del tren: echado atrás (cuadros 0 y 1) y tambaleando (2 y 3).
 *
 * Las medidas del campo y las del tren son las mismas (12,5 unidades por metro de costado), así que los números del
 * tren valen tal cual; lo hondo, achatado por `PROF`.
 *
 * Cada sistema llama a `tick` una vez por cuadro (lo hace la escena), a `quemarropa` y `pegar` desde su pelea, a
 * `aturdir` y `empujar` cuando le pegas, y a `pose` al dibujar.
 */
import { CONFIG } from '../data/config.js';

/**
 * `M`: unidades por metro. `PROF`: lo achatado de lo hondo. `audio`. `herirJames(puntos, desde)`: el golpe a ti.
 */
export function crearManoAMano({ M, PROF, audio, herirJames }) {
  const E = CONFIG.enemy, Mc = CONFIG.melee;
  /** El reloj de los golpes (para el dibujo): avanza con el juego, no con la pantalla. */
  let reloj = 0;
  /** Metros del golpe, y lo que alcanza el que ya levantó el brazo (si te corriste más, pega al aire). */
  const alcance = E.meleeRange / M, alcanceFinal = (E.meleeRange + 5) / M;
  // (De pies a pies: los tuyos están 7 más abajo que tu 'suelo' —J.y—, como en el golpe tuyo y en las salas.)
  const lejos = (m, J) => Math.hypot(J.x - m.x, (J.y + 7 - m.y) / PROF) / M;
  const sinBalas = (m) => !(m.balas > 0) || m.recarga > 0;
  /** Segundos entre dos golpes tuyos para que cuenten como seguidos. */
  const SEGUIDOS = 1.2;

  return {
    alcance,
    /** Una vez por cuadro. */
    tick(dt) { reloj += dt; },
    /**
     * Si le estás encima (y en pie). `armado`: de quién son las balas (el escopetero a pie: las suyas, no las de su
     * lugar). 😮‍💨 Recién terminada una ráfaga de pánico, con balas, un respiro (`panicoHasta`): vuelve a lo suyo.
     */
    quemarropa(m, J, armado = m) {
      // (A caballo no: como en el tren, el cuerpo a cuerpo es de a pie.)
      if (!J || J.caido || J.aPie === false || lejos(m, J) >= alcance) return false;
      return !(armado.panicoHasta > reloj && !sinBalas(armado));
    },
    /** Sin balas para tirarte ya: vacío, o recargando. */
    sinBalas: (m) => sinBalas(m),
    /**
     * 🔄 La recarga sigue aunque le estés encima (como en el tren: `actualizarRecarga` corre siempre); vacío y sin
     * recargar, empieza. 🐛 *(juez de combate)*: si no, el que quedaba vacío a quemarropa pegaba culatazos para siempre.
     */
    recargar(m, A, dt) {
      if (m.recarga > 0) { m.recarga -= dt; if (m.recarga <= 0) { m.recarga = 0; m.balas = A.cargador; } }
      else if (!(m.balas > 0)) m.recarga = A.recarga;
    },
    /**
     * 🥊 Te pega (lo llama su pelea cada cuadro mientras le estás encima sin balas): de frente a ti, quieto; levanta el
     * brazo y, al bajarlo, si sigues ahí, te pega.
     */
    pegar(m, J, dt) {
      m.camina = false; m.oculto = false;
      m.mira = Math.atan2(J.y - m.y, J.x - m.x);
      if (m.manoEspera > 0) m.manoEspera -= dt;
      if (m.manoT > 0) {
        m.manoT -= dt;
        if (m.manoT <= 0) {
          m.manoT = 0; m.manoEspera = E.meleeCooldown; m.manoGolpe = reloj;
          if (lejos(m, J) < alcanceFinal) { herirJames(E.meleeDamage * CONFIG.golpe.danio.puntosPorTiro.jugador, { x: m.x, y: m.y }, Math.atan2((J.y + 7 - m.y) / PROF, J.x - m.x)); audio.play('melee'); }
          else audio.play('swing');
        }
        return;
      }
      if (!(m.manoEspera > 0)) { m.manoT = E.meleeWindup; audio.play('swing'); }
    },
    /** Si dejó de pegarte (te fuiste, o recargó): baja el brazo. */
    soltar(m) { m.manoT = 0; m.enPanico = false; },
    /** 😵 Tu golpe de frente: tambaleando `seg` segundos; lo que estaba haciendo, cortado. */
    // 🔁 *(juez de combate)*: golpe tras golpe ya no lo deja tambaleando para siempre —el segundo seguido, la mitad; el
    // tercero, nada: forcejea—. Si no, a un jefe de 150 de vida se lo mataba a culatazos sin que tirara nunca. Dagget,
    // siempre la mitad.
    aturdir(m, seg) {
      m.seguidos = m.aturdidoDesde != null && reloj - m.aturdidoDesde < SEGUIDOS ? (m.seguidos || 1) + 1 : 1;
      const parte = [1, 0.5, 0][Math.min(2, m.seguidos - 1)] * (m.dagget ? 0.5 : 1);
      m.aturdidoDesde = reloj; m.manoT = 0;
      if (parte <= 0) return;
      m.aturdido = seg * parte; m.apunta = 0;
    },
    /**
     * 💨 Y lo echa para atrás, lejos de ti (`angulo`: de ti hacia él, por el suelo), de a poco para no meterlo en una
     * pared: `pisa(x, y)` dice si ahí se puede parar.
     */
    empujar(m, angulo, pisa) {
      const total = Mc.knockback * 0.12, n = 6;
      for (let k = 0; k < n; k++) {
        const x = m.x + (Math.cos(angulo) * total) / n, y = m.y + (Math.sin(angulo) * total * PROF) / n;
        if (pisa && !pisa(x, y)) break;
        m.x = x; m.y = y;
      }
    },
    /**
     * 🎨 Lo que va al dibujo (las opciones `golpe` y `aturdido` de la gente del tren): el brazo arriba mientras levanta,
     * el golpe al pegar, y echado atrás y tambaleando mientras está aturdido.
     */
    pose(m) {
      const p = {};
      if (m.manoT > 0) p.golpe = Math.max(0, Math.min(2, Math.floor((1 - m.manoT / E.meleeWindup) * 3)));
      else if (m.manoGolpe != null && reloj - m.manoGolpe < 0.2) p.golpe = 3 + Math.min(4, Math.floor((reloj - m.manoGolpe) / 0.04));
      if (m.aturdido > 0 && m.aturdidoDesde != null) {
        const t = reloj - m.aturdidoDesde;
        p.aturdido = t < 0.08 ? 0 : t < 0.18 ? 1 : 2 + (Math.floor((t - 0.18) / 0.12) % 2);
        delete p.golpe;
      }
      return p;
    },
    /**
     * 😱 El pánico a quemarropa, con los números del tren (systems/ai.js) 🔁 *(juez de combate: "tira como
     * ametralladora")*: el primer tiro avisa igual que siempre (`aimTime` por lo que tarda su arma: 0,3 s el revólver);
     * después, al ritmo de su arma (la palanca del Winchester, los dos caños), y como mucho su ráfaga de pánico
     * (`rafagaPanico`, o `panicoBurstSize`). Más sucio según su arma (`panicoSpreadExtra` × su puntería).
     */
    panico: {
      entra(m) { if (m.enPanico) return; m.enPanico = true; m.panicoTiros = 0; m.apunta = 0; },
      espera: (m, A) => (m.panicoTiros ? A.rafagaPausa ?? E.burstDelay : E.aimTime * (A.apuntar ?? 1)),
      tiro(m, A) {
        m.panicoTiros = (m.panicoTiros || 0) + 1;
        if (m.panicoTiros >= (A.rafagaPanico ?? E.panicoBurstSize)) { m.enPanico = false; m.panicoHasta = reloj + E.meleeCooldown; }
      },
      abre: (A) => E.panicoSpreadExtra * (A.punteria ?? 1),
    },
  };
}

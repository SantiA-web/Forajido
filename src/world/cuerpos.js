/**
 * 🎯 DÓNDE LE PEGA UNA BALA A UNA PERSONA (en el campo: conductores, pasajeros, escopeteros, la escolta y tú).
 *
 * 🔁 2026-11-26 *(Santi: "fijate la hitbox de los guardias, sobre todo el que va sentado al lado del conductor. Veo como
 * si las balas no le pegaran siempre cuando sí debería")*. Antes cada uno era una bolita alrededor del pecho: al sentado
 * no se le pegaba en los hombros, la cabeza ni el sombrero (casi la mitad del dibujo); al de pie, no en las piernas; y al
 * jinete la bolita le quedaba arriba del sombrero. Ahora cada uno es una **columna** del tamaño de lo que se ve: de cerca
 * del suelo (o de la silla) hasta la cabeza, con `radio` de ancho para cada lado. Las medidas, del dibujo
 * (`CAMPO.carretas.guardias.columna`): de pie 1,72 m con el sombrero, agachado 1,48, sentado 1,42 (desde donde apoya los
 * pies), y el jinete de 0,5 m bajo la silla a 1,1 m sobre ella.
 *
 * Todo en unidades del mundo, con la `y` de la pantalla (crece hacia abajo): `abajo` > `arriba`.
 *
 * 💥 CUÁNTO SACA CADA BALA: lo mismo que en el tren (2026-11-28, Santi: "Todo el mundo debería tener 100 de vida y ser
 * igual al sistema que ya hay en el tren"): `danioEnColumna`, abajo, usa `danioDeBala` (systems/golpe.js) con
 * CONFIG.golpe.danio. 🔁 Antes el campo sacaba 50 fijos por bala a los guardias y 25 a ti.
 */
import { CONFIG } from '../data/config.js';
import { danioDeBala } from '../systems/golpe.js';

/** La columna de una persona con los pies en (x, pies): `postura` 'pie', 'agachado' o 'sentado'. `K`: la `columna` de los datos. */
export function columnaDe(x, pies, postura, K, M) {
  return { x, abajo: pies - K.abajo * M, arriba: pies - K[postura] * M, radio: K.radio * M, pies, postura };
}

/** La de un jinete, desde su silla (sx, sy). */
export function columnaMontado(sx, sy, K, M) {
  return { x: sx, abajo: sy - K.montado[0] * M, arriba: sy - K.montado[1] * M, radio: K.radio * M };
}

/** Lo más cerca que pasa el punto (px, py) del tramo (ax, ay)→(bx, by): { t (0 a 1, en el tramo), d }. */
function alTramo(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2));
  return { t, d: Math.hypot(ax + vx * t - px, ay + vy * t - py) };
}

/**
 * Si el tramo de bala (x0, y0)→(x1, y1) toca la columna `col`: en qué parte del tramo (0, al salir; 1, al final), para
 * saber a quién le pega primero cuando hay dos en el camino. null si no la toca.
 */
export function tocaCuerpo(x0, y0, x1, y1, col) {
  if (!col) return null;
  const { x, abajo, arriba, radio } = col;
  // (La cruza: el tramo pasa por la x de la columna entre la cabeza y los pies.)
  if (x1 !== x0) {
    const t = (x - x0) / (x1 - x0);
    if (t >= 0 && t <= 1) { const y = y0 + (y1 - y0) * t; if (y >= arriba && y <= abajo) return t; }
  }
  // (Si no, la pasa cerca: lo más cerca entre las puntas de uno y el otro.)
  let mejor = null;
  const ver = (t, d) => { if (d <= radio && (mejor === null || t < mejor)) mejor = t; };
  const a = alTramo(x0, y0, x, arriba, x, abajo); ver(0, a.d);
  const b = alTramo(x1, y1, x, arriba, x, abajo); ver(1, b.d);
  const c = alTramo(x, arriba, x0, y0, x1, y1); ver(c.t, c.d);
  const d = alTramo(x, abajo, x0, y0, x1, y1); ver(d.t, d.d);
  return mejor;
}

/** Si el punto (px, py) cae sobre la columna (para saber a quién le apuntabas). */
export function enCuerpo(px, py, col) {
  return !!col && alTramo(px, py, col.x, col.arriba, col.x, col.abajo).d <= col.radio;
}

/** La parte del cuerpo a la altura `py` de la columna: las mismas proporciones del tren (CONFIG.golpe). */
export function zonaDeColumna(col, py) {
  const G = CONFIG.golpe, f = (py - col.arriba) / Math.max(0.001, col.abajo - col.arriba);
  return f < G.cabeza ? 'cabeza' : f < G.cabeza + G.torso ? 'torso' : 'piernas';
}

const AZAR = { chance: (p) => Math.random() < p, next: () => Math.random() };

/**
 * 💥 CUÁNTO SACA UNA BALA A LA PERSONA DE LA COLUMNA `col`, como en el tren: { puntos, zona }. `victima`: 'guardia'
 * (cualquiera que pelea: escopeteros, escolta, acampados armados) o 'jugador' (tú).
 * `golpe`: { deJugador, meta: [x, y] (adonde estaba la mira, sólo las tuyas), apuntado (0 a 1), lejos (qué parte del
 * alcance recorrió: 0 a 1), caida (la del arma; si no, la de los guardias), factor (el del perdigón) }.
 * Si la mira estaba sobre su cuerpo, la zona es la que tenía la mira, con la chance de acierto del tren (apuntando y de
 * cerca, más); si no —o si te tiran a ti—, se sortea como en el tren.
 */
export function danioEnColumna(golpe, col, victima) {
  const g = golpe || {};
  // 🧨 (La explosión trae los puntos ya contados —ver `explotar` en campoScene—: no hay zona ni cobertura que mirar.)
  if (g.puntos != null) return { puntos: g.puntos, zona: 'torso' };
  // 🛡️ (2026-11-28, la cobertura baja del campo, como la barra del tren: `g.baja(col)` dice si hay una delante. Agachado
  // y bien pegado, 'entero': no le pega ninguna. Si no, 'piernas': la que iba a las piernas pega en la cobertura.)
  // (🛢️ `g.alTapar()`: la bala pegó en esa cobertura —un barril de pólvora revienta—.)
  const baja = g.baja && col ? g.baja(col) : null;
  if (baja === 'entero') { if (g.alTapar) g.alTapar(); return { puntos: 0, zona: null, tapada: true }; }
  const elegida = !!(g.deJugador && g.meta && col && enCuerpo(g.meta[0], g.meta[1], col));
  const b = { owner: g.deJugador ? 'player' : 'enemy', zonaElegida: elegida, zona: elegida ? zonaDeColumna(col, g.meta[1]) : null,
    apuntado: g.apuntado || 0, x: Math.max(0, Math.min(1, g.lejos || 0)), y: 0, x0: 0, y0: 0, rango: 1, caida: g.caida, factor: g.factor ?? 1 };
  // (🎯 `g.zona`: la bala va a esa parte —el cazarrecompensas que te quiere vivo tira a las piernas—.)
  if (!elegida && g.zona) b.zonaSorteada = g.zona;
  const r = danioDeBala(b, {}, victima, AZAR);
  if (baja === 'piernas' && r.zona === 'piernas') { if (g.alTapar) g.alTapar(); return { puntos: 0, zona: 'piernas', tapada: true }; }
  return r;
}

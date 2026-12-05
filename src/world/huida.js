/**
 * 🧨 HUIR DEL CARTUCHO (2026-12-04) *(Santi: "seguí con lo de huír del cartucho")*. Lo que usan todos los que ven un
 * cartucho prendido —la gente del pueblo, los acampados, los de las carretas, la ley—, para que huyan igual.
 *
 * Antes cada uno corría derecho para el otro lado (o, la gente del pueblo, a su casa por el camino de siempre, aunque
 * el cartucho estuviera en la puerta), y los jueces del tiroteo lo marcaron: pasaban al lado del cartucho, quedaban
 * pegados a la pared de la sala y nadie se tiraba al piso. Ahora:
 *  1. Nadie reacciona al instante: cada uno tarda lo suyo en darse cuenta (`reaccion`, por clase de gente).
 *  2. Se prueban varios lugares y se elige el mejor: quedarse donde está si ya está a salvo; si no, detrás de una pared
 *     (ahí la explosión no llega), si no, el más lejos —mejor fuera de lo que lastima—. Nunca uno que obligue a pasar
 *     más cerca del cartucho que donde está, ni a cruzar algo que no se pisa (una pared debajo de la ventana, la barra).
 *  3. Mira la mecha: un lugar al que no llega antes de que estalle no sirve. Sin ninguno —o con la mecha casi
 *     terminada—, se tira al piso ahí mismo.
 *  4. Ya a salvo: agachado y de espaldas al cartucho si quedó cerca (o contra una pared); de pie, mirando, sólo lejos.
 * Las cuentas, en unidades del mundo, con la `y` achatada por `PROF` como todo el campo. Los números, en
 * `CAMPO.dinamita.huida` (data/campo.js).
 */
import { CAMPO } from '../data/campo.js';

const H = () => CAMPO.dinamita.huida;
/** Los números de la huida (CAMPO.dinamita.huida), para los módulos: `corre`, `manoAsusta`… */
export const huida = H;
const azar = (a, b) => a + Math.random() * (b - a);
const lejosDe = (a, b, PROF) => Math.hypot(a.x - b.x, (a.y - b.y) / PROF);

/** Qué tan cerca del punto `c` pasa el tramo de `a` a `b` (sin achatar). */
function pasaA(a, b, c, PROF) {
  const ax = a.x, ay = a.y / PROF, bx = b.x, by = b.y / PROF, cx = c.x, cy = c.y / PROF;
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const u = L > 0 ? Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / L)) : 0;
  return Math.hypot(ax + dx * u - cx, ay + dy * u - cy);
}

/** Si el tramo de `a` a `b` se camina entero: se prueba cada `muestra` unidades (lo primero, al lado del que sale, no:
 * el que está sentado arranca pegado a la mesa). */
function seCamina(a, b, pisa, PROF) {
  const L = lejosDe(a, b, PROF), n = Math.max(1, Math.ceil(L / H().muestra));
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    if (u * L < H().arranque) continue;
    if (!pisa(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u)) return false;
  }
  return true;
}

/**
 * El mejor lugar para escapar de `c` saliendo de `desde`.
 *  - `radio`: hasta dónde lastima. `M`: unidades por metro. `vel`: a cuántos metros por segundo corre.
 *  - `pisa(x, y)`: si ahí se puede estar. `paredEntre(x0, y0, x1, y1)`: null si no hay pared en el medio (la que para
 *    la explosión: sólo para saber si un lugar queda tapado).
 *  - `rutas`: caminos de más de un tramo para probar también (la puerta de la sala, por ejemplo): [[p1, p2, …], …].
 * Devuelve { ruta: [puntos], seguro, agacharse }.
 */
export function rumboDeEscape({ desde, c, radio, M, PROF, vel = 4, pisa = () => true, paredEntre = () => null, rutas = [] }) {
  const h = H(), d0 = lejosDe(desde, c, PROF), mecha = c.mecha ?? Infinity;
  const tapadoEn = (p) => paredEntre(c.x, c.y, p.x, p.y) !== null;
  const postura = (fin, tapado) => {
    const lejos = lejosDe(fin, c, PROF), seguro = tapado || lejos >= radio;
    return { seguro, agacharse: !seguro || tapado || lejos < h.dePie * M };
  };
  // (Ya a salvo donde está: se queda —antes se movía igual cada vez que veía otro cartucho—.)
  const aca = tapadoEn(desde);
  if (aca || d0 >= radio) return { ruta: [], ...postura(desde, aca) };
  // (Con la mecha casi terminada no hay a dónde correr: al piso.)
  if (mecha <= h.alPiso) return { ruta: [], seguro: false, agacharse: true };
  // (No acercarse: ningún tramo pasa más cerca del cartucho que donde ya está —un poco de holgura para el que está al lado—.)
  const tolera = Math.min(d0 * h.holgura, d0 - 2);
  const a0 = d0 > 0.5 ? Math.atan2((desde.y - c.y) / PROF, desde.x - c.x) : Math.random() * 2 * Math.PI;
  const candidatos = [];
  for (const k of h.anillos) {
    const R = radio * k;
    for (const g of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.1, -2.1]) {
      candidatos.push([{ x: c.x + Math.cos(a0 + g) * R, y: c.y + Math.sin(a0 + g) * R * PROF }]);
    }
  }
  candidatos.push(...rutas);
  const llega = Math.max(0, (mecha - h.margen) * vel * M);   // (hasta dónde llega corriendo antes de que estalle)
  let mejor = null, nota = -Infinity;
  for (const ruta of candidatos) {
    let a = desde, largo = 0, bien = true;
    // (Primero lo barato —cuánto se acerca, cuánto camina—; lo caro —si se pisa todo el tramo— al final.)
    for (const p of ruta) {
      largo += lejosDe(a, p, PROF);
      if (largo > llega || pasaA(a, p, c, PROF) < tolera) { bien = false; break; }
      a = p;
    }
    if (!bien) continue;
    a = desde;
    for (const p of ruta) { if (!seCamina(a, p, pisa, PROF)) { bien = false; break; } a = p; }
    if (!bien) continue;
    const fin = ruta[ruta.length - 1], lejos = lejosDe(fin, c, PROF), tapado = tapadoEn(fin);
    // (Detrás de una pared, lo mejor —y de ésos, el más corto—; si no, fuera del alcance; si no, lo más lejos.)
    const n = tapado ? h.notas.pared - largo * h.notas.largo : lejos >= radio ? h.notas.fuera + lejos - largo * h.notas.largoFuera : lejos - largo * h.notas.largo;
    if (n > nota) { nota = n; mejor = { ruta, ...postura(fin, tapado) }; }
  }
  if (!mejor) return { ruta: [], seguro: false, agacharse: true };
  return mejor;
}

/** El cartucho de la lista que `p` ve y lo alcanzaría (con `ve` metros más), sin pared en el medio; o null. */
export function cartuchoQueVe(lista, p, radio, M, PROF, paredEntre = () => null, mas = H().ve) {
  if (!(radio > 0)) return null;
  return lista.find((c) => lejosDe(c, p, PROF) < radio + mas * M && paredEntre(c.x, c.y, p.x, p.y) === null) || null;
}

/**
 * El cartucho del que `p` tiene que escapar: el que ve, o —si ya escapaba— el mismo de antes mientras no haya estallado,
 * aunque ya esté a salvo o detrás de una pared: así se queda en su lugar seguro hasta que estalle, en vez de volver a lo
 * suyo y meterse de nuevo en el alcance (ida y vuelta en el borde).
 */
export function cartuchoDe(lista, p, radio, M, PROF, paredEntre = () => null) {
  const E = p.escape;
  if (!E) return cartuchoQueVe(lista, p, radio, M, PROF, paredEntre);
  return cartuchoQueVe(lista, p, radio, M, PROF, undefined, H().sale)
    || lista.find((q) => lejosDe(q, E.c, PROF) < H().mismo * M) || null;
}

/**
 * ⏱️ Si ya se dio cuenta del cartucho que ve: cada uno tarda lo suyo —`reaccion[quien]`, segundos; más
 * `reaccion.sentado` si está sentado—. Llamarla cada cuadro mientras lo ve; `olvidar` cuando ya no lo ve.
 * 🔁 (2026-12-04, Santi: "haría que el tiempo de reacción sea lo que decida si va a matar o no. Por ejemplo, si está
 * en una cobertura sin hacer nada y de paso me ve de pie prendiéndola seguro que la esquiva, pero si está en el medio
 * de una ráfaga o apuntando ahí su reacción baja, también baja si no ve que la estoy prendiendo (estoy detrás de una
 * cobertura o fuera de su rango de vista)".) Con el tuyo —`c.de` null—: `vio` (te vio prenderlo: lo venía
 * esperando) le resta; no verte prenderlo le suma `noVio`; `ocupado` (apuntando o en medio de una ráfaga) le suma.
 */
// (`en`: dónde está parado, si no es `p` —el escopetero a pie guarda su lugar en `bajado`—.)
export function reacciona(p, dt, quien, sentado = false, c = null, ocupado = false, paredEntre = () => null, PROF = 1, M = 1, en = p) {
  if (p.escape) return true;
  if (p.reacciona == null) {
    const R = H().reaccion, r = R[quien] || R.civil;
    let t = azar(r[0], r[1]) + (sentado ? R.sentado : 0) + (ocupado ? R.ocupado : 0);
    if (c && !c.de && c.x0 != null) t += vioPrender(c, en, PROF, M, paredEntre) ? R.vio : R.noVio;
    p.reacciona = Math.max(R.minimo, t);
  }
  p.reacciona -= dt;
  return p.reacciona <= 0;
}
export const olvidar = (p) => { p.reacciona = null; };
/** Si `p` te vio prender el cartucho `c`: lo prendiste de pie, a menos de `vePrender` metros y sin pared en el medio. */
export const vioPrender = (c, p, PROF, M, paredEntre = () => null) => !!c.aLaVista && lejosDe({ x: c.x0, y: c.y0 }, p, PROF) < H().vePrender * M && paredEntre(c.x0, c.y0, p.x, p.y) === null;

/**
 * Un paso de la huida de `p`, que guarda lo suyo en `p.escape` (lo arma de nuevo si el cartucho es otro).
 * `mover(p, x, y, dt)`: lo lleva hacia (x, y), true cuando llegó. `vel`: metros por segundo. Devuelve 'corre',
 * 'agachado' (llegó, o no tiene a dónde: al piso, de espaldas al cartucho) o 'quieto' (lejos y a salvo: de pie).
 */
export function pasoDeEscape(p, c, dt, { radio, M, PROF, pisa, paredEntre, rutas = [], mover, vel }) {
  if (!p.escape || lejosDe(p.escape.c, c, PROF) > H().mismo * M) {
    const r = rumboDeEscape({ desde: { x: p.x, y: p.y }, c, radio, M, PROF, vel, pisa, paredEntre, rutas: typeof rutas === 'function' ? rutas() : rutas });
    p.escape = { c: { x: c.x, y: c.y }, ruta: [...r.ruta], agacharse: r.agacharse };
  }
  const E = p.escape;
  if (E.ruta.length && mover(p, E.ruta[0].x, E.ruta[0].y, dt)) E.ruta.shift();
  if (E.ruta.length) return 'corre';
  // (Con la mecha a punto, al piso igual, esté donde esté.)
  if (E.agacharse || (c.mecha != null && c.mecha <= H().alPiso)) return 'agachado';
  return 'quieto';
}

/** Para dónde mira el que espera: agachado, de espaldas al cartucho; de pie, mirándolo (el ángulo, sin achatar). */
export const miraAlEsperar = (p, c, agachado, PROF) => Math.atan2((agachado ? p.y - c.y : c.y - p.y) / PROF, agachado ? p.x - c.x : c.x - p.x);

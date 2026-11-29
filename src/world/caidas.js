/**
 * 🧳 LO QUE SE CAE Y LO QUE SALE POR EL PASILLO EN LOS GOLPES DEL TREN (fase 4 de "LOS ENGANCHES", ver NOTAS-DISENO.md)
 * *(Santi: "las cosas no caigan de la nada sino que sea mucho más realista… repisas en las paredes con valijas y que
 * esas sean las que caen: si el tren acelera se va hacia atrás, si frena caen hacia adelante")*.
 *
 * DOS CLASES DE COSAS, y todo se ve antes:
 *  - DESDE ARRIBA (`objetos`): lo que está en una repisa. Cae en el lugar, justo debajo, corrido un poco para el lado
 *    del golpe. Al que esté ahí: liviano, la mitad de la vida; pesado, lo mata *("mínimo que te saque la mitad")*.
 *  - POR EL PASILLO (`pilas`): las pilas de equipaje junto a las puertas. Lo de arriba de la pila sale deslizándose
 *    por el pasillo (lo mueve scenes/raidScene.js, como rodante); el baúl de abajo, que pesa, se queda.
 *
 * CUÁNDO: el frenazo (`sentido` -1: lo de la repisa se corre hacia la locomotora, y sale la pila de la puerta de
 * atrás) y el arrancón (+1: hacia la cola, la pila de la puerta de adelante). Con los tirones comunes, no.
 *
 * SE GASTA: cada cosa cae una sola vez, y queda tirada donde cayó. En cada golpe se cae una parte (`CONFIG.caidas.cae`).
 *
 * SE LEE: en el aviso, lo que va a caer se tambalea y se corre al borde, y en el piso crece su sombra, justo donde va a
 * caer (`zonas`, que también leen los guardias para salirse).
 *
 * Hechos: el de pasajeros (portaequipajes), primera clase (las botellas de la barra, las arañas del techo y un baúl
 * grande en el rincón de cada puerta), el correo (las sacas de los casilleros, el cajón chico de cada pila de
 * encomiendas y los carros de las puntas), el de guardias (los estantes, el armero y la munición) y el comedor (la
 * alacena, la vajilla de las mesas y los barriles de comida) y el dormitorio (el lavatorio, el saco del perchero, y en
 * los rincones de las puertas un baúl de camarote y una pila de valijas). Los demás, de a uno: ver el plan en las notas.
 */
import { CONFIG } from '../data/config.js';
import { PALETA, sombrear } from '../engine/paleta.js';
import { estiloNuevo } from '../engine/estiloNuevo.js';
import { aceleracionEn } from './enganches.js';
import { TERRONES, COL_CARBON, COL_LUNA } from './estiloNuevo/gondola.js';
import { FUSIL, FUSIL_CORREA, COL_FUSIL, BALA_CANON, COL_BALA, LUGAR_BALAS, MARCO_BALAS, COL_MARCO } from './estiloNuevo/armas.js';

const PASO = () => CONFIG.estilo.punto / 4;

/** Un número de 0 a 1 que depende sólo de los dos que le pasás (para que cada vagón salga siempre igual). */
const azar = (a, b) => ((((a * 73856093) ^ (b * 19349663)) >>> 0) % 1000) / 1000;

/**
 * LO QUE PUEDE IR EN UNA REPISA DEL VAGÓN DE PASAJEROS. `hw`: medio ancho en el mundo (para el golpe); `peso`.
 * El baúl, de vez en cuando (uno cada tantas repisas): pesa, y mata.
 */
const COSAS = {
  valija: { hw: 7, peso: 'liviano' },
  sombrerera: { hw: 5, peso: 'liviano' },
  canasta: { hw: 5, peso: 'liviano' },
  baul: { hw: 7, peso: 'pesado' },
};

/** Arma lo de todo el tren: las repisas y las pilas de cada vagón que ya las tiene. */
export function crearCaidas(train) {
  const C = { objetos: [], pilas: [], impactos: [], sueltos: [], papeles: [], estantes: [], rayas: [], derrames: [], charcos: [], nubes: [], train, reloj: 0 };
  const map = train.map, S = map.size, tc = CONFIG.tresCuartos;
  for (const w of train.wagons) {
    if (w.id === 'primeraClase') { primeraClase(C, train, w); continue; }
    if (w.id === 'correo') { correo(C, train, w); continue; }
    if (w.id === 'guardias') { guardias(C, train, w); continue; }
    if (w.id === 'comedor') { comedor(C, train, w); continue; }
    if (w.id === 'dormitorio') { dormitorio(C, train, w); continue; }
    // (📦 El cerrado: los barriles ya; la torre y las bolsas, cuando las ubica el dibujo fijo.)
    if (w.id === 'cerrado') { cerrado(C, train, w); continue; }
    // (🚂 El caboose espera a que el dibujo fijo ubique sus cosas: ver `armarPendientes`.)
    // (🥩 Y el refrigerado: ver `refri`.)
    // (🛑 Y la plataforma: ver `plataforma`.)
    if (w.id === 'caboose' || w.id === 'blindado' || w.id === 'almacen' || w.id === 'refrigerado' || w.id === 'plataforma' || w.id === 'ganado' || w.id === 'armas' || w.id === 'gondola') { (C.porArmar = C.porArmar || []).push(w); continue; }
    if (w.id !== 'pasajeros') continue;
    const cols = Math.round(w.width / S);
    const casilla = (c, f) => (map.grid[f] || [])[w.colStart + c];
    // LOS PORTAEQUIPAJES: en cada tramo liso de la pared del fondo, entre dos ventanas.
    const ventanas = [];
    for (let c = 0; c < cols; c++) {
      if (casilla(c, 0) !== 'W' || casilla(c - 1, 0) === 'W') continue;
      let d = c; while (casilla(d + 1, 0) === 'W') d++;
      ventanas.push([c, d]);
    }
    let filasArriba = 0; while (casilla(Math.floor(cols / 2), filasArriba) === '#' || casilla(Math.floor(cols / 2), filasArriba) === 'W') filasArriba++;
    const yPiso = filasArriba * S;
    // La repisa, en la pared: a esta altura (en el mundo) apoya lo que lleva (ver `REPISA` en world/estiloNuevo/vagones.js).
    const yRepisa = -tc.alturaPared + CONFIG.caidas.repisaPuntos * PASO();
    // Los faroles de la pared (los mismos de world/estiloNuevo/vagones.js): lo de la repisa les deja lugar.
    const F = CONFIG.tresCuartos.faroles, cuantos = Math.max(1, Math.floor((cols - 2) / F.cadaColumnas));
    const sobra = cols - cuantos * F.cadaColumnas, faroles = [];
    for (let q = 0; q < cuantos; q++) {
      let c = Math.round(sobra / 2 + (q + 0.5) * F.cadaColumnas);
      for (let d = 0; d < 4 && casilla(c, 0) === 'W'; d++) c += (d % 2 ? -(d + 1) : d + 1);
      faroles.push(w.x + (c + 0.5) * S);
    }
    for (let k = 0; k + 1 < ventanas.length; k++) {
      const x0 = w.x + (ventanas[k][1] + 1) * S, x1 = w.x + ventanas[k + 1][0] * S;
      // Dos lugares por repisa: los más lejos del farol, si hay uno en esta pared.
      const lugares = [0.22, 0.5, 0.78].map((t) => x0 + (x1 - x0) * t)
        .map((x) => ({ x, lejos: Math.min(99, ...faroles.map((fx) => Math.abs(fx - x))) }))
        .filter((l) => l.lejos >= 12).sort((p, q) => q.lejos - p.lejos).slice(0, 2).sort((p, q) => p.x - q.x);
      for (let q = 0; q < lugares.length; q++) {
        const h = azar(w.colStart + k * 7, q);
        const tipo = h < 0.12 ? 'baul' : h < 0.55 ? 'valija' : h < 0.8 ? 'sombrerera' : 'canasta';
        const x = lugares[q].x;
        C.objetos.push({
          tipo, ...COSAS[tipo], x, xRepisa: x, yRepisa, yPared: yPiso, yPiso: yPiso + 6 + Math.round(azar(k, q + 3) * 10),
          variante: Math.floor(azar(q, k + w.colStart) * 3),
          estado: 'repisa', t: 0, dir: 0, wagon: w.id,
        });
      }
    }
    // LAS PILAS JUNTO A LAS PUERTAS: las casillas 'L' del plano (data/wagons.js).
    for (let f = filasArriba; f < map.rows; f++) for (let c = 0; c < cols; c++) {
      if (casilla(c, f) !== 'L' || casilla(c, f - 1) === 'L') continue;
      let f2 = f; while (casilla(c, f2 + 1) === 'L') f2++;
      const atras = c < cols / 2;   // la de la puerta de atrás (la cola): sale cuando frena
      C.pilas.push({
        x: w.x + (c + 0.5) * S, yTope: f * S, yBase: (f2 + 1) * S, atras,
        // Lo que sale: dos valijas encima del baúl.
        arriba: [{ variante: Math.floor(azar(c, f) * 3) }, { variante: Math.floor(azar(f, c + 1) * 3) }],
        estado: 'quieta', t: 0, wagon: w.id,
      });
    }
  }
  return C;
}

/**
 * 🥃 PRIMERA CLASE *(Santi eligió "botellas y arañas" y "uno grande por puerta": en la pared baja, entre ventanas con
 * cortinas y faroles, no entran repisas, y los ricos no viajan con el equipaje encima)*:
 *  - LAS BOTELLAS DEL ESTANTE DE LA BARRA, en tres tramos (livianas): caen detrás de la barra, sobre el bartender o
 *    sobre quien se esconda ahí, y dejan vidrios y un charco de licor. El estante queda vacío.
 *  - DOS ARAÑAS DE BRONCE colgadas sobre la alfombra del pasillo (pesadas: matan): lo único que te alcanza parado en
 *    el medio. Se hamacan con el tren; caen menos seguido (`prob`).
 *  - UN BAÚL GRANDE EN EL RINCÓN DE CADA PUERTA, fuera del paso: choca del tamaño del baúl (`bloqueaCaida`), y en el
 *    golpe sale deslizándose por el pasillo (frena: el de la puerta de atrás; acelera: el de adelante) y deja el lugar.
 * Lo que queda tirado de las botellas y las arañas no se desliza ni se rompe más (`fijo`): ya está roto.
 */
function primeraClase(C, train, w) {
  const map = train.map, S = map.size, tc = CONFIG.tresCuartos, P = PASO();
  const cols = Math.round(w.width / S);
  const casilla = (c, f) => (map.grid[f] || [])[w.colStart + c];
  let filasArriba = 0; while (casilla(Math.floor(cols / 2), filasArriba) === '#' || casilla(Math.floor(cols / 2), filasArriba) === 'W') filasArriba++;
  const yPared = filasArriba * S, x0 = Math.floor(w.x / P) * P, yArr = -tc.alturaPared, yCara = 8;
  // Las botellas: el estante está sobre los primeros 'T' de la barra (como en world/estiloNuevo/vagones.js).
  let b0 = -1, b1 = -1;
  for (let c = 0; c < cols; c++) if (casilla(c, filasArriba + 2) === 'T') { if (b0 < 0) b0 = c; b1 = c; }
  b1 -= 1;
  if (b0 >= 0) {
    const ex = Math.round((w.x + b0 * S - x0) / P) + 2, ex1 = Math.round((w.x + (b1 + 1) * S - x0) / P) - 2;
    for (let k = 0; k < 3; k++) {
      const a = ex + Math.floor(((ex1 - ex) * k) / 3), b = ex + Math.floor(((ex1 - ex) * (k + 1)) / 3);
      const x = x0 + ((a + b) / 2) * P;
      C.objetos.push({
        tipo: 'botellas', peso: 'liviano', hw: ((b - a) * P) / 2, x, xRepisa: x, yRepisa: yArr + (yCara + 27) * P,
        yPared, yPiso: yPared + 14, pa: a, pb: b, x0, yArr, filas: [yCara + 14, yCara + 27], ex,
        estado: 'repisa', t: 0, dir: 0, fijo: true, wagon: w.id,
      });
    }
  }
  // Las arañas, sobre la alfombra, en los huecos entre las mesitas de arriba más cerca de un tercio y de dos tercios
  // del vagón (🔁 colgadas encima de una mesita parecían un candelabro apoyado en ella).
  const yPasillo = 5 * S, fila = filasArriba + 1, huecos = [];
  for (let c = 1; c < cols - 3; c++) {
    if (casilla(c - 1, fila) !== 'N' || casilla(c, fila) !== '.') continue;
    let d = c; while (casilla(d + 1, fila) === '.') d++;
    if (d - c >= 2 && casilla(d + 1, fila) === 'S') huecos.push(w.x + ((c + d + 1) / 2) * S);
  }
  const lugares = huecos.length >= 2
    ? [1 / 3, 2 / 3].map((t) => huecos.reduce((m, h) => (Math.abs(h - (w.x + w.width * t)) < Math.abs(m - (w.x + w.width * t)) ? h : m)))
    : [w.x + w.width / 3, w.x + (2 * w.width) / 3];
  for (const x of lugares) {
    C.objetos.push({
      tipo: 'arana', peso: 'pesado', hw: 12, x, xRepisa: x, yRepisa: yPasillo - CONFIG.caidas.alturaArana, yPared,
      yPiso: yPasillo, zonaY: [12, 10], prob: 0.6, estado: 'repisa', t: 0, dir: 0, fijo: true, wagon: w.id,
    });
  }
  // Los baúles: el de la puerta de atrás, en el rincón de abajo; el de adelante, en el de arriba.
  // (🔁 Pegados a la pared de la punta, la de la puerta *(Santi: "hoy los veo muy al medio")*: antes iban una
  // columna más adentro.)
  const pegado = CONFIG.tresCuartos.paredPunta + 11 + 1;
  for (const [c, f, atras, x] of [[1, 6, true, w.x + pegado], [cols - 2, 3, false, w.x + w.width - pegado]]) {
    if (casilla(c, f) !== '.' || casilla(atras ? c + 1 : c - 1, f) !== '.') continue;
    C.pilas.push({
      tipo: 'baul', x, yTope: f * S + 2, yBase: (f + 1) * S - 2, hw: 11, hh: 5, atras,
      arriba: [], estado: 'quieta', t: 0, wagon: w.id,
    });
  }
}

/** ¿Choca acá un baúl de los que esperan junto a las puertas? (Para `isSolidForMovementAt` de la escena.) */
export function bloqueaCaida(C, x, y) {
  if (cubreCaida(C, x, y)) return true;
  for (const p of C.pilas) {
    // (🛢️ Los barriles, cada uno el suyo: los que quedan parados.)
    if (p.tipo === 'barriles' && p.estado !== 'suelto') {
      for (const b of p.barriles) if (Math.abs(x - (p.x + b.dx)) < (b.grande ? 7.5 : 6) && Math.abs(y - (p.yBase - 3)) < (b.grande ? 4 : 3.5)) return true;
      continue;
    }
    if ((p.tipo !== 'baul' && p.tipo !== 'carro' && p.tipo !== 'municion' && p.tipo !== 'valijas') || p.estado === 'suelto') continue;
    if (Math.abs(x - p.x) < p.hw && Math.abs(y - (p.yTope + p.yBase) / 2) < p.hh) return true;
  }
  return false;
}

/**
 * 📦 LOS CAJONES DE LA TORRE DEL CERRADO, YA CAÍDOS *(Santi: "las cajas que se caen deberían tener colisión")*: del
 * ancho del cajón y de lo hondo de su tapa, apoyados en el piso. (Caen matando: no queda nadie adentro.) Partidos por la
 * dinamita ya no chocan. 🔁 Y SON COBERTURA BAJA *(Santi: "las cajas deberían trabajar como cualquier objeto: que
 * funcionen de cobertura")*: te pegás, te agachás detrás, frenan la bala del que tira sin apuntar y los pasa la del que
 * tira por encima (ver `ponerCoberturasMoviles` en world/tilemap.js).
 */
export function cubreCaida(C, x, y) {
  for (const o of C.objetos) {
    /**
     * 🥩 La media res tirada en el pasillo del refrigerado no tapa nada: la gente pasa por encima *(Santi: "a las reses en
     * el piso no le pongas colisión")* y las balas la atraviesan *(Santi: "las reses tampoco quiero que detengan balas")*,
     * como a las colgadas. 🔁 Antes chocaba, frenaba balas y era cobertura baja.
     */
    if (o.tipo === 'mediaRes') continue;
    // (🧨 Los fusiles tirados chocan, como todo lo que cae. Rotos a tiros ya no.)
    if (o.tipo === 'fusiles' && o.estado === 'piso') { if (Math.abs(x - o.x) < o.hw && y > o.yPiso - 7 && y < o.yPiso + 1) return true; continue; }
    // (⛏️ La pala tirada y la carretilla, parada o volcada, igual.)
    if (o.tipo === 'pala' && o.estado === 'piso') { if (Math.abs(x - o.x) < o.hw && y > o.yPiso - 5 && y < o.yPiso + 1) return true; continue; }
    if (o.tipo === 'carretilla' && o.estado !== 'roto' && o.estado !== 'cae' && o.estado !== 'enterrado') { const cx = o.estado === 'piso' ? o.x : o.xRepisa, cy = o.estado === 'piso' ? o.yPiso : o.yRepisa; if (Math.abs(x - cx) < o.hw && y > cy - 8 && y < cy + 1) return true; continue; }
    if (o.tipo !== 'cajonTorre' || o.estado !== 'piso') continue;
    const hondo = (TAM_TORRE[o.variante % 10][1] + 1) * PASO();
    if (Math.abs(x - o.x) < o.hw && y > o.yPiso - hondo && y < o.yPiso + 1) return true;
  }
  return false;
}

/**
 * EL AVISO DE UN GOLPE (`sentido`: -1 frena, +1 acelera). Elige qué se va a caer de las repisas (una parte de lo que
 * queda) y qué pila se va a soltar.
 */
export function avisarCaidas(C, sentido, rng) {
  const K = CONFIG.caidas;
  for (const o of C.objetos) {
    // 🍽️ La vajilla de las mesas no se cae de una repisa: se desliza por la tabla (ver `deslizarVajilla`).
    if (o.enMesa) { if (o.estado === 'repisa') planearVajilla(o, sentido, rng); continue; }
    // (🧵 `soloDir`: lo que está contra un borde, como la máquina de coser del almacén, se cae sólo si el golpe la tira para ahí.)
    if (o.soloDir && o.estado === 'repisa' && o.soloDir !== -sentido) continue;
    // (🪜 La escalera del almacén se decide al final, cuando ya se sabe qué más se cae con este golpe: ver abajo.)
    if (o.ultimo) continue;
    if (o.estado !== 'repisa' || !rng.chance(K.cae * (o.prob ?? 1))) continue;
    // (`haciaDir`: lo que cae siempre para el mismo lado: la torre del blindado, hacia adentro del vagón.)
    o.estado = 'aviso'; o.t = 0; o.dir = o.haciaDir ?? -sentido;
    /**
     * 🔁 CADA UNA A SU MANERA *(Santi: "caen de forma muy estructurada… parece intencional: caen a la vez y caen de
     * igual manera… hay que cambiar esto para que se vea más espontáneo")*: se larga un poco después del golpe
     * (`demora`), tarda lo suyo en llegar (`dura`), se corre más o menos (`correA`) y cae un poco más acá o más allá
     * (`yPiso`). Se sortea en el aviso: la sombra y lo que leen los guardias ya son los de esa caída.
     */
    if (o.tipo !== 'botellas') {
      o.yPiso0 = o.yPiso0 ?? o.yPiso;
      // (`tarde`: lo que se larga a su hora, en orden: las bolsas de la torre del blindado, una enseguida de la otra.)
      o.demora = o.tarde != null ? o.tarde * rng.range(0.9, 1.1) : rng.range(0, K.demoraMax) * (o.tipo === 'arana' ? 0.4 : 1);
      o.dura = K.caeDura * rng.range(0.8, 1.3) * (o.lenta || 1);
      o.correA = (o.corre ?? K.corre) * (o.corre ? rng.range(0.8, 1.2) : rng.range(0.3, 1.8));
      o.yPiso = o.fijo ? o.yPiso0 : o.yPiso0 + rng.range(-4, 4);
    }
  }
  avisarCorrales(C, sentido, rng);
  avisarArmas(C, sentido, rng);
  avisarCarbon(C, sentido, rng);
  for (const p of C.pilas) {
    // 🧨 Las balas de cañón de la pila: salen con cualquier golpe, para el lado del golpe.
    if (p.tipo === 'balas') {
      if (p.estado === 'quieta' && p.quedan > 0) { p.estado = 'aviso'; p.t = 0; p.sentido = sentido; }
      continue;
    }
    // 🛑 La plataforma: cada bulto se suelta o no con este golpe, para el lado del golpe (ver `plataforma`).
    if (p.tipo === 'plataforma') {
      if (p.estado !== 'quieta' || p.etapa >= 2 || !rng.chance(K.plataforma.suelta)) continue;
      p.estado = 'aviso'; p.t = 0; p.sentido = sentido;
      C.train._platEtapas[p.b.clave].tiembla = true;
      continue;
    }
    // 🏪 Los rollos de tela de arriba de una estantería del almacén: con cualquier golpe fuerte, para el lado del golpe; cada
    // uno se cae o no, a su tiempo, pero alguno siempre.
    if (p.tipo === 'telas') {
      if (p.estado !== 'quieta' || !p.rollos.length) continue;
      p.estado = 'aviso'; p.t = 0; p.sentido = sentido;
      for (const q of p.rollos) { q.cae = rng.chance(K.telas.cae); q.demora = rng.range(0, 0.5); }
      if (!p.rollos.some((q) => q.cae)) p.rollos[rng.int(0, p.rollos.length - 1)].cae = true;
      continue;
    }
    if (p.tipo === 'barriles') {
      if (p.estado !== 'quieta' || !p.barriles.length || p.atras !== (sentido < 0)) continue;
      // (Nada todo a la vez: cada uno se vuelca o no, y a su tiempo; pero alguno siempre.)
      p.estado = 'aviso'; p.t = 0;
      for (const b of p.barriles) { b.cae = rng.chance(K.barril.cae); b.demora = rng.range(0, 0.5); }
      if (!p.barriles.some((b) => b.cae)) p.barriles[rng.int(0, p.barriles.length - 1)].cae = true;
      continue;
    }
    if (p.estado !== 'quieta' || (!p.arriba.length && p.tipo !== 'baul' && p.tipo !== 'carro' && p.tipo !== 'municion' && p.tipo !== 'rueda' && p.tipo !== 'barrilAgua' && p.tipo !== 'hielo')) continue;
    if (p.atras === (sentido < 0)) { p.estado = 'aviso'; p.t = 0; }
  }
  /**
   * 🪜 `ultimo`: LA ESCALERA DEL ALMACÉN ES LO ÚLTIMO EN CAERSE *(Santi: "será el último objeto en caer, primero se
   * balanceará y luego caerá")*: cae con el golpe que tira lo último que quedaba en su vagón (en las repisas y los
   * rollos de arriba de las estanterías): se balancea un rato largo (`balanceo`) y cae después de todo lo demás.
   * 🐛 Antes se fijaba ANTES de saber qué tiraba este golpe: lo último caía y ella seguía quieta hasta el golpe
   * siguiente, y a veces no venía otro *(Santi: "hay momentos en los que la escalera ni se mueve")*. Ahora se fija
   * después, y con cada golpe que no la tira igual se hamaca un rato (`tambalea`): siempre se mueve.
   */
  for (const o of C.objetos) {
    if (!o.ultimo || o.estado !== 'repisa') continue;
    const KE = K.escalera;
    const queda = C.objetos.some((q) => q !== o && q.wagon === o.wagon && q.estado === 'repisa')
      || C.pilas.some((p) => p.wagon === o.wagon && p.tipo === 'telas' && p.rollos.some((q) => p.estado !== 'aviso' || !q.cae));
    if (queda) { o.tambalea = KE.tambalea; continue; }
    o.estado = 'aviso'; o.t = 0; o.dir = 0; o.correA = 0; o.tambalea = 0;
    o.demora = KE.balanceo * rng.range(0.9, 1.1); o.dura = KE.dura;
  }
}

/** EL GOLPE: lo avisado se cae, y las pilas avisadas largan lo de arriba (en `C.sueltos`, para la escena). */
export function golpearCaidas(C) {
  // (Cada uno arranca a su tiempo: hasta que el reloj llega a cero sigue en su lugar, tambaleándose.)
  for (const o of C.objetos) if (o.estado === 'aviso') { o.estado = 'cae'; o.t = -(o.demora || 0); }
  for (const o of C.objetos) if (o.enMesa && o.planDx) o.deslizando = true;
  golpearCorrales(C);
  golpearArmas(C);
  golpearCarbon(C, CONFIG.caidas.gondola);
  for (const p of C.pilas) {
    if (p.estado !== 'aviso') continue;
    if (p.tipo === 'balas') {
      const KB = CONFIG.caidas.armas.balas, n = Math.min(p.quedan, KB.porGolpe[0] + (azar(Math.round(C.reloj * 60), p.quedan) < 0.5 ? 1 : 0));
      for (let k = 0; k < n; k++) {
        p.quedan--;
        const [lx, ly] = LUGAR_BALAS[p.quedan];
        C.sueltos.push({ x: p.x0Mundo + (p.px + lx + 5.5) * PASO(), y: p.yPiso, dir: -p.sentido, variante: 'bala', demora: k * 0.2, mueble: true, hw: 4, hh: 3.5, vida: 999, lento: KB.lento, alto: Math.max(0, p.yBolas - ly * PASO() - p.yPiso) });
      }
      p.estado = p.quedan > 0 ? 'quieta' : 'vacia';
      continue;
    }
    // (🛑 Cada bulto a su tiempo: juntos parecía armado. Hasta soltarse sigue temblando: ver `actualizarCaidas`.)
    if (p.tipo === 'plataforma') { p.estado = 'espera'; p.espera = azar(Math.round(p.x), p.etapa + 1) * CONFIG.caidas.plataforma.demora; continue; }
    const dir = p.atras ? 1 : -1;
    // El baúl grande sale él mismo, y deja el rincón libre.
    if (p.tipo === 'baul') {
      p.estado = 'suelto';
      C.sueltos.push({ x: p.x + dir * 2, y: (p.yTope + p.yBase) / 2, dir, variante: 3, demora: 0, mueble: true, hw: 11, hh: 5, vida: 3, lento: 0.8, lona: p.lona });
      continue;
    }
    // 🚂 La rueda del freno sale rodando de canto; el barril de agua se vuelca y rueda vacío (ver `caboose`).
    if (p.tipo === 'rueda') {
      p.estado = 'suelto';
      // (🔁 Por su fila, la del cajón, derecho; no baja al pasillo *(Santi: "no quiero que la rueda vaya al pasillo, sino
      // que avance por dónde estaba cuando está apoyada al cajón")*. Hasta pasar el cajón no choca con él.)
      C.sueltos.push({ x: p.x, y: p.yBase - 4, dir, variante: 7, demora: 0, hw: 7, hh: 4, vida: 1, lento: 1.1, porSuFila: true, salida: dir > 0 ? p.cajonX2 + 7 : null });
      continue;
    }
    if (p.tipo === 'barrilAgua') {
      p.estado = 'suelto';
      C.sueltos.push({ x: p.x, y: p.yBase - 3, dir, variante: 6, demora: 0, mueble: true, hw: 9, hh: 5, vida: 4, lento: 0.9, contenido: 2, haciaPasillo: p.dy, agua: { clave: p.clave, baldeX: p.baldeX, baldeY: p.yBase + 2, celdas: p.celdas } });
      continue;
    }
    // 🥩 El hielo del refrigerado: salen dos barras patinando, una detrás de la otra, hasta que se acaban (ver `refri`).
    if (p.tipo === 'hielo') {
      const n = Math.min(p.quedan, 2);
      for (let k = 0; k < n; k++) C.sueltos.push({ x: p.sx + dir * k * 3, y: p.sy + k * 2, dir, variante: 9, demora: 0.15 + k * 0.22, hw: 6, hh: 3, vida: 1, lento: 1.15 });
      p.quedan -= n; p.estado = p.quedan > 0 ? 'quieta' : 'suelto';
      continue;
    }
    // 🏪 Los rollos de tela: se caen de la estantería al piso, delante, y salen rodando por el pasillo (ver `almacen`).
    if (p.tipo === 'telas') {
      for (const q of p.rollos) {
        if (!q.cae) continue;
        C.sueltos.push({ x: q.x, y: p.yPiso, dir: -p.sentido, variante: 8, demora: q.demora, mueble: true, hw: 4, hh: 4, vida: 3, lento: 0.85, color: q.color, alto: q.alto });
      }
      p.rollos = p.rollos.filter((q) => !q.cae);
      p.estado = p.rollos.length ? 'quieta' : 'suelto';
      continue;
    }
    // 🛢️ Los barriles: los que se vuelcan salen rodando cada uno a su tiempo; los demás se quedan parados.
    if (p.tipo === 'barriles') {
      for (const b of p.barriles) {
        if (!b.cae) continue;
        C.sueltos.push({ x: p.x + b.dx, y: p.yBase - 3, dir, variante: 6, demora: b.demora, mueble: true, hw: b.grande ? 7.5 : 6, hh: b.grande ? 5 : 4, vida: b.grande ? 4 : 3, lento: 0.9, contenido: b.contenido, haciaPasillo: p.dy, grande: !!b.grande });
      }
      p.barriles = p.barriles.filter((b) => !b.cae);
      p.estado = p.barriles.length ? 'quieta' : 'suelto';
      continue;
    }
    // 📦 La pila de munición: las tres cajas salen deslizándose, raspando el piso, una detrás de la otra.
    if (p.tipo === 'municion') {
      p.estado = 'suelto';
      for (let k = 0; k < 3; k++) C.sueltos.push({ x: p.x, y: (p.yTope + p.yBase) / 2 + (k - 1) * 3, dir, variante: 5, demora: k * 0.14, mueble: true, hw: (p.cw * PASO()) / 2, hh: 4, vida: 2, lento: 0.85, ancho: p.cw });
      continue;
    }
    // 🛒 El carro de correo sale rodando él mismo, y deja su lugar.
    if (p.tipo === 'carro') {
      p.estado = 'suelto';
      // (Aguanta cinco tiros *(Santi: "haría que los carritos tengan hasta 5 de vida")*.)
      C.sueltos.push({ x: p.x + dir * 2, y: (p.yTope + p.yBase) / 2, dir, variante: 4, demora: 0, mueble: true, hw: p.hw, hh: 6, vida: 5, lento: 0.9, ancho: p.ancho, hondo: p.hondo });
      continue;
    }
    p.estado = 'quieta';
    p.arriba.forEach((v, i) => C.sueltos.push({ x: p.x + dir * (6 + i * 10), y: (p.yTope + p.yBase) / 2, dir, variante: v.variante, demora: i * 0.12 }));
    // 🛏️ En la pirámide del dormitorio salen todas (no hay baúl abajo) y el rincón queda libre *(Santi: "hay una valija que
    // nunca se mueve, que queda en la puerta. Ponela en movimiento como las otras")*.
    if (p.tipo === 'valijas') p.estado = 'suelto';
    p.arriba = [];
  }
}

/**
 * 🧳 UN SACUDÓN MUEVE LO TIRADO *(Santi: "que pase a formar parte del suelo (para no molestar) pero que estando en el
 * suelo se mueva con el movimiento del tren")*: no choca con nadie, pero se desliza para el lado contrario al tirón
 * (frena: hacia la locomotora) y se para contra lo que tenga delante. `golpe`: 'frenazo', 'arrancon' o 'tiron'.
 */
export function empujarCaidas(C, sentido, golpe) {
  const v = CONFIG.caidas.empujon[golpe] || 0;
  // (📦 `quieto`: los cajones de la torre, que pesan y chocan: un sacudón no los mueve, y no se te vienen encima.)
  for (const o of C.objetos) if (o.estado === 'piso' && !o.fijo && !o.quieto) o.vx = -sentido * v * (0.8 + 0.4 * azar(Math.round(o.xRepisa), Math.round(o.x)));
}

/** El cuerpo de lo tirado, para las balas (pegado al piso, del ancho de lo que es). */
const cuerpo = (o) => ({ x: o.x, y: o.yPiso - 3, hw: o.hw, hh: 3 });

/**
 * 🧳 UNA BALA QUE PASA POR ENCIMA DE ALGO TIRADO LE PEGA Y LO ROMPE *(Santi: "si un disparo o dinamita va ahí que le
 * pegue y lo rompa")*. Cualquier bala, tuya o de un guardia: es una cosa en el piso, no un problema que el juego te
 * pone a vos. Devuelve lo que rompió (o null).
 */
export function romperConBala(C, x, y) {
  for (const o of C.objetos) {
    // (🚂 La rueda del freno es de fierro: un tiro no le hace nada.)
    if (o.estado !== 'piso' || o.fijo || o.aguantaBalas) continue;
    const b = cuerpo(o);
    if (Math.abs(x - b.x) <= b.hw && Math.abs(y - b.y) <= b.hh) { o.estado = 'roto'; o.vx = 0; return o; }
  }
  return null;
}

/** Y la dinamita, todo lo tirado que agarre la onda. Devuelve cuántas cosas rompió. */
export function romperEnRadio(C, x, y, radio) {
  let n = 0;
  for (const o of C.objetos) {
    if (o.estado !== 'piso' || o.fijo || Math.hypot(o.x - x, o.yPiso - 3 - y) > radio) continue;
    o.estado = 'roto'; o.vx = 0; n++;
  }
  return n;
}

/** Avanza las caídas. Cuando algo llega al piso deja un impacto en `C.impactos` (la escena hace el daño). */
export function actualizarCaidas(C, dt, map) {
  for (const p of C.pilas) if (p.estado === 'espera' && (p.espera -= dt) <= 0) soltarBulto(C, p);
  const K = CONFIG.caidas;
  armarPendientes(C);
  actualizarCorrales(C, dt);
  actualizarArmas(C, dt);
  actualizarCarbon(C, dt);
  C.reloj = (C.reloj || 0) + dt;
  for (const o of C.objetos) {
    if (o.estado === 'aviso') o.t += dt;
    if (o.tambalea > 0) o.tambalea = Math.max(0, o.tambalea - dt);
    if (o.estado !== 'cae') continue;
    o.t += dt;
    // 🥃 Las botellas caen escalonadas (`botellasDemora`): pegan cuando llegan las primeras, y el tramo queda en el
    // piso cuando llegó la última.
    if (o.tipo === 'botellas') {
      if (!o.pego && o.t >= K.caeDura) { o.pego = true; C.impactos.push({ ...zonaDe(o), peso: o.peso, x: o.x, y: o.yPiso, tipo: o.tipo }); }
      if (o.t >= K.caeDura + K.botellasDemora) o.estado = 'piso';
      continue;
    }
    if (o.t >= (o.dura || K.caeDura)) {
      // (🫗 Lo de loza —la jarra y la palangana del lavatorio— se rompe al pegar en el piso.)
      o.estado = o.rompeAlCaer ? 'roto' : 'piso';
      // (📦 La bolsa de harina del cerrado revienta: la harina por el piso y la nube.)
      if (o.harina) reventarBolsa(C, o);
      // (🥃 El cajón de whisky del almacén se rompe: el charco que moja la madera.)
      if (o.whisky) C.charcos.push({ x: o.xRepisa + o.dir * (o.correA ?? o.corre ?? K.corre), y: o.yPiso + 1, grande: false, whisky: true, nace: C.reloj || 0 });
      o.x = o.xRepisa + o.dir * (o.correA ?? o.corre ?? K.corre);
      C.impactos.push({ ...zonaDe(o), peso: o.peso, x: o.x, y: o.yPiso, tipo: o.tipo });
      // (🚂 Cayó la última bolsa de la torre: su lugar queda libre, se puede pasar.)
      if (o.libera && map) liberar(o, map);
      // (🥩 La res que se descolgó deja su casilla libre: se ve y se pasa por ahí.)
      if (o.celda && map && map.grid[o.celda[0]]) map.grid[o.celda[0]][o.celda[1]] = '.';
      // 🐛 Si cayó sobre un asiento, rebota al piso (lo que cae en su lugar, como las botellas o la araña, no): al hueco libre más cercano (primero para el lado del golpe). Arriba
      // del asiento lo tapaba el respaldo, y en el piso se ordena con la gente por donde apoya.
      if (map && !o.fijo) for (let d = 0; d <= 24; d += 2) {
        const libre = [o.x + o.dir * d, o.x - o.dir * d].find((x) => !map.isSolidAt(x - o.hw, o.yPiso - 3) && !map.isSolidAt(x + o.hw, o.yPiso - 3));
        if (libre !== undefined) { o.x = libre; break; }
      }
    }
  }
  for (const p of C.pilas) if (p.estado === 'aviso') p.t += dt;
  for (const o of C.objetos) if (o.deslizando) deslizarVajilla(o, dt);
  // Lo tirado que un sacudón empujó: se desliza y el piso lo va frenando; contra un asiento, se para.
  const roce = CONFIG.caidas.roceSuelo;
  for (const o of C.objetos) {
    if (o.estado !== 'piso' || !o.vx) continue;
    const dx = o.vx * dt, s = Math.sign(o.vx);
    if (map && map.isSolidAt(o.x + dx + s * o.hw, o.yPiso - 3)) o.vx = 0;
    else o.x += dx;
    const v = Math.abs(o.vx) - roce * dt;
    o.vx = v > 0 ? s * v : 0;
  }
}

/** 🚂 Uno menos de la torre; si era el último, su lugar queda libre (se puede pasar). */
function liberar(o, map) {
  if (--o.libera.faltan !== 0) return;
  const [c0, c1, f0, f1, cs] = o.libera.celdas;
  for (let f = f0; f <= f1; f++) for (let c = c0; c <= c1; c++) if (map.grid[f] && map.grid[f][cs + c] === 'C') map.grid[f][cs + c] = '.';
}

/** Donde pega (en el mundo): debajo de la repisa, corrido para el lado del golpe. */
function zonaDe(o) {
  const K = CONFIG.caidas, x = o.xRepisa + o.dir * (o.correA ?? o.corre ?? K.corre);
  const [arriba, abajo] = o.zonaY || [K.alcance, 4];
  return { x0: x - o.hw - 2, x1: x + o.hw + 2, y0: o.yPiso - arriba, y1: o.yPiso + abajo };
}

/**
 * LAS ZONAS DE PELIGRO de lo que está por pasar (para los guardias): donde va a caer algo, y el pasillo por donde va
 * a salir lo de una pila. `sentido` de la pila: para dónde sale.
 */
export function zonasDePeligro(C, S) {
  const z = [];
  // (`clave`: para que cada guardia lo lea una sola vez; `desde`: de dónde viene, para saber si lo está mirando. Ver
  // systems/peligro.js.)
  // (Lo que no lastima —un sombrero, un rifle— no es peligro para nadie.)
  for (const o of C.objetos) if ((o.estado === 'aviso' || o.estado === 'cae') && o.peso !== 'nada') z.push({ ...zonaDe(o), clave: o, peso: o.peso, desde: { x: o.xRepisa, y: o.yRepisa } });
  // (⛏️ El montículo que se corre: donde va a llegar.)
  for (const q of C.montones || []) {
    const m = q.m;
    if (m.estado !== 'aviso' && m.estado !== 'espera') continue;
    z.push({ x0: q.w.x + m.hacia * S, x1: q.w.x + (m.hacia + m.an) * S, y0: m.f * S, y1: (m.f + m.filas) * S, clave: m, peso: 'medio', desde: { x: q.w.x + (m.c + m.an / 2) * S, y: (m.f + 1) * S } });
  }
  // (🧨 El barril que se va a rajar sale rodando por su fila.)
  for (const q of C.porRajar || []) {
    const c = q.c, d = q.dir, largo = CONFIG.caidas.pasilloLargo;
    z.push({ x0: d > 0 ? c.x : c.x - largo, x1: d > 0 ? c.x + largo : c.x, y0: c.y - 10, y1: c.y + 10, pasillo: true, clave: q, desde: { x: c.x, y: c.y } });
  }
  // (🐂 La tropilla del corral que va a ceder sale por el pasillo.)
  for (const k of C.corrales || []) {
    if (k.estado !== 'aviso' && k.estado !== 'espera') continue;
    const d = -k.sentido, largo = CONFIG.caidas.pasilloLargo, x = k.e.sx;
    z.push({ x0: d > 0 ? x : x - largo, x1: d > 0 ? x + largo : x, y0: 4 * S - 2, y1: 6 * S + 2, pasillo: true, clave: k, desde: { x, y: k.co.bebe.y } });
  }
  for (const p of C.pilas) {
    if (p.estado !== 'aviso') continue;
    // (🛑 Lo de la plataforma sale por la fila de su bulto, no por el pasillo.)
    if (p.tipo === 'plataforma') {
      const d = -p.sentido, largo = CONFIG.caidas.pasilloLargo;
      z.push({ x0: d > 0 ? p.x : p.x - largo, x1: d > 0 ? p.x + largo : p.x, y0: p.b.f * S - 2, y1: (p.b.f + 2) * S + 2, pasillo: true, clave: p, desde: { x: p.x, y: p.yBase } });
      continue;
    }
    // (🏪 Los rollos de tela salen para el lado contrario al golpe, desde delante de su estantería.)
    // (🧨 Las balas de cañón, igual.)
    const telas = p.tipo === 'telas' || p.tipo === 'balas', dir = telas ? -p.sentido : p.atras ? 1 : -1, largo = CONFIG.caidas.pasilloLargo;
    z.push({ x0: dir > 0 ? p.x : p.x - largo, x1: dir > 0 ? p.x + largo : p.x, y0: (telas ? 3 : 4) * S - 2, y1: 6 * S + 2, pasillo: true, clave: p, desde: { x: p.x, y: p.yBase } });
  }
  return z;
}

// --------------------------------------------------------------------------------------------------------- dibujo

/** El pintor de cada cosa: puntos de la paleta, a la luz del lugar (como la gente). */
function pintor(ctx, ox, oy, luz) {
  const P = PASO();
  return (x, y, w, h, i) => {
    ctx.fillStyle = PALETA[i === 0 ? 0 : sombrear(i, luz)];
    ctx.fillRect((ox + x) * P, (oy + y) * P, w * P, h * P);
  };
}

/**
 * 🐛 PINTAR TAPANDO EL BORDE DE LA GENTE *(Santi: "la valija debería taparme los pies, pero no dejar el borde negro
 * 1x1")*: el borde fino de la gente se pone al final, encima de todo, salvo donde algo que está delante lo tapa
 * (`taparGente`, engine/estiloNuevo.js). Pintado directo, la valija tapaba los pies pero el borde quedaba encima. Ahora
 * se pinta en un lienzo (de `w`×`h` puntos, con lugar alrededor para el polvo) y se estampa como las puertas.
 */
let lienzo = null;
export function pintarTapando(ctx, ox, oy, w, h, luz, pintar) {
  const P = PASO(), M = 6;
  if (!lienzo) lienzo = document.createElement('canvas');
  lienzo.width = w + 2 * M; lienzo.height = h + 2 * M;
  const c = lienzo.getContext('2d');
  pintar((x, y, ww, hh, i) => { c.fillStyle = PALETA[i === 0 ? 0 : sombrear(i, luz)]; c.fillRect(x + M, y + M, ww, hh); });
  const X = (ox - M) * P, Y = (oy - M) * P, W = lienzo.width * P, H = lienzo.height * P;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(lienzo, X, Y, W, H);
  estiloNuevo.taparGente(ctx, lienzo, X, Y, W, H);
}

/**
 * LAS SOMBRAS EN EL PISO (van con el piso, debajo de todo): mientras algo está por caer, su sombra crece donde va a
 * pegar (un punteado que se va llenando), y es lo que avisa dónde no hay que estar.
 */
export function dibujarSombrasDeCaidas(r, C, corrido, dia = true) {
  const K = CONFIG.caidas, P = PASO(), ctx = r.ctx;
  dibujarRegueros(r, C, corrido);
  dibujarCarbonSuelto(r, C, corrido, dia);
  for (const o of C.objetos) {
    // 🥃 La araña no tiene la sombra de aviso: la avisa su propia sombra (o su luz) temblando, ver `dibujarLuzDeArana`.
    if (o.tipo === 'arana') { if (o.estado === 'repisa' || o.estado === 'aviso' || (o.estado === 'cae' && o.t < 0)) corrido(o.x, () => dibujarLuzDeArana(r, o, dia))(); continue; }
    // 🥃 Las botellas tampoco *(Santi: "no deberían tener sombras al caer como la araña")*: las avisa su tambaleo.
    // (🪜 Ni la escalera del almacén: la avisa su balanceo.)
    if (o.tipo === 'botellas' || o.tipo === 'escalera') continue;
    // (🎩 Lo que no lastima —sombreros, cartucheras, rifles— tampoco avisa.)
    if (o.peso === 'nada') continue;
    if (o.estado !== 'aviso' && o.estado !== 'cae') continue;
    const f = o.estado === 'cae' ? 1 : Math.min(1, o.t / K.aviso);
    const z = zonaDe(o);
    corrido((z.x0 + z.x1) / 2, () => {
      const cx = Math.round((z.x0 + z.x1) / 2 / P), cy = Math.round(o.yPiso / P);
      const rw = Math.max(2, Math.round((o.hw / P) * (0.4 + 0.6 * f))), rh = Math.max(1, Math.round(3 * (0.4 + 0.6 * f)));
      // (🔁 De la madera oscura del piso, punteada, y llena sólo en el centro al final: negra y llena parecía un
      // agujero en el piso.)
      ctx.fillStyle = PALETA[32];
      for (let y = -rh; y <= rh; y++) for (let x = -rw; x <= rw; x++) {
        const d = (x / rw) ** 2 + (y / rh) ** 2;
        if (d > 1) continue;
        const lleno = (x + y) % 2 === 0 ? d < 0.4 + 0.6 * f : f > 0.7 && d < 0.35;
        if (lleno) ctx.fillRect((cx + x) * P, (cy + y) * P, P, P);
      }
    })();
  }
}

/**
 * LO QUE SE ORDENA CON LA GENTE (`{ base, draw }`): lo que está en la repisa (contra la pared del fondo: detrás de
 * todos), lo que cae, lo que quedó tirado y las pilas.
 */
export function cosasDeCaidas(r, C, corrido) {
  const K = CONFIG.caidas, out = [];
  for (const o of C.objetos) {
    // (⛏️ Lo que quedó debajo de un montículo ya no está.)
    if (o.estado === 'enterrado') continue;
    // En la repisa, contra la pared del fondo: detrás de todos. Cayendo y tirado, delante de los asientos del fondo
    // (cae sobre ellos), que terminan dos filas más abajo.
    const delante = o.yPared + 2 * CONFIG.tileSize + 0.02;
    let x = o.xRepisa, y = o.yRepisa, base = o.yPared, frame = 'arriba';
    if (o.estado === 'aviso') {
      // Se tambalea (un punto, de un lado al otro) y se va corriendo al borde.
      const f = Math.min(1, o.t / K.aviso);
      x += o.dir * f * 2 * PASO() + (Math.floor(o.t * 14) % 2 ? PASO() : 0);
    } else if (o.estado === 'cae' && o.t < 0) {
      // Todavía no se largó: sigue tambaleándose en su lugar.
      x += o.dir * 2 * PASO() + (Math.floor(o.t * 14) % 2 ? PASO() : 0);
    } else if (o.estado === 'cae') {
      const f = Math.min(1, o.t / (o.dura || K.caeDura)), corre = o.correA ?? o.corre ?? K.corre;
      // (El cajón de la pila se va de costado primero y después cae: la mitad del camino, antes.)
      // (🚂 `diagonal`: la bolsa de la torre se va para el costado mientras cae, parejo: la torre se viene abajo.)
      x += o.dir * corre * (o.corre && !o.diagonal ? Math.min(1, f * 2) : f);
      y = o.yRepisa + (o.yPiso - o.yRepisa) * f * f;
      base = delante;
    } else if (o.estado === 'piso' || o.estado === 'roto') {
      // 🐛 Tirado, se ordena por donde apoya, como cualquiera *(Santi: "la valija se pone por delante")*: delante de
      // todos, te tapaba aunque pasaras más cerca de la pantalla.
      x = o.x; y = o.yPiso; base = o.yPiso; frame = o.estado;
    }
    // (🥃 Las botellas y la araña tienen su propio dibujo: ver `dibujarBotellas` y `dibujarArana`.)
    if (o.tipo === 'botellas') { out.push({ base: o.estado === 'repisa' || o.estado === 'aviso' ? o.yPared : o.yPiso, draw: corrido(o.xRepisa, () => dibujarBotellas(r, o)) }); continue; }
    // (🪜 La escalera del almacén, delante de su estantería: parada, cayendo y tirada en el piso. Ver `dibujarEscalera`.)
    if (o.tipo === 'escalera') { out.push({ base: o.yPared, draw: corrido(o.xRepisa, () => dibujarEscalera(r, o)) }); continue; }
    // (🥩 La res y el gancho vacío del refrigerado: lo que queda colgado detrás, y lo que cae. Ver `dibujarRes`.)
    if (o.tipo === 'mediaRes' || o.tipo === 'ganchoRes') {
      out.push({ base: o.yPared - 0.001, draw: corrido(o.xRepisa, () => dibujarRes(r, o, 'gancho')) });
      out.push({ base: baseDeRes(o), draw: corrido(o.xRepisa, () => dibujarRes(r, o, 'cuerpo')) });
      continue;
    }
    if (o.tipo === 'rifle') { out.push({ base: o.estado === 'piso' ? o.yPiso : o.estado === 'cae' ? delante : o.yPared, draw: corrido(o.xRepisa, () => dibujarRifle(r, o, x, y)) }); continue; }
    if (o.tipo === 'arana') { out.push({ base: o.yPiso + (o.estado === 'piso' ? 0 : 20), draw: corrido(o.xRepisa, () => dibujarArana(r, o, x, y)) }); continue; }
    // (🍽️ La vajilla —de la alacena y de las mesas— tiene un dibujo por pieza: ver `dibujarVajilla`.)
    if (o.tipo === 'vajilla') { out.push({ base, draw: corrido(o.xRepisa, () => dibujarVajilla(r, o, frame, x, y)) }); continue; }
    // (📦 La bolsa de harina de arriba de la pila del cerrado, mientras no se largó: con su sombra.)
    if (frame === 'arriba' && DIBUJOS[o.tipo].apoyada && !(o.estado === 'cae' && o.t >= 0)) frame = 'apoyada';
    // (📦 El cajón de la pila, sobre la pila, se ordena con ella; cayendo y en el piso, como cualquiera.)
    if (o.tipo === 'cajonChico' && (o.estado === 'repisa' || o.estado === 'aviso')) base = o.basePila;
    if (o.tipo === 'cajonChico' && o.estado === 'cae') base = o.yPiso;
    // (🚂 El balde del blindado queda arriba de la torre de bolsas: se ordena con ella, delante.)
    if (o.basePiso && (o.estado === 'piso' || o.estado === 'roto')) base = o.basePiso;
    out.push({ base, draw: corrido(o.xRepisa, () => dibujarCosa(r, o.tipo, frame, x, y, o.variante)) });
  }
  for (const p of C.pilas) {
    if (p.estado === 'suelto') continue;
    out.push({ base: p.yBase, draw: corrido(p.x, () => dibujarPila(r, p)) });
  }
  // 🧨 El fuego que corre por el reguero, ordenado por sus pies.
  for (const t of C.regueros || []) {
    if (!t.prendido) continue;
    for (const q of t.puntos) if (q.arde > 0) out.push({ base: q.y + 2, draw: corrido(q.x, () => dibujarLlama(r, q, C.reloj || 0)) });
  }
  // 📦 La nube de harina de la bolsa reventada (cerrado), delante de la gente que está ahí.
  C.nubes = C.nubes.filter((n) => (C.reloj || 0) - n.nace < NUBE_DURA);
  for (const n of C.nubes) out.push({ base: n.y + 10, draw: corrido(n.x, () => dibujarNube(r, n, C.reloj || 0)) });
  // 🪵 Los estantes y los clavos de la pared (quedan aunque se caiga lo que tenían): detrás de lo que llevan.
  for (const e of C.estantes) out.push({ base: e.yPared - 0.004, draw: corrido(e.x, () => dibujarEstante(r, e)) });
  return out;
}

/** UNA COSA, parada (`arriba`: en la repisa o cayendo) o tirada en el piso, con la base en (x, y) del mundo. */
function dibujarCosa(r, tipo, frame, x, y, variante) {
  const P = PASO();
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(x, Math.max(y, 34)) || 0) : 0;
  const D = DIBUJOS[tipo][frame];
  pintarTapando(r.ctx, Math.round(x / P) - Math.floor(D.w / 2), Math.round(y / P) - D.h, D.w, D.h, luz, (R) => D.pintar(R, variante));
}

/**
 * LOS DIBUJOS, punto por punto. Cada cosa tiene tres: parada (en la repisa, y mientras cae), tirada (en el piso) y rota
 * (de un tiro o de la dinamita: lo que queda). Las valijas son las mismas tres del frenazo (cuero, tapiz, baulito) y el
 * baúl, uno grande con cantoneras.
 */
const DIBUJOS = {
  valija: {
    arriba: { w: 18, h: 16, pintar: (R, v) => valijaParada(R, v) },
    piso: { w: 20, h: 11, pintar: (R, v) => valijaTirada(R, v) },
    // Rota: abierta de par en par, la tapa para un lado y la ropa desparramada (una camisa, un pañuelo, unas medias).
    roto: { w: 26, h: 11, pintar: (R, v) => {
      const [tapa, canto] = [[12, 47], [9, 33], [43, 27]][v];
      R(0, 3, 11, 8, 0); R(1, 4, 9, 6, canto); R(2, 5, 7, 4, 16); R(3, 6, 3, 2, 17); R(6, 7, 2, 1, 15);
      R(12, 2, 10, 7, 0); R(13, 3, 8, 5, tapa); R(13, 7, 8, 1, canto);
      R(23, 6, 3, 3, 0); R(24, 7, 1, 1, 17);
      R(9, 0, 4, 3, 0); R(10, 1, 2, 1, 20);
      R(16, 9, 5, 2, 0); R(17, 9, 3, 1, 9);
    } },
  },
  sombrerera: {
    // La caja redonda de los sombreros: la tapa (vista de arriba, un óvalo claro), la faja de la tapa y el cuerpo de
    // cartón a rayas; tirada, de costado y con la tapa salida al lado.
    arriba: { w: 14, h: 13, pintar: (R, v) => {
      const raya = [[39, 9], [26, 27], [18, 19]][v];
      R(2, 0, 10, 1, 0); R(1, 1, 12, 1, 0); R(0, 2, 14, 10, 0); R(1, 12, 12, 1, 0);
      R(2, 1, 10, 1, 16); R(1, 2, 12, 2, 16); R(1, 2, 12, 1, 17);
      R(1, 4, 12, 2, raya[1]); R(1, 5, 12, 1, raya[0]);
      R(1, 6, 12, 6, 15);
      for (let x = 2; x < 13; x += 3) R(x, 6, 1, 6, raya[1]);
      R(1, 11, 12, 1, 14);
    } },
    piso: { w: 22, h: 10, pintar: (R, v) => {
      const raya = [[39, 9], [26, 27], [18, 19]][v];
      // El cuerpo acostado (un rectángulo con la boca redonda a la izquierda) y la tapa caída al lado.
      R(0, 2, 14, 8, 0); R(1, 1, 12, 1, 0);
      R(1, 2, 12, 7, 15); for (let x = 3; x < 13; x += 3) R(x, 2, 1, 7, raya[1]);
      R(1, 3, 3, 5, 14); R(2, 4, 1, 3, 0);
      R(15, 5, 7, 5, 0); R(16, 6, 5, 2, 16); R(16, 8, 5, 1, raya[1]);
    } },
    // Rota: el cartón aplastado (un óvalo chato, con las rayas torcidas) y el sombrero de paja que llevaba, afuera.
    roto: { w: 22, h: 8, pintar: (R, v) => {
      const raya = [[39, 9], [26, 27], [18, 19]][v];
      R(0, 3, 13, 5, 0); R(1, 4, 11, 3, 15); R(2, 4, 1, 3, raya[1]); R(5, 5, 1, 2, raya[1]); R(9, 4, 1, 2, raya[1]);
      R(1, 4, 4, 1, 16);
      R(14, 3, 8, 4, 0); R(15, 4, 6, 2, 7); R(16, 2, 4, 2, 0); R(17, 3, 2, 1, 6); R(15, 5, 6, 1, 39);
    } },
  },
  canasta: {
    // La canasta de mimbre con su asa; tirada, volcada, con lo que llevaba desparramado (pan y manzanas).
    arriba: { w: 14, h: 14, pintar: (R) => {
      R(3, 0, 8, 1, 0); R(2, 1, 1, 4, 0); R(11, 1, 1, 4, 0); R(3, 1, 8, 1, 5);
      R(0, 4, 14, 10, 0);
      R(1, 5, 12, 2, 4); R(2, 5, 3, 1, 12); R(7, 5, 2, 1, 10);
      R(1, 7, 12, 6, 6);
      for (let y = 7; y < 13; y += 2) for (let x = 1 + (y % 4 === 1 ? 1 : 0); x < 13; x += 2) R(x, y, 1, 1, 5);
      R(1, 12, 12, 1, 4);
    } },
    piso: { w: 22, h: 10, pintar: (R) => {
      R(0, 1, 12, 9, 0); R(1, 2, 10, 7, 6);
      for (let y = 2; y < 9; y += 2) for (let x = 1 + (y % 4 === 0 ? 1 : 0); x < 11; x += 2) R(x, y, 1, 1, 5);
      R(1, 2, 3, 7, 3);
      R(13, 4, 4, 3, 0); R(14, 5, 2, 1, 12);
      R(17, 7, 3, 3, 0); R(18, 8, 1, 1, 10);
      R(13, 8, 3, 2, 0); R(14, 8, 1, 1, 9);
    } },
    // Rota: el mimbre reventado, las varillas sueltas, y lo de adentro por el piso.
    roto: { w: 24, h: 9, pintar: (R) => {
      R(0, 4, 10, 5, 0); R(1, 5, 8, 3, 6); for (let x = 1; x < 9; x += 2) R(x, 5 + (x % 3 ? 1 : 0), 1, 1, 5);
      R(10, 2, 1, 4, 5); R(12, 6, 4, 1, 5); R(3, 2, 5, 1, 5);
      R(13, 3, 4, 3, 0); R(14, 4, 2, 1, 12);
      R(18, 5, 3, 3, 0); R(19, 6, 1, 1, 10);
      R(21, 2, 3, 3, 0); R(22, 3, 1, 1, 9);
    } },
  },
  municionCaja: {
    // 📦 La caja de munición, de tablas, con la tapa, lo pintado en la cara y la manija de soga; rota, las tablas y las
    // balas de bronce desparramadas.
    arriba: { w: 12, h: 9, pintar: (R) => cajaDeMunicion(R) },
    piso: { w: 12, h: 9, pintar: (R) => cajaDeMunicion(R) },
    roto: { w: 20, h: 8, pintar: (R) => {
      R(0, 4, 8, 3, 0); R(1, 5, 6, 1, 4); R(9, 2, 6, 3, 0); R(10, 3, 4, 1, 5); R(4, 1, 2, 3, 0); R(4, 2, 1, 1, 4);
      for (const [bx, by] of [[16, 5], [13, 7], [18, 2], [7, 7], [11, 0]]) { R(bx, by, 2, 1, 7); R(bx + 2, by, 1, 1, 28); }
    } },
  },
  sombrero: {
    // 🎩 El sombrero de fieltro: colgado del ala (el mismo que colgaba del clavo); tirado, de plano, el ala ancha y la copa.
    arriba: { w: 15, h: 7, pintar: (R) => dibujarMapa(R, 0, 0, SOMBRERO_COLGADO, SOMB) },
    piso: { w: 15, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, ['....ooooooo....', '..ooHHHHHHHoo..', '.okkHhhhhhHkko.', '.okkkbbbbbkkko.', '..ookkkkkkkoo..', '....ooooooo....'], SOMB) },
  },
  cinto: {
    // 🔫 La cartuchera: colgada del clavo (la misma de siempre); tirada, el cinto enroscado con las balas y la funda.
    arriba: { w: 12, h: 16, pintar: (R) => dibujarMapa(R, 0, 0, CINTO_COLGADO, CU) },
    piso: { w: 16, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, ['..oooooooo......', '.occyccyccoooo..', 'oco......occcco.', '.occyccyccocccco', '..oooooooo.occo.', '...........oo...'], CU) },
  },
  saca: {
    // 📮 La saca de correo de lona, echada, con la boca atada y la chapita de bronce (la misma de
    // world/estiloNuevo/vagones.js); rota, la lona abierta y las cartas desparramadas.
    arriba: { w: 14, h: 8, pintar: (R) => dibujarMapa(R, 0, 0, SACA, LONA) },
    piso: { w: 14, h: 8, pintar: (R) => dibujarMapa(R, 0, 0, SACA, LONA) },
    roto: { w: 24, h: 9, pintar: (R) => {
      dibujarMapa(R, 0, 1, ['..oooooo..', '.oLLLLLLo.', 'oLCCCCCCko', 'occccccco.', '.oooooooo.'], LONA);
      for (const [cx, cy] of [[11, 2], [15, 5], [19, 1], [13, 7], [21, 6], [17, 3]]) { R(cx, cy, 3, 2, 0); R(cx, cy, 2, 1, 17); }
    } },
  },
  cajonChico: {
    // 📦 El cajón chico de encomiendas, de tablas, con los zunchos de fierro (el mismo de la pila); roto, las tablas
    // astilladas y los paquetes que llevaba.
    arriba: { w: 16, h: 19, pintar: (R) => cajonDeTablas(R, 14, 8, 9) },
    piso: { w: 16, h: 19, pintar: (R) => cajonDeTablas(R, 14, 8, 9) },
    roto: { w: 26, h: 10, pintar: (R) => {
      R(0, 6, 9, 3, 0); R(1, 7, 7, 1, 4); R(10, 4, 7, 3, 0); R(11, 5, 5, 1, 5); R(3, 2, 2, 4, 0); R(3, 3, 1, 2, 4);
      R(17, 7, 3, 2, 0); R(18, 7, 1, 1, 31);
      dibujarMapa(R, 15, 0, PAQUETE.slice(0, 6), PAPEL);
    } },
  },
  baul: {
    // El baúl de viaje: la tapa combada, las tablas, las cantoneras y las dos correas; pesa (mata). Tirado, cae de
    // plano y se le salta la tapa.
    arriba: { w: 20, h: 17, pintar: (R) => {
      R(1, 0, 18, 1, 0); R(0, 1, 20, 16, 0);
      R(1, 1, 18, 5, 12); R(2, 1, 16, 1, 13); R(1, 3, 18, 1, 11);
      R(1, 6, 18, 1, 0);
      R(1, 7, 18, 9, 11); R(1, 10, 18, 1, 47); R(1, 13, 18, 1, 47);
      R(1, 1, 1, 15, 6); R(18, 1, 1, 15, 6); R(1, 7, 18, 1, 6); R(1, 15, 18, 1, 6);
      for (const x of [5, 14]) R(x, 1, 1, 15, 32);
      R(9, 7, 2, 3, 7); R(9, 8, 1, 1, 0);
    } },
    piso: { w: 22, h: 15, pintar: (R) => {
      R(0, 0, 22, 15, 0);
      R(1, 1, 20, 3, 13); R(1, 1, 20, 1, 0); R(2, 2, 18, 1, 12);
      R(1, 5, 20, 9, 11); R(1, 8, 20, 1, 47); R(1, 11, 20, 1, 47);
      R(1, 4, 20, 1, 6); R(1, 13, 20, 1, 6); R(1, 4, 1, 10, 6); R(20, 4, 1, 10, 6);
      for (const x of [6, 15]) R(x, 4, 1, 10, 32);
    } },
    // Roto: la tapa arrancada, las tablas astilladas y las cantoneras sueltas; adentro, la ropa.
    roto: { w: 26, h: 14, pintar: (R) => {
      R(0, 4, 18, 10, 0); R(1, 5, 16, 8, 11); R(2, 6, 14, 5, 16); R(4, 7, 5, 2, 17); R(10, 8, 4, 2, 20);
      R(1, 11, 16, 1, 47); R(1, 5, 1, 8, 6); R(16, 5, 1, 8, 6);
      R(19, 1, 7, 9, 0); R(20, 2, 5, 7, 12); R(20, 4, 5, 1, 11); R(20, 2, 1, 7, 6);
      R(5, 1, 6, 3, 0); R(6, 2, 4, 1, 11);
      R(13, 0, 3, 3, 0); R(14, 1, 1, 1, 6);
    } },
  },
};

/** La valija parada: las mismas tres de entities/rodante.js (`dibujarValija`), sin el polvo ni los saltitos. */
function valijaParada(R, v) {
  if (v === 1) {
    R(1, 3, 16, 13, 0); R(0, 5, 18, 10, 0);
    R(6, 0, 6, 1, 0); R(5, 1, 1, 3, 0); R(12, 1, 1, 3, 0); R(6, 1, 6, 1, 33);
    R(2, 4, 14, 1, 7); R(1, 5, 16, 1, 6);
    R(1, 6, 16, 7, 9);
    for (let y = 7, j = 0; y < 12; y += 2, j++) for (let x = 2 + (j % 2) * 2; x < 16; x += 4) { R(x, y, 1, 1, 10); R(x + 1, y + 1, 1, 1, 28); }
    R(15, 6, 2, 7, 8);
    R(1, 13, 16, 2, 33); R(1, 13, 16, 1, 34);
  } else if (v === 2) {
    R(0, 2, 18, 14, 0); R(1, 1, 16, 1, 0);
    R(1, 2, 16, 4, 43); R(1, 4, 16, 1, 27);
    R(1, 6, 16, 1, 0);
    R(1, 7, 16, 8, 27); R(1, 10, 16, 1, 26); R(1, 13, 16, 1, 26);
    R(1, 2, 1, 13, 6); R(16, 2, 1, 13, 6); R(1, 7, 16, 1, 6);
    R(8, 7, 2, 3, 7); R(8, 8, 1, 1, 0);
  } else {
    R(7, 0, 4, 1, 0); R(6, 1, 1, 2, 0); R(11, 1, 1, 2, 0); R(7, 1, 4, 1, 47);
    R(0, 2, 18, 14, 0);
    R(1, 3, 16, 4, 12); R(1, 3, 16, 1, 13);
    R(1, 7, 16, 1, 47);
    R(1, 8, 16, 7, 11); R(1, 14, 16, 1, 47);
    R(1, 8, 2, 2, 47); R(15, 8, 2, 2, 47); R(1, 13, 2, 2, 47); R(15, 13, 2, 2, 47);
    for (const x of [4, 13]) { R(x, 3, 1, 12, 47); R(x, 10, 1, 2, 7); }
    R(8, 7, 2, 2, 7); R(8, 8, 2, 1, 6);
  }
}

/** La valija tirada: de plano, se ve la cara grande (con las correas o el dibujo) y un canto finito abajo. */
function valijaTirada(R, v) {
  R(0, 0, 20, 11, 0);
  if (v === 1) {
    R(1, 1, 18, 7, 9);
    for (let y = 2, j = 0; y < 7; y += 2, j++) for (let x = 2 + (j % 2) * 2; x < 18; x += 4) { R(x, y, 1, 1, 10); R(x + 1, y + 1, 1, 1, 28); }
    R(1, 1, 1, 7, 7); R(18, 1, 1, 7, 7);
    R(1, 8, 18, 2, 33);
  } else if (v === 2) {
    R(1, 1, 18, 7, 43); R(1, 4, 18, 1, 27);
    R(1, 1, 1, 7, 6); R(18, 1, 1, 7, 6);
    R(1, 8, 18, 2, 27); R(1, 8, 18, 1, 6);
  } else {
    R(1, 1, 18, 7, 12); R(1, 1, 18, 1, 13);
    for (const x of [5, 14]) { R(x, 1, 1, 9, 47); R(x, 4, 1, 1, 7); }
    R(1, 8, 18, 2, 11); R(1, 9, 18, 1, 47);
    R(19, 3, 1, 4, 47);
  }
}

/** LA PILA JUNTO A LA PUERTA: el baúl grande abajo (no se mueve) y, encima, lo que todavía no salió. */
function dibujarPila(r, p) {
  // (🥩 El hielo del refrigerado ya está en el dibujo fijo, en su depósito. 🛑 Y los bultos de la plataforma.)
  if (p.tipo === 'hielo' || p.tipo === 'plataforma') return;
  const P = PASO();
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(p.x, p.yBase - 4) || 0) : 0;
  // 🧨 La pila de balas de cañón: las que quedan, de atrás para adelante, y delante, el frente del marco. En el aviso tiemblan las de arriba.
  if (p.tipo === 'balas') {
    const tb = p.estado === 'aviso' && Math.floor(p.t * 16) % 2 ? 1 : 0, ox = p.px + Math.round(p.x0Mundo / P), oy = Math.round(p.yArr / P) + p.piso - 28;
    pintarTapando(r.ctx, ox, oy, 42, 33, luz, (R) => {
      for (let k = 0; k < p.quedan; k++) { const [lx, ly] = LUGAR_BALAS[k]; dibujarMapa(R, lx + (k >= p.quedan - 2 ? tb : 0), ly, BALA_CANON, COL_BALA); }
      dibujarMapa(R, 0, 28, MARCO_BALAS.frente, COL_MARCO);
    });
    return;
  }
  // En el aviso se sacude contra la puerta.
  const tiembla = p.estado === 'aviso' && Math.floor(p.t * 16) % 2 ? 1 : 0;
  // 🥃 El baúl grande de primera clase, solo.
  if (p.tipo === 'baul') {
    pintarTapando(r.ctx, Math.round(p.x / P) - 15 + tiembla, Math.round(p.yBase / P) - 20, 30, 20, luz, (R) => pintarBaulGrande(p.lona ? deLona(R) : R));
    return;
  }
  // 🛏️ La pirámide de valijas del dormitorio: dos acostadas abajo, una al lado de la otra, y una arriba en el medio (los
  // mismos dibujos de la valija tirada). En el aviso, la de arriba se sacude.
  if (p.tipo === 'valijas') {
    const ox = Math.round(p.x / P) - 20, base = Math.round(p.yBase / P);
    const [arriba, izq, der] = p.arriba;
    if (izq) pintarTapando(r.ctx, ox, base - 11, 20, 11, luz, (R) => valijaTirada(R, izq.variante));
    if (der) pintarTapando(r.ctx, ox + 20, base - 11, 20, 11, luz, (R) => valijaTirada(R, der.variante));
    if (arriba) pintarTapando(r.ctx, ox + 10 + tiembla, base - 19, 20, 11, luz, (R) => valijaTirada(R, arriba.variante));
    return;
  }
  // 🚂 La rueda del freno, apoyada contra el cajón: se mueve un punto con el meneo y en el aviso se sacude. (El barril
  // de agua, mientras está parado, lo dibuja el dibujo fijo, con el agua que se mueve.)
  if (p.tipo === 'rueda') {
    const m = Math.round((estiloNuevo.meneo || 0) * 1.4);
    pintarTapando(r.ctx, Math.round(p.x0 / P) + p.px - 9 + m + tiembla, Math.round(p.yArr / P) + p.py - 9, 19, 19, luz, (R) => pintarRueda(R, 0));
    return;
  }
  if (p.tipo === 'barrilAgua') return;
  // 🏪 Los rollos de tela arriba de la estantería (en el aviso, los que se van a caer se bambolean, cada uno a su ritmo).
  if (p.tipo === 'telas') {
    p.rollos.forEach((q, i) => {
      const bam = p.estado === 'aviso' && q.cae && Math.floor(p.t * (11 + i * 4)) % 2 ? (i % 2 ? 1 : -1) : 0;
      pintarTapando(r.ctx, Math.round(p.x0 / P) + q.px + bam, Math.round(p.yArr / P) + p.piso - 16, 10, 16, luz, (R) => pintarRolloTela(R, 0, q.color, 6));
    });
    return;
  }
  // 🛢️ Los barriles parados (en el aviso, cada uno se bambolea a su ritmo).
  if (p.tipo === 'barriles') {
    p.barriles.forEach((b, i) => {
      const bam = p.estado === 'aviso' && Math.floor(p.t * (12 + i * 5)) % 2 ? (i % 2 ? 1 : -1) : 0;
      const an = b.grande ? 20 : 16, alto = b.grande ? BARRIL_PARADO_G.length : BARRIL_PARADO.length;
      pintarTapando(r.ctx, Math.round((p.x + b.dx) / P) - an / 2 + bam, Math.round(p.yBase / P) - alto, an, alto, luz, (R) => pintarBarril(R, 'parado', 0, b.contenido, false, b.grande));
    });
    return;
  }
  // 📦 La pila de munición, esperando (en el aviso se sacude).
  if (p.tipo === 'municion') {
    pintarTapando(r.ctx, Math.round(p.x / P) - Math.round((2 * p.cw + 1) / 2) - 1 + tiembla, Math.round(p.yBase / P) - 26, 2 * p.cw + 3, 26, luz, (R) => pintarPilaMunicion(R, p.cw));
    return;
  }
  // 🛒 El carro de correo, esperando en su lugar (en el aviso se sacude sobre sus ruedas).
  if (p.tipo === 'carro') {
    const L = medidasCarro(p.ancho, p.hondo);
    pintarTapando(r.ctx, Math.round(p.x / P) - Math.round(L.w / 2) + tiembla, Math.round(p.yBase / P) - L.h, L.w, L.h, luz, (R) => pintarCarro(R, p.ancho, p.hondo, 0, p.semilla));
    return;
  }
  const ox = Math.round(p.x / P) - 11, base = Math.round(p.yBase / P) - 2;
  pintarTapando(r.ctx, ox + 1, base - 17, 20, 17, luz, (R) => DIBUJOS.baul.arriba.pintar(R));
  p.arriba.forEach((v, i) => {
    pintarTapando(r.ctx, ox + 2 + (i ? tiembla : -tiembla), base - 17 - 13 - i * 12, 18, 16, luz, (R) => valijaParada(R, v.variante));
  });
}

/**
 * 🥃 EL BAÚL GRANDE DE PRIMERA CLASE, de viaje, para un mes: la tapa combada en dos tonos de cuero, la costura de la
 * tapa, las tablas, las cantoneras de bronce, dos correas con su hebilla y la cerradura. (También lo usa el que sale
 * deslizándose: entities/rodante.js.)
 */
export function pintarBaulGrande(R) {
  R(1, 0, 28, 1, 0); R(0, 1, 30, 19, 0);
  R(1, 1, 28, 6, 12); R(2, 1, 26, 1, 13); R(1, 4, 28, 1, 11);
  R(1, 7, 28, 1, 0);
  R(1, 8, 28, 11, 11); R(1, 11, 28, 1, 47); R(1, 15, 28, 1, 47); R(1, 18, 28, 1, 47);
  for (const [x, y] of [[1, 1], [27, 1], [1, 16], [27, 16]]) { R(x, y, 2, 3, 6); R(x, y, 1, 1, 7); }
  R(1, 7, 28, 1, 6);
  for (const x of [8, 20]) { R(x, 1, 2, 18, 32); R(x, 9, 2, 2, 7); R(x, 10, 1, 1, 0); }
  R(14, 7, 2, 4, 7); R(14, 9, 1, 1, 0);
}

/**
 * 🥃 LAS BOTELLAS DEL ESTANTE, en su tramo: las mismas botellas y copas que dibujaba el estante (el dibujo fijo ahora
 * deja sólo las repisas, ver world/estiloNuevo/vagones.js). En el aviso tintinean (una sí y una no, de a un punto);
 * cayendo, cinco botellas en el aire; en el piso, el charco de licor y los vidrios, con un pico entero.
 */
function dibujarBotellas(r, o) {
  const P = PASO(), K = CONFIG.caidas;
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(o.x, o.yPiso) || 0) : 0;
  const ox = Math.round(o.x0 / P), oy = Math.round(o.yArr / P);
  const R = pintor(r.ctx, ox, oy, luz);
  const cx = Math.round(o.x / P), py = Math.round(o.yPiso / P), ancho = Math.round(o.hw / P);
  const Q = pintor(r.ctx, 0, 0, luz);
  if (o.estado === 'repisa' || o.estado === 'aviso' || o.estado === 'cae') {
    /**
     * 🔁 CADA BOTELLA, LA SUYA *(Santi: "por más de que caigan juntas dentro de un mismo grupo deberían caer unas antes y
     * otras después… deberían vibrar o tambalearse en la estantería antes de caer")*: en el aviso, cada una se
     * tambalea a su compás (se corre un punto para un lado y para el otro, y salta), cada vez más; en el golpe, cada una
     * se larga a su tiempo (`botellasDemora`), cae derecho desde su lugar y, al llegar al piso, se hace vidrios.
     */
    const COLORES = [27, 5, 22, 26, 10, 7];
    const fuerza = o.estado === 'aviso' ? Math.min(1, o.t / K.aviso) : 1;
    for (const ry of o.filas) {
      for (let bx = o.ex + 2, n = 0; bx < o.pb - 1; bx += 4 + (n % 3 === 1 ? 2 : 0), n++) {
        if (bx < o.pa) continue;
        const copa = n % 5 === 3;
        const col = COLORES[(n * 7 + ry) % COLORES.length], alto = copa ? 4 : 7 + (n % 2) * 2;
        const demora = azar(n * 13 + ry, Math.round(o.x)) * K.botellasDemora;
        let dx = 0, dy = 0;
        if (o.estado === 'aviso' || (o.estado === 'cae' && o.t < demora)) {
          const fase = Math.floor((o.estado === 'cae' ? K.aviso + o.t : o.t) * (12 + (n % 4) * 3) + n);
          if (fuerza > 0.25) dx = fase % 4 === 0 ? 1 : fase % 4 === 2 ? -1 : 0;
          if (fuerza > 0.6 && fase % 3 === 0) dy = -1;
        } else if (o.estado === 'cae') {
          const f = Math.min(1, (o.t - demora) / K.caeDura), alFondo = py - (oy + ry);
          if (f >= 1) {
            // Llegó: vidrios en el piso, donde cayó.
            const gx = ox + bx;
            Q(gx - 1, py, 1, 1, 22); Q(gx + 1, py - 1, 1, 1, 30); Q(gx + 2, py + 1, 1, 1, col); Q(gx, py + 1, 1, 1, 4);
            continue;
          }
          dy = Math.round(alFondo * f * f);
          /**
           * 🔁 CAYENDO, SE DA VUELTA *(Santi: "las botellas al caer deberían cambiar su dibujo y hacer como que se dan
           * vuelta, porque ahora parece que caen con la tapa apuntando hacia arriba")*: cada una gira a su manera (para
           * un lado o para el otro, de media vuelta a vuelta y media en toda la caída), en los 8 dibujos de
           * `BOTELLA_GIRA`. La copa, de boca para arriba o para abajo.
           */
          const gira = (0.5 + azar(n * 7 + ry, Math.round(o.x) + 3)) * (azar(Math.round(o.x), n + ry) < 0.5 ? -1 : 1);
          const cuadro = (((Math.round(f * gira * 8)) % 8) + 8) % 8;
          const cx0 = bx + 1, cy0 = ry - Math.round(alto / 2) + dy;
          if (copa) {
            const boca = cuadro >= 2 && cuadro <= 5;
            R(bx, cy0 - 2, 3, 4, 0); R(bx + 1, boca ? cy0 - 2 : cy0 - 1, 1, 3, 22);
            continue;
          }
          const mapa = BOTELLA_GIRA[cuadro];
          const mx = cx0 - Math.floor(mapa[0].length / 2), my = cy0 - Math.floor(mapa.length / 2);
          mapa.forEach((fila, j) => { for (let q = 0; q < fila.length; q++) if (fila[q] !== '.') R(mx + q, my + j, 1, 1, fila[q] === 'c' ? col : fila[q] === 'h' ? 30 : 0); });
          continue;
        }
        const x = bx + dx, top = ry - alto + dy;
        if (copa) { R(x, top, 3, 4, 0); R(x + 1, top + 1, 1, 3, 22); continue; }
        R(x, top, 3, alto, 0); R(x + 1, top - 2, 1, 2, 0);
        R(x + 1, top + 1, 1, alto - 1, col); R(x + 1, top + 2, 1, 1, 30);
      }
    }
    return;
  }
  // En el piso: el charco (un óvalo de licor, con su brillo) y los vidrios desparramados; un pico de botella entero.
  for (let y = -2; y <= 2; y++) for (let x = -ancho; x <= ancho; x++) {
    if ((x / ancho) ** 2 + (y / 2.5) ** 2 > 1) continue;
    Q(cx + x, py + y, 1, 1, y === -1 && x % 3 === 0 ? 6 : 4);
  }
  for (let k = 0; k < 9; k++) {
    const gx = cx - ancho + Math.floor(azar(k, Math.round(o.x)) * 2 * ancho), gy = py - 3 + Math.floor(azar(Math.round(o.x), k) * 7);
    Q(gx, gy, 1, 1, k % 3 ? 22 : 30);
  }
  Q(cx + 2, py - 1, 4, 2, 0); Q(cx + 3, py - 1, 2, 1, 27);
}

/**
 * 🥃 LO QUE SE VE DE LA ARAÑA MIENTRAS CUELGA *(Santi: "las arañas no se deberían ver. Me gustaría que de día se sepa
 * por una sombra y que de noche iluminen. Se sabrá si algo está por caer por cómo tambalea esa luz o sombra")*: de
 * día, su sombra sobre la alfombra (un óvalo con los seis brazos, oscureciendo lo que pisa); de noche, el charco de luz
 * cálida de sus velas (aclarando, en anillos). Las dos se hamacan con el meneo del tren y, en el aviso, tiemblan fuerte
 * para un lado y para el otro. Al caer se apaga (o se va la sombra): ahí se ve la araña.
 */
function dibujarLuzDeArana(r, o, dia) {
  const P = PASO(), ctx = r.ctx;
  const tiembla = o.estado === 'aviso' ? (Math.floor(o.t * 14) % 2 ? 2 : -2) + Math.round(Math.sin(o.t * 9) * 2) : 0;
  const cx = Math.round(o.x / P) + Math.round((estiloNuevo.meneo || 0) * 2) + tiembla, cy = Math.round(o.yPiso / P);
  ctx.save();
  if (dia) {
    // La sombra: más oscura en el medio (el tronco y la bellota) y punteada hacia los brazos.
    ctx.globalCompositeOperation = 'multiply';
    // (🔁 Más fuerte y más grande: el paso por la paleta se comía la primera, y casi no se veía.)
    ctx.fillStyle = 'rgba(30, 15, 25, 0.6)';
    const rw = 18, rh = 5;
    for (let y = -rh; y <= rh; y++) for (let x = -rw; x <= rw; x++) {
      const d = (x / rw) ** 2 + (y / rh) ** 2;
      if (d > 1) continue;
      if (d < 0.45 || ((x + y) % 2 === 0 && d < 0.85) || (Math.abs(x) % 6 === 0 && (x + y) % 2 === 0)) ctx.fillRect((cx + x) * P, (cy + y) * P, P, P);
    }
  } else {
    // La luz: tres anillos que se suman, más fuerte en el medio.
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255, 170, 90, 0.09)';
    for (const [rw, rh] of [[30, 10], [21, 7], [12, 4]]) {
      for (let y = -rh; y <= rh; y++) for (let x = -rw; x <= rw; x++) {
        if ((x / rw) ** 2 + (y / rh) ** 2 > 1) continue;
        ctx.fillRect((cx + x) * P, (cy + y) * P, P, P);
      }
    }
  }
  ctx.restore();
}

/**
 * 🥃 LA ARAÑA DE BRONCE, cayendo (colgada no se ve: ver `dibujarLuzDeArana`): el brazo, las seis velas en sus platitos,
 * el aro de arriba y los caireles. En el piso, rota sobre la alfombra (el brazo doblado, las velas y los caireles por
 * todos lados).
 */
function dibujarArana(r, o, x, y) {
  const P = PASO(), K = CONFIG.caidas;
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(o.x, o.yPiso) || 0) : 0;
  if (o.estado === 'piso') {
    // Rota sobre la alfombra: el brazo doblado en dos, el tronco suelto, las velas y los caireles desparramados.
    pintarTapando(r.ctx, Math.round(o.x / P) - 17, Math.round(o.yPiso / P) - 11, 34, 12, luz, (R) => {
      R(2, 5, 15, 4, 0); R(3, 6, 13, 2, 6); R(3, 6, 13, 1, 7);
      R(15, 3, 15, 4, 0); R(16, 4, 13, 2, 6); R(16, 4, 13, 1, 7);
      R(12, 7, 7, 4, 0); R(13, 8, 5, 2, 7);
      for (const [cx, cy] of [[4, 4], [9, 4], [20, 2], [26, 2]]) { R(cx - 1, cy, 3, 1, 7); }
      R(1, 1, 1, 3, 17); R(31, 8, 3, 1, 17); R(22, 9, 1, 2, 17); R(7, 10, 3, 1, 17);
      for (const [cx, cy] of [[0, 9], [6, 11], [11, 1], [19, 11], [24, 8], [29, 0], [33, 5], [14, 0]]) R(cx, cy, 1, 1, 22);
    });
    return;
  }
  // Colgada no se ve.
  if (o.estado !== 'cae' || o.t < 0) return;
  const colgada = false, hamaca = 0;
  // (🔁 Más grande, con dos pisos y seis velas: chica, no se entendía qué era.)
  const ox = Math.round(x / P) - 15 + hamaca, oy = Math.round(y / P) - 31;
  pintarTapando(r.ctx, ox, oy, 30, 32, luz, (R) => {
    // La cadena, que sube hasta perderse (el techo no se ve); se inclina con la hamaca.
    if (colgada) for (let k = 0; k < 18; k++) R(14 - Math.round((hamaca * (18 - k)) / 18), k, 2, 1, k % 2 ? 6 : 0);
    R(12, 18, 6, 2, 0); R(13, 18, 4, 1, 7);                                   // la tapa de arriba
    R(8, 20, 14, 2, 0); R(9, 20, 12, 1, 6);                                   // el aro de arriba
    for (const cx of [9, 20]) { R(cx, 17, 1, 3, 17); R(cx, 16, 1, 1, 28); }  // con sus dos velas
    R(13, 22, 4, 7, 0); R(14, 22, 2, 6, 7);                                   // el tronco
    R(0, 26, 30, 3, 0); R(1, 26, 28, 1, 7); R(1, 27, 28, 1, 6);              // el brazo grande
    for (const cx of [2, 7, 12, 17, 22, 27]) { R(cx - 1, 25, 3, 1, 7); R(cx, 21, 1, 4, 17); R(cx, 20, 1, 1, 28); }
    for (const cx of [4, 9, 20, 25]) R(cx, 29, 1, 2, 22);                    // los caireles
    R(14, 29, 2, 2, 6); R(14, 31, 2, 1, 7);                                   // la bellota de abajo
  });
}

/**
 * 🥃 EL BAÚL GRANDE VOLCÁNDOSE, en 8 cuadros por vuelta (de a 45°) *(Santi: "no rueda, sino que se desliza, y eso está
 * mal. No debería ser un barril que ruede pero sí se debería ver el choque de sus lados (rectangulares) que van
 * chocando contra el piso")*. En un lienzo de 36×36 puntos, apoyado en la fila de abajo:
 *  - LOS CUATRO DE PLANO, cada uno dibujado aparte: 0 echado con la tapa arriba (el de siempre, `pintarBaulGrande`),
 *    2 parado sobre una punta (la tapa a la derecha), 4 dado vuelta (la tapa abajo), 6 parado sobre la otra punta (la
 *    tapa a la izquierda).
 *  - LOS CUATRO DE CANTO, a 45°, apoyado en una esquina: cada uno con sus cuatro esquinas puestas a mano (los lados
 *    son diagonales justas, de a un punto), la tapa, las tablas, las dos correas, la cerradura y las cantoneras.
 * Volcándose para adelante (hacia la derecha) va 0, 1, 2… 7; para atrás, al revés. Se queda quieto sólo de plano.
 */
export function pintarBaulRodando(R, cuadro) {
  const c = ((cuadro % 8) + 8) % 8;
  if (c === 0) { pintarBaulGrande((x, y, w, h, i) => R(x + 3, y + 16, w, h, i)); return; }
  if (c === 4) { baulDadoVuelta(R); return; }
  if (c === 2) { baulParado(R, true); return; }
  if (c === 6) { baulParado(R, false); return; }
  // Los de canto: [A, B, C, D] (A–B es el lado de la tapa), la línea de la tapa (A'–B'), las dos correas y la cerradura.
  const CANTO = {
    1: { A: [14, 0], B: [35, 21], C: [21, 35], D: [0, 14], tapa: [[10, 4], [31, 25]], correas: [[[19, 5], [5, 19]], [[30, 16], [16, 30]]], llave: [20, 14] },
    3: { A: [35, 14], B: [14, 35], C: [0, 21], D: [21, 0], tapa: [[31, 10], [10, 31]], correas: [[[19, 30], [5, 16]], [[30, 19], [16, 5]]], llave: [20, 20] },
    5: { A: [21, 35], B: [0, 14], C: [14, 0], D: [35, 21], tapa: [[25, 31], [4, 10]], correas: [[[16, 30], [30, 16]], [[5, 19], [19, 5]]], llave: [14, 20] },
    7: { A: [0, 21], B: [21, 0], C: [35, 14], D: [14, 35], tapa: [[4, 25], [25, 4]], correas: [[[5, 16], [19, 30]], [[16, 5], [30, 19]]], llave: [14, 14] },
  }[c];
  baulDeCanto(R, CANTO);
}

/** Una línea diagonal justa (de a un punto en x y en y), de `a` a `b`. */
function diagonal(R, [x0, y0], [x1, y1], i) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0);
  for (let k = 0; k <= n; k++) R(x0 + sx * k, y0 + sy * k, 1, 1, i);
}

/** El baúl de canto: el cuerpo, la tapa del lado A–B, las tablas, las correas, la cerradura y las cantoneras. */
function baulDeCanto(R, { A, B, C, D, tapa, correas, llave }) {
  const P4 = [A, B, C, D];
  // ¿El punto está adentro (del lado de adentro de los cuatro lados)?
  const lado = (p, q, x, y) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const s = Math.sign(lado(A, B, C[0], C[1]));
  const adentro = (x, y) => P4.every((p, k) => Math.sign(lado(p, P4[(k + 1) % 4], x, y)) !== -s);
  const enTapa = (x, y) => Math.sign(lado(tapa[0], tapa[1], x, y)) !== s;
  for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) {
    if (!adentro(x, y)) continue;
    R(x, y, 1, 1, enTapa(x, y) ? 12 : 11);
  }
  // Las tablas del cuerpo: dos líneas paralelas a la tapa, más adentro.
  const hacia = [Math.sign(D[0] - A[0]), Math.sign(D[1] - A[1])];
  for (const k of [8, 11]) {
    const a = [A[0] + hacia[0] * k, A[1] + hacia[1] * k], b = [B[0] + hacia[0] * k, B[1] + hacia[1] * k];
    diagonal(R, a, b, 47);
  }
  diagonal(R, tapa[0], tapa[1], 0);                                   // la costura de la tapa
  for (const [a, b] of correas) diagonal(R, a, b, 32);                // las correas
  R(llave[0], llave[1], 2, 2, 7); R(llave[0], llave[1] + 1, 1, 1, 0); // la cerradura
  for (const [p, q] of [[A, B], [B, C], [C, D], [D, A]]) diagonal(R, p, q, 0);   // el contorno
  for (const p of P4) {                                               // las cantoneras
    const cx = p[0] + Math.sign(18 - p[0]) * 2, cy = p[1] + Math.sign(18 - p[1]) * 2;
    R(cx, cy, 1, 1, 7); R(cx + Math.sign(18 - p[0]), cy, 1, 1, 6);
  }
}

/** El baúl parado sobre una punta (20 de ancho por 30 de alto): la tapa a la derecha (`tapaDerecha`) o a la izquierda. */
function baulParado(R, tapaDerecha) {
  R(8, 6, 20, 30, 0);
  R(9, 7, 18, 28, 11);
  if (tapaDerecha) {
    R(21, 7, 6, 28, 12); R(26, 8, 1, 26, 13); R(20, 7, 1, 28, 0);
    R(16, 7, 1, 28, 47); R(12, 7, 1, 28, 47);
    R(19, 19, 3, 2, 7); R(19, 20, 1, 1, 0);
  } else {
    R(9, 7, 6, 28, 12); R(9, 8, 1, 26, 13); R(15, 7, 1, 28, 0);
    R(19, 7, 1, 28, 47); R(23, 7, 1, 28, 47);
    R(14, 19, 3, 2, 7); R(16, 20, 1, 1, 0);
  }
  for (const y of [13, 27]) { R(9, y, 18, 2, 32); R(17, y, 2, 2, 7); }
  for (const [x, y] of [[9, 7], [25, 7], [9, 32], [25, 32]]) { R(x, y, 2, 3, 6); R(x, y, 1, 1, 7); }
}

/** El baúl dado vuelta: la tapa abajo, apoyado sobre ella; las correas y las cantoneras, igual. */
function baulDadoVuelta(R) {
  R(4, 16, 28, 1, 0); R(3, 17, 30, 18, 0); R(4, 35, 28, 1, 0);
  R(4, 17, 28, 11, 11); R(4, 20, 28, 1, 47); R(4, 24, 28, 1, 47);
  R(4, 28, 28, 1, 0);
  R(4, 29, 28, 6, 12); R(5, 34, 26, 1, 13); R(4, 31, 28, 1, 11);
  for (const [x, y] of [[4, 17], [30, 17], [4, 32], [30, 32]]) { R(x, y, 2, 3, 6); R(x + 1, y + 2, 1, 1, 7); }
  for (const x of [11, 23]) { R(x, 17, 2, 18, 32); R(x, 23, 2, 2, 7); }
  R(17, 26, 2, 4, 7); R(17, 27, 1, 1, 0);
}

/**
 * 🥃 LA BOTELLA QUE GIRA AL CAER, en 8 dibujos puestos punto por punto (de a 45°, girando como las agujas del reloj):
 * 0 parada (el pico arriba), 1 inclinada con el pico arriba a la derecha, 2 acostada con el pico a la derecha, 3 con el
 * pico abajo a la derecha, 4 dada vuelta, 5 pico abajo a la izquierda, 6 acostada con el pico a la izquierda, 7 pico
 * arriba a la izquierda. '#' es el contorno; 'c', el vidrio de su color (también el pico); 'h', el brillo blanco junto
 * al pico, como en la botella parada.
 * 🐛 Con el pico y el contorno oscuros, contra el fondo oscuro del estante no se veía para dónde apuntaba: sólo una
 * rayita de color. El pico va del color de la botella, y el brillo marca la punta.
 */
const BOTELLA_GIRA = [
  ['.c.', '.c.', '###', '#h#', '#c#', '#c#', '#c#', '###'],
  ['....c', '...c.', '..##.', '.#h#.', '#c#..', '##...'],
  ['######..', '#cccchcc', '######..'],
  ['##...', '#c#..', '.#h#.', '..##.', '...c.', '....c'],
  ['###', '#c#', '#c#', '#c#', '#h#', '###', '.c.', '.c.'],
  ['...##', '..#c#', '.#h#.', '.##..', '.c...', 'c....'],
  ['..######', 'cchcccc#', '..######'],
  ['c....', '.c...', '.##..', '.#h#.', '..#c#', '...##'],
];

/**
 * 📮 EL CORREO *(Santi eligió las recomendaciones)*:
 *  - LAS SACAS DE ARRIBA DE LOS CASILLEROS (livianas): una sobre cada mueble de clasificar, contra la pared; en el golpe
 *    se va de cabeza por delante de la mesa y cae al piso del pasillo de atrás.
 *  - EL CAJÓN CHICO DE ARRIBA DE CADA PILA DE ENCOMIENDAS (pesado: mata): se desmorona para el lado del golpe y cae
 *    en el hueco de al lado de la pila, donde uno se esconde.
 *  - LOS CARROS DE MIMBRE DE LAS PUNTAS (las casillas 'Z'): en el golpe salen rodando sobre sus ruedas al pasillo
 *    (frena: el de la puerta de atrás; acelera: el de adelante). Como el baúl de primera clase: te tiran al piso,
 *    quietos chocan y son cobertura, y cada sacudón los vuelve a mover hasta que los rompan.
 */
function correo(C, train, w) {
  const map = train.map, S = map.size, tc = CONFIG.tresCuartos, P = PASO();
  const cols = Math.round(w.width / S);
  const casilla = (c, f) => (map.grid[f] || [])[w.colStart + c];
  const esPared = (f) => casilla(Math.floor(cols / 2), f) === '#' || casilla(Math.floor(cols / 2), f) === 'W';
  let filasArriba = 0; while (esPared(filasArriba)) filasArriba++;
  let filasAbajo = 0; while (esPared(map.rows - 1 - filasAbajo)) filasAbajo++;
  const x0 = Math.floor(w.x / P) * P, yArr = -tc.alturaPared;
  const ax = (u) => Math.round((u - x0) / P), ay = (u) => Math.round((u - yArr) / P);
  const deAx = (pt) => x0 + pt * P, deAy = (pt) => yArr + pt * P;
  const tramos = (fila, letra) => {
    const out = [];
    for (let c = 0; c < cols; c++) {
      if (casilla(c, fila) !== letra || casilla(c - 1, fila) === letra) continue;
      let c2 = c; while (casilla(c2 + 1, fila) === letra) c2++;
      let f2 = fila; while (casilla(c, f2 + 1) === letra) f2++;
      out.push({ c, c2, f: fila, f2 });
    }
    return out;
  };
  // Las sacas, sobre los casilleros (la tapa del mueble está `ALTO_CAS` = 22 puntos arriba del borde del piso).
  for (const B of tramos(filasArriba, 'C')) {
    const x = w.x + ((B.c + B.c2 + 1) / 2) * S + (azar(B.c, 5) - 0.5) * S;
    C.objetos.push({
      tipo: 'saca', peso: 'liviano', hw: 7, x, xRepisa: x, yRepisa: deAy(ay(B.f * S) - 22) + P, yPared: B.f * S + 6,
      yPiso: (B.f2 + 1) * S + 12, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  }
  // Las pilas de encomiendas y los carros, en la fila de adelante.
  const fila = map.rows - filasAbajo - 2;
  for (const B of tramos(fila, 'C')) {
    if (Math.round((B.c - 2) / 6) % 2 === 0) continue;             // (un carro de los del medio: no se mueve)
    const x = ax(w.x + B.c * S) + 2, x2 = ax(w.x + (B.c2 + 1) * S) - 2;
    const yt = ay(B.f * S) + 3, atras = yt + 14;
    // El cajón chico: `cajon(x + 4, atras - 13, 14, 8, 9)` del dibujo de la pila.
    const cx = deAx(x + 11), base = (B.f2 + 1) * S;
    C.objetos.push({
      tipo: 'cajonChico', peso: 'pesado', hw: 6, x: cx, xRepisa: cx, yRepisa: deAy(atras - 13) + P, yPared: base - 2 * S,
      yPiso: base - 6, corre: ((x2 - x) * P) / 2 + 10, basePila: base - 0.005, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  }
  // 📮 Las cartas sueltas en el piso (las que dibujaba el piso del vagón: ver `papeles`).
  const filaAbajo = map.rows - filasAbajo - 1;
  for (let k = 0; k < 18; k++) {
    const x = w.x + 10 + azar(k, w.colStart + 5) * (w.width - 20), y = (filasArriba + 0.4) * S + azar(w.colStart + 9, k) * ((filaAbajo - filasArriba + 0.2) * S);
    const c = Math.floor((x - w.x) / S), f = Math.floor(y / S);
    if (casilla(c, f) !== '.') continue;
    C.papeles.push({ x, y, vx: 0, vy: 0, z: 0, vz: 0, giro: azar(k, 3) * 4, pisada: k % 3 === 0 });
  }
  for (const B of tramos(fila, 'Z')) {
    const x = ax(w.x + B.c * S) + 2, x2 = ax(w.x + (B.c2 + 1) * S) - 2;
    const yt = ay(B.f * S) + 3, yb = ay((B.f2 + 1) * S) - 3;
    C.pilas.push({
      tipo: 'carro', x: deAx((x + x2) / 2), yTope: deAy(yt), yBase: deAy(yb) + P, hw: ((x2 - x) * P) / 2, hh: ((yb - yt) * P) / 2,
      ancho: x2 - x, hondo: yb - yt, semilla: B.c, atras: B.c < cols / 2, arriba: [], estado: 'quieta', t: 0, wagon: w.id,
    });
  }
}

/** Un mapa de letras (`.` es vacío) con su tabla de colores. */
function dibujarMapa(R, x, y, filas, col) {
  filas.forEach((fila, j) => { for (let q = 0; q < fila.length; q++) if (fila[q] !== '.') R(x + q, y + j, 1, 1, col[fila[q]]); });
}
const SACA = ['...oooooooo...', '..oLLLLLLLLoo.', '.oLLCCCCCCCLko', 'oLCCCCCCCCCcko', 'oCCCCCCCYCCcoo', 'oCCCCCCCcccco.', '.occcccccccco.', '..oooooooooo..'];
const PAQUETE = ['oooooooooo', 'oPPPsPPPPo', 'oPPPsPPPPo', 'ossssssSso', 'oppppspppo', 'oppppspppo', 'oqqqqsqqqo', 'oooooooooo'];
const LONA = { o: 0, L: 16, C: 15, c: 14, k: 4, Y: 7 }, PAPEL = { o: 0, P: 37, p: 36, q: 35, s: 17, S: 16 };

/** 📦 Un cajón de tablas como los de la pila (`cajon` en world/estiloNuevo/vagones.js), desde (1, 1). */
function cajonDeTablas(R, an, tapa, alto) {
  R(0, 0, an + 2, alto + tapa + 2, 0);
  R(1, 1, an, tapa, 5); R(1, 1, an, 1, 6);
  for (let q = 6; q < an - 1; q += 5) R(q, 2, 1, tapa - 1, 4);
  R(1, 1 + tapa, an, alto, 4); R(1, 1 + tapa, an, 1, 6);
  for (let q = 1 + tapa + 4; q < tapa + alto; q += 4) R(1, q, an, 1, 3);
  for (const zx of [3, an - 3]) R(zx, 1, 2, tapa + alto, 31);
}

/** 🛒 Lo que ocupa el carro en su lienzo: las manijas a los costados y las sacas que asoman arriba. */
export function medidasCarro(ancho, hondo) {
  return { w: ancho + 8, h: hondo + 24 + 1 };
}

/**
 * 🛒 EL CARRO DE CORREO, el mismo de world/estiloNuevo/vagones.js, en su lienzo (`medidasCarro`): la caja de mimbre
 * con el borde, lleno de sacas grandes con la boca atada, el frente tejido con el zuncho y las esquinas de fierro, las
 * manijas y dos ruedas. `rueda`: el cuadro de las ruedas (0 o 1: giran cuando rueda).
 */
export function pintarCarro(R, ancho, hondo, rueda, semilla = 0, faltan = 0) {
  const x = 4, x2 = x + ancho, yt = 24, yb = yt + hondo;
  const H = 20, ruedas = 4, piso = yb - ruedas, tt = yt - H + 4, tf = piso - H;
  R(x - 1, tt - 1, ancho + 2, piso - tt + 2, 0);
  R(x, tt, ancho, tf - tt, 36); R(x, tt, ancho, 1, 37);
  R(x + 2, tt + 2, ancho - 4, tf - tt - 3, 33);
  const LOMO = ['....oooooooo....', '..ooLLLLLLLLoo..', '.oLLLLCCCCCCLLo.', 'oLLCCCCCCCCCCcco', 'oLCCCCCCCCCCCcco', 'oCCCCCCCCCCCCcco', 'oCCCCCCCCCCCccco', '.oCCCCCCCccccco.', '..occcccccccco..', '...oooooooooo...'];
  for (let sy = tt - 4, j = 0; sy < tf - 6; sy += 8, j++) {
    const cuantas = j % 2 ? 2 : 3, paso = (ancho - 14) / Math.max(1, cuantas - 1);
    for (let q = 0; q < cuantas; q++) {
      if (j === 0 && q < faltan) continue;                 // (las que se le cayeron al salir)
      const sx = Math.round(x - 1 + q * paso + (azar(semilla * 7 + j * 3 + q, 11) - 0.5) * 6), syy = sy + Math.round((azar(semilla * 7 + j * 5 + q + 1, 13) - 0.5) * 4);
      dibujarMapa(R, Math.max(x - 1, Math.min(sx, x2 - 15)), syy, LOMO, LONA);
      if ((j + q) % 2 === 0) dibujarMapa(R, Math.max(x, Math.min(sx, x2 - 15)) + 6, syy - 3, ['.ooo.', 'okkko', '.oko.'], { o: 0, k: 4 });
    }
  }
  for (let yy = tf; yy < piso; yy++) for (let xx = x; xx < x2; xx++) R(xx, yy, 1, 1, yy % 3 === 2 ? 34 : (xx + (yy % 6 < 3 ? 0 : 2)) % 4 < 2 ? 36 : 35);
  R(x, tf, ancho, 1, 37); R(x, tf + 1, ancho, 1, 0);
  R(x, piso - 2, ancho, 2, 31);
  for (const ex of [x, x2 - 2]) { R(ex, tf, 2, piso - tf, 31); R(ex, tf, 1, 1, 23); }
  for (const mx of [x - 3, x2]) { R(mx, tf + 3, 3, 1, 0); R(mx, tf + 7, 3, 1, 0); R(mx === x - 3 ? mx : mx + 2, tf + 3, 1, 5, 0); }
  // Las ruedas, de fierro: los rayos en cruz o en equis, según cómo vayan girando.
  const RUEDA = rueda ? ['.ooo.', 'okKko', 'oKoKo', 'okKko', '.ooo.'] : ['.ooo.', 'oKkKo', 'okoko', 'oKkKo', '.ooo.'];
  for (const wx of [x + 2, x2 - 7]) dibujarMapa(R, wx, yb - 4, RUEDA, { o: 0, K: 23, k: 31 });
}

/**
 * 💥 UNA SOLA DINAMITA DESTRUYE CUALQUIERA DE ESTAS COSAS *(Santi: "una sola dinamita destruye cualquier estructura de
 * estas, no es que le saca uno de vida")*: lo que espera en las repisas y en las pilas, lo que cuelga y lo que quedó
 * tirado, si lo agarra la onda. Lo de las repisas cae roto en el piso; lo que ya estaba roto (botellas, araña) queda
 * donde estaba; los baúles y los carros que esperaban junto a las puertas, hechos astillas (sin choque). Devuelve
 * dónde rompió algo, para las astillas. (Lo que rueda es un rodante: eso lo rompe la escena.)
 */
export function destruirEnRadio(C, x, y, radio) {
  const rotos = [];
  for (const o of C.objetos) {
    if (o.estado === 'roto') continue;
    const oy = o.estado === 'piso' || o.estado === 'cae' ? o.yPiso : o.tipo === 'arana' ? o.yPiso : o.yPared;
    if (Math.hypot((o.estado === 'piso' ? o.x : o.xRepisa) - x, oy - y) > radio) continue;
    // (📦 Lo de una torre que todavía no se cayó —los cajones del cerrado, las bolsas del blindado— se parte ahí mismo, y
    // cuenta para liberar su lugar *(una dinamita destruye cualquier estructura)*.)
    if (o.libera && o.estado !== 'piso' && C.train && C.train.map) { if (o.estado !== 'cae') o.yPiso = o.yPared - 4 - azar(Math.round(o.xRepisa), Math.round(o.yRepisa)) * 12; liberar(o, C.train.map); }
    if (o.estado !== 'piso') o.x = o.xRepisa;
    o.estado = o.fijo ? 'piso' : 'roto';
    o.vx = 0; o.pego = true;
    rotos.push({ x: o.x, y: o.yPiso });
  }
  for (const p of C.pilas) {
    if (p.estado === 'suelto' || p.tipo === 'plataforma' || Math.hypot(p.x - x, (p.yTope + p.yBase) / 2 - y) > radio) continue;
    // (🛢️ Los barriles parados quedan reventados en su lugar, con lo que llevaban por el piso.)
    if (p.tipo === 'barriles') for (const b of p.barriles) barrilRoto(C, p.x + b.dx, p.yBase, b.contenido, b.grande);
    // (🚂 La rueda, partida; el barril de agua, reventado: el agua al piso y su casilla libre.)
    if (p.tipo === 'rueda') ruedaAcostada(C, p.x, p.yBase, true);
    if (p.tipo === 'barrilAgua') {
      (C.train._ocultos || (C.train._ocultos = new Set())).add(p.clave);
      barrilRoto(C, p.x, p.yBase, 2);
      volcarBarrilAgua(C, { x: p.x, y: p.yBase - 3, hh: 3, baldeX: p.baldeX, baldeY: p.yBase + 2, celdas: p.celdas });
    }
    p.estado = 'suelto'; p.arriba = [];
    rotos.push({ x: p.x, y: (p.yTope + p.yBase) / 2 });
  }
  return rotos;
}

/**
 * 🛒 EL CARRO DE CORREO EN DIAGONAL, mientras sale de su lugar hacia el pasillo *(Santi: "que rueden de forma diagonal al
 * pasillo y ahí se acomoden en horizontal")*: visto en ángulo, la boca es un rombo (lleno de sacas) y se ven dos caras
 * de mimbre, la de la izquierda en sombra, con sus cantoneras de fierro y una rueda en cada punta de abajo. Las
 * esquinas, puestas a mano, en un lienzo de 56×62. `rueda`: 0 o 1, los rayos girando.
 */
export function pintarCarroDiagonal(R, rueda, semilla = 0, faltan = 0) {
  const L = [2, 22], T = [28, 6], Rr = [54, 22], B = [28, 38], H = 20;
  const dentro = (x, y) => Math.abs(x - 28) / 26 + Math.abs(y - 22) / 16 <= 1;
  // Las caras: de cada borde de abajo de la boca, para abajo.
  for (let x = 2; x <= 54; x++) {
    const yTop = x <= 28 ? L[1] + ((x - 2) * (B[1] - L[1])) / 26 : B[1] - ((x - 28) * (B[1] - Rr[1])) / 26;
    for (let y = Math.round(yTop); y <= Math.round(yTop) + H; y++) {
      const izq = x <= 28;
      const teje = y % 3 === 2 ? (izq ? 33 : 34) : (x + (y % 6 < 3 ? 0 : 2)) % 4 < 2 ? (izq ? 35 : 36) : (izq ? 34 : 35);
      R(x, y, 1, 1, teje);
    }
    R(x, Math.round(yTop) + H, 1, 2, 0);                                   // el borde de abajo
    R(x, Math.round(yTop) + H - 2, 1, 2, 31);                              // el zuncho de abajo
  }
  // La boca: el rombo, por dentro oscuro y lleno de sacas, con el borde de mimbre.
  for (let y = 6; y <= 38; y++) for (let x = 2; x <= 54; x++) if (dentro(x, y)) R(x, y, 1, 1, 33);
  const LOMO = ['..oooooo..', '.oLLLLLLo.', 'oLCCCCCCco', 'oCCCCCCcco', '.occcccco.', '..oooooo..'];
  const COL = { o: 0, L: 16, C: 15, c: 14 };
  for (const [sx, sy] of [[12, 16], [26, 10], [36, 18], [22, 22], [8, 22], [40, 12]].slice(faltan)) {
    const dx = Math.round((azar(semilla, sx) - 0.5) * 4), dy = Math.round((azar(sy, semilla) - 0.5) * 3);
    LOMO.forEach((fila, j) => { for (let q = 0; q < fila.length; q++) if (fila[q] !== '.' && dentro(sx + dx + q, sy + dy + j)) R(sx + dx + q, sy + dy + j, 1, 1, COL[fila[q]]); });
  }
  for (const [p, q] of [[L, T], [T, Rr], [Rr, B], [B, L]]) {               // el borde de la boca
    const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
    for (let k = 0; k <= n; k++) { const x = Math.round(p[0] + ((q[0] - p[0]) * k) / n), y = Math.round(p[1] + ((q[1] - p[1]) * k) / n); R(x, y, 1, 1, 0); R(x, y + 1, 1, 1, 37); }
  }
  for (const [cx, cy] of [L, B, Rr]) { R(cx - 1, cy, 2, H, 31); R(cx - 1, cy, 1, 1, 23); }   // las cantoneras
  R(0, 22, 1, H + 2, 0); R(55, 22, 1, H + 2, 0);                           // los costados
  // Las ruedas: una en cada punta de abajo y una en la esquina de adelante.
  const RUEDA = rueda ? ['.ooo.', 'okKko', 'oKoKo', 'okKko', '.ooo.'] : ['.ooo.', 'oKkKo', 'okoko', 'oKkKo', '.ooo.'];
  for (const [wx, wy] of [[3, 39], [26, 55], [48, 39]]) RUEDA.forEach((fila, j) => { for (let q = 0; q < 5; q++) if (fila[q] !== '.') R(wx + q, wy + j, 1, 1, { o: 0, K: 23, k: 31 }[fila[q]]); });
}

/**
 * 📮 LAS CARTAS SUELTAS DEL PISO VUELAN CON EL TREN *(Santi: "hay papelitos en el suelo muy chiquitos que me gustaría
 * que vuelen al haber movimientos del tren… en todo momento, teniendo el traqueteo o no")*: cada una siente lo que
 * acelera su vagón (`aceleracionEn`, world/enganches.js) para el lado contrario, como todo lo suelto. En el piso la
 * agarra el roce (con el vaivén suave apenas tiembla o se corre un poco); con un sacudón se desliza, y con uno fuerte
 * se levanta, revolotea dando vueltas y vuelve a caer. Contra lo que choca, rebota.
 */
export function actualizarPapeles(C, dt, E, map) {
  if (!E || !C.papeles.length) return;
  const K = CONFIG.caidas.papeles;
  for (const p of C.papeles) {
    const a = Math.max(-K.tope, Math.min(K.tope, -aceleracionEn(E, p.x) * K.inercia));
    if (p.z <= 0) {
      if (Math.abs(a) > K.pega) {
        p.vx += (a - Math.sign(a) * K.pega) * dt;
        p.vy += (Math.random() - 0.5) * Math.abs(a) * 0.3 * dt;
      }
      if (Math.abs(a) > K.vuela && Math.random() < K.vuelaChance * dt * 60) { p.vz = K.salto * (0.5 + Math.random()); p.z = 0.01; }
      const roce = Math.max(0, 1 - K.roce * dt);
      p.vx *= roce; p.vy *= roce;
    } else {
      // En el aire: lo lleva el envión, revolotea y cae despacio.
      p.vx += a * 0.5 * dt + Math.sin(p.giro * 3) * K.revolotea * dt;
      p.vz -= K.gravedad * dt;
      p.z = Math.max(0, p.z + p.vz * dt);
      p.giro += dt * (4 + Math.abs(p.vx) * 0.2);
      if (p.z === 0) p.vz = 0;
    }
    const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
    if (map.isSolidAt(nx, p.y)) p.vx *= -0.3; else p.x = nx;
    if (map.isSolidAt(p.x, ny)) p.vy *= -0.3; else p.y = ny;
  }
}

/**
 * 📮 LOS PAPELITOS: en el piso, con el piso (debajo de todos); en el aire, con su sombrita en el piso y dando vueltas
 * (tres dibujos: de plano, de canto, al revés). Devuelve lo que vuela, para ordenarlo con la gente.
 */
export function dibujarPapeles(r, C, corrido) {
  const P = PASO(), aire = [];
  // 📦 Las rayas que dejó en el piso lo que se arrastró raspando (dos marcas paralelas, oscuras).
  r.ctx.fillStyle = PALETA[33];
  for (const q of C.rayas) corrido(q.x, () => { const x = Math.round(q.x / P) * P, y = Math.round(q.y / P) * P; r.ctx.fillRect(x, y, P, P); r.ctx.fillRect(x, y - 3 * P, P, P); })();
  // 🛢️ Lo que fue dejando un barril sin tapa (porotos o harina), un puñado por punto.
  for (const q of C.charcos) corrido(q.x, () => pintarCharco(r, q, P, C.reloj || 0))();
  for (const q of C.derrames) corrido(q.x, () => pintarDerrame(r, q, P, C.reloj || 0))();
  for (const p of C.papeles) {
    if (p.z > 0.5) { aire.push({ base: p.y, draw: corrido(p.x, () => papel(r, p, P)) }); corrido(p.x, () => sombraDePapel(r, p, P))(); continue; }
    corrido(p.x, () => papel(r, p, P))();
  }
  return aire;
}
function sombraDePapel(r, p, P) {
  r.ctx.fillStyle = PALETA[33];
  r.ctx.fillRect(Math.round(p.x / P) * P, Math.round(p.y / P) * P, 2 * P, P);
}
function papel(r, p, P) {
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(p.x, p.y) || 0) : 0;
  const R = pintor(r.ctx, Math.round(p.x / P), Math.round((p.y - p.z) / P), luz);
  if (p.z <= 0.5) {
    R(0, 0, 2, 1, 17); R(2, 0, 1, 1, 30); R(0, 1, 1, 1, 17); R(1, 1, 1, 1, 16); R(2, 1, 1, 1, 17);
    if (p.pisada) R(1, 2, 1, 1, 33);
    return;
  }
  const c = Math.floor(p.giro) % 3;
  if (c === 0) { R(0, 0, 3, 1, 17); R(0, 1, 3, 1, 16); }
  else if (c === 1) { R(1, 0, 1, 2, 30); }
  else { R(0, 0, 2, 1, 16); R(1, 1, 2, 1, 17); }
}

/**
 * 🛒 EL CARRO SUELTA SACAS AL SALIR *(Santi: "que el carrito al moverse hacia el pasillo suelte un par de las cosas que
 * lleva encima y que si te caen en la cabeza es como las otras bolsas")*: una saca se le cae de arriba, para atrás (el
 * carro arranca y ella se queda), y cae al piso donde está; la escena llama esto dos veces, a destiempo. Es liviana.
 */
export function sacaDelCarro(C, x, yArriba, yPiso, dir, rng) {
  const K = CONFIG.caidas;
  C.objetos.push({
    tipo: 'saca', peso: 'liviano', hw: 7, x, xRepisa: x, yRepisa: yArriba, yPared: yPiso - 2 * CONFIG.tileSize, yPiso, yPiso0: yPiso,
    estado: 'cae', t: 0, dir: -dir, demora: 0, dura: K.caeDura * rng.range(0.8, 1.2), correA: rng.range(4, 12), delCarro: true,
  });
}

/**
 * 🎖️ EL VAGÓN DE GUARDIAS *(Santi eligió las recomendaciones: "se deslizan raspando", "sobre cada catre del fondo" y
 * "los rifles caen, sin daño")*:
 *  - UN ESTANTE DE TABLAS SOBRE CADA CATRE DE ARRIBA, en lo libre de la pared (ni ventana ni farol), con dos cajas de
 *    munición (livianas: media vida). Al lado, de un clavo, el sombrero o la cartuchera, uno y uno, como siempre: se
 *    caen sin lastimar.
 *  - LOS TRES WINCHESTER DEL ARMERO se sueltan de sus ganchos y quedan tirados abajo del armero, sin lastimar.
 *  - LA PILA DE MUNICIÓN DEL RINCÓN, junto a la puerta de atrás (las casillas 'Z'): en el frenazo las tres cajas
 *    salen deslizándose, raspando el piso (polvo, astillas y rayas), una detrás de la otra. Son bajas y pesadas: se
 *    arrastran, no se vuelcan. Te tiran al piso; quietas chocan, son cobertura y cada sacudón las vuelve a mover.
 */
function guardias(C, train, w) {
  const map = train.map, S = map.size, tc = CONFIG.tresCuartos, P = PASO();
  const cols = Math.round(w.width / S);
  const casilla = (c, f) => (map.grid[f] || [])[w.colStart + c];
  const esPared = (f) => casilla(Math.floor(cols / 2), f) === '#' || casilla(Math.floor(cols / 2), f) === 'W';
  let filasArriba = 0; while (esPared(filasArriba)) filasArriba++;
  const x0 = Math.floor(w.x / P) * P, yArr = -tc.alturaPared, yCara = 8;
  const ax = (u) => Math.round((u - x0) / P), ay = (u) => Math.round((u - yArr) / P);
  const deAx = (pt) => x0 + pt * P, deAy = (pt) => yArr + pt * P;
  const yPared = filasArriba * S, yPie = ay(yPared);
  // Lo ocupado de la pared (como en world/estiloNuevo/vagones.js): las ventanas, los faroles y lo que ya se puso.
  const ventanas = [];
  for (let c = 0; c < cols; c++) {
    if (casilla(c, 0) !== 'W' || casilla(c - 1, 0) === 'W') continue;
    let d = c; while (casilla(d + 1, 0) === 'W') d++;
    ventanas.push([c, d]);
  }
  const F = tc.faroles, cuantos = Math.max(1, Math.floor((cols - 2) / F.cadaColumnas)), sobra = cols - cuantos * F.cadaColumnas;
  const faroles = [];
  for (let q = 0; q < cuantos; q++) {
    let c = Math.round(sobra / 2 + (q + 0.5) * F.cadaColumnas);
    for (let d = 0; d < 4 && casilla(c, 0) === 'W'; d++) c += (d % 2 ? -(d + 1) : d + 1);
    faroles.push(ax(w.x + (c + 0.5) * S));
  }
  const tomados = [];
  const ocupado = (xa, xb) => ventanas.some(([c0, c1]) => xb > ax(w.x + c0 * S) && xa < ax(w.x + (c1 + 1) * S))
    || faroles.some((fx) => xb > fx - 6 && xa < fx + 6) || tomados.some(([a, b]) => xb > a && xa < b);
  const lugar = (xa, xb, ancho) => {
    const medio = (xa + xb) / 2;
    for (let d = 0; d < xb - xa; d++) for (const s of [1, -1]) {
      const x = Math.round(medio + s * d - ancho / 2);
      if (x >= xa - 4 && x + ancho <= xb + 4 && !ocupado(x - 1, x + ancho + 1)) return x;
    }
    return null;
  };
  // --- el armero: el mismo lugar que el dibujo fijo (el tramo de pared más largo sin ventanas, el de la punta).
  {
    const ultima = ventanas.length ? ventanas[ventanas.length - 1][1] + 1 : 0;
    const xa = ax(w.x + ultima * S) + 4, xb = ax(w.x + (cols - 1) * S) - 2, AW = 28, x = lugar(xa, xb, AW);
    if (x != null) {
      tomados.push([x - 2, x + AW + 2]);
      const y = yCara + 9, alto = yPie - yCara - 13, arriba = yCara + 2, largo = y + alto - 5 - arriba;
      for (let k = 0; k < 3; k++) {
        const gx = x + 3 + k * 8, xw = deAx(gx + 2);
        C.objetos.push({
          tipo: 'rifle', peso: 'nada', hw: 3, x: xw, xRepisa: xw, yRepisa: deAy(arriba + largo), yPared, yPiso: yPared + 8 + k * 4,
          px: gx, py: arriba, largo, fijo: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
        });
      }
    }
  }
  // --- sobre cada catre de arriba: el estante con dos cajas, y al lado el clavo con el sombrero o la cartuchera.
  let n = 0;
  for (let c = 0; c < cols; c++) {
    if (casilla(c, filasArriba) !== 'S' || casilla(c - 1, filasArriba) === 'S') continue;
    let c2 = c; while (casilla(c2 + 1, filasArriba) === 'S') c2++;
    const xa = ax(w.x + c * S) + 2, xb = ax(w.x + (c2 + 1) * S) - 2;
    // (Si no entra uno de dos cajas, uno chico con una: entre la ventana, el farol y lo colgado, a veces no hay lugar.)
    let EW = 30, xs = lugar(xa, xb, EW);
    if (xs == null) { EW = 16; xs = lugar(xa, xb, EW); }
    const ys = yCara + 24;
    if (xs != null) {
      tomados.push([xs - 2, xs + EW + 2]);
      C.estantes.push({ px: xs, py: ys, w: EW, x: deAx(xs + EW / 2), yPared, x0, yArr });
      for (const bx of EW > 16 ? [xs + 3, xs + 16] : [xs + 2]) {
        const xw = deAx(bx + 6);
        C.objetos.push({
          // (🐛 Pesadas, como se eligió *(Santi: "pesadas, matan")*: habían quedado livianas, media vida.)
          tipo: 'municionCaja', peso: 'pesado', hw: 5, x: xw, xRepisa: xw, yRepisa: deAy(ys), yPared,
          yPiso: yPared + 7 + Math.round(azar(bx, c) * 8), estado: 'repisa', t: 0, dir: 0, wagon: w.id,
        });
      }
    }
    let sombrero = n++ % 2 === 0, ancho = sombrero ? 15 : 12, alto = sombrero ? 7 : 16;
    // Al costado del estante, si hay lugar; si no, de un clavo debajo del estante, y ahí siempre un sombrero (la
    // cartuchera es larga: bajaba hasta tapar el catre).
    let xh = lugar(xa, xb, ancho), yh = yCara + 8;
    if (xh == null && xs != null) { sombrero = true; ancho = 15; alto = 7; xh = xs + Math.round(EW / 2 - ancho / 2); yh = ys + 5; }
    if (xh == null) continue;
    tomados.push([xh - 1, xh + ancho + 1]);
    C.estantes.push({ clavo: true, px: xh + Math.floor(ancho / 2), py: yh, x: deAx(xh + ancho / 2), yPared, x0, yArr });
    const xw = deAx(xh + Math.floor(ancho / 2));
    C.objetos.push({
      tipo: sombrero ? 'sombrero' : 'cinto', peso: 'nada', hw: 5, x: xw, xRepisa: xw, yRepisa: deAy(yh + alto), yPared,
      yPiso: yPared + 6 + Math.round(azar(c, 7) * 6), fijo: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  }
  // --- la pila de munición del rincón (las 'Z').
  for (let f = filasArriba; f < map.rows; f++) for (let c = 0; c < cols; c++) {
    if (casilla(c, f) !== 'Z' || casilla(c - 1, f) === 'Z' || casilla(c, f - 1) === 'Z') continue;
    let c2 = c; while (casilla(c2 + 1, f) === 'Z') c2++;
    const x = ax(w.x + c * S) + 1, x2 = ax(w.x + (c2 + 1) * S) - 1, yb = ay((f + 1) * S) - 2;
    const cw = Math.floor((x2 - x - 1) / 2);
    C.pilas.push({
      tipo: 'municion', x: deAx((x + x2) / 2), yTope: deAy(yb - 24), yBase: deAy(yb) + P, hw: ((x2 - x) * P) / 2, hh: 8,
      cw, atras: c < cols / 2, arriba: [], estado: 'quieta', t: 0, wagon: w.id,
    });
  }
}

// (🐛 El ala medía un punto más que la copa y la copa bajaba corrida un punto a la derecha: ahora las dos, de 15 y centradas.)
const SOMBRERO_COLGADO = ['.....ooooo.....', '....oHHHHHo....', '....ohhhhho....', '....obbbbbo....', '.oooohhhhhoooo.', 'okkkkkkkkkkkkko', '.ooooooooooooo.'];
const SOMB = { o: 0, h: 35, H: 36, b: 32, k: 34 };
const CINTO_COLGADO = ['....oooo....', '...occcco...', '..occoocco..', '..oco..oco..', '.oyco..ocyo.', '..oco..oco..', '.oyco..ocyo.', '..oco..oco..', '.oyco..ocyo.', '..oco..oco..', '..oco..oooo.', '.oGGo.occcco', '..oo..occcco', '......occcco', '.......occo.', '........oo..'];
const CU = { o: 0, c: 5, y: 28, G: 7 };

/** 📦 La caja de munición: la tapa, la cara con lo pintado y la manija de soga. 12×9. */
function cajaDeMunicion(R) {
  R(0, 0, 12, 9, 0);
  R(1, 1, 10, 3, 5); R(1, 1, 10, 1, 6);
  R(1, 4, 10, 4, 4); R(1, 4, 1, 4, 3); R(10, 4, 1, 4, 3);
  R(3, 5, 6, 1, 31); R(3, 6, 2, 1, 31);
  R(5, 2, 2, 1, 16);
}

/** 📦 La pila de munición del rincón: dos cajas abajo y una arriba (las del dibujo de siempre), de ancho `cw`. */
export function pintarPilaMunicion(R, cw) {
  const caja = (cx, cy, ww, hh) => {
    R(cx - 1, cy - 1, ww + 2, hh + 2, 0);
    R(cx, cy, ww, 4, 5); R(cx, cy, ww, 1, 6);
    R(cx, cy + 4, ww, hh - 4, 4); R(cx, cy + 4, 1, hh - 4, 3); R(cx + ww - 1, cy + 4, 1, hh - 4, 3);
    R(cx + 3, cy + 6, ww - 6, 1, 31); R(cx + 3, cy + 8, 2, 1, 31);
  };
  caja(1, 13, cw, 12); caja(cw + 2, 13, cw, 12); caja(1 + Math.floor(cw / 2), 2, cw, 11);
}

/** 📦 Una caja de la pila que sale deslizándose (la misma de la pila, de ancho `cw`). */
export function pintarCajaDeslizandose(R, cw) {
  R(0, 0, cw + 2, 14, 0);
  R(1, 1, cw, 4, 5); R(1, 1, cw, 1, 6);
  R(1, 5, cw, 8, 4); R(1, 5, 1, 8, 3); R(cw, 5, 1, 8, 3);
  R(4, 7, cw - 6, 1, 31); R(4, 9, 2, 1, 31);
}

/** 🪵 El estante de tablas (sobre dos ménsulas) o el clavo de la pared. */
function dibujarEstante(r, e) {
  const P = PASO();
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(e.x, e.yPared + 4) || 0) : 0;
  const R = pintor(r.ctx, Math.round(e.x0 / P), Math.round(e.yArr / P), luz);
  if (e.clavo) { R(e.px, e.py - 2, 1, 1, 0); R(e.px, e.py - 1, 1, 1, 25); return; }
  R(e.px - 1, e.py, e.w + 2, 3, 0); R(e.px, e.py + 1, e.w, 1, 5); R(e.px, e.py, e.w, 1, 6);
  R(e.px, e.py + 3, e.w, 2, 1);                                          // la sombra en la pared
  for (const mx of [e.px + 2, e.px + e.w - 4]) { R(mx - 1, e.py + 2, 3, 6, 0); for (let q = 0; q < 4; q++) R(mx + (q < 2 ? 0 : 1), e.py + 3 + q, 1, 1, 4); }
}

/**
 * 🔫 EL WINCHESTER DEL ARMERO: parado en su lugar (el mismo dibujo de siempre: el caño con el tubo del cargador, la
 * tapa, el cajón de bronce, la palanca en lazo y la culata); en el aviso se sacude en el gancho; cayendo, derecho
 * para abajo; tirado, acostado en el piso (un dibujo puesto a mano, con la culata a la izquierda).
 */
const ARMA = { o: 0, B: 25, T: 24, w: 5, W: 4, y: 28, Y: 7, D: 31 };
const ABAJO_RIFLE = ['owWo..', 'owWo..', 'oyYYo.', 'oyYYo.', 'oyYYo.', 'owWoY.', 'owWo.Y', 'owWoY.', 'owWWo.', 'owWWWo', 'owWWWo', 'oDDDDo', 'oooooo'];
const RIFLE_TIRADO = [
  '.ooo...........ooooooooooo.',
  'oWWWoooooooooooBBBBBBBBBBBo',
  'oWWWWWwwoyYYyooTTTTTTTTTTo.',
  'oDWWooooo.Y.ooooooooooooo..',
  '.oo.....oYo................',
];
function dibujarRifle(r, o, x, y) {
  const P = PASO(), K = CONFIG.caidas;
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(o.x, o.yPiso) || 0) : 0;
  if (o.estado === 'piso') {
    pintarTapando(r.ctx, Math.round(o.x / P) - 13, Math.round(o.yPiso / P) - 5, 27, 5, luz, (R) => dibujarMapa(R, 0, 0, RIFLE_TIRADO, ARMA));
    return;
  }
  const cano = o.largo - ABAJO_RIFLE.length - 2;
  const filas = ['.o....', 'oBo...', ...Array(Math.max(0, cano)).fill('oBTo..'), ...ABAJO_RIFLE];
  const sacude = o.estado === 'aviso' || (o.estado === 'cae' && o.t < 0) ? (Math.floor(o.t * 16) % 2 ? 1 : 0) : 0;
  const ox = Math.round(x / P) - 2 + sacude, oy = Math.round(y / P) - filas.length;
  pintarTapando(r.ctx, ox, oy, 6, filas.length, luz, (R) => dibujarMapa(R, 0, 0, filas, ARMA));
}

// ------------------------------------------------------------------------------------------------------ el comedor

/**
 * 🍽️ LA ALACENA, medida en puntos del dibujo (la usan el dibujo fijo, world/estiloNuevo/vagones.js, y lo que se cae).
 * `ay` pasa del mundo a los puntos; `yA`, la pared del fondo de su fila. El aparador llega hasta 12 unidades de la
 * pared (un metro) y tiene 14 puntos de alto; el estante, playo (4 unidades), sube 26 puntos más desde la mesada.
 * (🔁 Antes el aparador era de 20 unidades: casi dos metros de hondo, una mesada enorme.)
 */
export function medidasAlacena(ay, yA) {
  const ALTO_AP = 14, ALTO_EST = 26;
  const pie = ay(yA + 12), frente = pie - ALTO_AP, mesada = ay(yA + 4) - ALTO_AP;
  const cornisa = mesada - ALTO_EST, techo = ay(yA) - ALTO_AP - ALTO_EST;
  const tablas = [cornisa + 9, cornisa + 18];
  // Donde apoya lo que lleva: en cada tabla y, abajo, en la mesada (contra el estante).
  return { pie, frente, mesada, cornisa, techo, tablas, niveles: [tablas[0], tablas[1], mesada + 3] };
}

/**
 * 🍽️ EL COMEDOR *(Santi eligió "alacena en la punta", que los faroles "solo se hamacan" y los barriles "junto a cada
 * puerta")*:
 *  - LA ALACENA ('V'): lo de sus tres niveles —los platos parados, la cafetera con los jarros, las latas y la olla— se
 *    cae para adelante, al piso de delante del aparador (liviano: media vida).
 *  - LA VAJILLA DE LAS MESAS (la que dibujaba el dibujo fijo, en los mismos lugares): en el frenazo y el arrancón cada
 *    pieza se desliza por la tabla lo suyo (algunas no se mueven), y la que llega a la punta se cae al piso. Es de lata:
 *    no lastima.
 *  - LOS BARRILES DE COMIDA ('Z'), uno o dos a cada lado de cada puerta, de porotos o de harina: se vuelcan hacia el
 *    pasillo y salen rodando (como el baúl: te tiran al piso, quietos chocan y son cobertura, y cada sacudón los vuelve
 *    a mover). Al que se le salta la tapa va dejando lo que lleva; reventado, queda el montón.
 * Los faroles no se caen: se hamacan con el tren, como en todos los vagones.
 */
function comedor(C, train, w) {
  const map = train.map, S = map.size, tc = CONFIG.tresCuartos, P = PASO();
  const cols = Math.round(w.width / S);
  const casilla = (c, f) => (map.grid[f] || [])[w.colStart + c];
  const esPared = (f) => casilla(Math.floor(cols / 2), f) === '#' || casilla(Math.floor(cols / 2), f) === 'W';
  let filasArriba = 0; while (esPared(filasArriba)) filasArriba++;
  let filasAbajo = 0; while (esPared(map.rows - 1 - filasAbajo)) filasAbajo++;
  const x0 = Math.floor(w.x / P) * P, yArr = -tc.alturaPared;
  const ax = (u) => Math.round((u - x0) / P), ay = (u) => Math.round((u - yArr) / P);
  const deAx = (pt) => x0 + pt * P, deAy = (pt) => yArr + pt * P;
  // --- la alacena: dos cosas por nivel.
  for (let f = filasArriba; f < map.rows - filasAbajo; f++) for (let c = 0; c < cols; c++) {
    if (casilla(c, f) !== 'V' || casilla(c - 1, f) === 'V' || casilla(c, f - 1) === 'V') continue;
    let c2 = c; while (casilla(c2 + 1, f) === 'V') c2++;
    const x = ax(w.x + c * S) + 1, x2 = ax(w.x + (c2 + 1) * S) - 1, aw = x2 - x;
    const A = medidasAlacena(ay, f * S), yPiso = (f + 1) * S;
    const vuelta = azar(w.colStart, 41) < 0.5;
    const niveles = [['platos', 'jarros'], ['latas', 'platos'], ['olla', 'jarros']];
    niveles.forEach((dos, k) => (vuelta ? [...dos].reverse() : dos).forEach((que, q) => {
      const cx = x + Math.round(aw * (q ? 0.71 : 0.29)) + Math.round((azar(k, q + w.colStart) - 0.5) * 6);
      const xw = deAx(cx);
      C.objetos.push({
        tipo: 'vajilla', variante: que, peso: 'liviano', hw: 6, x: xw, xRepisa: xw, yRepisa: deAy(A.niveles[k]), yPared: deAy(A.pie),
        yPiso: yPiso + 4 + Math.round(azar(k * 3 + q, w.colStart) * 12), estado: 'repisa', t: 0, dir: 0, wagon: w.id,
      });
    }));
  }
  // --- la vajilla de las mesas: 0 servida, 1 a medio comer, 2 vacía (como la dibujaba el dibujo fijo).
  for (let c = 0; c < cols; c++) for (let f = filasArriba; f < map.rows - filasAbajo; f++) {
    if (casilla(c, f) !== 'C' || casilla(c - 1, f) === 'C' || casilla(c, f - 1) === 'C') continue;
    let c2 = c; while (casilla(c2 + 1, f) === 'C') c2++;
    let f2 = f; while (casilla(c, f2 + 1) === 'C') f2++;
    const x = ax(w.x + c * S), x2 = ax(w.x + (c2 + 1) * S), y = ay(f * S), y2 = ay((f2 + 1) * S);
    const base = (f2 + 1) * S - 0.01;
    const ALTO_MESA = 11, ancho = x2 - x - 4, ty = y - ALTO_MESA + 2, hondo = y2 - ALTO_MESA - ty;
    const mesa = { xa: deAx(x + 2), xb: deAx(x + 2 + ancho) };
    const pieza = (variante, px, py) => {
      const D = VAJILLA[variante].arriba, xw = deAx(px + Math.floor(D[0].length / 2));
      C.objetos.push({
        tipo: 'vajilla', variante, peso: 'nada', hw: (D[0].length * P) / 2, x: xw, xRepisa: xw, yRepisa: deAy(py + D.length),
        yPared: base + 0.002, yPiso: base + 3 + Math.round(azar(px, py) * 8), mesa, enMesa: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
      });
    };
    const estado = Math.floor(azar(c * 3 + 1, f * 5 + w.colStart) * 3);
    const filasPlato = [ty + Math.round(hondo * 0.22), ty + Math.round(hondo * 0.62)];
    [x + 4, x2 - 13].forEach((lx, li) => filasPlato.forEach((py, pi) => {
      const k = li * 2 + pi, h = azar(c + k, f + 17);
      if (estado === 2 && h < 0.6) return;
      pieza(estado === 0 ? 'platoLleno' : estado === 1 && h < 0.5 ? 'platoMedio' : 'plato', lx + (li ? 0 : 1), py);
      if (h > 0.35) pieza('jarro', li ? lx - 5 : lx + 8, py - 1);
    }));
    const cx = x + Math.floor(ancho / 2);
    if (estado < 2) pieza('cafetera', cx - 2, ty + Math.round(hondo * 0.3));
    if (estado === 0) pieza('pan', cx - 3, ty + Math.round(hondo * 0.62));
  }
  // --- los barriles de comida, junto a las puertas (las 'Z'): uno por casilla, parados al borde del pasillo.
  for (let f = filasArriba; f < map.rows - filasAbajo; f++) for (let c = 0; c < cols; c++) {
    if (casilla(c, f) !== 'Z' || casilla(c - 1, f) === 'Z') continue;
    let c2 = c; while (casilla(c2 + 1, f) === 'Z') c2++;
    const dy = f < map.rows / 2 ? 1 : -1;                                   // para dónde queda el pasillo
    const x = w.x + ((c + c2 + 1) / 2) * S;
    const barriles = [];
    // (🔁 Pegados a la pared de la puerta *(Santi: "los pegaría a la pared de la puerta para que no molesten tanto cuando no
    // están rodando")*: antes cada uno iba en el medio de su casilla.)
    const pegado = CONFIG.tresCuartos.paredPunta + 6 + 1, izq = c < cols / 2;
    for (let k = 0; k <= c2 - c; k++) {
      const xb = izq ? w.x + pegado + k * 12.5 : w.x + w.width - pegado - k * 12.5;
      barriles.push({ dx: xb - x, contenido: azar((izq ? c + k : c2 - k) * 5, f + w.colStart) < 0.5 ? 0 : 1 });
    }
    const yBase = dy > 0 ? (f + 1) * S - 3 : f * S + 7;
    C.pilas.push({
      tipo: 'barriles', x, yTope: yBase - 6, yBase, hw: ((c2 - c + 1) * S) / 2, hh: 3, dy, barriles,
      atras: c < cols / 2, arriba: [], estado: 'quieta', t: 0, wagon: w.id,
    });
  }
}

/** 🍽️ En el aviso del golpe, cada pieza de la mesa decide si se mueve, cuánto y cuándo (algunas se quedan). */
function planearVajilla(o, sentido, rng) {
  const K = CONFIG.caidas.vajilla;
  if (rng.chance(K.quieta)) { o.planDx = 0; return; }
  o.planDx = -sentido * rng.range(K.desliza[0], K.desliza[1]);
  o.deslDemora = rng.range(0, 0.3);
  o.correA = rng.range(3, 9);
  o.dura = CONFIG.caidas.caeDura * rng.range(0.6, 0.9);
}

/** 🍽️ La pieza se desliza por la tabla; si llega a la punta de la mesa, se cae (y queda en el piso, como todo). */
function deslizarVajilla(o, dt) {
  if (o.estado !== 'repisa' || !o.planDx) { o.deslizando = false; return; }
  o.deslDemora -= dt;
  if (o.deslDemora > 0) return;
  const s = Math.sign(o.planDx), paso = Math.min(Math.abs(o.planDx), CONFIG.caidas.vajilla.velocidad * dt);
  o.xRepisa += s * paso; o.x = o.xRepisa; o.planDx -= s * paso;
  if (o.xRepisa - o.hw < o.mesa.xa || o.xRepisa + o.hw > o.mesa.xb) {
    o.estado = 'cae'; o.t = 0; o.dir = s; o.enMesa = false; o.deslizando = false; o.yPiso0 = o.yPiso;
    return;
  }
  if (!o.planDx) o.deslizando = false;
}

/**
 * 🍽️ LA VAJILLA, pieza por pieza, puesta a mano: parada (en la mesa o en la alacena), tirada en el piso y rota (de un
 * tiro: abollada). De lata esmaltada, blanca con el borde azul; la cafetera de lata gris; el pan; las latas del café
 * y del azúcar; la olla de fierro.
 */
const VAJILLA_COL = { o: 0, b: 20, w: 17, s: 16, c: 3, h: 4, g: 24, G: 25, d: 23, p: 6, P: 7, R: 9, W: 17, E: 24, e: 23, K: 23, k: 31 };
const VAJILLA = {
  // --- de las mesas
  plato: { arriba: ['.bbbbb.', 'bwwwwwb', 'bwwwwwb', '.bbbbb.'], piso: ['.bbbbb.', 'bwwwwwb', '.bbbbb.'], roto: ['.bb.bb.', 'bwwsswb', '.bbbbb.'] },
  platoLleno: { arriba: ['.bbbbb.', 'bwchcwb', 'bwhchwb', '.bbbbb.'], piso: ['.bbbbb.ch.', 'bwwwwwbhch', '.bbbbb..c.'] },
  platoMedio: { arriba: ['.bbbbb.', 'bwwchwb', 'bwwwwwb', '.bbbbb.'], piso: ['.bbbbb..', 'bwwwwwbh', '.bbbbb..'] },
  jarro: { arriba: ['bbb.', 'wwwb', 'swwb', 'sww.'], piso: ['bbbb..', 'wwwwbc', 'ssss.c'] },
  cafetera: { arriba: ['.dd..', 'gGgg.', 'gGggd', 'gggg.', 'dddd.'], piso: ['.gggg..', 'dGGGGgd', '.gggg.c', '..cccc.'] },
  pan: { arriba: ['.pPp.', 'ppppp', '.hhh.'], piso: ['.pPp.', 'ppppp', '.hhh.'] },
  // --- de la alacena (🔁 los platos, apilados: parados de canto parecían cajitas; la olla, de fierro gris: negra era una mancha)
  platos: {
    arriba: ['...bbbbbbbb...', '.bbwwwwwwwwbb.', 'bwwwsssssswwwb', '.bbwwwwwwwwbb.', '.wwbbbbbbbbww.', '..bbbbbbbbbb..'],
    piso: ['.bbbbb.....bbbbb..', 'bwwwwwb...bwwwwwb.', '.bbbbb.....bbbbb..', '.....bbbbb........', '....bwwwwwb.......', '.....bbbbb........'],
    roto: ['.bb.bb.....bbbbb..', 'bwwsswb...bwswswb.', '.bbbbb.....bb.bb..', '.....bbbbb........', '....bwssswb.......', '.....bb.bb........'],
  },
  jarros: {
    arriba: ['.dd...........', 'gGgg..bbb.bbb.', 'gGggd.wwwbwwwb', 'gggg..swwbswwb', 'dddd..sww.sww.'],
    piso: ['..gggg..........', 'dgGGGgd...bwb...', '..gggg.c..bwwb..', '......ccc..bb.bb', '.......cc....bwb'],
  },
  latas: {
    arriba: ['.oooo..ooo..', 'oRRRRo.oEEo.', 'oWWWWo.oEeo.', 'oRRRRo.oEeo.', 'oRRRRo.oEeo.', '.oooo..ooo..'],
    piso: ['.oooooo......', 'oRRWRRRo.ooo.', '.oooooo.oEeEo', '..cccc...ooo.', '.cc..c.......'],
  },
  olla: {
    arriba: ['....oo....', '..oooooo..', '.oEEEEEEo.', 'oooooooooo', 'oEeeeeekEo', 'oEeeeeekEo', '.oEeeekEo.', '..oooooo..'],
    piso: ['....oooo....oo', '..ooeeeeoo.oEo', '.oEeeeeeeko.oo', 'oEeeeeeeeko...', '.oeeeeeeeko...', '..oooooooo....'],
  },
};

/** 🍽️ Una pieza de vajilla, con la base en (x, y) del mundo. */
function dibujarVajilla(r, o, frame, x, y) {
  const P = PASO(), V = VAJILLA[o.variante];
  const D = frame === 'arriba' ? V.arriba : frame === 'roto' ? (V.roto || V.piso) : V.piso;
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(x, Math.max(y, 34)) || 0) : 0;
  const w = D[0].length, h = D.length;
  pintarTapando(r.ctx, Math.round(x / P) - Math.floor(w / 2), Math.round(y / P) - h, w, h, luz, (R) => dibujarMapa(R, 0, 0, D, VAJILLA_COL));
}

/**
 * 🛢️ EL BARRIL DE COMIDA, de duelas de madera con dos zunchos de fierro (como el barril de agua del caboose, más chico).
 * Dibujos puestos a mano: PARADO (la tapa de tablas arriba, las duelas, los zunchos), CAYÉNDOSE (la tapa ya mira para
 * acá, achatada), ACOSTADO (rodando por el pasillo: arriba la panza, con los zunchos en arco, y abajo la tapa de frente)
 * y ROTO (un zuncho suelto, las duelas y el montón de lo que llevaba).
 * Rodando, la tapa da la vuelta en ocho cuadros (las juntas de las tablas y la marca quemada, cada uno a mano en
 * `TAPA_GIRA`) y por la panza corren las juntas de las duelas y el tapón (`PANZA_GIRA`, elegidos a mano para cada
 * cuadro): así se lee que rueda y no que se desliza. Sin tapa, se ve lo de adentro, siempre abajo (`TAPA_ABIERTA`).
 * `contenido`: 0 porotos, 1 harina (el de harina, con la tapa empolvada).
 */
const BARRIL = { o: 0, T: 6, t: 5, j: 4, L: 6, D: 5, d: 4, s: 3, z: 23, Z: 31 };
const TAPA_COL = { o: 0, T: 6, j: 4, r: 3, b: 31, 1: 1 };   // (🔁 la tapa, clara: de noche, en sombra, el barril tumbado era una mancha)
const CONTENIDO_COL = [{ C: 12, c: 47 }, { C: 17, c: 16 }, { C: 33, c: 33 }];   // (🚂 el 2: agua, la madera mojada)
export const BARRIL_PARADO = [
  '...oooooooooo...',
  '..oTTjTTTTjTTo..',
  '.oTTTjTTTTjTTto.',
  '.oLLDDDDDDDDDso.',
  '.ozzzzzzzzzzzzo.',
  '.oZZZZZZZZZZZZo.',
  'oLLDDdDDdDDdDDso',
  'oLLDDdDDdDDdDDso',
  'oLLDDdDDdDDdDDso',
  'oLLDDdDDdDDdDDso',
  'oLLDDdDDdDDdDDso',
  'oLLDDdDDdDDdDDso',
  '.oLDDdDDdDDdDso.',
  '.ozzzzzzzzzzzzo.',
  '.oZZZZZZZZZZZZo.',
  '.oLDDdDDdDDdDso.',
  '..oooooooooooo..',
];
/** La harina que quedó en la tapa del de harina (parado). */
const HARINA_EN_LA_TAPA = [[4, 1], [8, 2], [11, 1], [6, 2], [3, 2], [9, 1]];
/**
 * La panza del acostado, lo poco que se ve por encima de la tapa (desde acá, un barril tumbado es casi todo tapa): el
 * canto de la tapa de allá (el arco), el zuncho de allá en arco y la panza; abajo va la tapa de frente.
 * (🔁 Antes la panza era larga, con los dos zunchos: tumbado se leía como un barril parado.)
 */
const BARRIL_PANZA = [
  '.....oooooo.....',
  '...ooLLLDDDoo...',
  '..oDDzzzzzzDdo..',
  '.odzzZZZZZZzzdo.',
  '.ozZZLLLDDDZZzo.',
  'ozZDDLLLDDDDdZzo',
  'oZdDDLLLDDDDddZo',
  'osdDDDDDDDDDDdso',
  'ossDDDDDDDDDDsso',
  'osssssssssssssso',
  'osssssssssssssso',
];
/** Dónde empieza la panza en cada columna (el arco de la tapa de allá). */
const TOPE_PANZA = [5, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 2, 3, 5];
/** Por cuadro: en qué columnas se ven las juntas de las duelas y dónde va el tapón (corre de izquierda a derecha y se esconde). */
const PANZA_GIRA = [
  { juntas: [4, 7, 11], tapon: [7, 8] },
  { juntas: [2, 5, 10, 13], tapon: [13] },
  { juntas: [4, 7, 11], tapon: [14] },
  { juntas: [2, 5, 10, 13], tapon: [] },
  { juntas: [4, 7, 11], tapon: [] },
  { juntas: [2, 5, 10, 13], tapon: [] },
  { juntas: [4, 7, 11], tapon: [1] },
  { juntas: [2, 5, 10, 13], tapon: [2] },
];
/** La tapa de frente, dando la vuelta (de a un octavo, para el lado de las agujas del reloj): las tablas y la marca. */
const TAPA_GIRA = [
  ['.....oooooo.....', '...oorrrrrroo...', '..orrjTTTTjrro..', '.orTTjTbbTjTTro.', '.orTTjTbbTjTTro.', 'orTTTjTTTTjTTTro', 'orTTTjTTTTjTTTro', 'orTTTjTTTTjTTTro', 'orTTTjTTTTjTTTro', 'orTTTjTTTTjTTTro', '.orTTjTTTTjTTro.', '.orTTjTTTTjTTro.', '..orrjTTTTjrro..', '...oorrrrrroo...', '.....oooooo.....'],
  ['.....oooooo.....', '...oorrrrrroo...', '..orrTTTTjTrro..', '.orTTTTTjTTTTro.', '.orTTTTjTbbTTro.', 'orTTTTjTTbbTTjro', 'orTTTjTTTTTTjTro', 'orTTjTTTTTTjTTro', 'orTjTTTTTTjTTTro', 'orjTTTTTTjTTTTro', '.orTTTTTjTTTTro.', '.orTTTTjTTTTTro.', '..orrTjTTTTrro..', '...oorrrrrroo...', '.....oooooo.....'],
  ['.....oooooo.....', '...oorrrrrroo...', '..orrTTTTTTrro..', '.orTTTTTTTTTTro.', '.orTTTTTTTTTTro.', 'orjjjjjjjjjjjjro', 'orTTTTTTTTbbTTro', 'orTTTTTTTTbbTTro', 'orTTTTTTTTTTTTro', 'orjjjjjjjjjjjjro', '.orTTTTTTTTTTro.', '.orTTTTTTTTTTro.', '..orrTTTTTTrro..', '...oorrrrrroo...', '.....oooooo.....'],
  ['.....oooooo.....', '...oorrrrrroo...', '..orrTjTTTTrro..', '.orTTTTjTTTTTro.', '.orTTTTTjTTTTro.', 'orjTTTTTTjTTTTro', 'orTjTTTTTTjTTTro', 'orTTjTTTTTTjTTro', 'orTTTjTTTTTTjTro', 'orTTTTjTTbbTTjro', '.orTTTTjTbbTTro.', '.orTTTTTjTTTTro.', '..orrTTTTjTrro..', '...oorrrrrroo...', '.....oooooo.....'],
  ['.....oooooo.....', '...oorrrrrroo...', '..orrjTTTTjrro..', '.orTTjTTTTjTTro.', '.orTTjTTTTjTTro.', 'orTTTjTTTTjTTTro', 'orTTTjTTTTjTTTro', 'orTTTjTTTTjTTTro', 'orTTTjTTTTjTTTro', 'orTTTjTTTTjTTTro', '.orTTjTbbTjTTro.', '.orTTjTbbTjTTro.', '..orrjTTTTjrro..', '...oorrrrrroo...', '.....oooooo.....'],
  ['.....oooooo.....', '...oorrrrrroo...', '..orrTTTTjTrro..', '.orTTTTTjTTTTro.', '.orTTTTjTTTTTro.', 'orTTTTjTTTTTTjro', 'orTTTjTTTTTTjTro', 'orTTjTTTTTTjTTro', 'orTjTTTTTTjTTTro', 'orjTTbbTTjTTTTro', '.orTTbbTjTTTTro.', '.orTTTTjTTTTTro.', '..orrTjTTTTrro..', '...oorrrrrroo...', '.....oooooo.....'],
  ['.....oooooo.....', '...oorrrrrroo...', '..orrTTTTTTrro..', '.orTTTTTTTTTTro.', '.orTTTTTTTTTTro.', 'orjjjjjjjjjjjjro', 'orTTTTTTTTTTTTro', 'orTTbbTTTTTTTTro', 'orTTbbTTTTTTTTro', 'orjjjjjjjjjjjjro', '.orTTTTTTTTTTro.', '.orTTTTTTTTTTro.', '..orrTTTTTTrro..', '...oorrrrrroo...', '.....oooooo.....'],
  ['.....oooooo.....', '...oorrrrrroo...', '..orrTjTTTTrro..', '.orTTTTjTTTTTro.', '.orTTbbTjTTTTro.', 'orjTTbbTTjTTTTro', 'orTjTTTTTTjTTTro', 'orTTjTTTTTTjTTro', 'orTTTjTTTTTTjTro', 'orTTTTjTTTTTTjro', '.orTTTTjTTTTTro.', '.orTTTTTjTTTTro.', '..orrTTTTjTrro..', '...oorrrrrroo...', '.....oooooo.....'],
];
const TAPA_ABIERTA = ['.....oooooo.....', '...oorrrrrroo...', '..orr111111rro..', '.or1111111111ro.', '.or1111111111ro.', 'or111111111111ro', 'or111111111111ro', 'or111111111111ro', 'orCCCCCCCCCCCCro', 'orccccccccccccro', '.orccccccccccro.', '.orccccccccccro.', '..orrccccccrro..', '...oorrrrrroo...', '.....oooooo.....'];
const TAPA_CAYENDO = ['.....oooooo.....', '..ooorrrrrrooo..', '.orrTTTTTTTTrro.', 'orTTTTTTTTTTTTro', 'orTTTjTTTTjTTTro', 'orTTTjTTTTjTTTro', 'orTTTTTTTTTTTTro', '.orrTTTTTTTTrro.', '..ooorrrrrrooo..', '.....oooooo.....'];
const BARRIL_ROTO = [
  '..........ooooo.............',
  '.ooooo...oCCCCCo...oooooooo.',
  'oZZZZZo.oCCCCCCCo.oLLDDDDDDo',
  'oZ...Zo.oCcCCCcCCo.oooooooo.',
  'oZZZZZooCCCCcCCCCCo.oooooo..',
  '.ooooo.ocCCCCCCcCCCco.oDDDDo',
  '..c...occcccccccccccco.oooo.',
  '.c..c..ooooooooooooooo..c...',
  '..........c.....c.......c...',
];
const TAPA_TIRADA = ['..oooooooooo..', '.oTTjTTTjTTTo.', 'oTTTjTTTjTTTto', '.ottjtttjttto.', '..oooooooooo..'];
/**
 * 🛢️ EL BARRIL GRANDE, el del vagón cerrado *(Santi: "haría los barriles más grandes", sólo en el cerrado)*: el mismo
 * barril de duelas y zunchos, de 20 de ancho en vez de 16. Cada pose y cada cuadro de la vuelta, dibujados a mano otra vez
 * a su tamaño (no agrandados): PARADO, CAYÉNDOSE, ACOSTADO (la panza y la tapa de frente dando la vuelta en ocho), SIN
 * TAPA, ROTO y su tapa tirada.
 */
export const BARRIL_PARADO_G = [
  '....oooooooooooo....',
  '..ooTTTjTTTTjTTTto..',
  '.oTTTTjTTTTjTTTTtto.',
  '.oLLLDDDDDDDDDDDsso.',
  '.ozzzzzzzzzzzzzzzzo.',
  '.oZZZZZZZZZZZZZZZZo.',
  'oLLDDDdDDDdDDDdDDsso',
  'oLLDDDdDDDdDDDdDDsso',
  'oLLDDDdDDDdDDDdDDsso',
  'oLLDDDdDDDdDDDdDDsso',
  'oLLDDDdDDDdDDDdDDsso',
  'oLLDDDdDDDdDDDdDDsso',
  'oLLDDDdDDDdDDDdDDsso',
  'oLLDDDdDDDdDDDdDDsso',
  '.oLLDDdDDDdDDDdDDso.',
  '.ozzzzzzzzzzzzzzzzo.',
  '.oZZZZZZZZZZZZZZZZo.',
  '.oLLDDdDDDdDDDdDDso.',
  '..oLDDdDDDdDDDdDso..',
  '...oooooooooooooo...',
];
const HARINA_EN_LA_TAPA_G = [[5, 1], [9, 2], [13, 1], [8, 1], [4, 2], [14, 2], [11, 2]];
const BARRIL_PANZA_G = [
  '......oooooooo......',
  '....ooLLLLDDDDoo....',
  '...oDDzzzzzzzzDdo...',
  '..odzzZZZZZZZZzzdo..',
  '.odzZZLLLLDDDDZZzdo.',
  '.ozZDDLLLLDDDDDdZzo.',
  'ozZDDDLLLLDDDDDddZzo',
  'oZdDDDLLLLDDDDDDddZo',
  'osdDDDDDDDDDDDDDDdso',
  'ossDDDDDDDDDDDDDDsso',
  'ossDDDDDDDDDDDDDDsso',
  'osssssssssssssssssso',
  'osssssssssssssssssso',
];
const TOPE_PANZA_G = [6, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 3, 4, 6];
const PANZA_GIRA_G = [
  { juntas: [5, 9, 14], tapon: [9, 10] },
  { juntas: [3, 7, 12, 16], tapon: [16] },
  { juntas: [5, 9, 14], tapon: [18] },
  { juntas: [3, 7, 12, 16], tapon: [] },
  { juntas: [5, 9, 14], tapon: [] },
  { juntas: [3, 7, 12, 16], tapon: [] },
  { juntas: [5, 9, 14], tapon: [1] },
  { juntas: [3, 7, 12, 16], tapon: [3] },
];
/** La tapa de frente dando la vuelta, de a un octavo: las dos juntas de las tablas y la marca quemada. */
const TAPA_GIRA_G = [
  // 0: las juntas paradas, la marca arriba
  ['......oooooooo......', '....oorrrrrrrroo....', '...orrTjTTTTjTrro...', '..orTTTjTbbTjTTTro..', '.orTTTTjTbbTjTTTTro.', '.orTTTTjTTTTjTTTTro.',
    'orTTTTTjTTTTjTTTTTro', 'orTTTTTjTTTTjTTTTTro', 'orTTTTTjTTTTjTTTTTro', 'orTTTTTjTTTTjTTTTTro', 'orTTTTTjTTTTjTTTTTro', 'orTTTTTjTTTTjTTTTTro',
    '.orTTTTjTTTTjTTTTro.', '.orTTTTjTTTTjTTTTro.', '..orTTTjTTTTjTTTro..', '...orrTjTTTTjTrro...', '....oorrrrrrrroo....', '......oooooooo......'],
  // 1: las juntas en diagonal (/), la marca arriba a la derecha
  ['......oooooooo......', '....oorrrrrrrroo....', '...orrTTTTTTjTrro...', '..orTTTTTTTjTTTTro..', '.orTTTTTTTjTbbTTTro.', '.orTTTTTTjTTbbTTTro.',
    'orTTTTTTjTTTTTTTjTro', 'orTTTTTjTTTTTTTjTTro', 'orTTTTjTTTTTTTjTTTro', 'orTTTjTTTTTTTjTTTTro', 'orTTjTTTTTTTjTTTTTro', 'orTjTTTTTTTjTTTTTTro',
    '.orTTTTTTTjTTTTTTro.', '.orTTTTTTjTTTTTTTro.', '..orTTTTjTTTTTTTro..', '...orrTjTTTTTTrro...', '....oorrrrrrrroo....', '......oooooooo......'],
  // 2: las juntas acostadas, la marca a la derecha
  ['......oooooooo......', '....oorrrrrrrroo....', '...orrTTTTTTTTrro...', '..orTTTTTTTTTTTTro..', '.orTTTTTTTTTTTTTTro.', '.orTTTTTTTTTTTTTTro.',
    'orjjjjjjjjjjjjjjjjro', 'orTTTTTTTTTTTTTTTTro', 'orTTTTTTTTTTTTbbTTro', 'orTTTTTTTTTTTTbbTTro', 'orTTTTTTTTTTTTTTTTro', 'orjjjjjjjjjjjjjjjjro',
    '.orTTTTTTTTTTTTTTro.', '.orTTTTTTTTTTTTTTro.', '..orTTTTTTTTTTTTro..', '...orrTTTTTTTTrro...', '....oorrrrrrrroo....', '......oooooooo......'],
  // 3: las juntas en diagonal (\), la marca abajo a la derecha
  ['......oooooooo......', '....oorrrrrrrroo....', '...orrTjTTTTTTrro...', '..orTTTTjTTTTTTTro..', '.orTTTTTTjTTTTTTTro.', '.orTTTTTTTjTTTTTTro.',
    'orTjTTTTTTTjTTTTTTro', 'orTTjTTTTTTTjTTTTTro', 'orTTTjTTTTTTTjTTTTro', 'orTTTTjTTTTTTTjTTTro', 'orTTTTTjTTTTTTTjTTro', 'orTTTTTTjTTTTTTTjTro',
    '.orTTTTTTjTTbbTTTro.', '.orTTTTTTTjTbbTTTro.', '..orTTTTTTTjTTTTro..', '...orrTTTTTTjTrro...', '....oorrrrrrrroo....', '......oooooooo......'],
  // 4: las juntas paradas, la marca abajo
  ['......oooooooo......', '....oorrrrrrrroo....', '...orrTjTTTTjTrro...', '..orTTTjTTTTjTTTro..', '.orTTTTjTTTTjTTTTro.', '.orTTTTjTTTTjTTTTro.',
    'orTTTTTjTTTTjTTTTTro', 'orTTTTTjTTTTjTTTTTro', 'orTTTTTjTTTTjTTTTTro', 'orTTTTTjTTTTjTTTTTro', 'orTTTTTjTTTTjTTTTTro', 'orTTTTTjTTTTjTTTTTro',
    '.orTTTTjTTTTjTTTTro.', '.orTTTTjTbbTjTTTTro.', '..orTTTjTbbTjTTTro..', '...orrTjTTTTjTrro...', '....oorrrrrrrroo....', '......oooooooo......'],
  // 5: las juntas en diagonal (/), la marca abajo a la izquierda
  ['......oooooooo......', '....oorrrrrrrroo....', '...orrTTTTTTjTrro...', '..orTTTTTTTjTTTTro..', '.orTTTTTTTjTTTTTTro.', '.orTTTTTTjTTTTTTTro.',
    'orTTTTTTjTTTTTTTjTro', 'orTTTTTjTTTTTTTjTTro', 'orTTTTjTTTTTTTjTTTro', 'orTTTjTTTTTTTjTTTTro', 'orTTjTTTTTTTjTTTTTro', 'orTjTTTTTTTjTTTTTTro',
    '.orTTTbbTTjTTTTTTro.', '.orTTTbbTjTTTTTTTro.', '..orTTTTjTTTTTTTro..', '...orrTjTTTTTTrro...', '....oorrrrrrrroo....', '......oooooooo......'],
  // 6: las juntas acostadas, la marca a la izquierda
  ['......oooooooo......', '....oorrrrrrrroo....', '...orrTTTTTTTTrro...', '..orTTTTTTTTTTTTro..', '.orTTTTTTTTTTTTTTro.', '.orTTTTTTTTTTTTTTro.',
    'orjjjjjjjjjjjjjjjjro', 'orTTTTTTTTTTTTTTTTro', 'orTTbbTTTTTTTTTTTTro', 'orTTbbTTTTTTTTTTTTro', 'orTTTTTTTTTTTTTTTTro', 'orjjjjjjjjjjjjjjjjro',
    '.orTTTTTTTTTTTTTTro.', '.orTTTTTTTTTTTTTTro.', '..orTTTTTTTTTTTTro..', '...orrTTTTTTTTrro...', '....oorrrrrrrroo....', '......oooooooo......'],
  // 7: las juntas en diagonal (\), la marca arriba a la izquierda
  ['......oooooooo......', '....oorrrrrrrroo....', '...orrTjTTTTTTrro...', '..orTTTTjTTTTTTTro..', '.orTTTbbTjTTTTTTTro.', '.orTTTbbTTjTTTTTTro.',
    'orTjTTTTTTTjTTTTTTro', 'orTTjTTTTTTTjTTTTTro', 'orTTTjTTTTTTTjTTTTro', 'orTTTTjTTTTTTTjTTTro', 'orTTTTTjTTTTTTTjTTro', 'orTTTTTTjTTTTTTTjTro',
    '.orTTTTTTjTTTTTTTro.', '.orTTTTTTTjTTTTTTro.', '..orTTTTTTTjTTTTro..', '...orrTTTTTTjTrro...', '....oorrrrrrrroo....', '......oooooooo......'],
];
const TAPA_ABIERTA_G = [
  '......oooooooo......', '....oorrrrrrrroo....', '...orr11111111rro...', '..or111111111111ro..', '.or11111111111111ro.', '.or11111111111111ro.',
  'or1111111111111111ro', 'or1111111111111111ro', 'or1111111111111111ro', 'or1111111111111111ro', 'orCCCCCCCCCCCCCCCCro', 'orccccccccccccccccro',
  '.orccccccccccccccro.', '.orccccccccccccccro.', '..orccccccccccccro..', '...orrccccccccrro...', '....oorrrrrrrroo....', '......oooooooo......',
];
const TAPA_CAYENDO_G = [
  '......oooooooo......',
  '...ooorrrrrrrrooo...',
  '.oorrTTTTTTTTTTrroo.',
  'orrTTTTTTTTTTTTTTrro',
  'orTTTTTjTTTTjTTTTTro',
  'orTTTTTjTTTTjTTTTTro',
  'orTTTTTjTTTTjTTTTTro',
  'orTTTTTTTTTTTTTTTTro',
  'orrTTTTTTTTTTTTTTrro',
  '.oorrTTTTTTTTTTrroo.',
  '...ooorrrrrrrrooo...',
  '......oooooooo......',
];
const BARRIL_ROTO_G = [
  '............ooooooo...............',
  '.ooooooo...oCCCCCCCo...oooooooooo.',
  'oZZZZZZZo.oCCCCcCCCCo.oLLLDDDDDDDo',
  'oZ.....Zo.oCcCCCCCcCo..oooooooooo.',
  'oZ.....ZooCCCCCcCCCCCo.oLLDDDDDDo.',
  'oZZZZZZZoCCCcCCCCCCCCCo..oooooooo.',
  '.ooooooo.ocCCCCCCCcCCCCCo.oDDDDDo.',
  '..c....occcccccccccccccco..ooooo..',
  '.c..c..oooooooooooooooooo...c.....',
  '....c.......c.....c.........c.....',
  '..........c..............c........',
];
const TAPA_TIRADA_G = [
  '..oooooooooooooo..',
  '.oTTTjTTTTjTTTTTo.',
  'oTTTTjTTTTjTTTTTto',
  'oTTTTjTTTTjTTTTTto',
  '.otttjttttjttttto.',
  '..oooooooooooooo..',
];
/** Cuánto mide cada pose del barril grande (20 de ancho). */
export const ALTO_BARRIL_G = { parado: BARRIL_PARADO_G.length, inclinado: BARRIL_PARADO_G.length, acostado: 7 + TAPA_GIRA_G[0].length };

/** 🛢️ El barril grande, en su lienzo de 20 de ancho (lo mismo que `pintarBarril`). */
function pintarBarrilGrande(R, pose, cuadro, contenido, abierto) {
  if (pose === 'parado') {
    dibujarMapa(R, 0, 0, BARRIL_PARADO_G, BARRIL);
    if (contenido) for (const [x, y] of HARINA_EN_LA_TAPA_G) R(x, y, 1, 1, 17);
    return;
  }
  if (pose === 'inclinado') { dibujarMapa(R, 0, 7, BARRIL_PARADO_G.slice(7), BARRIL); dibujarMapa(R, 0, 0, TAPA_CAYENDO_G, TAPA_COL); return; }
  const k = ((cuadro % 8) + 8) % 8;
  dibujarMapa(R, 0, 0, BARRIL_PANZA_G, BARRIL);
  const G = PANZA_GIRA_G[k];
  for (const jx of G.juntas) for (let y = TOPE_PANZA_G[jx] + 1; y < BARRIL_PANZA_G.length; y++) {
    const ch = BARRIL_PANZA_G[y][jx];
    if (ch === 'L' || ch === 'D' || ch === 'd') R(jx, y, 1, 1, ch === 'd' ? 3 : 4);
  }
  for (const tx of G.tapon) { R(tx, TOPE_PANZA_G[tx] + 4, 1, 1, 0); R(tx, TOPE_PANZA_G[tx] + 5, 1, 1, 31); }
  dibujarMapa(R, 0, 7, abierto ? TAPA_ABIERTA_G : TAPA_GIRA_G[k], { ...TAPA_COL, ...CONTENIDO_COL[contenido || 0] });
}

/** Cuánto mide cada pose del barril (16 de ancho). */
export const ALTO_BARRIL = { parado: BARRIL_PARADO.length, inclinado: 17, acostado: 21 };

/**
 * 🛢️ Pinta el barril en su lienzo de 16 de ancho: `pose` 'parado', 'inclinado' o 'acostado'; `cuadro`, la vuelta (0 a 7);
 * `abierto`: se le saltó la tapa.
 */
export function pintarBarril(R, pose, cuadro, contenido, abierto = false, grande = false) {
  // (📦 `grande`: el del cerrado, de 20 de ancho: ver `BARRIL_PARADO_G`.)
  if (grande) return pintarBarrilGrande(R, pose, cuadro, contenido, abierto);
  if (pose === 'parado') {
    dibujarMapa(R, 0, 0, BARRIL_PARADO, BARRIL);
    if (contenido) for (const [x, y] of HARINA_EN_LA_TAPA) R(x, y, 1, 1, 17);
    return;
  }
  const k = ((cuadro % 8) + 8) % 8;
  const panza = (filas) => {
    dibujarMapa(R, 0, 0, BARRIL_PANZA.slice(0, filas), BARRIL);
    const G = PANZA_GIRA[pose === 'acostado' ? k : 0];
    for (const jx of G.juntas) for (let y = TOPE_PANZA[jx] + 1; y < filas; y++) {
      const ch = BARRIL_PANZA[y][jx];
      if (ch === 'L' || ch === 'D' || ch === 'd') R(jx, y, 1, 1, ch === 'd' ? 3 : 4);
    }
    for (const tx of G.tapon) { R(tx, TOPE_PANZA[tx] + 4, 1, 1, 0); R(tx, TOPE_PANZA[tx] + 5, 1, 1, 31); }
  };
  // Cayéndose: la tapa de arriba ya casi de frente, y debajo lo que queda a la vista de las duelas.
  if (pose === 'inclinado') { dibujarMapa(R, 0, 6, BARRIL_PARADO.slice(6), BARRIL); dibujarMapa(R, 0, 0, TAPA_CAYENDO, TAPA_COL); return; }
  panza(BARRIL_PANZA.length);
  dibujarMapa(R, 0, 6, abierto ? TAPA_ABIERTA : TAPA_GIRA[k], { ...TAPA_COL, ...CONTENIDO_COL[contenido || 0] });
}

/** 🛢️ El barril reventado: queda en el piso con su montón, y lo que llevaba desparramado alrededor. */
export function barrilRoto(C, x, yPiso, contenido, grande = false) {
  C.objetos.push({ tipo: grande ? 'barrilG' : 'barril', variante: contenido || 0, peso: 'nada', hw: grande ? 12 : 10, x, xRepisa: x, yRepisa: yPiso, yPared: yPiso - 2 * CONFIG.tileSize, yPiso, fijo: true, estado: 'roto', t: 0, dir: 0 });
  for (let k = 0; k < (grande ? 22 : 16); k++) derramar(C, x + (azar(k, Math.round(x)) - 0.5) * (grande ? 40 : 32), yPiso - 4 + (azar(Math.round(x), k) - 0.5) * 10, contenido, k % 3);
}

/** 🛢️ La tapa que se le saltó a un barril, tirada en el piso (se desliza con los sacudones, se rompe de un tiro). */
export function tapaSaltada(C, x, yPiso, grande = false) {
  C.objetos.push({ tipo: grande ? 'tapaG' : 'tapa', peso: 'nada', hw: grande ? 7 : 5, x, xRepisa: x, yRepisa: yPiso, yPared: yPiso - 2 * CONFIG.tileSize, yPiso, estado: 'piso', t: 0, dir: 0 });
}

/** 🛢️ Un puñado de lo que lleva el barril (porotos o harina), en el piso. */
export function derramar(C, x, y, contenido, k) {
  C.derrames.push({ x, y, c: contenido || 0, k, nace: C.reloj || 0 });
  if (C.derrames.length > 900) C.derrames.shift();
}

/**
 * Un puñado en el piso: porotos (0), harina (1) o agua (2). 🚂 El agua es la madera mojada, más oscura, con algún brillo,
 * y se va secando: en `SECA_AGUA` segundos se achica y desaparece. 🥩 Y la gota de jugo de una res baleada (3): una
 * manchita rojo oscuro que se queda en la madera.
 */
const SECA_AGUA = 90;
function pintarDerrame(r, q, P, reloj) {
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(q.x, q.y) || 0) : 0;
  const R = pintor(r.ctx, Math.round(q.x / P), Math.round(q.y / P), luz);
  if (q.c === 2) {
    const edad = (reloj - (q.nace || 0)) / SECA_AGUA;
    if (edad >= 1) return;
    if (edad > 0.6) { R(0, 0, 1, 1, 33); return; }
    R(0, 0, 3, 1, 33); if (q.k === 2) R(0, 1, 2, 1, 33); if (q.k === 1) R(1, 0, 1, 1, 30);
    return;
  }
  if (q.c === 3) { R(0, 0, q.k ? 2 : 1, 1, 8); if (q.k === 2) R(0, 1, 1, 1, 8); return; }
  if (q.c) { R(0, 0, 2, 1, q.k ? 16 : 17); if (q.k === 2) R(1, 1, 1, 1, 16); }
  else { R(0, 0, 1, 1, q.k ? 47 : 12); if (q.k === 2) R(1, 1, 1, 1, 47); }
}

DIBUJOS.barril = {
  roto: { w: 28, h: 9, pintar: (R, v) => dibujarMapa(R, 0, 0, BARRIL_ROTO, { o: 0, Z: 31, L: 6, D: 5, ...CONTENIDO_COL[v || 0] }) },
};
DIBUJOS.tapa = {
  piso: { w: 14, h: 5, pintar: (R) => dibujarMapa(R, 0, 0, TAPA_TIRADA, { o: 0, T: 6, t: 5, j: 4 }) },
  // Rota: partida en dos.
  roto: { w: 16, h: 5, pintar: (R) => { dibujarMapa(R, 0, 0, TAPA_TIRADA.map((f) => f.slice(0, 7)), { o: 0, T: 6, t: 5, j: 4 }); dibujarMapa(R, 9, 0, TAPA_TIRADA.map((f) => f.slice(7)), { o: 0, T: 6, t: 5, j: 4 }); } },
};

// (📦 Los del barril grande del cerrado.)
DIBUJOS.barrilG = {
  roto: { w: 34, h: 11, pintar: (R, v) => dibujarMapa(R, 0, 0, BARRIL_ROTO_G, { o: 0, Z: 31, L: 6, D: 5, ...CONTENIDO_COL[v || 0] }) },
};
DIBUJOS.tapaG = {
  piso: { w: 18, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, TAPA_TIRADA_G, { o: 0, T: 6, t: 5, j: 4 }) },
  roto: { w: 20, h: 6, pintar: (R) => { dibujarMapa(R, 0, 0, TAPA_TIRADA_G.map((f) => f.slice(0, 9)), { o: 0, T: 6, t: 5, j: 4 }); dibujarMapa(R, 11, 0, TAPA_TIRADA_G.map((f) => f.slice(9)), { o: 0, T: 6, t: 5, j: 4 }); } },
};

// --------------------------------------------------------------------------------------------------- el dormitorio

/**
 * 🛏️ EL DORMITORIO *(Santi eligió "sólo el lavatorio", nada desde arriba en los camarotes de abajo, "el baúl de camarote
 * y pila de valijas: las dos cosas para que no sea todo igual" y que el frenazo despierte a los que duermen)*:
 *  - EL LAVATORIO de cada camarote de arriba: la jarra y la palangana de loza (las mismas que dibujaba el dibujo fijo)
 *    se tambalean, caen delante del mueble y se rompen: quedan los pedazos y el charco que moja la madera. Caen de poca
 *    altura: no lastiman.
 *  - EL SACO del perchero se cae del gancho, sin lastimar.
 *  - EN LOS RINCONES DE LAS PUERTAS, pegados a la pared: en uno, un baúl de camarote de lona y tablas (el de primera
 *    clase, de clase media: se vuelca hacia el pasillo, te tira al piso, quieto choca y cada sacudón lo vuelve a mover);
 *    en el otro, una pila de valijas sobre un baúl que no se mueve (las valijas salen deslizándose). Cuál va en cada
 *    rincón, se sortea en cada tren.
 * (Los que duermen se despiertan con el chirrido: ver `cubrirPasajeros` en scenes/raidScene.js.)
 */
function dormitorio(C, train, w) {
  const map = train.map, S = map.size, tc = CONFIG.tresCuartos, P = PASO();
  const cols = Math.round(w.width / S);
  const casilla = (c, f) => (map.grid[f] || [])[w.colStart + c];
  const esPared = (f) => casilla(Math.floor(cols / 2), f) === '#' || casilla(Math.floor(cols / 2), f) === 'W';
  let filasArriba = 0; while (esPared(filasArriba)) filasArriba++;
  const x0 = Math.floor(w.x / P) * P, yArr = -tc.alturaPared, yCara = 8;
  const ax = (u) => Math.round((u - x0) / P), ay = (u) => Math.round((u - yArr) / P);
  const deAx = (pt) => x0 + pt * P, deAy = (pt) => yArr + pt * P;
  // --- el lavatorio, al lado de la cabecera de cada cama de arriba (las mismas cuentas que world/estiloNuevo/vagones.js).
  for (let c = 0; c < cols; c++) {
    const f = filasArriba;
    if (casilla(c, f) !== 'S' || casilla(c - 1, f) === 'S') continue;
    let c2 = c; while (casilla(c2 + 1, f) === 'S') c2++;
    const lx = ax(w.x + (c2 + 1) * S) - 1 + 3, LD = 7, LH = 11;
    const lyA = ay(f * S), lt = lyA - LH;
    const base = (lyA + LD) * P + yArr, yPiso = base + 3;
    for (const [tipo, px, k] of [['palangana', lx + 2, 0], ['jarra', lx + 9, 1]]) {
      const D = DIBUJOS[tipo].arriba, xw = deAx(px + Math.floor(D.w / 2));
      C.objetos.push({
        tipo, peso: 'nada', hw: 4, x: xw, xRepisa: xw, yRepisa: deAy(lt + 6), yPared: base + 0.001 + k * 0.001,
        yPiso: yPiso + Math.round(azar(c, k + 3) * 4) + k * 2, rompeAlCaer: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
      });
    }
  }
  // --- el saco de cada perchero (al lado de cada tabique de arriba, como la lámpara: ver `faroles` del dormitorio).
  for (let c = 1; c < cols - 1; c++) {
    if (casilla(c, filasArriba) !== '#' || casilla(c - 1, filasArriba) === '#') continue;
    const hx = ax(w.x + c * S) - 6 - 22, hy = yCara + 9, xw = deAx(hx + 1);
    C.objetos.push({
      tipo: 'saco', peso: 'nada', hw: 5, x: xw, xRepisa: xw, yRepisa: deAy(hy + 17), yPared: filasArriba * S,
      yPiso: filasArriba * S + 4 + Math.round(azar(c, 5) * 4), corre: 3, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  }
  // --- los rincones de las puertas: el de atrás, abajo a la izquierda; el de adelante, arriba a la derecha. La pared
  // de la punta del dormitorio va en la línea de adentro de la columna de la punta (`paredAdentro`).
  const baulAtras = azar(w.colStart, 77) < 0.5;
  for (const [c, f, atras] of [[1, 6, true], [cols - 2, 3, false]]) {
    if (casilla(c, f) !== '.' || casilla(atras ? c + 1 : c - 1, f) !== '.') continue;
    const cara = atras ? w.x + S : w.x + (cols - 1) * S;              // la cara de adentro de la pared de la punta
    if (baulAtras === atras) {
      C.pilas.push({
        tipo: 'baul', lona: true, x: cara + (atras ? 1 : -1) * 12, yTope: f * S + 2, yBase: (f + 1) * S - 2, hw: 11, hh: 5, atras,
        arriba: [], estado: 'quieta', t: 0, wagon: w.id,
      });
    } else {
      // (🔁 En pirámide, acostadas: dos abajo y una arriba *(Santi: "me imaginaba algo más como una pirámide de valijas, no
      // una torre, así queda más chata y tapa menos la vista")*. La primera de la lista es la de arriba: sale primero.)
      C.pilas.push({
        tipo: 'valijas', x: cara + (atras ? 1 : -1) * 16, yTope: f * S + 2, yBase: (f + 1) * S - 2, hw: 15, hh: 5, atras,
        arriba: [0, 1, 2].map((i) => ({ variante: Math.floor(azar(c + i, f) * 3) })), estado: 'quieta', t: 0, wagon: w.id,
      });
    }
  }
}

/**
 * 🛏️ EL BAÚL DE CAMAROTE, de clase media: el mismo baúl de primera clase (el mismo dibujo, hecho a mano), pero de lona
 * cruda sobre tablas, con flejes de madera y herrajes de fierro en vez de cuero y bronce. `deLona(R)` devuelve un pintor
 * que cambia esos colores al pintar.
 */
const LONA_DEL_BAUL = { 12: 15, 13: 16, 11: 14, 47: 4, 6: 23, 7: 24, 32: 5 };
export function deLona(R) {
  return (x, y, w, h, i) => R(x, y, w, h, LONA_DEL_BAUL[i] ?? i);
}

// 🫗 La loza del lavatorio y el saco del perchero, puestos a mano: arriba (en su lugar) y rotos/tirados en el piso. El
// charco ('m') es la madera mojada, más oscura, con algún brillo ('h').
const LOZA = { o: 0, b: 20, w: 17, s: 16, h: 30, m: 33 };
const PANO = { o: 0, c: 33, L: 34, d: 32 };
const PALANGANA_ROTA = ['....mmmmmmm...', '..mmmmhmmmmmm.', '.mmbwmmmmwbmmm', 'mmmwwbmmmbbmm.', '.mmmmmmhmmmm..', '...mmmmmmm....'];
const JARRA_ROTA = ['..mmmmmmm...', '.mmwwmhmmmm.', 'mmmmmmmwsmmm', '.mwmmmmmmmm.', '...mmmmm..w.'];
DIBUJOS.palangana = {
  arriba: { w: 8, h: 5, pintar: (R) => dibujarMapa(R, 0, 0, ['.bbbbbb.', 'bwhhwwwb', 'bwwwwwwb', 'bwwwwwwb', '.bbbbbb.'], LOZA) },
  piso: { w: 14, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, PALANGANA_ROTA, LOZA) },
  roto: { w: 14, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, PALANGANA_ROTA, LOZA) },
};
DIBUJOS.jarra = {
  arriba: { w: 5, h: 10, pintar: (R) => dibujarMapa(R, 0, 0, ['ooooo', 'ohhho', 'owwso', 'owwso', 'owwso', 'owwso', 'owwso', 'owwso', 'owwso', 'ooooo'], LOZA) },
  piso: { w: 12, h: 5, pintar: (R) => dibujarMapa(R, 0, 0, JARRA_ROTA, LOZA) },
  roto: { w: 12, h: 5, pintar: (R) => dibujarMapa(R, 0, 0, JARRA_ROTA, LOZA) },
};
const SACO_TIRADO = ['..oooooooo....', '.oLLccccccoo..', 'occcdccccLcco.', 'occcccdcccccco', '.ooccccccdcco.', '...ooooooooo..'];
DIBUJOS.saco = {
  // Colgado: los hombros caídos, el cuerpo, la abertura y la manga, de paño marrón (el mismo del dibujo fijo).
  arriba: { w: 10, h: 15, pintar: (R) => dibujarMapa(R, 0, 0, ['oooooooooo', 'oLLLLLLLLo', 'oLcccdccco', 'oLcccdccco', 'oLcccdcdco', 'oLcccdcdco', 'oLcccdcdco', 'oLcccdcdco', 'oLcccdcdco', 'oLcccdcdco', 'oLcccdcdco', 'oLcccdcdco', 'oLcccdcdco', 'occcccccco', 'oooooooooo'], PANO) },
  // Tirado: arrugado en el piso.
  piso: { w: 14, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, SACO_TIRADO, PANO) },
  roto: { w: 14, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, SACO_TIRADO, PANO) },
};

// ------------------------------------------------------------------------------------------------------ el caboose

/**
 * 🚂 EL CABOOSE *(Santi eligió que la rueda del freno "salga rodando", que caigan los faroles de señales y la cafetera, y
 * que lo mojado "sólo se vea"; el canasto de la leña no se mueve: "es pesadísimo")*:
 *  - LOS DOS FAROLES DE SEÑALES de arriba del cofre (rojo y verde) se tambalean, caen y se les rompe el vidrio de color
 *    (livianos: media vida).
 *  - LA CAFETERA de arriba de la estufa se cae y vuelca el café en el piso (liviana).
 *  - LA RUEDA DEL FRENO DE MANO, apoyada contra el cajón de repuestos, sale rodando por el pasillo de canto (los rayos
 *    dan la vuelta); cuando pierde fuerza se tambalea y cae acostada. Rodando te tira al piso; acostada es parte del
 *    piso: un sacudón la corre, un tiro no le hace nada (es de fierro), la dinamita la parte.
 *  - EL BARRIL DE AGUA se vuelca hacia el pasillo: el agua hace un charco grande, el balde de al lado queda volcado, y
 *    el barril rueda vacío dejando un rastro de agua; lo mojado se va secando de a poco.
 * Las posiciones las anota el dibujo fijo cuando dibuja el vagón (`w._caboose`, world/estiloNuevo/vagones.js): estas
 * cosas se arman recién cuando están (ver `armarPendientes`).
 */
function caboose(C, w) {
  const A = w._caboose, P = PASO(), map = C.train.map, S = map.size;
  const x0 = Math.floor(w.x / P) * P, yArr = -CONFIG.tresCuartos.alturaPared;
  const deAx = (pt) => x0 + pt * P, deAy = (pt) => yArr + pt * P;
  if (A.faroles) A.faroles.lista.forEach((F, k) => {
    const xw = deAx(F.px + 4);
    C.objetos.push({
      tipo: 'farolSenal', variante: F.rojo ? 0 : 1, peso: 'liviano', hw: 5, x: xw, xRepisa: xw, yRepisa: deAy(F.py + 10),
      yPared: A.faroles.base + 0.001 + k * 0.001, yPiso: deAy(A.faroles.yb) + 4 + k * 3, rompeAlCaer: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  });
  if (A.cafetera) {
    const xw = deAx(A.cafetera.px + 3);
    C.objetos.push({
      tipo: 'cafeteraEstufa', peso: 'liviano', hw: 4, x: xw, xRepisa: xw, yRepisa: deAy(A.cafetera.py + 6), yPared: 2 * S,
      yPiso: 2 * S + 3, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  }
  if (A.rueda) {
    const x = deAx(A.rueda.rx), cols = Math.round(w.width / S);
    C.pilas.push({
      // (Delante del cajón contra el que se apoya: se ordena un poco después que él.)
      tipo: 'rueda', x, yTope: A.rueda.base - 8, yBase: A.rueda.base + 0.005, hw: 7, hh: 4, atras: (x - w.x) / S < cols / 2,
      px: A.rueda.rx, py: A.rueda.ry, x0, yArr, base: A.rueda.base, cajonX2: deAx(A.rueda.cajonX2), arriba: [], estado: 'quieta', t: 0, wagon: w.id,
    });
  }
  if (A.barril) {
    const B = A.barril, cols = Math.round(w.width / S);
    C.pilas.push({
      tipo: 'barrilAgua', clave: B.clave, x: deAx(B.bx + B.bw / 2), yTope: deAy(B.piso) - 6, yBase: deAy(B.piso), hw: 9, hh: 4,
      atras: B.c < cols / 2, dy: B.f < map.rows / 2 ? 1 : -1, baldeX: deAx(B.baldeX + 6), celdas: [B.c, B.c2, B.f, w.colStart],
      arriba: [], estado: 'quieta', t: 0, wagon: w.id,
    });
  }
}

/** 🚂 Las cosas que esperan que el dibujo fijo las ubique (el caboose): se arman la primera vez que están. */
/**
 * 🥩 LA MEDIA RES DEL REFRIGERADO, DE PERFIL Y SIMPLE *(Santi: "quiero cambiar el dibujo de las reses, se ven raras y con
 * muchos detalles"; eligió "A y B mezcladas")*: el lomo recto a la izquierda con su franja de grasa, y la panza
 * contorneada a la derecha: la pata arriba, colgada del garrón; el muslo que se abre, la cintura angosta, el pecho ancho
 * y el cogote abajo. 'A': la carne roja, tres rojos y la grasa del lomo. 'B': la misma cubierta de grasa blanca; la carne
 * asoma en el corte del garrón y en el cogote. 🔁 Antes, tres reses llenas de detalle (costillas blancas, espinazo, el
 * corte), que se leían raro.
 *  - `RES_COLGADA`: colgada, en sus cinco inclinaciones desde el gancho (de -2 a 2): la res entera, dura, corrida en
 *    escalones desde el garrón hasta dos o cuatro puntos en la punta. En un lienzo de 20, con el gancho en la columna 7;
 *    las primeras tres filas son el gancho (se queda colgado cuando la res se cae).
 *  - `RES_INCLINADA` y `RES_TIRADA`: cayéndose (con el cogote ya en el piso) y tirada a lo largo, el lomo arriba. Para
 *    cada lado, [izquierda, derecha]: la de la izquierda es la de la derecha espejada.
 * (La 'A' colgada, la inclinada y la tirada son mapas a mano; la 'B' es la 'A' con los colores de la grasa, y las
 * inclinaciones, la derecha corrida en escalones.) Las usa el dibujo fijo (world/estiloNuevo/vagones.js) y la que se
 * cae (`refri`).
 */
export const RES_COLGADA = {
  A: [
    [
      '.......o............',
      '......oHo...........',
      '......oHo...........',
      '......oBo...........',
      '.....oFLRo..........',
      '.....oFLRo..........',
      '.....oFLRRo.........',
      '....oFLRRRo.........',
      '....oFLRRRRo........',
      '....oFLRRRRRo.......',
      '....oFLRRRRRRo......',
      '....oFLRRRRRRo......',
      '....oFLRRRRRro......',
      '....oFLRRRRrro......',
      '...oFLRRRRro........',
      '...oFLRRRro.........',
      '...oFLRRRo..........',
      '...oFLRRRo..........',
      '...oFLRRRo..........',
      '...oFLRRRRo.........',
      '...oFLRRRRRo........',
      '...oFLRRRRRRo.......',
      '..oFLRRRRRRro.......',
      '..oFLRRRRRRro.......',
      '..oFLRRRRRRro.......',
      '..oFLRRRRRrro.......',
      '..oFLRRRRRro........',
      '..oFLRRRRrro........',
      '..oFLRRRrro.........',
      '..oFLRrro...........',
      '..oFLrro............',
      '...oLro.............',
      '....oo..............',
      '....................',
    ],
    [
      '.......o............',
      '......oHo...........',
      '......oHo...........',
      '......oBo...........',
      '.....oFLRo..........',
      '.....oFLRo..........',
      '.....oFLRRo.........',
      '.....oFLRRRo........',
      '.....oFLRRRRo.......',
      '.....oFLRRRRRo......',
      '.....oFLRRRRRRo.....',
      '....oFLRRRRRRo......',
      '....oFLRRRRRro......',
      '....oFLRRRRrro......',
      '....oFLRRRRro.......',
      '....oFLRRRro........',
      '....oFLRRRo.........',
      '....oFLRRRo.........',
      '....oFLRRRo.........',
      '....oFLRRRRo........',
      '....oFLRRRRRo.......',
      '....oFLRRRRRRo......',
      '....oFLRRRRRRro.....',
      '....oFLRRRRRRro.....',
      '....oFLRRRRRRro.....',
      '...oFLRRRRRrro......',
      '...oFLRRRRRro.......',
      '...oFLRRRRrro.......',
      '...oFLRRRrro........',
      '....oFLRrro.........',
      '....oFLrro..........',
      '.....oLro...........',
      '......oo............',
      '....................',
    ],
    [
      '.......o............',
      '......oHo...........',
      '......oHo...........',
      '......oBo...........',
      '.....oFLRo..........',
      '.....oFLRo..........',
      '.....oFLRRo.........',
      '.....oFLRRRo........',
      '.....oFLRRRRo.......',
      '.....oFLRRRRRo......',
      '.....oFLRRRRRRo.....',
      '.....oFLRRRRRRo.....',
      '.....oFLRRRRRro.....',
      '.....oFLRRRRrro.....',
      '.....oFLRRRRro......',
      '.....oFLRRRro.......',
      '.....oFLRRRo........',
      '.....oFLRRRo........',
      '.....oFLRRRo........',
      '.....oFLRRRRo.......',
      '.....oFLRRRRRo......',
      '.....oFLRRRRRRo.....',
      '.....oFLRRRRRRro....',
      '.....oFLRRRRRRro....',
      '.....oFLRRRRRRro....',
      '.....oFLRRRRRrro....',
      '.....oFLRRRRRro.....',
      '.....oFLRRRRrro.....',
      '.....oFLRRRrro......',
      '......oFLRrro.......',
      '......oFLrro........',
      '.......oLro.........',
      '........oo..........',
      '....................',
    ],
    [
      '.......o............',
      '......oHo...........',
      '......oHo...........',
      '......oBo...........',
      '.....oFLRo..........',
      '.....oFLRo..........',
      '.....oFLRRo.........',
      '.....oFLRRRo........',
      '.....oFLRRRRo.......',
      '.....oFLRRRRRo......',
      '.....oFLRRRRRRo.....',
      '......oFLRRRRRRo....',
      '......oFLRRRRRro....',
      '......oFLRRRRrro....',
      '......oFLRRRRro.....',
      '......oFLRRRro......',
      '......oFLRRRo.......',
      '......oFLRRRo.......',
      '......oFLRRRo.......',
      '......oFLRRRRo......',
      '......oFLRRRRRo.....',
      '......oFLRRRRRRo....',
      '......oFLRRRRRRro...',
      '......oFLRRRRRRro...',
      '......oFLRRRRRRro...',
      '.......oFLRRRRRrro..',
      '.......oFLRRRRRro...',
      '.......oFLRRRRrro...',
      '.......oFLRRRrro....',
      '........oFLRrro.....',
      '........oFLrro......',
      '.........oLro.......',
      '..........oo........',
      '....................',
    ],
    [
      '.......o............',
      '......oHo...........',
      '......oHo...........',
      '......oBo...........',
      '.....oFLRo..........',
      '.....oFLRo..........',
      '.....oFLRRo.........',
      '......oFLRRRo.......',
      '......oFLRRRRo......',
      '......oFLRRRRRo.....',
      '......oFLRRRRRRo....',
      '......oFLRRRRRRo....',
      '......oFLRRRRRro....',
      '......oFLRRRRrro....',
      '.......oFLRRRRro....',
      '.......oFLRRRro.....',
      '.......oFLRRRo......',
      '.......oFLRRRo......',
      '.......oFLRRRo......',
      '.......oFLRRRRo.....',
      '.......oFLRRRRRo....',
      '.......oFLRRRRRRo...',
      '........oFLRRRRRRro.',
      '........oFLRRRRRRro.',
      '........oFLRRRRRRro.',
      '........oFLRRRRRrro.',
      '........oFLRRRRRro..',
      '........oFLRRRRrro..',
      '........oFLRRRrro...',
      '..........oFLRrro...',
      '..........oFLrro....',
      '...........oLro.....',
      '............oo......',
      '....................',
    ],
  ],
  B: [
    [
      '.......o............',
      '......oHo...........',
      '......oHo...........',
      '......oBo...........',
      '.....oFLRo..........',
      '.....offFo..........',
      '.....offFFo.........',
      '....offFFFo.........',
      '....offFFFFo........',
      '....offFFFFFo.......',
      '....offFFFFFFo......',
      '....offFFFFFFo......',
      '....offFFFFFgo......',
      '....offFFFFggo......',
      '...offFFFFgo........',
      '...offFFFgo.........',
      '...offFFFo..........',
      '...offFFFo..........',
      '...offFFFo..........',
      '...offFFFFo.........',
      '...offFFFFFo........',
      '...offFFFFFFo.......',
      '..offFFFFFFgo.......',
      '..offFFFFFFgo.......',
      '..offFFFFFFgo.......',
      '..offFFFFFggo.......',
      '..offFFFFFgo........',
      '..offFFFFggo........',
      '..offFFFggo.........',
      '..oFLRrro...........',
      '..oFLrro............',
      '...oLro.............',
      '....oo..............',
      '....................',
    ],
    [
      '.......o............',
      '......oHo...........',
      '......oHo...........',
      '......oBo...........',
      '.....oFLRo..........',
      '.....offFo..........',
      '.....offFFo.........',
      '.....offFFFo........',
      '.....offFFFFo.......',
      '.....offFFFFFo......',
      '.....offFFFFFFo.....',
      '....offFFFFFFo......',
      '....offFFFFFgo......',
      '....offFFFFggo......',
      '....offFFFFgo.......',
      '....offFFFgo........',
      '....offFFFo.........',
      '....offFFFo.........',
      '....offFFFo.........',
      '....offFFFFo........',
      '....offFFFFFo.......',
      '....offFFFFFFo......',
      '....offFFFFFFgo.....',
      '....offFFFFFFgo.....',
      '....offFFFFFFgo.....',
      '...offFFFFFggo......',
      '...offFFFFFgo.......',
      '...offFFFFggo.......',
      '...offFFFggo........',
      '....oFLRrro.........',
      '....oFLrro..........',
      '.....oLro...........',
      '......oo............',
      '....................',
    ],
    [
      '.......o............',
      '......oHo...........',
      '......oHo...........',
      '......oBo...........',
      '.....oFLRo..........',
      '.....offFo..........',
      '.....offFFo.........',
      '.....offFFFo........',
      '.....offFFFFo.......',
      '.....offFFFFFo......',
      '.....offFFFFFFo.....',
      '.....offFFFFFFo.....',
      '.....offFFFFFgo.....',
      '.....offFFFFggo.....',
      '.....offFFFFgo......',
      '.....offFFFgo.......',
      '.....offFFFo........',
      '.....offFFFo........',
      '.....offFFFo........',
      '.....offFFFFo.......',
      '.....offFFFFFo......',
      '.....offFFFFFFo.....',
      '.....offFFFFFFgo....',
      '.....offFFFFFFgo....',
      '.....offFFFFFFgo....',
      '.....offFFFFFggo....',
      '.....offFFFFFgo.....',
      '.....offFFFFggo.....',
      '.....offFFFggo......',
      '......oFLRrro.......',
      '......oFLrro........',
      '.......oLro.........',
      '........oo..........',
      '....................',
    ],
    [
      '.......o............',
      '......oHo...........',
      '......oHo...........',
      '......oBo...........',
      '.....oFLRo..........',
      '.....offFo..........',
      '.....offFFo.........',
      '.....offFFFo........',
      '.....offFFFFo.......',
      '.....offFFFFFo......',
      '.....offFFFFFFo.....',
      '......offFFFFFFo....',
      '......offFFFFFgo....',
      '......offFFFFggo....',
      '......offFFFFgo.....',
      '......offFFFgo......',
      '......offFFFo.......',
      '......offFFFo.......',
      '......offFFFo.......',
      '......offFFFFo......',
      '......offFFFFFo.....',
      '......offFFFFFFo....',
      '......offFFFFFFgo...',
      '......offFFFFFFgo...',
      '......offFFFFFFgo...',
      '.......offFFFFFggo..',
      '.......offFFFFFgo...',
      '.......offFFFFggo...',
      '.......offFFFggo....',
      '........oFLRrro.....',
      '........oFLrro......',
      '.........oLro.......',
      '..........oo........',
      '....................',
    ],
    [
      '.......o............',
      '......oHo...........',
      '......oHo...........',
      '......oBo...........',
      '.....oFLRo..........',
      '.....offFo..........',
      '.....offFFo.........',
      '......offFFFo.......',
      '......offFFFFo......',
      '......offFFFFFo.....',
      '......offFFFFFFo....',
      '......offFFFFFFo....',
      '......offFFFFFgo....',
      '......offFFFFggo....',
      '.......offFFFFgo....',
      '.......offFFFgo.....',
      '.......offFFFo......',
      '.......offFFFo......',
      '.......offFFFo......',
      '.......offFFFFo.....',
      '.......offFFFFFo....',
      '.......offFFFFFFo...',
      '........offFFFFFFgo.',
      '........offFFFFFFgo.',
      '........offFFFFFFgo.',
      '........offFFFFFggo.',
      '........offFFFFFgo..',
      '........offFFFFggo..',
      '........offFFFggo...',
      '..........oFLRrro...',
      '..........oFLrro....',
      '...........oLro.....',
      '............oo......',
      '....................',
    ],
  ],
};
export const RES_INCLINADA = {
  A: [
    [
      '..oo..................',
      '..oBo.................',
      '.oRLFo................',
      '.oRRLFo...............',
      '.oRRRLFo..............',
      'oRRRRRLFo.............',
      'orRRRRRLFo............',
      '.orRRRRRLFo...........',
      '..orrRRRRLFo..........',
      '....orrRRRLFo.........',
      '......oRRRRLFo........',
      '.......oRRRRLFo.......',
      '.......oRRRRRLFo......',
      '......oRRRRRRRLFo.....',
      '......orRRRRRRRLFo....',
      '.......orRRRRRRRLFo...',
      '........orrRRRRRRLFo..',
      '..........orrRRRRLFo..',
      '............orrRRRLFo.',
      '..............orrRLFo.',
      '................orrLo.',
      '..................oo..',
    ],
    [
      '..................oo..',
      '.................oBo..',
      '................oFLRo.',
      '...............oFLRRo.',
      '..............oFLRRRo.',
      '.............oFLRRRRRo',
      '............oFLRRRRRro',
      '...........oFLRRRRRro.',
      '..........oFLRRRRrro..',
      '.........oFLRRRrro....',
      '........oFLRRRRo......',
      '.......oFLRRRRo.......',
      '......oFLRRRRRo.......',
      '.....oFLRRRRRRRo......',
      '....oFLRRRRRRRro......',
      '...oFLRRRRRRRro.......',
      '..oFLRRRRRRrro........',
      '..oFLRRRRrro..........',
      '.oFLRRRrro............',
      '.oFLRrro..............',
      '.oLrro................',
      '..oo..................',
    ],
  ],
  B: [
    [
      '..oo..................',
      '..oBo.................',
      '.oFffo................',
      '.oFFffo...............',
      '.oFFFffo..............',
      'oFFFFFffo.............',
      'ogFFFFFffo............',
      '.ogFFFFFffo...........',
      '..oggFFFFffo..........',
      '....oggFFFffo.........',
      '......oFFFFffo........',
      '.......oFFFFffo.......',
      '.......oFFFFFffo......',
      '......oFFFFFFFffo.....',
      '......ogFFFFFFFffo....',
      '.......ogFFFFFFFffo...',
      '........oggFFFFFFffo..',
      '..........oggFFFFffo..',
      '............oggFFFffo.',
      '..............oggFffo.',
      '................oggfo.',
      '..................oo..',
    ],
    [
      '..................oo..',
      '.................oBo..',
      '................offFo.',
      '...............offFFo.',
      '..............offFFFo.',
      '.............offFFFFFo',
      '............offFFFFFgo',
      '...........offFFFFFgo.',
      '..........offFFFFggo..',
      '.........offFFFggo....',
      '........offFFFFo......',
      '.......offFFFFo.......',
      '......offFFFFFo.......',
      '.....offFFFFFFFo......',
      '....offFFFFFFFgo......',
      '...offFFFFFFFgo.......',
      '..offFFFFFFggo........',
      '..offFFFFggo..........',
      '.offFFFggo............',
      '.offFggo..............',
      '.ofggo................',
      '..oo..................',
    ],
  ],
};
export const RES_TIRADA = {
  A: [
    [
      '.....ooooooooooooooooooooooooo....',
      '..oooFFFFFFFFFFFFFFFFFFFFFFFFFoo..',
      '..oBBLLLLLLLLLLLLLLLLLLLLLLLLLFFo.',
      '..oooRRRRRRRRRRRRRRRRRRRRRRRRRRLLo',
      '.....ooRRRRRRRRRRRRRRRRRRRRRRRRrro',
      '.......oRRRRRRRRroooRRRRRRRRRRrro.',
      '.........oRRRRrro....oRRRRRRRrro..',
      '..........oooooo......orrrrrroo...',
      '.......................oooooo.....',
    ],
    [
      '....ooooooooooooooooooooooooo.....',
      '..ooFFFFFFFFFFFFFFFFFFFFFFFFFooo..',
      '.oFFLLLLLLLLLLLLLLLLLLLLLLLLLBBo..',
      'oLLRRRRRRRRRRRRRRRRRRRRRRRRRRooo..',
      'orrRRRRRRRRRRRRRRRRRRRRRRRRoo.....',
      '.orrRRRRRRRRRRooorRRRRRRRRo.......',
      '..orrRRRRRRRo....orrRRRRo.........',
      '...oorrrrrro......oooooo..........',
      '.....oooooo.......................',
    ],
  ],
  B: [
    [
      '.....ooooooooooooooooooooooooo....',
      '..ooofffffffffffffffffffffffffoo..',
      '..oBBfffffffffffffffffffffffffffo.',
      '..oooFFFFFFFFFFFFFFFFFFFFFFFFFFffo',
      '.....ooFFFFFFFFFFFFFFFFFFFFFFFFggo',
      '.......oFFFFFFFFgoooFFFFFFFFFFggo.',
      '.........oFFFFggo....oFFFFFFFggo..',
      '..........oooooo......oggggggoo...',
      '.......................oooooo.....',
    ],
    [
      '....ooooooooooooooooooooooooo.....',
      '..oofffffffffffffffffffffffffooo..',
      '.offfffffffffffffffffffffffffBBo..',
      'offFFFFFFFFFFFFFFFFFFFFFFFFFFooo..',
      'oggFFFFFFFFFFFFFFFFFFFFFFFFoo.....',
      '.oggFFFFFFFFFFooogFFFFFFFFo.......',
      '..oggFFFFFFFo....oggFFFFo.........',
      '...ooggggggo......oooooo..........',
      '.....oooooo.......................',
    ],
  ],
};

// El gancho vacío: la S de fierro, con la punta para arriba; y tirado en el piso.
export const GANCHO = [
  '..o....',
  '.oHo...',
  '.oHo...',
  '.oHo...',
  '.oHo...',
  '.oHo.o.',
  '.oHooHo',
  '..oHHo.',
  '...oo..',
];
const GANCHO_TIRADO = [
  '...oooo..',
  'oooHHHHo.',
  'oHHoooHHo',
  '.oo...oo.',
];
export const COL_RES = { o: 0, H: 24, B: 17, b: 16, R: 9, r: 8, L: 10, F: 16, f: 17, g: 15 };

/** 🥩 El balde de zinc de la repisa del refrigerado: parado, y tirado de costado con la boca para la izquierda. */
const BALDE_ZINC = [
  '..ooooo..',
  '.o.....o.',
  'ooooooooo',
  'oKKKKKKKo',
  '.oKkkkdo.',
  '.oKkkkdo.',
  '.oKkkkdo.',
  '..oKkdo..',
  '..ooooo..',
];
const BALDE_ZINC_TIRADO = [
  '..oooooooo.',
  '.oiKKKkkkdo',
  'oiiKkkkkkdo',
  '.oiKkkkkkdo',
  '..ooooooooo',
  '.....hh....',
];
const ZINC = { o: 0, K: 25, k: 24, d: 23, i: 31, h: 23 };
DIBUJOS.baldeHielo = {
  arriba: { w: 9, h: 9, pintar: (R) => dibujarMapa(R, 0, 0, BALDE_ZINC, ZINC) },
  piso: { w: 11, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, BALDE_ZINC_TIRADO, ZINC) },
  roto: { w: 11, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, BALDE_ZINC_TIRADO, ZINC) },
};

/** 🥩 LA BARRA DE HIELO que sale patinando del depósito: arriba la cara con luz, adelante el hielo con las burbujas. */
const BARRA_HIELO = [
  '.oooooooooo.',
  'oWWWWWWWWWWo',
  'oWwwwwwwwwWo',
  'oIIIIIIIIIIo',
  'oIiIIIIIiIIo',
  'oIIIIIIIIIIo',
  '.oooooooooo.',
];
export function pintarBarraHielo(R) { dibujarMapa(R, 0, 0, BARRA_HIELO, { o: 0, W: 30, w: 22, I: 21, i: 20 }); }

/**
 * 🥩 LO QUE SE CAE EN EL REFRIGERADO *(Santi eligió las recomendaciones)*, con lo que anotó el dibujo fijo (`w._refri`):
 *  - LA RES DE LA PUNTA DE CADA TIRA, la del lado del pasillo, SE DESCUELGA: con el aviso se hamaca fuerte; después se
 *    suelta del gancho (el gancho queda colgado), se inclina y queda tirada en el pasillo, a lo largo. Saca mucha vida
 *    (`medio`: ver `medioParte`). Tirada, no choca ni frena balas (`cubreCaida`), y su casilla queda libre. Las balas
 *    no la rompen.
 *  - EL GANCHO VACÍO de la punta de una tira se suelta del riel y cae: liviano.
 *  - LOS DOS BALDES de la repisa: livianos.
 *  - EL HIELO de los depósitos: con los golpes que lo empujan hacia adentro del vagón salen dos barras patinando por el
 *    piso (casi no frenan) y te tiran al piso como una valija. Cuatro por depósito.
 */
function refri(C, w) {
  const A = w._refri, P = PASO(), S = CONFIG.tileSize;
  const x0 = Math.floor(w.x / P) * P, yArr = -CONFIG.tresCuartos.alturaPared;
  const deAx = (pt) => x0 + pt * P, deAy = (pt) => yArr + pt * P;
  const ocultos = C.train._ocultos || (C.train._ocultos = new Set());
  const mitad = C.train.map.rows / 2;
  for (const Q of A.reses) {
    const xw = deAx(Q.px), arriba = Q.f < mitad;
    const comun = { x: xw, xRepisa: xw, yTop: deAy(Q.top), yPared: Q.base, riel: Q.riel, clave: Q.clave, ocultos, fijo: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id };
    if (Q.gancho) {
      C.objetos.push({ ...comun, tipo: 'ganchoRes', peso: 'liviano', hw: 4, yRepisa: deAy(Q.top + 8), yPiso: (Q.f + 0.5) * S + 3, corre: 2, prob: 0.6,
        filas: GANCHO, gx: 3, colgado: 0, inclinado: [GANCHO, GANCHO], tirado: [GANCHO_TIRADO, GANCHO_TIRADO], anc: [[3, 8], [3, 8]] });
      continue;
    }
    C.objetos.push({ ...comun, tipo: 'mediaRes', peso: 'medio', hw: 14, yRepisa: deAy(Q.piso), yPiso: arriba ? (Q.f + 1) * S + 9 : Q.f * S - 5,
      zonaY: [9, 4], corre: 14, lenta: 2.2, prob: 0.5, celda: [Q.f, Q.c],
      filas: RES_COLGADA[Q.mapa][2], incl: RES_COLGADA[Q.mapa], gx: 7, colgado: 3, inclinado: RES_INCLINADA[Q.mapa], tirado: RES_TIRADA[Q.mapa], anc: [[19, 20], [2, 20]] });
  }
  A.baldes.forEach((B, k) => {
    const xw = deAx(B.px);
    C.objetos.push({ tipo: 'baldeHielo', peso: 'liviano', hw: 5, x: xw, xRepisa: xw, yRepisa: deAy(B.py), yPared: B.base + k * 0.0001, yPiso: B.yPiso + k * 3, corre: 4, estado: 'repisa', t: 0, dir: 0, wagon: w.id });
  });
  for (const H of A.hielo) {
    C.pilas.push({ tipo: 'hielo', x: deAx(H.px), yTope: H.y - 6, yBase: H.y, hw: 10, hh: 4, sx: deAx(H.px), sy: H.y, atras: H.atras, quedan: 4, arriba: [], estado: 'quieta', t: 0, wagon: w.id });
  }
}

/** Dónde se ordena con la gente la res (o el gancho) que se cae: en la tira, y bajando al pasillo mientras cae. */
function baseDeRes(o) {
  if (o.estado === 'piso' || o.estado === 'roto') return o.yPiso;
  if (o.estado !== 'cae' || o.t < 0) return o.yPared;
  const f = Math.min(1, o.t / (o.dura || CONFIG.caidas.caeDura));
  return f < 0.4 ? o.yPared : o.yPared + (o.yPiso - o.yPared) * Math.min(1, (f - 0.4) / 0.35);
}

/**
 * 🥩 LA RES (o el gancho vacío) QUE SE CAE. Mientras está quieta la dibuja el dibujo fijo; desde el aviso la esconde y se
 * dibuja acá. `parte`: 'gancho' es lo que queda colgado (el pedazo de riel y el gancho, detrás), 'cuerpo' lo que cae.
 *  - EL AVISO: se hamaca fuerte desde el gancho, de punta a punta de sus inclinaciones (~RES_COLGADA~).
 *  - CAYENDO, en tres tiempos: se suelta y baja derecho hasta tocar el piso; se inclina (el mapa inclinado) mientras se
 *    viene al pasillo; y queda acostada (el mapa tirado). Son tres dibujos, no ocho cuadros.
 *  - TIRADA en el pasillo.
 */
function dibujarRes(r, o, parte) {
  if (o.estado === 'repisa') return;
  o.ocultos.add(o.clave);
  const P = PASO(), K = CONFIG.caidas;
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(o.xRepisa, Math.max(o.yPared, 34)) || 0) : 0;
  const X = Math.round(o.xRepisa / P), top = Math.round(o.yTop / P), M = o.filas, n = M.length, c0 = o.gx;
  const pinta = (R, filas, ox, oy, desde = 0, corre = null) => filas.forEach((fila, j) => {
    if (j < desde) return;
    const d = corre ? corre(j) : 0;
    for (let q = 0; q < fila.length; q++) if (fila[q] !== '.') R(ox + q + d, oy + j, 1, 1, COL_RES[fila[q]]);
  });
  if (parte === 'gancho') {
    if (!o.riel && !o.colgado) return;
    pintarTapando(r.ctx, X - 3, top - o.riel - 1, 7, o.riel + o.colgado + 1, luz, (R) => {
      if (o.riel) { R(2, 0, 3, o.riel, 0); R(3, 0, 1, o.riel, 24); }
      pinta(R, M.slice(0, o.colgado), 3 - c0, o.riel + 1);
    });
    return;
  }
  if (o.estado === 'aviso' || (o.estado === 'cae' && o.t < 0)) {
    const t = o.estado === 'aviso' ? o.t : K.aviso + (o.demora || 0) + o.t;
    const m = Math.sin(t * 7.5) * Math.min(1, 0.4 + t / 1.2);
    // (La res, en sus inclinaciones de colgada, de punta a punta; el gancho, corrido.)
    if (o.incl) pintarTapando(r.ctx, X - 12, top, 25, n, luz, (R) => pinta(R, o.incl[Math.round(2 + 2 * m)], 12 - c0, 0, o.colgado));
    else pintarTapando(r.ctx, X - 12, top, 25, n, luz, (R) => pinta(R, M, 12 - c0, 0, o.colgado, (j) => Math.round((m * 4 * j) / (n - 1))));
    return;
  }
  const f = o.estado === 'cae' ? Math.min(1, o.t / (o.dura || K.caeDura)) : 1;
  if (f < 0.4) {
    const d = Math.round((f / 0.4) ** 2 * 6);
    pintarTapando(r.ctx, X - 12, top + d, 25, n, luz, (R) => pinta(R, M, 12 - c0, 0, o.colgado));
    return;
  }
  const lado = o.dir >= 0 ? 1 : 0, corre = o.correA ?? o.corre ?? 0;
  const xFin = Math.round((o.xRepisa + o.dir * corre) / P), yFin = Math.round(o.yPiso / P);
  if (f < 0.75) {
    const g = (f - 0.4) / 0.35, D = o.inclinado[lado], [axx, ayy] = o.anc[lado];
    const bx = Math.round(X + (xFin - o.dir * 12 - X) * g * 0.5), by = Math.round(top + n + 5 + (yFin - (top + n + 5)) * g);
    pintarTapando(r.ctx, bx - axx, by - ayy, D[0].length, D.length, luz, (R) => pinta(R, D, 0, 0));
    return;
  }
  const D = o.tirado[lado];
  pintarTapando(r.ctx, xFin - Math.floor(D[0].length / 2), yFin - D.length + 1, D[0].length, D.length, luz, (R) => pinta(R, D, 0, 0));
}

/**
 * 🛑 LA CARGA DE LA PLATAFORMA CON LOS FRENOS ROTOS *(Santi eligió "Y algo se cae del tren": se cortan las cadenas, los
 * troncos ruedan y lastiman, los tablones se deslizan y lo que llega a la punta se cae del tren)*. Sólo se suelta lo que
 * puede moverse: las pilas de troncos, las de tablones y las ruedas. La caldera, los rieles, el cajón y la máquina tapada
 * pesan demasiado y se quedan: son la cobertura que sigue en pie.
 *
 * Dos golpes por bulto (`etapa`): en cada uno se va una capa, por la fila del bulto y para el lado contrario al golpe. La
 * capa de abajo se queda calzada contra las otras: cuando es lo único que queda, el bulto pasa a ser cobertura baja
 * (casilla 'T': se ve y se tira por encima). De los dos juegos de ruedas, se suelta uno solo.
 */
function plataforma(C, w) {
  const etapas = C.train._platEtapas || (C.train._platEtapas = {});
  for (const b of w._bultos) {
    if (b.que !== 'troncos' && b.que !== 'tablones' && b.que !== 'ruedas') continue;
    const m = b.mundo;
    etapas[b.clave] = etapas[b.clave] || { etapa: 0, tiembla: false };
    C.pilas.push({ tipo: 'plataforma', wagon: w.id, w, b, etapa: 0, estado: 'quieta', t: 0, arriba: [], x: (m.x0 + m.x1) / 2, yTope: m.yc - 16, yBase: m.yc + 16, hw: (m.x1 - m.x0) / 2, hh: 16 });
  }
}

/** Se cortan las cadenas y se va la capa de arriba de este bulto (`C.sueltos`, para la escena). */
function soltarBulto(C, p) {
  const { b, w } = p, m = b.mundo, K = CONFIG.caidas.plataforma, map = C.train.map, dir = -p.sentido;
  const estado = C.train._platEtapas[b.clave];
  const tramo = { x0: w.x, x1: w.x + w.width, w: w.index };
  const borde = dir > 0 ? m.x1 : m.x0;
  estado.tiembla = false;
  p.estado = 'quieta';
  // (Las cadenas se cortan una sola vez: en el primer golpe.)
  if (p.etapa === 0) (C.cadenas = C.cadenas || []).push({ x: p.x, y: m.yc });
  const pisar = (c, f, t) => { if (map.grid[f] && map.grid[f][w.colStart + c] === 'C') map.grid[f][w.colStart + c] = t; };
  if (b.que === 'ruedas') {
    // (Sale el juego del lado para el que tira el golpe; el otro se queda calzado. Su media casilla queda libre.)
    p.etapa = 2;
    const n = dir > 0 ? 1 : 0;
    estado.etapa = n + 1 === 2 ? 1 : 2;
    for (let f = b.f; f < b.f + 2; f++) pisar(b.c + n, f, '.');
    C.sueltos.push({ x: b.ruedas[n], y: m.yc, dir, variante: 12, demora: 0, mueble: true, hw: 7, hh: 16, vida: 1, lento: K.rueda.lento, porSuFila: true, altura: 0, tramo, danio: K.rueda.danio, roceDe: K.rueda.roce });
    return;
  }
  p.etapa++;
  estado.etapa = p.etapa;
  if (b.que === 'troncos') {
    // (Capa 2, los dos de arriba; capa 1, los tres del medio. Sale primero el que está más cerca del borde.)
    const capa = b.troncos.filter((T) => T.L === 3 - p.etapa).sort((A, B) => dir * (B.x - A.x));
    capa.forEach((T, i) => C.sueltos.push({ x: T.x, y: m.yc, dir, variante: 10, demora: i * K.tronco.entre * (0.7 + 0.6 * azar(Math.round(T.x), p.etapa)), mueble: true, hw: 5, hh: 16, vida: 9999, lento: K.tronco.lento * (0.85 + 0.3 * azar(i, Math.round(T.x))), porSuFila: true, altura: T.z, salida: borde + dir * 5, tramo, danio: K.tronco.danio, roceDe: K.tronco.roce }));
  } else {
    // (Una capa entera de tablas, atadas, se desliza de arriba de la pila hasta caer al costado.)
    const hw = (m.x1 - m.x0) / 2;
    C.sueltos.push({ x: p.x, y: m.yc, dir, variante: 11, demora: 0, mueble: true, hw, hh: 16, vida: 9999, lento: K.tablon.lento, porSuFila: true, altura: (18 - p.etapa * 6) * PASO(), salida: borde + dir * hw, tramo, roceDe: K.tablon.roce, ancho: b.x1 - b.x0 });
  }
  // (Ya no queda más que la capa de abajo: cobertura baja.)
  if (p.etapa === 2) for (let f = b.f; f < b.f + 2; f++) for (let c = b.c; c < b.c + 2; c++) pisar(c, f, 'T');
}

/**
 * 🛑 EL TRONCO QUE RUEDA (variante 10): cruzado, como iba en la pila; `cuadro`, los ocho de la vuelta. La corteza a lo
 * hondo y, de frente, la punta cortada con sus anillos, igual que en la pila: la rajadura es lo que da la vuelta, y las
 * vetas de la corteza pasan de costado. Desde (0, 0); mide 13 × `ALTO_TRONCO`.
 */
const LARGO_TRONCO = 40;
export const ALTO_TRONCO = LARGO_TRONCO + 13;
const PUNTA_TRONCO = [
  '....ooooo....',
  '..oobbbbboo..',
  '.obLLLLLCCbo.',
  '.obLLaaaCCbo.',
  'obLLaCCCaCCbo',
  'obLaCCCCCaCbo',
  'obLaCChCCaCbo',
  'obLaCCCCCaCbo',
  'obCCaCCCaCCbo',
  '.obCCaaaCCbo.',
  '.obCCCCCCCbo.',
  '..oobbbbboo..',
  '....ooooo....',
];
const RAJADURA_TRONCO = [
  [[6, 5], [6, 4], [6, 3]], [[7, 5], [8, 4], [9, 3]], [[7, 6], [8, 6], [9, 6]], [[7, 7], [8, 8], [9, 9]],
  [[6, 7], [6, 8], [6, 9]], [[5, 7], [4, 8], [3, 9]], [[5, 6], [4, 6], [3, 6]], [[5, 5], [4, 4], [3, 3]],
];
const CORTEZA_TRONCO = 'odbbMMMbbbbdo';
const VETAS_TRONCO = [[3, 7], [4, 8], [5, 9], [6, 10], [7, 2], [8, 3], [9, 4], [10, 5]];
const COL_TRONCO = { o: 0, d: 3, b: 4, M: 5, L: 38, C: 37, a: 36, h: 35 };
export function pintarTroncoRodando(R, cuadro = 0) {
  const k = ((cuadro % 8) + 8) % 8;
  dibujarMapa(R, 0, 0, ['.ooooooooooo.'], COL_TRONCO);
  for (let y = 1; y <= LARGO_TRONCO + 6; y++) {
    dibujarMapa(R, 0, y, [CORTEZA_TRONCO], COL_TRONCO);
    // (Las vetas de la corteza, cortadas a lo largo.)
    for (const [n, x] of VETAS_TRONCO[k].entries()) if ((y + n * 3) % 7 < 4) R(x, y, 1, 1, 3);
  }
  dibujarMapa(R, 0, LARGO_TRONCO, PUNTA_TRONCO, COL_TRONCO);
  for (const [x, y] of RAJADURA_TRONCO[k]) R(x, LARGO_TRONCO + y, 1, 1, 35);
}

/**
 * 🛑 LA CAPA DE TABLAS QUE SE DESLIZA (variante 11): atadas entre sí, no ruedan: la tapa con sus juntas y las puntas
 * desparejas, y el frente de canto. Desde (0, 0); mide `an` + 2 × `ALTO_TABLAS`.
 */
export const ALTO_TABLAS = LARGO_TRONCO + 8;
const PUNTAS_TABLAS = [1, 3, 0, 2, 3, 1, 2, 0];
export function pintarTablasSueltas(R, an) {
  R(0, 0, an + 2, ALTO_TABLAS, 0);
  for (let y = 1; y <= LARGO_TRONCO; y++) {
    const fila = Math.floor((y - 1) / 6), corre = PUNTAS_TABLAS[fila % 8];
    R(1 + corre, y, an - corre, 1, (y - 1) % 6 === 5 ? 36 : 37);
    if ((y - 1) % 6 !== 5) R(1 + corre, y, 1, 1, 38);
  }
  R(1, LARGO_TRONCO + 1, an, 2, 36); R(1, LARGO_TRONCO + 3, an, 1, 34); R(1, LARGO_TRONCO + 4, an, 2, 36); R(1, LARGO_TRONCO + 6, an, 1, 34);
}

/**
 * 🛑 EL JUEGO DE RUEDAS QUE RUEDA (variante 12): la rueda de allá, el eje y la de acá. Cuatro mapas de los rayos (giran un
 * cuarto de vuelta y se repiten) y la mancha de óxido de la llanta, que es la que completa los ocho cuadros de la vuelta.
 * Desde (0, 0); mide 19 × `ALTO_RUEDAS`.
 */
export const ALTO_RUEDAS = 56;
const RUEDA_RAYOS = [
  [
    '.......ooooo.......',
    '.....ooLLLLLoo.....',
    '....oLLLLLLLLLo....',
    '...oLLLDDsDDLLLo...',
    '..oLLDDDDsDDDDLLo..',
    '..oLLDDDDsDDDDLLo..',
    '.oTTDDDDDsDDDDDTTo.',
    '.oTTDDDDDsDDDDDTTo.',
    'oTTDDDDDsssDDDDDTTo',
    'oTTsssssshssssssTTo',
    'oTTDDDDDsssDDDDDTTo',
    '.oTTDDDDDsDDDDDTTo.',
    '.oTTDDDDDsDDDDDTTo.',
    '..oTTDDDDsDDDDTTo..',
    '..oTTDDDDsDDDDTTo..',
    '...oTTTDDsDDTTTo...',
    '....oTTTTTTTTTo....',
    '.....ooTTTTToo.....',
    '.......ooooo.......',
  ],
  [
    '.......ooooo.......',
    '.....ooLLLLLoo.....',
    '....oLLLLLLLLLo....',
    '...oLLLDDDsDLLLo...',
    '..oLLDDDDDsDDDLLo..',
    '..oLLDDDDsDDDDLLo..',
    '.oTTDDDDDsDDDDsTTo.',
    '.oTTsDDDDsDDsDDTTo.',
    'oTTDDssDsssDDDDDTTo',
    'oTTDDDDsshDDDDDDTTo',
    'oTTDDDDDsssDssDDTTo',
    '.oTTDDsDDsDDDDsTTo.',
    '.oTTsDDDDsDDDDDTTo.',
    '..oTTDDDDsDDDDTTo..',
    '..oTTDDDsDDDDDTTo..',
    '...oTTTDsDDDTTTo...',
    '....oTTTTTTTTTo....',
    '.....ooTTTTToo.....',
    '.......ooooo.......',
  ],
  [
    '.......ooooo.......',
    '.....ooLLLLLoo.....',
    '....oLLLLLLLLLo....',
    '...oLLLDDDDDLLLo...',
    '..oLLsDDDDDDDsLLo..',
    '..oLLDsDDDDDsDLLo..',
    '.oTTDDDsDDDsDDDTTo.',
    '.oTTDDDDsDsDDDDTTo.',
    'oTTDDDDDsssDDDDDTTo',
    'oTTDDDDDshsDDDDDTTo',
    'oTTDDDDDsssDDDDDTTo',
    '.oTTDDDDsDsDDDDTTo.',
    '.oTTDDDsDDDsDDDTTo.',
    '..oTTDsDDDDDsDTTo..',
    '..oTTsDDDDDDDsTTo..',
    '...oTTTDDDDDTTTo...',
    '....oTTTTTTTTTo....',
    '.....ooTTTTToo.....',
    '.......ooooo.......',
  ],
  [
    '.......ooooo.......',
    '.....ooLLLLLoo.....',
    '....oLLLLLLLLLo....',
    '...oLLLDsDDDLLLo...',
    '..oLLDDDsDDDDDLLo..',
    '..oLLDDDDsDDDDLLo..',
    '.oTTsDDDDsDDDDDTTo.',
    '.oTTDDsDDsDDDDsTTo.',
    'oTTDDDDDsssDssDDTTo',
    'oTTDDDDDDhssDDDDTTo',
    'oTTDDssDsssDDDDDTTo',
    '.oTTsDDDDsDDsDDTTo.',
    '.oTTDDDDDsDDDDsTTo.',
    '..oTTDDDDsDDDDTTo..',
    '..oTTDDDDDsDDDTTo..',
    '...oTTTDDDsDTTTo...',
    '....oTTTTTTTTTo....',
    '.....ooTTTTToo.....',
    '.......ooooo.......',
  ],
];
const OXIDO_RUEDA = [[9, 1], [15, 3], [17, 9], [15, 15], [9, 17], [3, 15], [1, 9], [3, 3]];
const COL_RUEDA = { o: 0, L: 25, T: 24, D: 23, s: 31, h: 25 };
export function pintarRuedasRodando(R, cuadro = 0) {
  const k = ((cuadro % 8) + 8) % 8, abajo = ALTO_RUEDAS - 19;
  const rueda = (y) => {
    dibujarMapa(R, 0, y, RUEDA_RAYOS[k % 4], COL_RUEDA);
    const [ox, oy] = OXIDO_RUEDA[k];
    R(ox, y + oy, 1, 1, 11);
  };
  rueda(0);
  R(7, 9, 5, abajo, 0); R(8, 9, 3, abajo, 23); R(8, 9, 1, abajo, 24);
  rueda(abajo);
}

/**
 * 🐂 LOS CORRALES DEL GANADO *(Santi eligió "se rompe un corral y se escapan")*. Dónde está cada uno lo anota el dibujo fijo
 * (`w._corrales`, world/estiloNuevo/ganado.js), y lo que le pasa va en `co.est`, que el dibujo lee:
 *  - con cada golpe se asustan todos y se amontonan para el lado que tira el tren, y los bebederos salpican y mojan el piso;
 *  - del segundo golpe en más, puede ceder un corral: la tranquera si tiene, si no el cerco que da al pasillo. Su tropilla
 *    sale de a uno (`C.rotos`: la escena arma la estampida) para el lado que tiró el tren, y lleva puesto a cualquiera.
 */
function ganado(C, w) {
  C.corrales = C.corrales || [];
  for (const co of w._corrales) C.corrales.push({ w, co, e: co.est, estado: 'quieta', sentido: -1, espera: 0, mojo: false });
}

function avisarCorrales(C, sentido, rng) {
  const K = CONFIG.caidas.ganado, vagones = new Set();
  for (const k of C.corrales || []) {
    k.sentido = sentido;
    vagones.add(k.w);
    if (k.e.roto) continue;
    k.e.susto = K.susto; k.e.hacia = -sentido;
  }
  for (const w of vagones) {
    w._golpesCorral = (w._golpesCorral || 0) + 1;
    const delVagon = C.corrales.filter((k) => k.w === w);
    if (w._golpesCorral <= K.golpesAntes || delVagon.filter((k) => k.e.roto || k.estado !== 'quieta').length >= K.maxRotos || !rng.chance(K.cede)) continue;
    const enteros = delVagon.filter((k) => !k.e.roto && k.estado === 'quieta');
    if (!enteros.length) continue;
    const k = enteros[rng.int(0, enteros.length - 1)];
    k.estado = 'aviso'; k.espera = rng.range(0, K.demora);
  }
}

function golpearCorrales(C) {
  for (const k of C.corrales || []) {
    if (k.estado === 'aviso') k.estado = 'espera';
    // 💧 El agua de la batea salta y moja: el charco queda en el piso del corral y se va secando.
    const { x, y } = k.co.bebe;
    (C.salpicones = C.salpicones || []).push({ x, y, dir: -k.sentido });
    if (k.charco) { k.charco.nace = C.reloj || 0; k.charco.grande = true; } else { k.charco = { x, y: y + 10, grande: false, barro: true, nace: C.reloj || 0 }; C.charcos.push(k.charco); }
  }
}

function actualizarCorrales(C, dt) {
  const K = CONFIG.caidas.ganado;
  for (const k of C.corrales || []) {
    const e = k.e;
    if (k.estado === 'espera' && (k.espera -= dt) <= 0) {
      k.estado = 'suelto';
      e.roto = true;
      e.hacia = -k.sentido;
      // (La tranquera que cedió ya no se puede abrir.)
      if (k.co.tr) k.co.tr.abierta = true;
      (C.rotos = C.rotos || []).push({ e, dir: -k.sentido, puerta: !!k.co.puerta, y: k.co.bebe.y });
    }
    // (Mientras siga saliendo la tropilla, los que quedan siguen asustados.)
    if (e.roto && e.salieron < e.cuantos) e.susto = K.susto;
    else e.susto = Math.max(0, e.susto - dt);
    const meta = e.susto > 0 ? 1 : 0;
    e.apilo = meta > e.apilo ? Math.min(meta, e.apilo + K.apilar * dt) : Math.max(meta, e.apilo - (K.apilar / 3) * dt);
  }
}

/**
 * 🧨 EL VAGÓN DE ARMAS *(Santi eligió "barril rajado y reguero"; "en todos los casos cae carga")*. Dónde está cada cosa lo anota
 * el dibujo fijo (`w._armas`, world/estiloNuevo/armas.js):
 *  - LOS FUSILES, de a tres, y LOS CAJONES de arriba de las pilas: se caen como lo de cualquier repisa. Tirados chocan con la gente.
 *  - LAS BALAS DE CAÑÓN: salen de la pila de a una o dos con cada golpe y ruedan por el pasillo. Son de fierro: no se rompen.
 *  - EL BARRIL RAJADO: desde el segundo golpe puede rajarse uno cargado (`C.rajados`, la escena lo hace rodar) y va dejando un
 *    reguero de pólvora por su fila. Un tiro o una explosión la prenden, el fuego corre por el piso y, si llega a un barril
 *    que todavía tiene pólvora, lo prende (`C.fuegoEnBarril`). Toda la cuenta del fuego está acá; el daño, en la escena.
 */
function armas(C, w) {
  const A = w._armas, P = PASO();
  const x0 = Math.floor(w.x / P) * P, yArr = -CONFIG.tresCuartos.alturaPared;
  const deAx = (pt) => x0 + pt * P, deAy = (pt) => yArr + pt * P;
  A.fusiles.forEach((F, k) => {
    const xw = deAx(F.px + 7.5);
    C.objetos.push({ tipo: 'fusiles', peso: 'liviano', hw: 11, x: xw, xRepisa: xw, yRepisa: deAy(F.piso), yPared: F.base + k * 0.0001, yPiso: F.yPiso, variante: k % 2, estado: 'repisa', t: 0, dir: 0, wagon: w.id });
  });
  A.cajones.forEach((K, k) => {
    const xw = deAx(K.px + (K.an + 2) / 2);
    C.objetos.push({ tipo: 'cajonTorre', variante: K.v, peso: 'pesado', hw: Math.round((K.an * P) / 2), x: xw, xRepisa: xw, yRepisa: deAy(K.piso + 1), yPared: K.base + k * 0.0001, yPiso: K.yPiso, corre: 6, aguantaBalas: true, quieto: true, prob: 0.7, estado: 'repisa', t: 0, dir: 0, wagon: w.id });
  });
  if (A.balas) {
    const b = A.balas;
    C.pilas.push({ tipo: 'balas', px: b.px, piso: b.piso, x: deAx(b.px + 21), x0Mundo: x0, yArr, yBase: b.base, yPiso: b.yPiso, yBolas: deAy(b.piso), quedan: b.quedan, yTope: deAy(b.piso - 28), arriba: [], estado: 'quieta', t: 0, wagon: w.id });
  }
  (C.vagonesArmas = C.vagonesArmas || []).push(w);
}

function avisarArmas(C, sentido, rng) {
  const K = CONFIG.caidas.armas;
  for (const w of C.vagonesArmas || []) {
    w._golpesArmas = (w._golpesArmas || 0) + 1;
    w._rajados = w._rajados || 0;
    if (w._golpesArmas <= K.golpesAntes || w._rajados >= K.maxRajados || !rng.chance(K.rajar)) continue;
    const buenos = (C.train.cajones || []).filter((c) => c.alive && c.cargado && !c.rajado && c.wagon === w.index);
    if (!buenos.length) continue;
    const c = buenos[rng.int(0, buenos.length - 1)];
    w._rajados++;
    (C.porRajar = C.porRajar || []).push({ c, dir: -sentido, espera: rng.range(0, K.demora), golpeado: false });
  }
}
function golpearArmas(C) { for (const q of C.porRajar || []) q.golpeado = true; }

function actualizarArmas(C, dt) {
  const K = CONFIG.caidas.armas;
  // El barril que se va a rajar tiembla (`tiembla`: ver `drawCajon`) y a su tiempo sale.
  C.porRajar = (C.porRajar || []).filter((q) => {
    if (!q.c.alive || !q.c.cargado) return false;
    q.c.tiembla = true;
    if (!q.golpeado || (q.espera -= dt) > 0) return true;
    q.c.tiembla = false;
    (C.rajados = C.rajados || []).push(q);
    return false;
  });
  // El fuego: cada punto prendido prende a su vecino cuando el fuego llega hasta él; arde un rato y queda quemado.
  for (const t of C.regueros || []) {
    if (!t.prendido) continue;
    t.puntos.forEach((q, i) => {
      if (q.prende > 0 && (q.prende -= dt) <= 0) { q.prende = 0; q.arde = K.arde; if (i === t.puntos.length - 1) llegaAlBarril(C, t); }
      if (q.arde > 0 && (q.arde -= dt) <= 0) { q.arde = 0; q.quemado = true; }
    });
  }
}

/** Empieza un reguero: lo llama la escena cuando el barril se raja. */
export function nuevoReguero(C, barril) {
  const t = { puntos: [], prendido: false, barril, owner: null, llego: false };
  (C.regueros = C.regueros || []).push(t);
  return t;
}
/** Otro puñado de pólvora en el piso. Si el reguero ya arde, el fuego lo alcanza enseguida. */
export function sumarAlReguero(t, x, y) {
  const q = { x, y: y + rand2(x), k: Math.abs(Math.round(x * 7)) % GRANOS.length, prende: 0, arde: 0, quemado: false };
  t.puntos.push(q);
  if (t.prendido) q.prende = CONFIG.caidas.armas.cada / CONFIG.caidas.armas.velFuego;
}
const rand2 = (x) => (azar(Math.round(x), 11) - 0.5) * 3;

function llegaAlBarril(C, t) {
  if (t.llego) return;
  t.llego = true;
  (C.fuegoEnBarril = C.fuegoEnBarril || []).push(t);
}

/** Prende lo que esté a `radio` de este punto, de quien sea. Devuelve true si prendió algo. El fuego corre para los dos lados. */
export function prenderReguero(C, x, y, radio, owner) {
  const K = CONFIG.caidas.armas;
  let prendio = false;
  for (const t of C.regueros || []) {
    let mejor = -1, d0 = radio;
    t.puntos.forEach((q, i) => {
      if (q.arde > 0 || q.quemado || q.prende > 0) return;
      const d = Math.hypot(q.x - x, q.y - y);
      if (d <= d0) { d0 = d; mejor = i; }
    });
    if (mejor < 0) continue;
    t.prendido = true; t.owner = owner; prendio = true;
    t.puntos.forEach((q, i) => {
      if (q.arde > 0 || q.quemado) return;
      const tiempo = Math.abs(i - mejor) * K.cada / K.velFuego + 0.001;
      if (!(q.prende > 0) || tiempo < q.prende) q.prende = tiempo;
    });
  }
  return prendio;
}

/** ¿Hay fuego acá? Para que la escena queme al que lo pisa. */
export function regueroQueArde(C, x, y, hw, hh) {
  for (const t of C.regueros || []) {
    if (!t.prendido) continue;
    for (const q of t.puntos) if (q.arde > 0 && Math.abs(q.x - x) <= hw + 2 && Math.abs(q.y - y) <= hh + 2) return t;
  }
  return null;
}

/** Los granos de pólvora en el piso, tres a mano. Quemado queda el mismo dibujo, de hollín. */
const GRANOS = [['.g.o.', 'oogoo', '.o..g'], ['o..g.', 'ogooo', '..o.o'], ['.o.g.', 'gooog', 'o..o.']];
function dibujarRegueros(r, C, corrido) {
  const P = PASO(), ctx = r.ctx;
  for (const t of C.regueros || []) {
    if (!t.puntos.length) continue;
    corrido(t.puntos[0].x, () => {
      for (const q of t.puntos) {
        if (q.arde > 0) continue;
        const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(q.x, q.y) || 0) : 0;
        const ox = Math.round(q.x / P) - 2, oy = Math.round(q.y / P);
        // (La pólvora, negra con algún grano gris; lo quemado, sólo la mancha oscura sobre las tablas.)
        GRANOS[q.k].forEach((fila, j) => { for (let i = 0; i < 5; i++) {
          if (fila[i] === '.' || (q.quemado && fila[i] === 'g')) continue;
          ctx.fillStyle = PALETA[q.quemado ? sombrear(3, luz) : fila[i] === 'g' ? sombrear(31, luz) : 0];
          ctx.fillRect((ox + i) * P, (oy + j) * P, P, P);
        } });
      }
    })();
  }
}

/** LA LLAMA DEL REGUERO, ocho cuadros a mano (siempre clara: es fuego). */
const LLAMA = [
  ['...f...', '..fF...', '..FFf..', '.fFYFf.', '.FYYYF.', '.FYWYF.', '..YWY..'],
  ['....f..', '...fF..', '..fFF..', '.fFYFf.', '.FYYYF.', '.FYWYF.', '..YWY..'],
  ['.......', '...f...', '..fFf..', '.fFYFf.', '.FYYYF.', '.FYWYF.', '..YWY..'],
  ['.......', '..f....', '..Ff...', '.fFYFf.', '.FYYYFf', '.FYWYF.', '..YWY..'],
  ['..f....', '..Ff...', '.fFF...', '.fFYFf.', '.FYYYF.', '.FYWYF.', '..YWY..'],
  ['.......', '...f...', '..fF...', '.fFYF..', 'fFYYYF.', '.FYWYF.', '..YWY..'],
  ['.......', '.......', '...f...', '..fFf..', '.FFYFF.', '.FYWYF.', '..YWY..'],
  ['.......', '....f..', '...Ff..', '..FFYf.', '.FYYYF.', '.FYWYF.', '..YWY..'],
];
const COL_LLAMA = { f: 44, F: 45, Y: 29, W: 30 };
function dibujarLlama(r, q, reloj) {
  const P = PASO(), c = Math.floor(reloj * 14 + q.x) % 8;
  pintarTapando(r.ctx, Math.round(q.x / P) - 3, Math.round(q.y / P) - 6, 7, 7, 0, (R) => dibujarMapa(R, 0, 0, LLAMA[(c + 8) % 8], COL_LLAMA));
}

/** 🧨 La bala de cañón rodando: el mismo dibujo, con el brillo fijo (la luz no gira) y la marca de la fundición dando la vuelta. */
const MARCA_BALA = [[5, 1], [8, 2], [9, 5], [8, 8], [5, 9], [2, 8], [1, 5], [2, 2]];
export function pintarBalaRodando(R, cuadro) {
  dibujarMapa(R, 0, 0, BALA_CANON, COL_BALA);
  const [x, y] = MARCA_BALA[((cuadro % 8) + 8) % 8];
  R(x, y, 1, 1, 0); R(x + 1, y, 1, 1, 24);
}

/**
 * 🧨 LOS TRES FUSILES DEL ARMERO: parados como están en el armero; tirados en el piso, desparramados y cruzados; rotos a tiros, los
 * pedazos: la culata partida y los caños sueltos.
 */
const FUSILES_TIRADOS = [
  ['.............................o', 'oooo.....................oooMo', 'oCCCooooooooooooooooooooMMMoo.', 'oCcCCCCCCCMMMMMMMMMMMMMMMoo...', 'oooooMoooooooooooooooooooo..o.', '......oooo.......oooo....ooHo.', '..ooooCCCCooooooooMMMooooMMoo.', '.oCCCCcCCCCCCMMMMMMMoooooooo..', '.oooooooooooooooooooo.........'],
  ['oooo..........................', 'oCCCoooo...............oooo...', 'oCcCCCCCooooooooooooooMMMMo...', 'oooooMoCCCCCMMMMMMMMMMMoooo...', '.....oooooooooooooooooo....oo.', '.oo..........oooooooooooooMMo.', 'oCCoooooooooooMMMMMMMMMMMMoo..', 'oCcCCCCCCCCCMMMoooooooooooo...', '.oooooooooooooo...............'],
];
const FUSILES_ROTOS = ['..oo...........oo.....', '.oCCo..oooooooMMoo....', 'oCcCo.oMMMMMMMoo..oo..', '.ooo...ooooooo...oCCo.', '...o......ooo...oCCco.', '..oCo...ooMMMoo..ooo..', '...o...oMMMoo.........', '........ooo...........'];
DIBUJOS.fusiles = {
  arriba: { w: 15, h: 27, pintar: (R, v) => {
    dibujarMapa(R, 0, 0, FUSIL, COL_FUSIL); dibujarMapa(R, 5, 0, v ? FUSIL_CORREA : FUSIL, COL_FUSIL); dibujarMapa(R, 10, 0, FUSIL, COL_FUSIL);
  } },
  piso: { w: 30, h: 9, pintar: (R, v) => dibujarMapa(R, 0, 0, FUSILES_TIRADOS[v || 0], { ...COL_FUSIL, H: 25 }) },
  roto: { w: 22, h: 8, pintar: (R) => dibujarMapa(R, 0, 0, FUSILES_ROTOS, COL_FUSIL) },
};

function armarPendientes(C) {
  if (!C.porArmar || !C.porArmar.length) return;
  C.porArmar = C.porArmar.filter((w) => {
    if (w._caboose) { caboose(C, w); return false; }
    if (w._blindado) { blindado(C, w); return false; }
    if (w._cerrado) { cerradoArmar(C, w); return false; }
    if (w._almacen) { almacen(C, w); return false; }
    if (w._refri) { refri(C, w); return false; }
    if (w.id === 'plataforma' && w._bultos) { plataforma(C, w); return false; }
    if (w.id === 'ganado' && w._corrales) { ganado(C, w); return false; }
    if (w._armas) { armas(C, w); return false; }
    if (w._gondola) { gondola(C, w); return false; }
    return true;
  });
}

/**
 * ⛏️ LA GÓNDOLA *(Santi eligió "el carbón se corre")*. Los montículos los anota el dibujo (`w._monticulos`, world/estiloNuevo/gondola.js):
 *  - con cada golpe, cada uno se corre para el lado del tirón, si tiene lugar, y tiembla antes de hacerlo. Nunca entra al pasillo, que
 *    tiene que quedar libre, y se queda en su fila. La casilla cambia de verdad: la cobertura está en otro lado.
 *  - quien está donde llega queda tirado y pierde vida (`C.derrumbes`: el daño, en la escena, igual para todos).
 *  - LA PALA, clavada en su montículo, se cae cuando él se corre; LA CARRETILLA se vuelca sola con el golpe. Tiradas chocan.
 *  - LOS TERRONES ruedan de un lugar al otro, y quedan tirados. LAS HUELLAS las pisa la escena (`pisarCarbon`).
 */
function gondola(C, w) {
  C.montones = C.montones || [];
  const P = PASO(), S = CONFIG.tileSize, G = w._gondola;
  for (const m of w._monticulos) C.montones.push({ w, m });
  const deAx = (pt) => G.x0 + pt * P;
  if (G.conPala) {
    const m = G.conPala, x = w.x + (m.c + m.an / 2 + 0.3) * S;
    // (`prob: 0`: no se cae sola, se cae con su montículo: ver `avisarCarbon`.)
    C.objetos.push({ tipo: 'pala', peso: 'liviano', hw: 11, x, xRepisa: x, yRepisa: (m.f + 0.7) * S, yPared: (m.f + m.filas) * S, yPiso: (m.f + m.filas) * S + 5, corre: 6, prob: 0, monticulo: m, quieto: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id });
  }
  const xc = deAx(0) + 7.5 * S + (w.index % 2) * 9 * S;
  C.objetos.push({ tipo: 'carretilla', peso: 'nada', hw: 14, x: xc, xRepisa: xc, yRepisa: 2 * S, yPared: 2 * S, yPiso: 2 * S, corre: 9, prob: 0.8, quieto: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id });
}

function avisarCarbon(C, sentido, rng) {
  const K = CONFIG.caidas.gondola, dir = -sentido;
  for (const q of C.montones || []) {
    const { w, m } = q;
    if (m.estado !== 'quieto' || !rng.chance(K.corre)) continue;
    const cols = Math.round(w.width / CONFIG.tileSize);
    const otros = C.montones.filter((o) => o.w === w && o.m !== m && o.m.f === m.f).map((o) => o.m);
    const libre = (c) => c >= 2 && c + m.an <= cols - 2 && otros.every((o) => c + m.an + 1 <= Math.min(o.c, o.hacia) || c >= Math.max(o.c, o.hacia) + o.an + 1);
    let n = rng.int(K.pasos[0], K.pasos[1]);
    while (n > 0 && !libre(m.c + dir * n)) n--;
    if (!n) continue;
    m.hacia = m.c + dir * n; m.dir = dir; m.estado = 'aviso'; m.t = 0; m.tAviso = 0;
    // ⚠️ El aviso *(Santi: "no me gusta ese cuadrado de puntitos"; eligió "reguero de terrones")*: se adelantan rodando, de a uno, hasta
    // adonde va a llegar, y ahí ya asoma la punta del montón (el dibujo, en world/estiloNuevo/gondola.js).
    const S = CONFIG.tileSize, R = K.reguero;
    const borde = w.x + (dir > 0 ? m.c + m.an : m.c) * S, punta = w.x + (dir > 0 ? m.hacia + m.an : m.hacia) * S;
    const cuantos = R.terrones[0] + Math.floor(azar(m.c, m.f + 11) * (R.terrones[1] - R.terrones[0] + 1));
    for (let i = 0; i < cuantos; i++) {
      const y = (m.f + 0.3 + azar(i + 3, m.c) * (m.filas - 0.4)) * S, xb = borde + (punta - borde) * (0.35 + 0.65 * azar(i + 17, m.f));
      (C.terrones = C.terrones || []).push({ x: borde, y, xa: borde, xb, t: -(i / cuantos) * R.tiempo, dura: R.dura * (0.8 + azar(i, 19) * 0.5), k: i % 8, aviso: true });
    }
    (C.polvoCarbon = C.polvoCarbon || []).push({ x: w.x + (m.hacia + m.an / 2) * S, y: (m.f + 1) * S, n: R.polvo });
    // (La pala clavada en el que se corre se cae, para el mismo lado.)
    for (const o of C.objetos) if (o.monticulo === m && o.estado === 'repisa') { o.estado = 'aviso'; o.t = 0; o.dir = dir; o.demora = 0; o.dura = CONFIG.caidas.caeDura; o.correA = o.corre; o.yPiso0 = o.yPiso; }
  }
}

function golpearCarbon(C, K) {
  for (const q of C.montones || []) if (q.m.estado === 'aviso') { q.m.estado = 'espera'; q.m.t = -K.demora * azar(q.m.c * 13, q.m.f); }
  // (Con el golpe, por las puntas se vuelca carbón para afuera.)
  for (const w of new Set((C.montones || []).map((q) => q.w))) for (let i = 0; i < K.derrame.golpe; i++) { derramarPunta(C, w, 1, K); derramarPunta(C, w, -1, K); }
}

/** Un terrón que baja por el corte de la punta y se frena contra la pared (🔁 antes salía al enganche, por donde estaba la puerta): no queda tirado. */
function derramarPunta(C, w, lado, K) {
  const S = CONFIG.tileSize, n = (C.nDerrame = (C.nDerrame || 0) + 1);
  const xa = lado > 0 ? w.x + 2.8 * S : w.x + w.width - 2.8 * S, xb = lado > 0 ? w.x + 7 : w.x + w.width - 7;
  (C.terrones = C.terrones || []).push({ x: xa, y: (4.4 + azar(n, 3) * 1.4) * S, xa, xb, t: -azar(n, 5) * 0.5, dura: K.derrame.dura * (0.8 + azar(n, 7) * 0.5), k: n % 8, cae: true });
}

/** ¿Dónde hay un pozo debajo de este punto? De 0 (en la orilla o afuera) a 1 (en el medio). */
function enPozo(C, x, y) {
  const S = CONFIG.tileSize;
  let mas = 0;
  for (const p of C.pozos || []) {
    const cx = p.w.x + (p.c + p.an / 2) * S, cy = (p.f + 1) * S;
    const d = Math.hypot((x - cx) / ((p.an / 2) * S), (y - cy) / S);
    if (d < 1) mas = Math.max(mas, Math.min(1, (1 - d) * 2.5));
  }
  return mas;
}

/** 🕳️ Cuánto más abajo se dibuja el que pisa un pozo: se va metiendo a medida que entra. */
export function hundeEnPozo(C, ent) {
  if (!C || !C.pozos || !C.pozos.length || ent.tirado) return 0;
  return Math.round(enPozo(C, ent.x, ent.y + (ent.hh || 0)) * CONFIG.caidas.gondola.hundePozo / PASO()) * PASO();
}

const PIES_LIENZOS = [new Map(), new Map()];
/**
 * 🦶 EL CARBÓN TAPA LOS PIES *(Santi eligió "te hundís")*: en el carbón se camina hundido hasta la pantorrilla, jugador y guardias. Es el
 * carbón que se aparta y vuelve, con la vista de frente y la de costado a mano, y ocho cuadros que avanzan con lo que camina. 🔁 Lento: cambiando a cada paso, parecía que caminaba sobre agua.
 */
export function dibujarPiesEnCarbon(r, C, ent, map, dia, atras = false) {
  const pies = ent.y + (ent.hh || 0), hundido = !ent.tirado && map.tileAtPixel(ent.x, pies) === 'K';
  // (El hueco se dibuja antes que la persona: de paso le avisa que no lleve sombrita, que quedaba flotando debajo del carbón.)
  if (atras) ent.sinSombra = hundido;
  if (!hundido) return;
  const P = PASO(), ctx = r.ctx, S = Math.abs(Math.cos(ent.aim ?? ent.facing ?? 0)) > 0.7;
  // (🔁 Atrás, antes que la persona, el hueco negro de donde salen las piernas; adelante, terrones chatos que las tapan.
  // Con los brillos en diagonal y sin hueco, parecían palitos y un par de botas grises.)
  const filas = atras ? (S ? HOYO_COSTADO : HOYO_FRENTE) : (S ? PIES_COSTADO : PIES_FRENTE)[Math.floor((Math.abs(ent.x) + Math.abs(ent.y)) / CONFIG.caidas.gondola.piesCada) % 8];
  const col = atras ? { d: 0 } : dia ? COL_PIES : COL_PIES_LUNA;
  const ox = Math.round(ent.x / P) - Math.floor(filas[0].length / 2), oy = Math.round((pies + hundeEnPozo(C, ent)) / P) - filas.length + (atras ? -1 : 1);
  // (En un lienzo, para poder taparle también el borde fino a la persona, que se pinta al final: si no, las botas se veían a través.)
  const cache = PIES_LIENZOS[dia ? 0 : 1];
  let cv = cache.get(filas);
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = filas[0].length; cv.height = filas.length;
    const c2 = cv.getContext('2d');
    filas.forEach((fila, j) => { for (let i = 0; i < fila.length; i++) if (fila[i] !== '.') { c2.fillStyle = PALETA[col[fila[i]]]; c2.fillRect(i, j, 1, 1); } });
    cache.set(filas, cv);
  }
  const ww = cv.width * P, hh = cv.height * P;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cv, ox * P, oy * P, ww, hh);
  if (!atras) estiloNuevo.taparGente(ctx, cv, ox * P, oy * P, ww, hh);
}

function ponerCasillas(C, w, m, c, t) {
  const map = C.train.map;
  for (let f = m.f; f < m.f + m.filas; f++) for (let k = c; k < c + m.an; k++) if (map.grid[f]) map.grid[f][w.colStart + k] = t;
}

function actualizarCarbon(C, dt) {
  const K = CONFIG.caidas.gondola, S = CONFIG.tileSize;
  for (const q of C.montones || []) {
    const { w, m } = q;
    if (m.estado === 'aviso' || m.estado === 'espera') m.tAviso = (m.tAviso || 0) + dt;
    if (m.estado === 'aviso' || m.estado === 'quieto') continue;
    m.t += dt;
    if (m.estado === 'espera' && m.t >= 0) {
      m.estado = 'corre'; m.t = 0; m.desde = m.c; m.c = m.hacia; m.llego = false;
      ponerCasillas(C, w, m, m.desde, 'K');
      // 🕳️ Donde estaba queda el pozo, y se ve lo hondo que es. Si pisa otro pozo, lo rellena; lo suelto de ahí se va adentro.
      C.pozos = (C.pozos || []).filter((p) => p.w !== w || p.f !== m.f || p.c + p.an <= m.desde || p.c >= m.desde + m.an);
      C.pozos.push({ w, c: m.desde, f: m.f, an: m.an, t: 0, semilla: azar(m.desde, m.f + 21) });
      const hueco = (o) => o.y >= m.f * S && o.y <= (m.f + m.filas) * S + 2 && o.x >= w.x + m.desde * S && o.x <= w.x + (m.desde + m.an) * S;
      if (C.terronesQuietos) C.terronesQuietos = C.terronesQuietos.filter((o) => !hueco(o));
      if (C.huellas) C.huellas = C.huellas.filter((o) => !hueco(o));
      // Los terrones que ruedan del montículo viejo al nuevo.
      const n = K.terrones[0] + Math.floor(azar(m.c, m.f + 3) * (K.terrones[1] - K.terrones[0] + 1));
      for (let i = 0; i < n; i++) {
        const xa = w.x + (m.desde + azar(i, m.c) * m.an) * S, xb = w.x + (m.c + azar(i + 5, m.f) * m.an) * S + m.dir * 8 * azar(i, 9);
        const y = (m.f + 0.2 + azar(i + 9, m.c) * m.filas) * S;
        (C.terrones = C.terrones || []).push({ x: xa, y, xa, xb, t: -azar(i, 3) * 0.2, dura: K.dura * (0.8 + azar(i, 7) * 0.9), k: i % 8 });
      }
      (C.polvoCarbon = C.polvoCarbon || []).push({ x: w.x + (m.c + m.an / 2) * S, y: (m.f + 1) * S });
    }
    if (m.estado !== 'corre') continue;
    if (!m.llego && m.t >= K.dura * K.llega) {
      m.llego = true;
      ponerCasillas(C, w, m, m.c, 'M');
      const x0 = w.x + m.c * S, x1 = w.x + (m.c + m.an) * S, y0 = m.f * S, y1 = (m.f + m.filas) * S;
      (C.derrumbes = C.derrumbes || []).push({ x0, x1, y0, y1, dir: m.dir, x: (x0 + x1) / 2, y: (y0 + y1) / 2, salida: m.f < 4 ? 4 * S : 6 * S });
      // (Lo que estaba tirado ahí queda enterrado.)
      for (const o of C.objetos) if (o.wagon === 'gondola' && o.estado === 'piso' && o.x > x0 - o.hw && o.x < x1 + o.hw && o.yPiso > y0 && o.yPiso < y1 + 2) o.estado = 'enterrado';
    }
    if (m.t >= K.dura) { m.estado = 'quieto'; m.t = 0; m.desde = null; }
  }
  // Los terrones que ruedan.
  if (C.terrones) {
    for (let i = C.terrones.length - 1; i >= 0; i--) {
      const t = C.terrones[i];
      if ((t.t += dt) < 0) continue;
      const f = Math.min(1, t.t / t.dura);
      t.x = t.xa + (t.xb - t.xa) * (1 - (1 - f) * (1 - f));
      if (f >= 1) { C.terrones.splice(i, 1); if (!t.cae) (C.terronesQuietos = C.terronesQuietos || []).push({ x: t.x, y: t.y, k: t.k }); }
    }
    if (C.terronesQuietos && C.terronesQuietos.length > K.maxTerrones) C.terronesQuietos.splice(0, C.terronesQuietos.length - K.maxTerrones);
  }
  for (const p of C.pozos || []) p.t += dt;
  // De vez en cuando, con el traqueteo, un terrón baja solo por el corte de una punta.
  if (C.montones && C.montones.length && (C.proximoDerrame = (C.proximoDerrame ?? 1) - dt) <= 0) {
    const n = (C.nDerrame || 0) + 1;
    C.proximoDerrame = K.derrame.cada[0] + azar(n, 11) * (K.derrame.cada[1] - K.derrame.cada[0]);
    derramarPunta(C, C.montones[0].w, azar(n, 13) < 0.5 ? 1 : -1, K);
  }
  if (C.huellas) {
    const reloj = C.reloj || 0;
    while (C.huellas.length && reloj - C.huellas[0].nace > K.huellas.vida) C.huellas.shift();
  }
}

/** 👣 La escena lo llama por cada uno que camina: sobre el carbón va dejando una pisada, cada `cada` unidades, de un pie y del otro. */
export function pisarCarbon(C, ent, map) {
  if (map.tileAtPixel(ent.x, ent.y + (ent.hh || 0)) !== 'K' || enPozo(C, ent.x, ent.y + (ent.hh || 0)) > 0) return;
  const K = CONFIG.caidas.gondola.huellas;
  const dx = ent.x - (ent._hx ?? (ent._hx = ent.x)), dy = ent.y - (ent._hy ?? (ent._hy = ent.y));
  if (dx * dx + dy * dy < K.cada * K.cada) return;
  ent._hx = ent.x; ent._hy = ent.y; ent._hp = !ent._hp;
  const deCostado = Math.abs(dx) >= Math.abs(dy);
  (C.huellas = C.huellas || []).push({ x: ent.x + (deCostado ? 0 : ent._hp ? 2 : -2), y: ent.y + (ent.hh || 0) - 1 + (deCostado ? (ent._hp ? 1 : -1) : 0), deCostado, nace: C.reloj || 0 });
  if (C.huellas.length > K.max) C.huellas.shift();
}

// (🔁 Hondas: con el carbón que levantó el pie alrededor.)
const HUELLA_COSTADO = ['.llll.', 'lddddl', '.dddd.', '..ll..'];
const HUELLA_FRENTE = ['.ll.', 'lddl', '.dd.', 'ldd.', '.ll.'];
const COL_PIES = { h: 24, l: 23, m: 31, d: 1 };
const COL_PIES_LUNA = { h: 19, l: 41, m: 18, d: 40 };
const HOYO_FRENTE = ['...dddddddddd...', '.dddddddddddddd.', 'dddddddddddddddd', '.dddddddddddddd.', '...dddddddddd...'];
const HOYO_COSTADO = ['....dddddddddddd....', '.dddddddddddddddddd.', 'dddddddddddddddddddd', '.dddddddddddddddddd.', '....dddddddddddd....'];
/** 🦶 El carbón que tapa los pies, de frente y de costado: ocho cuadros cada uno, a mano. */
const PIES_FRENTE = [
  ['....hhl....hl...', '..hllmm..hllmm..', '.lmmmmdhlmmmddl.', 'lmmdddlmmdddmmmd', 'mddmmmddddmmdddd', 'ddmmdddddmmddddd', '.dddddd.dddddd..'],
  ['.....hl...hhl...', '..hhlmm.hllmmd..', '.hlmmdlllmmddml.', 'lmmddlmmdddmmmdd', 'mddmmmdddmmddddd', 'dddmmddmmdddddd.', '..ddddddddd.ddd.'],
  ['...hl.....hll...', '.hllmm..hhlmmd..', 'hlmmmddhlmmddhl.', 'mmdddlmmmdddlmmd', 'ddmmmddddmmddddd', '.dddmmddmmdddddd', '..ddd.dddddddd..'],
  ['......hl....hl..', '..hl.hllm.hllm..', '.hlmmlmmddlmmdl.', 'lmmddmddmmmddmmd', 'mdddmmdddddmmddd', 'ddmmddddmmdddddd', '.ddddd.ddddddd..'],
  ['...hhl....hl....', '.hllmmd.hllmm...', 'hlmmddhllmmdhll.', 'mmddlmmmddlmmmdd', 'ddmmmddddmmmdddd', '.ddddmmddddddmmd', '..dddddd.dddddd.'],
  ['.....hhl....hl..', '..hl.lmmd.hlmm..', '.llmhlmddhlmmdl.', 'lmmmmddlmmmddmmd', 'dddddmmmdddmmddd', 'dmmddddddmmddddd', '.dddd.dddddddd..'],
  ['....hl....hhl...', '.hhlmm..hllmmd..', 'llmmddhlmmmddhl.', 'mmddlmmddddlmmmd', 'dmmmdddmmmmddddd', 'ddddmmdddddmmddd', '.ddddddd.ddddd..'],
  ['......hhl...hl..', '..hl.hllmm.hlm..', '.hlmhlmmddlmmdl.', 'lmmmmddmmmmddmmd', 'ddddmmmddddmmddd', '.dmmddddmmmddddd', '..dddd.ddddddd..'],
];
const PIES_COSTADO = [
  ['.....hhl.......hl...', '...hllmm...hl.hllm..', '..lmmmmdd.hlmlmmddl.', '.lmmdddlmlmmmmddmmmd', 'lmddmmmdddddmmdddddd', 'dddmmddddmmdddddmmdd', '.ddddddd.ddddddddd..'],
  ['...hl.........hhl...', '.hllmm..hhl..hllmm..', 'hlmmmdd.lmmhlmmddhl.', 'mmdddlmmddlmmmddlmmd', 'ddmmmddddmmdddmmdddd', '.ddddmmddddddmmddddd', '..ddddddd.dddddddd..'],
  ['.......hl.....hl....', '..hl..hllm..hllm.hl.', '.hlmmhlmmdd.lmmdlmml', 'lmmddlmddmmlmdddmmdd', 'mddmmmdddddmmmddddmd', 'dddddmmddmmdddddmmdd', '.dddd.dddddddddddd..'],
  ['..hhl.......hl......', '.hlmmd...hhllm...hl.', 'hlmmddl.hlmmmddhlmm.', 'mmddlmmlmmddddlmmddd', 'ddmmmdddddmmmmdddddd', '.dddddmmdddddddmmddd', '..dddddd.ddddddddd..'],
  ['.....hl.......hhl...', '..hllmm.hl..hllmmd..', '.lmmmddlmmdhlmmddhl.', 'lmddddmmdddmmdddlmmd', 'mddmmmdddmmddmmddddd', 'ddddddmmdddddddmmddd', '.dddddddd.ddddddd...'],
  ['........hhl.....hl..', '.hl..hllmmd..hllmm..', 'hlmmlmmmddd.lmmmddl.', 'mmddmddddlmmmdddmmmd', 'ddmmdddmmmdddmmddddd', '.dddmmddddddmmdddddd', '..ddddd.dddddddddd..'],
  ['...hl......hhl......', '.hllmm...hllmmd..hl.', '.lmmddl.lmmmddhllmm.', 'lmdddmmlmdddlmmmdddd', 'mdmmmddddmmmdddddmmd', 'dddddmmdddddmmdddddd', '.ddddddd.ddddddddd..'],
  ['......hl........hl..', '..hl.hllm...hhl.hlm.', '.hlmhlmmddhllmmdlmm.', 'lmmmmddmmmmdddmmdddd', 'ddddmmmddddmmmdddmmd', '.dmmddddmmdddddddddd', '..ddddd.dddddddddd..'],
];
/** Los ocho cuadros de un terrón que rueda: el brillo le va dando la vuelta. 🔁 Con punta y sin borde arriba: redondos y con el borde entero, sobre el carbón parecían aritos. */
const TERRON_RUEDA = [
  ['..hl..', '.hlmm.', 'hlmmdo', 'lmmddo', '.oooo.'],
  ['.hl...', 'hllmm.', 'lmmmdo', '.mmddo', '..ooo.'],
  ['..ml..', '.mmlh.', 'mmmllo', 'dmmmlo', '.oooo.'],
  ['.mm...', 'mmmlh.', 'dmmllo', '.dmmho', '..ooo.'],
  ['..md..', '.mmmd.', 'lmmmdo', 'hlmddo', '.oooo.'],
  ['.dm...', 'ddmml.', 'dmmmlo', '.mmlho', '..ooo.'],
  ['..dm..', '.ddmm.', 'dmmmlo', 'mmllho', '.oooo.'],
  ['.lm...', 'lmmmd.', 'hlmmdo', '.lmmdo', '..ooo.'],
];
// (Los del reguero, mientras ruedan, más claros: son el aviso, y sobre el carbón tienen que verse.)
const COL_TERRON_AVISO = { o: 0, h: 25, l: 24, m: 23, d: 31 };
const COL_TERRON_AVISO_LUNA = { o: 0, h: 21, l: 20, m: 19, d: 41 };
const COL_TERRON_SUELTO = { o: 1, h: 24, l: 23, m: 31, d: 1 };
const COL_TERRON_SUELTO_LUNA = { o: 40, h: 19, l: 41, m: 18, d: 40 };

function dibujarCarbonSuelto(r, C, corrido, dia) {
  const P = PASO(), ctx = r.ctx, S = CONFIG.tileSize;
  const COL = dia ? COL_TERRON_SUELTO : COL_TERRON_SUELTO_LUNA;
  const mapa = (filas, x, y, col) => {
    const ox = Math.round(x / P) - Math.floor(filas[0].length / 2), oy = Math.round(y / P) - filas.length + 1;
    filas.forEach((fila, j) => { for (let i = 0; i < fila.length; i++) if (fila[i] !== '.') { ctx.fillStyle = PALETA[col[fila[i]]]; ctx.fillRect((ox + i) * P, (oy + j) * P, P, P); } });
  };
  // 🕳️ Los pozos, debajo de todo lo suelto. Por la pared de allá siempre va bajando algún terrón.
  for (const p of C.pozos || []) {
    const G = p.w._gondola;
    if (!G || !G.pozos) continue;
    const Po = G.pozos[p.an], ww = Po.ancho * P, hh = Po.alto * P;
    const cx = p.w.x + (p.c + p.an / 2) * S, cy = (p.f + 1) * S;
    const x = G.x0 + Math.round((cx - ww / 2 - G.x0) / P) * P, y = G.yArriba + Math.round((cy - hh / 2 - G.yArriba) / P) * P;
    const k = Math.min(7, Math.floor((p.t / CONFIG.caidas.gondola.dura) * 8));
    corrido(cx, () => {
      ctx.drawImage(Po.cuadros[k], x, y, ww, hh);
      if (k < 7) return;
      for (let i = 0; i < 2; i++) {
        const fase = ((C.reloj || 0) * 0.3 + p.semilla + i * 0.5) % 1;
        if (fase > 0.4) continue;
        const f = fase / 0.4;
        mapa(TERRON_RUEDA[Math.floor(f * 8) % 8], x + ww * (0.3 + i * 0.35 + p.semilla * 0.1), y + hh * (0.12 + f * 0.4), COL);
      }
    })();
  }
  for (const t of C.terronesQuietos || []) corrido(t.x, () => mapa(TERRON_RUEDA[t.k], t.x, t.y, COL))();
  for (const t of C.terrones || []) { if (t.t < 0) continue; corrido(t.x, () => mapa(TERRON_RUEDA[Math.floor(t.t * 18 + t.k) % 8], t.x, t.y, t.aviso ? (dia ? COL_TERRON_AVISO : COL_TERRON_AVISO_LUNA) : COL))(); }
  // 👣 Las huellas: un hundido oscuro con el borde que levantó el pie. Las últimas horas de cada una, salteada.
  const K = CONFIG.caidas.gondola.huellas, reloj = C.reloj || 0;
  const COLH = dia ? { d: 0, l: 23 } : { d: 0, l: 41 };
  for (const h of C.huellas || []) {
    if ((reloj - h.nace) / K.vida > 0.75 && Math.floor(h.x + h.y) % 2) continue;
    corrido(h.x, () => mapa(h.deCostado ? HUELLA_COSTADO : HUELLA_FRENTE, h.x, h.y, COLH))();
  }
}

// ⛏️ La pala y la carretilla: una sola vista, de costado, y tiradas. A mano.
const PALA_CLAVADA = ['ooooooo', 'oWWWWWo', 'ooWWWoo', '.ooWoo.', '..oWo..', '..oWo..', '..oWo..', '..owo..', '..oWo..', '..oWo..', '..oWo..', '..owo..', '..oWo..', '..oWo..', '..oWo..', '..owo..', '..oWo..', '..oWo..', '.ooWoo.', 'oFFFFFo', 'oHFFFFo', 'oFFFDFo', '.ooooo.'];
const PALA_TIRADA = [
  '.oooooo.....................',
  'oHFFFFFoo................ooo',
  'oFFFFFFFFooooooooooooooooWWo',
  'oFFFFFFFFWWWwWWWwWWWwWWWoWWo',
  'oDFFFFFooooooooooooooooo.ooo',
  '.oooooo.....................',
];
const COL_PALA = { o: 0, W: 6, w: 4, F: 24, H: 25, D: 23 };
const CARRETILLA = [
  '..........oo.ooo..oooo.oo.............',
  '........ooTCoCTCooCTTCoCCoo...........',
  '......ooCCCCTCCCCTCCCCCTCCCoo.........',
  '.....oooooooooooooooooooooooooo.......',
  '.....oLLLLLLLLLLLLLLLLLLLLLLLLLo......',
  '.....oLLDLLLLLLLLDLLLLLLLLDLLLLo......',
  '......oDDDDDDDDDDDDDDDDDDDDDDDDo......',
  '......oLLLLLLLLLLLLLLLLLLLLLLLLLo.....',
  '.......oLLDLLLLLLLDLLLLLLLDLLLLLoo....',
  '.......oDDDDDDDDDDDDDDDDDDDDDDDDoWWo..',
  '........oooooooooooooooooooooooooWWWo.',
  '...ooooo....oWo...............oWo.ooo.',
  '..oFFFFFo...oWo...............oWo.....',
  '.oFoowooFo..oWo................oWo....',
  'oFoo.w.ooFo.oWo................oWo....',
  'oFo..w..oFooWWo................oWo....',
  'oFowwKwwwWWWWo.................oWo....',
  'oFo..w..oFoo...................oWo....',
  'oFoo.w.ooFo....................oWo....',
  '.oFoowooFo....................ooWoo...',
  '..oFFFFFo.....................ooooo...',
  '...ooooo..............................',
];
const CARRETILLA_VOLCADA = [
  '...ooooo..............................',
  '..oFFFFFo.............................',
  '.oFowoowFo............................',
  'oFowwKwwoFo...........................',
  '.oFowoowFo............................',
  '..oFFFFFooWWo.........................',
  '...oooooooWWWoooooooooooooooooooooo...',
  '........oLLLLLLLLLLLLLLLLLLLLLLLLLoWWo',
  '.......oLLDLLLLLLLDLLLLLLLDLLLLLLLoWWo',
  '.......oDDDDDDDDDDDDDDDDDDDDDDDDDDoooo',
  '......ooooooooooooooooooooooooooooo...',
  '...ooTCoooCTCooCCToCTCCoooTCCoCTo.....',
  '..oCTCCoTCCCCooTCCCTCCoTCCCoCTCCo.....',
  '...ooo.oooo.oooo.ooo.oooo.oooo.o......',
];
const COL_CARRETILLA = { o: 0, L: 5, D: 4, T: 24, C: 23, W: 6, w: 4, F: 24, K: 25 };
DIBUJOS.pala = {
  arriba: { w: 7, h: 23, pintar: (R) => dibujarMapa(R, 0, 0, PALA_CLAVADA, COL_PALA) },
  piso: { w: 28, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, PALA_TIRADA, COL_PALA) },
  roto: { w: 28, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, PALA_TIRADA, COL_PALA) },
};
DIBUJOS.carretilla = {
  arriba: { w: 38, h: 22, pintar: (R) => dibujarMapa(R, 0, 0, CARRETILLA, COL_CARRETILLA) },
  piso: { w: 38, h: 14, pintar: (R) => dibujarMapa(R, 0, 0, CARRETILLA_VOLCADA, COL_CARRETILLA) },
  roto: { w: 38, h: 14, pintar: (R) => dibujarMapa(R, 0, 0, CARRETILLA_VOLCADA, COL_CARRETILLA) },
};

// 🚂 Los faroles de señales, la cafetera de la estufa, y lo roto/tirado de cada uno, puestos a mano.
const FAROL_SENAL = ['...oo...', '..o..o..', '.oooooo.', 'oKKKKKKo', 'oVvvvvVo', 'oVvLLvVo', 'oVvLLvVo', 'oVvvvvVo', 'oKKKKKKo', '.oooooo.'];
const FAROL_ROTO = ['..oooooo....', '.oKVVVVKo.v.', 'oKVvLLvVKo..', '.oKVVVVKo.vV', '..oooooo..v.', '.....V......'];
const FAROL_COL = [{ o: 0, K: 23, V: 8, v: 9, L: 10 }, { o: 0, K: 23, V: 42, v: 26, L: 43 }];
DIBUJOS.farolSenal = {
  arriba: { w: 8, h: 10, pintar: (R, v) => dibujarMapa(R, 0, 0, FAROL_SENAL, FAROL_COL[v || 0]) },
  piso: { w: 12, h: 6, pintar: (R, v) => dibujarMapa(R, 0, 0, FAROL_ROTO, FAROL_COL[v || 0]) },
  roto: { w: 12, h: 6, pintar: (R, v) => dibujarMapa(R, 0, 0, FAROL_ROTO, FAROL_COL[v || 0]) },
};
const CAFETERA_TIRADA = ['..oooooo....', '.oKkkkkkoo..', 'oKkkkkkkko.c', '.oooooooo.cc', '....ccccccc.'];
DIBUJOS.cafeteraEstufa = {
  arriba: { w: 7, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, ['.ooo...', 'oKKKo..', 'oKkkkoo', 'oKkkko.', 'oKkkko.', 'oooooo.'], { o: 0, K: 25, k: 24 }) },
  piso: { w: 12, h: 5, pintar: (R) => dibujarMapa(R, 0, 0, CAFETERA_TIRADA, { o: 0, K: 25, k: 24, c: 33 }) },
  roto: { w: 12, h: 5, pintar: (R) => dibujarMapa(R, 0, 0, CAFETERA_TIRADA, { o: 0, K: 25, k: 24, c: 33 }) },
};

/**
 * 🚂 LA RUEDA DEL FRENO DE MANO, de frente (19×19): el aro de fierro (más claro arriba), los cuatro rayos y el cubo. Dos
 * dibujos de los rayos, en cruz y en equis, y una mancha de óxido en el aro que da la vuelta (`RUEDA_OXIDO`, puesta a
 * mano para cada uno de los ocho cuadros): rodando se ve girar. Cayéndose, achatada; acostada en el piso, de canto; y
 * partida, de la dinamita.
 */
const RUEDA_COL = { o: 0, A: 24, a: 23, S: 31, H: 24 };
const RUEDA_CRUZ = [
  '......ooooooo......', '....ooAAAAAAAoo....', '...oAAaaaaaaaAAo...', '..oAaaoooooooaaAo..', '.oAaoo...S...ooaAo.',
  '.oAao....S....oaAo.', 'oAao.....S.....oaAo', 'oAao.....S.....oaAo', 'oAao....ooo....oaAo', 'oAaoSSSSoHoSSSSoaAo',
  'oAao....ooo....oaAo', 'oAao.....S.....oaAo', 'oAao.....S.....oaAo', '.oaao....S....oaao.', '.oaaoo...S...ooaao.',
  '..oaaaoooooooaaao..', '...oaaaaaaaaaaao...', '....ooaaaaaaaoo....', '......ooooooo......',
];
const RUEDA_EQUIS = [
  '......ooooooo......', '....ooAAAAAAAoo....', '...oAAaaaaaaaAAo...', '..oAaaoooooooaaAo..', '.oAaoo.......ooaAo.',
  '.oAaoX.......XoaAo.', 'oAao..X.....X..oaAo', 'oAao...X...X...oaAo', 'oAao....ooo....oaAo', 'oAao....oHo....oaAo',
  'oAao....ooo....oaAo', 'oAao...X...X...oaAo', 'oAao..X.....X..oaAo', '.oaaoX.......Xoaao.', '.oaaoo.......ooaao.',
  '..oaaaoooooooaaao..', '...oaaaaaaaaaaao...', '....ooaaaaaaaoo....', '......ooooooo......',
];
const RUEDA_OXIDO = [[[9, 1], [9, 2]], [[15, 3], [14, 3]], [[17, 9], [16, 9]], [[15, 15], [14, 15]], [[9, 17], [9, 16]], [[3, 15], [4, 15]], [[1, 9], [2, 9]], [[3, 3], [4, 3]]];
const RUEDA_CAYENDO = ['......ooooooo......', '...ooAAAAAAAAAoo...', '.ooAaaoooooooaaAoo.', 'oAao.....S.....oaAo', 'oAaoSSSSoooSSSSoaAo', 'oaao.....S.....oaao', '.ooaaoooooooooaaoo.', '...ooaaaaaaaaaoo...', '......ooooooo......'];
const RUEDA_ACOSTADA = ['....ooooooooooo....', '..ooAAAAAAAAAAAoo..', '.oaaoSSSoHoSSSoaao.', '..ooaaaaaaaaaaaoo..', '....ooooooooooo....'];
const RUEDA_ROTA = ['..oooo......oooo......', '.oAaao.SS..oaaAo..oo..', 'oAao....SS.oo...oHo...', '.ooo......SS....oo....', '..........S...........'];

/** 🚂 Pinta la rueda de frente en el cuadro `k` (0 a 7) de la vuelta, en su lienzo de 19×19. */
export function pintarRueda(R, k) {
  k = ((k % 8) + 8) % 8;
  dibujarMapa(R, 0, 0, k % 2 ? RUEDA_EQUIS : RUEDA_CRUZ, { ...RUEDA_COL, X: 31 });
  for (const [x, y] of RUEDA_OXIDO[k]) R(x, y, 1, 1, 47);
}
/** 🚂 Cayéndose, achatada (19×9). */
export function pintarRuedaCayendo(R) { dibujarMapa(R, 0, 0, RUEDA_CAYENDO, RUEDA_COL); }
DIBUJOS.ruedaFreno = {
  piso: { w: 19, h: 5, pintar: (R) => dibujarMapa(R, 0, 0, RUEDA_ACOSTADA, RUEDA_COL) },
  roto: { w: 22, h: 5, pintar: (R) => dibujarMapa(R, 0, 0, RUEDA_ROTA, RUEDA_COL) },
};
/** 🚂 La rueda que terminó de rodar y cayó acostada: parte del piso (un tiro no la rompe; la dinamita, sí). */
export function ruedaAcostada(C, x, yPiso, rota = false) {
  C.objetos.push({ tipo: 'ruedaFreno', peso: 'nada', hw: 9, x, xRepisa: x, yRepisa: yPiso, yPared: yPiso - 2 * CONFIG.tileSize, yPiso, aguantaBalas: true, estado: rota ? 'roto' : 'piso', t: 0, dir: 0 });
}

/**
 * 🚂 EL BARRIL DE AGUA, el del caboose (22 de ancho, el mismo del dibujo fijo), cayéndose y rodando vacío: sin tapa (la
 * boca abierta de frente, oscura) y por la panza las juntas de las duelas y una marca quemada que da la vuelta
 * (`AGUA_GIRA`, a mano para cada cuadro). Parado lo dibuja el dibujo fijo, con el agua que se mueve.
 */
const AGUA_PANZA = [
  '.......oooooooo.......', '.....ooLLLDDDDDoo.....', '....oDLzzzzzzzzDDo....', '...oDzzZZZZZZZZzzdo...', '..odzZZLLLDDDDDZZzdo..',
  '.oszZDLLLLDDDDDDDZzso.', '.ozZDDLLLLDDDDDDDdZzo.', 'ozZdDDLooooooooDDddZzo', 'oZsdDooDDDDDDDDooddsZo', 'ossdoDDDDDDDDDDDDodsso',
  'ossoDDDDDDDDDDDDDDosso', 'osoDDDDDDDDDDDDDDDDoso', 'ooDDDDDDDDDDDDDDDDDDoo', 'ooDDDDDDDDDDDDDDDDDDoo',
];
const TOPE_AGUA = [7, 5, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 3, 4, 5, 7];
const AGUA_BOCA = [
  '.......oooooooo.......', '.....oorrrrrrrroo.....', '....orr11111111rro....', '...or111111111111ro...', '..or11111111111111ro..',
  '.or1111111111111111ro.', '.or1111111111111111ro.', 'or111111111111111111ro', 'or111111111111111111ro', 'or111111111111111111ro',
  'or111111111111111111ro', 'or111111111111111111ro', 'or111111111111111111ro', 'or111111111111111111ro', '.or1111111111111111ro.',
  '.or1111111111111111ro.', '..or11111111111111ro..', '...or111111111111ro...', '....orr11111111rro....', '.....oorrrrrrrroo.....',
  '.......oooooooo.......',
];
const AGUA_CAYENDO = [
  '.......oooooooo.......', '....ooorrrrrrrrooo....', '..oorr1111111111rroo..', '.orr11111111111111rro.', 'or111111111111111111ro',
  'or111111111111111111ro', '.orr11111111111111rro.', '..oorrrrrrrrrrrrrroo..', 'oZZZZZZZZZZZZZZZZZZZZo', 'oLLDDdDDDdDDDdDDDdDDso',
  'oLLDDdDDDdDDDdDDDdDDso', 'oLLDDdDDDdDDDdDDDdDDso', 'ozzzzzzzzzzzzzzzzzzzzo', 'oZZZZZZZZZZZZZZZZZZZZo', 'oLLDDdDDDdDDDdDDDdDDso',
  '.oooooooooooooooooooo.',
];
const AGUA_GIRA = [
  { juntas: [5, 10, 16], marca: [10, 11] }, { juntas: [3, 8, 13, 18], marca: [17] }, { juntas: [5, 10, 16], marca: [20] },
  { juntas: [3, 8, 13, 18], marca: [] }, { juntas: [5, 10, 16], marca: [] }, { juntas: [3, 8, 13, 18], marca: [] },
  { juntas: [5, 10, 16], marca: [1] }, { juntas: [3, 8, 13, 18], marca: [4] },
];
export const ALTO_BARRIL_AGUA = { inclinado: AGUA_CAYENDO.length, acostado: 7 + AGUA_BOCA.length };

/** 🚂 Pinta el barril de agua (22 de ancho): `pose` 'inclinado' o 'acostado'; `cuadro`, la vuelta (0 a 7). */
export function pintarBarrilAgua(R, pose, cuadro) {
  const col = { ...BARRIL, ...TAPA_COL };
  if (pose === 'inclinado') { dibujarMapa(R, 0, 0, AGUA_CAYENDO, col); return; }
  const G = AGUA_GIRA[((cuadro % 8) + 8) % 8];
  dibujarMapa(R, 0, 0, AGUA_PANZA, col);
  for (const jx of G.juntas) for (let y = TOPE_AGUA[jx] + 1; y < AGUA_PANZA.length; y++) {
    const ch = AGUA_PANZA[y][jx];
    if (ch === 'L' || ch === 'D' || ch === 'd') R(jx, y, 1, 1, ch === 'd' ? 3 : 4);
  }
  for (const mx of G.marca) { R(mx, TOPE_AGUA[mx] + 4, 1, 1, 0); R(mx, TOPE_AGUA[mx] + 5, 1, 1, 3); }
  dibujarMapa(R, 0, 7, AGUA_BOCA, col);
}

/** 🚂 El balde del barril de agua, volcado de costado en el piso (la boca oscura a la derecha). */
DIBUJOS.balde = {
  piso: { w: 12, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, ['.oooooooooo.', 'oBBBBBBBBoKo', 'obbbbbbbboKo', 'obbbbbbbboKo', 'oBBBBBBBBoKo', '.oooooooooo.'], { o: 0, B: 24, b: 23, K: 1 }) },
  roto: { w: 12, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, ['.oooooooooo.', 'oBBBBBBBBoKo', 'obbbbbbbboKo', 'obbbbbbbboKo', 'oBBBBBBBBoKo', '.oooooooooo.'], { o: 0, B: 24, b: 23, K: 1 }) },
};

/**
 * 🚂 EL BARRIL DE AGUA SE VUELCA: el charco grande donde cae, el balde volcado al lado (con su charquito), y la casilla
 * donde estaba queda libre (ya no choca). Lo llama la escena cuando el barril termina de volcarse.
 */
export function volcarBarrilAgua(C, ro) {
  const map = C.train.map;
  // (🔁 Un charco de verdad, con su forma: hecho de puñaditos sueltos parecía polvo desparramado.)
  C.charcos.push({ x: ro.x, y: ro.y + ro.hh - 2, grande: true, nace: C.reloj || 0 });
  if (ro.baldeX != null) {
    C.objetos.push({ tipo: 'balde', peso: 'nada', hw: 5, x: ro.baldeX, xRepisa: ro.baldeX, yRepisa: ro.baldeY, yPared: ro.baldeY - 2 * CONFIG.tileSize, yPiso: ro.baldeY, estado: 'piso', t: 0, dir: 0 });
    C.charcos.push({ x: ro.baldeX + 10, y: ro.baldeY + 1, grande: false, nace: C.reloj || 0 });
  }
  if (ro.celdas) {
    const [c0, c1, f, colStart] = ro.celdas;
    for (let c = c0; c <= c1; c++) if (map.grid[f] && map.grid[f][colStart + c] === 'C') map.grid[f][colStart + c] = '.';
  }
}

/**
 * 🚂 EL CHARCO DEL BARRIL DE AGUA (y el chico del balde): la madera mojada, más oscura, con brillos, puesto a mano. Se va
 * secando: pasada la mitad de `SECA_AGUA`, el dibujo achicado; después, nada.
 */
const CHARCO_GRANDE = [
  '.........mmmmmmmmmmm................',
  '....mmmmmmmmmmmmmmmmmmmmm...........',
  '..mmmmmmmhmmmmmmmmmmmmmmmmmmm.......',
  '.mmmmmmmmmhhmmmmmmmmmmmmmmmmmmmm....',
  'mmmmmmmmmmmmmmmmmmmmmmmhmmmmmmmmmm..',
  'mmmmmmmmmmmmmmmmmmmmmmmmhhmmmmmmmmmm',
  '.mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm.',
  '..mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm...',
  '....mmmmmmmmmmmmmmm.mmmmmmmmmm......',
  '.......mmmmmmmmm.......mmmm.........',
];
const CHARCO_CHICO = [
  '......mmmmmmmmm.........',
  '...mmmmmmmmmmmmmmmm.....',
  '.mmmmmmmmmhmmmmmmmmmm...',
  'mmmmmmmmmmmmmmmmmmmmmmm.',
  '.mmmmmmmmmmmmmmmmmmmm...',
  '....mmmmmmm..mmmmm......',
];
function pintarCharco(r, q, P, reloj) {
  const edad = (reloj - (q.nace || 0)) / SECA_AGUA;
  if (edad >= 1) return;
  const D = q.grande && edad < 0.5 ? CHARCO_GRANDE : CHARCO_CHICO;
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(q.x, q.y) || 0) : 0;
  const R = pintor(r.ctx, Math.round(q.x / P) - Math.floor(D[0].length / 2), Math.round(q.y / P) - Math.floor(D.length / 2), luz);
  // (🥃 El de whisky, con brillos ámbar.)
  // (🐂 El de la batea de los corrales cae sobre la tierra: barro oscuro, con un brillo apagado.)
  dibujarMapa(R, 0, 0, D, q.barro ? { m: 32, h: 20 } : { m: 33, h: q.whisky ? 28 : 30 });
}

// -------------------------------------------------------------------------------------------------------- el blindado

/**
 * 🚂 EL BLINDADO: el dibujo fijo anota dónde quedaron los baldes del puesto contra incendios y cada bolsa de la torre
 * (`w._blindado`). Los baldes se descuelgan primero y caen sobre las bolsas bajas de adelante, volcando la arena.
 * 🔁 LA TORRE SE CAE ENTERA, EN DIAGONAL *(Santi: "que se caiga completamente como en diagonal… se tienen que ver que
 * las bolsas se desprenden, pero bastante seguido para que… impacte y mate")*: de arriba para abajo, una bolsa
 * enseguida de la otra, todas para adentro del vagón; las de más arriba llegan más lejos y más adelante, las de abajo
 * se desploman al pie. Pesadas: matan. Cuando cae la última, el rincón queda libre.
 */
function blindado(C, w) {
  const A = w._blindado, P = PASO();
  const x0 = Math.floor(w.x / P) * P, yArr = -CONFIG.tresCuartos.alturaPared;
  const deAx = (pt) => x0 + pt * P, deAy = (pt) => yArr + pt * P;
  (A.baldes || []).forEach((B, k) => {
    const xw = deAx(B.px + 4);
    C.objetos.push({
      tipo: 'baldeArena', peso: 'liviano', hw: 4, x: xw, xRepisa: xw, yRepisa: deAy(B.py + 9), yPared: B.base + k * 0.001,
      // (Caen ahí nomás, sobre las bolsas de arriba de la torre. `prob` 3: con `cae` 0,4, siempre.)
      yPiso: A.base + 3 + k * 2, basePiso: A.base + CONFIG.tileSize + 0.01 + k * 0.001, corre: 1.5, prob: 3, haciaDir: -1, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  });
  const N = (A.bolsas || []).length, S = CONFIG.tileSize, libera = { celdas: A.celdas, faltan: N };
  (A.bolsas || []).forEach((B, k) => {
    const xw = deAx(B.px + B.an / 2), u = N > 1 ? 1 - k / (N - 1) : 0;   // (u: 1 la de más arriba, 0 la del pie)
    C.objetos.push({
      tipo: 'bolsaArena', variante: B.an + (B.arriba ? 100 : 0), peso: 'pesado', hw: Math.round(B.an * P / 2), x: xw, xRepisa: xw,
      yRepisa: deAy(B.py + 9), yPared: A.base + 0.002 + k * 0.0001, yPiso: A.base + 3 + u * (S + 22) + (k % 2) * 3,
      corre: 4 + u * 30, diagonal: true, lenta: 1 + u, haciaDir: -1, prob: 3, tarde: 0.45 + k * 0.06,
      libera, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  });
}

// 🚂 La bolsa de arena (`variante`: su ancho), parada como en la torre y caída, acostada; rota, con la arena afuera.
const ARPILLERA = { o: 0, L: 37, C: 36, c: 35, s: 34, A: 37 };
function filasDeBolsa(an, acostada) {
  const m = (a, mid, b) => a + mid.repeat(Math.max(0, an - a.length - b.length)) + b;
  return acostada
    ? [m('...', 'o', '...'), m('.oo', 'L', 'oo.'), m('oL', 'L', 'Lo'), m('oL', 'C', 'Co'), m('oC', 'C', 'co'), m('.oc', 'c', 'co.'), m('..o', 'c', 'o..'), m('...', 'o', '...')]
    : [m('...', 'o', '...'), m('.oo', 'L', 'oo.'), m('oL', 'C', 'Co'), m('oC', 'C', 'co'), m('oC', 'c', 'co'), m('oc', 'c', 'so'), m('.os', 's', 'so.'), m('..o', 's', 'o..'), m('...', 'o', '...')];
}
function pintarBolsa(R, an, acostada, rota) {
  const dx = Math.floor((24 - an) / 2);
  // (La trama de la arpillera, como las de la pila: puntitos más oscuros salteados.)
  const trama = (y0) => { for (let q = 3; q < an - 3; q++) for (let rr = 2; rr < 5; rr++) if ((q * 7 + rr * 13 + an) % 11 === 0) R(dx + q, y0 + rr, 1, 1, rr < 4 ? 35 : 34); };
  dibujarMapa(R, dx, rota ? 1 : 0, filasDeBolsa(an, acostada), ARPILLERA);
  const k = dx + 4;
  for (let q = 2; q < 6; q++) R(k, q + (rota ? 1 : 0), 1, 1, 34);                      // el pliegue de la punta atada
  trama(rota ? 1 : 0);
  if (rota) {
    // Reventada: la boca abierta y la arena desparramada por el piso, para los dos lados.
    R(dx + an - 6, 2, 4, 3, 0); R(dx + an - 5, 3, 2, 1, 33);
    for (const [ax, ay, aw] of [[dx + an - 4, 7, 6], [dx + an - 2, 8, 5], [dx - 1, 8, 4], [dx + 6, 9, 9]]) R(ax, ay, aw, 1, 37);
  }
}
DIBUJOS.bolsaArena = {
  // (`variante`: el ancho; más 100, las de arriba de la torre, acostadas, vistas desde arriba.)
  arriba: { w: 24, h: 9, pintar: (R, v) => (v > 100 ? pintarBolsa(R, v - 100, true, false) : pintarBolsa(R, v || 22, false, false)) },
  piso: { w: 24, h: 8, pintar: (R, v) => pintarBolsa(R, v % 100 || 22, true, false) },
  roto: { w: 24, h: 10, pintar: (R, v) => pintarBolsa(R, v % 100 || 22, true, true) },
};
// 🚂 El balde de arena del puesto contra incendios: colgado, y volcado con la arena afuera.
const BALDE_COLGADO = ['..oooo..', '.o....o.', 'oooooooo', 'oSSSSSSo', 'oRRRRRRo', 'oRrRRRRo', '.oRRRRo.', '.oRrRRo.', '..oooo..'];
const BALDE_VOLCADO = ['.ooooooo......', 'oRRRRRRRo.....', 'oSRrRRRRRo....', 'oSRRRRRRo.SS..', '.oooooooo.SSSS', '....SSSSSSSSS.'];
const BALDE_COL = { o: 0, S: 37, R: 9, r: 10 };
DIBUJOS.baldeArena = {
  arriba: { w: 8, h: 9, pintar: (R) => dibujarMapa(R, 0, 0, BALDE_COLGADO, BALDE_COL) },
  piso: { w: 14, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, BALDE_VOLCADO, BALDE_COL) },
  roto: { w: 14, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, BALDE_VOLCADO, BALDE_COL) },
};

// ---------------------------------------------------------------------------------------------- el vagón cerrado

/**
 * 📦 EL VAGÓN CERRADO DEL TREN DE CARGA *(Santi: "un vagón de carga se tiene que ver como tal"; eligió las cuatro cosas
 * que se sueltan)*, sea de ramos generales, de granos o de mudanza:
 *  - LA TORRE DE CAJONES (dos abajo, dos encima, uno arriba de todo): en el golpe se viene abajo de a uno, primero el de
 *    arriba, cada uno para el costado mientras cae (`diagonal`), los de más arriba más lejos y más tarde. Pesados: matan.
 *    Cuando cayó el último, su lugar queda libre. En el piso, un tiro no les hace nada; la dinamita los parte.
 *  - LAS DOS BOLSAS DE HARINA de arriba de la pila: se caen al pasillo y revientan (la bolsa rota, la harina por el piso
 *    y una nube blanca un rato). Livianas: la mitad de la vida.
 *  - LOS BARRILES DE LAS PUERTAS (las 'D'), como los del comedor: se vuelcan hacia el pasillo y salen rodando.
 *  - (EL FARDO que se corre por el piso es sólo dibujo: ver `cerrado` en world/estiloNuevo/vagones.js.)
 * Dónde está cada cajón y cada bolsa lo pone el dibujo fijo (`w._cerrado`): ver `armarPendientes`.
 */
function cerrado(C, train, w) {
  const map = train.map, S = map.size;
  const cols = Math.round(w.width / S);
  const casilla = (c, f) => (map.grid[f] || [])[w.colStart + c];
  for (let f = 0; f < map.rows; f++) for (let c = 0; c < cols; c++) {
    if (casilla(c, f) !== 'D') continue;
    const dy = f < map.rows / 2 ? 1 : -1, izq = c < cols / 2;
    // (📦 Grandes, de 20 *(Santi: "haría los barriles más grandes")*: medio barril, 7,5, más uno de aire.)
    const pegado = CONFIG.tresCuartos.paredPunta + 8 + 1;
    const xb = izq ? w.x + pegado : w.x + w.width - pegado, x = w.x + (c + 0.5) * S;
    const yBase = dy > 0 ? (f + 1) * S - 3 : f * S + 7;
    C.pilas.push({
      tipo: 'barriles', x, yTope: yBase - 6, yBase, hw: S / 2, hh: 3, dy,
      barriles: [{ dx: xb - x, contenido: azar(c * 5 + f, w.colStart) < 0.5 ? 0 : 1, grande: true }],
      atras: izq, arriba: [], estado: 'quieta', t: 0, wagon: w.id,
    });
  }
  (C.porArmar = C.porArmar || []).push(w);
}

function cerradoArmar(C, w) {
  const A = w._cerrado, P = PASO(), S = CONFIG.tileSize;
  const x0 = Math.floor(w.x / P) * P, yArr = -CONFIG.tresCuartos.alturaPared;
  const deAx = (pt) => x0 + pt * P, deAy = (pt) => yArr + pt * P;
  // --- las bolsas de arriba de la pila: caen delante, al pasillo, y revientan.
  A.bolsas.forEach((B, k) => {
    const xw = deAx(B.px + 13);
    C.objetos.push({
      tipo: 'bolsaHarina', variante: B.an, peso: 'liviano', hw: Math.round((B.an * P) / 2), x: xw, xRepisa: xw, yRepisa: deAy(B.py + 9),
      yPared: A.baseBolsas + 0.002 + k * 0.001, yPiso: A.baseBolsas + 7 + k * 4, corre: 3, prob: 1.5, rompeAlCaer: true, harina: true,
      estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  });
  // --- la torre: de arriba para abajo (el primero, el de más arriba).
  const N = A.cajones.length, libera = { celdas: A.celdas, faltan: N };
  [...A.cajones].reverse().forEach((K, k) => {
    const [an] = TAM_TORRE[K.v % 10], xw = deAx(K.px + (an + 2) / 2), u = N > 1 ? 1 - k / (N - 1) : 0;
    C.objetos.push({
      tipo: 'cajonTorre', variante: K.v, peso: 'pesado', hw: Math.round((an * P) / 2), x: xw, xRepisa: xw, yRepisa: deAy(K.piso + 1),
      yPared: A.base + 0.002 + (N - k) * 0.0001, yPiso: A.base + 4 + u * (S + 18) + (k % 2) * 3,
      corre: 4 + u * 26, diagonal: true, lenta: 1 + u * 0.8, prob: 3, tarde: 0.4 + k * 0.12, aguantaBalas: true,
      libera, quieto: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  });
}

/** 📦 La bolsa reventó al caer: la harina por el piso, alrededor, y la nube. */
function reventarBolsa(C, o) {
  for (let k = 0; k < 18; k++) derramar(C, o.x + (azar(k, Math.round(o.x)) - 0.5) * 30, o.yPiso - 3 + (azar(Math.round(o.x), k + 7) - 0.5) * 9, 1, k % 3);
  C.nubes.push({ x: o.x, y: o.yPiso, nace: C.reloj || 0 });
}

/**
 * 📦 LA NUBE DE HARINA de la bolsa reventada: puntos blancos salteados que se abren, suben un poco y se van raleando en
 * `NUBE_DURA` segundos. Tapa a la gente que está ahí.
 */
const NUBE_DURA = 2.6;
function dibujarNube(r, n, reloj) {
  const P = PASO(), edad = (reloj - n.nace) / NUBE_DURA;
  if (edad >= 1 || edad < 0) return;
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(n.x, n.y) || 0) : 0;
  const R = pintor(r.ctx, Math.round(n.x / P), Math.round(n.y / P), luz);
  const rx = 8 + edad * 12, ry = 4 + edad * 6, sube = 4 + edad * 9, densa = 0.75 * (1 - edad);
  for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
    const d = (x / rx) ** 2 + (y / ry) ** 2;
    if (d > 1 || azar(x + 40, y + 40 + Math.floor(edad * 6)) > densa * (1.15 - d)) continue;
    R(x, y - Math.round(sube), 1, 1, d < 0.35 ? 17 : 16);
  }
}

/**
 * 📦 EL CAJÓN DE CARGA, de tablas: la tapa con sus tablas, el frente con los listones de las esquinas y la marca
 * pintada de la mercadería (`marca`, el número en `MARCAS_CAJON`; sin marca, 6). Desde (0, 0); mide an+2 × alto+tapa+2.
 * Lo usan el dibujo fijo del vagón (world/estiloNuevo/vagones.js) y la torre que se cae.
 */
export const MARCAS_CAJON = [
  { f: ['..o..', '.o.o.', 'o...o', '.o.o.', '..o..'], i: 1 },                // el rombo
  { f: ['o.o.o.o.o.o', '.o...o...o.', 'o.o.o.o.o.o'], i: 0 },                // XXX (el whisky)
  { f: ['..o..', '.ooo.', 'o.o.o', '..o..', '..o..'], i: 9 },                // la flecha: este lado arriba
  { f: ['ooooo', '.ooo.', '..o..', '..o..', '.ooo.'], i: 9 },                // la copa: frágil
  { f: ['..o..', '.ooo.', '..o..', 'o.o.o', '.ooo.'], i: 1 },                // el ancla
  { f: ['oo.ooo.oo', '.........', 'ooo.o.ooo'], i: 1 },                      // las letras
  null,                                                                       // (6: sin marca)
  { f: ['ooo.o.o', 'o...o.o', 'oo...o.', 'o...o.o', 'ooo.o.o'], i: 1 },      // 🏪 7: la marca quemada de la compañía (EX)
  { f: ['.ooo.', 'ooooo', 'ooooo', 'ooooo', '.ooo.', '.ooo.'], i: 1 },       // 🧨 8: la bala: munición
  { f: ['..o..', '..oo.', '.ooo.', 'ooooo', 'oo.oo', '.ooo.'], i: 9 },       // 🧨 9: la llama: pólvora
];
export function pintarCajon(R, an, tapa, alto, marca = 6) {
  const piso = alto + tapa + 1;
  R(0, 0, an + 2, alto + tapa + 2, 0);
  R(1, 1, an, tapa, 5); R(1, 1, an, 1, 6);
  for (let q = 6; q < an - 2; q += 5) R(q, 2, 1, tapa - 1, 4);
  R(1, piso - alto, an, alto, 4); R(1, piso - alto, an, 1, 6);
  for (let q = piso - alto + 5; q < piso - 1; q += 5) R(4, q, an - 6, 1, 3);
  for (const ex of [1, an - 2]) { R(ex, piso - alto + 1, 3, alto - 1, 5); R(ex === 1 ? 3 : ex, piso - alto + 1, 1, alto - 1, 3); }
  const M = MARCAS_CAJON[marca];
  if (M && alto >= 8) dibujarMapa(R, 1 + Math.floor((an - M.f[0].length) / 2), piso - Math.floor(alto / 2) - Math.floor(M.f.length / 2), M.f, { o: M.i });
}

/** Los tres tamaños de cajón de la torre (ancho, tapa, alto): `variante` % 10; la marca, `variante` / 10. */
export const TAM_TORRE = [[28, 9, 15], [24, 8, 13], [18, 7, 11]];
function cajonDeTorre(R, v, partido) {
  const [an, tapa, alto] = TAM_TORRE[v % 10], dx = Math.floor((30 - an - 2) / 2), dy = 26 - (alto + tapa + 2);
  const Q = (x, y, ww, hh, i) => R(x + dx, y + dy, ww, hh, i);
  pintarCajon(Q, an, tapa, alto, Math.floor(v / 10));
  if (!partido) return;
  // Caído: una tabla del frente rajada en diagonal y otra que se salió, colgando.
  const piso = alto + tapa + 1;
  for (let q = 0; q < Math.min(alto - 3, 8); q++) Q(5 + q, piso - alto + 2 + q, 1, 1, 0);
  Q(an - 9, piso - alto - 1, 9, 2, 0); Q(an - 8, piso - alto - 1, 7, 1, 6);
}
DIBUJOS.cajonTorre = {
  arriba: { w: 30, h: 26, pintar: (R, v) => cajonDeTorre(R, v || 0, false) },
  piso: { w: 30, h: 26, pintar: (R, v) => cajonDeTorre(R, v || 0, true) },
  // Partido por la dinamita: las tablas sueltas, la paja del embalaje y algún clavo.
  roto: { w: 32, h: 12, pintar: (R) => {
    for (const [x, y, an] of [[0, 7, 10], [12, 9, 9], [19, 4, 11], [5, 2, 8]]) { R(x, y, an + 2, 3, 0); R(x + 1, y + 1, an, 1, 5); }
    R(26, 8, 2, 4, 0); R(26, 9, 1, 2, 4);
    for (const [x, y] of [[3, 6], [9, 5], [15, 7], [22, 9], [27, 3], [13, 2], [18, 10]]) { R(x, y, 2, 1, 37); R(x + 1, y + 1, 1, 1, 36); }
    for (const [x, y] of [[11, 6], [24, 2]]) R(x, y, 1, 2, 24);
  } },
};

/**
 * 🧨 Lo que queda de una cosa rota (`tipo`: 'barril', 'cajonTorre', 'cajonChico', 'saca', 'valija'…), con su pintor `R`,
 * para el campo (world/restosCampo.js): { w, h } en puntos, o null si no tiene dibujo roto.
 */
export function pintarRoto(R, tipo, v = 0) {
  const d = DIBUJOS[tipo] && DIBUJOS[tipo].roto;
  if (!d) return null;
  d.pintar(R, v);
  return { w: d.w, h: d.h };
}

/**
 * 📦 LA BOLSA DE CARGA (harina o arpillera), acostada (vista desde arriba, 8 de alto) o parada de frente (9 de alto), del
 * ancho `an`, desde (0, 0): con el pliegue de la punta atada, la trama y, la de harina, el sello azul del molino.
 */
const TELAS_BOLSA = { harina: { o: 0, L: 17, C: 16, c: 15, s: 14 }, arpillera: { o: 0, L: 37, C: 36, c: 35, s: 34 } };
export function pintarSaco(R, an, acostada, tela = 'harina', semilla = 0) {
  const T = TELAS_BOLSA[tela], m = (a, mid, b) => a + mid.repeat(Math.max(0, an - a.length - b.length)) + b;
  const filas = acostada
    ? [m('...', 'o', '...'), m('.oo', 'L', 'oo.'), m('oL', 'L', 'Lo'), m('oL', 'C', 'Co'), m('oC', 'C', 'co'), m('.oc', 'c', 'co.'), m('..o', 'c', 'o..'), m('...', 'o', '...')]
    : [m('...', 'o', '...'), m('.oo', 'L', 'oo.'), m('oL', 'C', 'Co'), m('oC', 'C', 'co'), m('oC', 'c', 'co'), m('oc', 'c', 'so'), m('.os', 's', 'so.'), m('..o', 's', 'o..'), m('...', 'o', '...')];
  dibujarMapa(R, 0, 0, filas, T);
  const k = azar(semilla, an) < 0.5 ? 4 : an - 5;
  for (let q = 2; q < (acostada ? 6 : 7); q++) R(k, q, 1, 1, T.s);                         // el pliegue de la punta atada
  for (let q = 3; q < an - 3; q++) for (let rr = 2; rr < (acostada ? 5 : 6); rr++) if (azar(q * 3 + semilla, rr * 7) < 0.12) R(q, rr, 1, 1, rr < 4 ? T.c : T.s);
  if (tela === 'harina' && an >= 16) { const sx = Math.floor(an / 2) - 3; R(sx, 3, 6, 1, 20); R(sx + 1, 5, 4, 1, 20); }
}
const sacoCentrado = (R, an, ancho, dy = 0) => (x, y, ww, hh, i) => R(x + Math.floor((ancho - an) / 2), y + dy, ww, hh, i);
DIBUJOS.bolsaHarina = {
  arriba: { w: 26, h: 8, pintar: (R, v) => pintarSaco(sacoCentrado(R, v || 22, 26), v || 22, true, 'harina', 3) },
  // (🔁 Quieta arriba de la pila, con su sombrita sobre las bolsas de abajo: así se lee que está ENCIMA, suelta.)
  apoyada: { w: 26, h: 9, pintar: (R, v) => {
    const an = v || 22, dx = Math.floor((26 - an) / 2);
    R(dx + 3, 7, an - 4, 2, 1);
    pintarSaco(sacoCentrado(R, an, 26), an, true, 'harina', 3);
  } },
  piso: { w: 26, h: 8, pintar: (R, v) => pintarSaco(sacoCentrado(R, v || 22, 26), v || 22, true, 'harina', 3) },
  // Reventada: la bolsa achatada con el tajo abierto, y la harina que salió, en montoncitos alrededor.
  roto: { w: 30, h: 11, pintar: (R, v) => {
    const an = v || 22, dx = Math.floor((30 - an) / 2);
    pintarSaco(sacoCentrado(R, an, 30, 2), an, true, 'harina', 3);
    R(dx + 6, 4, an - 12, 2, 0); R(dx + 7, 5, an - 14, 1, 17);                              // el tajo
    for (const [x, y, ww] of [[dx - 3, 8, 7], [dx + an - 3, 7, 6], [dx + 4, 10, 10], [dx + an - 9, 1, 5], [0, 6, 3]]) { R(x, y, ww, 1, 17); R(x + 1, y + 1, Math.max(1, ww - 3), 1, 16); }
  } },
};

// ---------------------------------------------------------------------------------------------------------- el almacén

/**
 * 🏪 EL ALMACÉN DEL TREN DE CARGA *(Santi eligió las cuatro cosas que se caen con los frenos rotos)*:
 *  - LOS CAJONES DE WHISKY del nivel de arriba de su estantería: se caen delante y se rompen: los vidrios, las tablas y el
 *    charco, que moja la madera y se va secando. Livianos: la mitad de la vida.
 *  - LOS ROLLOS DE TELA de arriba de las estanterías de telas: se caen al piso, delante, y salen rodando por el pasillo
 *    (entities/rodante.js, la variante 8). Te tiran al piso; quietos son cobertura baja; y cada sacudón los vuelve a mover.
 *  - LA MÁQUINA DE COSER, encima de un cajón de abajo, contra el borde: en el frenazo se corre y se cae al pasillo de al
 *    lado. Es de fierro: pesa, mata, y un tiro no le hace nada.
 *  - LOS FAROLES NUEVOS, con su etiqueta: se caen y se rompe el vidrio (como los del caboose).
 * Dónde está cada cosa lo anota el dibujo fijo (`w._almacen`, world/estiloNuevo/vagones.js): ver `armarPendientes`.
 */
function almacen(C, w) {
  const A = w._almacen, P = PASO();
  const x0 = Math.floor(w.x / P) * P, yArr = -CONFIG.tresCuartos.alturaPared;
  const deAx = (pt) => x0 + pt * P, deAy = (pt) => yArr + pt * P;
  A.whisky.forEach((B, k) => {
    const xw = deAx(B.px + 8);
    C.objetos.push({
      tipo: 'cajaWhisky', peso: 'liviano', hw: 6, x: xw, xRepisa: xw, yRepisa: deAy(B.piso), yPared: B.base + k * 0.0001,
      yPiso: B.yPiso + (k % 3) * 3, rompeAlCaer: true, whisky: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  });
  A.faroles.forEach((B, k) => {
    const xw = deAx(B.px + 4);
    C.objetos.push({
      tipo: 'farolNuevo', peso: 'liviano', hw: 4, x: xw, xRepisa: xw, yRepisa: deAy(B.piso), yPared: B.base + k * 0.0001,
      yPiso: B.yPiso + (k % 2) * 4, rompeAlCaer: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  });
  if (A.maquina) {
    const M = A.maquina, xw = deAx(M.px + 9.5);
    C.objetos.push({
      tipo: 'maquinaCoser', peso: 'pesado', hw: 7, x: xw, xRepisa: xw, yRepisa: deAy(M.piso), yPared: M.base, yPiso: M.yPiso,
      corre: M.corre, lenta: 1.2, prob: 1.5, soloDir: 1, aguantaBalas: true, quieto: true, estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  }
  /**
   * 🪜 LA ESCALERA, pegada a la estantería más alta: liviana (la mitad de la vida, como pidió Santi: "te baja mitad de
   * vida"). Cae para adelante, hacia el pasillo, y queda acostada en el piso desde el pie de la estantería: pega en
   * todo ese largo (`zonaY`), no en un punto. No se corre ni se mueve con los sacudones (`fijo`).
   */
  if (A.escalera) {
    const E = A.escalera, xw = deAx(E.px + 4.5), pie = deAy(E.pie), largo = (E.pie - E.top) * P;
    C.objetos.push({
      tipo: 'escalera', peso: 'liviano', hw: 5, x: xw, xRepisa: xw, yRepisa: pie, yPared: E.base, yPiso: pie + largo,
      zonaY: [largo, 3], corre: 0, fijo: true, ultimo: true, px: E.px, top: E.top, pie: E.pie, x0, yArr,
      estado: 'repisa', t: 0, dir: 0, wagon: w.id,
    });
  }
  for (const T of A.telas) {
    const yRollo = deAy(T.piso);
    C.pilas.push({
      tipo: 'telas', x: deAx(T.px), yTope: yRollo - 10, yBase: T.base, yPiso: T.yPiso, piso: T.piso, x0, yArr,
      rollos: T.rollos.map((q) => ({ px: q.px, color: q.color, x: deAx(q.px + 5), alto: T.yPiso - yRollo })),
      arriba: [], estado: 'quieta', t: 0, wagon: w.id,
    });
  }
}

/**
 * 🪜 LA ESCALERA DEL ALMACÉN: los dos largueros y los peldaños, de madera clara, como estaba en el dibujo fijo.
 *  - PARADA, pegada a la estantería.
 *  - BALANCEÁNDOSE (el aviso y lo que espera después del golpe): el pie quieto y la punta de arriba yendo de un lado al
 *    otro, cada vez más (`BALANCEO`, ocho cuadros por ida y vuelta).
 *  - CAYENDO para adelante, hacia el pasillo, girando sobre el pie: ocho cuadros, de parada a acostada. Vista de 3/4, la
 *    punta baja y se viene para acá a la vez: la escalera se achica hasta casi una raya y después se estira hacia abajo.
 *  - ACOSTADA en el piso, desde el pie de la estantería, vista desde arriba.
 * (Es de rayas, no un mapa: se dibuja con su largo en cada inclinación, igual que antes en el dibujo fijo.)
 */
const BALANCEO = [0, 1, 2, 1, 0, -1, -2, -1];
function dibujarEscalera(r, o) {
  const P = PASO(), K = CONFIG.caidas;
  const luz = estiloNuevo.luzEn ? Math.round(estiloNuevo.luzEn(o.xRepisa, o.yRepisa) || 0) : 0;
  const ox = Math.round(o.x0 / P) + o.px, pie = Math.round(o.yArr / P) + o.pie, H = o.pie - o.top;
  let ang = 0, dx = 0;
  if (o.estado === 'aviso' || (o.estado === 'cae' && o.t < 0)) {
    const t = o.estado === 'aviso' ? o.t : K.aviso + (o.demora || 0) + o.t;
    dx = Math.round(BALANCEO[Math.floor(t * 8) % 8] * Math.min(1, 0.35 + t / 1.4));
  } else if (o.estado === 'repisa' && o.tambalea > 0) {
    // (Se hamaca y se vuelve a quedar quieta: más fuerte al principio, y se va apagando.)
    const t = K.escalera.tambalea - o.tambalea;
    dx = Math.round(BALANCEO[Math.floor(t * 8) % 8] * Math.min(1, (o.tambalea / K.escalera.tambalea) * 1.4));
  } else if (o.estado === 'cae') ang = ((Math.min(7, Math.floor((o.t / o.dura) * 8)) + 1) / 8) * (Math.PI / 2);
  else if (o.estado === 'piso' || o.estado === 'roto') ang = Math.PI / 2;
  // (De -1, parada, a 1, acostada: lo que se corre en la pantalla la punta respecto del pie, por punto de largo.)
  const k = Math.sin(ang) - Math.cos(ang), yTope = pie + Math.round(H * k);
  const y0 = Math.min(pie, yTope) - 2, alto = Math.abs(yTope - pie) + 4, X0 = ox - 4;
  pintarTapando(r.ctx, X0, y0, 18, alto, luz, (R) => {
    const en = (s) => [4 + Math.round(dx * s), pie + Math.round(H * k * s) - y0];
    // Los peldaños (cada 6 puntos de largo) y encima los largueros.
    for (let d = 4; d < H - 2; d += 6) {
      const [x, y] = en(d / H);
      R(x, y - 1, 10, 3, 0); R(x + 1, y, 8, 1, 5);
    }
    const y1 = Math.min(pie, yTope) - y0, y2 = Math.max(pie, yTope) - y0;
    for (let y = y1; y <= y2; y++) {
      const s = yTope === pie ? 0 : (y + y0 - pie) / (yTope - pie);
      const [x] = en(s);
      for (const q of [0, 9]) { R(x + q - 1, y, 1, 1, 0); R(x + q, y, 1, 1, 6); R(x + q + 1, y, 1, 1, 0); }
    }
    // (Las puntas de los largueros, cerradas.)
    const sArr = pie <= yTope ? 0 : 1;
    for (const [yy, s] of [[y1 - 1, sArr], [y2 + 1, 1 - sArr]]) { const [x] = en(s); R(x - 1, yy, 3, 1, 0); R(x + 8, yy, 3, 1, 0); }
  });
}

/**
 * 🧵 EL ROLLO DE TELA, acostado con el eje cruzado al pasillo (como rueda): abajo, la punta de acá de frente, con las
 * vueltas de la tela y el tubo de cartón en el medio; arriba, la panza vista desde arriba, que se va hacia el fondo
 * (`largo` puntos: en la estantería, casi nada). Ocho cuadros por vuelta, puestos a mano: LA PUNTA SUELTA DE LA TELA da la
 * vuelta por el borde (`COLA_ROLLO`) y la muesca del tubo con ella (`TUBO_ROLLO`); en la panza, las vueltas corren.
 * `color`: cuál de las cinco telas (`TELAS`). Desde (0, 0); mide 10 × (largo + 10).
 */
export const TELAS = [
  { L: 10, C: 9, d: 8 },        // la colorada
  { L: 20, C: 19, d: 41 },      // la azul
  { L: 43, C: 27, d: 26 },      // la verde
  { L: 16, C: 15, d: 14 },      // la cruda
  { L: 45, C: 28, d: 44 },      // la amarilla
];
const PUNTA_ROLLO = [
  '..oooooo..',
  '.oLLLLLLo.',
  'oLCCCCCCLo',
  'oLCddddCLo',
  'oLCdkkdCLo',
  'oLCdkkdCLo',
  'oLCddddCLo',
  'oLCCCCCCLo',
  '.oLLLLLLo.',
  '..oooooo..',
];
// (Rodando para la derecha, la punta de acá gira como las agujas del reloj: de abajo, a la izquierda, arriba, a la derecha.)
const COLA_ROLLO = [[5, 9], [1, 8], [0, 5], [1, 1], [4, 0], [8, 1], [9, 5], [8, 8]];
const TUBO_ROLLO = [[4, 5], [4, 5], [4, 4], [4, 4], [5, 4], [5, 4], [5, 5], [5, 5]];
export function pintarRolloTela(R, cuadro = 0, color = 0, largo = 12) {
  const T = TELAS[((color % TELAS.length) + TELAS.length) % TELAS.length], k = ((cuadro % 8) + 8) % 8;
  const col = { o: 0, L: T.L, C: T.C, d: T.d, c: T.d, k: 37 };
  dibujarMapa(R, 0, 0, ['.oooooooo.'], col);
  for (let y = 1; y <= largo; y++) dibujarMapa(R, 0, y, ['ocLLLLLLco'], col);
  if (largo > 2) for (const s of [k, k + 4]) R(1 + (s % 8), 1, 1, largo, T.d);
  dibujarMapa(R, 0, largo, PUNTA_ROLLO, col);
  const [cx, cy] = COLA_ROLLO[k]; R(cx, largo + cy, 1, 1, T.L);
  const [tx, ty] = TUBO_ROLLO[k]; R(tx, largo + ty, 1, 1, 0);
}

/**
 * 🥃 EL CAJÓN DE WHISKY, abierto: los corchos de cuatro botellas asomando entre la paja, la tapa y el frente con las tres
 * equis quemadas. Roto: las tablas sueltas, una botella entera, la paja y los vidrios. Desde (0, 0); mide 16 × 11.
 */
const CAJA_WHISKY = [
  '..k...k...k...k.',
  '.oVo.oVo.oVo.oVo',
  'oooooooooooooooo',
  'oTpTTpTTpTTpTTTo',
  'oTTpTTpTTpTTpTTo',
  'oSSSSSSSSSSSSSSo',
  'oMxMxMxMxMxMxMMo',
  'oMMxMMMxMMMxMMMo',
  'oMxMxMxMxMxMxMMo',
  'oMMMMMMMMMMMMMMo',
  'oooooooooooooooo',
];
const CAJA_WHISKY_ROTA = [
  '....oooo....o.......',
  '..ooSSSSoo.oVo..w...',
  '.oMMMMMoMMo.o..w.w..',
  'oMMxMMoMMMMo..ww....',
  'oMMMMoppMMMMoo...w..',
  '.ooooppppoooo..ww...',
  '...w.pppp...w....w..',
  '.....w.......w......',
];
const WHISKY_COL = { o: 0, k: 37, V: 44, T: 5, p: 37, S: 6, M: 4, x: 1, w: 22 };
export function pintarCajaWhisky(R) { dibujarMapa(R, 0, 0, CAJA_WHISKY, WHISKY_COL); }
DIBUJOS.cajaWhisky = {
  arriba: { w: 16, h: 11, pintar: (R) => pintarCajaWhisky(R) },
  piso: { w: 20, h: 8, pintar: (R) => dibujarMapa(R, 0, 0, CAJA_WHISKY_ROTA, WHISKY_COL) },
  roto: { w: 20, h: 8, pintar: (R) => dibujarMapa(R, 0, 0, CAJA_WHISKY_ROTA, WHISKY_COL) },
};

/** 🏮 EL FAROL NUEVO, de lata, con el globo de vidrio limpio y la etiqueta de cartón colgando del asa; roto, el vidrio. */
const FAROL_NUEVO = [
  '..ooo....',
  '.o...o...',
  '..ooo.o..',
  '.oTTTo.o.',
  'oGgggGoee',
  'oGgYgGoee',
  'oGgggGo..',
  '.oTTTo...',
  'oTTTTTo..',
  'oTtTTTo..',
  '.ooooo...',
];
const FAROL_NUEVO_ROTO = [
  '..ooooo.....',
  '.oTTTTTo.g..',
  'oTgggTTTo.gG',
  '.oTTTTTo.g..',
  '..ooooo..G..',
  '.....g......',
];
const FAROL_NUEVO_COL = { o: 0, T: 25, t: 24, G: 21, g: 22, Y: 30, e: 17 };
DIBUJOS.farolNuevo = {
  arriba: { w: 9, h: 11, pintar: (R) => dibujarMapa(R, 0, 0, FAROL_NUEVO, FAROL_NUEVO_COL) },
  piso: { w: 12, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, FAROL_NUEVO_ROTO, FAROL_NUEVO_COL) },
  roto: { w: 12, h: 6, pintar: (R) => dibujarMapa(R, 0, 0, FAROL_NUEVO_ROTO, FAROL_NUEVO_COL) },
};

/**
 * 🧵 LA MÁQUINA DE COSER, la cabeza de fierro negro con los adornos dorados, sobre su base de madera: la aguja a la
 * izquierda, la columna a la derecha y el volante al costado. Caída: acostada, con el volante de canto.
 */
const MAQUINA_COSER = [
  '..oooooooooooo.....',
  '.oKKKKKKKKKKKKooo..',
  '.oKggKKKKKgKKKoWWo.',
  '.okKooooooooKKoWwWo',
  '.oKKo......oKKoWWWo',
  '.oKko......oKKooWo.',
  '.oKKo......oKKo.o..',
  '..oSo......oKKo....',
  '..oSo....ooKKKKo...',
  'ooooooooooooooooooo',
  'oPPPPPPPPPPPPPPPPPo',
  'ooooooooooooooooooo',
];
const MAQUINA_TIRADA = [
  '.........ooo..........',
  '..oooooooKKKoooo......',
  '.oKKggKKKKKKKgKKo..oo.',
  'oKKKKKKKKKKKKKKKKooWWo',
  'oKoooooooooooKKKKoWwWo',
  '.oo.......ooKKKKo.oWWo',
  '..oPPPPPPPPPPPPPPo.oo.',
  '..ooooooooooooooo.....',
];
const MAQUINA_COL = { o: 0, K: 1, k: 2, g: 28, W: 24, w: 25, S: 24, P: 5 };
DIBUJOS.maquinaCoser = {
  arriba: { w: 19, h: 12, pintar: (R) => dibujarMapa(R, 0, 0, MAQUINA_COSER, MAQUINA_COL) },
  piso: { w: 22, h: 8, pintar: (R) => dibujarMapa(R, 0, 0, MAQUINA_TIRADA, MAQUINA_COL) },
  roto: { w: 22, h: 8, pintar: (R) => dibujarMapa(R, 0, 0, MAQUINA_TIRADA, MAQUINA_COL) },
};

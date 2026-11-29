/**
 * 🧨 LO QUE QUEDA DE LO QUE ROMPE LA DINAMITA EN EL CAMPO (2026-11-28).
 *
 * *(Santi: "La dinamita, propongo que destruya carpas, barriles, cajas y carretas, una vez se sale el humo de la
 * explosión aparecen las partes de lo destruído en el suelo y después se borran del campo. Las cosas naturales propongo
 * que no se destruyan, solo las cosas que puede traer el humano con sus campamentos.")*
 *
 *  - Las carpas, los barriles y las cajas: sus pedazos quedan tirados (debajo del humo, así aparecen cuando se va) y a
 *    los `dura` segundos se borran, desvaneciéndose los últimos `desvanece`. Lo que se rompió no vuelve (eso lo guarda
 *    world/acampados.js).
 *  - La carreta (la opción B que eligió Santi): una pila de tablas, la rueda y la lona, con la carga que se salvó al lado
 *    —la mitad; el cofre de hierro, entero—. Ésa no se borra: queda donde estaba hasta que la robas (y después, la pila
 *    sola). La dibujan world/carretas.js y campoScene (la de los colonos).
 *
 * Los barriles y las cajas, rotos como en el tren (world/caidas.js: `pintarRoto`). La carpa y la pila de la carreta,
 * con figuras simples, como el resto del campo.
 */
import { CONFIG } from '../data/config.js';
import { PALETA, sombrear } from '../engine/paleta.js';
import { pintarRoto, pintarSaco } from './caidas.js';

const PT = () => CONFIG.estilo.punto / 4;

/** El pintor en puntos desde (ox, oy) —en puntos del mundo—, a la luz de `luz`. */
function pintor(ctx, ox, oy, luz) {
  const P = PT();
  return (x, y, w, h, i) => {
    ctx.fillStyle = PALETA[i === 0 ? 0 : sombrear(i, luz)];
    ctx.fillRect((ox + x) * P, (oy + y) * P, w * P, h * P);
  };
}
/** El mismo pintor corrido (dx, dy) puntos. */
const corrido = (R, dx, dy) => (x, y, w, h, i) => R(x + dx, y + dy, w, h, i);

/**
 * ⛺ La carpa caída: la lona desplomada encima de lo que había adentro, con los pliegues y un par de quemaduras; el
 * palo de la cumbrera partido, asomando; el otro tirado adelante, y la soga suelta con su estaca. 62 × 18 puntos.
 */
function carpaRota(R) {
  // 🔁 (Chata y pareja parecía una tabla: ahora es un montón de lona desplomada, más alto en el medio —el palo quedó
  // debajo— y con los pliegues cayendo en diagonal hacia los costados.)
  // (el palo de la cumbrera, partido, asomando en diagonal por la punta)
  R(46, 0, 3, 2, 0); R(44, 1, 3, 2, 0); R(42, 3, 3, 2, 0); R(47, 0, 1, 1, 5); R(45, 2, 1, 1, 5); R(43, 4, 1, 1, 5);
  // (el contorno del montón, fila por fila, y la lona adentro)
  const filas = [[18, 30], [14, 35], [10, 39], [7, 43], [5, 46], [4, 48], [3, 49], [3, 50], [2, 51], [2, 52]];
  filas.forEach(([a, b], k) => R(a, 4 + k, b - a + 1, 1, 0));
  R(2, 14, 51, 1, 0);
  // (🔁 Cada fila se rellena sólo debajo de la de arriba: el escalón que sobresale queda oscuro, como borde. Si no, el
  // contorno de arriba salía punteado.)
  filas.forEach(([a, b], k) => {
    if (!k) return;   // (la de arriba, toda borde)
    const [pa, pb] = filas[k - 1];
    const x0 = Math.max(a + 1, pa), x1 = Math.min(b - 1, pb);
    if (x1 >= x0) R(x0, 4 + k, x1 - x0 + 1, 1, k < 2 ? 17 : 16);
  });
  // (la luz arriba, a la izquierda; la sombra abajo, a la derecha)
  R(15, 6, 14, 1, 17); R(11, 7, 10, 1, 17); R(36, 9, 9, 1, 15); R(30, 11, 20, 1, 15); R(4, 13, 48, 1, 15);
  // (los pliegues, del bulto del medio hacia los costados)
  for (const [x, y, d] of [[22, 6, -1], [17, 8, -1], [12, 10, -1], [30, 6, 1], [35, 8, 1], [40, 10, 1]]) { R(x, y, 1, 1, 15); R(x + d, y + 1, 1, 1, 15); R(x + 2 * d, y + 2, 1, 1, 15); }
  // (las quemaduras de la explosión)
  R(24, 8, 4, 2, 14); R(25, 9, 2, 1, 0); R(44, 11, 3, 2, 14); R(8, 11, 2, 1, 14);
  // (el otro palo, tirado adelante)
  R(6, 15, 18, 3, 0); R(7, 16, 16, 1, 5); R(7, 16, 3, 1, 6);
  // (la soga suelta y la estaca)
  R(53, 12, 4, 1, 36); R(56, 13, 4, 1, 36); R(59, 13, 2, 3, 0); R(59, 14, 1, 1, 4);
}

/**
 * 🛞 La carreta hecha pedazos: el piso de tablas partido, la lona rota encima, un arco suelto, la rueda acostada y
 * el eje; tablas sueltas adelante. 60 × 23 puntos.
 */
function carretaRota(R) {
  // (el piso de la caja, partido)
  R(4, 8, 30, 10, 0); R(34, 10, 2, 2, 0); R(33, 12, 3, 3, 0);
  R(5, 9, 28, 8, 5); R(5, 9, 28, 1, 6); R(5, 12, 28, 1, 4); R(5, 15, 28, 1, 4); R(33, 13, 1, 1, 5);
  // (la lona rota, caída sobre la mitad de atrás)
  R(2, 4, 20, 8, 0); R(3, 5, 18, 6, 16); R(3, 5, 18, 1, 17);
  for (const x of [7, 13, 18]) R(x, 6, 1, 5, 15);
  R(3, 11, 3, 1, 0); R(9, 11, 4, 1, 0); R(16, 11, 2, 1, 0);
  // (un arco de la lona, suelto y torcido)
  R(21, 0, 2, 6, 0); R(22, 0, 6, 2, 0); R(22, 1, 5, 1, 5); R(21, 1, 1, 4, 5);
  // (el eje partido)
  R(30, 16, 12, 2, 0); R(31, 16, 10, 1, 4);
  // (la rueda, acostada: el aro de fierro, los rayos y el cubo)
  R(41, 9, 10, 1, 0); R(39, 10, 2, 1, 0); R(51, 10, 2, 1, 0); R(38, 11, 1, 5, 0); R(53, 11, 1, 5, 0);
  R(39, 16, 2, 1, 0); R(51, 16, 2, 1, 0); R(41, 17, 10, 1, 0);
  R(41, 10, 10, 1, 23); R(39, 11, 2, 1, 23); R(51, 11, 2, 1, 23); R(39, 12, 1, 3, 23); R(52, 12, 1, 3, 23);
  R(39, 15, 2, 1, 23); R(51, 15, 2, 1, 23); R(41, 16, 10, 1, 23);
  R(40, 13, 5, 1, 6); R(47, 13, 5, 1, 6); R(45, 11, 2, 2, 6); R(45, 15, 2, 1, 5); R(42, 11, 2, 1, 5); R(48, 15, 2, 1, 5);
  R(45, 13, 2, 2, 0);
  // (las tablas sueltas, adelante, y astillas)
  R(8, 19, 12, 3, 0); R(9, 20, 10, 1, 6); R(22, 18, 9, 3, 0); R(23, 19, 7, 1, 5);
  R(36, 6, 1, 1, 6); R(38, 4, 2, 1, 5); R(55, 18, 2, 1, 5); R(2, 18, 1, 2, 5);
}

/** 🔒 El cofre de hierro de la paga (el de la de la mina): aguanta la dinamita. 14 × 10 puntos. */
function cofreDeHierro(R) {
  R(0, 0, 14, 10, 0);
  R(1, 1, 12, 3, 24); R(1, 1, 12, 1, 25); R(1, 4, 12, 5, 23);
  R(3, 1, 1, 8, 0); R(10, 1, 1, 8, 0);
  R(6, 5, 2, 2, 7); R(6, 6, 1, 1, 0);
}
/** ⛏️ El mineral desparramado: unos terrones grises. */
function mineral(R) {
  for (const [x, y] of [[0, 3], [5, 0], [9, 4], [14, 1], [3, 7], [12, 7]]) { R(x, y, 4, 3, 0); R(x + 1, y + 1, 2, 1, 24); R(x + 1, y + 1, 1, 1, 25); }
}

/**
 * 🛞 La pila de la carreta en (x, y) —el punto de apoyo de la carreta— con lo que se salvó de la carga (`carga`: 'sacos',
 * 'bultos', 'mineral', 'cofre', 'correo', o null si ya te lo llevaste).
 */
export function pintarCarretaRota(ctx, x, y, carga, luz = 0) {
  const P = PT(), ox = Math.round(x / P) - 30, oy = Math.round(y / P) - 20, R = pintor(ctx, ox, oy, luz);
  carretaRota(R);
  if (carga === 'sacos') { pintarSaco(corrido(R, 12, 15), 11, true, 'harina', 3); pintarSaco(corrido(R, 26, 17), 10, true, 'arpillera', 5); }
  else if (carga === 'bultos') { pintarRoto(corrido(R, 14, 13), 'cajonChico'); pintarRoto(corrido(R, -6, 12), 'cajonTorre'); }
  else if (carga === 'mineral') mineral(corrido(R, 18, 14));
  else if (carga === 'cofre') cofreDeHierro(corrido(R, 22, 13));
  else if (carga === 'correo') { pintarRoto(corrido(R, 14, 14), 'saca'); pintarRoto(corrido(R, 36, 17), 'valija', 0); }
}

/** Medio ancho y alto (en unidades) de cada pedazo, para ordenarlo con lo demás. */
export function crearRestos({ D }) {
  /** Los pedazos de ahora: { tipo: 'carpa' | 'barril' | 'caja', x, y (el suelo), t }. */
  const lista = [];
  return {
    /** Lo que rompió la explosión: [{ tipo, x, y }]. */
    dejar(rotos) { for (const o of rotos) lista.push({ tipo: o.tipo, x: o.x, y: o.y, t: 0 }); },
    actualizar(dt) {
      for (const o of lista) o.t += dt;
      for (let i = lista.length - 1; i >= 0; i--) if (lista[i].t >= D.dura) lista.splice(i, 1);
    },
    /** En el suelo: van antes que la gente parada encima. [{ y, draw }] */
    cosas(r, noche, enVista) {
      const out = [], luz = noche ? CONFIG.tresCuartos.sueloNoche : 0, P = PT();
      for (const o of lista) {
        if (!enVista(o.x, o.y)) continue;
        const alfa = Math.min(1, (D.dura - o.t) / D.desvanece);
        out.push({ y: o.y - 10, draw: () => {
          const ctx = r.ctx, antes = ctx.globalAlpha;
          ctx.globalAlpha = antes * alfa;
          const cx = Math.round(o.x / P), cy = Math.round(o.y / P);
          if (o.tipo === 'carpa') carpaRota(pintor(ctx, cx - 28, cy - 15, luz));
          else if (o.tipo === 'barril') pintarRoto(pintor(ctx, cx - 14, cy - 7, luz), 'barril', 0);
          else pintarRoto(pintor(ctx, cx - 16, cy - 9, luz), 'cajonTorre');
          ctx.globalAlpha = antes;
        } });
      }
      return out;
    },
    reiniciar() { lista.length = 0; },
    get lista() { return lista; },
  };
}

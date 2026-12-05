/**
 * 🧨 LA DINAMITA EN EL CAMPO (2026-11-28, Santi: "Al tocar Q se enciende la dinamita y aparece un arco de lanzamiento…
 * puede pasar sobre encima de obstáculos y coberturas bajas, y la lanzas con click derecho, si tenés revólver o arma
 * corta con click izquierdo podés seguir disparando").
 *
 * Como en el tren, la mecha corre desde que la ENCENDÉS, no desde que la tirás: tirarla enseguida deja tiempo para
 * escapar; "cocinarla" la hace explotar casi al caer. Si se te acaba en la mano, te explota encima.
 *
 *  - [Q]: la enciende (si llevás). Mientras está encendida se ve el arco hasta donde apunta el mouse (hasta `alcance`).
 *  - A pie pasa por encima de las coberturas bajas (rocas chicas, troncos, barriles, cajas) y choca con las normales
 *    (mojones, algarrobos, carpas, carretas): cae al pie de la primera que cruce. A caballo pasa por encima de todo.
 *  - Clic derecho: la tira. Vuela en arco a `velocidad` y queda chispeando en el suelo hasta que se le acaba la mecha.
 *  - Al explotar: un destello y un humo gris espeso del tamaño de la explosión, que dura `humo.dura` segundos y tapa
 *    lo que pasó adentro (Santi: "así nos ahorramos crear animaciones de muerte"). El daño lo reparte la escena
 *    (`explotar`, campoScene): acá sólo se sabe dónde y cuándo.
 *
 * Los números en CAMPO.dinamita (data/campo.js).
 */
import { CONFIG } from '../data/config.js';
import { estiloNuevo } from '../engine/estiloNuevo.js';
import { PALETA } from '../engine/paleta.js';

const PT = () => CONFIG.estilo.punto / 4;

/** Un número de 0 a 1 siempre igual para (a, b). */
function azar(a, b) {
  let t = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  t = Math.imul(t ^ (t >>> 13), 1274126177);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}

/**
 * `D`: CAMPO.dinamita. `PROF`: el achatado del suelo. `audio`. `normalEnElCamino(x0, y0, x1, y1)`: en qué parte del
 * camino por el suelo (0 a 1) choca con una cobertura normal, o null. `explotar(x, y)`: la escena reparte el daño.
 */
// (🧱 `paredEnElCamino(x0, y0, x1, y1)`: lo mismo con las paredes del pueblo —a pie o a caballo: la pared es alta—.)
export function crearDinamitaCampo({ D, PROF, audio, normalEnElCamino, explotar, paredEnElCamino = () => null }) {
  /** La de la mano: { mecha } (segundos que le quedan), o null. */
  let mano = null;
  /** Las que vuelan: { x0, y0, x1, y1, t, dura, alto, mecha }. */
  let vuelan = [];
  /** Las del suelo, chispeando: { x, y, mecha }. */
  let suelo = [];
  /** 🛢️ Lo que va a estallar sin cartucho a la vista (el barril de pólvora del pueblo): { x, y, mecha }. */
  let pendientes = [];
  /** Lo que queda de cada explosión: { x, y, t, semilla }. */
  let humos = [];
  let cuenta = 0;

  /** Hasta dónde cae, a pie o a caballo: { x, y, choca } (choca: se queda al pie de una cobertura normal). */
  function destino(desde, meta, aPie) {
    const dx = meta.x - desde.x, dy = meta.y - desde.y, d = Math.hypot(dx, dy / PROF) || 1;
    const k = Math.min(1, D.alcance / d);
    let x = desde.x + dx * k, y = desde.y + dy * k, choca = false;
    // 🧱 (2026-12-03) La pared del pueblo, también a caballo: rebota más lejos (`rebotePared`). Por la puerta abierta o
    // la ventana entra *(Santi: "rebota en las paredes y entra por la puerta o la ventana")*.
    const tp = paredEnElCamino(desde.x, desde.y, x, y), tn = aPie ? normalEnElCamino(desde.x, desde.y, x, y) : null;
    const t = tp !== null && (tn === null || tp <= tn) ? tp : tn;
    if (t !== null) {
      // (Rebota al pie: unas unidades antes de donde tocó.)
      const rebote = t === tp ? D.rebotePared ?? D.rebote : D.rebote;
      const largo = Math.hypot(x - desde.x, (y - desde.y) / PROF) || 1, atras = Math.max(0, t - rebote / largo);
      x = desde.x + (x - desde.x) * atras; y = desde.y + (y - desde.y) * atras; choca = true;
    }
    return { x, y, choca };
  }

  /** [Q]: la enciende. `aLaVista`: si James estaba de pie al prenderla —ver world/huida.js, `reacciona`—. */
  function encender(aLaVista = true) {
    if (mano) return false;
    mano = { mecha: D.mecha, aLaVista };
    audio.play('fuse');
    return true;
  }

  /** Clic derecho: la tira desde `desde` (los pies de James) hacia `meta`. */
  function tirar(desde, meta, aPie) {
    if (!mano) return false;
    const f = destino(desde, meta, aPie), d = Math.hypot(f.x - desde.x, (f.y - desde.y) / PROF);
    vuelan.push({ x0: desde.x, y0: desde.y, x1: f.x, y1: f.y, t: 0, dura: Math.max(0.15, d / D.velocidad), alto: D.arco.minimo + d * D.arco.alto + (aPie ? 0 : D.arco.montado), mecha: mano.mecha, desdeAlto: aPie ? D.mano : D.manoMontado, aLaVista: mano.aLaVista });
    mano = null;
    audio.play('swing');
    return true;
  }

  /**
   * 🏴 La que tira otro (un salteador, 2026-11-29): desde sus pies hacia `meta`, a pie, con `mecha` segundos que le
   * quedan (la encendió antes). Vuela y cae igual que la tuya.
   */
  // (🧨 `de`: quién la tiró —'ley', 'bandido'—; la explosión no te la cobran a ti.)
  function tirarDe(desde, meta, mecha, de = 'otro') {
    const f = destino(desde, meta, true), d = Math.hypot(f.x - desde.x, (f.y - desde.y) / PROF);
    vuelan.push({ x0: desde.x, y0: desde.y, x1: f.x, y1: f.y, t: 0, dura: Math.max(0.15, d / D.velocidad), alto: D.arco.minimo + d * D.arco.alto, mecha, desdeAlto: D.mano, de });
    audio.play('swing');
    return true;
  }

  function estallar(x, y, de = null) {
    humos.push({ x, y, t: 0, semilla: ++cuenta });
    audio.play('explosion');
    explotar(x, y, de);
  }

  /** Cada cuadro. `yo`: James (para la que tiene en la mano). */
  function actualizar(dt, yo) {
    if (mano) { mano.mecha -= dt; if (mano.mecha <= 0) { mano = null; estallar(yo.x, yo.y + 7); } }
    for (const v of vuelan) {
      v.t += dt; v.mecha -= dt;
      if (v.mecha <= 0) { v.fin = true; const u = Math.min(1, v.t / v.dura); estallar(v.x0 + (v.x1 - v.x0) * u, v.y0 + (v.y1 - v.y0) * u, v.de); continue; }
      if (v.t >= v.dura) { v.fin = true; suelo.push({ x: v.x1, y: v.y1, mecha: v.mecha, de: v.de, x0: v.x0, y0: v.y0, aLaVista: v.aLaVista }); }
    }
    vuelan = vuelan.filter((v) => !v.fin);
    for (const s of suelo) { s.mecha -= dt; if (s.mecha <= 0) { s.fin = true; estallar(s.x, s.y, s.de); } }
    suelo = suelo.filter((s) => !s.fin);
    for (const s of pendientes) { s.mecha -= dt; if (s.mecha <= 0) { s.fin = true; estallar(s.x, s.y, s.de); } }
    pendientes = pendientes.filter((s) => !s.fin);
    for (const h of humos) h.t += dt;
    humos = humos.filter((h) => tiempoDeHumo(h) < D.humo.dura);
  }

  // ── El dibujo ──
  const PALO = '#b8452f', BANDA = '#e8d8b0', CHISPA = ['#fff2a0', '#ffb040', '#ffffff'];
  /** El cartucho (4 × 2 puntos, acostado) y su chispa, con el pie en (x, y). */
  function cartucho(ctx, x, y, mecha, reloj) {
    const P = PT(), X = Math.round(x / P) * P, Y = Math.round(y / P) * P;
    ctx.fillStyle = '#2a1a12'; ctx.fillRect(X - 3 * P, Y - 3 * P, 6 * P, 3 * P);
    ctx.fillStyle = PALO; ctx.fillRect(X - 2 * P, Y - 2 * P, 4 * P, P * 1);
    ctx.fillStyle = BANDA; ctx.fillRect(X - 1 * P, Y - 2 * P, P, P);
    // (La chispa parpadea más rápido cuanto menos mecha queda.)
    const rapido = mecha < 1 ? 18 : 9;
    if (Math.floor(reloj * rapido) % 2 === 0) { ctx.fillStyle = CHISPA[Math.floor(reloj * 7) % 3]; ctx.fillRect(X + 2 * P, Y - 4 * P, P, P); }
  }

  /**
   * 💨 EL HUMO. 🔁 2026-11-29, dos vueltas:
   *  1. (Santi: "el dibujo del humo que deja la explosión de la dinamita, es espantoso"). Era un manchón de bocanadas
   *     con ruido punto por punto, estirado: se leía como arena sucia.
   *  2. (Santi: "Parecen burbujas grises... Más textura e imperfecciones en el humo, no recortar los circulo... Deberías
   *     usar distintos grises y un pequeño destello en la dinamita antes del humo"). Eran bolas lisas de cuatro grises,
   *     y las de la orilla se cortaban derecho contra el borde del lienzo.
   * Ahora es una nube de COLIFLOR, como el humo de verdad (la foto que mandó Santi): unos 17 bultos grandes (un anillo
   * en el suelo, que tapa lo de adentro, uno en el medio y la copa), cada uno lleno de bultos medianos, y cada mediano
   * de bultitos. Cada bulto es una bola de verdad, con su hondura: se ve la que está más cerca en cada punto, la luz le
   * da según hacia dónde mira su cara (arriba a la derecha y de frente), y donde dos bultos se juntan queda el pliegue
   * oscuro; un bulto que está más cerca deja un borde de sombra sobre el de atrás. Encima, una textura chica pegada a
   * cada bulto (se mueve con él). Seis grises de la paleta, del casi negro al blanco de las puntas al sol, y abajo, en
   * el anillo del suelo, los grises tierra del polvo que levanta. Al principio, en los pliegues de abajo, el fuego.
   * El lienzo se mide con todos los bultos en su tamaño más grande: nada se corta.
   * Se mueve: los bultos se inflan de golpe (`humo.infla`), la copa sube despacio (`humo.sube`) y al final se desarma
   * de a cuadraditos (ver `pintarHumo`).
   */
  const COLOR = PALETA.map((h) => {
    const n = parseInt(h.slice(1), 16);
    return (255 << 24 | (n & 255) << 16 | ((n >> 8) & 255) << 8 | (n >> 16)) >>> 0;
  });
  // (Los grises, del más oscuro al más claro: el del humo y el del polvo de abajo. Y el fuego.)
  // (🔁 El polvo con los grises tierra se veía verdoso: ahora es el mismo gris, un escalón más oscuro.)
  const GRISES = [31, 23, 24, 25], POLVO = [31, 23, 23, 24, 25], FUEGO = [44, 45];
  // (De dónde viene la luz: arriba a la derecha y de frente.)
  const LUZ = (() => { const v = [0.45, -0.62, 0.64], l = Math.hypot(...v); return v.map((c) => c / l); })();
  /** Los bultos de un humo: siempre los mismos para la misma semilla. En puntos, desde el pie (el suelo, en el medio). */
  const formas = new Map();
  function bultosDe(semilla) {
    if (formas.has(semilla)) return formas.get(semilla);
    const P = PT(), R = D.humo.radio / P, Rv = R * PROF, dura = D.humo.dura;
    let k = 0;
    const az = () => azar(semilla, k++);
    // (🔁 Santi: "los circulos no tienen que ser perfectos, o sea, no debería haber ni circulos". Cada bulto tiene su
    // borde abollado: el radio cambia según hacia dónde se mire, con tres ondas —de 2, 3 y 5 bollos— corridas al azar.)
    const abollado = () => [az() * 6.283, az() * 6.283, az() * 6.283, 0.13 + az() * 0.09, 0.08 + az() * 0.07, 0.05 + az() * 0.05];
    const out = [];
    // (z: la hondura, hacia la cámara. Lo que está más abajo en el suelo está más cerca.)
    const grande = (gx, gy, h, r, base) => out.push({
      x: gx, y: gy - h, z: gy * 1.6, r, padre: -1, nivel: 1, base, alto: h / R, fin: dura - az() * 0.6, forma: abollado(),
    });
    for (let i = 0; i < 8; i++) {
      const an = ((i + 0.5) / 8) * Math.PI * 2 + (az() - 0.5) * 0.5;
      grande(Math.cos(an) * 0.6 * R, Math.sin(an) * 0.5 * Rv, (0.16 + az() * 0.08) * R, (0.27 + az() * 0.07) * R, true);
    }
    for (const lado of [-1, 1]) grande(lado * (0.22 + az() * 0.08) * R, 0.62 * Rv, 0.12 * R, (0.25 + az() * 0.04) * R, true);
    // (🔁 Con el anillo solo quedaba un hueco en el medio de abajo: se veía el suelo. Dos más en el medio.)
    grande((az() - 0.5) * 0.1 * R, 0.15 * Rv, 0.22 * R, 0.32 * R, true);
    grande((az() - 0.5) * 0.1 * R, 0.7 * Rv, 0.12 * R, 0.27 * R, true);
    for (let i = 0; i < 5; i++) {
      const an = ((i + 0.5) / 5) * Math.PI * 2 + (az() - 0.5) * 0.6;
      grande(Math.cos(an) * 0.36 * R, Math.sin(an) * 0.3 * Rv, (0.45 + az() * 0.1) * R, (0.26 + az() * 0.05) * R, false);
    }
    for (let i = 0; i < 3; i++) grande((i - 1) * 0.22 * R + (az() - 0.5) * 0.08 * R, (az() - 0.5) * 0.2 * Rv, (0.74 + az() * 0.12) * R, (0.21 + az() * 0.05) * R, false);
    // (Los hijos: sobre la cara del padre, mirando para afuera de la nube, para arriba y hacia la cámara.)
    const medio = -0.4 * R;
    const hijos = (pi, n, t0, t1, lejos, nivel) => {
      const p = out[pi];
      for (let i = 0; i < n; i++) {
        const ox = p.x, oy = p.y - medio, ol = Math.hypot(ox, oy) || 1;
        let dx = az() * 2 - 1 + ox / ol, dy = az() * 2 - 1 + oy / ol - 0.3, dz = az() * 2 - 1 + 0.9;
        const l = Math.hypot(dx, dy, dz) || 1;
        dx /= l; dy /= l; dz /= l;
        out.push({
          x: p.x + dx * p.r * lejos, y: p.y + dy * p.r * lejos, z: p.z + dz * p.r * lejos,
          r: p.r * (t0 + az() * (t1 - t0)), padre: pi, nivel, base: p.base, alto: p.alto, forma: abollado(),
          // (El de su bulto grande: cuándo empieza a desarmarse.)
          fin: p.fin,
        });
      }
    };
    const grandes = out.length;
    for (let i = 0; i < grandes; i++) hijos(i, 10, 0.32, 0.5, 0.74, 2);
    const medianos = out.length;
    for (let i = grandes; i < medianos; i++) hijos(i, 2, 0.35, 0.5, 0.8, 3);
    // (El lienzo: con todo en su tamaño más grande y la copa arriba del todo.)
    let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
    const sube = D.humo.sube / P;
    for (const q of out) {
      const r = q.r * BOLLO;
      x0 = Math.min(x0, q.x - r); x1 = Math.max(x1, q.x + r);
      y0 = Math.min(y0, q.y - r - sube * Math.max(0, q.alto - 0.2)); y1 = Math.max(y1, q.y + r);
    }
    const borde = 3, cx = Math.ceil(Math.max(-x0, x1)) + borde;
    const forma = { lista: out, an: 2 * cx, al: Math.ceil(y1 - y0) + 2 * borde, cx, cy: Math.ceil(-y0) + borde, semilla, sellos: [] };
    formas.set(semilla, forma);
    if (formas.size > 12) formas.delete(formas.keys().next().value);
    return forma;
  }
  /** Lo más que se estira un bulto abollado (para el lienzo y para buscar sus puntos). */
  const BOLLO = 1.5;
  /** El radio del bulto `q` (de radio `r`) mirando hacia (dx, dy). */
  function radioEn(q, r, dx, dy) {
    const a = Math.atan2(dy, dx), f = q.forma;
    return r * (1 + f[3] * Math.sin(2 * a + f[0]) + f[4] * Math.sin(3 * a + f[1]) + f[5] * Math.sin(5 * a + f[2]));
  }
  /** Cuánto lleva el humo (empieza cuando el destello ya está en lo más fuerte). */
  const tiempoDeHumo = (h) => h.t - D.destello * 0.5;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  /**
   * EL SELLO DE UN BULTO: su forma abollada de radio `r`, calculada una vez y guardada (🔁 calcular cada bollo punto por
   * punto en cada cuadro costaba 19 ms y había que repintar a saltitos: Santi, "se ve lagueado"). Por cada punto, cuánto
   * sobresale hacia la cámara (`alto`, -1 afuera) y su luz (`luz`: la cara mirando al sol más la textura).
   */
  function selloDe(F, j, r) {
    const viejo = F.sellos[j];
    if (viejo && viejo.r === r) return viejo;
    const q = F.lista[j], rm = Math.ceil(r * BOLLO), lado = 2 * rm + 1;
    const alto = new Float32Array(lado * lado).fill(-1), luz = new Float32Array(lado * lado);
    for (let y = -rm; y <= rm; y++) for (let x = -rm; x <= rm; x++) {
      const dx = x + 0.5, dy = y + 0.5, d2 = dx * dx + dy * dy;
      if (d2 > rm * rm) continue;
      const rr = radioEn(q, r, dx, dy);
      if (d2 > rr * rr) continue;
      const hz = Math.sqrt(rr * rr - d2), k = (y + rm) * lado + (x + rm);
      alto[k] = hz;
      luz[k] = 0.4 + 0.5 * ((dx * LUZ[0] + dy * LUZ[1] + hz * LUZ[2]) / rr)
        // (La textura, pegada al bulto: de a 2 × 2 puntos.)
        + (azar(j * 977 + Math.floor(x / 2) * 31, Math.floor(y / 2) + F.semilla * 7919) - 0.5) * 0.1;
    }
    return (F.sellos[j] = { r, rm, lado, alto, luz });
  }
  function pintarHumo(h) {
    const P = PT(), F = bultosDe(h.semilla), { lista, an, al, cx, cy } = F, t = tiempoDeHumo(h), N = an * al;
    if (!h.lienzo || h.lienzo.width !== an || h.lienzo.height !== al) {
      h.lienzo = document.createElement('canvas'); h.lienzo.width = an; h.lienzo.height = al;
      h.z1 = new Float32Array(N); h.z2 = new Float32Array(N); h.id = new Int16Array(N); h.luz = new Float32Array(N); h.esp = new Float32Array(N);
      h.img = h.lienzo.getContext('2d').createImageData(an, al);
    }
    const { z1, z2, id, luz, esp } = h;
    z1.fill(-1e9); z2.fill(-1e9); id.fill(-1);
    const infla = 1 - Math.pow(1 - Math.max(0, Math.min(1, t / D.humo.infla)), 2);
    const sube = (D.humo.sube / P) * Math.max(0, Math.min(1, t / D.humo.dura));
    // (Dónde está cada bulto ahora, en puntos enteros, y su tamaño. Los hijos siguen al padre. Mientras se infla, el
    // radio va de a medio punto, para no rehacer el sello por nada.)
    const ahora = new Array(lista.length);
    lista.forEach((q, j) => {
      if (q.padre < 0) {
        const abre = 0.6 + 0.4 * infla, tam = 0.45 + 0.55 * infla;
        ahora[j] = { fx: cx + q.x * abre, fy: cy + q.y * abre - sube * Math.max(0, q.alto - 0.2), z: q.z * abre, tam };
      } else {
        const p = lista[q.padre], pa = ahora[q.padre];
        ahora[j] = { fx: pa.fx + (q.x - p.x) * pa.tam, fy: pa.fy + (q.y - p.y) * pa.tam, z: pa.z + (q.z - p.z) * pa.tam, tam: pa.tam };
      }
      const b = ahora[j];
      b.x = Math.round(b.fx); b.y = Math.round(b.fy); b.r = Math.round(q.r * b.tam * 2) / 2;
    });
    // (Cada punto se queda con la cara más cercana, y se anota la segunda: donde las dos casi se tocan, hay pliegue.)
    for (let j = 0; j < lista.length; j++) {
      const b = ahora[j];
      if (b.r < 1) continue;
      const S = selloDe(F, j, b.r), { rm, lado } = S;
      for (let sy = 0; sy < lado; sy++) {
        const y = b.y - rm + sy;
        if (y < 0 || y >= al) continue;
        for (let sx = 0; sx < lado; sx++) {
          const k = sy * lado + sx, hz = S.alto[k];
          if (hz < 0) continue;
          const x = b.x - rm + sx;
          if (x < 0 || x >= an) continue;
          const i = y * an + x, zs = b.z + hz;
          if (zs > z1[i]) { z2[i] = z1[i]; z1[i] = zs; id[i] = j; luz[i] = S.luz[k]; esp[i] = hz / b.r; } else if (zs > z2[i]) z2[i] = zs;
        }
      }
    }
    const px = new Uint32Array(h.img.data.buffer);
    px.fill(0);
    const fuego = t < D.humo.fuego ? 1 - t / D.humo.fuego : 0, R = D.humo.radio / P;
    /*
     * 🔁 AL FINAL SE DESARMA (Santi: "Que piensas de que además de irse borrando el humo también vaya volviendose
     * transparente?"). Antes cada bulto se achicaba y quedaban bultos sueltos achicándose. Transparencia de verdad no:
     * todo pasa por la paleta y un gris a medias sobre la arena da un marrón manchado. Se hace como en el pixel art: en
     * los últimos `humo.desarma` segundos se van sacando cuadraditos de 2 × 2 puntos, en el orden de la matriz de Bayer
     * (parejo, sin manchones), primero la copa y las orillas, al último el medio de abajo. Cada bulto grande empieza un
     * poco distinto. 🔁 Con el orden de Bayer solo quedaba una rejilla pareja: además cada bulto se deshilacha primero
     * por sus bordes, donde es finito (`esp`), y aguanta más en el centro.
     */
    const desde = D.humo.dura - D.humo.desarma;
    for (let y = 0; y < al; y++) for (let x = 0; x < an; x++) {
      const i = y * an + x, j = id[i];
      if (j < 0) continue;
      const b = ahora[j], q = lista[j];
      let raiz = j;
      while (lista[raiz].padre >= 0) raiz = lista[raiz].padre;
      const va = (t - desde + (D.humo.dura - lista[raiz].fin) * 0.5) / D.humo.desarma;
      if (va > 0) {
        const centro = Math.max(0, 1 - Math.hypot((x + 0.5 - cx) / (0.9 * R), (y + 0.5 - cy + 0.25 * R) / (0.8 * R)));
        const queda = 0.35 * BAYER[((y - b.y) >> 1) & 3][((x - b.x) >> 1) & 3] / 16 + 0.35 * Math.min(1, esp[i]) + 0.2 * centro + 0.1 * (1 - Math.min(1, q.alto));
        if (va > queda) continue;
      }
      let v = luz[i];
      // (El pliegue donde se juntan dos bultos.)
      if (z2[i] > -1e8) v *= 0.62 + 0.38 * Math.min(1, (z1[i] - z2[i]) / (0.3 * b.r));
      // (El borde de sombra que deja un bulto más cercano sobre el de atrás; y la orilla de la nube: abajo y a la
      // izquierda, del gris más oscuro.)
      let orilla = 0;
      const vecino = (xx, yy, abajo) => {
        if (xx < 0 || yy < 0 || xx >= an || yy >= al || id[yy * an + xx] < 0) { if (orilla < 1 + abajo) orilla = 1 + abajo; return; }
        const k = yy * an + xx;
        if (id[k] !== j && z1[k] > z1[i] + 0.6) v -= 0.16;
      };
      vecino(x + 1, y, 0); vecino(x - 1, y, 1); vecino(x, y + 1, 1); vecino(x, y - 1, 0);
      const escala = q.base ? POLVO : GRISES;
      // (🔁 Sin blanco: salían puntitos sueltos que brillaban como escarcha.)
      let n = v < 0.28 ? 0 : v < 0.46 ? 1 : v < 0.66 ? 2 : 3;
      if (orilla === 2) n = 0; else if (orilla === 1) n = Math.max(0, n - 1);
      let color = escala[n];
      // (El fuego, al principio, en lo oscuro de abajo y del medio.)
      if (fuego > 0 && n <= 1) {
        const calor = fuego * (1 - Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.4) / (R * 0.75));
        if (calor > 0.45) color = FUEGO[1]; else if (calor > 0.2) color = FUEGO[0];
      }
      px[i] = COLOR[color];
    }
    h.lienzo.getContext('2d').putImageData(h.img, 0, 0);
    return { cv: h.lienzo, cx, cy };
  }

  /**
   * El destello (Santi: "un pequeño destello en la dinamita antes del humo"): una estrella chica de fuego donde estaba la
   * dinamita, que crece y se apaga en `destello` segundos; el humo nace en el medio. Va encima del humo.
   */
  function destello(ctx, h) {
    const P = PT(), k = h.t / D.destello;
    if (k >= 1) return;
    const X = Math.round(h.x / P), Y = Math.round(h.y / P) - 3;
    const punto = (dx, dy, col) => { ctx.fillStyle = col; ctx.fillRect((X + dx) * P, (Y + dy) * P, P, P); };
    // (Crece hasta la mitad y se achica.)
    const n = Math.round(2 + 6 * Math.sin(Math.PI * Math.min(1, k * 1.2)));
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
      const d = Math.hypot(dx, dy * 1.3);
      // (Los rayos: en cruz y en diagonal, más largos que el centro.)
      const rayo = (dx === 0 || dy === 0) ? n : Math.abs(Math.abs(dx) - Math.abs(dy)) <= 0 ? n * 0.7 : n * 0.45;
      if (d > rayo) continue;
      punto(dx, dy, d < n * 0.25 ? '#ffffff' : d < n * 0.45 ? '#fff0a0' : d < n * 0.7 ? '#f09a3a' : '#c86a28');
    }
  }

  /**
   * Lo que va en el orden de dibujo del mundo: lo que vuela, lo del suelo y el humo (con su pie en el borde de abajo, para
   * que tape a los de adentro y no a los de delante). `reloj`: para el parpadeo.
   */
  function cosas(r, reloj) {
    const ctx = r.ctx, out = [];
    for (const v of vuelan) {
      const u = Math.min(1, v.t / v.dura), x = v.x0 + (v.x1 - v.x0) * u, y = v.y0 + (v.y1 - v.y0) * u;
      const alto = v.desdeAlto * (1 - u) + 4 * v.alto * u * (1 - u);
      out.push({ y, draw: () => cartucho(ctx, x, y - alto, v.mecha, reloj) });
    }
    for (const s of suelo) out.push({ y: s.y, draw: () => cartucho(ctx, s.x, s.y, s.mecha, reloj) });
    for (const h of humos) {
      // (🔁 Con el pie en el borde de abajo del humo, el muerto de más abajo quedaba encima: un poco más abajo.)
      out.push({ y: h.y + D.humo.radio * PROF * 1.5, draw: () => {
        if (tiempoDeHumo(h) >= 0) {
          const L = pintarHumo(h), P = PT();
          // (Pegado a la grilla de puntos y sin estirar.)
          const W = L.cv.width * P, H = L.cv.height * P;
          const X = (Math.round(h.x / P) - L.cx) * P, Y = (Math.round(h.y / P) - L.cy) * P;
          const prev = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
          ctx.drawImage(L.cv, X, Y, W, H);
          ctx.imageSmoothingEnabled = prev;
          // (Lo que el humo tapa le tapa también el contorno a la gente —se pinta al final—.)
          estiloNuevo.taparGente(ctx, L.cv, X, Y, W, H);
        }
        destello(ctx, h);
      } });
    }
    return out;
  }

  /**
   * El arco, mientras la tenés encendida en la mano: puntos del recorrido y, donde cae, el aro del alcance de la explosión
   * (`mata`). Rojizo si choca con una cobertura normal. Encima de todo.
   */
  function dibujarArco(ctx, desde, meta, aPie, reloj) {
    if (!mano) return;
    const f = destino(desde, meta, aPie), P = PT();
    const d = Math.hypot(f.x - desde.x, (f.y - desde.y) / PROF), alto = D.arco.minimo + d * D.arco.alto + (aPie ? 0 : D.arco.montado);
    const h0 = aPie ? D.mano : D.manoMontado;
    // (🔁 De a un punto claro no se veía sobre la arena: cada punto, de 2 × 2 con el borde oscuro, como el resto del dibujo.)
    const claro = f.choca ? '#f08060' : '#fff0b0', oscuro = '#2a1a12';
    const punto = (x, y) => {
      const X = Math.round(x / P) * P, Y = Math.round(y / P) * P;
      ctx.fillStyle = oscuro; ctx.fillRect(X - P, Y - P, 3 * P, 3 * P);
      ctx.fillStyle = claro; ctx.fillRect(X, Y, P, P);
    };
    const n = Math.max(6, Math.round(d / 9));
    for (let i = 1; i < n; i++) {
      const u = i / n, x = desde.x + (f.x - desde.x) * u, y = desde.y + (f.y - desde.y) * u - (h0 * (1 - u) + 4 * alto * u * (1 - u));
      punto(x, y);
    }
    // (El aro de lo que mata, punteado, girando despacio; y una cruz donde cae.)
    const R = D.mata, pasos = 36;
    for (let i = 0; i < pasos; i += 2) {
      const a = (i / pasos) * Math.PI * 2 + reloj * 0.6;
      punto(f.x + Math.cos(a) * R, f.y + Math.sin(a) * R * PROF);
    }
    for (const [dx, dy] of [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2]]) punto(f.x + dx * P, f.y + dy * P);
  }

  /** La de tu mano, encendida, con la mano en (x, y). */
  function dibujarEnMano(ctx, x, y, reloj) { if (mano) cartucho(ctx, x, y, mano.mecha, reloj); }

  return {
    encender, tirar, tirarDe, actualizar, cosas, dibujarArco, dibujarEnMano, destino,
    /** 🛢️ Que estalle en (x, y) dentro de `demora` segundos, con su humo y su ruido (el barril de pólvora). */
    estallarEn(x, y, demora, de = null) { pendientes.push({ x, y, mecha: demora, de }); },
    get encendida() { return !!mano; }, get mecha() { return mano ? mano.mecha : 0; },
    /** Lo que está por explotar (para que se alejen los que la ven). */
    get enElSuelo() { return suelo; }, get pendientes() { return pendientes; }, get vuelan() { return vuelan; }, get humos() { return humos; },
    reiniciar() { mano = null; vuelan = []; suelo = []; humos = []; pendientes = []; },
  };
}

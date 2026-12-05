/**
 * 👣 LAS HUELLAS DE TODOS (etapa 3 del pueblo; Santi aprobó el plan: "huellas de todos (pisadas, herraduras, surcos);
 * en el pueblo tu rastro se mezcla y se pierde").
 *  - **Todo lo que anda cerca tuyo deja marcas en el suelo**: la gente a pie, pisadas de bota; los caballos, herraduras;
 *    las carretas, dos surcos con las herraduras de los caballos en el medio; los animales, pezuñas.
 *  - **Se dibujan igual que las tuyas** (world/ley.js, `dibujarHuellas`): de cerca no se distinguen cuáles son tuyas.
 *  - **No se guardan**: duran `dura` partes del día y se van borrando. Al entrar al campo, las calles del pueblo ya están
 *    pisadas (`sembrar`): es un pueblo con gente, no un lugar recién hecho.
 *  - **Las tuyas adentro del pueblo** van acá y no a la ley: ahí el rastro se corta, como en el agua (campoScene, `corta`).
 *  - Sólo deja marcas lo que anda a menos de `cerca` metros de ti: lo de más lejos no lo vas a ver.
 *
 * `H` = CAMPO.marcas; `M` = unidades por metro; `S` = segundos por parte del día. `noDeja(x, y, tipo)`: si ahí no queda
 * esa marca (en el agua ninguna, como las tuyas; en los caminos, surcos no *(Santi: "a los caminos no les pongas los
 * huecos de las carretas")*).
 */
export function crearMarcas({ H, M, PROF, S, noDeja = () => false }) {
  /** Cada marca: { x, y, r (rumbo), tipo, t (cuándo), k (cuál paso: para alternar los pies), dx, dy (desde la anterior) }. */
  let lista = [];
  /** Dónde dejó la última marca cada cosa que camina. */
  const ultimo = new WeakMap();
  let reloj = 0, limpia = 0, J = null;
  const vida = (tipo) => H[tipo].dura * S;
  const OSCURO = '#3a2a1c', CLARO = '#c8a878';

  function marcar(x, y, r, tipo, edad, k, dx = 0, dy = 0) {
    lista.push({ x, y, r, tipo, t: reloj - edad, k, dx, dy });
    if (lista.length > H.max) lista.splice(0, lista.length - H.max);
  }

  /** Cada cuadro: el reloj, y cada tanto se van las que ya se borraron. `yo`: James (para `cerca`). */
  function actualizar(dt, yo) {
    reloj += dt; J = yo;
    if ((limpia -= dt) > 0) return;
    limpia = 1;
    lista = lista.filter((m) => reloj - m.t < vida(m.tipo));
  }

  /**
   * `o` anduvo (está en o.x, o.y): si ya se alejó `cada` metros de su última marca, deja otra. Un salto (entró a una
   * casa y salió, se fue de viaje) no deja marcas en el medio.
   */
  function pisar(o, tipo, x = o.x, y = o.y) {
    if (!o || x == null) return;
    if (J && Math.hypot(x - J.x, (y - J.y) / PROF) > H.cerca * M) { ultimo.delete(o); return; }
    const u = ultimo.get(o);
    if (!u || u.tipo !== tipo) { ultimo.set(o, { x, y, k: 0, tipo }); return; }
    const d = Math.hypot(x - u.x, (y - u.y) / PROF);
    if (d > H.salto * M) { u.x = x; u.y = y; return; }
    if (d < H[tipo].cada * M) return;
    if (noDeja(x, y, tipo)) { u.x = x; u.y = y; u.k++; return; }
    marcar(x, y, Math.atan2((y - u.y) / PROF, x - u.x), tipo, 0, ++u.k, x - u.x, y - u.y);
    u.x = x; u.y = y;
  }

  /**
   * 🏘️ Las calles ya pisadas: rastros de `siembra.rastros` cosas que pasaron antes, cada uno de su edad, a lo largo de
   * cada calle (`zonas`: { x0, y0, x1, y1, rumbo }; la primera, la principal, lleva `siembra.principal` de los rastros).
   */
  function sembrar(zonas) {
    const Z = H.siembra, azar = (a, b) => a + Math.random() * (b - a);
    const tipoAlAzar = () => { let u = Math.random(); for (const [t, p] of Z.tipos) { if ((u -= p) <= 0) return t; } return 'bota'; };
    for (let n = 0; n < Z.rastros; n++) {
      const z = Math.random() < Z.principal || zonas.length < 2 ? zonas[0] : zonas[1 + Math.floor(Math.random() * (zonas.length - 1))];
      const tipo = tipoAlAzar(), edad = Math.random() * vida(tipo), paso = H[tipo].cada * M;
      let x = azar(z.x0, z.x1), y = azar(z.y0, z.y1);
      let r = z.rumbo + (Math.random() < 0.5 ? 0 : Math.PI) + azar(-0.25, 0.25);
      const largo = Math.round(azar(Z.pasos[0], Z.pasos[1]));
      for (let k = 0; k < largo; k++) {
        const nx = x + Math.cos(r) * paso, ny = y + Math.sin(r) * paso * PROF;
        if (nx < z.x0 || nx > z.x1 || ny < z.y0 || ny > z.y1) break;
        marcar(nx, ny, r, tipo, edad, k, nx - x, ny - y);
        x = nx; y = ny; r += azar(-0.08, 0.08);
      }
    }
  }

  // ── El dibujo: el mismo de tus huellas (world/ley.js) ──
  function bota(r, m) {
    const lado = m.k % 2 ? 1 : -1, hx = m.x - Math.sin(m.r) * 2 * lado, hy = m.y + Math.cos(m.r) * 2 * lado * PROF;
    r.rect(hx - 1, hy - 0.75, 2, 1.5, OSCURO);
    r.rect(hx - 1, hy - 1.25, 2, 0.5, CLARO);
  }
  function herradura(r, m, x = m.x, y = m.y) {
    const px = -Math.sin(m.r) * 4, py = Math.cos(m.r) * 4 * PROF;
    for (const [hx, hy] of [[x + px, y + py], [x - px + Math.cos(m.r) * 7, y - py + Math.sin(m.r) * 7 * PROF]]) {
      r.rect(hx - 1.5, hy - 1, 3, 2, OSCURO);
      r.rect(hx - 1.5, hy - 1.75, 3, 0.75, CLARO);
    }
  }
  /** 🛞 Dos surcos de rueda desde la marca anterior, y las herraduras de los caballos por el medio. */
  function surco(r, m) {
    const l = Math.hypot(m.dx, m.dy), n = Math.max(1, Math.round(l / 1.5));
    for (const lado of [-1, 1]) {
      const ox = -Math.sin(m.r) * H.surco.trocha * lado, oy = Math.cos(m.r) * H.surco.trocha * lado * PROF;
      for (let i = 0; i < n; i++) r.rect(m.x - m.dx * (i / n) + ox - 0.75, m.y - m.dy * (i / n) + oy - 0.5, 1.5, 1, OSCURO);
    }
    herradura(r, m, m.x - m.dx / 2, m.y - m.dy / 2);
  }
  /** 🦌 Pezuñas: dos puntitos, con el borde claro como las tuyas (🔁 sin él, en el suelo oscuro no se veían). */
  function pezuna(r, m) {
    const lado = m.k % 2 ? 1 : -1, hx = m.x - Math.sin(m.r) * 1.5 * lado, hy = m.y + Math.cos(m.r) * 1.5 * lado * PROF;
    r.rect(hx - 1, hy - 0.5, 0.75, 1, OSCURO);
    r.rect(hx + 0.25, hy - 0.5, 0.75, 1, OSCURO);
    r.rect(hx - 1, hy - 1, 2, 0.5, CLARO);
  }
  const DIBUJO = { bota, herradura, surco, pezuna };

  /** Las de cerca de ti (a menos de `seVen` metros, como las tuyas): las más viejas, más borradas. */
  function dibujar(r, yo) {
    if (!yo || !lista.length) return;
    const lejos = H.seVen * M;
    for (const m of lista) {
      const ex = m.x - yo.x, ey = (m.y - yo.y) / PROF;
      if (Math.abs(ex) > lejos || Math.abs(ey) > lejos) continue;
      const d = Math.hypot(ex, ey), edad = (reloj - m.t) / vida(m.tipo);
      if (d > lejos || edad >= 1) continue;
      r.ctx.globalAlpha = Math.min(1, 1.6 * (1 - d / lejos)) * (1 - edad * edad);
      DIBUJO[m.tipo](r, m);
    }
    r.ctx.globalAlpha = 1;
  }

  return { actualizar, pisar, sembrar, dibujar, get lista() { return lista; } };
}

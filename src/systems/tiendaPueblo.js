/**
 * 🛒 EL ALMACÉN Y EL DIARIO DEL PUEBLO, aparte (2026-12-01): los usa el pueblo viejo (scenes/townScene.js) y el pueblo
 * que está dentro del campo (world/pueblo.js, scenes/campoScene.js). Cada escena le pasa su menú.
 */
import { T } from '../text/es.js';
import { gameState } from '../state/gameState.js';
import { pistasDelDiario } from './horario.js';
import { completarTiempo } from './tiempo.js';
import { COMIDA } from '../data/comida.js';
import { CAMPO } from '../data/campo.js';
import { porciones, diasQueAlcanza, comensales, precioPorcion, precioVenta, precioDe, comprar, vender } from './comida.js';

export function crearTiendaDelPueblo({ menu, audio, rng }) {
  /**
   * 🗞️ EL DIARIO *(Santi: "el jugador puede comprar diarios en el pueblo y ver menciones, que sean pistas, no algo muy
   * explícito")*: el chico lo vende. Trae un par de pistas de trenes de carga de la semana (qué se despacha y más o menos
   * cuándo, nunca la vía ni el día: eso lo deducís vos) y alguna noticia del pueblo. No se anota en el horario: si te
   * convence, vas a esperar a la vía. Uno por día; el de hoy se puede volver a leer.
   */
  function abrirDiario() {
    const D = T.pueblo.diario, hoy = completarTiempo(gameState).dia;
    const leer = () => menu.abrir(D.nombre, [{ id: 'ok', texto: D.doblar }], () => false, gameState.diario.lineas.join('\n'));
    if (gameState.diario && gameState.diario.dia === hoy) { leer(); return; }
    const opciones = [
      ...(gameState.money >= D.precio ? [{ id: 'comprar', texto: D.comprar(D.precio) }] : []),
      { id: 'no', texto: D.no },
    ];
    menu.abrir(D.chico, opciones, (id) => {
      if (id !== 'comprar') return false;
      gameState.money -= D.precio;
      const pistas = pistasDelDiario(gameState).map((p) => D.pistas[p.ruta](D.cuando[p.semana]));
      const otra = D.otras[rng.int(0, D.otras.length - 1)];
      gameState.diario = { dia: hoy, lineas: pistas.length ? [...pistas, otra] : [D.nada, otra] };
      leer();
      return true;
    }, gameState.money >= D.precio ? D.pregon(D.precio) : D.sinPlata(D.precio));
  }

  /**
   * 🛒 EL ALMACÉN *(Santi: "El que vende también puede vender en packs de porciones")*: por porción o en packs (con
   * su descuento, `COMIDA.packs`), y te compra a la mitad, redondeada para abajo. Arriba, lo que tienes y para cuántos
   * días te alcanza. Después de cada compra o venta, vuelve a abrirse con los números nuevos.
   */
  function abrirAlmacen(marcada = null) {
    const A = T.pueblo.almacen, g = gameState, n = porciones(g), comen = comensales(g);
    const opciones = [];
    for (const k of [1, ...COMIDA.packs.map((p) => p.n)]) {
      const costo = precioDe(g, k);
      if (g.money >= costo) opciones.push({ id: 'c' + k, texto: A.comprar(k, costo) });
    }
    for (const k of [1, 5]) if (n >= k && precioVenta(g) > 0) opciones.push({ id: 'v' + k, texto: A.vender(k, k * precioVenta(g)) });
    const cueros = cuerosQueTraes(g);
    if (cueros.n) opciones.push({ id: 'cueros', texto: A.cueros(cueros.n, cueros.valor) });
    opciones.push({ id: 'no', texto: A.nada });
    const cuerpo = A.hay(n, diasQueAlcanza(g), comen) + '\n' + A.precios(precioPorcion(g), precioVenta(g));
    menu.abrir(A.nombre, opciones, (id) => {
      if (id === 'no') return false;
      if (id === 'cueros') { g.money += cueros.valor; g.campo.carga.cueros = {}; g.campo.carga.cuernos = 0; g.campo.carga.menos = 0; audio.play('cover'); abrirAlmacen(); return true; }
      const k = Number(id.slice(1));
      const hecho = id[0] === 'c' ? comprar(g, k) : vender(g, k);
      if (hecho != null) audio.play('cover');
      abrirAlmacen(id);
      return true;
    }, cuerpo, { sel: Math.max(0, opciones.findIndex((o) => o.id === marcada)) });
  }

  /**
   * 🦌 LOS CUEROS DE LA CAZA (los que trae el caballo del campo, CAMPO.caza): el almacén los compra todos juntos, cada
   * uno a su precio (el de guanaco, el más caro), y los cuernos de berrendo como trofeo. Son mercadería legal: el
   * perista queda para lo robado.
   */
  function cuerosQueTraes(g) {
    const carga = g.campo && g.campo.carga;
    if (!carga) return { n: 0, valor: 0 };
    let n = carga.cuernos || 0, valor = (carga.cuernos || 0) * (CAMPO.caza.animales.berrendo.trofeo || 0);
    for (const [tipo, k] of Object.entries(carga.cueros)) { n += k; valor += k * CAMPO.caza.animales[tipo].cuero; }
    // (🩸 Los cueros agujereados valen menos: lo que se les descontó al carnearlos.)
    return { n, valor: Math.max(0, Math.round(valor - (carga.menos || 0))) };
  }

  return { abrirDiario, abrirAlmacen, cuerosQueTraes };
}

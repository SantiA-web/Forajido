/**
 * LA APROXIMACIÓN A CABALLO — fase 2, pasos C y D.
 *
 * El asalto no empieza con un menú ni adentro del vagón: empieza detrás del
 * tren, galopando para alcanzarlo, con la locomotora allá adelante.
 *
 * 🔺 EN TRES CUARTOS, CON EL TREN VISTO DESDE AFUERA *(Santi: "el tren se
 * debería ver como se ve un tren desde afuera" y "tiene que ser 3/4, es decir
 * que se debería ver parte del techo del tren, parte del lomo del caballo y el
 * ala del sombrero")*. Antes se veía igual que el asalto, con el tren de arriba
 * y sus asientos a la vista antes de haber entrado; después hubo una versión de
 * costado, a la altura del caballo, que no era lo pedido. Ahora la cámara está
 * alta: del tren se ve la pared y la tapa del techo (world/trenTresCuartos.js),
 * del caballo el lomo y la montura, y el desierto llena la pantalla. De lejos
 * asoma el cielo arriba de todo.
 *
 * SE JUEGA EXACTAMENTE IGUAL: el tren sigue apoyado en `train.map.height`, que
 * ahora es la vía, y el campo sigue abajo. `y` sigue siendo la distancia al
 * tren.
 *
 * LAS TRES COSAS QUE COMPITEN POR TU ATENCIÓN, y que son todo el juego de esta
 * escena:
 *
 *  1. **Adelantarte.** Cuesta aguante (que no se recupera) y reloj del asalto.
 *  2. **Que no te vean.** Lejos del tren nadie te ve, pero para saltar hay que
 *     arrimarse. Si te descubren, te disparan por las ventanillas Y entrás al
 *     asalto con la alarma sonando.
 *  3. **Clavar el salto.** No alcanza con llegar: hay que caer bien. Un salto
 *     sucio te mete adentro igual, pero despierta al vagón entero.
 *
 * Y las tres se estorban entre sí a propósito: ir rápido acorta la ventana del
 * salto, y esquivar una piedra te puede empujar contra las ventanillas.
 */

import { CONFIG } from '../data/config.js';
import { HORSES, DEFAULT_HORSE, APROXIMACION as A, caballoActual } from '../data/horse.js';
import {
  TRAIN_TYPES, TIPO_TREN_POR_DEFECTO,
  DIFICULTADES, DIFICULTAD_POR_DEFECTO, SORTEAR_DIFICULTAD,
} from '../data/train.js';
import { CLIMA_POR_DEFECTO } from '../data/modifiers.js';
import { gameState } from '../state/gameState.js';
import { MIEMBRO, quienHace, puedeIr } from '../data/banda.js';
import { T } from '../text/es.js';
import { sortearComposicion, buildTrain, plataformasDe } from '../world/train.js';
import { crearEnganches, actualizarEnganches, corrimientoEn } from '../world/enganches.js';
import { DENSIDAD } from '../engine/renderer.js';
import {
  dibujarTrenTresCuartos, finDelTrenDeAfuera, escalarColor, alturaDeAterrizaje, olvidarLaminas,
  altoDelTecho, alturaVentanilla, ALTO_DEL_ENGANCHE,
} from '../world/trenTresCuartos.js';
import { GOLPES, dibujarAnimal, dibujarJinete, dibujarSilla, dibujarSaltando } from '../entities/caballo.js';
import { estiloNuevo } from '../engine/estiloNuevo.js';
import { sembrarDesierto } from '../world/desierto.js';
import { crearPolvo } from '../world/polvoDeCascos.js';
import { dibujarObstaculoDesierto } from '../world/obstaculosDesierto.js';
import { distance } from '../engine/collision.js';
import { drawParallax, drawSpeedLines } from '../engine/parallax.js';
import { dibujarHorizonte } from '../world/horizonte.js';
import { dibujarCampo } from '../world/estiloNuevo/suelo.js';
import { dibujarHorizonteNuevo } from '../world/estiloNuevo/horizonte.js';
import { dibujarObstaculoNuevo, tieneObstaculoNuevo } from '../world/estiloNuevo/obstaculos.js';
import { dibujarBuitres, dibujarSombrasDeBuitres, nuevaSuerteDeBuitres } from '../world/estiloNuevo/buitres.js';
import { crearLluvia } from '../world/estiloNuevo/lluvia.js';

export function createRideScene(services) {
  const { renderer, input, rng, scenes, hud, audio } = services;
  const colors = CONFIG.colors;
  const size = CONFIG.tileSize;

  /**
   * Cuántos px de cielo se ven arriba de la pantalla con el zoom del todo
   * abierto (lejos del tren). Pegado al tren, cero. Ver `cieloDeLejos`.
   */
  const CIELO_LEJOS = 44;
  /**
   * En el estilo nuevo, lo que la cámara sube de lejos para que asome el cielo. 🔁 Fue 80, cuando el horizonte era
   * una franja pegada a la pantalla; ahora el horizonte está en el mundo (`HORIZONTE_Y`) y arriba de él no hay más
   * que cielo, así que con lo de siempre alcanza.
   */
  const CIELO_LEJOS_NUEVO = 44;
  /**
   * 🆕 LA LÍNEA DEL HORIZONTE, EN EL MUNDO *(Santi: "la parte de las mesetas se comen el desierto y los obstáculos del
   * desierto que está después de la vía... yo recomendaría que unificaras todo")*. El horizonte era una franja pegada
   * arriba de la PANTALLA, y tapaba lo que hubiera del mundo debajo: los saguaros de allá quedaban cortados. Ahora el
   * desierto termina en esta línea del mundo y el cielo empieza ahí: el horizonte baja y sube con la cámara como todo lo
   * demás, y no tapa nada. Del otro lado del tren queda una franja de desierto con sus saguaros, y los de más allá se
   * paran delante de las lomas, como en el desierto de verdad.
   */
  const HORIZONTE_Y = 10;

  /**
   * LA ZONA MUERTA DE LA POSE, en fracción de un tramo de giro. Ver
   * `poseDelCaballo`: es lo que hay que pasarse de la mitad para que el caballo
   * cambie de pose, y lo que hay que volver para que vuelva.
   *
   * Medido con toques de 7 cuadros en W, contando los cambios de dirección que
   * son MARCHA ATRÁS (o sea, parpadeo):
   *
   *   sin zona muerta  →  24 cambios, 23 marcha atrás
   *   0,10             →   7 cambios,  6 marcha atrás
   *   0,15             →   5 cambios,  4 marcha atrás
   *   0,25             →   1 cambio,   0 marcha atrás   ← ésta
   *   0,40             →   1 cambio,   0 marcha atrás   (no mejora, y demora)
   *
   * Y el giro limpio —apretar W y sostener— da los mismos 3 cambios con
   * cualquiera de los cinco: la zona muerta saca el parpadeo sin comerse ni
   * un paso del giro.
   */
  const MARGEN_POSE = 0.25;

  let caballo;
  let composicion, dificultad, tipoTren, clima, estado, comportamientos, variantes,
    encubiertos, paquetes, cajaOculta, train, plataformas, largoTren, maletinEn, cajaGordaEn;
  let hayTormenta, truenoTimer, cascoTimer, velCaballoActual;
  /**
   * `zancadaIntervalo`: cuánto dura la zancada que está sonando; con `cascoTimer`
   * dice en qué punto de la zancada va el caballo, y de ahí salen las patas
   * (`faseDeZancada`). `polvo`: las bocanadas que levantan los cascos.
   */
  let zancadaIntervalo;
  const polvo = crearPolvo(CONFIG.colors.polvo);
  /** ⛈️ La lluvia que se ve (world/estiloNuevo/lluvia.js): las gotas, las salpicaduras y los relámpagos. */
  const lluvia = crearLluvia();
  /** Dónde se vio la última vez el mundo (para sembrar las salpicaduras en lo que está a la vista). */
  let vistaLluvia = null;
  let x, y, vel, aguante, reloj, gastado, scroll, alcanzada;
  /** En el estilo nuevo: el tamaño al que se va y el que se ve ahora. Ver `moverZoom`. */
  let zoomMeta = null, zoomVisto = null;
  let trastabilla, choque, saltando, terminado;
  let exposicion, visto, obstaculos, aviso;
  // 🌳 Los algarrobos del otro lado de la vía (los de este lado van con los obstáculos: chocan).
  let arbolesAlla = [];
  let vida, invuln, tiradores, balas;
  /**
   * 🔗 LOS VAGONES SE MUEVEN TAMBIÉN DESDE AFUERA: el mismo estirarse y encogerse de adentro. El lugar donde se salta se
   * corre con el enganche *(Santi: "recuerda de los movimientos del tren")*.
   */
  let enganchesTren = null;
  // (Contra el vagón que tenés al lado, como la cámara de adentro: en un frenazo la punta del tren se corre 250 unidades, y si no
  // se te iba todo el tren de al lado.)
  let anclaTren = 0;
  const PASO_TREN = CONFIG.estilo.punto / DENSIDAD;
  const corrTren = (xw) => (enganchesTren ? Math.round((corrimientoEn(enganchesTren, xw) - anclaTren) / PASO_TREN) * PASO_TREN : 0);
  let calidadSalto, techoDestino, portonDestino, barra;
  /**
   * `suelo`: cuánto terreno lleva recorrido el tren. Es lo que hace que el
   * desierto desfile hacia atrás en vez de estar clavado a los vagones.
   * `rumbo`: hacia dónde apunta el caballo (radianes, 0 = derecha). No es la
   * dirección que apretás: es a dónde llegó el animal de girar hasta ahora.
   */
  let suelo, rumbo;
  /**
   * 🎭 EL DE LOS CABALLOS GALOPA CON VOS *(Santi: "al ir en el galope el que ayude con los caballos debería ir conmigo.
   * Hacé que su caballo me siga apenas detrás mío. Y usá los dibujos ya hechos por ahora")*: cuando saltás al tren, es
   * el que se lleva tu caballo. `{ id, x, y, pose }`, o null si no pusiste a nadie (o en el estilo viejo).
   */
  let companeroDeCaballos = null;
  /** Dónde va, desde vos: un poco atrás y un poco más cerca de la cámara (en unidades). */
  const DETRAS = { x: -22, y: 6 };
  /** El pelo de su caballo, para que no sea el tuyo. */
  const PELAJE_BANDA = { santiago: 'zaino', frank: 'mezcla', tommy: 'criollo' };

  /**
   * @param params lo que eligió el MAPA DE RUTAS (`scenes/mapScene.js`):
   *   `tipoTren`, `composicion`, `dificultad`, `clima` y `estado`, sorteados
   *   ahí mismo al pasar el cursor sobre la vía. Si faltan (por ejemplo,
   *   saltando el mapa desde la consola), el galope sortea como siempre.
   *   `clima` y `estado` sólo se leen acá para reenviarlos al asalto —
   *   durante el galope no hay guardias simulados, así que no cambian nada
   *   todavía.
   */
  function enter(params = {}) {
    zoomMeta = zoomVisto = null;
    hud.hide();
    // Las láminas de los vagones son de la corrida anterior: medio mega cada
    // una, y el tren nuevo sortea otra composición (ver `olvidarLaminas`).
    olvidarLaminas();
    caballo = caballoActual(gameState);
    {
      const id = estiloNuevo.activo && gameState.banda ? quienHace(gameState.banda, 'caballos') : null;
      companeroDeCaballos = id && puedeIr(gameState.banda, id) ? { id, x: null, y: null, pose: 0 } : null;
    }
    tipoTren = TRAIN_TYPES[params.tipoTren] || TRAIN_TYPES[TIPO_TREN_POR_DEFECTO];
    composicion = params.composicion || sortearComposicion(rng, tipoTren);
    dificultad = DIFICULTADES[params.dificultad]
      || (SORTEAR_DIFICULTAD
        ? DIFICULTADES[Object.keys(DIFICULTADES)[rng.int(0, Object.keys(DIFICULTADES).length - 1)]]
        : DIFICULTADES[DIFICULTAD_POR_DEFECTO]);
    clima = params.clima || CLIMA_POR_DEFECTO;
    estado = params.estado || [];
    comportamientos = params.comportamientos || [];
    variantes = params.variantes || [];
    encubiertos = params.encubiertos || [];
    paquetes = params.paquetes || [];
    cajaOculta = !!params.cajaOculta;
    // (🕵️ En qué vagón va el maletín: pasa de largo hasta el asalto.)
    maletinEn = params.maletinEn ?? null;
    cajaGordaEn = params.cajaGordaEn ?? null;

    train = buildTrain(
      rng, 1, composicion, dificultad.id, undefined, tipoTren.id, undefined,
      { climaId: clima, estado, comportamientos, variantes, encubiertos, paquetes, cajaOculta, dia: !!gameState.esDeDia }
    );
    plataformas = plataformasDe(train.tramos, size);
    enganchesTren = crearEnganches(train, rng, estado);
    anclaTren = 0;
    largoTren = finDelTrenDeAfuera(train);   // (Lo que se ve: no se galopa más allá de la punta.)

    x = plataformas[1] - A.inicioDetras;
    /**
     * ARRANCÁS EN UNA ESQUINA, LEJOS DEL TREN Y LEJOS DE LA VÍA.
     *
     * *(Santi: "el caballo no debería empezar ahí pegado al tren, debería
     * empezar desde una esquina mucho más atrás")*
     *
     * Antes arrancaba en el MEDIO del carril, que con 38 px de alto era
     * prácticamente pegado a la vía igual. Ahora, con 150 px de campo, arrancar
     * en el fondo (a `carrilLejos - 12`) es de verdad una esquina: abajo del
     * todo y 1000 px atrás. La aproximación entera pasa a ser una diagonal
     * larga hacia adelante y hacia arriba, en vez de un pasillo recto.
     *
     * Los 40 px de margen son para que el caballo no nazca encima de la línea
     * del horizonte y se camufle con ella — pasó, y sólo se vio mirando la
     * escena con foto.ps1. Sigue siendo la esquina, pero con suelo visible por
     * detrás.
     *
     * Con el campo en 330, arrancar acá deja al caballo a 282 px POR DEBAJO de
     * la vía: el tren se ve chiquito allá arriba a la derecha y toda la
     * aproximación es una diagonal hacia él.
     */
    y = train.map.height + A.carrilLejos - 70;
    vel = 0;
    aguante = caballo.aguanteMax;
    reloj = A.tiempoAproximacion;
    gastado = 0;
    alcanzada = false;
    scroll = 0;
    nuevaSuerteDeBuitres();
    trastabilla = 0;
    choque = 0;
    saltando = 0;
    terminado = false;
    exposicion = 0;
    visto = false;
    aviso = null;
    calidadSalto = null;
    techoDestino = null;
    portonDestino = null;
    barra = null;
    suelo = 0;
    rumbo = 0;

    vida = CONFIG.player.health;
    invuln = 0;
    tiradores = [];
    balas = [];
    obstaculos = sembrarObstaculos();
    sembrarAlgarrobos();
    arrancarTormenta();

    services.ride = {
      get caballo() { return caballo; },
      get x() { return x; },
      get y() { return y; },
      get vel() { return vel; },
      get zoom() { return zoomActual(); },
      get aguante() { return aguante; },
      get reloj() { return reloj; },
      /** ¿Ya alcanzaste la cola? Desde ahí el reloj del asalto empieza a correr. */
      get alcanzada() { return alcanzada; },
      get gastado() { return gastado; },
      get vida() { return vida; },
      get exposicion() { return exposicion; },
      get visto() { return visto; },
      get tiradores() { return tiradores; },
      get balas() { return balas; },
      get obstaculos() { return obstaculos; },
      get arbolesAlla() { return arbolesAlla; },
      /** Hacia dónde apunta el caballo (radianes) y cuánto avanzó el tren. */
      get rumbo() { return rumbo; },
      get suelo() { return suelo; },
      get plataformas() { return plataformas; },
      get enganches() { return enganchesTren; },
      get corrTren() { return corrTren; },
      get plataformaActual() { return plataformaBajoElCaballo(); },
      get calidad() { return calidadDelSalto(); },
      get pegadoAlTren() { return distanciaAlTren() <= caballo.saltoDistancia; },
      get train() { return train; },
      get tipoTren() { return tipoTren; },
      get dificultad() { return dificultad; },
      /** La barra del salto al techo, para poder depurarla desde la consola. */
      get barra() { return barra; },
      get zonasBarra() { return zonasDeLaBarra(); },
      /** En qué punto de la zancada va el caballo, y las bocanadas de polvo vivas. */
      get zancada() { return faseDeZancada(); },
      get polvo() { return polvo; },
      /** ⛈️ La lluvia que se ve (para probar el relámpago desde la consola: `lluvia.relampago(true)`). */
      get lluvia() { return lluvia; },
      /**
       * Para MIRAR el galope desde la consola: pone el caballo en (x, y) sin
       * tener que galopar hasta ahí. Sólo para sacar fotos de un lugar exacto
       * (al lado de un vagón, de la locomotora); no lo usa el juego.
       */
      ponerEn(nx, ny, nuevoRumbo) {
        x = nx;
        if (ny !== undefined) y = ny;
        if (nuevoRumbo !== undefined) rumbo = nuevoRumbo;
        alcanzada = x >= plataformas[1];
      },
    };
  }

  /**
   * SEMBRAR EL DESIERTO.
   *
   * *(Santi: "galopar esquivando cactus, rocas y pequeños montículos de arena")* 🔁 Los montículos los sacó del
   * juego el 2026-11-29.
   *
   * Tres tipos, no dos. Los cactus son un tipo nuevo del
   * MISMO sistema que ya existía (mismo radio, mismo frenado, misma lista): lo
   * único que cambia es cómo se dibujan. No hacía falta un sistema aparte para
   * que el desierto se vea variado.
   *
   * Y SE SIEMBRAN EN TODO EL CAMPO, hasta el borde lejano. Antes el rango
   * llegaba sólo a `carrilLejos` (46), o sea la franja angosta de siempre; con
   * 150 px de campo, sembrar sólo ahí habría dejado el desierto entero vacío
   * justo por donde ahora se galopa la mayor parte del tiempo.
   *
   * `- 6` en el borde de afuera para que ninguno nazca cortado por el borde de
   * la pantalla cuando el zoom está en 1.
   */
  function sembrarObstaculos() {
    const lista = [];
    const tipos = ['roca', 'arbusto', 'cactus'];
    for (let px = x - 100; px < largoTren + 200; px += A.obstaculoCada) {
      const ox = px + rng.range(-30, 30);
      let oy = train.map.height + rng.range(A.carrilCerca + 4, A.carrilLejos - 6);

      /**
       * 🐛 NADA ENCIMA DE DONDE NACE EL CABALLO. Jugándolo aparecía "¡LA
       * PIEDRA!" en el primer segundo, antes de tocar una tecla: el caballo se
       * materializaba dentro de una roca. Empezar un asalto ya castigado, por
       * algo que el jugador no pudo ver venir, contradice la regla más repetida
       * de este juego — todo peligro se avisa antes de pegar.
       *
       * Se corre en vertical en vez de borrarse: así el desierto no queda con un
       * claro sospechosamente vacío justo en la largada.
       */
      if (Math.abs(ox - x) < 90 && Math.abs(oy - y) < 40) {
        oy = y + (oy < y ? -1 : 1) * rng.range(55, 90);
        oy = Math.max(train.map.height + A.carrilCerca + 4,
          Math.min(train.map.height + A.carrilLejos - 6, oy));
      }

      lista.push({ x: ox, y: oy, tipo: tipos[rng.int(0, tipos.length - 1)], golpeado: false });
    }
    return lista;
  }

  /**
   * 🌳 LOS ALGARROBOS DE LA CABALGATA *(Santi: "en el galope poné que salga de forma aleatoria entre 1 y 3 en cualquier
   * lado de la vía")*: de uno a tres por cabalgata, repartidos en el suelo que vas a cruzar en la primera media minuto
   * (el tren corre a 90: unas 2.700 unidades), separados entre sí. Cada uno cae de este lado (con los obstáculos: su
   * tronco choca y no se recicla) o del otro, al fondo del desierto de allá, en su dibujo chico.
   */
  function sembrarAlgarrobos() {
    arbolesAlla = [];
    const n = rng.int(1, 3), lugares = [];
    for (let i = 0; i < 20 && lugares.length < n; i++) {
      const gx = x + 300 + rng.range(0, 2400);
      if (lugares.every((l) => Math.abs(l - gx) > 350)) lugares.push(gx);
    }
    const desde = HORIZONTE_Y + 4, hasta = train.map.height - altoDelTecho() - 20;
    for (const gx of lugares) {
      if (rng.chance(0.5)) {
        obstaculos.push({ x: gx, y: train.map.height + rng.range(A.carrilCerca + 30, A.carrilLejos - 20),
          tipo: 'algarrobo', golpeado: false, fijo: true });
      } else {
        arbolesAlla.push({ x: gx, y: rng.range(desde + 12, (desde + hasta) / 2), tipo: 'algarrobo', golpeado: false });
      }
    }
  }

  /**
   * DÓNDE ESTÁ ESTE OBSTÁCULO AHORA, en el marco del tren.
   *
   * Los obstáculos viven en coordenadas del SUELO (que está quieto de verdad) y
   * el tren avanza sobre él, así que hay que restar lo recorrido. Todo lo que
   * los dibuje o los choque tiene que pasar por acá: si un lugar usa `ob.x`
   * crudo y otro no, el cactus que ves y el cactus que te frena dejan de ser el
   * mismo — que es la clase de bug que no se nota hasta que alguien juega.
   */
  function obX(ob) {
    return ob.x - suelo;
  }

  /**
   * EL RADIO DE ESTE OBSTÁCULO. Una sola fuente para el choque y para el
   * dibujo: es lo que garantiza que la silueta que ves sea la que te frena.
   * Ver `obstaculoRadios` en data/horse.js.
   */
  function radioDe(ob) {
    return A.obstaculoRadios[ob.tipo] ?? A.obstaculoRadio;
  }

  /**
   * EL DESIERTO NO SE ACABA.
   *
   * Con el suelo desfilando, una lista fija de obstáculos se vaciaría por
   * detrás en unos segundos y quedarías galopando por un desierto pelado. El que
   * queda muy atrás reaparece adelante, con tipo y altura nuevos: son los mismos
   * objetos reusados, así que la cantidad en memoria no cambia nunca.
   */
  function reciclarObstaculos() {
    const tipos = ['roca', 'arbusto', 'cactus'];
    // (🌳 Los algarrobos no: están una sola vez.)
    const salto = A.obstaculoCada * obstaculos.filter((ob) => !ob.fijo).length;
    for (const ob of obstaculos) {
      if (ob.fijo || obX(ob) > x - 700) continue;
      ob.x += salto;
      ob.y = train.map.height + rng.range(A.carrilCerca + 4, A.carrilLejos - 6);
      ob.tipo = tipos[rng.int(0, tipos.length - 1)];
      ob.golpeado = false;
    }
  }

  /**
   * EL RUMBO DEL CABALLO — la rienda.
   *
   * *(Santi: "cuando dije que el caballo debería poder moverse en diagonal es
   * que quiero que su cabeza apunte a esa diagonal. Pero el jugador no controla
   * el caballo, controla al jinete que tira de las riendas")*
   *
   * Por eso el rumbo NO se asigna: se PERSIGUE. Vos marcás hacia dónde querés ir
   * y el animal tarda `giroTiempo` en llegar a apuntar ahí — y cuando soltás,
   * sigue virado un momento antes de enderezarse. Esa demora, que en un juego de
   * naves sería un defecto, acá es el punto: se siente que hay un bicho con
   * inercia entre tu mano y la dirección.
   *
   * El rumbo objetivo sale de combinar el avance (siempre hacia adelante, por
   * eso el 1 fijo en X) con lo que estés pidiendo en vertical. Tocando W a fondo
   * da −45°, S a fondo +45°: una diagonal franca, no un giro de 90° que dejaría
   * al caballo de perfil cruzando la pantalla.
   */
  function actualizarRumbo(dt, dy) {
    const objetivo = Math.atan2(dy * 0.9, 1);
    const paso = Math.min(1, dt / A.giroTiempo);
    rumbo += (objetivo - rumbo) * paso;
  }

  // ------------------------------------------------------------------ lógica

  function distanciaAlTren() {
    return y - train.map.height;
  }

  /**
   * CUÁNTAS COLUMNAS CUENTAN PARA SALTAR a la plataforma `i`: un enganche, 3.
   *
   * ⚠️ LA COLA, COMO UN ENGANCHE, AUNQUE SEA MÁS CORTA. La plataforma de atrás
   * medía 8 columnas y pasó a 2 *(Santi: "la mitad de longitud que un enganche
   * normal")*. Si la ventana del salto siguiera su largo, pasaba de ±68 a ±20
   * unidades —más angosta que la de cualquier enganche (±28)—, y subir por la
   * cola, que era lo más fácil, pasaba a ser lo más difícil. Con esto queda
   * igual de exigente que un enganche. Aterrizás en la plataforma igual.
   */
  const columnasDeSalto = (i) => (i === 1 ? Math.max(3, train.tramos[0].cols) : 3);

  /**
   * 📦 LOS PORTONES ABIERTOS DE LOS CERRADOS (de día) *(Santi: "podrás saltar por aquí como si fuera un enganche")*: se
   * salta igual que a un enganche —la misma franja, la misma zona limpia, el mismo caballo que te perdona más o menos—;
   * caés adentro, junto al portón, y ahí te espera el caballo: es tu salida (ver `portonEn` en world/train.js).
   */
  const centroPorton = (P) => ((P.c0 + P.c1 + 1) / 2) * size;
  function portonBajoElCaballo() {
    for (const P of train.portones || []) {
      if (P.abierto && Math.abs(x - centroPorton(P) - corrTren(centroPorton(P))) <= (3 * size) / 2 + caballo.saltoTolerancia) return P;
    }
    return null;
  }

  /** El enganche que tengo al lado, o null si estoy pasando por un vagón. */
  function plataformaBajoElCaballo() {
    for (let i = 1; i < plataformas.length; i++) {
      if (plataformas[i] === undefined) continue;
      const ancho = columnasDeSalto(i) * size / 2;
      if (Math.abs(x - plataformas[i] - corrTren(plataformas[i])) <= ancho + caballo.saltoTolerancia) return i;
    }
    return null;
  }

  /**
   * QUÉ TAN BIEN CAERÍA SI SALTARA AHORA.
   *
   * Acá vive la habilidad. No alcanza con estar sobre el enganche: hay que
   * estar CERCA DEL MEDIO. La zona limpia (`saltoPreciso`) es propiedad del
   * caballo — uno mejor te perdona más — pero el que aprende a clavarla al
   * centro no necesita comprar nada.
   *
   * Y como ir rápido te hace cruzar el enganche en menos tiempo, la dificultad
   * real sale sola de tu propia velocidad. No hay barra de destreza: hay física.
   */
  function calidadDelSalto() {
    const p = plataformaBajoElCaballo();
    if (!p) {
      const P = portonBajoElCaballo();
      if (!P) return { plataforma: null, grado: 'errado' };
      if (distanciaAlTren() > caballo.saltoDistancia) return { plataforma: null, porton: P, grado: 'lejos' };
      const desvio = Math.abs(x - centroPorton(P) - corrTren(centroPorton(P)));
      return { plataforma: null, porton: P, grado: desvio <= caballo.saltoPreciso ? 'limpio' : 'sucio', desvio };
    }
    if (distanciaAlTren() > caballo.saltoDistancia) {
      return { plataforma: p, grado: 'lejos' };
    }
    const desvio = Math.abs(x - plataformas[p] - corrTren(plataformas[p]));
    const grado = desvio <= caballo.saltoPreciso ? 'limpio' : 'sucio';
    return { plataforma: p, grado, desvio };
  }

  /**
   * ¿SE PUEDE SALTAR AL TECHO DESDE ACÁ?
   *
   * Hace falta estar pegado a un vagón QUE TENGA TECHO — el de ganado va al
   * aire libre y no tiene, así que ahí el salto de arriba no existe.
   *
   * Seguir exigiendo estar pegado (`saltoDistancia`) aunque el grado ahora lo
   * decida la barra es deliberado: es lo que mantiene vivo el nudo de la
   * escena — lejos del tren nadie te ve, pero para saltar hay que arrimarse,
   * y arrimarse es justo donde te miran.
   */
  function vagonConTechoAlLado() {
    const vagon = vagonAlLado();
    if (!vagon || !vagon.tieneTecho) return null;
    if (distanciaAlTren() > caballo.saltoDistancia) return null;
    return vagon;
  }

  /**
   * LA BARRA DEL SALTO AL TECHO.
   *
   * Es la única barra de timing del juego, y va contra una regla escrita del
   * proyecto ("la destreza sale de la física"). El motivo está largo en
   * data/horse.js: el enganche tiene un punto que apuntar y el techo no —es
   * una franja de 40 columnas—, así que ahí la geometría no tenía de dónde
   * sacar destreza. Primer Espacio abre, segundo Espacio frena.
   *
   * El puntero va y viene (no da la vuelta) para que las dos puntas sean
   * igual de peligrosas y el centro sea siempre el premio.
   */
  function abrirBarra(vagon) {
    barra = { vagon, t: 0, dir: 1 };
    audio.play('cock');
  }

  function actualizarBarra(dt) {
    barra.t += barra.dir * A.barraVelocidad * dt;
    if (barra.t >= 1) { barra.t = 1; barra.dir = -1; }
    if (barra.t <= 0) { barra.t = 0; barra.dir = 1; }
  }

  /**
   * El ancho de la zona verde lo agranda el caballo, igual que `saltoPreciso`
   * agranda la zona limpia del salto al enganche. Así comprar un caballo
   * mejor sigue significando lo mismo en los dos saltos — te perdona más — y
   * no hay que explicar dos economías distintas.
   */
  function zonasDeLaBarra() {
    const escala = caballo.saltoPreciso / 9;
    return { verde: A.barraVerde * escala, amarillo: A.barraAmarillo * escala };
  }

  function cerrarBarra() {
    const { verde, amarillo } = zonasDeLaBarra();
    const desvio = Math.abs(barra.t - 0.5);
    const vagon = barra.vagon;
    barra = null;

    if (desvio <= verde) return subirAlTecho(vagon, 'limpio');
    if (desvio <= amarillo) return subirAlTecho(vagon, 'sucio');
    fallarSalto('errado');
  }

  function plataformaMasAtras() {
    let mejor = 1;
    for (let i = 1; i < plataformas.length; i++) {
      if (plataformas[i] !== undefined && plataformas[i] <= x) mejor = i;
    }
    return mejor;
  }

  function vagonAlLado() {
    const xTren = x - corrTren(x);
    const w = train.wagonAt(xTren);
    if (!w || train.tramoAt(xTren) !== 'vagon') return null;
    return train.wagons[w];
  }

  function cuantosMiran(indice) {
    let n = 0;
    for (const e of train.enemies) if (e.alive && e.wagon === indice) n++;
    for (const p of train.passengers) if (p.alive && p.wagon === indice) n++;
    return n;
  }

  /**
   * ¿Alguien me está viendo desde una ventanilla?
   *
   * OJO CON ESTO, que ya me equivoqué una vez. La primera versión pedía línea
   * de visión limpia desde cada guardia. No funcionaba NUNCA: los guardias
   * patrullan por el pasillo y entre el pasillo y la pared de afuera siempre hay
   * una fila de asientos, así que la línea moría ahí.
   *
   * La regla que sí funciona con la geometría real: **te ve el vagón, no un
   * guardia puntual**. Si tiene ventanillas y viaja gente adentro, alguien te va
   * a ver pasar, y más rápido cuanta más gente haya.
   */
  function actualizarExposicion(dt) {
    if (visto) return;
    const vagon = vagonAlLado();
    if (!vagon || !vagon.tieneVentanillas) return;

    const dist = distanciaAlTren();
    if (dist > A.verDistancia) return;

    const gente = cuantosMiran(vagon.index);
    if (gente === 0) return;

    const cerca = 1 - Math.min(1, dist / A.verDistancia);
    /**
     * 🔻 EL RITMO DEL VAGÓN ABIERTO SE DECIDE POR LO QUE ES, NO POR SU NOMBRE.
     * Antes preguntaba `vagon.id === 'ganado'`, y con los trenes nuevos las
     * dos plataformas —el lugar más expuesto del tren de carga— habrían
     * quedado con el ritmo de un vagón con paredes sin que nadie lo notara.
     *
     * Y lee "a la intemperie", no "hay techo que pisar" (etapa 5): la góndola
     * se camina por arriba pero no tiene paredes, y te ven como al ganado.
     */
    const ritmo = vagon.aLaIntemperie ? A.verRateGanado : A.verRate;
    exposicion += ritmo * cerca * (1 + gente * 0.25) * dt;

    if (exposicion >= 1) {
      exposicion = 1;
      visto = true;
      aviso = { texto: T.ride.teVieron, color: colors.enemyAlert };
      audio.play('whistle');
      abrirFuego(vagon);
    }
  }

  /** Ese vagón te descubrió: a partir de ahora te tira cada tanto. */
  function abrirFuego(vagon) {
    if (tiradores.some((t) => t.wagon === vagon.index)) return;
    tiradores.push({ wagon: vagon.index, timer: A.disparoCadencia, aviso: 0, fogonazo: 0 });
  }

  /**
   * Los vagones que te descubrieron te tiran por las ventanillas.
   *
   * Avisan antes (un fogonazo en la ventanilla) para que se pueda reaccionar, y
   * tienen una puntería malísima: van tirando desde un tren en movimiento a un
   * tipo a caballo. No están para matarte —no podés morir acá— están para que
   * no te quedes pegado al vagón mirando cómodo.
   */
  function actualizarTiradores(dt) {
    for (const t of tiradores) {
      const vagon = train.wagons[t.wagon];
      if (!vagon || cuantosMiran(t.wagon) === 0) continue;

      // Sólo te tiran si estás a tiro: si te fuiste lejos o los dejaste atrás,
      // dejan de gastar balas. Esa es tu salida.
      const centro = vagon.x + vagon.width / 2;
      if (Math.abs(centro - x) > A.disparoAlcance) continue;

      if (t.fogonazo > 0) t.fogonazo -= dt;

      if (t.aviso > 0) {
        t.aviso -= dt;
        if (t.aviso <= 0) dispararDesde(vagon);
        continue;
      }

      t.timer -= dt;
      if (t.timer <= 0) {
        t.timer = A.disparoCadencia;
        t.aviso = A.disparoAviso;
        t.fogonazo = A.disparoAviso;
        audio.play('cock');
      }
    }
  }

  function dispararDesde(vagon) {
    // Sale de la ventanilla más cercana a tu altura, en el borde del tren.
    const desdeX = Math.max(vagon.x + 8, Math.min(vagon.x + vagon.width - 8, x + rng.range(-30, 30))) + corrTren(vagon.x);
    const desdeY = train.map.height - 2;
    const ang = Math.atan2(y - desdeY, x - desdeX) + rng.spread(A.disparoSpread);
    balas.push({
      x: desdeX, y: desdeY,
      vx: Math.cos(ang) * A.disparoVelocidad,
      vy: Math.sin(ang) * A.disparoVelocidad,
      vida: 1.6,
    });
    audio.play('enemyShot');
  }

  function actualizarBalas(dt) {
    for (const b of balas) {
      b.vida -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.vida > 0 && invuln <= 0 && distance(b.x, b.y, x, y) < 9) {
        b.vida = 0;
        recibirTiro(b);
      }
    }
    for (let i = balas.length - 1; i >= 0; i--) {
      if (balas[i].vida <= 0) balas.splice(i, 1);
    }
  }

  function recibirTiro(b) {
    // Piso 1: no se puede morir galopando. Perder el asalto antes de haber
    // subido al tren sería el peor castigo posible por el peor motivo.
    // Un tiro de los de antes: un cuarto de tu vida (ver `golpe.danio.puntosPorTiro`).
    const tiro = CONFIG.golpe.danio.puntosPorTiro.jugador;
    vida = Math.max(1, vida - tiro);
    invuln = A.invulnTras;
    vel = Math.max(-A.trastabillaEmpuje, vel - A.disparoEspanto);
    audio.play('playerHurt');
    aviso = {
      texto: vida <= tiro ? T.ride.malherido : T.ride.teDieron,
      color: colors.enemyAlert, life: 1.4,
    };
  }

  function subir(plataforma, grado) {
    if (terminado) return;
    terminado = true;
    saltando = 0.4;
    calidadSalto = grado;
    aviso = {
      texto: grado === 'limpio' ? T.ride.saltoLimpio : T.ride.saltoSucio,
      color: grado === 'limpio' ? colors.doorGlow : colors.enemyAlert,
    };
    audio.play(grado === 'limpio' ? 'cover' : 'hitWall');
    scenes.pendiente = plataforma;
  }

  /** 📦 Saltar adentro de un cerrado por su portón abierto: como `subir`, y el caballo se queda al lado del portón. */
  function subirPorton(P, grado) {
    if (terminado) return;
    subir(1, grado);
    portonDestino = P.wagon;
  }

  /**
   * Subir al techo en vez de a un enganche. El caballo queda en el mismo
   * lugar que si hubieras saltado a la plataforma de ANTES de este vagón —
   * es la misma regla de siempre: donde saltás es donde queda tu salida.
   */
  function subirAlTecho(vagon, grado) {
    if (terminado) return;
    terminado = true;
    saltando = 0.4;
    calidadSalto = grado;
    techoDestino = { x };
    aviso = {
      texto: grado === 'limpio' ? T.ride.saltoLimpio : T.ride.saltoSucio,
      color: grado === 'limpio' ? colors.doorGlow : colors.enemyAlert,
    };
    audio.play(grado === 'limpio' ? 'cover' : 'hitWall');
    scenes.pendiente = vagon.index;
  }

  function fallarSalto(motivo) {
    trastabilla = A.trastabillaTiempo;
    aguante = Math.max(0, aguante - A.trastabillaAguante);
    aviso = {
      texto: motivo === 'lejos' ? T.ride.lejos : T.ride.fallaste,
      color: colors.enemyAlert, life: 1.1,
    };
    audio.play('hitWall');
  }

  function chocar(ob) {
    ob.golpeado = true;
    choque = A.obstaculoFrenado;
    vel = 0;
    aguante = Math.max(0, aguante - A.obstaculoAguante);
    audio.play('hitWall');
    aviso = { texto: T.ride.choque, color: colors.enemyAlert, life: 0.9 };
  }

  // ---------------------------------------------------------------- tormenta

  /**
   * LA TORMENTA EN EL GALOPE — acá no hay techo que valga.
   *
   * Es el único lugar del juego donde estás **a la intemperie de verdad**: a
   * caballo, en el desierto, al lado de un tren. Por eso van los volúmenes de
   * "afuera" multiplicados (`CONFIG.tormenta.galopeMult`) y no los de adentro.
   *
   * Y queda un resto de chapa a propósito: el tren va ahí nomás, con su techo
   * de metal recibiendo la misma lluvia. Es lo que ata el galope al asalto —
   * cuando saltás adentro, el sonido no empieza de cero, se da vuelta.
   */
  function arrancarTormenta() {
    // El viento de ir rápido: está siempre, llueva o no.
    const a = CONFIG.ambiente;
    audio.ambiente('galope', { cutoff: 420, q: 0.6, type: 'lowpass',
      gain: a.galopeVientoGain,
      respira: { profundidad: a.vientoProfundidad, cada: a.vientoCada } });
    cascoTimer = 0;
    velCaballoActual = 0;
    zancadaIntervalo = 0;
    polvo.limpiar();
    lluvia.limpiar();

    hayTormenta = clima === 'tormenta' || (clima && clima.id === 'tormenta');
    truenoTimer = 0;
    if (!hayTormenta) return;

    const t = CONFIG.tormenta;
    audio.ambiente('agua',   { cutoff: 1400, q: 0.7, type: 'highpass', gain: t.aguaAfuera * t.galopeMult });
    audio.ambiente('viento', { cutoff: 240,  q: 0.6, type: 'lowpass',  gain: t.vientoAfuera * t.galopeMult,
      respira: { profundidad: a.vientoProfundidad, cada: a.vientoCada } });
    audio.ambiente('chapa',  { cutoff: 2900, q: 3.2, type: 'bandpass', gain: t.chapaAfuera * 2 });
    truenoTimer = t.truenoCada * 0.5;
  }

  function updateTormenta(dt) {
    if (!hayTormenta) return;
    const t = CONFIG.tormenta;
    truenoTimer -= dt;
    if (truenoTimer <= 0) {
      truenoTimer = t.truenoCada + rng.range(0, t.truenoVariacion);
      const cerca = rng.chance(t.chanceCerca);
      audio.play(cerca ? 'truenoCerca' : 'truenoLejos');
      // ⛈️ Y se ve: el rayo y el fogonazo con el cercano, un parpadeo con el lejano.
      lluvia.relampago(cerca);
    }
    if (estiloNuevo.activo) {
      // 🔁 Las gotas caen sólo en la tierra: no en el cielo (arriba del horizonte) ni en el tren (entre el techo y el
      // pie de la pared de acá). Las del otro lado de la vía, cortas y apagadas.
      const { arriba, abajo } = franjaDelTren();
      lluvia.actualizar(dt, vistaLluvia, {
        suelo,
        puede: (_, sy) => (sy > HORIZONTE_Y + 2 && sy < arriba) || sy > abajo,
        lejos: (sy) => sy < arriba,
      });
    }
  }

  /**
   * LOS CASCOS, Y SU CADENCIA SIGUE A LA VELOCIDAD.
   *
   * Es lo único que hacía falta acá: el galope ya te dice en pantalla si el
   * caballo está lanzado o aflojando (la barra de aguante), pero **no se oía**,
   * y el ritmo del casco es la forma en que eso se siente sin mirar nada.
   *
   * Parado no suena. Es intencional: el silencio es la otra mitad de la señal.
   */
  function updateCascos(dt) {
    /**
     * 🐛 VA POR `velCaballoActual` Y NO POR `vel`, y la diferencia importa: en
     * esta escena `vel` es la velocidad RELATIVA AL TREN (ver `trenVelocidad`
     * en data/horse.js). Un Mustang que le sigue el paso al tren tiene `vel`
     * cero — y con la primera versión habría sonado a caballo parado justo
     * cuando está corriendo a fondo. `velCaballoActual` es lo que corre el
     * animal sobre el suelo, que es lo único que decide cómo pisa.
     *
     * 🐛 Y antes usaba `caballo.velMax`, que NO EXISTE (el campo es
     * `sprintSpeed`), con un `|| velocidad` de red que lo tapaba: la proporción
     * daba 1 siempre y la cadencia nunca se habría estirado. La trampa de
     * `campo || default` de siempre.
     */
    /**
     * Y VA EN VALOR ABSOLUTO, porque `velCaballo` PUEDE SER NEGATIVA: frenando
     * es `sprintSpeed * troteFactor - brakeSpeed`, que con el Criollo da −14. No
     * es que el animal vaya marcha atrás — es cómo la escena expresa "quedate
     * atrás del tren". Para el oído eso es un trote lento, no un silencio, y
     * sin el `abs` el caballo enmudecía justo cuando aflojabas.
     *
     * El silencio queda sólo para cuando de verdad se para: trastabillar pone
     * `velCaballo` en 0 clavado.
     */
    const velocidad = Math.abs(velCaballoActual || 0);
    if (velocidad < 2) { cascoTimer = 0; zancadaIntervalo = 0; return; }
    cascoTimer -= dt;
    if (cascoTimer > 0) return;
    /**
     * A tope, `zancadaCada`; al trote o frenando, el intervalo se estira solo.
     *
     * Lo que se estira es EL SILENCIO ENTRE ZANCADAS, no la zancada misma: las
     * tres pisadas de adentro van siempre igual de juntas, porque eso es el
     * andar del animal y no su velocidad. Un caballo más lento no pisa en
     * cámara lenta — da menos zancadas.
     */
    const proporcion = Math.max(0.25, velocidad / caballo.sprintSpeed);
    cascoTimer = CONFIG.ambiente.zancadaCada / proporcion;
    // El dibujo lee este mismo reloj: las patas pisan cuando suena cada golpe.
    zancadaIntervalo = cascoTimer;
    audio.play('zancada');
    sembrarPolvo(velocidad);
  }

  /**
   * La lluvia no se apaga al saltar al tren: el asalto la vuelve a pedir con
   * sus propios volúmenes en el mismo cuadro. Lo que sí se limpia es el caso
   * de volver al mapa o al campamento.
   */
  function exit() {
    audio.quitarAmbiente('agua');
    audio.quitarAmbiente('viento');
    audio.quitarAmbiente('chapa');
    audio.quitarAmbiente('galope');
  }

  /**
   * 🔗 LO QUE HACE EL TREN SE OYE TAMBIÉN DESDE EL CABALLO, con los mismos sonidos que adentro. Si frena o acelera de golpe, además
   * sale el cartel: te está moviendo el hueco al que vas a saltar. (El de "te vieron" no dura un rato: a ése no se lo tapa.)
   */
  function avisoDelTren(evento) {
    if (evento === 'aviso') audio.play('trenCruje');
    else if (evento === 'frenazo') audio.play('hitWall');
    else if (evento === 'frenazoAviso' || evento === 'arranconAviso') {
      const frena = evento === 'frenazoAviso';
      audio.play(frena ? 'trenFrena' : 'trenAcelera');
      if (!aviso || aviso.life !== undefined) aviso = { texto: frena ? T.prompts.trenFrena : T.prompts.trenAcelera, color: colors.enemyAlert, life: 1.4 };
    }
  }

  function update(dt) {
    moverZoom(dt);
    scroll += dt;
    if (enganchesTren) {
      avisoDelTren(actualizarEnganches(enganchesTren, dt, rng, x));
      anclaTren += (corrimientoEn(enganchesTren, x) - anclaTren) * Math.min(1, dt / CONFIG.enganches.camaraDemora);
    }
    invuln = Math.max(0, invuln - dt);
    actualizarPolvo(dt);
    moverCompanero(dt);
    updateTormenta(dt);
    updateCascos(dt);

    if (terminado) {
      saltando -= dt;
      actualizarBalas(dt);
      if (saltando <= 0) {
        scenes.goTo('raid', {
          caballoEn: scenes.pendiente,
          composicion,
          dificultad: dificultad.id,
          tipoTren: tipoTren.id,
          clima,
          estado,
          comportamientos,
          variantes,
          encubiertos,
          paquetes,
          cajaOculta,
          maletinEn,
          cajaGordaEn,
          tiempoGastado: A.cobrarTiempoAlAsalto ? gastado : 0,
          alarmaInicial: visto,
          saltoSucio: calidadSalto === 'sucio',
          vidaInicial: vida,
          enTecho: !!techoDestino,
          portonEn: portonDestino ?? undefined,
          techoX: techoDestino ? techoDestino.x : undefined,
        });
      }
      return;
    }

    if (aviso && aviso.life !== undefined) {
      aviso.life -= dt;
      if (aviso.life <= 0) aviso = null;
    }

    /**
     * EL RELOJ DEL ASALTO EMPIEZA A CORRER CUANDO ALCANZASTE EL TREN.
     *
     * `reloj` (el de la aproximación) corre siempre, desde la largada: ése es
     * tu presupuesto para hacer todo esto. Pero `gastado` —lo que después le
     * come al asalto— sólo cuenta desde que llegaste a la cola. Perseguir es
     * gratis; adelantarse, no. Es la misma regla que ya regía el aguante.
     *
     * Una vez alcanzada, queda alcanzada: si te dejás caer atrás de la cola no
     * se te frena el reloj, faltaba más.
     */
    if (!alcanzada && x >= plataformas[1]) alcanzada = true;

    reloj -= dt;
    if (alcanzada) gastado += dt;
    if (reloj <= 0) { subir(plataformaMasAtras(), 'sucio'); return; }

    /**
     * CON LA BARRA ABIERTA, EL CABALLO NO SE MANEJA MÁS.
     *
     * Ya te comprometiste: lo único que queda es clavar el momento. Todo lo
     * demás del mundo sigue corriendo (el reloj, los que te vieron, las balas
     * que ya vienen en camino), así que abrir la barra al lado de un vagón
     * que te está disparando es tan caro como suena.
     */
    if (barra) {
      actualizarBarra(dt);
      actualizarExposicion(dt);
      actualizarTiradores(dt);
      actualizarBalas(dt);
      if (input.wasPressed('Space') || input.wasPressed('KeyE')) cerrarBarra();
      return;
    }

    const acelera = input.anyDown('KeyD', 'ArrowRight');
    const frena = input.anyDown('KeyA', 'ArrowLeft');
    const detrasDeLaCola = x < plataformas[1];

    /**
     * VELOCIDADES ABSOLUTAS: el caballo va a la suya, el tren a la suya, y lo
     * que se ve en pantalla es LA RESTA. Ver `trenVelocidad` en data/horse.js
     * para el porqué (y para el bug que esto arregla: antes el caballo se
     * acercaba solo a 55 px/s y el tren nunca se podía ir).
     *
     * `velCaballo` es a cuánto corre el animal sobre el suelo; `objetivo` es a
     * cuánto se acerca o se aleja del tren. Con el Criollo al trote la resta da
     * −19 (el tren se le va) y con el Mustang da 0 (le sigue el paso): la misma
     * fórmula produce las dos identidades sin un solo caso especial.
     */
    let velCaballo = caballo.sprintSpeed * A.troteFactor;

    if (choque > 0) {
      choque -= dt;
      velCaballo = caballo.sprintSpeed * A.choqueFactor;
    } else if (trastabilla > 0) {
      trastabilla -= dt;
      velCaballo = 0;
    } else if (acelera && aguante > 0) {
      velCaballo = caballo.sprintSpeed;
      if (!detrasDeLaCola) aguante = Math.max(0, aguante - caballo.aguanteGasto * dt);
    } else if (frena) {
      velCaballo = caballo.sprintSpeed * A.troteFactor - caballo.brakeSpeed;
    }

    // Para los cascos: lo que corre el animal SOBRE EL SUELO, que es lo único
    // que decide a qué ritmo pisa. `vel` no sirve — es la resta contra el tren.
    velCaballoActual = velCaballo;

    let objetivo = velCaballo - A.trenVelocidad;
    // Trastabillar sigue siendo un empujón hacia atrás, no sólo frenar.
    if (trastabilla > 0) objetivo -= A.trastabillaEmpuje;

    const paso = caballo.aceleracion * dt;
    vel += Math.max(-paso, Math.min(paso, objetivo - vel));
    x += vel * dt;

    /**
     * EL SUELO DESFILA HACIA ATRÁS a la velocidad del tren.
     *
     * Es la otra mitad de "el tren no se movía": aunque la mecánica ya lo dejara
     * atrás, si los cactus están clavados al mismo marco que los vagones el tren
     * se ve estacionado en el desierto. Con esto el tren cruza el paisaje y la
     * persecución se lee incluso mirando una sola imagen.
     */
    suelo += A.trenVelocidad * dt;
    reciclarObstaculos();

    if (choque <= 0) {
      let dy = 0;
      if (input.anyDown('KeyW', 'ArrowUp')) dy -= 1;
      if (input.anyDown('KeyS', 'ArrowDown')) dy += 1;
      y += dy * A.velVertical * dt;
      actualizarRumbo(dt, dy);
    }
    y = Math.max(train.map.height + A.carrilCerca,
                 Math.min(train.map.height + A.carrilLejos, y));

    const max = largoTren - size * 2;
    if (x > max) { x = max; vel = Math.min(0, vel); }

    /**
     * 🐛 ACÁ ESTABA LA MITAD DEL "EL TREN NO SE MUEVE", Y ES DE LAS BUENAS.
     *
     * Este tope decía "no te podés quedar más atrás de donde arrancaste", y
     * tenía sentido en el modelo viejo: como el caballo se acercaba solo, nadie
     * llegaba acá salvo aflojando las riendas a propósito, y entonces sólo
     * servía para que no te fueras de la pantalla.
     *
     * Con el tren moviéndose de verdad pasó a ser lo contrario: el jugador
     * arranca EXACTAMENTE en este límite, así que el tope le impedía atrasarse
     * un solo píxel. Medido después de poner las velocidades absolutas: el
     * Criollo debía perder 19 px/s y perdía 0 — el tren seguía sin poder irse,
     * ahora por una razón distinta. Un arreglo puede quedar tapado por una regla
     * vieja que nadie volvió a mirar.
     *
     * AHORA SE PUEDE PERDER TERRENO, hasta `atrasMaximo` más atrás. Lo que
     * cierra la escena si te demorás demasiado es el reloj, que ya existía y ya
     * es el precio de todo en este juego — no una pared invisible.
     */
    const minX = plataformas[1] - A.inicioDetras - A.atrasMaximo;
    if (x < minX) { x = minX; vel = Math.max(0, vel); }

    if (choque <= 0) {
      for (const ob of obstaculos) {
        const ox = obX(ob);
        const radio = radioDe(ob);
        // El prefiltro tiene que acompañar al radio: con un número fijo, el
        // obstáculo más grande se descartaba antes de llegar a medirlo.
        if (ob.golpeado || Math.abs(ox - x) > radio + 14) continue;
        /**
         * 🔁 CUENTA DESDE LAS PATAS *(Santi: "los obstáculos deberían contar recién desde las piernas, es una cuestión
         * de perspectiva de la cámara")*. Antes era un círculo alrededor del lomo (`y`): en tres cuartos, un cactus
         * plantado detrás del caballo, que sólo le tapaba la cabeza o el lomo en el dibujo, ya te frenaba. Ahora se
         * mide entre el pie del obstáculo y los cascos (`y + 7`) y la huella es achatada, como el piso visto en
         * diagonal: a lo largo, lo que mide el obstáculo más medio caballo; de hondo, la mitad del obstáculo y un poco.
         */
        const largo = radio + 7, hondo = radio * 0.5 + 2, dx = (ox - x) / largo, dy = (ob.y - (y + 7)) / hondo;
        if (dx * dx + dy * dy < 1) { chocar(ob); break; }
      }
    }

    actualizarExposicion(dt);
    actualizarTiradores(dt);
    actualizarBalas(dt);

    const quiereSaltar = input.wasPressed('Space') || input.wasPressed('KeyE');
    if (quiereSaltar && trastabilla <= 0 && choque <= 0) {
      const c = calidadDelSalto();
      if (c.grado === 'limpio' || c.grado === 'sucio') {
        // Sobre un enganche: el salto de siempre, geométrico. Sin barra. (📦 O sobre un portón: lo mismo.)
        if (c.porton) subirPorton(c.porton, c.grado);
        else subir(c.plataforma, c.grado);
      } else if (c.porton) {
        fallarSalto(c.grado);
      } else {
        // No hay enganche acá. Si estás pegado al cuerpo de un vagón con
        // techo, este Espacio no salta: ABRE LA BARRA. El que salta es el
        // segundo (se maneja arriba, antes de todo este bloque).
        const vagon = vagonConTechoAlLado();
        if (vagon) abrirBarra(vagon);
        else fallarSalto(c.grado);
      }
    }
  }

  // ------------------------------------------------------------------ dibujo

  /**
   * EL ZOOM DE ESTE INSTANTE — lejos 0,4, pegado al tren 1.
   *
   * Ver `zoomLejos`/`zoomCerca`/`zoomDistancia` en data/horse.js para el porqué.
   * Se calcula con qué tan cerca del tren estás —atrás de la cola o al sur—,
   * así que el encuadre entero cuenta una sola cosa: qué tan cerca estás.
   *
   * `suavizar` es una curva suave (smoothstep) en vez de una recta: sin ella el
   * zoom arranca y frena de golpe, y un cambio de escala con bordes duros se lee
   * como un tirón de cámara. Con ella, la escena se cierra sobre el tren sin que
   * se note dónde empieza el movimiento.
   */
  function zoomActual(r = services.renderer) {
    if (!estiloNuevo.activo) return zoomContinuo(r);
    return zoomVisto ?? (zoomContinuo(r) > A.zoomEscalon.baja ? 1 : A.zoomEscalon.lejos);
  }

  /** ⛈️ Entre qué alturas del mundo está el tren (del techo al pie de la pared de acá): ahí no cae lluvia al suelo. */
  function franjaDelTren() {
    return { arriba: train.map.height - altoDelTecho() - 20, abajo: train.map.height + 4 };
  }

  /** Lleva el zoom de un tamaño al otro. Ver `zoomEscalon` en data/horse.js. */
  function moverZoom(dt) {
    if (!estiloNuevo.activo) return;
    const E = A.zoomEscalon, z = zoomContinuo(services.renderer);
    if (zoomMeta === null) {
      zoomMeta = zoomVisto = z > E.baja ? 1 : E.lejos;
      return;
    }
    if (zoomMeta === 1 && z < E.baja) zoomMeta = E.lejos;
    else if (zoomMeta !== 1 && z > E.sube) zoomMeta = 1;
    const paso = (dt * (1 - E.lejos)) / E.pase;
    zoomVisto = zoomVisto < zoomMeta ? Math.min(zoomMeta, zoomVisto + paso) : Math.max(zoomMeta, zoomVisto - paso);
  }

  /** El zoom que pide la distancia al tren, de a poco. */
  function zoomContinuo(r) {
    const falta = Math.max(0, plataformas[1] - x);
    // Los últimos `zoomFijoDesde` px van a escala 1 clavada: ver el porqué en
    // data/horse.js. Sin esto el zoom sigue corrigiéndose mientras apuntás el salto.
    const rango = Math.max(1, A.zoomDistancia - A.zoomFijoDesde);
    const t = Math.min(1, Math.max(0, (falta - A.zoomFijoDesde) / rango));
    const suavizar = t * t * (3 - 2 * t);
    const porDistancia = A.zoomCerca + (A.zoomLejos - A.zoomCerca) * suavizar;
    return Math.max(A.zoomLejos, Math.min(porDistancia, zoomQueEntra(r)));
  }

  /**
   * 🔁 Y TAMBIÉN SE ABRE SI ESTÁS LEJOS AL SUR *(Santi: "debería agrandarse
   * cuanto más cerca del tren estés [...] puede que avance hacia adelante y
   * quedarme bien al sur de la pantalla y el zoom se hace igual")*.
   *
   * Antes el zoom miraba sólo cuánto te faltaba para la cola. A la par de la
   * cola pero 130 px al sur ya estaba a escala 1, y el tren quedaba entero
   * FUERA de la pantalla: veías desierto y tu caballo, nada más.
   *
   * Ahora la cámara se pregunta qué tiene que entrar —las ventanillas del tren
   * arriba y tu caballo abajo (`A.encuadre`)— y se abre lo justo para que entre.
   * Pegado al tren eso da más que 1 y no cambia nada; a 100 px al sur ya se
   * empieza a abrir, y en el fondo del campo llega a lo mismo que de lejos.
   * El cielo que asoma de lejos le come lugar arriba, así que se cuenta.
   */
  function zoomQueEntra(r) {
    const E = A.encuadre;
    const alto = (y - train.map.height) + E.pared + E.debajo;
    const util = r.height - DESPLAZO_HUD;
    const z = util / alto;
    return (util - cieloDeLejos(Math.min(1, z))) / alto;
  }

  /**
   * La cámara avanza de a puntos enteros de la grilla. A la mitad de tamaño entran dos
   * puntos del dibujo en cada punto de la pantalla: si la cámara se corriera menos que
   * eso, se verían unas veces los pares y otras los impares, y el tren entero titilaría.
   */
  function pegarCamara(v, z, r) {
    if (!estiloNuevo.activo || z !== zoomMeta) return v;
    const paso = CONFIG.estilo.punto / (r.ctx.getTransform().a * z);
    return Math.round(v / paso) * paso;
  }

  /** Lo que la HUD tapa arriba, en píxeles de pantalla (ver `render`). */
  const DESPLAZO_HUD = 20;

  function render(r) {
    const z = zoomActual(r);
    /** Cuánto mundo entra en la pantalla con este zoom. */
    const vistaW = r.width / z;
    const vistaH = r.height / z;

    /**
     * MIENTRAS PERSEGUÍS, LA CÁMARA MIRA PARA ADELANTE.
     *
     * Centrada, con el tren a 1000 px, estarías galopando muchos segundos hacia
     * un borde de pantalla vacío. Corriendo la cámara te para en el tercio
     * izquierdo y ves más de lo que viene, que es donde está la única cosa que
     * te importa. Y se vuelve al centro sola en los últimos 260 px, porque una
     * vez que estás a la par lo que importa vuelve a ser el vagón que tenés al
     * lado.
     *
     * Ahora se mide en unidades de MUNDO (`vistaW`), no de pantalla: con el
     * zoom alejado, media pantalla son 384 px de mundo y no 192.
     */
    const falta = Math.max(0, plataformas[1] - x);
    const mira = Math.min(1, falta / 260);
    // El tope acompaña a `atrasMaximo`: si el jugador puede perder terreno, la
    // cámara tiene que poder seguirlo hasta allá o lo pierde de vista.
    const camX = pegarCamara(Math.max(-A.inicioDetras - A.atrasMaximo - 80,
      x - vistaW * (0.5 - 0.22 * mira)), z, r);

    /**
     * Y AHORA TAMBIÉN SIGUE EN VERTICAL, porque el campo (150 px) ya no entra
     * entero en pantalla cuando el zoom está cerca.
     *
     * El tope de arriba es 0: arriba del tren queda siempre un poco de desierto
     * a la vista (el techo en tres cuartos llega hasta ~84 px sobre la vía).
     */
    const campoAbajo = train.map.height + A.carrilLejos;

    /**
     * 🐛 Y SE BAJA TODO EL MUNDO `DESPLAZO_HUD` PÍXELES, o el tren queda tapado.
     *
     * Con el zoom lejano el tren se dibuja en los primeros 64 px de pantalla...
     * que es exactamente donde vive el reloj. Medido: la cola estaba
     * correctamente puesta en x=310, pero no se veía — la HUD la tapaba entera.
     * O sea que "el jugador ve el tren a lo lejos" fallaba por maquetación, no
     * por geometría.
     *
     * Se resta ANTES de usar `camY` (y no en cada `translate`) para que las tres
     * capas que lo consumen —el fondo, la vía y el mundo— se muevan juntas. Va
     * dividido por el zoom porque `camY` está en unidades de mundo: así el
     * desplazamiento son siempre los mismos píxeles EN PANTALLA, esté el zoom
     * donde esté.
     */
    // Y DE LEJOS BAJA TAMBIÉN LO QUE OCUPA EL CIELO (`cieloDeLejos`): la franja
    // de cielo se abre arriba sin taparle el tren a nadie.
    // Y nunca tan abajo que se pierdan las ventanillas (ver `zoomQueEntra`)...
    const camYTren = Math.min(train.map.height - A.encuadre.pared,
      Math.max(0, Math.min(campoAbajo - vistaH, y - vistaH * 0.62)))
      - (DESPLAZO_HUD + cieloDeLejos(z)) / z;
    /**
     * 🐛 ...NI TAN ARRIBA QUE SE PIERDA TU CABALLO. Al bajar el mundo por la
     * HUD y el cielo, en la esquina de la largada el caballo quedaba debajo
     * del borde de la pantalla: arrancabas sin verte. Si no entran los dos,
     * gana el caballo.
     */
    const camY = pegarCamara(Math.max(camYTren, y + A.encuadre.debajo - vistaH), z, r);

    dibujarAfuera(r, camX, z, camY, vistaW, vistaH);

    r.ctx.save();
    r.ctx.scale(z, z);
    r.ctx.translate(-camX, -camY);

    /**
     * ⛈️ LA LLUVIA, EN EL MUNDO *(Santi: "debería verse como parte del escenario")*: cada gota se dibuja con lo que
     * está a su altura. Las que caen del otro lado de la vía, antes que el tren (las tapa); las de acá, entre el tren
     * y el caballo o delante de él, según dónde peguen.
     */
    // 🌳 Los algarrobos de allá, al fondo, antes que el tren.
    if (estiloNuevo.activo) {
      for (const ob of arbolesAlla) {
        const ox = obX(ob);
        if (ox > camX - 60 && ox < camX + vistaW + 60) dibujarObstaculoNuevo(r.ctx, ob, ox, !gameState.esDeDia, hayTormenta, { lejos: true });
      }
    }
    const lloviendo = estiloNuevo.activo && hayTormenta;
    const celdaLluvia = (CONFIG.estilo.punto / 4) * (z >= 0.75 ? 1 : 2);
    const franja = franjaDelTren(), noche = !gameState.esDeDia;
    if (lloviendo) {
      vistaLluvia = [camX, camY, vistaW, vistaH];
      lluvia.dibujarSalpicaduras(r.ctx, noche, suelo, celdaLluvia, -Infinity, franja.arriba);
      lluvia.dibujarGotas(r.ctx, noche, suelo, celdaLluvia, -Infinity, franja.arriba);
    }

    // `vistaW`: con el zoom alejado entra MUCHO más mundo del que mide la
    // pantalla, y sin decírselo el tren queda fuera del recorte y no se dibuja.
    dibujarTrenTresCuartos(r, train, train.map.height, camX, vistaW, { noche: !gameState.esDeDia, corr: corrTren, enganches: enganchesTren });
    dibujarFogonazos(r, camX);
    dibujarMarcaDeSalto(r);
    dibujarMarcaTecho(r);

    /**
     * EN TRES CUARTOS, LO QUE ESTÁ MÁS ABAJO EN PANTALLA TAPA AL CABALLO: un
     * cactus entre vos y la cámara se pinta encima tuyo, y uno entre vos y el
     * tren, detrás. Es la misma regla del asalto: se dibuja por dónde tiene los
     * pies cada uno.
     */
    const delante = [];
    for (const ob of obstaculos) {
      const ox = obX(ob);
      if (ox < camX - 20 || ox > camX + vistaW + 20) continue;
      // (🔁 Por los cascos, `y + 7`, igual que el choque: con `y` un cactus parado entre el lomo y los cascos se
      // pintaba delante del caballo.)
      if (ob.y > y + 7) delante.push(ob);
      else dibujarObstaculo(r, ob, ox);
    }
    if (lloviendo) {
      lluvia.dibujarSalpicaduras(r.ctx, noche, suelo, celdaLluvia, franja.arriba, Infinity);
      lluvia.dibujarGotas(r.ctx, noche, suelo, celdaLluvia, franja.arriba, y + 7);
    }
    // 🎭 El de los caballos: detrás tuyo si va más lejos de la cámara, delante si va más cerca.
    const companeroAtras = companeroDeCaballos && companeroDeCaballos.y !== null && companeroDeCaballos.y < y;
    if (companeroAtras) dibujarCompanero(r);
    dibujarCaballo(r);
    if (companeroDeCaballos && !companeroAtras) dibujarCompanero(r);
    for (const ob of delante) dibujarObstaculo(r, ob, obX(ob));
    if (lloviendo) lluvia.dibujarGotas(r.ctx, noche, suelo, celdaLluvia, y + 7, Infinity);
    // ☁️ La nube de polvo en el aire, encima del caballo y con huecos; con el punto del dibujo que se ve (de lejos, el
    // doble). Con lluvia no hay: barro.
    if (estiloNuevo.activo && !hayTormenta) polvo.dibujarAire(r, suelo, !gameState.esDeDia, (CONFIG.estilo.punto / 4) * (z >= 0.75 ? 1 : 2));
    // 🆕 Los buitres (world/estiloNuevo/buitres.js): primero sus sombras, que oscurecen lo que haya abajo (la tierra,
    // el tren o el caballo: 🔁 pintadas en la tierra, el tren las tapaba), y arriba de todo los pájaros, en lo alto.
    // (⛈️ Con tormenta no vuelan.)
    if (estiloNuevo.activo && !hayTormenta) {
      const cielo = { t: scroll, camX, camY, vistaW, vistaH, dia: gameState.esDeDia, franja: [HORIZONTE_Y + 4, train.map.height - altoDelTecho() - 20] };
      dibujarSombrasDeBuitres(r.ctx, cielo);
      dibujarBuitres(r.ctx, cielo);
    }

    for (const b of balas) {
      /**
       * LA BALA SALE DE LA VENTANILLA. La de verdad —la que te pega— nace en la
       * vía (`dispararDesde`) y eso no se tocó; el dibujo la levanta hasta la
       * altura de la ventanilla y la va bajando según lo que avanzó hacia el
       * caballo, así que llega a la altura del pecho del jinete (8 px sobre
       * `y`) justo cuando pega.
       */
      const desdeY = train.map.height - 2;
      const avance = Math.max(0, Math.min(1, (b.y - desdeY) / Math.max(1, y - desdeY)));
      const alzada = alturaVentanilla() * (1 - avance) + 8 * avance;
      r.rect(b.x - 1, b.y - 1 - alzada, 3, 2, colors.bulletE);
    }

    r.ctx.restore();

    // ⛈️ Las gotas y el relámpago, delante de todo (menos del panel). El rayo cae en el cielo que asoma de lejos.
    if (estiloNuevo.activo && hayTormenta) lluvia.dibujarEnPantalla(r.ctx, r.width, r.height, !gameState.esDeDia, (HORIZONTE_Y - camY) * z);

    dibujarPanel(r);
  }

  /**
   * EL PAISAJE, EN TRES CUARTOS.
   *
   * 🔁 PRIMERO FUE UNA CÁMARA BAJA, a la altura del caballo, con el horizonte a
   * media pared del tren. Estaba mal *(Santi: "tiene que ser 3/4")*: con la
   * cámara alta de tres cuartos el suelo llena la pantalla, arriba del tren
   * sigue el desierto, y el horizonte queda afuera de cuadro — como la imagen
   * de referencia que pasó.
   *
   * EL CIELO SÓLO DE LEJOS *(elegido por Santi)*. Mientras galopás lejos del
   * tren y el zoom está abierto, arriba de todo asoma una franja de cielo con
   * montañas (`cieloDeLejos`), y se va yendo a medida que te acercás. Es lo que
   * queda de *"que se pueda ver el cielo y las montañas a lo lejos"* sin romper
   * la vista de tres cuartos donde se juega.
   *
   * Tres capas:
   *  1. **El suelo, sus adornos y la vía**, dentro del zoom. Los adornos se
   *     mueven con el SUELO, igual que los obstáculos.
   *  2. **El cielo y las montañas**, en coordenadas de PANTALLA: están
   *     lejísimos, el zoom no los achica. Tapan lo que haya del suelo arriba de
   *     la franja.
   *  3. **El borde de adelante del campo y las rayas de velocidad**.
   *
   * Es todo dibujo: dónde está la vía, cuánto campo hay y a qué distancia se
   * salta no cambió un píxel.
   */
  function dibujarAfuera(r, camX, z, camY, vistaW, vistaH) {
    const base = train.map.height;
    const dia = gameState.esDeDia;
    const C = colors.cielo;
    const tinte = (hex) => (dia ? hex : escalarColor(hex, 0.32));
    r.clear(dia ? colors.desiertoDia : colors.desiertoNoche);

    // 🆕 En el estilo nuevo, primero el horizonte (world/estiloNuevo/horizonte.js): el cielo y las montañas en silueta,
    // de arriba de la pantalla hasta la línea del horizonte. El campo va encima: arriba de la línea es transparente,
    // salvo lo que se para en el desierto de allá (las mesetas y los cardones), que así queda delante de las montañas.
    if (estiloNuevo.activo) {
      dibujarHorizonteNuevo(r.ctx, { hy: (HORIZONTE_Y - camY) * z, ancho: r.width, avance: camX + suelo, dia, tormenta: hayTormenta });
    }

    // --- 1. El suelo y la vía ---
    r.ctx.save();
    r.ctx.scale(z, z);
    // 🆕 En el estilo nuevo, el campo de la grilla: la tierra del asalto con las cosas del campo abierto y la vía
    // nueva, todo en una pieza que corre con el suelo (world/estiloNuevo/suelo.js).
    // (Los saguaros de allá, entre el horizonte y el tren.)
    if (estiloNuevo.activo) dibujarCampo(r.ctx, camX, camY, vistaW, vistaH, suelo, !dia, base, [HORIZONTE_Y + 4, base - altoDelTecho() - 20], HORIZONTE_Y, hayTormenta);
    else {
      r.ctx.translate(-camX, -camY);
      dibujarAdornos(r, camX, camY, vistaW, vistaH, base, tinte);
      dibujarVia(r, camX, vistaW, base, tinte);
    }
    r.ctx.restore();


    /**
     * --- 2. El cielo de lejos, en pantalla ---
     *
     * 🔁 El dibujo se mudó a `world/horizonte.js` para que **la huida use este
     * mismo cielo** y no uno parecido: las dos escenas pasan en el mismo
     * desierto. Acá no cambió un píxel; lo único que sigue siendo del galope es
     * cuánta franja se ve (`cieloDeLejos`, que depende del zoom) y que las
     * cordilleras se corren con lo que avanzaste SOBRE EL SUELO (`camX + suelo`)
     * y no contra el tren.
     */
    // (En el estilo nuevo ya se dibujó, antes del campo.)
    if (!estiloNuevo.activo) dibujarHorizonte(r, {
      hy: cieloDeLejos(z),
      avance: camX + suelo,
      dia,
      C,
      tinte,
      altoMax: CIELO_LEJOS,
      tormenta: hayTormenta,
      cielo: hayTormenta ? [C.tormentaArriba, C.tormentaHorizonte]
        : dia ? [colors.puebloCielo, colors.puebloCieloHorizonte]
          : [C.nocheArriba, C.nocheHorizonte],
    });

    // --- 3. El campo por donde galopás ---
    r.ctx.save();
    r.ctx.scale(z, z);
    r.ctx.translate(0, -camY);
    const P = CONFIG.parallax;
    const campoAbajo = base + A.carrilLejos;

    /**
     * EL BORDE DE ADELANTE DEL CAMPO: matas bajas que pasan rápido, justo afuera
     * de donde se galopa. Marcan el tope sin dibujar ninguna pared.
     */
    // (🆕 En el estilo nuevo no van: son franjas del dibujo viejo, y las rayas de velocidad también.)
    if (estiloNuevo.activo) { r.ctx.restore(); return; }
    drawParallax(r, P.capas.map((c, i) => ({
      ...c, v: c.v * P.velocidad, y: campoAbajo + 2 + i * 5,
    })), scroll, vistaW);

    drawSpeedLines(r, scroll, vistaW, {
      ...P.rayas, velocidad: P.rayas.velocidad * P.velocidad,
      desde: base + A.carrilCerca, hasta: campoAbajo - 4,
    });

    r.ctx.restore();
  }

  /**
   * CUÁNTOS PX DE CIELO SE VEN ARRIBA DE LA PANTALLA con este zoom: `CIELO_LEJOS`
   * con el zoom del todo abierto, y cero a partir de 0,75 (a mitad de camino
   * del acercamiento). La cámara baja lo mismo (ver `render`), así que el
   * cielo no le tapa nada al tren: le hace lugar.
   */
  function cieloDeLejos(z) {
    const t = Math.max(0, Math.min(1, (0.75 - z) / (0.75 - A.zoomLejos)));
    return Math.round((estiloNuevo.activo ? CIELO_LEJOS_NUEVO : CIELO_LEJOS) * t);
  }

  /**
   * LO QUE ADORNA EL SUELO: pasto, piedritas y manchas en el campo, y del otro
   * lado del tren también matas y cactus. No chocan con nada.
   *
   * Se siembran en una grilla de celdas sobre el SUELO (`x + suelo`), una cosa
   * como mucho por celda y en un lugar revuelto dentro de ella: así el desierto
   * no es un color liso y tampoco marcha en filas. No se guarda ninguna lista —
   * la celda decide sola qué tiene, siempre lo mismo.
   *
   * ADELANTE SON CHIQUITOS A PROPÓSITO: el campo ya tiene sus obstáculos de
   * verdad, y un adorno del tamaño de una piedra que frena sería una trampa.
   * Del otro lado del tren no se puede ir, así que ahí sí puede haber matas.
   */
  /**
   * 🔁 LO QUE ADORNA EL SUELO, con el dibujo nuevo (etapa 5). Eran tres o cuatro
   * rectángulos de unidades enteras por cosa; ahora cada una es una pieza
   * guardada (`world/desierto.js`) y —lo más importante— es LA MISMA SIEMBRA que
   * usa el asalto a los costados del tren, así el afuera es el mismo lugar en
   * las dos escenas y no dos que se parecen.
   */
  function dibujarAdornos(r, camX, camY, vistaW, vistaH, base, tinte) {
    const fondoDelTren = base - altoDelTecho() - 20;
    sembrarDesierto(r, {
      x0: camX, y0: camY, x1: camX + vistaW, y1: camY + vistaH,
      desplaza: suelo,
      noche: !gameState.esDeDia,
      colores: colors.cielo,
      // Donde está el tren y la vía no va nada: los taparía o se les montaría.
      saltar: (wx, wy) => wy > fondoDelTren && wy < base + 12,
      // Y las matas y los cactus, SÓLO del otro lado del tren: en el campo por
      // donde galopás se confundirían con los obstáculos de verdad.
      grandes: (wx, wy) => wy <= fondoDelTren,
    });
  }

  /**
   * LA VÍA, EN TRES CUARTOS: la franja de balasto que asoma adelante del tren,
   * los durmientes vistos desde arriba y los dos rieles — el de este lado, bajo
   * las ruedas, y el de allá, que el tren tapa y sólo se ve por los enganches.
   *
   * Los durmientes se mueven con el SUELO, a 90 px/s: 1,5 px por cuadro, lejos
   * del efecto rueda de carreta que obligó a usar rayas en la vista vieja.
   */
  function dibujarVia(r, camX, vistaW, base, tinte) {
    const C = colors.cielo;
    /**
     * La franja termina en `base + 3` y no más abajo: el caballo galopa desde
     * `base + 8` con los cascos en `y + 7`, así que pegado al tren pisa tierra.
     * Con el balasto hasta `base + 8` se veía galopando encima de la vía.
     */
    r.rect(camX, base - 9, vistaW, 12, tinte(C.balasto));
    r.rect(camX, base + 3, vistaW, 1, tinte(escalarColor(C.balasto, 0.75)));
    const paso = 9;
    for (let n = Math.floor((camX + suelo) / paso); n * paso - suelo < camX + vistaW; n++) {
      const dx = n * paso - suelo;
      r.rect(dx, base - 8, 4, 10, tinte(C.durmiente));
      r.rect(dx + 6, base - 4 + (n % 3) * 2, 1, 1, tinte(C.grava));
    }
    r.rect(camX, base - 6, vistaW, 1, tinte(C.riel));
    r.rect(camX, base - 1, vistaW, 1, tinte(C.riel));
    r.rect(camX, base, vistaW, 1, tinte(C.rielSombra));
  }

  /** El fogonazo en la ventanilla: es el aviso de que ese vagón va a tirar. */
  function dibujarFogonazos(r, camX) {
    for (const t of tiradores) {
      if (t.fogonazo <= 0) continue;
      const vagon = train.wagons[t.wagon];
      if (!vagon) continue;
      const px = Math.max(vagon.x + 8, Math.min(vagon.x + vagon.width - 8, x)) + corrTren(vagon.x);
      const base = train.map.height;
      const parpadeo = Math.floor(scroll * 22) % 2 === 0;
      // A la altura de las ventanillas del vagón (world/trenTresCuartos.js).
      if (parpadeo) {
        const vy = base - alturaVentanilla();
        r.rect(px - 4, vy - 7, 9, 14, '#ffd08a');
        r.text('!', px, vy - 16, colors.enemyAlert);
      }
    }
  }

  /**
   * Los cuatro del desierto. Todos miden lo mismo para el choque
   * (`obstaculoRadio`); lo que cambia es la silueta, para que el campo no se
   * lea como el mismo objeto repetido cien veces.
   *
   * Cada uno lleva su sombra en el suelo antes que nada: es lo que los despega
   * de la arena y lo que hace legible a qué altura del campo está cada cosa
   * cuando el zoom está lejos y todo se ve chiquito.
   */
  function dibujarObstaculo(r, ob, ox) {
    // 🆕 En el estilo nuevo, los dibujados a mano en la grilla (world/estiloNuevo/obstaculos.js).
    if (estiloNuevo.activo && tieneObstaculoNuevo(ob.tipo)) return dibujarObstaculoNuevo(r.ctx, ob, ox, !gameState.esDeDia, hayTormenta);
    // El dibujo vive en world/obstaculosDesierto.js: la huida usa el mismo.
    dibujarObstaculoDesierto(r, ob, ox, radioDe(ob), !gameState.esDeDia);
  }

  /**
   * La marca del enganche, y ES LA INTERFAZ DE LA HABILIDAD.
   *
   * Muestra dos cosas distintas: la franja entera donde el salto es válido, y
   * **la zona del medio donde sale limpio**. Sin ver esa zona, clavar el salto
   * sería adivinar, y una habilidad que no se ve no se puede entrenar.
   */
  function dibujarMarcaDeSalto(r) {
    if (terminado) return;
    // (📦 La del portón de un cerrado es igual: ver `portonBajoElCaballo`.)
    const p = plataformaBajoElCaballo(), P = p ? null : portonBajoElCaballo();
    if (!p && !P) return;

    const px = p ? plataformas[p] + corrTren(plataformas[p]) : centroPorton(P) + corrTren(centroPorton(P));
    const base = train.map.height;
    const ancho = (p ? columnasDeSalto(p) : 3) * size / 2 + caballo.saltoTolerancia;
    const cerca = distanciaAlTren() <= caballo.saltoDistancia;

    // La franja válida, apagada.
    r.rect(px - ancho, base + 3, ancho * 2, 1, cerca ? '#6b5a44' : '#3a2f26');
    // Y la zona limpia, encendida.
    const c = cerca ? colors.doorGlow : colors.textDim;
    r.rect(px - caballo.saltoPreciso, base + 2, caballo.saltoPreciso * 2, 3, c);

    /**
     * La flecha va DEBAJO DE LOS CASCOS, no a una altura fija. Desde arriba
     * `base + 15` quedaba libre; de costado el jinete llega hasta ahí y la
     * flecha le quedaba pintada encima del cuerpo.
     */
    if (cerca) {
      const enElCentro = Math.abs(x - px) <= caballo.saltoPreciso;
      const fy = Math.max(base + 15, y + 17);
      if (enElCentro && Math.floor(scroll * 10) % 2 === 0) {
        r.text('▲', px, fy, colors.bagLoot);
      } else if (!enElCentro) {
        r.text('▲', px, fy, colors.textDim);
      }
    }
  }

  /**
   * Cuando no hay enganche al lado pero sí un vagón CON TECHO, avisa que se
   * puede subir por arriba. Al lado del ganado no aparece nada: ese vagón no
   * tiene techo, y que la marca no exista es la forma de decirlo sin texto.
   */
  function dibujarMarcaTecho(r) {
    if (terminado || barra || plataformaBajoElCaballo() || portonBajoElCaballo()) return;
    const vagon = vagonAlLado();
    if (!vagon || !vagon.tieneTecho) return;

    const cerca = distanciaAlTren() <= caballo.saltoDistancia;
    const base = train.map.height;
    r.rect(vagon.x + 4 + corrTren(vagon.x), base + 3, vagon.width - 8, 1, cerca ? colors.doorGlow : '#3a2f26');

    // Debajo de los cascos, por lo mismo que la flecha del enganche.
    if (cerca && Math.floor(scroll * 10) % 2 === 0) {
      r.text('▲ TECHO', x, Math.max(base + 15, y + 17), colors.bagLoot);
    }
  }

  function dibujarCaballo(r) {
    /**
     * El esfuerzo sale de la velocidad ABSOLUTA del animal, no de `vel` (que es
     * la diferencia contra el tren y puede ser 0 mientras el caballo corre a
     * 90 px/s). Si se leyera de `vel`, el Mustang al trote —que empata con el
     * tren— se dibujaría como si estuviera parado.
     */
    const velAbsoluta = Math.abs(vel + A.trenVelocidad);
    const esfuerzo = Math.min(1, velAbsoluta / caballo.sprintSpeed);

    /**
     * LA ZANCADA QUE SE VE ES LA MISMA QUE SE OYE *(Santi: "que sus patas se
     * muevan más reales ('tucutún-tucutún-tucutún')")*.
     *
     * Antes las patas iban con su propio seno parejo y el sonido con su propio
     * reloj: el ojo contaba una cosa y el oído otra. Ahora el dibujo lee el
     * reloj del sonido (`faseDeZancada`, lo que falta para la próxima zancada en
     * `updateCascos`), así que cada pata apoya en el instante en que suena su
     * golpe. El lomo baja con las pisadas y sube en el momento en el aire.
     */
    const zancada = faseDeZancada();
    const trote = zancada
      ? Math.round(Math.cos((zancada.t / zancada.T - 0.15) * Math.PI * 2) * (0.4 + esfuerzo * 0.8))
      : 0;

    /**
     * EL JINETE AMORTIGUA *(Santi: "se debería mejorar como reacciona el
     * personaje ante la inclinación y movimientos del caballo")*. Antes iba
     * soldado al lomo: subía y bajaba EXACTAMENTE lo mismo que el animal, y
     * por eso se leía como una calcomanía pegada.
     *
     * Sale de la MISMA zancada que el trote, pero con la mitad de amplitud y
     * un décimo de vuelta más tarde: las piernas y la cintura se comen parte
     * del rebote y lo devuelven con retraso. No hace falta guardar nada de un
     * cuadro al otro — el retraso es un corrimiento de fase.
     */
    const rebote = zancada
      ? Math.cos((zancada.t / zancada.T - 0.25) * Math.PI * 2) * (0.4 + esfuerzo * 0.8) * 0.5
      : 0;

    // El polvo va detrás del caballo: se dibuja antes que él.
    dibujarPolvo(r);

    /**
     * EL SALTO: el caballo sigue abajo sin jinete, y el jinete sube en arco
     * hasta donde cae — la chapa del enganche o la tapa del techo del vagón, a
     * la altura que tienen dibujadas (la góndola es más baja).
     */
    if (terminado) {
      const t = 1 - saltando / 0.4;
      const suelto = dibujarAnimal(r, x, y, zancada, 0, esfuerzo, 0, caballo.id, !gameState.esDeDia);
      dibujarSilla(r, suelto);
      const desde = y - 6;
      const hasta = train.map.height
        - (techoDestino ? alturaDeAterrizaje(vagonAlLado()) : ALTO_DEL_ENGANCHE);
      const arco = desde + t * (hasta - desde) - Math.sin(t * Math.PI) * 14;
      // (Las botas salen de donde las tenía montado, 2 más abajo del arco: así no pega un salto al empezar.)
      if (!dibujarSaltando(r, x, arco + 2, suelto)) dibujarJinete(r, x, arco, 0, 1.2);
      return;
    }

    // Parpadea mientras sos invulnerable, igual que en el asalto.
    if (invuln > 0 && Math.floor(invuln * 20) % 2 === 0) return;

    // La sombra se estira en la dirección en que corre: está en el suelo, así
    // que no se inclina con el animal, pero sí sigue su rumbo.
    r.ctx.save();
    r.ctx.globalAlpha = 0.25;
    r.ctx.fillStyle = '#000';
    r.ctx.beginPath();
    r.ctx.ellipse(Math.round(x), Math.round(y + 7), 12, 2.5, rumbo * 0.5, 0, Math.PI * 2);
    r.ctx.fill();
    r.ctx.restore();

    /**
     * EL CABALLO APUNTA A DONDE VA — pedido de Santi, y es lo que hace que la
     * diagonal se lea como una diagonal y no como "el mismo caballo pero más
     * abajo".
     *
     * 🔁 PRIMERO SE ROTABA EL DIBUJO DE PERFIL, y no alcanzaba *(Santi: "al
     * mover al caballo con las teclas W o S, el caballo no parece que se dirige
     * hacia las vías o hacia abajo [...] es como que no gira la dirección en la
     * que corre, sino como que se mueve arriba o abajo")*. Un perfil inclinado
     * se lee como un caballo subiendo una loma; y como la cámara sigue al tren,
     * en pantalla casi no avanza a la derecha, así que parecía deslizarse.
     *
     * AHORA CAMBIA DE POSE (`poseDelCaballo`, nueve: primero cinco elegidas por
     * Santi sobre tres, después subidas): hacia las vías se lo ve alejarse, con
     * más lomo y la cabeza lejos; hacia abajo viene hacia la cámara, de frente.
     * La rotación queda, más suave, para que el paso de una pose a otra no sea
     * un salto. `rumbo` viene con la inercia de las riendas ya aplicada (ver
     * `actualizarRumbo`), así que el giro que se ve ES el retraso del animal.
     */
    const pose = poseDelCaballo();
    /**
     * Se inclina sobre los cascos, y POCO: el giro lo cuenta la pose; la
     * inclinación sólo suaviza el cambio entre una y otra.
     *
     * 🔻 BAJÓ DEL 30% AL 14% (etapa 5b). Ahora el cuerpo del caballo YA SE
     * LADEA solo dentro de la pose (`ladea`, en caballo.js), y las dos
     * inclinaciones se sumaban: el animal salía escorado como si estuviera por
     * caerse para un costado.
     */
    r.ctx.save();
    r.ctx.translate(x, y + 6);
    // (En el estilo nuevo no se inclina: girar los puntos los deshace y se ve borroso. El giro lo cuenta la pose.)
    if (!estiloNuevo.activo) r.ctx.rotate(rumbo * 0.14);
    r.ctx.translate(-x, -(y + 6));

    /**
     * EL CABALLO DICE DÓNDE SENTARSE Y DE DÓNDE AGARRARSE. La montura no está
     * en el medio del animal —va atrás de la cruz, como las de verdad— y el
     * bocado se corre con la pose, así que las dos cosas las calcula el dibujo
     * del caballo y el jinete las recibe. Antes eran dos números sueltos acá,
     * y cada vez que se tocaba el caballo había que acordarse de tocarlos.
     */
    const montura = dibujarAnimal(r, x, y, zancada, trote, esfuerzo, pose, caballo.id, !gameState.esDeDia);
    // A la carrera el jinete se echa hacia adelante: más cuanto más le pide.
    // Se sienta con SU rebote, no con el del lomo (ver `rebote`, más arriba).
    // Y se sienta DONDE DICE EL CABALLO: la altura del lomo cambia con la
    // dirección, y con un número fijo quedaba hundido 2,5 al ir de frente.
    dibujarJinete(r, montura.asiento.x, montura.asiento.y + rebote, pose, esfuerzo * 2, {}, montura);
    // Y la cabeza del caballo, si viene hacia la cámara: va delante del jinete.
    montura.adelante();

    r.ctx.restore();

    if (exposicion > 0 && !visto) {
      r.circle(x, y - 4, 12 + exposicion * 8, colors.enemySus, 0.15 + exposicion * 0.3);
      r.rect(x - 10, y - 26, 20, 2, '#241c18');
      r.rect(x - 10, y - 26, 20 * exposicion, 2, colors.enemySus);
    }
    if (visto) r.circle(x, y - 4, 18, colors.enemyAlert, 0.25);
  }

  /**
   * EN QUÉ PUNTO DE LA ZANCADA VA EL CABALLO: `t` segundos desde que empezó la
   * zancada que está sonando, sobre `T` que dura. `null` si está parado (no
   * suena ningún casco, y las patas van derechas).
   */
  /**
   * 🎭 EL DE LOS CABALLOS, CADA CUADRO: va hacia su lugar (un poco detrás tuyo) con un poco de retraso, como un caballo
   * que te sigue, con la misma pose que el tuyo. Se dibuja con lo que ya hay: el caballo del galope y el jinete de la
   * ley con su ropa (`detalles: 'banda'`).
   */
  /** 🎭 Va hacia su lugar, un poco detrás tuyo, con retraso: como un caballo que te sigue. */
  function moverCompanero(dt) {
    const c = companeroDeCaballos;
    if (!c) return;
    if (c.x === null) { c.x = x + DETRAS.x; c.y = y + DETRAS.y; return; }
    const k = Math.min(1, dt * 5);
    c.x += (x + DETRAS.x - c.x) * k;
    c.y += (y + DETRAS.y - c.y) * k;
  }

  function dibujarCompanero(r) {
    const c = companeroDeCaballos;
    if (c.x === null) moverCompanero(0);
    const velAbsoluta = Math.abs(vel + A.trenVelocidad);
    const esfuerzo = Math.min(1, velAbsoluta / caballo.sprintSpeed);
    const z = faseDeZancada();
    // (Medio paso corrido del tuyo: dos caballos que pisan juntos se ven como uno solo.)
    const zancada = z ? { t: (z.t + z.T / 2) % z.T, T: z.T } : null;
    const trote = zancada ? Math.round(Math.cos((zancada.t / zancada.T - 0.15) * Math.PI * 2) * (0.4 + esfuerzo * 0.8)) : 0;
    const rebote = zancada ? Math.cos((zancada.t / zancada.T - 0.25) * Math.PI * 2) * (0.4 + esfuerzo * 0.8) * 0.5 : 0;
    const pose = poseAnterior;
    r.ctx.save();
    r.ctx.globalAlpha = 0.25;
    r.ctx.fillStyle = '#000';
    r.ctx.beginPath();
    r.ctx.ellipse(Math.round(c.x), Math.round(c.y + 7), 12, 2.5, rumbo * 0.5, 0, Math.PI * 2);
    r.ctx.fill();
    r.ctx.restore();
    const montura = dibujarAnimal(r, c.x, c.y, zancada, trote, esfuerzo, pose, PELAJE_BANDA[c.id] || null, !gameState.esDeDia);
    dibujarJinete(r, montura.asiento.x, montura.asiento.y + rebote, pose, esfuerzo * 2, { detalles: 'banda', aspecto: MIEMBRO[c.id].aspecto, ent: c }, montura);
    montura.adelante();
  }

  function faseDeZancada() {
    if (!zancadaIntervalo || Math.abs(velCaballoActual || 0) < 2) return null;
    return { t: Math.max(0, zancadaIntervalo - cascoTimer), T: zancadaIntervalo };
  }

  /**
   * QUÉ POSE LE TOCA AL CABALLO según su rumbo: de -4 (de lleno hacia las vías)
   * a 4 (de lleno hacia abajo), y 0 de perfil — nueve en total.
   *
   * 🔺 ERAN CINCO *(Santi: "podrías cambiarlo a 8 pasos?", aclarado como más
   * poses en el mismo giro)*. Ocho justas no dejan una pose de perfil al medio,
   * así que son cuatro por lado más el perfil. El rumbo máximo es ±0,73 rad
   * (`actualizarRumbo`) y se corta en cuatro tramos iguales de ~10° cada uno.
   * Como el rumbo PERSIGUE a la tecla, las poses pasan de a una.
   */
  /**
   * 🐛 Y CADA POSE SE QUEDA HASTA QUE EL RUMBO SE PASA BIEN DE LA RAYA *(Santi:
   * "es como un tema de sensibilidad en las teclas W y S, hay veces que el
   * caballo no cambia de dirección pero el personaje sí")*.
   *
   * Con el redondeo pelado, un rumbo que queda justo en el borde entre dos
   * poses PARPADEA. Y no es raro que quede ahí: pasa cada vez que das toques
   * cortos para corregir la línea, que es como se juega de verdad. Medido con
   * toques de 7 cuadros: **24 cambios de dirección, 23 de ellos marcha atrás** —
   * el caballo iba y volvía entre perfil y tres cuartos cada pocos cuadros.
   *
   * La solución es una zona muerta: para pasar a la pose siguiente hay que
   * pasarse `MARGEN` de la mitad, y para volver hay que quedarse `MARGEN` corto.
   * Mientras el rumbo no salga de esa zona, la pose es la de antes.
   */
  let poseAnterior = 0;
  function poseDelCaballo() {
    const tramo = 0.73 / 4;
    const crudo = Math.abs(rumbo) / tramo;
    const signo = Math.sign(rumbo);
    // Cruzar el perfil es cambiar de lado: ahí no hay nada que sostener.
    let paso = signo && signo === Math.sign(poseAnterior) ? Math.abs(poseAnterior) : Math.round(crudo);
    while (paso < 4 && crudo > paso + 0.5 + MARGEN_POSE) paso++;
    while (paso > 0 && crudo < paso - 0.5 - MARGEN_POSE) paso--;
    poseAnterior = signo * Math.min(4, paso);
    return poseAnterior;
  }

  /**
   * LA NUBE DE POLVO. El cómo vive en world/polvoDeCascos.js desde que la
   * huida lo usa también; acá queda sólo cuándo pisa cada casco.
   */
  function sembrarPolvo(velocidad) {
    if (velocidad < 40 || terminado) return;
    polvo.sembrar({
      x, y, suelo, rumbo,
      fuerza: Math.min(1, velocidad / caballo.sprintSpeed),
      // ⛈️ Con tormenta, barro en vez de polvo.
      barro: hayTormenta,
      // Dónde cae cada casco, respecto del centro del caballo.
      pisadas: [[GOLPES.traseraAlla, -8], [GOLPES.traseraAca, -6], [GOLPES.delanteraAca, 6]],
    });
  }

  function actualizarPolvo(dt) {
    polvo.actualizar(dt, suelo);
  }

  function dibujarPolvo(r) {
    polvo.dibujar(r, suelo, !gameState.esDeDia);
  }

  /**
   * LA HUD SE MUDÓ ABAJO, Y POR EL MOTIVO CONTRARIO AL DE LA VEZ PASADA.
   *
   * Esta misma función tenía escrito que las teclas iban ARRIBA porque *"abajo
   * es POR DONDE GALOPÁS"*: con el carril viejo de 38 px pegado al borde
   * inferior, cualquier texto ahí se leía como parte del piso. Era correcto
   * entonces.
   *
   * 🐛 CON EL DESIERTO NUEVO SE DIO VUELTA, y esto tapaba justo lo que la
   * vuelta venía a mostrar: **arriba es donde está el tren**, o sea la única
   * cosa que necesitás ver mientras te acercás. Medido: con el zoom lejano la
   * cola se dibujaba correctamente en x=310 y NO SE VEÍA — los 90 px de panel
   * la tapaban entera. "El jugador ve el tren a lo lejos" fallaba por
   * maquetación, no por geometría.
   *
   * Arriba queda SÓLO EL RELOJ, que es el dato que hay que poder mirar sin
   * dejar de mirar el tren. Todo lo demás baja al borde de abajo, que ahora es
   * fondo lejano y no el piso por el que galopás.
   */
  function dibujarPanel(r) {
    const centro = r.width / 2;
    const base = r.height;

    const urgente = reloj <= 6;
    r.text(T.ride.reloj(Math.max(0, Math.ceil(reloj))), centro, 9,
      urgente ? colors.enemyAlert : colors.textDim);

    /**
     * EL AGUANTE VA ARRIBA A LA IZQUIERDA, y esa esquina se eligió mirando la
     * escena, no por gusto. Con el zoom lejano la pantalla se reparte así:
     *
     *   y 0-20    libre
     *   y 20-84   el tren (y sólo de x≈310 para la derecha)
     *   y 87-216  el desierto, o sea por donde galopás
     *
     * O sea que la ÚNICA zona que no tapa ni al tren ni al caballo es la franja
     * de arriba, y dentro de ella la mitad izquierda —porque el tren aparece
     * por la derecha—. Cualquier cosa anclada abajo se le monta encima al
     * caballo, que es lo que pasaba con la versión anterior.
     */
    const ancho = 60;
    const bx = 6;
    const yBarra = 6;
    r.rect(bx, yBarra, ancho, 5, '#241c18');
    r.rect(bx, yBarra, ancho * (aguante / caballo.aguanteMax), 5,
      aguante > 25 ? colors.doorGlow : colors.enemyAlert);
    r.text(caballo.short, bx + ancho + 5, yBarra + 4, colors.textDim, 'left');

    // Vida: sólo aparece si te dieron. Si nunca te tocaron, no hay por qué
    // ocupar pantalla recordándote que estás sano.
    // 🔁 Una barra roja, como la del asalto: la vida ya no son 4 puntos, son 100.
    if (vida < CONFIG.player.health) {
      r.rect(bx, yBarra + 10, ancho, 4, '#241c18');
      r.rect(bx, yBarra + 10, ancho * (vida / CONFIG.player.health), 4, colors.enemyAlert);
    }

    // Lo del tren se lee una vez y no vuelve a mirarse: al borde de abajo, que
    // es fondo lejano y queda por detrás del caballo, no encima.
    r.text(`${tipoTren.short} · ${T.boarding.escort} ${dificultad.short}`,
      centro, base - 7, dificultad.color);

    if (barra) dibujarBarra(r, centro);
    else if (aviso) r.text(aviso.texto, centro, 22, aviso.color);
    else if (visto) r.text(T.ride.alarmaAviso, centro, 22, colors.enemyAlert);

    /**
     * Las teclas duran lo que dura la persecución en vez de un tiempo fijo: el
     * cartel se va solo cuando alcanzás la cola, que es exactamente cuando
     * dejás de necesitarlo y empezás a necesitar la pantalla. Van arriba y al
     * centro porque justo mientras se muestran el tren todavía está chiquito y
     * arrinconado a la derecha: cuando el tren crece y ocupa esa franja, este
     * cartel ya se fue.
     */
    if ((!alcanzada || scroll < 7) && !terminado && !barra) {
      r.text(T.ride.keys, centro, 36, colors.bagLoot);
      r.text(T.ride.help, centro, 47, colors.textDim);
    }
  }

  /**
   * LA BARRA DEL SALTO AL TECHO.
   *
   * Rojo en las dos puntas, amarillo, y verde en el medio. Que el verde esté
   * al centro y no en una punta importa: pasarse y quedarse corto tienen que
   * costar lo mismo, si no la barra se juega esperando el borde.
   *
   * Va grande y en el medio de la pantalla a propósito. Es el único momento
   * del juego que se detiene a pedirte una sola cosa.
   */
  function dibujarBarra(r, centro) {
    const ancho = 140;
    const alto = 9;
    const bx = centro - ancho / 2;
    const by = 150;
    const { verde, amarillo } = zonasDeLaBarra();

    r.text(T.ride.barraAyuda, centro, by - 14, colors.text);

    // Rojo de fondo (las dos puntas), y encima las zonas buenas.
    r.rect(bx, by, ancho, alto, '#7a2f26');
    r.rect(bx + ancho * (0.5 - amarillo), by, ancho * amarillo * 2, alto, '#b08a34');
    r.rect(bx + ancho * (0.5 - verde), by, ancho * verde * 2, alto, colors.doorGlow);

    // El puntero.
    const px = bx + ancho * barra.t;
    r.rect(px - 1, by - 4, 3, alto + 8, colors.text);
  }

  return { enter, exit, update, render };
}

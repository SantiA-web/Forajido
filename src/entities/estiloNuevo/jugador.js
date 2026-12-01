/**
 * 🎨 ESTILO NUEVO · P2 — EL JUGADOR, DIBUJADO A MANO.
 *
 * Cada vista es un mapa de puntos escrito a mano (ver abajo): cabeza, torso y
 * piernas por separado, como un muñeco de papel. Nada se gira ni se estira:
 * las piezas sólo se apilan en puntos enteros, así un ojo, una mano o un caño
 * no pueden quedar corridos. Sin ojos ni nariz *(Santi: "la C se siente hecho
 * a posta esa simpleza"; "eliminaría los ojos y la nariz")*.
 *
 * Las ocho direcciones salen de cinco vistas (costado, tres cuartos de frente,
 * de frente, tres cuartos de espaldas, de espaldas); las de la izquierda son
 * las mismas en espejo.
 *
 * EL BRAZO DEL ARMA es lo único que se calcula: una línea de puntos enteros
 * (Bresenham, como la trazaría un dibujante) desde el hombro hacia donde
 * apuntás, con la mano y el arma en la punta. Va siempre del lado derecho del
 * dibujo y nunca cruza el cuerpo. La boca del caño se devuelve para el
 * fogonazo.
 *
 * Mide 27 puntos de alto (20 unidades del mundo), justo su caja: la cabeza
 * con el sombrero 8, el torso 9 y las piernas 10 *(Santi: "el personaje se ve
 * muy grande"; eligió esas medidas)*. 🔁 Antes medía 32 (24 unidades).
 *
 * 🔁 REDIBUJADO *(Santi: "tiene la espalda y las piernas demasiado anchas, el
 * sombrero es muy pequeño y no se entiende cuando está en las direcciones
 * diagonales. Además, ese pie oscuro también queda muy feo")*: el cuerpo pasó
 * de 10-11 puntos de ancho a 7 (más el brazo), cada pierna de 3 a 2; el
 * sombrero tiene la copa de 3 filas y el ala de 15; en las diagonales la cara,
 * el pelo, el chaleco y los pies se corren hacia donde mira; y la pierna de
 * allá es un escalón más oscura que la de acá, no casi negra, con botas
 * marrones.
 *
 * 🔁 EL ALA DEL SOMBRERO *(Santi: "hay que arreglar el ala del sombrero en casi
 * todas las direcciones")*: la cámara mira desde arriba, así que el ala se ve
 * como un óvalo en todas las vistas: 11 puntos detrás de la copa, 15 en el
 * medio y 11 en el borde de adelante (oscuro, la sombra del ala). Antes era
 * una tabla recta de 13-15-13 con las puntas oscuras y se leía como un
 * escalón. Los colores son
 * índices de la paleta (engine/paleta.js) y la luz llega pareja, la del punto
 * donde está parado (engine/luz.js).
 */
import { iluminar } from '../../engine/luz.js';
import { sombrear, RGB, PALETA } from '../../engine/paleta.js';

// ------------------------------------------------------------- los colores
/** Cada letra de los mapas, a su color de la paleta. */
/**
 * 🔁 VUELTA 7 *(Santi, de la maqueta: "me encantan los detalles, quedan
 * fantásticos")*: la luz viene siempre de arriba a la izquierda y cada
 * material tiene su luz, su base y su sombra.
 */
const COLORES = {
  h: 6, H: 5, k: 4, K: 3, x: 1, b: 32, l: 25,       // el sombrero: luz, base, sombra, honda; la cinta y su adorno de plata
  P: 12, p: 11, q: 47, B: 47, n: 13,                 // la piel (bajo el ala, en sombra), la barba
  S: 10, R: 9, r: 8, z: 39,                          // el pañuelo
  U: 34, V: 33, v: 32, w: 1, y: 5,                   // el chaleco de cuero y sus botones
  L: 16, C: 15, c: 14, s: 2,                         // la camisa (L el puño, al sol)
  W: 3, G: 28,                                       // el cinto y la hebilla (las balas son `y`)
  I: 20, T: 19, t: 41,                               // el pantalón de lona: luz, base, sombra
  Q: 6, O: 5, o: 4,                                  // las botas (Q la luz); la suela es `K`
  F: 4, f: 3,                                        // la funda
  N: 10, Z: 9, X: 8, e: 17, E: 16, i: 15,            // la manta enrollada: la lana roja (luz, base, sombra) y sus rayas claras
  J: 6, M: 5, m: 4, g: 3, Y: 45,                     // el morral de cuero: luz, base, sombra, la tira y la hebilla
};

// ------------------------------------------------------------------ mapas
/** Un mapa de texto: cada fila desde `y`; el punto es vacío. */
const mapa = (y, filas) => ({ y, filas });

/**
 * LAS VISTAS. `cabeza` (sombrero, cara y pañuelo), `torso` (con el brazo
 * libre), `hombro` (de dónde sale el brazo del arma) y `piernas`: quieto,
 * cuatro cuadros de correr (A paso, B pasa, C el otro paso, D pasa) y
 * agachado (dos cuadros).
 */
const VISTAS = {
  lado: {
    // 🔁 Con cuello *(Santi: "se ve mucho peor que un guardia o un pasajero porque no tiene
    // cuello"; eligió la C y "revisá las otras vistas")*: el sombrero un punto más arriba
    // (el mapa empieza en la fila -1) y tres filas de cara, como la gente; de costado,
    // la nariz que sobresale, la barbilla de 4 y el pañuelo angosto atrás (el cuello).
    cabeza: mapa(-1, [
      '.........hkH',
      '........hhkHk',
      '...hh..hbbbbbk..kk',
      '....hhHHHHHHHHHkk',
      '.....xkkkkkkkkkx',
      '........qpPPp',
      '........qpPPPn',
      '.........qBBp',
      '.........rRRS',
    ]),
    torso: mapa(8, [
      // (🔁 La columna de adelante, el pecho que asoma delante del brazo, limpia: sin los botones.)
      '.......UVVvR',
      '.......UVVvr',
      '.......UVVvv',
      '.......UVVvv',
      '.......UVVvv',
      '.......UVVvv',
      '.......VVVvw',
      '.......VVVvw',
      '.......WWyWG',
    ]),
    hombro: [10, 9],
    piernas: {
      quieto: mapa(17, [
        '.......IFFTT',
        '.......tFfTt',
        '.......tIIT',
        '........IIT',
        '........IIT',
        '........IIT',
        '........IIT',
        '.......IIIT',
        '.......QOOOO',
        '.......KKKKK',
      ]),
      agachado: mapa(20, [
        '.......IFFTTT',
        '.......tIITTTT',
        '......tt...ITT',
        '......tt....IT',
        '.....tt.....IT',
        '...OOOO....QOOO',
        '...KKKK....KKKK',
      ]),
    },
  },
  frente: {
    cabeza: mapa(-1, [
      '.........hkH',
      '........hhkHk',
      '...hh..hbblbbk..kk',
      '....hhHHHHHHHHHkk',
      '.....xkkkkkkkkkx',
      '........qpppq',
      '........pPPPp',
      '........qBBBq',
      '.......zRRSRRr',
    ]),
    torso: mapa(8, [
      '.......CURSrvc',
      '........UURVv',
      '........UVyVv',
      '........UVVvv',
      '........UVyvv',
      '........VVVvv',
      '........VVyvw',
      '........VVVvw',
      '........WyGyW',
    ]),
    hombro: [7, 9],   // 🔁 la mano derecha (diestro): a la izquierda de la pantalla
    piernas: {
      quieto: mapa(17, [
        '......FIITTTtt',
        '......FIIT.Ttt',
        '......FIIT.Ttt',
        '.......fIT..Tt',
        '........IT..Tt',
        '........IT..Tt',
        '........IT..Tt',
        '.......IIT..TTt',
        '.......QOO..OOo',
        '.......KKK..KKKK',
      ]),
      agachado: mapa(20, [
        '.......IITTTtt',
        '......IIT...Ttt',
        '......IT.....Tt',
        '......IT.....Tt',
        '.......IT...Tt',
        '......QOO...OOo',
        '......KKK...KKK',
      ]),
    },
  },
  espalda: {
    cabeza: mapa(-1, [
      '.........hkH',
      '........hhkHk',
      '...hh..hbbbbbk..kk',
      '....hhHHHHHHHHHkk',
      '.....xkkkkkkkkkx',
      '........qBBBq',
      '........qBBBq',
      '........ppppp',
      '.......rRRSRRr',
    ]),
    torso: mapa(8, [
      '.......CVVRVVc',
      '........UVrVv',
      '........UVVVv',
      '........UVVvv',
      '........UVVvv',
      '........VVVvv',
      '........VVVvw',
      '........VVVvw',
      '........WWWWW',
    ]),
    hombro: [13, 9],
    piernas: {
      quieto: mapa(17, [
        '.......IITTTttF',
        '.......IIT.TttF',
        '.......IIT.TttF',
        '........IT..Ttf',
        '........IT..Tt',
        '........IT..Tt',
        '........IT..Tt',
        '.......IIT..TTt',
        '.......OOO..OOO',
        '.......KKK..KKK',
      ]),
      agachado: mapa(20, [
        '.......IITTTtt',
        '......IIT...Ttt',
        '......IT.....Tt',
        '......IT.....Tt',
        '.......IT...Tt',
        '......OOO...OOO',
        '......KKK...KKK',
      ]),
    },
  },
  diagF: {
    cabeza: mapa(-1, [
      '..........hkH',
      '.........hhkHk',
      '....hh..hbblbk..kk',
      '.....hhHHHHHHHHHkk',
      '......xkkkkkkkkkx',
      '........qpppp',
      '........qppPPn',
      '.........qBBBp',
      '........zRRSRRr',
    ]),
    torso: mapa(8, [
      '.......CUVRSrc',
      '........UUVRv',
      '........UVVyv',
      '........UVVvv',
      '........UVVyv',
      '........UVVvw',
      '........VVVyw',
      '........VVVvw',
      '........WyWGy',
    ]),
    hombro: [7, 9],   // 🔁 la mano derecha (diestro): a la izquierda de la pantalla
    piernas: {
      quieto: mapa(17, [
        '......FIITTttt',
        '......FIIT.ttt',
        '......FIIT..tt',
        '.......fIT..tt',
        '........IT..tt',
        '........IT..tt',
        '........IT..tt',
        '.......IIT..OOo',
        '.......QOO..KKKK',
        '.......KKKK',
      ]),
      agachado: mapa(20, [
        '.......IITTttt',
        '......IITT.ttt',
        '......IIT...tt',
        '......IT....tt',
        '......IT...OOo',
        '.....QOOO..KKK',
        '.....KKKK',
      ]),
    },
  },
  diagE: {
    cabeza: mapa(-1, [
      '..........hkH',
      '.........hhkHk',
      '....hh..hbbbbk..kk',
      '.....hhHHHHHHHHHkk',
      '......xkkkkkkkkkx',
      '.........qBBBP',
      '.........qBBBP',
      '.........ppppP',
      '........rRRSRRr',
    ]),
    torso: mapa(8, [
      '.......CVVVRvc',
      '........UVVrv',
      '........UVVVv',
      '........UVVvv',
      '........UVVvv',
      '........UVVvv',
      '........VVVvw',
      '........VVVvw',
      '........WWWWW',
    ]),
    hombro: [13, 9],
    piernas: {
      quieto: mapa(17, [
        '.......tttTTTF',
        '.......tt.IITF',
        '.......tt.IIT',
        '.......tt..IT',
        '.......tt..IT',
        '.......tt..IT',
        '.......tt..IT',
        '.......OOo.IIT',
        '.......KKK.QOOO',
        '...........KKKK',
      ]),
      agachado: mapa(20, [
        '.......tttTTII',
        '......ttt.TTII',
        '......tt...TII',
        '......tt....IT',
        '......OOo...IT',
        '......KKK..QOOO',
        '...........KKKK',
      ]),
    },
  },
};
// Cada vista tiene sus propios quieto y agachado (vuelta 7).

/**
 * 🆕 SENTADO (P3a: el guardia de franco, el pasajero en su asiento), cada vista
 * a mano: la cadera 4 puntos más abajo (`baja`), los pies en el piso. De
 * costado el muslo va derecho hacia adelante y la pierna baja al piso; de
 * frente y en diagonal de frente el muslo viene hacia nosotros (se ve corto)
 * y asoman las rodillas; de espaldas el asiento tapa los muslos y se ven las
 * botas abajo.
 * 🆕 DE RODILLAS (el guardia rendido, siempre de frente): 5 puntos más abajo,
 * los muslos derechos hasta las rodillas en el piso; los pies quedan atrás.
 */
VISTAS.lado.piernas.sentado = mapa(21, ['.......IFFTTTTT', '.......tFfTTTTTt', '.............ITt', '.............IT', '............QOOOO', '............KKKKK']);
/**
 * 🆕 SENTADO CON LOS PIES EN EL BANQUITO (el rico de primera clase) *(Santi: "un banquito acolchonado…
 * para que apoyen ahí las piernas en TODAS las poses")*: la pierna entera derecha hacia adelante, a la
 * altura del asiento, y el zapato parado, con la punta para arriba y el taco sobre el banquito. Sólo de
 * costado: los ricos se sientan siempre mirando a su mesita.
 */
// (🔁 Las dos piernas en el banquito *(Santi: "subí la otra pierna también")*: la de atrás, un punto más
// arriba y en sombra, con su zapato asomando detrás del de adelante.)
VISTAS.lado.piernas.sentadoApoyado = mapa(17, [
  '...................OK',
  '...................OQK',
  '...................OOK',
  '........tttttttttttOOK',
  '.......IFFTTTTTTTTTTOK',
  '.......tFfTTTTTTTTTTOK',
]);
VISTAS.frente.piernas.sentado = mapa(21, ['......FIITTTtt', '......FIITTTtt', '......fIIT.Ttt', '.......IIT.TTt', '.......QOO.OOo', '.......KKK.KKK']);
VISTAS.diagF.piernas.sentado = mapa(21, ['......FIITTttt', '......FIITTtttt', '......fIITT.ttt', '........IIT..tt', '........QOO..OOo', '........KKKK.KKKK']);
VISTAS.espalda.piernas.sentado = mapa(21, ['.......IITTTttF', '.......IITTTttF', '........IT..Ttf', '........IT..Tt', '.......OOO..OOO', '.......KKK..KKK']);
VISTAS.diagE.piernas.sentado = mapa(21, ['.......tttTTTF', '.......tttTTTTF', '.......tt..IITf', '.......tt...IT', '.......OOo..QOOO', '.......KKK..KKKK']);
/**
 * 🆕 EN EL PISO, APUNTANDO (el guardia tumbado por un tiro en la pierna) *(Santi:
 * "debería tener las piernas estiradas, pero su cuerpo inclinado hacia arriba
 * y adelante para disparar")*: sentado en el piso, la cadera 8 puntos más
 * abajo, las piernas estiradas hacia adelante (de costado, derechas en el piso
 * con las botas de punta para arriba; de frente vienen hacia nosotros y se ven
 * las suelas; de espaldas el cuerpo las tapa), y el torso echado adelante.
 */
VISTAS.lado.piernas.piso = mapa(23, ['..................OOK', '..................QOK', '.......IIIIIIIIIIIOOK', '.......tTTTTTTTTTTTt']);
VISTAS.frente.piernas.piso = mapa(25, ['.......IITTTtt', '......IIT..Ttt', '......IIT..Ttt', '.....IIT....Ttt', '.....IIT....Ttt', '....KKKK....KKKK', '....KOOK....KOOK']);   // las piernas abiertas en V, hacia nosotros
VISTAS.diagF.piernas.piso = mapa(25, ['.......IITTttt', '........IITtttt', '.........IITttt', '..........IITtt', '..........KKKKK', '..........KOOKK']);
VISTAS.espalda.piernas.piso = mapa(25, ['.......IITTTtt', '.......tttttt']);
VISTAS.diagE.piernas.piso = mapa(25, ['.......tttTTII', '........tttTT']);
// 🔁 La funda, más corta: de rodillas llegaba al piso y parecía un tercer pie (los jueces).
// 🆕 De espaldas, de rodillas (el pasajero que se cubre en el pánico): los muslos derechos y las
// pantorrillas apoyadas en el piso, abiertas en V hacia nosotros, con las suelas y el taco a la vista
// *(Santi: "parece que tiene pies cortitos en vez de estar arrodillado")*.
VISTAS.espalda.piernas.rodillas = mapa(22, ['.......IITTTtt', '.......IIT.Ttt', '.......IIT.TTt', '......ItT...tTt', '.....KOOK...KOOK', '.....KKKK...KKKK']);
VISTAS.frente.piernas.rodillas = mapa(22, ['......FIITTTtt', '......fIIT.Ttt', '.......IIT.TTt', '.......III.TTt', '.......ttt.ttt']);

/**
 * 🆕 MONTADO (el jugador en el caballo, de costado) *(Santi eligió usar la misma persona de los vagones y
 * dibujarle sólo las piernas de montar: "primero lo haría con el jugador para establecer las bases")*.
 * Ocho cuadros, uno por cada cuadro del galope: el cuerpo amortigua (MONTA_BAJA, el mismo rebote de
 * antes pasado a puntos) y la rodilla se dobla cuando se hunde en la silla y se estira cuando sube
 * en los estribos. La bota va y viene un punto dentro del estribo. MQ: el caballo parado.
 * 🔁 Las mismas piernas del vagón *(Santi: "en el asalto son más cortas respecto al cuerpo… y darles
 * menos detalle")*: 10 filas desde la cadera, 3 puntos de ancho (`IIT`) y la bota de 2 filas.
 * 🔁 Sin saltar en la silla *(Santi: "es muy exagerado")*: el cuerpo baja un solo punto, la bota queda
 * quieta en el estribo y sólo la rodilla se corre un punto.
 */
VISTAS.lado.piernas.M0 = mapa(16, ['.......IFFTT', '.......tFfTT', '.........IIT', '..........IIT', '...........IIT', '...........IIT', '...........IIT', '..........IIT', '..........QOOOO', '..........KKKKK']);
VISTAS.lado.piernas.M1 = mapa(16, ['.......IFFTT', '.......tFfTT', '.........IIT', '...........IIT', '............IIT', '...........IIT', '...........IIT', '..........IIT', '..........QOOOO', '..........KKKKK']);
VISTAS.lado.piernas.M2 = mapa(16, ['.......IFFTT', '.......tFfTT', '.........IIT', '...........IIT', '............IIT', '............IIT', '...........IIT', '..........IIT', '..........QOOOO', '..........KKKKK']);
VISTAS.lado.piernas.M3 = mapa(16, ['.......IFFTT', '.......tFfTT', '.........IIT', '...........IIT', '............IIT', '...........IIT', '...........IIT', '..........IIT', '..........QOOOO', '..........KKKKK']);
VISTAS.lado.piernas.M4 = mapa(16, ['.......IFFTT', '.......tFfTT', '.........IIT', '..........IIT', '...........IIT', '...........IIT', '...........IIT', '..........IIT', '..........QOOOO', '..........KKKKK']);
VISTAS.lado.piernas.M5 = mapa(16, ['.......IFFTT', '.......tFfTT', '.........IIT', '..........IIT', '...........IIT', '...........IIT', '..........IIT', '..........IIT', '..........QOOOO', '..........KKKKK']);
VISTAS.lado.piernas.M6 = mapa(16, ['.......IFFTT', '.......tFfTT', '.........IIT', '..........IIT', '..........IIT', '...........IIT', '..........IIT', '..........IIT', '..........QOOOO', '..........KKKKK']);
VISTAS.lado.piernas.M7 = mapa(16, ['.......IFFTT', '.......tFfTT', '.........IIT', '..........IIT', '...........IIT', '...........IIT', '..........IIT', '..........IIT', '..........QOOOO', '..........KKKKK']);
VISTAS.lado.piernas.MQ = mapa(16, ['.......IFFTT', '.......tFfTT', '.........IIT', '..........IIT', '...........IIT', '...........IIT', '...........IIT', '..........IIT', '..........QOOOO', '..........KKKKK']);
/**
 * 🆕 MONTADO EN DIAGONAL, cada vista y cada cuadro en su mapa *(Santi: "Sigamos con las diagonales")*. La misma
 * pierna del costado (10 filas, `IIT`, bota de 2) y la misma rodilla que se corre un punto cuando el cuerpo baja.
 * De tres cuartos de frente (el caballo al sudeste) la pierna de acá es la derecha, a la izquierda de la pantalla:
 * el muslo viene hacia nosotros y se ve corto, y la pierna cae derecho debajo de la cadera. De tres cuartos de espaldas (al noreste), la
 * de acá queda a la derecha. La de allá la tapa el caballo: se ve sólo el muslo.
 * 🔁 La pierna, recta debajo de la rodilla, y la rodilla se dobla para un solo lado *(Santi: "se ve un poco rara,
 * como si fuera un resorte")*: corrida para un lado y para el otro, en zigzag, parecía un resorte.
 */
VISTAS.diagF.piernas.M0 = mapa(16, ['.......IITTttt', '.......IIITTtt', '........IIT.tt', '........IIT', '........IIT', '........IIT', '........IIT', '........IIT', '........QOOOO', '........KKKKK']);
VISTAS.diagF.piernas.M1 = mapa(16, ['.......IITTttt', '.......IIITTtt', '........IIT.tt', '.........IIT', '.........IIT', '........IIT', '........IIT', '........IIT', '........QOOOO', '........KKKKK']);
VISTAS.diagF.piernas.M2 = mapa(16, ['.......IITTttt', '.......IIITTtt', '........IIT.tt', '.........IIT', '.........IIT', '.........IIT', '........IIT', '........IIT', '........QOOOO', '........KKKKK']);
VISTAS.diagF.piernas.M3 = mapa(16, ['.......IITTttt', '.......IIITTtt', '........IIT.tt', '.........IIT', '.........IIT', '........IIT', '........IIT', '........IIT', '........QOOOO', '........KKKKK']);
VISTAS.diagF.piernas.M4 = mapa(16, ['.......IITTttt', '.......IIITTtt', '........IIT.tt', '........IIT', '........IIT', '........IIT', '........IIT', '........IIT', '........QOOOO', '........KKKKK']);
VISTAS.diagF.piernas.M5 = mapa(16, ['.......IITTttt', '.......IIITTtt', '........IIT.tt', '........IIT', '........IIT', '........IIT', '........IIT', '........IIT', '........QOOOO', '........KKKKK']);
VISTAS.diagF.piernas.M6 = mapa(16, ['.......IITTttt', '.......IIITTtt', '........IIT.tt', '........IIT', '........IIT', '........IIT', '........IIT', '........IIT', '........QOOOO', '........KKKKK']);
VISTAS.diagF.piernas.M7 = mapa(16, ['.......IITTttt', '.......IIITTtt', '........IIT.tt', '........IIT', '........IIT', '........IIT', '........IIT', '........IIT', '........QOOOO', '........KKKKK']);
VISTAS.diagF.piernas.MQ = mapa(16, ['.......IITTttt', '.......IIITTtt', '........IIT.tt', '........IIT', '........IIT', '........IIT', '........IIT', '........IIT', '........QOOOO', '........KKKKK']);
VISTAS.diagE.piernas.M0 = mapa(16, ['.......tttTTII', '.......tttTTIIT', '........tt..IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............QOOOO', '............KKKKK']);
VISTAS.diagE.piernas.M1 = mapa(16, ['.......tttTTII', '.......tttTTIIT', '........tt..IIT', '.............IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............QOOOO', '............KKKKK']);
VISTAS.diagE.piernas.M2 = mapa(16, ['.......tttTTII', '.......tttTTIIT', '........tt..IIT', '.............IIT', '.............IIT', '............IIT', '............IIT', '............IIT', '............QOOOO', '............KKKKK']);
VISTAS.diagE.piernas.M3 = mapa(16, ['.......tttTTII', '.......tttTTIIT', '........tt..IIT', '.............IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............QOOOO', '............KKKKK']);
VISTAS.diagE.piernas.M4 = mapa(16, ['.......tttTTII', '.......tttTTIIT', '........tt..IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............QOOOO', '............KKKKK']);
VISTAS.diagE.piernas.M5 = mapa(16, ['.......tttTTII', '.......tttTTIIT', '........tt..IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............QOOOO', '............KKKKK']);
VISTAS.diagE.piernas.M6 = mapa(16, ['.......tttTTII', '.......tttTTIIT', '........tt..IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............QOOOO', '............KKKKK']);
VISTAS.diagE.piernas.M7 = mapa(16, ['.......tttTTII', '.......tttTTIIT', '........tt..IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............QOOOO', '............KKKKK']);
VISTAS.diagE.piernas.MQ = mapa(16, ['.......tttTTII', '.......tttTTIIT', '........tt..IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............IIT', '............QOOOO', '............KKKKK']);
/**
 * 🆕 MONTADO DE FRENTE (el caballo viene hacia la cámara) Y DE ESPALDAS (se va hacia el fondo), cada cuadro en su
 * mapa: las dos piernas a los costados del caballo, los muslos cortos (vienen hacia nosotros o se van) y la pierna
 * derecha abajo; cuando el cuerpo se hunde en la silla, las rodillas se abren un punto. 🔁 Casi derechas: abiertas
 * de costado se leían como brazos. 🔁 De espaldas, en cambio, bien abiertas: la grupa está más cerca de la cámara
 * que las piernas y se pinta encima *(Santi: "las piernas y las botas se comen pixeles del caballo")*; las botas
 * asoman a los dos lados de la grupa. 🔁 Pegadas al borde de la grupa, fila por fila *(Santi: "las rodillas no caen con
 * el lomo del caballo [...] hay pixeles de aire")*: muy abiertas, quedaba aire entre la pierna y el caballo.
 */
VISTAS.frente.piernas.M0 = mapa(16, ['......FIITTTtt', '.....IIIT..TTtt', '....IIT......TTt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '...IIT........TTt', '...QOO........OOo', '...KKK........KKK']);
VISTAS.frente.piernas.M1 = mapa(16, ['......FIITTTtt', '.....IIIT..TTtt', '...IIT.......TTt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '...IIT........TTt', '...QOO........OOo', '...KKK........KKK']);
VISTAS.frente.piernas.M2 = mapa(16, ['......FIITTTtt', '.....IIIT..TTtt', '...IIT.......TTt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '...IIT........TTt', '...QOO........OOo', '...KKK........KKK']);
VISTAS.frente.piernas.M3 = mapa(16, ['......FIITTTtt', '.....IIIT..TTtt', '...IIT.......TTt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '...IIT........TTt', '...QOO........OOo', '...KKK........KKK']);
VISTAS.frente.piernas.M4 = mapa(16, ['......FIITTTtt', '.....IIIT..TTtt', '....IIT......TTt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '...IIT........TTt', '...QOO........OOo', '...KKK........KKK']);
VISTAS.frente.piernas.M5 = mapa(16, ['......FIITTTtt', '.....IIIT..TTtt', '....IIT......TTt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '...IIT........TTt', '...QOO........OOo', '...KKK........KKK']);
VISTAS.frente.piernas.M6 = mapa(16, ['......FIITTTtt', '.....IIIT..TTtt', '....IIT......TTt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '...IIT........TTt', '...QOO........OOo', '...KKK........KKK']);
VISTAS.frente.piernas.M7 = mapa(16, ['......FIITTTtt', '.....IIIT..TTtt', '....IIT......TTt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '...IIT........TTt', '...QOO........OOo', '...KKK........KKK']);
VISTAS.frente.piernas.MQ = mapa(16, ['......FIITTTtt', '.....IIIT..TTtt', '....IIT......TTt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '....IT........Tt', '...IIT........TTt', '...QOO........OOo', '...KKK........KKK']);
VISTAS.espalda.piernas.M0 = mapa(16, ['.......IITTTtt', '....IIIIT....TTTt', '....IT.........Tt', '....IT.........Tt', '...IT............Tt', '...IT............Tt', '..IT.............Tt', '.IT...............Tt', 'OOO...............OOO', 'KKK...............KKK']);
VISTAS.espalda.piernas.M1 = mapa(16, ['.......IITTTtt', '....IIIIT....TTTt', '....IT.........Tt', '....IT.........Tt', '....IT..........Tt', '...IT............Tt', '..IT.............Tt', '.IT...............Tt', 'OOO...............OOO', 'KKK...............KKK']);
VISTAS.espalda.piernas.M2 = mapa(16, ['.......IITTTtt', '....IIIIT....TTTt', '....IT.........Tt', '....IT.........Tt', '....IT..........Tt', '...IT............Tt', '..IT.............Tt', '.IT...............Tt', 'OOO...............OOO', 'KKK...............KKK']);
VISTAS.espalda.piernas.M3 = mapa(16, ['.......IITTTtt', '....IIIIT....TTTt', '....IT.........Tt', '....IT.........Tt', '....IT..........Tt', '...IT............Tt', '..IT.............Tt', '.IT...............Tt', 'OOO...............OOO', 'KKK...............KKK']);
VISTAS.espalda.piernas.M4 = mapa(16, ['.......IITTTtt', '....IIIIT....TTTt', '....IT.........Tt', '....IT.........Tt', '...IT............Tt', '...IT............Tt', '..IT.............Tt', '.IT...............Tt', 'OOO...............OOO', 'KKK...............KKK']);
VISTAS.espalda.piernas.M5 = mapa(16, ['.......IITTTtt', '....IIIIT....TTTt', '....IT.........Tt', '....IT.........Tt', '...IT............Tt', '...IT............Tt', '..IT.............Tt', '.IT...............Tt', 'OOO...............OOO', 'KKK...............KKK']);
VISTAS.espalda.piernas.M6 = mapa(16, ['.......IITTTtt', '....IIIIT....TTTt', '....IT.........Tt', '....IT.........Tt', '...IT............Tt', '...IT............Tt', '..IT.............Tt', '.IT...............Tt', 'OOO...............OOO', 'KKK...............KKK']);
VISTAS.espalda.piernas.M7 = mapa(16, ['.......IITTTtt', '....IIIIT....TTTt', '....IT.........Tt', '....IT.........Tt', '...IT............Tt', '...IT............Tt', '..IT.............Tt', '.IT...............Tt', 'OOO...............OOO', 'KKK...............KKK']);
VISTAS.espalda.piernas.MQ = mapa(16, ['.......IITTTtt', '....IIIIT....TTTt', '....IT.........Tt', '....IT.........Tt', '...IT............Tt', '...IT............Tt', '..IT.............Tt', '.IT...............Tt', 'OOO...............OOO', 'KKK...............KKK']);
const MONTA_BAJA = [0, 1, 1, 1, 0, 0, 0, 0];
/** La silla, la manta y el estribo: quedan fijos sobre el lomo, no suben con el cuerpo. */
const SILLA = mapa(15, [
  '....gm',
  '....gmm',
  '....gmm........mg',
  '....gmmmmmmmmmmgg',
  '....ggggggggggggg',
  '...XmmmmmmmmmmmmmX',
  '...ZXmmmmmmmmmmmXZ',
  '....ZZZZZZZZZZZZZ',
  '..........x',
  '..........x',
  '..........x',
  '..........aaaaa',
]);
const COLORES_SILLA = { ...COLORES, a: 23 };
/**
 * 🆕 LA SILLA EN DIAGONAL: más corta (se ve en escorzo), con el borrén de atrás arriba a la izquierda y la
 * manta colgando del lado de acá. El estribo, debajo de la bota.
 */
const SILLA_DE = {
  lado: SILLA,
  // De frente y de espaldas la silla queda casi toda detrás de la persona: asoman la manta a los dos lados y los estribos.
  frente: mapa(15, [
    '......gmmmmmmg',
    '.....XmmmmmmmmX',
    '....XZ........ZX',
    '....ZZ........ZZ',
    '', '', '', '', '', '', '',
    '...aaa........aaa',
  ]),
  espalda: mapa(15, [
    '.......gmmmmmmg',
    '......XmmmmmmmmX',
    '.....XZmmmmmmmmZX',
    '.....ZZmmmmmmmmZZ',
    '.......ZZZZZZZZ',
    '', '', '', '', '', '',
    'aaa...............aaa',
  ]),
  diagF: mapa(15, [
    '.....gm',
    '.....gmm.....mg',
    '.....gmmmmmmmmg',
    '....gggggggggggg',
    '...XmmmmmmmmmmX',
    '...ZXmmmmmmmmXZ',
    '....ZZZZZZZZZZ',
    '..........x',
    '..........x',
    '..........x',
    '..........x',
    '........aaaaa',
  ]),
  diagE: mapa(15, [
    '......gm',
    '......gmm.....mg',
    '......gmmmmmmmmg',
    '.....gggggggggggg',
    '.....XmmmmmmmmmmX',
    '.....ZXmmmmmmmmXZ',
    '......ZZZZZZZZZZ',
    '..............x',
    '..............x',
    '..............x',
    '..............x',
    '............aaaaa',
  ]),
};
/**
 * 🆕 LA CABEZA DEL JUGADOR MONTADO: la misma del tren, con el sombrero copiado tal cual *(Santi: "agarres el
 * sombrero que tiene dentro del tren y se lo pegués")*. 🔁 Lo único que cambia: el sombrero va un punto más
 * adelante que la cara, y la inclinación la da dónde está la cabeza (`cabezaX`). Redibujarlo inclinado lo arruinó.
 */
const CABEZA_MONTADA = mapa(-1, [
  '..........hkH',
  '.........hhkHk',
  '....hh..hbbbbbk..kk',
  '.....hhHHHHHHHHHkk',
  '......xkkkkkkkkkx',
  '........qpPPp',
  '........qpPPPn',
  '.........qBBp',
  '.........rRRS',
]);

// ------------------------------------------------- las piernas que se mueven
/**
 * 🔁 OCHO CUADROS POR CICLO *(Santi: "a partir de ahora creo que todo debería
 * ser 8 fotogramas"; del trote: "solo se mueve la pierna de adelante y no
 * flexiona las rodillas")*: trotar (R0-R7), caminar (W0-W7) y avanzar
 * agachado (G0-G7). Las rodillas y los tobillos de cada cuadro están puestos a
 * mano, en puntos enteros, vistos de costado mirando a la derecha; cada pierna
 * es una línea de puntos enteros de dos de ancho (como el brazo del arma),
 * cadera → rodilla → tobillo, con la bota dibujada en la punta. Los cuadros
 * 4 a 7 son los 0 a 3 con las piernas cambiadas.
 *
 * El trote: apoya (la de adelante estirada, la de atrás empujando en punta),
 * amortigua (el cuerpo baja, la de atrás empieza a subir doblada), pasa (el
 * pie de atrás bien alto, cerca de la cola) y vuela (una empuja, la otra se
 * estira adelante, los dos pies en el aire y el cuerpo arriba).
 *
 * Las otras vistas salen de los mismos puntos: lo que va hacia adelante, de
 * frente baja en la pantalla (se acerca a la cámara) y de espaldas sube.
 */
const PASOS = {
  // [rodilla, tobillo] de la pierna de acá y [rodilla, tobillo] de la de allá
  R: { cadera: 17, baja: [0, 1, 0, -1, 0, 1, 0, -1], cuadros: [
    [[11, 20], [13, 24], [7, 21], [5, 23]],
    [[11, 21], [10, 24], [7, 21], [4, 21]],
    [[10, 21], [9, 24], [10, 20], [6, 21]],
    [[8, 21], [5, 23], [12, 19], [13, 22]],
  ] },
  W: { cadera: 17, baja: [0, 0, -1, 0, 0, 0, -1, 0], cuadros: [
    [[10, 21], [12, 24], [8, 21], [6, 24]],
    [[10, 21], [11, 24], [8, 21], [6, 23]],
    [[9, 21], [9, 24], [10, 21], [8, 23]],
    [[9, 21], [8, 24], [11, 21], [11, 23]],
  ] },
  // 🆕 EL SALTO DEL TECHO *(Santi: "seguí con el resto")*: 8 cuadros seguidos, sin repetir: empuja, sube, recoge las
  // rodillas arriba del todo, las estira para caer y amortigua.
  S: { cadera: 17, ocho: true, baja: [1, 0, -1, -1, -1, 0, 1, 2], cuadros: [
    [[10, 21], [9, 24], [8, 21], [6, 24]],
    [[12, 20], [12, 24], [8, 21], [6, 23]],
    [[13, 19], [12, 22], [9, 20], [6, 22]],
    [[13, 19], [11, 21], [11, 19], [8, 21]],
    [[13, 19], [12, 22], [11, 19], [9, 22]],
    [[12, 20], [13, 23], [10, 20], [9, 24]],
    [[12, 21], [13, 24], [9, 21], [8, 24]],
    [[12, 21], [13, 24], [8, 22], [7, 24]],
  ] },
  G: { cadera: 20, baja: [3, 3, 2, 3, 3, 3, 2, 3], cuadros: [
    [[12, 21], [13, 24], [8, 22], [5, 24]],
    [[12, 21], [12, 24], [8, 22], [6, 23]],
    [[11, 21], [11, 24], [10, 21], [9, 23]],
    [[11, 21], [10, 24], [12, 21], [12, 23]],
  ] },
};
/** Cómo se ve desde cada vista lo que de costado va hacia adelante (x) y dónde está cada cadera. */
const VER = {
  lado: { aca: 9, alla: 8, kx: 1, ky: 0 },
  diagF: { aca: 8, alla: 11, kx: 0.5, ky: 0.3 },
  frente: { aca: 8, alla: 11, kx: 0, ky: 0.5 },
  espalda: { aca: 11, alla: 8, kx: 0, ky: -0.5 },
  diagE: { aca: 11, alla: 8, kx: 0.5, ky: -0.3 },
};
const CADERAS = {
  lado: ['.......IFFTT', '........Ff'],
  frente: ['......FIITTTtt', '......F'],
  espalda: ['.......IITTTttF', '..............F'],
  diagF: ['......FIITTttt', '......F'],
  diagE: ['.......tttTTTF', '.............F'],
};
const CADERAS_AG = { lado: '.......IFFTTT', frente: '.......IITTTtt', espalda: '.......IITTTtt', diagF: '.......IITTttt', diagE: '.......tttTTII' };
/** Los dos colores de cada pierna (el lado que da a la luz y el otro), por vista. */
const TELA = {
  lado: { aca: 'IT', alla: 'tt' },
  frente: { aca: 'IT', alla: 'Tt' },
  espalda: { aca: 'Tt', alla: 'IT' },
  diagF: { aca: 'IT', alla: 'tt' },
  diagE: { aca: 'IT', alla: 'tt' },
};

/** La bota, con el tobillo en (ax, ay): cada vista y cada pierna tiene la suya. */
function bota(vista, aca, ax, ay, pon) {
  // Arriba el cuero, con la luz en la punta de la izquierda (de espaldas no:
  // se ve el talón); abajo la suela, oscura.
  const cuero = (y, x0, n) => { for (let q = 0; q < n; q++) pon(x0 + q, y, q === 0 && vista !== 'espalda' ? 'Q' : 'O'); };
  const suela = (y, x0, n) => { for (let q = 0; q < n; q++) pon(x0 + q, y, 'K'); };
  if (vista === 'lado') { cuero(ay + 1, ax - 1, 4); suela(ay + 2, ax - 1, 4); return; }
  if (vista === 'frente' || vista === 'espalda') {
    const izq = vista === 'frente' ? aca : !aca;
    const x0 = izq ? ax - 1 : ax;
    cuero(ay + 1, x0, 3); suela(ay + 2, x0, 3);
    return;
  }
  const izq = vista === 'diagF' ? aca : !aca;
  if (izq) { cuero(ay + 1, ax - 1, 3); suela(ay + 2, ax - 1, 4); }
  else { cuero(ay + 1, ax, 3); suela(ay + 2, ax, vista === 'diagE' ? 4 : 3); }
}

/** Arma el mapa de un cuadro que se mueve, para una vista. */
function piernasQueSeMueven(vista, tipo, k) {
  const P = PASOS[tipo], V = VER[vista];
  const [rA, tA, rB, tB] = P.cuadros[P.ocho ? k : k % 4];
  const [kAca, aAca, kAlla, aAlla] = k < 4 || P.ocho ? [rA, tA, rB, tB] : [rB, tB, rA, tA];
  const filas = [];
  const pon = (x, y, ch) => {
    const j = y - P.cadera;
    if (j < 0 || x < 0) return;
    while (filas.length <= j) filas.push([]);
    filas[j][x] = ch;
  };
  const pierna = (aca, rod, tob) => {
    const base = aca ? V.aca : V.alla;
    // Agachado, de frente las rodillas se abren.
    const abre = tipo === 'G' && vista !== 'lado' ? (base < 10 ? -1 : 1) : 0;
    const ver = ([x, y], abrir) => [base + Math.round((x - 9) * V.kx) + abrir, y + Math.round((x - 9) * V.ky)];
    const H = [base, P.cadera], K = ver(rod, abre * (vista.startsWith('diag') ? 1 : 2)), A = ver(tob, abre);
    A[1] = Math.min(A[1], 25);
    const [luz, sombra] = TELA[vista][aca ? 'aca' : 'alla'];
    const trazo = (x, y) => { pon(x, y, luz); pon(x + 1, y, sombra); };
    linea(H, K, trazo);
    linea(K, A, trazo);
    bota(vista, aca, A[0], A[1], pon);
  };
  pierna(false, kAlla, aAlla);
  pierna(true, kAca, aAca);
  const caderas = tipo === 'G' ? [CADERAS_AG[vista]] : CADERAS[vista];
  caderas.forEach((f, j) => { for (let x = 0; x < f.length; x++) if (f[x] !== '.') pon(x, P.cadera + j, f[x]); });
  return mapa(P.cadera, filas.map((f) => Array.from(f, (ch) => ch || '.').join('')));
}
for (const vista of Object.keys(VER)) {
  for (const tipo of Object.keys(PASOS)) for (let k = 0; k < 8; k++) VISTAS[vista].piernas[tipo + k] = piernasQueSeMueven(vista, tipo, k);
}

/**
 * EL BRAZO LIBRE (el izquierdo), dibujado aparte para que se hamaque.
 * 🔁 *(Santi: "agrandale un poco el brazo que no está utilizando, porque parece
 * un brazito de T-Rex")*: mide 8 puntos (hombro, codo a los 4, mano a los 8),
 * la mano le llega a la mitad del muslo; antes eran 6 y terminaba en el cinto.
 * Se hamaca al revés de la pierna de su lado; trotando el codo va doblado.
 * `ida` es cuánto va hacia adelante (de -1 a 1), `codo` cuánto se dobla (en radianes).
 */
const BRAZO_LIBRE = { R: { ida: 0.75, codo: 1.2 }, W: { ida: 0.35, codo: 0.25 }, G: { ida: 0.25, codo: 0.6 }, S: { ida: 0.55, codo: 0.7 } };
const VER_BRAZO = {
  lado: { hombro: [9, 9], kx: 1, ky: 0 },
  frente: { hombro: [13, 9], kx: 0.15, ky: 0.35, derecha: true },
  espalda: { hombro: [6, 9], kx: -0.15, ky: -0.35 },
  diagF: { hombro: [13, 9], kx: 0.5, ky: 0.3, derecha: true },
  diagE: { hombro: [6, 9], kx: 0.5, ky: -0.3 },
};

/**
 * 🔁 LAS ARMAS, CADA DIRECCIÓN DIBUJADA A MANO *(Santi: "quiero saber si
 * copiaste y pegaste los dibujos de las armas para cada dirección o si en
 * verdad dibujaste a mano a cada una" — no: las armaba el código a partir del
 * dibujo de costado, y hacia arriba y abajo el arma "se acuesta de costado";
 * "a partir de ahora cada dirección de cada cosa se dibujará a mano")*.
 *
 * Cada arma tiene un mapa escrito a mano por dirección, de a 22,5° (de -4,
 * derecho para arriba, a 4, derecho para abajo; 0 es al frente). Hacia la
 * izquierda es el mismo mapa en espejo. Las armas largas tienen además su
 * pose CRUZADA delante del pecho. En cada mapa:
 *   A  la mano del gatillo (el agarre; el punto (0, 0))
 *   S  la mano de apoyo, en el guardamanos (armas largas)
 *   M  la boca del caño (de ahí sale el fogonazo)
 *   1 2 3 d n  el metal, de la luz a lo más oscuro (n: la boca por dentro)
 *   W w v      la madera clara, media y oscura
 *   r s        la madera rojiza de la culata del Colt
 *   b o q      el bronce del Winchester
 *
 * Todas vistas igual: un poco desde arriba. Al frente y en diagonal, de costado
 * (la fila de arriba de cada parte es su cara de arriba). Hacia abajo, el arma
 * apunta a la cámara: se ve desde arriba y acortada (la culata contra el
 * pecho, los caños hacia nosotros, la mano a la altura del pecho). Hacia arriba se aleja: se ve desde arriba
 * y desde atrás (la cantonera hacia nosotros).
 *
 * Largos al frente: Winchester 17, escopeta 14 (un 20% más corta que el
 * rifle), Colt 14, Schofield 11.
 */
// (N: la boca vista de frente, un punto negro; es la boca, como la M.)
const COLOR_ARMA = { 1: 25, 2: 24, 3: 23, d: 31, n: 0, W: 6, w: 5, v: 4, r: 11, s: 47, b: 45, o: 28, q: 44, M: 24, N: 0 };
const DIBUJOS_ARMAS = {
  // EL COLT de caño largo: martillo con espuela, tambor más alto que el caño, varilla debajo.
  colt: {
    '-4': ['.M.', '.13', '.13', '.13', '.13', '213', '32d', '.d.', '.r.', '.A.', '...', '.s.'],
    '-3': ['...M.', '...13', '..13.', '..13.', '.13..', '.13..', '213..', '.d...', '.r...', '.A...', '.....', '.s...'],
    '-2': ['..........M.', '.........13.', '........13..', '.......13...', '......13....', '.....13d....', '....13d.....', 'dd.12d......', '..r23.......', '..rd........', '..A.........', 'ss..........'],
    '-1': ['...........1M', '.........1133', '.......1133..', '...121133....', '.dd2333dd....', '..r3ddd......', '..rdd........', '.sA..........', '.s...........', 's............'],
    0: ['.d...........', '..d12.......2', '..r231111111M', '..r3d33333333', '.sAdddddd....', 'ss...........', 's............'],
    1: ['.d...........', '..d12........', '..r12........', '..r23........', '.sA3d11......', 'ss.dd3311....', 's....dd3311..', '.......dd331M', '...........33'],
    2: ['.d.........', '..d1.......', '..r21......', 'sA.321.....', 's..d31.....', 's...d31....', '.....d31...', '......d31..', '........31.', '.........3M'],
    3: ['.d...', '.A...', 'r....', '213..', '.13..', '..13.', '..M3.'],
    4: ['.d.', '.A.', '...', '213', '.13', '.13', '.M3'],
    // 🆕 De frente, apuntándonos *(los jueces: "no se lee que te está apuntando")*: el martillo
    // arriba, la mano, y la boca negra con su anillo, acortado (el de 4 es el que apunta al piso).
    frente: ['.d.', '.A.', '122', '2N3', '233'],
  },
  /**
   * 🆕 LA PISTOLA VOLCANIC del guardaespaldas *(Santi: "píntale apenas unos pixeles dorados como el
   * Winchester, pero que la forma, las direcciones y eso sean las mismas")*: el Colt, dirección por
   * dirección, igual punto por punto. 🔁 Lo que en el Colt es el tambor, acá es el armazón de bronce, con los
   * tres tonos del bronce del Winchester en lugar de los del metal (el brillo `1` → `o`, el medio `2` →
   * `b`, la sombra `3 d` → `q`), así conserva el volumen *(Santi: "el dorado no se nota nada, ponele un
   * poco más de pixeles")*. El caño, el martillo y la culata, como el Colt.
   */
  volcanic: {
    '-4': ['.M.', '.13', '.13', '.13', '.13', 'boq', 'qbq', '.o.', '.r.', '.A.', '...', '.s.'],
    '-3': ['...M.', '...13', '..13.', '..13.', '.13..', '.13..', 'boq..', '.o...', '.r...', '.A...', '.....', '.s...'],
    '-2': ['..........M.', '.........13.', '........13..', '.......13...', '......13....', '.....13d....', '....13d.....', 'dd.obq......', '..rbq.......', '..rq........', '..A.........', 'ss..........'],
    '-1': ['...........1M', '.........1133', '.......1133..', '...obo133....', '.ddbqqqoq....', '..rqddd......', '..rdd........', '.sA..........', '.s...........', 's............'],
    0: ['.d...........', '..dob.......2', '..rbq1111111M', '..rqq33333333', '.sAoqdddd....', 'ss...........', 's............'],
    1: ['.d...........', '..dob........', '..rob........', '..rbq........', '.sAqq11......', 'ss.oq3311....', 's....dd3311..', '.......dd331M', '...........33'],
    2: ['.d.........', '..do.......', '..rbo......', 'sA.qb1.....', 's..o31.....', 's...q31....', '.....d31...', '......d31..', '........31.', '.........3M'],
    3: ['.d...', '.A...', 'r....', 'boq..', '.13..', '..13.', '..M3.'],
    4: ['.d.', '.A.', '...', 'boq', '.13', '.13', '.M3'],
    frente: ['.d.', '.A.', 'obb', 'bNq', 'bqq'],
  },
  // EL SMITH & WESSON SCHOFIELD: la traba arriba atrás, el caño más corto, culata de madera.
  smith: {
    '-4': ['.M.', '.13', '.13', '213', '.d2', '.W.', '.A.', '...', '.w.'],
    '-3': ['..M.', '..13', '.13.', '.13.', '213.', '.d2.', '.W..', '.A..', '....', '.w..'],
    '-2': ['........M.', '.......13.', '......13..', '.....13...', '.2..13d...', '.d.12d....', '..W23.....', '..Wd......', '..A.......', 'vv........'],
    '-1': ['.........M', '.......113', '..2121133.', '..d2333...', '..W3ddd...', '..Wdd.....', '.wA.......', '.w........', 'v.........'],
    0: ['..2.......', '..d12....2', '..W231111M', '..W3d33333', '.wAdddd...', 'vw........', 'v.........'],
    1: ['..2.......', '..d.......', '..W12.....', '..W23.....', '.wA3d11...', 'vw.dd3311.', 'v....dd33M', '.........3'],
    2: ['...2......', '...d1.....', '...W21....', '.wA.321...', 'vw..d31...', '.....d31..', '.......31.', '........3M'],
    3: ['.2..', '.d..', '.A..', 'W...', '213.', '.13.', '.M3.'],
    4: ['.2.', '.d.', '.A.', '...', '213', '.13', '.M3'],
    frente: ['.2.', '.A.', '122', '2N3', '233'],
  },
  // EL WINCHESTER 1873: culata larga con cantonera, cajón de bronce, palanca en anillo larga y
  // fina, guardamanos de madera, caño pavonado con su mira y el tubo del cargador.
  winchester: {
    '-4': ['M.', '2d', '2d', 'Sv', 'Ww', 'bo', 'Aq', '.w', 'Ww', 'wv', 'dd'],
    '-3': ['...M.', '...2.', '..2d.', '..Sv.', '.Ww..', '.bo..', '.Aq..', 'W....', 'Ww...', 'wv...', 'dd...'],
    '-2': ['.............M', '............2d', '...........2d.', '..........2d..', '.........2w...', '........Sw....', '.......2w.....', '......bq......', '.....Aod......', '....Wwd.......', '...Wwd........', '..Ww..........', '.Wvv..........', 'ddv...........', '.d............'],
    '-1': ['................2', '................M', '..............22d', '............22dd.', '..........22wd...', '........2Sww.....', '......bbww.......', '.....Aoq.........', '...WW.d..........', '...wwd...........', '.WWvd............', 'dvw..............', 'dv...............', 'd................'],
    0: ['................2', '...WWAbb2S222222M', 'dWWww.oqwwwwwdddd', 'dvwv..d..........', 'dv.ddd...........'],
    // 🔁 Hacia abajo en diagonal, la culata de madera más oscura: de frente pasa sobre el chaleco y
    // se confundía con la estrella *(los jueces)*.
    1: ['d................', 'dwwww............', 'dvwwwA...........', '.v.v..bb.........', '...dd.oq2S.......', '.....dd.ww22.....', '..........ww22...', '............wd222', '..............ddM', '................d'],
    2: ['dd............', 'dww...........', '.vww..........', '.vvww.........', '...vAb........', '...d.ob.......', '....ddw2......', '.......S2.....', '........w2....', '.........d2...', '..........d2..', '...........d2.', '............dM'],
    3: ['dd....', '.Ww...', '..Av..', '.d.b..', '..bo..', '...Sw.', '....2d', '.....M'],
    // 🔁 Derecho hacia nosotros *(los jueces: "de frente parece una bandolera, no un arma que
    // apunta")*: la culata en el hombro, el cajón de bronce y la boca del caño como un punto
    // negro con su anillo gris, delante del pecho; la mano de apoyo debajo.
    4: ['wv....', '.vd...', '.Ad212', '..d2N3', '...33d', '....S.'],
    // Cruzada delante del pecho: la mano del gatillo en la cadera, el caño arriba a la izquierda.
    cruzada: ['M......', '2d.....', '.2d....', '.2d....', '..2d...', '..Sw...', '...wv..', '...od..', '...bd..', '...A...', '....w..', '....Ww.', '.....v.', '.....dd'],
  },
  // EL CUCHILLO DE MONTE: la hoja de acero (1 la luz, 3 la sombra, M la punta), la guarda de
  // bronce (o) y el mango de madera (w). La A es la mano en el mango.
  cuchillo: {
    '-4': ['.M.', '31.', '31.', '31.', 'ooo', '.A.', '.w.'],
    '-3': ['...M', '..13', '..1.', '.13.', 'oo..', '.A..', 'w...'],
    '-2': ['.....M', '....13', '...13.', '..o3..', '.Ao...', 'w.....'],
    '-1': ['......1M', '..o.113.', 'wAo13...', '..o.....'],
    0: ['..o.....', 'wAo1111M', '..o333..'],
    1: ['..o.....', 'wAo13...', '..o.113.', '......1M'],
    2: ['w.....', '.Ao...', '..o1..', '...13.', '....13', '.....M'],
    3: ['w...', '.A..', 'oo..', '.13.', '..1.', '..13', '...M'],
    4: ['.w.', '.A.', 'ooo', '.13', '.13', '.13', '.M.'],
  },
  // LA ESCOPETA con culata, de un solo caño a la vista *(Santi: "mejor no haz la escopeta así,
  // prefiero que se vea un solo cañón que vista desde arriba")*: el caño grueso (dos de alto: la
  // cara de arriba con luz y el costado), el martillo, la mira de bronce, el guardamanos y la
  // culata, la misma del Winchester. Más corta que el rifle (14 contra 17). La mira, oscura
  // *(Santi: "la mira de la escopeta la quiero color negro/gris, no naranja")*.
  escopeta: {
    '-4': ['M.', '13', 'S3', 'w3', 'd2', 'A3', '.w', 'Ww', 'wv', 'dd'],
    '-3': ['...M.', '..13.', '..S3.', '.w3..', '.d2..', '.A3..', 'W....', 'Ww...', 'wv...', 'dd...'],
    '-2': ['...........dM3', '...........13.', '..........13..', '.........13...', '........1S....', '.......1w.....', '.....d23......', '.....A3d......', '....Ww........', '...Ww.........', '..Ww..........', '.Wvv..........', 'ddv...........', '.d............'],
    '-1': ['............d.', '............1M', '..........1133', '......d.1S33..', '......2233w...', '.....A33ww....', '...WW.d.......', '...ww.........', '.WWv..........', 'dvw...........', 'dv............', 'd.............'],
    0: ['.....d........', '......d.....d.', '...WWA221S111M', 'dWWww.33333333', 'dvwv..ddwww...', 'dv....d.......'],
    // 🔁 La culata más oscura en diagonal hacia abajo (igual que el Winchester).
    1: ['d.............', 'dwwwwd........', 'dvwwwAd.......', '.v.v..22......', '......331S....', '......d.3311d.', '........ww331M', '..........w.33'],
    2: ['dd..........', 'dww.........', '.vww........', '.vvwwd......', '...vA2......', '.....32.....', '.....dw1....', '.......S1...', '........31d.', '.........31.', '..........3M'],
    3: ['dd....', '.Ww...', '..Ad..', '...2..', '..23..', '...S3.', '....13', '.....M'],
    4: ['wv....', '.vd...', '.Ad212', '..d2N3', '...33d', '....S.'],
    cruzada: ['M......', '13.....', '.13....', '.S3....', '..w3...', '..d2...', '...3d..', '...A...', '....w..', '....Ww.', '.....v.', '.....dd'],
  },
};

/** Lee un mapa: los puntos con su color, y dónde quedan la mano de apoyo y la boca (respecto de la A). */
function leerArma(filas, espejo) {
  let ax = 0, ay = 0;
  filas.forEach((f, y) => { const x = f.indexOf('A'); if (x >= 0) { ax = x; ay = y; } });
  const puntos = [];
  let apoyo = null, boca = null;
  filas.forEach((f, y) => {
    for (let x = 0; x < f.length; x++) {
      const ch = f[x];
      if (ch === '.' || ch === 'A') continue;
      const px = (x - ax) * (espejo ? -1 : 1), py = y - ay;
      if (ch === 'S') { apoyo = [px, py]; continue; }
      if (ch === 'M' || ch === 'N') boca = [px, py];
      puntos.push([px, py, COLOR_ARMA[ch]]);
    }
  });
  return { puntos, apoyo, boca };
}

/**
 * EL ARMA APUNTANDO EN UNA DIRECCIÓN: el mapa de la dirección más cercana (de
 * a 22,5°); hacia la izquierda, en espejo. Devuelve los puntos, la mano de
 * apoyo, la boca y el ángulo de verdad de ese dibujo. Se guarda.
 */
const armasGuardadas = new Map();
export function armaEn(id, angulo) {
  let r = Math.round(angulo / (Math.PI / 8));
  r = ((r % 16) + 16) % 16;
  if (r > 8) r -= 16;                       // de -7 a 8
  const espejo = r > 4 || r < -4;
  const rd = espejo ? (r > 0 ? 8 - r : -8 - r) : r;   // la dirección del lado derecho
  const clave = id + '|' + r;
  let g = armasGuardadas.get(clave);
  if (g) return g;
  g = { ...leerArma(DIBUJOS_ARMAS[id][rd], espejo), angulo: r * Math.PI / 8, r: rd };
  armasGuardadas.set(clave, g);
  return g;
}
/** El revólver de frente, apuntándonos (ver `frente` en DIBUJOS_ARMAS). */
function armaDeFrente(id) {
  const clave = id + '|frente';
  let g = armasGuardadas.get(clave);
  if (!g) armasGuardadas.set(clave, (g = { ...leerArma(DIBUJOS_ARMAS[id].frente, false), angulo: Math.PI / 2, r: 4 }));
  return g;
}
/** El arma larga cruzada delante del pecho (de costado, en espejo). */
export function armaCruzada(id, espejo) {
  const clave = id + '|cruzada|' + (espejo ? 1 : 0);
  let g = armasGuardadas.get(clave);
  if (g) return g;
  g = { ...leerArma(DIBUJOS_ARMAS[id].cruzada, espejo), angulo: espejo ? -1.3 : -2.15, r: -3 };
  armasGuardadas.set(clave, g);
  return g;
}

// ------------------------------------------------------- armar un cuadro
const ANCHO = 44, ALTO = 40, OX = 12, OY = 6;   // el lienzo, con lugar para el arma
/** Dónde quedan los pies en el lienzo (el medio de las dos botas, abajo). */
export const PIES = [OX + 10, OY + 27];
export { ANCHO, ALTO };
// Para la gente del tren (gente.js): el mismo cuerpo, las mismas piernas y los mismos colores.
export { VISTAS, COLORES as C, VER_BRAZO, linea, OX, OY, MOCHILA };

/** Una línea de puntos enteros, de a a b (Bresenham). */
function linea([x0, y0], [x1, y1], poner) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (;;) {
    poner(x0, y0);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

/**
 * UN CUADRO, en índices de la paleta. `vista` (lado, frente, espalda, diagF,
 * diagE), `piernas` (quieto; caminar W0-W7; trotar R0-R7; agachado y avanzar
 * agachado G0-G7), `arma` (null,
 * 'colt', 'smith', 'winchester', 'escopeta'), `ang` el ángulo del arma en el dibujo
 * (ya espejado) y `mochila` (0-4). Devuelve los índices y la boca del caño.
 */
/**
 * EL CULATAZO, en 8 cuadros (`golpe` 0-7, en 0,20 s): el brazo del arma sube
 * al costado de la cabeza, por delante para que se vea (0-2, el cuerpo se echa atrás),
 * baja de golpe hacia adelante (3, el impacto: el cuerpo se tira adelante y
 * baja un punto, con un destello y la estela del brazo) y vuelve a apuntar
 * (4-7). El impacto cae a los 0,075 s, justo cuando el golpe cuenta
 * (`impacto` en data/melee.js). Ángulos en el dibujo: 0 es hacia adelante.
 */
const GOLPE = {
  // 🔁 Al cargar (0-2), la mano un poco más baja y adelante: el revólver tocaba el borde de
  // arriba del cuadro, y de costado la mano caía sobre la cara (piel sobre piel) *(los jueces)*:
  // ahora sube por delante de la cara.
  brazo: [-0.7, -0.8, -0.9, 0.35, 0.6, 0.45, 0.25, 0.1],
  inclina: [0, -1, -1, 1, 1, 1, 0, 0],
  baja: [0, 0, 0, 1, 1, 0, 0, 0],
};

/**
 * 🆕 EL CULATAZO CON EL ARMA LARGA, distinto para cada una *(Santi: "estas
 * dos armas pegarían distinto con la culata"; aprobó los cuadros)*. 8 cuadros
 * en 0,28 s (`armaLarga` en data/melee.js); el impacto es el cuadro 3.
 * Cada cuadro, puesto a mano: `r` hacia dónde apunta el CAÑO (de a 22,5°,
 * mirando a la derecha: 0 adelante, -4 arriba, 8 atrás; pasado 4 o -4 es el
 * dibujo del arma en espejo, con la culata adelante), `mano` dónde va la mano
 * del gatillo desde el hombro, y el cuerpo (`inclina`, `baja`). `cruzada`
 * es volver a llevarla cruzada. En el impacto, `estela` (puntos desde el
 * hombro) y `destello` (desde la mano, en la culata).
 *
 *  EL WINCHESTER, EN ARCO: lo lleva atrás (la culata detrás de la cadera),
 *  la culata viene por abajo y sube hasta la cabeza del otro con el caño
 *  apuntando atrás y abajo; sigue un poco y vuelve a cruzarlo.
 *  LA ESCOPETA, DE UN EMPUJÓN: la recoge contra el pecho con la culata
 *  adelante y la empuja derecho con los dos brazos, como un ariete; el cuerpo
 *  se tira adelante, y en vez de estela, líneas rectas de velocidad.
 */
/**
 * 🆕 EL TAJO DEL CUCHILLO, en 8 cuadros (`tajo` 0-7, en 0,34 s; el impacto
 * es el 3) *(Santi aprobó el plan: "sí, vamos con la B y quiero la vaina")*.
 * Con la MANO LIBRE, sin soltar el arma de fuego: la saca de la vaina, la
 * lleva atrás a la altura del hombro, corta cruzando por delante a la altura
 * del cuello del otro (estela finita y un brillo en la punta), frena y la
 * guarda. Con el arma larga, la mano izquierda suelta el guardamanos y el
 * arma queda cruzada en la otra. Cada cuadro, puesto a mano: `mano` desde el
 * hombro del brazo libre (mirando a la derecha), `r` hacia dónde apunta la
 * hoja (de a 22,5°; pasado 4 o -4, el dibujo en espejo), `delante` si el
 * brazo va por delante del cuerpo, `vaina` si la mano está en la vaina.
 *
 * 🔁 LA CURVA BLANCA DEL TAJO *(Santi: "no quiero que esté esa línea abajo
 * blanca, sino una curva blanca que indique el movimiento del cuchillo")*: el
 * rastro de la PUNTA del cuchillo, una curva que pasa por donde estuvo la
 * punta en los dos cuadros anteriores y llega a donde está ahora (`curva`,
 * del cuadro 2 al 5). Blanca, con la cola gris; sólo en el aire, nunca por
 * encima del cuerpo, la cara o el arma (por detrás de la cabeza se corta,
 * como el cuchillo).
 */
const TAJO = [
  { vaina: true, r: 4, inclina: 0, baja: 0 },
  // En diagonal de frente el brazo izquierdo es el de allá: lo levanta por encima
  // de su hombro (llevado atrás, el cuchillo asomaba del otro lado de la cara).
  { mano: [-3, 0], r: -6, inclina: -1, baja: 0, diagF: { mano: [1, -2], r: -4 } },
  // De frente, a la altura del pecho y acostado: más arriba le cruzaba la cara.
  { mano: [3, -1], r: -1, inclina: 0, baja: 0, delante: true, curva: true, frente: { mano: [2, 2], r: 0 } },
  { mano: [7, -1], r: 0, inclina: 1, baja: 1, delante: true, curva: true, brillo: true },
  { mano: [6, 3], r: 2, inclina: 1, baja: 0, delante: true, curva: true },
  { mano: [4, 5], r: 3, inclina: 0, baja: 0, delante: true, curva: true },
  { mano: [1, 5], r: 4, inclina: 0, baja: 0, delante: true, haciaVaina: true },
  { vaina: true, r: 4, inclina: 0, baja: 0 },
];
/**
 * 🆕 LA VAINA DEL CUCHILLO, colgada del lado IZQUIERDO de la cintura, con el
 * mango asomando arriba *(Santi: "quiero la vaina"; "debería buscar el cuchillo
 * en la izquierda de su cintura y guardarlo allí también")*: si compraste el
 * cuchillo, se ve que lo llevás. De frente queda del otro lado de la mano
 * libre, así que la mano cruza por delante del cuerpo para sacarlo. Puesta a
 * mano por vista; de costado queda del lado de allá, tapada por el cuerpo. `mano` es dónde la agarra la mano. Las
 * dos primeras filas son el mango: mientras cortás, no están.
 */
const VAINA = {
  frente: { mapa: mapa(14, ['...........y', '...........Y', '...........J', '...........M', '...........M', '...........m']), mano: [11, 14] },
  diagF: { mapa: mapa(14, ['...........y', '...........Y', '...........J', '...........M', '...........M', '...........m']), mano: [11, 14] },
  espalda: { mapa: mapa(14, ['........y', '........Y', '........J', '........M', '........M', '........m']), mano: [8, 14] },
  diagE: { mapa: mapa(14, ['........y', '........Y', '........J', '........M', '........M', '........m']), mano: [8, 14] },
  lado: { mapa: null, mano: [8, 15] },
};
const GOLPE_LARGA = {
  winchester: [
    { r: -2, mano: [-1, 3], inclina: -1, baja: 0 },
    { r: -4, mano: [2, 3], inclina: -1, baja: 0 },
    { r: -6, mano: [1, 2], inclina: 0, baja: 0 },
    { r: 7, mano: [3, -1], inclina: 1, baja: 1,
      estela: [[4, 7], [6, 7], [8, 6], [9, 5], [10, 3], [11, 1], [11, -1]], destello: [6, -2] },
    // 🔁 Después del impacto, el caño derecho hacia atrás: en diagonal, con el cuerpo tapando el
    // medio, el rifle se veía partido en dos *(los jueces)*.
    { r: 8, mano: [3, -1], inclina: 1, baja: 1 },
    { r: 8, mano: [2, 0], inclina: 1, baja: 0 },
    { r: -3, mano: [2, 3], inclina: 0, baja: 0 },
    { cruzada: true, inclina: 0, baja: 0 },
  ],
  escopeta: [
    { r: 8, mano: [0, 2], inclina: 0, baja: 0 },
    { r: 8, mano: [-2, 2], inclina: -1, baja: 0 },
    { r: 7, mano: [2, 1], inclina: 0, baja: 0 },
    { r: 7, mano: [6, 0], inclina: 1, baja: 1,
      estela: [[-4, -3], [-5, -3], [-6, -3], [-3, 0], [-4, 0], [-5, 0], [-6, 0], [-7, 0], [-4, 3], [-5, 3], [-6, 3]], destello: [6, -2] },
    { r: 7, mano: [5, 0], inclina: 1, baja: 1 },
    { r: 8, mano: [4, 1], inclina: 1, baja: 0 },
    { r: 8, mano: [1, 2], inclina: 0, baja: 0 },
    { cruzada: true, inclina: 0, baja: 0 },
  ],
};

/**
 * 🆕 EL WINCHESTER Y LA ESCOPETA, CON LAS DOS MANOS *(Santi: "la escopeta no
 * puede ir en un solo brazo al igual que el Winchester… al moverse, el
 * personaje corra con el arma delante de su cuerpo llevándolo con las dos
 * manos. Si se queda quieto o se cubre con shift lo apunta hacia adelante…
 * Esto no debería condicionar el como se juega, sino simplemente animaciones
 * realistas")*.
 *
 * `empuna` va de 0 a 1 (lo calcula player.js): 0 es CRUZADA delante del
 * pecho (la mano del gatillo en la cadera, el caño arriba y al costado), 1 es
 * APUNTANDO (la culata al hombro, el caño hacia la mira). En el medio, el arma
 * pasa de una a otra (se dibuja en 4 pasos). La mano izquierda sostiene el
 * guardamanos: el brazo libre deja de hamacarse.
 */
/**
 * 🆕 EL BRAZO DEL REVÓLVER, puesto a mano por dirección (de -4, derecho para
 * arriba, a 4, derecho para abajo; hacia la izquierda en espejo): dónde van el
 * codo y la mano, en puntos desde el hombro, mirando a la derecha. BAJO: el
 * codo doblado y el revólver tres puntos más abajo que con el brazo recto de
 * antes, a la altura del pecho. RECTO (apuntando o recién disparaste): el
 * brazo estirado y el revólver un punto más arriba que antes.
 */
const BRAZO_REVOLVER = {
  bajo: [
    { codo: [1, 4], mano: [0, 2] },   // -4 derecho para arriba
    { codo: [1, 4], mano: [2, 1] },   // -3
    { codo: [2, 4], mano: [4, 1] },   // -2
    { codo: [2, 4], mano: [6, 2] },   // -1
    { codo: [1, 4], mano: [6, 5] },   //  0 al frente
    { codo: [1, 5], mano: [6, 7] },   //  1
    { codo: [0, 5], mano: [3, 7] },   //  2
    { codo: [0, 4], mano: [2, 6] },   //  3
    { codo: [0, 4], mano: [0, 6] },   //  4 derecho para abajo
  ],
  recto: [
    { mano: [0, -2] }, { mano: [2, -3] }, { mano: [5, -2] }, { mano: [7, -2] },
    { mano: [6, 1] },
    // (Derecho para abajo es de frente: la mano hacia el medio del pecho, apuntándonos.)
    { mano: [6, 4] }, { mano: [3, 4] }, { mano: [2, 2] }, { mano: [3, 1] },
  ],
};
/**
 * 🔁 LA MOCHILA: UNA MANTA ENROLLADA ARRIBA Y UN MORRAL DE CUERO *(Santi: "la
 * mochila es un cuadrado marrón sin textura… no se parece a un personaje de
 * Among Us"; "prefiero que no se vean las correas por sobre el chaleco")*.
 * Antes, de espaldas ni se veía: se dibujaba antes que el torso y el chaleco
 * la tapaba.
 *
 * 🔁 Entre los brazos, sin pisarlos *(Santi: la manta larga y clara "se
 * confunde con el brazo y el brazo con la manta, haciendo parecer otra vez que
 * tiene una espalda ancha"; eligió la 2b y pidió que "los brazos no se
 * superpongan a la manta en las diagonales" y que el morral "se sienta como
 * que está separado del cuerpo")*. La manta es un rollo corto de lana roja
 * (luz arriba, sombra abajo) con dos rayas claras y las puntas oscuras, un
 * punto más abajo que el pañuelo, así entre los dos asoma el chaleco y no se
 * leen como un cuello. El morral va debajo, con solapa y hebilla, y un borde
 * oscuro a los costados y abajo que lo despega del chaleco. CRECE para abajo
 * con lo que llevás (`mochila` de 1 a 4), nunca a los costados, que es donde
 * están los brazos. Cada vista y cada tamaño, dibujado a mano; hacia la
 * izquierda, en espejo. De frente no se ve.
 */
const MOCHILA = {
  espalda: {
    punta: [10, 8],
    manta: mapa(9, [
      '.......XeNNNeX',
      '.......NEZZZEN',
      '.......XiXXXiX',
    ]),
    morral: [null,
      mapa(12, ['........MJJJM', '........MMYMM', '........mmmmm', '.........mmm', '.........www']),
      mapa(12, ['........MJJJM', '........MMYMM', '........mmmmm', '........JMMMm', '.........mmm', '.........www']),
      mapa(12, ['........MJJJM', '........MMYMM', '........mmmmm', '........JMMMm', '........JMMMm', '.........mmm', '.........www']),
      mapa(12, ['........MJJJM', '........MMYMM', '........mmmmm', '........JMMMm', '........JMMMm', '........JMMMm', '.........mmm', '.........www']),
    ],
  },
  // Tres cuartos de espaldas: la manta, justo entre los brazos (no los pisa),
  // con la punta de acá vista de frente (el espiral, a la derecha); el morral
  // muestra el costado, en sombra.
  diagE: {
    punta: [11, 8],
    manta: mapa(9, [
      '........XeNeZ',
      '........NEZEN',
      '........XiXiZ',
    ]),
    morral: [null,
      mapa(12, ['........MJJJg', '........MMYMg', '........mmmmg', '.........mmg', '.........www']),
      mapa(12, ['........MJJJg', '........MMYMg', '........mmmmg', '........JMMmg', '.........mmg', '.........www']),
      mapa(12, ['........MJJJg', '........MMYMg', '........mmmmg', '........JMMmg', '........JMMmg', '.........mmg', '.........www']),
      mapa(12, ['........MJJJg', '........MMYMg', '........mmmmg', '........JMMmg', '........JMMmg', '........JMMmg', '.........mmg', '.........www']),
    ],
  },
  // De costado, detrás de la espalda: la punta roja de la manta con su espiral, arriba del morral.
  lado: {
    manta: mapa(7, [
      '...NZNX',
      '...ZXZX',
      '...XZXX',
    ]),
    morral: [null,
      mapa(10, ['...JJJJ', '...mMMM', '...mMYM', '....mmm']),
      mapa(10, ['...JJJJ', '...mMMM', '...mMYM', '...mMMM', '....mmm']),
      mapa(10, ['...JJJJ', '..mMMMM', '..mMMYM', '..mMMMM', '..mMMMM', '...mmmm']),
      mapa(10, ['...JJJJ', '..mMMMM', '..mMMYM', '.mJMMMM', '.mJMMMM', '.mMMMMM', '..mmmmm']),
    ],
  },
};
/**
 * 🆕 EL REVÓLVER ENFUNDADO (P3a: el guardia patrulla con el revólver en la
 * funda y lo saca al entrar en combate *(Santi: "el revólver va enfundado")*):
 * la culata asoma de la funda, por encima del cinto, inclinada hacia atrás.
 * Puesta a mano por vista, en los colores del arma (W w la madera clara, d el
 * metal). De costado la funda está en la cadera de acá; de frente y en
 * diagonal de frente, a la izquierda de la pantalla (la cadera derecha).
 */
const CULATA_ENFUNDADA = {
  lado: mapa(15, ['......Ww', '.......wd']),
  frente: mapa(14, ['.....W', '.....ww', '......d']),
  diagF: mapa(14, ['.....W', '.....ww', '......d']),
  espalda: mapa(14, ['...............W', '..............ww', '..............d']),
  diagE: mapa(14, ['..............W', '.............ww', '.............d']),
};
/**
 * 🆕 P3c · LA SEGUNDA FUNDA (el Pistolero, `doble`): del otro lado de la cadera, a mano por vista
 * (de costado queda del lado de allá y no se ve). `culata`, la del revólver enfundado; `funda`, el
 * cuero, que queda aunque lo haya sacado.
 */
const SEGUNDA_FUNDA = {
  frente: { culata: mapa(14, ['................W', '...............ww', '...............d']), funda: mapa(17, ['...............F', '...............F', '...............F', '..............f']) },
  diagF: { culata: mapa(14, ['................W', '...............ww', '...............d']), funda: mapa(17, ['...............F', '...............F', '...............F', '..............f']) },
  espalda: { culata: mapa(14, ['......W', '......ww', '.......d']), funda: mapa(17, ['......F', '......F', '......F', '......f']) },
  diagE: { culata: mapa(14, ['......W', '......ww', '.......d']), funda: mapa(17, ['......F', '......F', '......F', '......f']) },
};

/**
 * 🆕 DESENFUNDAR (P3a, el guardia la primera vez que pelea): `desenfunda` 0-2,
 * y después la pose de siempre. 0 la mano agarra la culata (todavía en la
 * funda); 1 lo saca para arriba, el caño apuntando al piso; 2 lo trae hacia
 * adelante, a mitad de camino de la pose. `culata` es dónde está la culata
 * enfundada, en puntos desde el hombro del arma, por vista.
 */
const DESENFUNDE = { culata: { lado: [-2, 6], frente: [-1, 6], diagF: [-1, 6], espalda: [1, 6], diagE: [0, 6] } };
/**
 * 🆕 ATURDIDO (P3a: el guardia que recibe un golpe), 4 cuadros: 0 el golpe lo
 * echa atrás (el cuerpo y la cabeza para atrás, los brazos sueltos), 1 se le
 * aflojan las piernas (baja un punto), 2 y 3 se tambalea (la cabeza de un lado
 * al otro) hasta que se repone. El arma cae: el revólver apunta al piso
 * (`r`, de a 22,5°) y el arma larga queda cruzada. `ida` es el brazo libre.
 */
const ATURDIDO = [
  { inclina: -1, baja: 0, cabeza: -1, r: 3, ida: -0.6 },
  { inclina: -1, baja: 1, cabeza: -1, r: 3, ida: -0.4 },
  { inclina: 0, baja: 1, cabeza: -1, r: 3, ida: 0.2 },
  { inclina: 0, baja: 1, cabeza: 1, r: 3, ida: -0.2 },
];
/**
 * 🆕 LOS BRAZOS EN OTRAS POSES (P3a), puestos a mano por vista: cada brazo es
 * hombro → codo → mano, en puntos del dibujo; `atras` si va detrás del cuerpo
 * (el de allá). El primero es siempre el derecho.
 *  arriba  las manos arriba (el rendido, el pasajero asaltado): los codos
 *          afuera y las manos a los costados del ala; el derecho puede llevar
 *          el pañuelo blanco (`bandera`).
 *  cartas  sentado jugando: las dos manos juntas delante de la panza con las
 *          cartas (de espaldas no se ven: el cuerpo las tapa).
 */
const BRAZOS = {
  // 🔁 Las manos POR ENCIMA del ala, con el brazo de su largo *(los jueces: con el ala ancha del
  // pasajero las manos quedaban debajo y se leía "se agarra el sombrero", no "me rindo")*.
  arriba: {
    lado: [{ p: [[10, 9], [13, 5], [14, 0]] }, { p: [[9, 9], [10, 5], [10, 0]], atras: true }],
    frente: [{ p: [[7, 9], [4, 5], [4, 0]] }, { p: [[13, 9], [16, 5], [16, 0]] }],
    diagF: [{ p: [[7, 9], [4, 5], [4, 0]] }, { p: [[13, 9], [16, 5], [16, 0]], atras: true }],
    espalda: [{ p: [[13, 9], [16, 5], [16, 0]] }, { p: [[6, 9], [3, 5], [3, 0]] }],
    diagE: [{ p: [[13, 9], [16, 5], [16, 0]] }, { p: [[6, 9], [3, 5], [3, 0]], atras: true }],
  },
  // 🆕 CUBRIÉNDOSE (el pasajero en el pánico, de rodillas en el piso) *(Santi eligió la B)*: las
  // manos en la cabeza y los codos afuera. Sólo de frente y de espaldas: mira al pasillo.
  cubrirse: {
    // 🔁 De frente las manos van detrás de la cabeza y no se ven: sólo los codos *(Santi)*.
    // (La derecha en la columna 11: en la 12 asomaba al costado del bombín, que es angosto.)
    frente: [{ p: [[7, 9], [4, 6], [8, 2]], bajo: true }, { p: [[13, 9], [16, 6], [11, 2]], bajo: true }],
    espalda: [{ p: [[13, 9], [16, 6], [12, 2]] }, { p: [[6, 9], [3, 6], [7, 2]] }],
  },
  /**
   * 🆕 DORMIDO ACOSTADO EN EL BANCO DEL COMEDOR (de frente, acostado a lo largo del banco) *(Santi: "la
   * misma silueta que un pasajero de frente solo que tumbada, una mano y la otra sobre el pecho")*: el
   * brazo de afuera colgando del banco y la mano del otro sobre el pecho. `acostadoDer`, colgando a la
   * derecha (del otro lado de la mesa).
   */
  acostado: {
    // (🔁 La mano más afuera, en el aire al costado del banco *(Santi: "que el brazo pueda flotar y no
    // quedar contra el banco")*.)
    frente: [{ p: [[7, 9], [3, 11], [1, 14]] }, { p: [[13, 9], [14, 12], [10, 11]] }],
  },
  acostadoDer: {
    frente: [{ p: [[13, 9], [17, 11], [19, 14]] }, { p: [[7, 9], [6, 12], [10, 11]] }],
  },
  // 🆕 Respirando *(Santi)*: al tomar aire la mano sobre el pecho sube (`Medio`, un punto; `Aire`, el
  // pecho lleno, dos), y al soltarlo baja de a uno (ver passenger.js).
  acostadoMedio: {
    frente: [{ p: [[7, 9], [3, 11], [1, 14]] }, { p: [[13, 9], [14, 11], [10, 10]] }],
  },
  acostadoDerMedio: {
    frente: [{ p: [[13, 9], [17, 11], [19, 14]] }, { p: [[7, 9], [6, 11], [10, 10]] }],
  },
  acostadoAire: {
    frente: [{ p: [[7, 9], [3, 11], [1, 14]] }, { p: [[13, 9], [14, 10], [10, 9]] }],
  },
  acostadoDerAire: {
    frente: [{ p: [[13, 9], [17, 11], [19, 14]] }, { p: [[7, 9], [6, 10], [10, 9]] }],
  },
  cartas: {
    lado: [{ p: [[10, 9], [11, 13], [13, 13]] }, { p: [[9, 9], [10, 13], [12, 12]], atras: true }],
    frente: [{ p: [[7, 9], [7, 12], [8, 14]] }, { p: [[13, 9], [13, 12], [11, 14]] }],
    diagF: [{ p: [[7, 9], [8, 13], [10, 14]] }, { p: [[13, 9], [13, 12], [12, 13]], atras: true }],
    espalda: [{ p: [[13, 9], [14, 12], [13, 14]] }, { p: [[6, 9], [5, 12], [6, 14]] }],
    diagE: [{ p: [[13, 9], [14, 12], [14, 14]] }, { p: [[6, 9], [5, 12], [6, 14]] }],
  },
};
/** Las cartas en la mano (blancas con un punto rojo: crema se perdían contra la camisa), por vista; de espaldas no se ven. */
const CARTAS = {
  lado: mapa(11, ['.............Lk', '.............LL']),
  frente: mapa(12, ['.........LkL', '.........LLL']),
  diagF: mapa(12, ['..........LkL', '..........LLL']),
};
/** El pañuelo blanco del rendido, arriba de la mano derecha (desde la mano). */
const PANUELO_BLANCO = [[-1, -3, 30], [0, -3, 30], [1, -3, 29], [-1, -2, 30], [0, -2, 30], [1, -2, 25], [0, -1, 25]];
const CRUZADA = { lado: { mano: [11, 15], ang: -1.3 }, otra: { mano: [12, 16], ang: -2.15 }, frontal: { mano: [8, 16], ang: -0.99 } };

/**
 * `persona` (P3a, la gente del tren): otro personaje sobre el mismo esqueleto.
 * `colores` cambia qué color es cada letra (una letra en null no se dibuja),
 * `cabeza` es la lista de mapas que va en lugar de la cabeza del jugador
 * (cara, pelo, barba, sombrero…) y `torso` el torso. `enfundado`: el
 * revólver en la funda (ver CULATA_ENFUNDADA).
 */
/**
 * 🆕 EL PAÑUELO SUBIDO EN LOS ASALTOS (`mascara`) *(Santi: "en el campamento y pueblo
 * está así normal, pero en los asaltos se sube el pañuelo")*: tapa de la nariz a la
 * barbilla y cuelga en punta debajo del mentón; de espaldas se ve la tira con el nudo
 * atrás. Reemplaza las cuatro filas de abajo de la cabeza (la cara y el pañuelo), y
 * en el torso se saca la punta que colgaba del cuello (las dos filas de arriba).
 */
const CARA_ASALTO = {
  lado: ['........qpPPp', '........rRRRRS', '.........rRRS', '..........rS'],
  frente: ['........qpppq', '........RRRRR', '........rRRRr', '.........rRr'],
  diagF: ['........qpppp', '........rRRRRS', '.........rRRRS', '..........rRS'],
  diagE: ['.........qBBBP', '.........rRSRr', '.........qBSBP', '..........ppp'],
  espalda: ['........qBBBq', '........rRSRr', '........qBSBq', '.........ppp'],
};
const conMascara = {};
function partesConMascara(vista) {
  if (conMascara[vista]) return conMascara[vista];
  const V = VISTAS[vista];
  return (conMascara[vista] = {
    cabeza: { y: V.cabeza.y, filas: [...V.cabeza.filas.slice(0, 5), ...CARA_ASALTO[vista]] },
    torso: { y: V.torso.y, filas: V.torso.filas.map((f, j) => (j < 2 ? f.replace(/[RSrz]/g, 'V') : f)) },
  });
}
/**
 * 🆕 EL CUERVO DEL PAÑUELO *(Santi: "El Cuervo asaltó el de las 6:00. Solo dejó un
 * sobreviviente"; eligió el 5 de seis, con la cabeza un punto más corta y las alas
 * sin llegar al borde)*: negro, en puntos finos (1×1, un tercio de punto), encima
 * del dibujo. Las alas abiertas con las puntas para arriba, el cuerpo, la cabeza y
 * la cola abierta en la punta del pañuelo. Sólo de frente y en diagonal de frente
 * (de costado y de espaldas el pañuelo queda de perfil o atrás). `desde` es el
 * punto de arriba a la izquierda del pañuelo, antes de mover la cabeza.
 */
const CUERVO = {
  filas: [
    '.##.........##.',
    '..###.....###..',
    '...###.#.###...',
    '...#########...',
    '.....#####.....',
    '......###......',
    '.....#####.....',
    '....#.#.#.#....',
  ],
  desde: { frente: [8, 5], diagF: [9, 5] },
  // 🔁 Negro rojizo, como teñido en el pañuelo *(Santi: "que no resalte tanto")*, y con la luz del
  // lugar: de noche pasa a negro y se sigue viendo sobre el pañuelo oscurecido (sin luz, desaparecía).
  color: 39,
};
// ------------------------------------------------------------------ cuerpos y chaqueta
/**
 * 🆕 P3b · B3-B4: LOS CUERPOS Y LA CHAQUETA, sobre las formas que aprobó Santi en los
 * prototipos (ver NOTAS, "P3b"). Cada punto se marca con la parte que lo pintó
 * (`PARTE`); al final el torso se ensancha fila por fila (de la 8, los hombros, a la
 * 17, la cadera) y los brazos se corren enteros, con la mano y el arma, así sirve en
 * todas las poses *(Santi: "los brazos siempre van rectos, el brazo no se adapta al
 * cuerpo"; el gordito es el único cuyos brazos acompañan el torso)*.
 *  filas    cuánto se ensancha cada fila del torso, por lado
 *  brazos   cuánto se corren los brazos (el gordito: lo de cada fila)
 *  lado     de costado: [fila, puntos] adelante (negativo: se saca); `espalda` y
 *           `piernas`, un punto menos atrás y en las piernas (el flaco)
 */
export const PARTE = { cuerpo: 1, brazo: 2, cabeza: 3, piernas: 4, brazoAtras: 5, brazoBajoCabeza: 6, silla: 7 };
export const CUERPOS = {
  normal: { filas: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], brazos: 0, lado: [] },
  // Un punto más en el pecho y dos desde la panza: angosto arriba, ancho abajo.
  gordito: { filas: [1, 1, 1, 1, 2, 2, 2, 2, 2, 2], brazosPorFila: true, lado: [[10, 1], [11, 2], [12, 2], [13, 2], [14, 2], [15, 2], [16, 2], [17, 1]] },
  flaco: { filas: [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1], brazos: -1, lado: [[9, -1], [10, -1], [11, -1], [12, -1], [13, -1], [14, -1], [15, -1], [16, -1]], espalda: true, piernas: true },
  // Dos más en los hombros, que se angostan hasta la cintura; entre el brazo y las costillas, aire.
  anchos: { filas: [2, 2, 2, 1, 1, 1, 0, 0, 0, 0], brazos: 2, lado: [[9, 1], [10, 1], [11, 1], [12, 1]] },
};
/**
 * La panza del gordito, de frente: las solapas del chaleco desprendido, dos columnas por
 * lado (la de la izquierda a la luz, la de la derecha en sombra), y la camisa redonda al
 * medio *(Santi: "dos hileras de dos pixeles de ancho rojos por lado y una blanca al
 * medio"; "que parezca que tiene un círculo en la panza")*. Fila por fila (de la 8 a la
 * 15), de izquierda a derecha: 0 luz, 1 medio, 2 sombra, 3 más sombra.
 */
const PANZA_REDONDA = [
  [1, 1, 1, 1, 1], [1, 1, 1, 1, 2], [2, 1, 1, 1, 2], [1, 0, 0, 1, 2],
  [1, 0, 0, 1, 3], [1, 1, 1, 2, 3], [2, 1, 2, 2, 3], [3, 2, 3, 3, 3],
];

export function cuadroJugador({ vista, piernas, arma, ang, mochila, fino, golpe, empuna, tajo, vaina, persona, enfundado, desenfunda, aturdido, brazos, bandera, mascara, arremangada, forma, doble, dobleModo = null, colores = null }) {
  // (🤝 `colores`: el compañero, con el dibujo del jugador y otros colores, provisorio: ver systems/companero.js.)
  const C = persona ? { ...COLORES, ...persona.colores } : colores ? { ...COLORES, ...colores } : COLORES;
  // 🆕 Las manos: con guantes (el rico, ver GUANTES_RICO en gente.js), de su color; si no, la piel.
  const MP = C.mP ?? C.P, Mp = C.mp ?? C.p, Mq = C.mq ?? C.q;
  const TJ = tajo != null ? TAJO[tajo] : null;
  /**
   * 🔁 DIESTRO EN TODAS LAS VISTAS *(Santi: "la vaina está del lado izquierdo de
   * la cintura y el personaje debería buscar el cuchillo justamente con su mano
   * izquierda"; eligió la A)*. De frente y en diagonal de frente el arma estaba
   * dibujada en la mano izquierda; ahora va en la derecha, que para nosotros
   * queda a la izquierda de la pantalla, y la izquierda queda libre para el
   * cuchillo. De frente, los golpes (culatazos y tajo) salen hacia afuera, del
   * lado de la mano que pega (`sx` -1): hacia adentro el brazo le taparía la
   * cara. En diagonal de frente salen hacia adelante, como de costado.
   */
  const frontal = vista === 'frente' || vista === 'diagF';
  const sx = vista === 'frente' ? -1 : 1;
  const espejoAng = (a) => (sx < 0 ? Math.PI - a : a);
  // El culatazo: con el arma larga, su cuadro (GOLPE_LARGA); si no, el del revólver.
  const GL = golpe != null && GOLPE_LARGA[arma] ? GOLPE_LARGA[arma][golpe] : null;
  if (golpe != null) ang = GL ? (GL.cruzada ? -1.3 : espejoAng(GL.r * Math.PI / 8)) : espejoAng(GOLPE.brazo[golpe]);
  const AT = aturdido != null ? ATURDIDO[aturdido] : null;
  if (AT) { ang = espejoAng(AT.r * Math.PI / 8); empuna = 0; }
  const V0 = VISTAS[vista];
  const V = mascara && !persona ? { ...V0, ...partesConMascara(vista) } : V0;
  const idx = new Int16Array(ANCHO * ALTO).fill(-1);
  // De qué parte es cada punto (ver PARTE): lo usan los cuerpos y la chaqueta.
  const duenio = new Uint8Array(ANCHO * ALTO);
  let parte = PARTE.cuerpo;
  const con = (p, f) => { const antes = parte; parte = p; f(); parte = antes; };
  const poner = (x, y, i) => {
    if (i == null) return;
    x += OX; y += OY;
    if (x >= 0 && y >= 0 && x < ANCHO && y < ALTO) { idx[y * ANCHO + x] = i; duenio[y * ANCHO + x] = parte; }
  };
  const dibujarMapa = (m, dy = 0, dx = 0, tabla = C) => m.filas.forEach((fila, j) => {
    const corre = typeof dx === 'function' ? dx(j) : dx;
    for (let x = 0; x < fila.length; x++) if (fila[x] !== '.') poner(x + corre, m.y + j + dy, tabla[fila[x]]);
  });
  /**
   * 🆕 EL TORSO, Y DÓNDE TERMINA ADELANTE CADA FILA (`frenteTorso`, en el lienzo): de costado, la panza
   * del gordito, el pecho del de hombros anchos y lo que se le saca al flaco van pegados al torso, no al
   * brazo *(Santi: "tomá muy en serio la panza")*: medidos desde el brazo, caminando la panza se corría
   * con él en escalerita y la mano del brazo de atrás quedaba entre el cuerpo y la panza.
   */
  const frenteTorso = new Int16Array(ALTO).fill(-1);
  const dibujarTorso = (m, dy, dx) => {
    dibujarMapa(m, dy, dx);
    m.filas.forEach((fila, j) => {
      const u = fila.replace(/\.+$/, '').length - 1, y = m.y + j + dy + OY;
      if (u >= 0 && y >= 0 && y < ALTO) frenteTorso[y] = u + dx(j) + OX;
    });
  };
  /**
   * Cuánto baja el cuerpo: lo dice cada cuadro (PASOS). Agachado y quieto, 3.
   * Trotando, de costado el cuerpo va inclinado un punto hacia adelante.
   */
  const tipo = PASOS[piernas[0]] && /^\d$/.test(piernas.slice(1)) ? piernas[0] : null;
  const k = tipo ? +piernas[1] : 0;
  const baja = (tipo ? PASOS[tipo].baja[k] : piernas === 'agachado' ? 3 : piernas === 'sentado' || piernas === 'sentadoApoyado' ? 4 : piernas === 'rodillas' ? 5 : piernas === 'piso' ? 8 : /^M\d$/.test(piernas) ? MONTA_BAJA[+piernas[1]] : 0) + (GL ? GL.baja : golpe != null ? GOLPE.baja[golpe] : TJ ? TJ.baja : AT ? AT.baja : 0);
  const deCostado = vista === 'lado' || vista.startsWith('diag');
  const inclina = AT ? (deCostado ? AT.inclina : 0) : TJ ? (deCostado ? TJ.inclina : 0) : golpe != null ? (deCostado ? (GL ? GL.inclina : GOLPE.inclina[golpe]) : 0) : vista === 'lado' && tipo === 'R' ? 1 : piernas === 'piso' && deCostado ? 1 : 0;
  /**
   * 🔁 AGACHADO, ENCORVADO *(Santi: "el cuerpo, torso y cabeza, debería
   * inclinarse un poco hacia adelante y quedar apenas encorvado")*: la cabeza
   * se hunde un punto entre los hombros y, de costado, va dos puntos adelante
   * y la mitad de arriba del torso uno (en las diagonales, la cabeza uno). De
   * frente y de espaldas sólo se hunde: hacia la cámara no hay adelante que
   * mostrar.
   */
  const encorva = piernas === 'agachado' || tipo === 'G';
  const lomo = encorva && vista === 'lado' ? 1 : 0;
  const cabezaX = (encorva ? (vista === 'lado' ? 2 : vista.startsWith('diag') ? 1 : 0) : 0) + (AT ? AT.cabeza : 0);
  const cabezaY = encorva ? 1 : 0;
  const [hx, hy] = [V.hombro[0] + inclina + lomo, V.hombro[1] + baja];
  const dir = [Math.cos(ang), Math.sin(ang)];
  // El arma larga, con las dos manos: dónde va cada mano, la culata y la boca.
  let larga = null;
  if (arma === 'winchester' || arma === 'escopeta') {
    const t = AT ? 0 : GL ? (GL.cruzada ? 0 : 1) : golpe != null ? 1 : TJ ? 0 : Math.max(0, Math.min(1, empuna ?? 1));
    const P = vista === 'lado' ? CRUZADA.lado : frontal ? CRUZADA.frontal : CRUZADA.otra;
    const cadera = [P.mano[0] + inclina + lomo, P.mano[1] + baja];
    // Apuntando, la mano adelante del hombro; de frente un poco más, así la culata
    // queda apoyada en el hombro y no asoma al lado de la cara.
    // (🔁 En diagonal de frente, 2: con 4 la culata quedaba encima del pecho, mezclada con el chaleco.)
    const adelante = vista === 'frente' ? 4 : 2;
    // 🔁 Derecho hacia nosotros, la mano del gatillo junto al hombro (el arma viene hacia la cámara).
    const haciaNos = frontal && Math.round(ang / (Math.PI / 8)) === 4;
    const hombro = haciaNos ? [hx + 1, hy + 2] : [hx + dir[0] * adelante, hy + dir[1] * adelante];
    let da = ang - P.ang;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    // Del todo cruzada, su propio dibujo (de costado, en espejo); si no, el de la dirección.
    const A = t === 0 ? armaCruzada(arma, vista === 'lado' || frontal) : GL ? armaEn(arma, espejoAng(GL.r * Math.PI / 8)) : armaEn(arma, P.ang + da * t);
    const d = [Math.cos(A.angulo), Math.sin(A.angulo)];
    const mano = GL && !GL.cruzada ? [hx + GL.mano[0] * sx, hy + GL.mano[1]]
      : [Math.round(cadera[0] + (hombro[0] - cadera[0]) * t), Math.round(cadera[1] + (hombro[1] - cadera[1]) * t)];
    const en = (p) => [mano[0] + p[0], mano[1] + p[1]];
    larga = { t, d, mano, A, apoyo: en(A.apoyo), boca: en(A.boca) };
  }
  // Apuntando para arriba (hacia el fondo), el brazo va detrás del cuerpo.
  // (En el culatazo nunca: el brazo levantado tiene que verse.) El arma larga
  // cruzada, de espaldas, va delante del pecho: o sea, detrás para nosotros.
  /**
   * 🔁 DELANTE O DETRÁS DEL CUERPO, por vista *(Santi: "se superponen a los
   * pixeles del personaje (cuando está de espaldas)")*. De espaldas, apuntando
   * hacia arriba, el arma está delante del pecho: para nosotros, detrás. En
   * tres cuartos de espaldas el brazo del arma es el de acá: va delante, salvo
   * apuntando casi derecho para arriba. De costado, siempre delante (es el
   * brazo de acá). La cruzada, de espaldas, detrás. En el culatazo, nunca.
   */
  const rArma = Math.round(Math.atan2(dir[1], dir[0]) / (Math.PI / 8));
  const detras = !arma || golpe != null || desenfunda != null ? false
    : larga && larga.t < 0.5 ? vista === 'espalda' || vista === 'diagE'
      : vista === 'espalda' ? rArma < 0
        : vista === 'lado' ? false
          // 🔁 De tres cuartos de espaldas, el arma larga va entera detrás del
          // cuerpo *(Santi: "el brazo izquierdo se ve, cuando debería estar
          // hacia adelante… la culata… también quedó como el brazo")*: se ve
          // la espalda limpia y asoma el caño por encima del hombro.
          : vista === 'diagE' && larga ? true
            : rArma <= -3;

  let boca = null;
  /**
   * 🆕 LA MANGA ARREMANGADA (P3b · B3) *(Santi: "para que la camisa arremangada no se
   * vea como una camiseta apretada, debería dar la sensación de que hay un pliegue";
   * "que se vea un poquito más de camisa")*: se dibuja en el brazo mismo, así sirve en
   * todas las poses. El punto `i` de la manga (desde el hombro; `codo` es dónde dobla):
   * hasta el codo, camisa; en el codo el puño doblado (claro y un punto más ancho hacia
   * afuera) y de ahí a la mano, el antebrazo en piel.
   */
  const ponerManga = (x, y, i, codo, color) => {
    if (!arremangada || i < codo) { poner(x, y, color); return; }
    if (i === codo) {
      poner(x, y, C.L);
      const fuera = x < 10.5 + inclina ? -1 : 1;
      const k = (y + OY) * ANCHO + x + fuera + OX;
      if (k >= 0 && k < idx.length && idx[k] < 0) poner(x + fuera, y, C.C);
      return;
    }
    poner(x, y, color === C.L ? C.P : color === C.C ? C.p : C.q);
  };
  /** Los puntos de un brazo de dos tramos (hombro → codo → mano), en orden, y dónde está el codo. */
  const tramos = (a, b, c) => {
    const pts = [];
    linea(a, b, (x, y) => pts.push([x, y]));
    const codo = pts.length - 1;
    linea(b, c, (x, y) => { if (x !== b[0] || y !== b[1]) pts.push([x, y]); });
    return { pts, codo };
  };
  /** Una manga de dos de alto, de `a` a `b` (el último punto es el puño). */
  const manga = (a, b, lejos) => {
    const pts = [];
    linea(a, b, (x, y) => pts.push([x, y]));
    const codo = Math.floor(pts.length / 2);
    pts.forEach(([x, y], i) => {
      const puno = i === pts.length - 2 && !lejos;
      ponerManga(x, y, i, codo, lejos ? C.c : puno ? C.L : C.C);
      ponerManga(x, y + 1, i, codo, lejos ? C.c : puno ? C.C : C.c);
    });
  };
  const mano = ([x, y], lejos) => { poner(Math.round(x), Math.round(y), lejos ? Mp : MP); poner(Math.round(x), Math.round(y) + 1, Mp); };
  /** El brazo izquierdo, del hombro al guardamanos. */
  const brazoIzqLarga = () => {
    const S = [VER_BRAZO[vista].hombro[0] + inclina + lomo, VER_BRAZO[vista].hombro[1] + baja];
    manga(S, larga.apoyo, vista === 'lado' || vista === 'diagF');
  };
  /** El arma larga y las dos manos. */
  const dibujarLarga = () => {
    if (vista !== 'lado' && !TJ) brazoIzqLarga();
    for (const [x, y, c] of larga.A.puntos) poner(larga.mano[0] + x, larga.mano[1] + y, c);
    manga([hx, hy], larga.mano, false);
    mano(larga.mano, false);
    if (!TJ) mano(larga.apoyo, vista === 'lado' || vista === 'diagF');
    boca = larga.boca;
  };

  /**
   * 🆕 P3c · DOS REVÓLVERES (el Pistolero, `doble`): el brazo izquierdo lleva el suyo, con la misma
   * pose por dirección que el derecho (BRAZO_REVOLVER), desde su hombro. `dobleModo` 'par': los dos
   * apuntan igual; 'bajo': el segundo, siempre con el codo doblado. Desenfundando o en el culatazo, el
   * segundo cuelga. `S`: el hombro del segundo.
   */
  const hombroArma = [hx, hy];
  let boca2 = null;
  const brazo = (S = null) => {
    const segundo = !!S;
    const [hx, hy] = S || hombroArma;
    if (segundo && (desenfunda != null || golpe != null)) { colgado([hx, hy], idaLibre(), 0.1, vista === 'lado' || vista === 'diagF'); return; }
    if (larga) { dibujarLarga(); return; }
    // Sin arma cuelga como el otro: dos puntos de ancho y la mano de 2×2.
    // (De frente, el derecho cuelga por fuera del cuerpo, del lado izquierdo de la pantalla.)
    // Caminando, se hamaca al revés del brazo libre (el guardia con el revólver enfundado).
    // (🆕 De costado, quieto o caminando, un punto más atrás: encima del torso y no pegado delante
    // *(Santi: "que quede apenas más centrado en el cuerpo")*.)
    const centrado = vista === 'lado' && (piernas === 'quieto' || tipo === 'W') ? -1 : 0;
    if (!arma) { colgado(frontal ? [hx - 1, hy] : [hx + centrado, hy], -idaLibre(), tipo ? BRAZO_LIBRE[tipo].codo : 0.1, false, frontal ? 'izq' : null); return; }
    // Apuntando hacia nosotros o lejos, el brazo se ve más corto (en escorzo).
    /**
     * Dónde cae la mano, puesto a mano para cada dirección: en el mismo
     * escalón que el dibujo del arma (a 22,5° sube 1 cada 2), así brazo y arma
     * forman una sola línea. Apuntando hacia nosotros o lejos, más corto (en
     * escorzo). En el culatazo el brazo sigue su ángulo.
     */
    /**
     * 🔁 EL BRAZO DEL REVÓLVER, en dos poses puestas a mano para cada dirección
     * (ver BRAZO_REVOLVER) *(Santi: "lo agarra desde más arriba de la
     * empuñadura… que lo lleve desde la empuñadura… el brazo más abajo, como
     * si estuviera flexionando el codo y cuando apunta (click derecho), que
     * ahí ponga recto el brazo y se levante apenas")*. La mano agarra la
     * culata (la A de cada mapa). `empuna` va de 0 (codo doblado) a 1 (recto),
     * con un paso en el medio. En el culatazo el brazo sigue su ángulo.
     */
    const ri = Math.max(-4, Math.min(4, rArma)) + 4;
    const B = BRAZO_REVOLVER.bajo[ri], R = BRAZO_REVOLVER.recto[ri];
    // Desenfundando (ver DESENFUNDE): de la funda a la pose, la mano y el revólver.
    if (desenfunda != null) {
      const cu = DESENFUNDE.culata[vista];
      const base = [hx + cu[0], hy + cu[1]];
      const lx = dir[0] < -0.01 ? -1 : 1;
      let m = base, a = null;
      // De costado, un punto adelante: sobre el chaleco se ve; sobre el pantalón gris, no.
      if (desenfunda === 1) { m = [base[0] + (vista === 'lado' ? 1 : 0), base[1] - 3]; a = Math.PI / 2; }
      else if (desenfunda === 2) {
        m = [Math.round((base[0] + hx + B.mano[0] * lx) / 2), Math.round((base[1] - 2 + hy + B.mano[1]) / 2)];
        // A mitad de camino entre el piso y adonde apunta.
        // (Apuntando hacia el fondo, todavía hacia el piso: a mitad de camino quedaba de costado.)
        a = dir[1] < -0.5 ? Math.PI / 2 : Math.atan2(1 + dir[1], dir[0] + 0.001 * lx);
      }
      manga([hx, hy], m, false);
      if (a != null) {
        const A = armaEn(DIBUJOS_ARMAS[arma] ? arma : 'colt', a);
        for (const [x, y, c] of A.puntos) poner(m[0] + x, m[1] + y, c);
        boca = [m[0] + A.boca[0], m[1] + A.boca[1]];
      }
      poner(m[0], m[1], MP); poner(m[0] + 1, m[1], Mp);
      poner(m[0], m[1] + 1, Mp); poner(m[0] + 1, m[1] + 1, Mq);
      return;
    }
    // (Sin decir: de costado el segundo bajo, así se ven los dos caños; en las otras vistas, los dos apuntan *(Santi)*.)
    const t = segundo && (dobleModo || (vista === 'lado' ? 'bajo' : 'par')) === 'bajo' ? 0 : Math.max(0, Math.min(1, empuna ?? 0));
    const lx = dir[0] < -0.01 ? -1 : 1;
    const desde = (p) => [hx + p[0] * lx, hy + p[1]];
    let mano, codo = null;
    if (golpe != null) mano = [hx + dir[0] * (golpe < 3 ? 5 : 6), hy + dir[1] * (golpe < 3 ? 5 : 6)];
    else {
      mano = desde([B.mano[0] + (R.mano[0] - B.mano[0]) * t, B.mano[1] + (R.mano[1] - B.mano[1]) * t]);
      // El codo va de doblado a quedar en la línea del brazo recto.
      const medio = [R.mano[0] / 2, R.mano[1] / 2];
      if (t < 1) codo = desde([B.codo[0] + (medio[0] - B.codo[0]) * t, B.codo[1] + (medio[1] - B.codo[1]) * t]);
    }
    // 🔁 En diagonal de frente, bajo, la mano al costado de la cadera: en el medio el caño salía
    // de la entrepierna y se fundía con el pantalón *(los jueces)*.
    // De espaldas, la mano afuera del ancho de la cabeza: el caño subía atravesando el sombrero.
    const alCostado = segundo ? 0 : golpe != null ? (vista === 'diagF' && golpe < 3 ? 3 : 0) : vista === 'diagF' ? Math.round(2 * (1 - t)) : vista === 'espalda' && rArma <= -3 ? 2 : 0;
    mano = [Math.round(mano[0]) + alCostado, Math.round(mano[1])];
    if (codo) codo = [Math.round(codo[0]) + alCostado, Math.round(codo[1])];
    // La manga, de dos de alto, en uno o dos tramos; el último punto antes de la mano es el puño (al sol).
    const pts = [];
    if (codo) { linea([hx, hy], codo, (x, y) => pts.push([x, y])); pts.pop(); }
    const iCodo = pts.length;
    linea(codo || [hx, hy], mano, (x, y) => pts.push([x, y]));
    const enCodo = codo ? iCodo : Math.floor(pts.length / 2);
    pts.forEach(([x, y], i) => {
      const puno = i === pts.length - 2;
      ponerManga(x, y, i, enCodo, puno ? C.L : C.C);
      ponerManga(x, y + 1, i, enCodo, puno ? C.C : C.c);
    });
    // El revólver (Colt o Schofield), en la dirección del brazo, y encima el puño de 2×2 en la culata.
    const id = DIBUJOS_ARMAS[arma] ? arma : 'colt';
    const A = vista === 'frente' && golpe == null && rArma === 4 && t >= 0.5 && DIBUJOS_ARMAS[id].frente ? armaDeFrente(id) : armaEn(id, Math.atan2(dir[1], dir[0]));
    const [mx, my] = mano;
    for (const [x, y, c] of A.puntos) poner(mx + x, my + y, c);
    /**
     * 🔁 Sobre el pantalón, un punto oscuro entre el arma y la pierna *(los jueces: "gris del arma
     * sobre gris del pantalón: no se ve que tiene el arma")*.
     */
    for (const [x, y] of A.puntos) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = (my + y + dy + OY) * ANCHO + mx + x + dx + OX;
      if (k >= 0 && k < idx.length && duenio[k] === PARTE.piernas && idx[k] > 0 && !A.puntos.some(([a, b]) => a === x + dx && b === y + dy)) idx[k] = 0;
    }
    if (segundo) boca2 = [mx + A.boca[0], my + A.boca[1]];
    else boca = [mx + A.boca[0], my + A.boca[1]];
    poner(mx, my, MP); poner(mx - lx, my, MP);
    poner(mx, my + 1, Mp); poner(mx - lx, my + 1, Mp);
  };

  /**
   * UN BRAZO QUE CUELGA (el libre, o el del arma cuando no tenés nada): dos
   * puntos de ancho (el de afuera al sol), hombro → codo → mano de 2×2. `a`
   * es cuánto va hacia adelante y `b` cuánto se dobla el codo, en radianes.
   */
  const VB = VER_BRAZO[vista];
  function colgado(S, a, b, atras, lado = null) {
    // `lado` 'izq': el brazo del lado izquierdo de la pantalla aunque el libre esté a la derecha.
    const der = lado ? lado === 'der' : VB.derecha;
    const kx = vista === 'frente' && !der ? -Math.abs(VB.kx) : VB.kx;
    const ver = (fx, fy) => [S[0] + Math.round(fx * kx), S[1] + Math.round(fy + fx * VB.ky)];
    const codo = [3 * Math.sin(a), 3 * Math.cos(a)];
    const mano = [codo[0] + 3 * Math.sin(a + b), codo[1] + 3 * Math.cos(a + b)];
    const [afuera, adentro] = atras ? [C.c, C.c] : [C.L, C.C];
    const T = tramos(S, ver(...codo), ver(...mano));
    T.pts.forEach(([x, y], i) => {
      if (der) { ponerManga(x, y, i, T.codo, atras ? C.c : C.C); ponerManga(x + 1, y, i, T.codo, C.c); }
      else { ponerManga(x, y, i, T.codo, afuera); ponerManga(x + 1, y, i, T.codo, adentro); }
    });
    const [mx, my] = ver(...mano);
    poner(mx, my, atras ? Mp : MP); poner(mx + 1, my, Mp);
    poner(mx, my + 1, Mp); poner(mx + 1, my + 1, Mq);
  }
  /** El brazo del cuchillo (ver TAJO): del hombro libre a la mano, y el cuchillo en la mano. */
  const cuadroTajo = (i) => ({ ...TAJO[i], ...(TAJO[i][vista] || {}) });
  const brazoCuchillo = () => {
    const TJ = cuadroTajo(tajo);
    const S = [VB.hombro[0] + inclina + lomo, VB.hombro[1] + baja];
    const V2 = [VAINA[vista].mano[0] + inclina + lomo, VAINA[vista].mano[1] + baja];
    let M = TJ.vaina ? V2 : [S[0] + TJ.mano[0] * sx, S[1] + TJ.mano[1]];
    // Volviendo a guardarlo, la mano ya va camino de la vaina (de frente queda del otro lado).
    if (TJ.haciaVaina && VAINA[vista].mapa) M = [Math.round((M[0] + V2[0]) / 2), Math.round((M[1] + V2[1]) / 2)];
    const lejosTajo = (vista === 'lado' || vista === 'diagF') && !TJ.delante && !TJ.vaina;
    manga(S, M, lejosTajo);
    const K = armaEn('cuchillo', espejoAng(TJ.r * Math.PI / 8));
    // En la vaina, la mano agarra el mango que ya dibuja la vaina.
    if (!(TJ.vaina && VAINA[vista].mapa)) for (const [x, y, c] of K.puntos) poner(M[0] + x, M[1] + y, c);
    mano(M, lejosTajo);
    if (TJ.curva) {
      // Dónde está la punta en cada cuadro del tajo.
      const punta = (i) => {
        const T = cuadroTajo(i), Q = armaEn('cuchillo', espejoAng(T.r * Math.PI / 8));
        return [S[0] + T.mano[0] * sx + Q.boca[0], S[1] + T.mano[1] + Q.boca[1]];
      };
      // El recorrido: arranca arriba y adelante del sombrero (por detrás de la
      // cabeza no se vería) y pasa por la punta de cada cuadro, del 3 al 6. En
      // cada cuadro se dibujan los dos últimos tramos, hasta donde está la punta.
      // Entre el impacto y el cuadro siguiente la punta baja de golpe: un punto
      // más afuera, en el medio, para que la curva doble redonda.
      const [p3, p4] = [punta(3), punta(4)];
      const camino = [[S[0] + 5 * sx, S[1] - 10], punta(2), p3, [Math.round((p3[0] + p4[0]) / 2) + 2 * sx, Math.round((p3[1] + p4[1]) / 2)], p4, punta(5)];
      const hasta = { 2: 1, 3: 2, 4: 4, 5: 5 }[tajo], desde = Math.max(0, hasta - 2);
      const en = (i) => camino[Math.max(0, Math.min(camino.length - 1, i))];
      const pts = [];
      for (let i = desde; i < hasta; i++) {
        const [p0, p1, p2, p3] = [en(i - 1), en(i), en(i + 1), en(i + 2)];
        for (let k = 0; k <= 8; k++) {
          const t = k / 8, t2 = t * t, t3 = t2 * t;
          const q = [0, 1].map((c) => Math.round(0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3)));
          const ult = pts[pts.length - 1];
          if (ult) linea(ult, q, (x, y) => { if (x !== ult[0] || y !== ult[1]) pts.push([x, y]); });
          else pts.push(q);
        }
      }
      // La cola (gris) y el resto (blanco), sólo en el aire.
      pts.forEach(([x, y], i) => {
        const [ex, ey] = [x + OX, y + OY];
        if (ex >= 0 && ey >= 0 && ex < ANCHO && ey < ALTO && idx[ey * ANCHO + ex] < 0) poner(x, y, i < pts.length / 3 ? 25 : 30);
      });
    }
    if (TJ.brillo) {
      const [px, py] = [M[0] + K.boca[0], M[1] + K.boca[1]];
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0]]) poner(px + dx, py + dy, dx ? 29 : 30);
    }
  };
  /** La vaina en el cinto (ver VAINA); mientras cortás, sin el mango. */
  const dibujarVaina = () => {
    const Va = VAINA[vista].mapa;
    if (!Va) return;
    const sinMango = TJ && !TJ.vaina;
    dibujarMapa(sinMango ? { y: Va.y + 2, filas: Va.filas.slice(2) } : Va, baja, inclina + lomo);
  };
  /** El brazo libre: de costado va detrás del cuerpo (es el de allá); en las otras vistas, al lado. */
  function idaLibre() { if (AT) return AT.ida; return tipo ? BRAZO_LIBRE[tipo].ida * Math.cos(k * Math.PI / 4) * 0.9 : 0; }
  const brazoLibre = () => {
    // (Con dos revólveres, el libre lleva el segundo.)
    if (doble && arma && !larga && !TJ) { brazo([VB.hombro[0] + inclina + lomo, VB.hombro[1] + baja]); return; }
    const B = tipo ? BRAZO_LIBRE[tipo] : null;
    colgado([VB.hombro[0] + inclina + lomo, VB.hombro[1] + baja], idaLibre(), B ? B.codo : 0.1, vista === 'lado' || vista === 'diagF');
  };

  /**
   * La mochila (ver MOCHILA), en su lugar del orden (de frente no se ve): de
   * costado, detrás de la espalda; de tres
   * cuartos de espaldas, delante del cuerpo y del brazo libre; de espaldas,
   * delante de todo (es lo más cerca de la cámara).
   */
  const dibujarMochila = () => {
    const Mo = MOCHILA[vista];
    const corre = inclina + lomo;
    // De espaldas, la punta del pañuelo que cuelga queda tapada por la manta
    // (si se ve, pañuelo y manta forman una cruz roja).
    if (Mo.punta) poner(Mo.punta[0] + corre, Mo.punta[1] + baja, C.V);
    dibujarMapa(Mo.manta, baja, corre);
    if (Mo.morral) dibujarMapa(Mo.morral[Math.max(1, Math.min(4, mochila))], baja, corre);
  };
  /**
   * Los brazos en otra pose (ver BRAZOS): reemplazan a los de siempre. Dos de
   * ancho (el de afuera al sol, el de allá en sombra) y la mano de 2×2.
   */
  /**
   * `brazos` puede ser el nombre de una pose (BRAZOS) o una pose armada por
   * quien dibuja (las cosas que hacen los pasajeros, ver gente.js): `lista`
   * los brazos, `props` lo que tiene en la mano o al lado (`m` el mapa,
   * `tabla` sus colores, `capa` 'fondo' detrás del cuerpo o 'frente' delante
   * de todo, `piso` si está en el piso y no se mueve con el cuerpo),
   * `inclina` cuánto se echa adelante y `cabeza` cuánto baja la cabeza.
   */
  const BRo = brazos ? (typeof brazos === 'string' ? { lista: BRAZOS[brazos][vista] } : brazos) : null;
  const BR = BRo && BRo.lista;
  const bi = BRo ? (vista === 'lado' || vista.startsWith('diag') ? BRo.inclina || 0 : 0) : 0;
  const bc = BRo ? BRo.cabeza || 0 : 0;
  const bx = BRo ? BRo.cabezaX || 0 : 0;
  // 🆕 Echado hacia atrás (el rico en su sillón, ver `reclinar` en gente.js): cuánto se corre cada fila del torso.
  const reclina = (j) => (BRo && BRo.recline ? BRo.recline[Math.min(j, BRo.recline.length - 1)] : 0);
  /** La cabeza de la persona: la cara y el pelo, y el sombrero (que con la cabeza gacha baja más, `BRo.gacha`). */
  const ga = BRo && BRo.gacha ? BRo.gacha : [0, 0];
  let cabezaEn = [0, 0];   // dónde quedó la cabeza (para el cuervo del pañuelo)
  const dibujarCabeza = (dy, dx, conGacha) => {
    // 🔁 El jugador de costado, con la cabeza un punto más atrás, centrada sobre el torso, como toda la
    // gente *(Santi: "revisá al jugador")*; la gente ya la trae corrida (capasPersona en gente.js).
    const atras = !persona && vista === 'lado' ? 1 : 0;
    con(PARTE.cabeza, () => {
      for (const m of persona ? persona.cabeza : [(BRo && BRo.cabezaMapa) || V.cabeza]) dibujarMapa(m, dy, dx - atras);
      if (persona && persona.sombrero) dibujarMapa(persona.sombrero, dy + (conGacha ? ga[0] : 0), dx + (conGacha ? ga[1] : 0));
    });
    cabezaEn = [dx - atras, dy];
  };
  const props = (capa) => (BRo && BRo.props || []).forEach((p) => {
    // Lo que tiene en la mano va con el brazo; lo que está en el piso, quieto.
    if ((p.capa || 'frente') === capa) con(p.parte || (p.piso ? PARTE.cuerpo : capa === 'fondo' ? PARTE.brazoAtras : PARTE.brazo), () => dibujarMapa(p.m, p.piso ? 0 : baja, p.piso ? 0 : inclina + lomo + bi, p.tabla));
  });
  const brazoPose = (b, i) => {
    const pts = b.p.map(([x, y]) => [x + inclina + lomo + bi, y + baja]);
    const T = tramos(pts[0], pts[1], pts[2]);
    T.pts.forEach(([x, y], i) => { ponerManga(x, y, i, T.codo, b.atras ? C.c : C.L); ponerManga(x + 1, y, i, T.codo, b.atras ? C.c : C.C); });
    const [mx, my] = pts[2];
    poner(mx, my, b.atras ? Mp : MP); poner(mx + 1, my, Mp);
    poner(mx, my + 1, Mp); poner(mx + 1, my + 1, Mq);
    if (bandera && i === 0) for (const [dx, dy, c] of PANUELO_BLANCO) poner(mx + dx, my + dy, c);
  };
  if (BR) {
    con(PARTE.brazoAtras, () => BR.forEach((b, i) => { if (b.atras) brazoPose(b, i); }));
    props('fondo');
    if (vista === 'lado' && mochila) dibujarMochila();
    const PB = V.piernas[piernas] || (piernas === 'sentadoApoyado' && V.piernas.sentado) || V.piernas.quieto;
    con(PARTE.piernas, () => dibujarMapa(PB));
    if (baja < 0 || baja === 2) con(PARTE.piernas, () => dibujarMapa({ y: PB.y - 1, filas: [PB.filas[0]] }));
    dibujarTorso(persona ? persona.torso : V.torso, baja, (j) => inclina + bi + (j < 5 ? lomo : 0) + reclina(j));
    if (enfundado) dibujarMapa(CULATA_ENFUNDADA[vista], baja, inclina + lomo + bi, COLOR_ARMA);
    if (doble && SEGUNDA_FUNDA[vista]) {
      con(PARTE.piernas, () => dibujarMapa(SEGUNDA_FUNDA[vista].funda, 0, 0));
      if (enfundado) dibujarMapa(SEGUNDA_FUNDA[vista].culata, baja, inclina + lomo + bi, COLOR_ARMA);
    }
    const cartasAntes = brazos === 'cartas';
    // (Los brazos con `bajo`: las manos detrás de la cabeza, que las tapa.)
    con(PARTE.brazoBajoCabeza, () => BR.forEach((b, i) => { if (b.bajo && !b.atras) brazoPose(b, i); }));
    if (!cartasAntes) dibujarCabeza(baja + cabezaY + bc, inclina + cabezaX + bi + bx, true);
    if (vaina) dibujarVaina();
    con(cartasAntes ? PARTE.brazoBajoCabeza : PARTE.brazo, () => {
      BR.forEach((b, i) => { if (!b.atras && !b.bajo) brazoPose(b, i); });
      if (cartasAntes && CARTAS[vista]) dibujarMapa(CARTAS[vista], baja, inclina + lomo, { L: 30, k: 9 });
    });
    if (cartasAntes) dibujarCabeza(baja + cabezaY + bc, inclina + cabezaX + bi, false);
    props('frente');
  } else {
  con(PARTE.brazoAtras, () => { if (vista === 'lado') { if (TJ) { if (!TJ.delante) brazoCuchillo(); } else if (larga) brazoIzqLarga(); else brazoLibre(); } });
  // En diagonal de frente, el brazo libre (el izquierdo) es el de allá: detrás del cuerpo.
  const libreDetras = vista === 'diagF';
  /**
   * 🔁 De espaldas y de tres cuartos de espaldas, el brazo que se hamaca hacia adelante se
   * aleja de la cámara: queda detrás del cuerpo *(Santi: "cuando está de espaldas en diagonal
   * corriendo, se ve los pixeles de la mano pegados en la espalda, dónde no debería verse porque
   * ese brazo lo tapa la espalda")*. El libre, y el del arma cuando no tiene nada en la mano.
   */
  const deEspaldas = vista === 'diagE' || vista === 'espalda';
  const libreLejos = deEspaldas && !TJ && !larga && !(doble && arma) && idaLibre() > 0.2;
  const armaLejos = deEspaldas && !arma && golpe == null && desenfunda == null && -idaLibre() > 0.2;
  con(PARTE.brazoAtras, () => { if (libreDetras) { if (TJ) { if (!TJ.delante && !TJ.vaina) brazoCuchillo(); } else if (!larga) brazoLibre(); } else if (libreLejos) brazoLibre(); });
  if (detras || armaLejos) con(PARTE.brazoAtras, brazo);
  if (mochila && vista === 'lado') dibujarMochila();
  const P = V.piernas[piernas] || (piernas === 'sentadoApoyado' && V.piernas.sentado) || V.piernas.quieto;
  con(PARTE.piernas, () => dibujarMapa(P));
  // Cuando el cuerpo sube 1 (pasando un paso, en el aire o agachado), la cadera se estira un punto para que no
  // quede un hueco entre el cinto y el pantalón.
  // (🐛 Es pierna: como torso, los cuerpos anchos la ensanchaban y quedaba una barra en la cadera.)
  if (baja < 0 || baja === 2) con(PARTE.piernas, () => dibujarMapa({ y: P.y - 1, filas: [P.filas[0]] }));
  dibujarTorso(persona ? persona.torso : V.torso, baja, (j) => inclina + (j < 5 ? lomo : 0) + reclina(j));
  if (enfundado) dibujarMapa(CULATA_ENFUNDADA[vista], baja, inclina + lomo, COLOR_ARMA);
  if (doble && SEGUNDA_FUNDA[vista]) {
    con(PARTE.piernas, () => dibujarMapa(SEGUNDA_FUNDA[vista].funda, 0, 0));
    if (enfundado) dibujarMapa(SEGUNDA_FUNDA[vista].culata, baja, inclina + lomo, COLOR_ARMA);
  }
  /**
   * 🔁 El arma larga cruzada va DEBAJO de la cabeza *(Santi: "hay unos pixeles
   * que se comen el sombrero y no queda bien la perspectiva")*: el caño sube
   * al costado de la cara, y el ala del sombrero, que está más arriba y más
   * cerca de la cámara, lo tapa.
   */
  const bajoLaCabeza = larga && larga.t < 0.5 && !detras;
  if (bajoLaCabeza) con(PARTE.brazoBajoCabeza, brazo);
  dibujarCabeza(baja + cabezaY, inclina + cabezaX, false);
  if (vaina) dibujarVaina();
  con(PARTE.brazo, () => {
    if (vista !== 'lado' && TJ && !TJ.delante && !(libreDetras && !TJ.vaina)) brazoCuchillo();
    else if (vista !== 'lado' && !libreDetras && !libreLejos && !larga && !TJ) brazoLibre();
  });
  if (mochila && vista === 'diagE') dibujarMochila();
  if (!detras && !armaLejos && !bajoLaCabeza) con(PARTE.brazo, brazo);
  if (TJ && TJ.delante) con(PARTE.brazo, brazoCuchillo);
  if (mochila && vista === 'espalda') dibujarMochila();
  }
  // El impacto: la estela del brazo (de arriba atrás hacia adelante) y un destello en la punta.
  if (GL && GL.estela) {
    // El impacto del arma larga: su estela (el arco del Winchester, las líneas
    // rectas de la escopeta) y el destello en la culata.
    for (const [x, y] of GL.estela) poner(hx + x * sx, hy + y, 25);
    const [px, py] = [larga.mano[0] + GL.destello[0] * sx, larga.mano[1] + GL.destello[1]];
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) poner(px + dx, py + dy, dx || dy ? 29 : 30);
  } else if (golpe === 3 && !GL) {
    for (let a = -1.4; a < 0.2; a += 0.16) poner(Math.round(hx + Math.cos(a) * 8 * sx), Math.round(hy + Math.sin(a) * 8), 25);
    const px = Math.round(hx + Math.cos(ang) * 9), py = Math.round(hy + Math.sin(ang) * 9);
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) poner(px + dx, py + dy, dx || dy ? 29 : 30);
  }

  if (forma && ((forma.cuerpo && forma.cuerpo !== 'normal') || forma.chaqueta)) darForma(forma);
  /**
   * 🆕 DE COSTADO, EL BRAZO LIBRE DE ALLÁ NO ASOMA ADELANTE: hamacándose, la mano (y un punto de manga)
   * salía delante del pecho sola, sin el brazo: una mano volando *(Santi)*. Lo que pasa del frente del
   * cuerpo (con la panza o el pecho) no se dibuja; detrás de la espalda sí se ve. (No en las poses, que lo
   * ponen a propósito, ni con el cuchillo, el arma larga o los dos revólveres.)
   */
  if (vista === 'lado' && !BR && !TJ && !larga && !(doble && arma)) for (let y = 0; y < ALTO; y++) {
    const f = y * ANCHO; let u = -1;
    for (let x = 0; x < ANCHO; x++) if (idx[f + x] >= 0 && duenio[f + x] === PARTE.cuerpo) u = x;
    if (u >= 0) for (let x = u + 1; x < ANCHO; x++) if (duenio[f + x] === PARTE.brazoAtras) { idx[f + x] = -1; duenio[f + x] = 0; }
  }

  /** El cuerpo y la chaqueta (ver CUERPOS): ensancha el torso, corre los brazos, pinta la panza y la chaqueta. */
  function darForma({ cuerpo = 'normal', chaqueta = false, conChaleco = true, estrella: conEstrella = true, panza = true, correa = null }) {
    const K = CUERPOS[cuerpo] || CUERPOS.normal;
    const yHombro = 8 + baja + OY;                 // la fila 8 del dibujo, en el lienzo
    const ancho = (r) => K.filas[Math.max(0, Math.min(9, r))];
    const enTorso = (y) => y >= yHombro && y <= yHombro + 9;
    const cx = 10.5 + inclina + lomo + OX;         // el medio del cuerpo, en el lienzo
    const i0 = Math.floor(cx), i1 = Math.ceil(cx);
    const ver = idx.slice(), de = duenio.slice();
    const nuevo = new Int16Array(ANCHO * ALTO).fill(-1), dn = new Uint8Array(ANCHO * ALTO);
    const tela = new Set([C.U, C.V, C.v, C.w, C.L, C.C, C.c].filter((c) => c != null));
    const detalle = new Set([C.y, C.E, C.e, C.R, C.r, C.S, C.z, C.G, C.J, C.j].filter((c) => c != null));
    const chaleco = new Set([C.U, C.V, C.v, C.w].filter((c) => c != null));
    // (Sólo el que lleva estrella: el pasajero tiene esas letras con otros colores, y su camisa se manchaba.)
    const estrella = new Set(conEstrella ? [C.E, C.e].filter((c) => c != null) : []);
    const esCuerpo = (k) => de[k] === PARTE.cuerpo;
    // 🐛 0. La silla (y la funda del rifle), quieta y debajo de todo: sin esto, el jinete de la ley de hombros
    // anchos o con chaqueta quedaba montado en el aire.
    for (let k = 0; k < idx.length; k++) if (ver[k] >= 0 && de[k] === PARTE.silla) { nuevo[k] = ver[k]; dn[k] = PARTE.silla; }
    // 1. El cuerpo (torso, cabeza, piernas), con el torso ensanchado fila por fila.
    const estrellas = [];
    for (let y = 0; y < ALTO; y++) {
      const fila = y * ANCHO;
      const d = enTorso(y) && vista !== 'lado' ? ancho(y - yHombro) : 0;
      for (let x = 0; x < ANCHO; x++) {
        const k = fila + x;
        if (ver[k] < 0 || !(de[k] === PARTE.cuerpo || de[k] === PARTE.cabeza || de[k] === PARTE.piernas || de[k] === 0)) continue;
        let nx = x;
        if (d && esCuerpo(k)) nx = x <= i0 ? x - d : x + d;
        if (nx < 0 || nx >= ANCHO) continue;
        if (d < 0 && nuevo[fila + nx] >= 0 && dn[fila + nx] === PARTE.cuerpo) continue;
        // La estrella se pone después, entera (si no, cada fila se corre distinto y se estira): acá, tela.
        let c = ver[k];
        // (Sólo la del cuerpo: la del sombrero del Sheriff no se corre.)
        if (estrella.has(c) && esCuerpo(k)) { estrellas.push([x, y, c]); c = C.V ?? c; }
        nuevo[fila + nx] = c; dn[fila + nx] = de[k];
      }
      // El hueco que se abrió en el medio: la tela de al lado (no los botones ni la estrella).
      if (d > 0 && esCuerpo(fila + i0) && esCuerpo(fila + i1)) {
        const telaDesde = (x0, paso) => {
          let otra = null;
          for (let x = x0; x >= 0 && x < ANCHO && ver[fila + x] >= 0 && esCuerpo(fila + x); x += paso) {
            const c = ver[fila + x];
            if (chaleco.has(c)) return c;
            if (otra == null && !detalle.has(c)) otra = c;
          }
          return otra ?? ver[fila + x0];
        };
        const ci = telaDesde(i0, -1), cd = telaDesde(i1, 1);
        for (let x = i0 - d + 1; x <= i0; x++) { nuevo[fila + x] = ci; dn[fila + x] = PARTE.cuerpo; }
        for (let x = i1; x <= i1 + d - 1; x++) { nuevo[fila + x] = cd; dn[fila + x] = PARTE.cuerpo; }
      }
    }
    // La estrella, entera, corrida lo que se corrió el lado derecho en su primera fila.
    if (estrellas.length && vista !== 'lado') {
      const dE = ancho(Math.min(...estrellas.map(([, y]) => y)) - yHombro);
      for (const [x, y, c] of estrellas) { nuevo[y * ANCHO + x + dE] = c; dn[y * ANCHO + x + dE] = PARTE.cuerpo; }
    } else for (const [x, y, c] of estrellas) { nuevo[y * ANCHO + x] = c; dn[y * ANCHO + x] = PARTE.cuerpo; }
    /**
     * 🐛 EL HUECO DEL BRAZO *(los jueces: "un agujero en el medio del cuerpo" del gordito
     * caminando en diagonal)*: debajo de un brazo que cruza el torso no hay cuerpo
     * dibujado; al correr el brazo hacia afuera quedaba el agujero. Se rellena con la
     * tela de al lado: la fila que no pasa entera por el medio toma el ancho de la de
     * arriba (las de los costados, el hueco entre el brazo y las costillas, no se tocan).
     */
    if (K !== CUERPOS.normal || chaqueta) {
      let antes = null;
      for (let y = yHombro; y <= yHombro + 8; y++) {
        const f = y * ANCHO;
        // El torso de esta fila: si pasa entero por el medio, el suyo; si no (lo tapaba un
        // brazo), el de la fila de arriba con lo que ensancha esta fila de más.
        let i = i0, j = i0, entero = nuevo[f + i0] >= 0 && dn[f + i0] === PARTE.cuerpo && nuevo[f + i1] >= 0 && dn[f + i1] === PARTE.cuerpo;
        if (entero) {
          while (i - 1 >= 0 && nuevo[f + i - 1] >= 0 && dn[f + i - 1] === PARTE.cuerpo) i--;
          while (j + 1 < ANCHO && nuevo[f + j + 1] >= 0 && dn[f + j + 1] === PARTE.cuerpo) j++;
        } else if (antes) {
          const mas = vista !== 'lado' ? Math.max(0, ancho(y - yHombro) - ancho(y - 1 - yHombro)) : 0;
          [i, j] = [antes[0] - mas, antes[1] + mas];
        } else {
          /**
           * 🐛 TAMPOCO LA PRIMERA: con algo que cruza todo el pecho desde los hombros (el rifle cruzado, las
           * dos manos juntas) ninguna fila pasa entera por el medio, no había "de arriba" y no se rellenaba
           * nada: el guardaespaldas de hombros anchos con el rifle quedaba con el torso agujereado *(Santi:
           * "con huecos en el cuerpo de aire")*. Ahí, de punta a punta de lo que sí es cuerpo en esa fila.
           */
          let l = -1, r = -1;
          for (let x = 0; x < ANCHO; x++) if (nuevo[f + x] >= 0 && dn[f + x] === PARTE.cuerpo) { if (l < 0) l = x; r = x; }
          if (l < 0 || r - l < 2) continue;
          [i, j] = [l, r];
        }
        antes = [i, j];
        if (entero) continue;
        let ultimo = null;
        for (let x = i; x <= j; x++) {
          const k = f + x;
          if (nuevo[k] >= 0) { if (dn[k] === PARTE.cuerpo && !detalle.has(nuevo[k])) ultimo = nuevo[k]; continue; }
          let c = ultimo;
          if (c == null) for (let a = x + 1; a <= j; a++) if (nuevo[f + a] >= 0 && dn[f + a] === PARTE.cuerpo && !detalle.has(nuevo[f + a])) { c = nuevo[f + a]; break; }
          if (c == null) c = C.V ?? C.C;
          nuevo[k] = c; dn[k] = PARTE.cuerpo;
        }
      }
    }
    /**
     * 🐛 Y LO QUE QUEDA ADENTRO DEL TORSO: donde el brazo (o el rifle cruzado) tapaba el cuerpo y se corrió,
     * dentro del ancho que el torso tiene dibujado en esa fila (ensanchado por el cuerpo), no puede quedar
     * aire. Se rellena con la tela de al lado. El aire entre el brazo y las costillas de los hombros anchos
     * queda afuera de ese ancho, y no se toca.
     */
    if (K !== CUERPOS.normal || chaqueta) {
      const T0 = persona ? persona.torso : V.torso;
      T0.filas.forEach((fila, jj) => {
        const y = T0.y + jj + baja + OY, f = y * ANCHO;
        if (y < 0 || y >= ALTO || !enTorso(y)) return;
        let a = -1, b = -1;
        for (let x = 0; x < fila.length; x++) if (fila[x] !== '.') { if (a < 0) a = x; b = x; }
        if (a < 0) return;
        const corre = inclina + bi + (jj < 5 ? lomo : 0) + reclina(jj) + OX, w = vista !== 'lado' ? ancho(y - yHombro) : 0;
        const x0 = Math.max(0, a + corre - w), x1 = Math.min(ANCHO - 1, b + corre + w);
        let ultimo = null;
        for (let x = x0; x <= x1; x++) {
          const k = f + x;
          if (nuevo[k] >= 0) { if (dn[k] === PARTE.cuerpo && !detalle.has(nuevo[k])) ultimo = nuevo[k]; continue; }
          let c = ultimo;
          if (c == null) for (let q = x + 1; q <= x1; q++) if (nuevo[f + q] >= 0 && dn[f + q] === PARTE.cuerpo && !detalle.has(nuevo[f + q])) { c = nuevo[f + q]; break; }
          if (c == null) continue;
          nuevo[k] = c; dn[k] = PARTE.cuerpo;
        }
      });
    }
    // El tramo del torso que pasa por el medio de una fila (sin la culata enfundada, que está aparte).
    const tramo = (y) => {
      const f = y * ANCHO; let i = i0, j = i0;
      if (nuevo[f + i0] < 0 || dn[f + i0] !== PARTE.cuerpo) return null;
      while (i - 1 >= 0 && nuevo[f + i - 1] >= 0 && dn[f + i - 1] === PARTE.cuerpo) i--;
      while (j + 1 < ANCHO && nuevo[f + j + 1] >= 0 && dn[f + j + 1] === PARTE.cuerpo) j++;
      return [i, j];
    };
    const pinta = (y, x, c, p = PARTE.cuerpo) => { if (x >= 0 && x < ANCHO) { nuevo[y * ANCHO + x] = c; dn[y * ANCHO + x] = p; } };
    // 2. De costado: la panza o el pecho para adelante, la espalda y las piernas del flaco.
    if (vista === 'lado') {
      // 🔁 Desde el frente del torso (`frenteTorso`), no desde el brazo: la panza queda quieta y los brazos
      // pasan, el de acá por encima y el de allá por detrás *(Santi)*. (Debajo del torso, la cadera: el
      // frente de la última fila.)
      const frente = (y) => {
        for (let yy = y; yy >= 0; yy--) if (frenteTorso[yy] >= 0) return frenteTorso[yy];
        return -1;
      };
      for (const [r, d] of K.lado) {
        const y = yHombro + r - 8, b = frente(y);
        if (b < 0) continue;
        if (d > 0) for (let n = 1; n <= d; n++) pinta(y, b + n, cuerpo === 'gordito' && r >= 10 ? (r >= 16 ? C.c : C.C) : C.V ?? C.C);
        // (🆕 En el cinto, la panza tapa la hebilla: asomaba suelta entre la mano y la panza.)
        if (d > 0 && cuerpo === 'gordito' && r === 16) pinta(y, b, C.c);
        else for (let n = 0; n < -d; n++) { nuevo[y * ANCHO + b - n] = -1; dn[y * ANCHO + b - n] = 0; }
      }
      // (🐛 Si atrás está la pierna —corriendo, la cadera de la pierna de atrás—, no: quedaba un punto suelto.)
      const atrasMenos = (y, p) => { for (let x = 0; x < ANCHO; x++) if (nuevo[y * ANCHO + x] >= 0 && dn[y * ANCHO + x] === p) { if (x > 0 && nuevo[y * ANCHO + x - 1] >= 0 && dn[y * ANCHO + x - 1] === PARTE.piernas) return; nuevo[y * ANCHO + x] = -1; dn[y * ANCHO + x] = 0; return; } };
      if (K.espalda) for (let r = 0; r <= 8; r++) atrasMenos(yHombro + r, PARTE.cuerpo);
      // Las piernas, quieto: el punto de atrás de cada una, si tiene tres o más. (Caminando, de costado
      // las piernas se cruzan y sacar un punto las cortaba: quedan como las de todos.)
      // (🐛 Agachado no: los muslos van acostados y, sacando puntos, la pierna de atrás quedaba despegada del
      // pie *(Santi)*.)
      if (K.piernas && piernas === 'quieto') for (let r = 9; r <= 16; r++) {
        const f = (yHombro + r) * ANCHO;
        for (let x = 0; x < ANCHO; x++) {
          if (!(nuevo[f + x] >= 0 && dn[f + x] === PARTE.piernas) || (x > 0 && nuevo[f + x - 1] >= 0 && dn[f + x - 1] === PARTE.piernas)) continue;
          let n = 0; while (x + n < ANCHO && nuevo[f + x + n] >= 0 && dn[f + x + n] === PARTE.piernas) n++;
          if (n >= 3) { nuevo[f + x] = -1; dn[f + x] = 0; }
        }
      }
    } else if (K.piernas && !/^(sentado|piso|rodillas)/.test(piernas)) {
      // De frente: a cada pierna se le saca el punto de afuera.
      for (let r = 10; r <= 16; r++) {
        const f = (yHombro + r) * ANCHO;
        let i = -1, j = -1;
        for (let x = 0; x < ANCHO; x++) if (nuevo[f + x] >= 0 && dn[f + x] === PARTE.piernas) { if (i < 0) i = x; j = x; }
        if (i >= 0 && j - i >= 5) { nuevo[f + i] = -1; nuevo[f + j] = -1; }
      }
    }
    /**
     * 🆕 DE RODILLAS, LOS MUSLOS SEGÚN EL CUERPO *(Santi: "achicar los muslos del flaco y aumentar un
     * poco el del gordito")*: de frente y de espaldas, en las filas de los muslos (de frente también
     * las rodillas), el flaco pierde el punto de afuera de cada pierna y el gordito suma uno.
     */
    if (piernas === 'rodillas' && (vista === 'frente' || vista === 'espalda') && (cuerpo === 'flaco' || cuerpo === 'gordito')) {
      for (let j = 0; j < (vista === 'frente' ? 5 : 3); j++) {
        const f = (22 + j + OY) * ANCHO;
        let i = -1, d = -1;
        // (Sin la funda del guardia, que cuelga al costado del muslo.)
        const esFunda = (c) => c === C.F || c === C.f;
        for (let x = 0; x < ANCHO; x++) if (nuevo[f + x] >= 0 && dn[f + x] === PARTE.piernas && !esFunda(nuevo[f + x])) { if (i < 0) i = x; d = x; }
        if (i < 0 || d - i < 4) continue;
        // La funda (si la hay, pegada al muslo de la izquierda) se corre con el muslo.
        const funda = esFunda(nuevo[f + i - 1]) ? nuevo[f + i - 1] : null;
        if (funda != null) { nuevo[f + i - 1] = -1; dn[f + i - 1] = 0; }
        if (cuerpo === 'flaco') { nuevo[f + i] = -1; nuevo[f + d] = -1; dn[f + i] = 0; dn[f + d] = 0; }
        else { nuevo[f + i - 1] = nuevo[f + i]; dn[f + i - 1] = PARTE.piernas; nuevo[f + d + 1] = nuevo[f + d]; dn[f + d + 1] = PARTE.piernas; }
        if (funda != null) { const fx = cuerpo === 'flaco' ? i : i - 2; nuevo[f + fx] = funda; dn[f + fx] = PARTE.piernas; }
      }
    }
    /**
     * 🆕 LA CORREA CRUZADA (el Encargado, P3c): con el torso ensanchado distinto en cada fila, la
     * correa del dibujo quedaba cortada en pedazos. Se borra (la tela de al lado) y se vuelve a trazar
     * del hombro a la cartera, con sus dos puntas corridas como su fila. `correa`: [[x, y], [x, y]].
     */
    if (correa) {
      for (let y = yHombro; y <= yHombro + 10; y++) {
        let ultimo = null;
        for (let x = 0; x < ANCHO; x++) {
          const k = y * ANCHO + x;
          if (nuevo[k] < 0 || dn[k] !== PARTE.cuerpo) { ultimo = null; continue; }
          if (nuevo[k] === C.g) { if (ultimo != null) nuevo[k] = ultimo; }
          else if (!detalle.has(nuevo[k])) ultimo = nuevo[k];
        }
      }
      const correr = ([x, y]) => {
        const px = x + OX, py = y + baja + OY;
        const d = vista !== 'lado' && enTorso(py) ? ancho(py - yHombro) : 0;
        return [px <= i0 ? px - d : px + d, py];
      };
      const [a, b] = correa.map(correr);
      linea(a, b, (x, y) => { const k = y * ANCHO + x; if (nuevo[k] >= 0 && dn[k] === PARTE.cuerpo) nuevo[k] = C.g; });
    }
    // 3. La panza del gordito, de frente y en diagonal de frente (no con el saco cerrado del Encargado).
    if (cuerpo === 'gordito' && panza && (vista === 'frente' || vista === 'diagF')) {
      const camisa = [C.L, C.C, C.c, sombrear(C.c, -1)];
      const t9 = tramo(yHombro + 1);
      for (let r = 0; r <= 7; r++) {
        const y = yHombro + r;
        let T = tramo(y);
        if (r === 0 && t9) T = t9;     // los hombros, con las solapas en las mismas columnas que el pecho
        if (!T) continue;
        const [i, j] = T;
        if (r === 0) for (let x = 0; x < ANCHO; x++) if (nuevo[y * ANCHO + x] >= 0 && dn[y * ANCHO + x] === PARTE.cuerpo && (x < i || x > j)) nuevo[y * ANCHO + x] = x < i ? C.L : C.c;
        const abajo = r === 7;
        if (conChaleco) {
          pinta(y, i, abajo ? C.V : C.U); pinta(y, i + 1, abajo ? C.v : C.V);
          pinta(y, j - 1, abajo ? C.v : C.V); pinta(y, j, abajo ? C.w : C.v);
        }
        const desde = conChaleco ? i + 2 : i, hasta = conChaleco ? j - 2 : j, w = Math.max(1, hasta - desde);
        for (let x = desde; x <= hasta; x++) pinta(y, x, camisa[PANZA_REDONDA[r][Math.round(((x - desde) / w) * 4)]]);
      }
      // La estrella, chica, en la solapa de la derecha (el guardia).
      if (C.E != null && conEstrella && conChaleco && t9) { const y = yHombro + 1, j = t9[1]; pinta(y, j - 1, C.E); pinta(y, j, C.e); pinta(y + 1, j - 1, C.E); pinta(y + 1, j, C.E); }
    }
    // 4. La chaqueta: un punto más por lado (el gordito, recta desde los hombros), abierta.
    const LONA = new Map([[C.L, 37], [C.C, 36], [C.c, 35], [C.U, 36], [C.V, 35], [C.v, 34], [C.w, 33], [C.y, 34]]);
    if (chaqueta && vista !== 'lado') {
      const h = tramo(yHombro + 1);
      for (let r = 0; r <= 9; r++) {
        const y = yHombro + r, T = tramo(y);
        if (!T) continue;
        const [i, j] = T;
        const recta = K.brazosPorFila && h && r >= 1;
        const desde = recta ? Math.min(i, h[0] - 1) : i - 1, hasta = recta ? Math.max(j, h[1] + 1) : j + 1;
        for (let x = desde; x <= hasta; x++) if (x < i || x > j || nuevo[y * ANCHO + x] < 0) pinta(y, x, 35);
      }
    }
    // 5. Los brazos: se corren enteros (con la mano y el arma), cada uno hacia su lado.
    const corrida = (y) => {
      const r = Math.max(0, Math.min(9, y - yHombro));
      return (K.brazosPorFila ? K.filas[r] : K.brazos || 0) + (chaqueta && !K.brazosPorFila && vista !== 'lado' ? 1 : 0);
    };
    const visto = new Uint8Array(ANCHO * ALTO);
    const brazosEn = (p) => {
      for (let k0 = 0; k0 < ANCHO * ALTO; k0++) {
        if (de[k0] !== p || ver[k0] < 0 || visto[k0]) continue;
        // Un brazo entero (los puntos juntos): su lado es el del medio de sus puntos.
        const pila = [k0], suyos = []; visto[k0] = 1;
        while (pila.length) {
          const k = pila.pop(); suyos.push(k);
          const x = k % ANCHO, y = (k - x) / ANCHO;
          for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
            if (a < 0 || b < 0 || a >= ANCHO || b >= ALTO) continue;
            const kk = b * ANCHO + a;
            if (!visto[kk] && de[kk] === p && ver[kk] >= 0) { visto[kk] = 1; pila.push(kk); }
          }
        }
        const medio = suyos.reduce((s, k) => s + (k % ANCHO), 0) / suyos.length;
        // 🐛 El brazo que llega a la cabeza (las manos en la cabeza o arriba) no se corre: si no, la mano
        // se despegaba de la cabeza y el ala del sombrero quedaba con el agujero donde estaba el brazo.
        const aLaCabeza = suyos.some((k) => Math.floor(k / ANCHO) < yHombro - 1);
        const sentido0 = aLaCabeza ? 0 : vista === 'lado' ? (K.espalda && p === PARTE.brazoAtras ? 1 : 0) : medio < cx ? -1 : 1;
        /**
         * 🐛 MONTADO, CADA PUNTO CON SU BRAZO, Y EL LADO LO DICE EL HOMBRO *(Santi: "en el jinete flaco en la
         * pose diagonal el brazo se le despega del cuerpo")*: con las riendas las dos manos se tocan delante de
         * la panza, y los dos brazos eran una sola pieza que se corría entera para un lado (al flaco, uno hacia
         * afuera; al ancho, uno encima del pecho). Ahora cada punto va con el brazo más cercano, y se corre
         * hacia el lado de su hombro: entero en el hombro y nada en la mano, que sigue en las riendas.
         */
        const deBrazo = BRo && BRo.porHombro && BR && vista !== 'lado'
          ? BR.filter((b) => !!b.atras === (p === PARTE.brazoAtras)).map((b) => b.p.map(([bx, by]) => [bx + inclina + lomo + bi + OX + 0.5, by + baja + OY])) : [];
        const hasta = (px, py, [ax, ay], [bx2, by2]) => {
          const dx = bx2 - ax, dy = by2 - ay, L = dx * dx + dy * dy;
          const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
          return Math.hypot(px - ax - t * dx, py - ay - t * dy);
        };
        const corre = (x, y) => {
          if (!deBrazo.length || aLaCabeza) return sentido0 * (vista === 'lado' ? 1 : corrida(y));
          let mejor = deBrazo[0], dm = Infinity;
          for (const pts of deBrazo) { const d = Math.min(hasta(x, y, pts[0], pts[1]), hasta(x, y, pts[1], pts[2])); if (d < dm) { dm = d; mejor = pts; } }
          const s = mejor[0][0] < cx + bi + reclina(0) ? -1 : 1;
          const y0 = mejor[0][1], y1 = mejor[2][1];
          // (El brazo de atrás, entero: la mano no se ve, y de espaldas el codo quedaba despegado del flaco.)
          const f = p === PARTE.brazoAtras || y1 <= y0 ? 1 : Math.max(0, Math.min(1, (y1 - y) / (y1 - y0)));
          return Math.round(s * corrida(y) * f);
        };
        for (const k of suyos) {
          const x = k % ANCHO, y = (k - x) / ANCHO, nx = x + corre(x, y);
          if (nx < 0 || nx >= ANCHO) continue;
          let c = ver[k];
          if (chaqueta && LONA.has(c) && (c === C.L || c === C.C || c === C.c)) c = LONA.get(c);   // las mangas de lona
          pinta(y, nx, c, p);
        }
      }
    };
    // El orden: el brazo de atrás detrás del cuerpo; el de adelante, encima.
    const cuerpoListo = nuevo.slice(), dnListo = dn.slice();
    nuevo.fill(-1); dn.fill(0);
    brazosEn(PARTE.brazoAtras);
    for (let k = 0; k < ANCHO * ALTO; k++) if (cuerpoListo[k] >= 0 && dnListo[k] !== PARTE.cabeza) { nuevo[k] = cuerpoListo[k]; dn[k] = dnListo[k]; }
    brazosEn(PARTE.brazoBajoCabeza);
    for (let k = 0; k < ANCHO * ALTO; k++) if (cuerpoListo[k] >= 0 && dnListo[k] === PARTE.cabeza) { nuevo[k] = cuerpoListo[k]; dn[k] = dnListo[k]; }
    brazosEn(PARTE.brazo);
    /**
     * 🔁 EL BRAZO SOBRE LA PANZA DEL GORDITO *(los jueces: "el antebrazo crema sobre una panza
     * crema; no se ve dónde está el brazo")*: donde el brazo de adelante pasa sobre el torso, la
     * manga va en su sombra y debajo queda un punto más oscuro de la panza.
     */
    if (cuerpo === 'gordito' && (vista === 'frente' || vista === 'diagF' || vista === 'lado')) {
      const sobre = (k) => cuerpoListo[k] >= 0 && dnListo[k] === PARTE.cuerpo;
      for (let y = yHombro + 1; y <= yHombro + 8; y++) for (let x = 0; x < ANCHO; x++) {
        const k = y * ANCHO + x;
        // (De costado, sólo donde pasa delante de la panza: la camisa.)
        if (dn[k] !== PARTE.brazo || !sobre(k) || (vista === 'lado' && ![C.L, C.C, C.c].includes(cuerpoListo[k]))) continue;
        if (nuevo[k] === C.L || nuevo[k] === C.C) nuevo[k] = C.c;
        // (De costado, sin el punto oscuro debajo: con el borde fino entre el brazo y la panza ya se lee, y la
        // sombra quedaba como una mancha en el cinto.)
        const kb = k + ANCHO;
        if (vista !== 'lado' && kb < nuevo.length && dn[kb] === PARTE.cuerpo && nuevo[kb] > 0) nuevo[kb] = sombrear(nuevo[kb], -1);
      }
    }
    // 6. El color de la chaqueta: lona marrón y el cuello oscuro; adentro, abierta, el chaleco y la camisa.
    if (chaqueta) {
      const centro = vista === 'diagF' ? 11 + OX : 10.5 + OX;
      for (let r = 0; r <= 9; r++) {
        const y = yHombro + r;
        for (let x = 0; x < ANCHO; x++) {
          const k = y * ANCHO + x;
          if (nuevo[k] < 0 || dn[k] !== PARTE.cuerpo) continue;
          const abierta = (vista === 'frente' || vista === 'diagF') && Math.abs(x - centro) < 1.6 + Math.max(0, ancho(r));
          // (🐛 Montado va echado adelante, cada fila un poco más: el borde de la chaqueta también *(Santi: "en
          // los de chaqueta en la pose de perfil se ve parte del chaleco rojo que no debería estar")*.)
          const deCostado = vista === 'lado' && x - OX >= 11 + inclina + lomo + bi + reclina(r);
          if (abierta || deCostado) continue;
          const c = nuevo[k];
          if (c === C.E || c === C.e) { nuevo[k] = 35; continue; }
          if (LONA.has(c)) nuevo[k] = LONA.get(c);
          if (r === 9 && (c === C.W || c === C.G || c === C.I || c === C.T || c === C.t)) nuevo[k] = 33;   // el faldón, un punto debajo del cinto
          if (r === 0 && [37, 36, 35, 34, 33].includes(nuevo[k])) nuevo[k] = 32;                     // el cuello
        }
      }
    }
    /**
     * 🐛 LOS AGUJERITOS *(los jueces: "motas negras" en el de hombros anchos caminando)*: el brazo
     * corrido cierra a veces un hueco de 1 o 2 puntos contra el torso; se rellena con el color de
     * al lado. Los huecos más grandes (entre el brazo y las costillas) quedan como están.
     */
    const visto2 = new Uint8Array(ANCHO * ALTO);
    for (let k0 = 0; k0 < ANCHO * ALTO; k0++) {
      if (nuevo[k0] >= 0 || visto2[k0]) continue;
      const pila = [k0], isla = []; let abierta = false; visto2[k0] = 1;
      while (pila.length) {
        const k = pila.pop(); isla.push(k);
        const x = k % ANCHO, y = (k - x) / ANCHO;
        for (const [a2, b2] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
          if (a2 < 0 || b2 < 0 || a2 >= ANCHO || b2 >= ALTO) { abierta = true; continue; }
          const kk = b2 * ANCHO + a2;
          if (nuevo[kk] < 0 && !visto2[kk]) { visto2[kk] = 1; pila.push(kk); }
        }
      }
      if (abierta || isla.length > 2) continue;
      for (const k of isla) {
        const x = k % ANCHO;
        const v = [k - 1, k + 1, k - ANCHO, k + ANCHO].find((kk) => kk >= 0 && kk < nuevo.length && nuevo[kk] > 0 && (kk !== k - 1 || x > 0));
        if (v != null) { nuevo[k] = nuevo[v]; dn[k] = dn[v]; }
      }
    }
    idx.set(nuevo); duenio.set(dn);
  }

  // El contorno de un punto, por afuera de todo (con el borde fino, lo traza
  // engine/estiloNuevo.js después de la grilla).
  const lleno = idx.slice();
  if (!fino)
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (lleno[y * ANCHO + x] >= 0) continue;
    const vecino = (a, b) => a >= 0 && b >= 0 && a < ANCHO && b < ALTO && lleno[b * ANCHO + a] >= 0;
    if (vecino(x - 1, y) || vecino(x + 1, y) || vecino(x, y - 1) || vecino(x, y + 1)) idx[y * ANCHO + x] = 0;
  }
  // El cuervo, en puntos finos: sólo donde se ve el pañuelo (no debajo de un brazo o del arma).
  let finos = null;
  if (mascara && !persona && CUERVO.desde[vista]) {
    finos = [];
    const pano = new Set([C.R, C.r, C.S, C.z]);
    const [px0, py0] = CUERVO.desde[vista];
    CUERVO.filas.forEach((f, j) => {
      for (let i = 0; i < f.length; i++) {
        if (f[i] !== '#') continue;
        const fx = (px0 + cabezaEn[0] + OX) * 3 + i, fy = (py0 + cabezaEn[1] + OY) * 3 + j;
        if (pano.has(idx[Math.floor(fy / 3) * ANCHO + Math.floor(fx / 3)])) finos.push(fx, fy);
      }
    });
  }
  return { idx, duenio, baja, boca: boca && [boca[0] + OX, boca[1] + OY], boca2: boca2 && [boca2[0] + OX, boca2[1] + OY], hombro: [hx + OX, hy + OY], finos, cabeza: cabezaEn };
}

const guardados = new Map();

/**
 * EL CUADRO YA ILUMINADO, como canvas (se guarda: hay pocas combinaciones).
 * `luz` son pasos parejos para todo el cuerpo; `destello` lo pinta claro (el
 * balazo que recibiste).
 */
/**
 * 🆕 EL BORDE FINO ENTRE EL BRAZO Y EL CUERPO *(Santi: "y si remarcamos con un borde de un pixel las armas
 * y los brazos cuando están contra el cuerpo así se diferencia mejor?"; eligió la línea fina, "que siga la
 * parte que va pegada al cuerpo… el hombro no debería estar marcado", y sólo donde los colores se parecen)*:
 * la misma línea de un píxel de pantalla que rodea a la gente (en puntos finos, encima de la grilla), donde
 * el brazo —con lo que tiene en la mano— toca el cuerpo o la cabeza. Va del lado de lo que está adelante:
 * el brazo de acá sobre el cuerpo, o el cuerpo sobre el brazo de atrás. No se marca:
 *  - el hombro (de la fila de arriba del torso a la segunda), donde el brazo nace del cuerpo;
 *  - donde los dos colores ya se distinguen solos (más de `BORDE_BRAZO.parecido` de diferencia de claridad).
 * Devuelve los puntos finos (x, y, x, y… en el lienzo ×3), o null.
 */
export const BORDE_BRAZO = { parecido: 45 };
/** El borde fino de un punto (`x`, `y`), del lado que da a `-dx`, `-dy`, en tercios de punto. */
function puntosDeBorde(puntos, x, y, dx, dy) {
  const X = x * 3, Y = y * 3;
  if (dx === -1) puntos.push(X + 2, Y, X + 2, Y + 1, X + 2, Y + 2);
  if (dx === 1) puntos.push(X, Y, X, Y + 1, X, Y + 2);
  if (dy === -1) puntos.push(X, Y + 2, X + 1, Y + 2, X + 2, Y + 2);
  if (dy === 1) puntos.push(X, Y, X + 1, Y, X + 2, Y);
}
/**
 * 🆕 EL BORDE FINO DE LA PERSONA ENCIMA DE LA SILLA *(Santi: "el borde negro de 1x1 debería también incluir
 * las piernas")*: la silla va en el mismo dibujo, así que el borde de afuera no separaba las piernas de ella.
 * Se traza sobre la silla, para no comerle ancho a la pierna.
 */
function bordeSilla(q) {
  if (!q || !q.duenio) return null;
  const { idx, duenio } = q, puntos = [];
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    const k = y * ANCHO + x;
    if (idx[k] < 0 || duenio[k] === PARTE.silla || duenio[k] === 0) continue;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nx = x + dx, ny = y + dy, n = ny * ANCHO + nx;
      if (nx >= 0 && ny >= 0 && nx < ANCHO && ny < ALTO && idx[n] >= 0 && duenio[n] === PARTE.silla) puntosDeBorde(puntos, nx, ny, dx, dy);
    }
  }
  return puntos.length ? puntos : null;
}
const claridad = (i) => { const c = RGB[i]; return c ? 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] : 0; };
const ES_BRAZO = new Set([PARTE.brazo, PARTE.brazoAtras, PARTE.brazoBajoCabeza]);
export function bordeBrazos(q) {
  if (!q || !q.duenio) return null;
  const { idx, duenio } = q, yH = 8 + (q.baja || 0) + OY;
  const es = (x, y) => x >= 0 && y >= 0 && x < ANCHO && y < ALTO && idx[y * ANCHO + x] >= 0;
  const puntos = [];
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (!es(x, y)) continue;
    const k = y * ANCHO + x, yo = duenio[k], brazo = ES_BRAZO.has(yo);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nx = x + dx, ny = y + dy;
      if (!es(nx, ny)) continue;
      const kk = ny * ANCHO + nx, otro = duenio[kk];
      if (ES_BRAZO.has(otro) === brazo || otro === 0 || yo === 0) continue;
      // Del lado de lo que está adelante: el brazo de acá, o el cuerpo delante del brazo de atrás.
      if (brazo ? yo === PARTE.brazoAtras : otro !== PARTE.brazoAtras) continue;
      const yb = brazo ? y : ny;
      if (yb >= yH - 1 && yb <= yH + 1) continue;
      if (Math.abs(claridad(idx[k]) - claridad(idx[kk])) > BORDE_BRAZO.parecido) continue;
      const X = x * 3, Y = y * 3;
      if (dx === -1) puntos.push(X, Y, X, Y + 1, X, Y + 2);
      if (dx === 1) puntos.push(X + 2, Y, X + 2, Y + 1, X + 2, Y + 2);
      if (dy === -1) puntos.push(X, Y, X + 1, Y, X + 2, Y);
      if (dy === 1) puntos.push(X, Y + 2, X + 1, Y + 2, X + 2, Y + 2);
    }
  }
  return puntos.length ? puntos : null;
}

/**
 * 🆕 EL JUGADOR MONTADO, de costado: las dos manos adelante con las riendas, quietas aunque el cuerpo
 * suba y baje (es lo que hace un jinete). 🔁 Echado adelante de la cintura para arriba, y más cuanto más
 * arriba, con el pecho y los hombros incluidos *(Santi: "se debería inclinar más su torso, pero también
 * incluyendo el pecho, no solo la espalda baja")*. Devuelve también `mano`, de donde salen las riendas, en puntos de la persona.
 */
/**
 * Cómo va montado en cada vista: los brazos (con `b`, cuánto baja el cuerpo en ese cuadro), cuánto se echa
 * adelante cada fila del torso, dónde queda la cabeza y `mano`, el medio de la mano, de donde sale la rienda.
 * 🆕 En diagonal se echa adelante la mitad que de costado: la otra mitad va hacia la cámara o hacia el fondo.
 */
const MONTADO = {
  lado: {
    lista: (b) => [
      { p: [[13, 10], [14, 13], [16, 14 - b]] },
      { p: [[12, 10], [13, 13], [15, 13 - b]], atras: true },
    ],
    recline: [3, 3, 2, 2, 2, 1, 1, 0, 0], cabezaX: 3, cabezaMapa: CABEZA_MONTADA, mano: [17, 15],
  },
  // De tres cuartos de frente: el brazo derecho (el de acá) cruza por delante de la panza; el izquierdo, al costado.
  diagF: {
    lista: (b) => [
      { p: [[8, 10], [8, 13], [11, 14 - b]] },
      { p: [[13, 10], [14, 12], [13, 14 - b]] },
    ],
    recline: [2, 2, 1, 1, 1, 1, 0, 0, 0], cabezaX: 2, mano: [13, 15],
  },
  // De frente: las dos manos juntas delante de la panza.
  frente: {
    lista: (b) => [
      { p: [[7, 10], [7, 12], [9, 13 - b]] },
      { p: [[12, 10], [12, 12], [11, 13 - b]] },
    ],
    recline: [0], cabezaX: 0, mano: [11, 14],
  },
  // De espaldas: los brazos van adelante, tapados por el cuerpo; asoman los codos.
  espalda: {
    lista: (b) => [
      { p: [[8, 10], [7, 12], [9, 13 - b]], atras: true },
      { p: [[12, 10], [13, 12], [11, 13 - b]], atras: true },
    ],
    recline: [0], cabezaX: 0, mano: [11, 13],
  },
  // De tres cuartos de espaldas: el derecho (el de acá) a la derecha del cuerpo; el izquierdo, casi tapado.
  diagE: {
    lista: (b) => [
      { p: [[13, 10], [14, 12], [15, 13 - b]] },
      { p: [[9, 10], [11, 12], [13, 13 - b]], atras: true },
    ],
    recline: [2, 2, 1, 1, 1, 1, 0, 0, 0], cabezaX: 2, mano: [15, 14],
  },
};
/**
 * 🆕 EL RIFLE EN LA FUNDA DE LA SILLA, el de los jinetes de la ley *(Santi eligió "En la funda de la silla")*:
 * colgada del lado de acá, la culata adelante y arriba, junto a la cabeza de la silla, y la funda de cuero
 * bajando hacia atrás por debajo de la pierna (la pierna va encima). De frente asoma la culata al costado de
 * la rodilla; de espaldas, la punta de la funda al costado de la grupa. La culata, de madera clara (h y j); el
 * cuero, claro para que se lea sobre la silla y el caballo: la luz arriba (J), la base (M), la sombra abajo (m)
 * y el borde (g). 🔁 Más abajo que la silla, cruzando el caballo: encima de la manta no se distinguía.
 */
const COLORES_FUNDA = { ...COLORES_SILLA, h: 7, j: 6, J: 36, M: 35, m: 34, g: 33 };
const FUNDA_RIFLE = {
  lado: mapa(19, [
    '.................hj',
    '...............JMMg',
    '.............JMMm',
    '...........JMMm',
    '.........JMMm',
    '.......JMMm',
    '.....JMMm',
    '....gMm',
    '....gg',
  ]),
  diagF: mapa(19, [
    '...............hj',
    '.............JMMg',
    '............JMm',
    '...........JMm',
    '..........JMm',
    '........JMm',
    '.......JMm',
    '......gm',
  ]),
  diagE: mapa(18, [
    '.................hj',
    '...............JMMg',
    '..............JMm',
    '.............JMm',
    '...........JMm',
    '..........JMm',
    '........JMm',
    '.......JMm',
    '......gm',
  ]),
  frente: mapa(17, [
    '..hj',
    '..jj',
    '..gM',
    '..JM',
    '...m',
  ]),
  // (🔁 De espaldas, sólo la punta, finita y pegada a la pierna: más grande parecía una bota suelta.)
  espalda: mapa(21, [
    '....................M',
    '....................Mm',
    '.....................m',
  ]),
};
/**
 * 🆕 LO DE IR MONTADO, para cualquier persona (también los jinetes de la ley, en gente.js): las piernas del
 * cuadro, los brazos con las riendas, la silla y, si `rifle`, la funda con el rifle.
 */
export function montado(vista = 'lado', cuadro = null, { silla = true, rifle = false } = {}) {
  const b = cuadro == null ? 0 : MONTA_BAJA[cuadro];
  const M = MONTADO[vista];
  const props = [];
  if (silla) props.push({ m: SILLA_DE[vista], tabla: COLORES_SILLA, capa: 'fondo', piso: true, parte: PARTE.silla });
  if (silla && rifle) props.push({ m: FUNDA_RIFLE[vista], tabla: COLORES_FUNDA, capa: 'fondo', piso: true, parte: PARTE.silla });
  return {
    piernas: cuadro == null ? 'MQ' : 'M' + cuadro,
    mano: M.mano,
    brazos: { lista: M.lista(b), props: props.length ? props : undefined, recline: M.recline, cabezaX: M.cabezaX, cabezaMapa: M.cabezaMapa, porHombro: true },
  };
}
/**
 * 🆕 E4 · LA SILLA SUELTA, EN PUNTOS DEL LIENZO DE LA PERSONA: para el que apunta montado, que se dibuja con los
 * brazos del arma (no con los de las riendas) y la silla debajo. `vacia`: la funda sin el rifle (lo tiene en la mano).
 */
export function puntosDeSilla(vista = 'lado', { rifle = false, vacia = false } = {}) {
  const puntos = [];
  const pon = (m, tabla) => m.filas.forEach((f, j) => {
    for (let x = 0; x < f.length; x++) {
      if (f[x] === '.' || (vacia && (f[x] === 'h' || f[x] === 'j'))) continue;
      puntos.push([x + OX, m.y + j + OY, tabla[f[x]]]);
    }
  });
  pon(SILLA_DE[vista], COLORES_SILLA);
  if (rifle) pon(FUNDA_RIFLE[vista], COLORES_FUNDA);
  return puntos;
}
/** 🆕 E4 · Dónde quedan las riendas cuando suelta las dos manos para apuntar: sobre la cabeza de la silla. */
export const RIENDAS_SUELTAS = { lado: [16, 16], diagF: [14, 16], diagE: [15, 16], frente: [10, 15], espalda: [11, 15] };
export function lienzoJinete({ vista = 'lado', cuadro, mochila, fino, mascara, silla = true }, luz = 0, destello = false) {
  const { piernas, mano, brazos } = montado(vista, cuadro, { silla });
  return { ...lienzoJugador({ vista, piernas, ang: 0, mochila, fino, mascara, brazos }, luz, destello), mano };
}
export { bordeSilla };

/**
 * 🆕 VOS APUNTANDO MONTADO, EN GRANDE (el campo, de cerca) *(Santi eligió la A: armarlo como el jinete de la ley que
 * apunta montado)*. No es dibujo nuevo: son piezas que ya están a mano. Las piernas montadas de la vista del caballo y,
 * de la cintura para arriba, tus brazos con tu arma del tren (el Colt, el Schofield, el Winchester o la escopeta).
 * De perfil, apuntando muy arriba o muy abajo, el torso se da vuelta en la silla: de espaldas (arriba) o de frente
 * (abajo), con las piernas que siguen de costado, igual que el de la ley. Las riendas quedan sueltas sobre la silla.
 * `ang`: hacia dónde apunta en el dibujo (ya dado vuelta si el caballo va al oeste). `empuna`: 0 a 1.
 */
const GIRA_MONTADO = Math.PI * 3 / 8 - 0.01;
/** Qué torso de a pie mira a cada una de las 8 direcciones (0 al este, de a 45° en el sentido del reloj), y si va dado vuelta. */
const TORSO_HACIA = [['lado', false], ['diagF', false], ['frente', false], ['diagF', true], ['lado', true], ['diagE', true], ['espalda', false], ['diagE', false]];
/** Un cuadro dado vuelta de izquierda a derecha, como el de a pie cuando mira al oeste (el eje en el pie, PIES[0]). */
function espejarCuadro(q) {
  const eje = 2 * PIES[0] - 1;
  const idx = new Int16Array(ANCHO * ALTO).fill(-1), duenio = new Uint8Array(ANCHO * ALTO);
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    const k = y * ANCHO + x, nx = eje - x;
    if (q.idx[k] < 0 || nx < 0 || nx >= ANCHO) continue;
    idx[y * ANCHO + nx] = q.idx[k]; duenio[y * ANCHO + nx] = q.duenio[k];
  }
  const espejaFinos = (p) => { if (!p) return p; const r = p.slice(); for (let i = 0; i < r.length; i += 2) r[i] = 3 * (eje + 1) - 1 - r[i]; return r; };
  return { ...q, idx, duenio, boca: q.boca && [eje - q.boca[0], q.boca[1]], hombro: q.hombro && [eje - q.hombro[0], q.hombro[1]], finos: espejaFinos(q.finos) };
}
const apuntando = new Map();
export function lienzoJineteApunta({ vista = 'lado', cuadro = null, arma = 'colt', ang = 0, empuna = 1, fino = false, mascara = false }, luz = 0, destello = false) {
  const clave = [vista, cuadro ?? 'Q', arma, Math.round(ang * 100), empuna, fino ? 1 : 0, mascara ? 1 : 0, luz, destello ? 1 : 0].join('|');
  let g = apuntando.get(clave);
  if (g) return g;
  if (apuntando.size > 600) apuntando.clear();
  const M = montado(vista, cuadro, { silla: true });
  /**
   * 🔁 EL TORSO GIRA HACIA DONDE APUNTÁS, EN TODAS LAS VISTAS *(Santi: "cuando el caballo mira hacia el norte el jugador
   * solo mueve el brazo al apuntar, pésimo, debería mover el torso"; y de costado, "no mueve su torso cuando apunta
   * hacia atrás, tampoco la mano")*. De la cintura para arriba va el torso de a pie del tren que mira a ese lado (las
   * mismas 8 direcciones y los mismos dibujos de cuando caminás), y las piernas quedan montadas en la vista del caballo.
   * Si el torso mira para el mismo lado que el caballo, va el dibujo montado entero. De perfil, hasta 67° arriba o abajo
   * sigue de costado (como antes): ahí el brazo solo alcanza.
   */
  const s = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
  let [haciaVista, espejo] = TORSO_HACIA[s];
  if (vista === 'lado' && Math.abs(ang) < GIRA_MONTADO) { haciaVista = 'lado'; espejo = false; }
  const girado = empuna >= 0.5 && (haciaVista !== vista || espejo) ? haciaVista : null;
  let q;
  if (girado) {
    const angTorso = espejo ? Math.atan2(Math.sin(Math.PI - ang), Math.cos(Math.PI - ang)) : ang;
    const derecho = cuadroJugador({ vista: girado, piernas: 'M0', arma, ang: angTorso, empuna, fino, mascara });
    const torso = espejo ? espejarCuadro(derecho) : derecho;
    const patas = cuadroJugador({ vista, piernas: M.piernas, ang: 0, brazos: M.brazos, fino, mascara });
    q = { ...torso, idx: new Int16Array(ANCHO * ALTO).fill(-1), duenio: new Uint8Array(ANCHO * ALTO) };
    for (let k = 0; k < ANCHO * ALTO; k++) {
      if (patas.idx[k] >= 0 && patas.duenio[k] === PARTE.piernas) { q.idx[k] = patas.idx[k]; q.duenio[k] = PARTE.piernas; }
      if (torso.idx[k] >= 0 && torso.duenio[k] !== PARTE.piernas) { q.idx[k] = torso.idx[k]; q.duenio[k] = torso.duenio[k]; }
    }
  } else {
    q = cuadroJugador({ vista, piernas: M.piernas, arma, ang, empuna, fino, mascara });
    q = { ...q, idx: Int16Array.from(q.idx), duenio: Uint8Array.from(q.duenio) };
  }
  // La silla (con la funda vacía), debajo de todo lo que ya está dibujado.
  for (const [x, y, c] of puntosDeSilla(vista, { vacia: true })) {
    const k = y * ANCHO + x;
    if (x < 0 || y < 0 || x >= ANCHO || y >= ALTO || q.idx[k] >= 0) continue;
    q.idx[k] = c; q.duenio[k] = PARTE.silla;
  }
  const indices = destello ? q.idx.map((i) => (i > 0 ? sombrear(i, 4) : i)) : q.idx;
  const cv = lienzoDeIndices(indices, ANCHO, ALTO, luz);
  const borde = [...(bordeBrazos(q) || []), ...(bordeSilla(q) || [])];
  g = { img: cv, mano: RIENDAS_SUELTAS[vista], boca: q.boca || null, hacia: girado === 'frente' || girado === 'espalda' ? girado : null,
    finos: [...(q.finos ? [{ color: sombrear(CUERVO.color, luz), puntos: q.finos }] : []), ...(borde.length ? [{ color: 0, puntos: borde }] : [])] };
  apuntando.set(clave, g);
  return g;
}

export function lienzoJugador(o, luz = 0, destello = false) {
  const clave = [o.vista, o.piernas, o.arma || '', Math.round(o.ang * 100), o.mochila || 0, luz, destello ? 1 : 0, o.fino ? 1 : 0, o.golpe ?? '', o.empuna ?? 1, o.tajo ?? '', o.vaina ? 1 : 0, o.mascara ? 1 : 0, o.aturdido ?? '', o.brazos ? (o.brazos.props ? 2 : 1) : 0, o.colores ? JSON.stringify(o.colores) : ''].join('|');
  let g = guardados.get(clave);
  if (g) return g;
  if (guardados.size > 900) guardados.clear();
  const q = cuadroJugador(o);
  const indices = destello ? q.idx.map((i) => (i > 0 ? sombrear(i, 4) : i)) : q.idx;
  const datos = iluminar({ ancho: ANCHO, alto: ALTO, indices, campo: () => luz });
  const cv = document.createElement('canvas');
  cv.width = ANCHO; cv.height = ALTO;
  cv.getContext('2d').putImageData(new ImageData(datos, ANCHO, ALTO), 0, 0);
  const borde = [...(bordeBrazos(q) || []), ...(bordeSilla(q) || [])];
  g = { img: cv, boca: q.boca, hombro: q.hombro, finos: [...(q.finos ? [{ color: sombrear(CUERVO.color, luz), puntos: q.finos }] : []), ...(borde.length ? [{ color: 0, puntos: borde }] : [])] };
  guardados.set(clave, g);
  return g;
}

const lienzoDeIndices = (indices, ancho, alto, luz) => {
  const cv = document.createElement('canvas');
  cv.width = ancho; cv.height = alto;
  cv.getContext('2d').putImageData(new ImageData(iluminar({ ancho, alto, indices, campo: () => luz }), ancho, alto), 0, 0);
  return cv;
};

/** La silla sola, para el caballo que queda sin jinete (cuando saltás al tren, o bajan a uno en la huida). */
const sillas = new Map();
export function lienzoSilla(luz = 0, vista = 'lado') {
  const clave = luz + '|' + vista;
  if (sillas.has(clave)) return sillas.get(clave);
  const idx = new Int16Array(ANCHO * ALTO).fill(-1);
  const S = SILLA_DE[vista];
  S.filas.forEach((f, j) => { for (let x = 0; x < f.length; x++) if (f[x] !== '.') idx[(S.y + j + OY) * ANCHO + x + OX] = COLORES_SILLA[f[x]]; });
  const cv = lienzoDeIndices(idx, ANCHO, ALTO, luz);
  sillas.set(clave, cv);
  return cv;
}

/**
 * 🆕 EL JINETE CHICO, de lejos *(Santi: "en el chico el personaje del jugador parece que cambia de forma")*:
 * el dibujo grande, achicado a la mitad, caía distinto en la grilla en cada cuadro. Ahora tiene su propio
 * mapa, con cada punto del tamaño de los del caballo chico y en sus mismas columnas y filas: no puede cambiar.
 * Son dos mapas, la persona y la silla, y cada uno empieza en la fila del caballo que dice su número.
 * 🔁 Flaco y de una pieza: 3 puntos de torso y 2 de pierna, lo que mide el grande visto de lejos, y no 5
 * *(Santi: "muy gordo y cuadrado, sin forma")*. El sombrero, de copa baja y ala ancha, con el borde más oscuro.
 */
const JINETE_CHICO = mapa(-1, [
  '............kHk',
  '..........xKKKKKx',
  '............pPn',
  '............rR',
  '...........UVC',
  '...........UVC',
  '..........UVvLP',
  '..........VVv',
  '..........WWy',
  '...........IT',
  '............IT',
  '...........IT',
  '...........QOO',
]);
const SILLA_CHICA = mapa(6, [
  '.........g',
  '.........gm',
  '.........gmm.mg',
  '........Xmmm..mX',
  '........ZZZ..ZZZ',
  '',
  '...........aaa',
]);
/**
 * 🆕 El chico en diagonal, cada uno sobre su caballo chico: al sudeste de tres cuartos de frente (la cara, el
 * pañuelo y las manos juntas delante de la panza) y al noreste de espaldas (la nuca y la mano a la derecha).
 */
const JINETE_CHICO_DE = {
  lado: JINETE_CHICO,
  diagF: mapa(-2, [
    '.............kHk',
    '...........xKKKKKx',
    '.............pPp',
    '.............rRS',
    '............CUVv',
    '............CUVv',
    '.............LPv',
    '.............UVv',
    '.............WWy',
    '.............ITt',
    '.............IT',
    '.............IT',
    '.............QOO',
  ]),
  diagE: mapa(-1, [
    '.............kHk',
    '...........xKKKKKx',
    '.............qBB',
    '.............rRR',
    '.............UVvC',
    '.............UVvC',
    '............UVvLP',
    '............VVv',
    '............WWW',
    '............tIT',
    '.............IT',
    '.............IT',
    '.............QOO',
  ]),
};
// 🆕 De frente (detrás de la cabeza del caballo, que le tapa la falda) y de espaldas: las piernas a los costados.
JINETE_CHICO_DE.frente = mapa(-3, [
  '..............kHk',
  '............xKKKKKx',
  '..............pPp',
  '..............RSR',
  '.............CUVvC',
  '.............CUVvC',
  '..............PPv',
  '..............WWy',
  '............IIT.TTt',
  '...........IT.....Tt',
  '...........IT.....Tt',
  '...........QO.....Oo',
]);
JINETE_CHICO_DE.espalda = mapa(-1, [
  '..............kHk',
  '............xKKKKKx',
  '..............qBq',
  '..............rRr',
  '.............CVVvC',
  '.............cVVvc',
  '..............VVv',
  '..............WWW',
  '.............IITTt',
  '...........IIT...TTt',
  '..........IT.......Tt',
  '..........IT.......Tt',
  '..........OO.......OO',
]);
const SILLA_CHICA_DE = {
  lado: SILLA_CHICA,
  frente: mapa(4, [
    '.............gmmmg',
    '............XZmmmZX',
    '............ZZ...ZZ',
    '',
    '',
    '...........aa.....aa',
  ]),
  espalda: mapa(7, [
    '.............gmmmg',
    '............XZmmmZX',
    '............ZZZZZZZ',
    '',
    '',
    '..........aa.......aa',
  ]),
  diagF: mapa(5, [
    '...........g',
    '...........gm',
    '...........gm..mg',
    '..........Xmm..mX',
    '..........ZZZ..ZZ',
    '',
    '.............aaa',
  ]),
  diagE: mapa(6, [
    '..........g',
    '..........gm',
    '..........gmm..mg',
    '.........Xmmm..mX',
    '.........ZZZZ..ZZ',
    '',
    '.............aaa',
  ]),
};
// 🆕 La funda del rifle, chica (ver FUNDA_RIFLE), en puntos del caballo chico.
const FUNDA_CHICA = {
  lado: mapa(8, [
    '...............h',
    '.............JM',
    '...........JM',
    '..........gm',
  ]),
  diagF: mapa(8, [
    '..............h',
    '.............JM',
    '...........JM',
    '..........gm',
  ]),
  diagE: mapa(7, [
    '................h',
    '..............JM',
    '.............JM',
    '...........JM',
    '..........gm',
  ]),
  // (🔁 De frente y de espaldas, dos puntos a la altura de la rodilla y de la bota: más arriba parecía un brazo levantado.)
  frente: mapa(6, [
    '..........h',
    '..........m',
  ]),
  espalda: mapa(10, [
    '.....................M',
    '.....................m',
  ]),
};
/**
 * 🆕 EL LAZO ENROLLADO, COLGADO DETRÁS DE LA SILLA *(Santi: "debemos ajustar lo del movimiento con el lazo que todavía
 * tiene el dibujo viejo"; el orden: primero la soga enrollada, después el revoleo, el tiro y el enlazado)*. Es lo que
 * te deja ver de lejos cuál de los que vienen atrás te puede enlazar. A mano en las 5 vistas, en puntos del caballo
 * chico: un rollo de soga clara (S la luz, s la sombra) con el agujero del medio y la punta que cuelga. De frente y de
 * espaldas se lo ve de canto, al costado.
 */
// (🔁 Primero era casi blanca, y con el agujero parecía una calavera: ahora la soga gastada, de cuero crudo.)
// (Y adelante, contra el pecho oscuro del caballo, la luz vuelve a ser la clara: ya no hay agujero blanco.)
const COLORES_LAZO = { S: 38, s: 36 };
// (🔁 ADELANTE, COLGADO DEL CUERNO DE LA SILLA *(Santi: "el lazo enrollado no se nota mucho"; eligió ponerlo
// adelante)*: detrás de la silla lo tapaban la pierna y la manta. Ahora cuelga sobre el pecho y la paleta del caballo,
// que es donde lo lleva un vaquero; de frente, al costado del pecho, y de espaldas apenas asoma al costado.)
const LAZO_CHICO = {
  lado: mapa(9, [
    '...............sSS.',
    '...............S..S',
    '...............sSs.',
    '................s..',
  ]),
  diagF: mapa(8, [
    '................sSS.',
    '................S..S',
    '................sSs.',
    '.................s..',
  ]),
  diagE: mapa(9, [
    '.................sSS.',
    '.................S..S',
    '.................sSs.',
    '..................s..',
  ]),
  frente: mapa(5, [
    '.........sS.',
    '.........S.S',
    '.........sS.',
    '..........s.',
  ]),
  espalda: mapa(7, [
    '...................sS',
    '...................S.',
    '...................sS',
    '....................s',
  ]),
};
const MANO_CHICO = { lado: [14.5, 5.5], diagF: [14.5, 4.5], diagE: [16.5, 5.5], frente: [14.5, 3.5], espalda: [15, 4] };
/**
 * 🆕 TIRANDO DESDE EL CABALLO, CON EL COLT *(Santi eligió "se da vuelta en la silla": "las piernas quedan sobre el
 * caballo y el torso con los brazos y el revólver gira hacia donde apuntás")*. De la cintura para arriba, a mano, en las
 * 8 direcciones de la mira (no las del caballo): 0 este, 1 sudeste, 2 sur, 3 sudoeste, 4 oeste, 5 noroeste, 6 norte,
 * 7 noreste. La última fila es el cinto: se apoya sobre el cinto de la vista del caballo y de ahí para abajo quedan
 * sus piernas. Mirando al sur, de frente (la cara y el pañuelo); al norte, la nuca. El brazo: C la manga, L el puño,
 * P la mano y a el Colt (la boca es la `a` de más afuera).
 */
const JINETE_CHICO_TIRA = [
  [
    '....kHk.....',
    '..xKKKKKx...',
    '....pPn.....',
    '....rR......',
    '...UVCCLPaa.',
    '...UVv......',
    '...UVv......',
    '...VVv......',
    '...WWy......',
  ],
  [
    '....kHk.....',
    '..xKKKKKx...',
    '....pPp.....',
    '....rRS.....',
    '...CUVvC....',
    '...CUVvCC...',
    '....UVv.LP..',
    '....VVv...a.',
    '....WWy....a',
  ],
  [
    '....kHk....',
    '..xKKKKKx..',
    '....pPp....',
    '....RSR....',
    '...CUVvC...',
    '...CUCLv...',
    '....UPVv...',
    '....VaVv...',
    '....WWy....',
  ],
  [
    '.....kHk....',
    '...xKKKKKx..',
    '.....pPp....',
    '.....SRr....',
    '....CUVvC...',
    '...CCUVvC...',
    '..PL.UVv....',
    '.a...VVv....',
    'a....WWy....',
  ],
  [
    '.....kHk....',
    '...xKKKKKx..',
    '.....nPp....',
    '......Rr....',
    '.aaPLCCVU...',
    '......vVU...',
    '......vVU...',
    '......vVV...',
    '......yWW...',
  ],
  [
    'a.....kHk....',
    '.a..xKKKKKx..',
    '..P...qBq....',
    '...LC.rRr....',
    '.....CVVvC...',
    '.....cVVvc...',
    '......VVv....',
    '......VVv....',
    '......WWW....',
  ],
  [
    '.....kHk...',
    '...xKKKKKx.',
    '.....qBq.a.',
    '.....rRr.P.',
    '....CVVvCL.',
    '....cVVvc..',
    '.....VVv...',
    '.....VVv...',
    '.....WWW...',
  ],
  [
    '....kHk.....',
    '..xKKKKKx.a.',
    '....qBB..a..',
    '....rRR.P...',
    '...UVvCL....',
    '...UVvC.....',
    '...UVv......',
    '...VVv......',
    '...WWW......',
  ],
];
/**
 * 🆕 VOS TIRANDO DESDE EL CABALLO CON EL WINCHESTER *(Santi: "el Winchester y la escopeta tirando desde el caballo")*.
 * Con las dos manos, como en el tren: la culata (d) contra el hombro, el cajón de bronce (A), la mano de adelante (P) y
 * el caño largo y fino (a; la boca es la de más afuera). A mano en las 8 direcciones de la mira (0 este … 7 noreste),
 * con el cinto en la fila que tiene W; hacia abajo el caño pasa por delante y sigue por debajo del cinto.
 */
const JINETE_CHICO_WINCHESTER = [
  [
    '.....kHk......',
    '...xKKKKKx....',
    '.....pPn......',
    '....rddAdPaaaa',
    '...UVCCCCL....',
    '...UVv........',
    '...UVv........',
    '...VVv........',
    '...WWy........',
  ],
  [
    '....kHk.......',
    '..xKKKKKx.....',
    '....pPp.......',
    '...CrRdd......',
    '...CUVvLA.....',
    '....UVvCCP....',
    '....UVv...a...',
    '....VVv....a..',
    '....WWy.....a.',
    '.............a',
  ],
  [
    '....kHk....',
    '..xKKKKKx..',
    '....pPp....',
    '...CRdSC...',
    '...CPAvC...',
    '....UaPC...',
    '....VaVv...',
    '....VaVv...',
    '....Way....',
    '.....a.....',
  ],
  [
    '.......kHk....',
    '.....xKKKKKx..',
    '.......pPp....',
    '......ddRrC...',
    '.....ALUVvC...',
    '....PCCUVv....',
    '...a...UVv....',
    '..a....VVv....',
    '.a.....WWy....',
    'a.............',
  ],
  [
    '......kHk.....',
    '....xKKKKKx...',
    '......nPp.....',
    'aaaaPdAddr....',
    '....LCCCCVU...',
    '........vVU...',
    '........vVU...',
    '........vVV...',
    '........yWW...',
  ],
  [
    'a.............',
    '.a.....kHk....',
    '..a..xKKKKKx..',
    '...P...qBq....',
    '....Ad.rRr....',
    '......CCUVv...',
    '........UVv...',
    '........UVv...',
    '........VVv...',
    '........WWW...',
  ],
  [
    '..........a.',
    '.....kHk..a.',
    '...xKKKKKxa.',
    '.....qBq..P.',
    '.....rRr.dA.',
    '....CVVvCCC.',
    '....cVVvc...',
    '.....VVv....',
    '.....VVv....',
    '.....WWW....',
  ],
  [
    '.............a',
    '....kHk.....a.',
    '..xKKKKKx..a..',
    '....qBB...P...',
    '....rRR.dA....',
    '...UVvCC......',
    '...UVv........',
    '...UVv........',
    '...VVv........',
    '...WWW........',
  ],
];
/**
 * 🆕 Y CON LA ESCOPETA: más corta que el Winchester y con el caño grueso, de dos puntos (u la cara de arriba, con luz;
 * a el costado, y la boca es la a de más afuera), sin bronce. La misma culata y las dos manos. A mano en las 8 direcciones.
 */
const JINETE_CHICO_ESCOPETA = [
  [
    '.....kHk......',
    '...xKKKKKx....',
    '.....pPn......',
    '....rdddPuuuu.',
    '...UVCCCLaaaa.',
    '...UVv........',
    '...UVv........',
    '...VVv........',
    '...WWy........',
  ],
  [
    '....kHk......',
    '..xKKKKKx....',
    '....pPp......',
    '...CrRdd.....',
    '...CUVvLd....',
    '....UVvCCPu..',
    '....UVv...au.',
    '....VVv....au',
    '....WWy......',
  ],
  [
    '....kHk....',
    '..xKKKKKx..',
    '....pPp....',
    '...CRdSC...',
    '...CPdvC...',
    '....UaPC...',
    '....Vauv...',
    '....Vauv...',
    '....WWy....',
  ],
  [
    '......kHk....',
    '....xKKKKKx..',
    '......pPp....',
    '.....ddRrC...',
    '....dLUVvC...',
    '..uPCCUVv....',
    '.ua...UVv....',
    'ua....VVv....',
    '......WWy....',
  ],
  [
    '......kHk.....',
    '....xKKKKKx...',
    '......nPp.....',
    '.uuuuPdddr....',
    '.aaaaLCCCVU...',
    '........vVU...',
    '........vVU...',
    '........vVV...',
    '........yWW...',
  ],
  [
    'au....kHk....',
    '.au.xKKKKKx..',
    '..P...qBq....',
    '...dd.rRr....',
    '.....CCUVv...',
    '.......UVv...',
    '.......UVv...',
    '.......VVv...',
    '.......WWW...',
  ],
  [
    '.....kHk..au',
    '...xKKKKKxau',
    '.....qBq..P.',
    '.....rRr.dC.',
    '....CVVvCCC.',
    '....cVVvc...',
    '.....VVv....',
    '.....VVv....',
    '.....WWW....',
  ],
  [
    '....kHk....ua',
    '..xKKKKKx.ua.',
    '....qBB...P..',
    '....rRR.dd...',
    '...UVvCC.....',
    '...UVv.......',
    '...UVv.......',
    '...VVv.......',
    '...WWW.......',
  ],
];
/**
 * 🆕 EL JINETE DE LA LEY CHICO, APUNTANDO CON EL RIFLE *(Santi: "hay veces que los jinetes se transforman en el dibujo
 * viejo"; eligió dibujarlos apuntando)*. Como el Colt de arriba: de la cintura para arriba, dado vuelta en la silla, a
 * mano en las 8 direcciones de la mira (0 este … 7 noreste), con el cinto en la última fila. El rifle con las dos
 * manos: la culata (d, la madera) contra el hombro y la cara apoyada, la mano de adelante (P) debajo del caño, y el
 * caño (a); la boca es la `a` de más afuera. Sin él, cuando apuntaba en la huida se dibujaba el jinete viejo.
 */
const JINETE_CHICO_RIFLE = [
  [
    '.....kHk......',
    '...xKKKKKx....',
    '.....pPn......',
    '....rdddPaaa..',
    '...UVCCC......',
    '...UVv........',
    '...UVv........',
    '...VVv........',
    '...WWy........',
  ],
  [
    '....kHk......',
    '..xKKKKKx....',
    '....pPp......',
    '...CrRdd.....',
    '...CUVvLd....',
    '....UVvCCP...',
    '....UVv...a..',
    '....VVv....a.',
    '....WWy.....a',
  ],
  [
    '....kHk....',
    '..xKKKKKx..',
    '....pPp....',
    '...CRdSC...',
    '...CPdvC...',
    '....UaPC...',
    '....VaVv...',
    '....VaVv...',
    '....WWy....',
  ],
  [
    '......kHk....',
    '....xKKKKKx..',
    '......pPp....',
    '.....ddRrC...',
    '....dLUVvC...',
    '...PCCUVv....',
    '..a...UVv....',
    '.a....VVv....',
    'a.....WWy....',
  ],
  [
    '......kHk.....',
    '....xKKKKKx...',
    '......nPp.....',
    '..aaaPdddr....',
    '......CCCVU...',
    '........vVU...',
    '........vVU...',
    '........vVV...',
    '........yWW...',
  ],
  [
    'a.....kHk....',
    '.a..xKKKKKx..',
    '..P...qBq....',
    '...dd.rRr....',
    '.....CCUVv...',
    '.......UVv...',
    '.......UVv...',
    '.......VVv...',
    '.......WWW...',
  ],
  [
    '.....kHk..a.',
    '...xKKKKKxa.',
    '.....qBq..P.',
    '.....rRr.dC.',
    '....CVVvCCC.',
    '....cVVvc...',
    '.....VVv....',
    '.....VVv....',
    '.....WWW....',
  ],
  [
    '....kHk.....a',
    '..xKKKKKx..a.',
    '....qBB...P..',
    '....rRR.dd...',
    '...UVvCC.....',
    '...UVv.......',
    '...UVv.......',
    '...VVv.......',
    '...WWW.......',
  ],
];
/**
 * 🆕 EL REVOLEO: EL JINETE CHICO CON EL BRAZO ARRIBA *(Santi: el orden del lazo, el 2; eligió que revolee "hacia
 * vos")*. Como el Colt y el rifle: de la cintura para arriba, dado vuelta en la silla hacia vos, a mano en las 8
 * direcciones (0 este … 7 noreste), con el cinto en la última fila. El brazo derecho levantado por encima del
 * sombrero (C la manga) y la mano arriba (la P de más arriba): de ahí gira la argolla (ARGOLLA, abajo). Dos filas más
 * altas que el del Colt, por el brazo.
 */
const JINETE_CHICO_REVOLEA = [
  [
    '.........P..',
    '.........C..',
    '....kHk..C..',
    '..xKKKKKxC..',
    '....pPn.C...',
    '....rR.C....',
    '...UVCC.....',
    '...UVv......',
    '...UVv......',
    '...VVv......',
    '...WWy......',
  ],
  [
    '.P...........',
    '.C...........',
    '.C..kHk......',
    '.CxKKKKKx....',
    '..C.pPp......',
    '...CrRS......',
    '...CUVvC.....',
    '....UVvC.....',
    '....UVv......',
    '....VVv......',
    '....WWy......',
  ],
  [
    '.P.........',
    '.C.........',
    '.C..kHk....',
    '.CxKKKKKx..',
    '..C.pPp....',
    '...CRSR....',
    '...CUVvC...',
    '....UVvC...',
    '....UVvL...',
    '....VVv....',
    '....WWy....',
  ],
  [
    '...........P.',
    '...........C.',
    '......kHk..C.',
    '....xKKKKKxC.',
    '......pPp.C..',
    '......SRrC...',
    '.....CUVvC...',
    '.....CUVv....',
    '......UVv....',
    '......VVv....',
    '......WWy....',
  ],
  [
    '..P.........',
    '..C.........',
    '..C..kHk....',
    '..CxKKKKKx..',
    '...C.nPp....',
    '....C.Rr....',
    '.....CCVU...',
    '......vVU...',
    '......vVU...',
    '......vVV...',
    '......yWW...',
  ],
  [
    '...........P.',
    '...........C.',
    '......kHk..C.',
    '....xKKKKKxC.',
    '......qBq.C..',
    '......rRrC...',
    '.....CVVvC...',
    '.....cVVvc...',
    '......VVv....',
    '......VVv....',
    '......WWW....',
  ],
  [
    '..........P.',
    '..........C.',
    '.....kHk..C.',
    '...xKKKKKxC.',
    '.....qBq.C..',
    '.....rRrC...',
    '....CVVvC...',
    '....cVVv....',
    '.....VVv....',
    '.....VVv....',
    '.....WWW....',
  ],
  [
    '.........P..',
    '.........C..',
    '....kHk..C..',
    '..xKKKKKxC..',
    '....qBB.C...',
    '....rRRC....',
    '...UVvC.....',
    '...UVv......',
    '...UVv......',
    '...VVv......',
    '...WWW......',
  ],
];

/**
 * 🆕 LA ARGOLLA QUE GIRA ENCIMA DE LA CABEZA: el lazo revoleado, acostado y visto en tres cuartos (un óvalo). 8 cuadros
 * a mano por vuelta: la honda (H, el nudo donde la soga se cierra) da la vuelta al óvalo y la soga (r) va de la mano,
 * en el centro, hasta ella. Lo de adelante, al sol (S); lo de atrás, en sombra (s). Dos tamaños: la de siempre y la
 * grande del final, cuando está por salir *(como antes: "se agranda sobre el final: eso solo ya te avisa")*. El centro
 * del mapa cae en la mano.
 */
const ARGOLLA = {
  chica: [
    ['...sssss...', '.ss.....ss.', 's.....rrrrH', '.SS.....SS.', '...SSSSS...'],
    ['...sssss...', '.ss.....ss.', 's.....r...s', '.SS....rHS.', '...SSSSS...'],
    ['...sssss...', '.ss.....ss.', 's.........s', '.SS..r..SS.', '...SSHSS...'],
    ['...sssss...', '.ss.....ss.', 's...r.....s', '.SHr....SS.', '...SSSSS...'],
    ['...sssss...', '.ss.....ss.', 'Hrrrr.....s', '.SS.....SS.', '...SSSSS...'],
    ['...sssss...', '.sHr....ss.', 's...r.....s', '.SS.....SS.', '...SSSSS...'],
    ['...ssHss...', '.ss..r..ss.', 's.........s', '.SS.....SS.', '...SSSSS...'],
    ['...sssss...', '.ss....rHs.', 's.....r...s', '.SS.....SS.', '...SSSSS...'],
  ],
  grande: [
    ['....sssssss....', '..ss.......ss..', '.s...........s.', 's.......rrrrrrH', '.S...........S.', '..SS.......SS..', '....SSSSSSS....'],
    ['....sssssss....', '..ss.......ss..', '.s...........s.', 's.......r.....s', '.S.......rr..S.', '..SS.......HS..', '....SSSSSSS....'],
    ['....sssssss....', '..ss.......ss..', '.s...........s.', 's.............s', '.S.....r.....S.', '..SS...r...SS..', '....SSSHSSS....'],
    ['....sssssss....', '..ss.......ss..', '.s...........s.', 's.....r.......s', '.S..rr.......S.', '..SH.......SS..', '....SSSSSSS....'],
    ['....sssssss....', '..ss.......ss..', '.s...........s.', 'Hrrrrrr.......s', '.S...........S.', '..SS.......SS..', '....SSSSSSS....'],
    ['....sssssss....', '..sH.......ss..', '.s..rr.......s.', 's.....r.......s', '.S...........S.', '..SS.......SS..', '....SSSSSSS....'],
    ['....sssHsss....', '..ss...r...ss..', '.s.....r.....s.', 's.............s', '.S...........S.', '..SS.......SS..', '....SSSSSSS....'],
    ['....sssssss....', '..ss.......Hs..', '.s.......rr..s.', 's.......r.....s', '.S...........S.', '..SS.......SS..', '....SSSSSSS....'],
  ],
};
// (🔁 Con la soga clara, la mitad de adelante era del color de la arena y no se veía: va más oscura que el suelo.)
const COLOR_ARGOLLA = { S: 35, s: 34, H: 33, r: 35 };
/**
 * La argolla, cuadro `k` (0 a 7), con el centro en `x`, `y` (el centro de un punto) y puntos de `paso`.
 * `grande`: la del final. `noche`: un escalón más oscura.
 */
export function argollaChica(r, x, y, k, grande, paso, noche = false) {
  const m = ARGOLLA[grande ? 'grande' : 'chica'][((k % 8) + 8) % 8];
  const cx = (m[0].length - 1) / 2, cy = (m.length - 1) / 2;
  const x0 = x - paso / 2 - cx * paso, y0 = y - paso / 2 - cy * paso;
  for (let fila = 0; fila < m.length; fila++) {
    for (let col = 0; col < m[fila].length; col++) {
      const c = COLOR_ARGOLLA[m[fila][col]];
      if (c == null) continue;
      r.rect(x0 + col * paso, y0 + fila * paso, paso, paso, PALETA[noche ? sombrear(c, -1) : c]);
    }
  }
}
/**
 * 🆕 EL TIRO DEL LAZO: EL BRAZO ESTIRADO HACIA VOS *(Santi: el paso 3 del lazo)*. Mientras la argolla vuela, el
 * jinete chico queda con el brazo derecho estirado hacia donde la tiró, la mano abierta (la P de más afuera): de ahí
 * sale la soga. A mano en las 8 direcciones (0 este … 7 noreste), con el cinto en la última fila.
 */
const JINETE_CHICO_LANZA = [
  [
    '....kHk.....',
    '..xKKKKKx...',
    '....pPn..LP.',
    '....rR.CC...',
    '...UVCC.....',
    '...UVv......',
    '...UVv......',
    '...VVv......',
    '...WWy......',
  ],
  [
    '....kHk......',
    '..xKKKKKx....',
    '....pPp......',
    '....rRS......',
    '...CUVvCC....',
    '...CUVv..CL..',
    '....UVv....P.',
    '....VVv......',
    '....WWy......',
  ],
  [
    '....kHk....',
    '..xKKKKKx..',
    '....pPp....',
    '...CRSR....',
    '..CUUVvC...',
    '..L.UVvC...',
    '..P.UVv....',
    '....VVv....',
    '....WWy....',
  ],
  [
    '......kHk....',
    '....xKKKKKx..',
    '......pPp....',
    '......SRr....',
    '....CCUVvC...',
    '..LC..UVvC...',
    '.P....UVv....',
    '......VVv....',
    '......WWy....',
  ],
  [
    '.....kHk....',
    '...xKKKKKx..',
    '.PL..nPp....',
    '...CC.Rr....',
    '.....CCVU...',
    '......vVU...',
    '......vVU...',
    '......vVV...',
    '......yWW...',
  ],
  [
    '.P....kHk....',
    '..L.xKKKKKx..',
    '...C..qBq....',
    '....C.rRr....',
    '.....CVVvC...',
    '.....cVVvc...',
    '......VVv....',
    '......VVv....',
    '......WWW....',
  ],
  [
    '.....kHk..P.',
    '...xKKKKKxL.',
    '.....qBq.C..',
    '.....rRrC...',
    '....CVVvC...',
    '....cVVvc...',
    '.....VVv....',
    '.....VVv....',
    '.....WWW....',
  ],
  [
    '....kHk....P',
    '..xKKKKKx.L.',
    '....qBB..C..',
    '....rRR.C...',
    '...UVvCC....',
    '...UVv......',
    '...UVv......',
    '...VVv......',
    '...WWW......',
  ],
];

/**
 * 🆕 LA ARGOLLA VOLANDO HACIA VOS: 8 cuadros a mano. Sale de la mano abierta y grande como en el final del revoleo, y
 * se va cerrando y achatando mientras baja hasta vos. Sin honda dibujada: la soga llega al borde que tiene más cerca
 * *(como antes: "la soga llega al BORDE del aro, no a su centro")*.
 */
const ARGOLLA_VUELA = [
  ['....sssssss....', '..ss.......ss..', '.s...........s.', 's.............s', '.S...........S.', '..SS.......SS..', '....SSSSSSS....'],
  ['...sssssss...', '.ss.......ss.', 's...........s', 's...........s', 'S...........S', '.SS.......SS.', '...SSSSSSS...'],
  ['...sssssss...', '.ss.......ss.', 's...........s', '.SS.......SS.', '...SSSSSSS...'],
  ['...sssss...', '.ss.....ss.', 's.........s', '.SS.....SS.', '...SSSSS...'],
  ['..sssssss..', 'ss.......ss', 'SS.......SS', '..SSSSSSS..'],
  ['..sssss..', 'ss.....ss', 'SS.....SS', '..SSSSS..'],
  ['.sssssss.', 'S.......S', '.SSSSSSS.'],
  ['.sssss.', 'S.....S', '.SSSSS.'],
];
/**
 * La argolla volando, cuadro `k` (0 a 7), con el centro en `x`, `y`, y la soga desde `mano` (en el mundo)
 * hasta su borde más cercano. La soga no es un dibujo: el juego calcula por qué puntos de la grilla pasa (va de una
 * mano que se mueve a una argolla que vuela), pero va de a puntos enteros, como lo demás.
 */
export function argollaVolando(r, x, y, k, paso, mano, noche = false) {
  const m = ARGOLLA_VUELA[Math.max(0, Math.min(7, k))];
  const cx = (m[0].length - 1) / 2, cy = (m.length - 1) / 2;
  const x0 = Math.round(x / paso - cx) * paso, y0 = Math.round(y / paso - cy) * paso;
  const color = (c) => PALETA[noche ? sombrear(c, -1) : c];
  const punto = (col, fila, c) => r.rect(x0 + col * paso, y0 + fila * paso, paso, paso, color(c));
  // La soga: de la mano al punto de la argolla más cercano, punto por punto.
  const hc = Math.round((mano[0] - x0) / paso - 0.5), hf = Math.round((mano[1] - y0) / paso - 0.5);
  let borde = null, mejor = Infinity;
  m.forEach((f, fila) => { for (let col = 0; col < f.length; col++) {
    if (f[col] === '.') continue;
    const d = (col - hc) ** 2 + (fila - hf) ** 2;
    if (d < mejor) { mejor = d; borde = [col, fila]; }
  } });
  if (borde) {
    const n = Math.max(Math.abs(borde[0] - hc), Math.abs(borde[1] - hf));
    for (let i = 1; i < n; i++) punto(Math.round(hc + (borde[0] - hc) * i / n), Math.round(hf + (borde[1] - hf) * i / n), 36);
  }
  m.forEach((f, fila) => { for (let col = 0; col < f.length; col++) {
    const c = COLOR_ARGOLLA[f[col]];
    if (c != null) punto(col, fila, c);
  } });
}
/**
 * 🆕 YA TE ENLAZÓ: EL JINETE TIRANDO DE LA SOGA *(Santi: el paso 4 del lazo)*. Dado vuelta hacia vos, con la mano
 * (la P de más afuera hacia vos) junto al pecho y el codo atrás: de ahí sale la soga tensa. De espaldas, la mano asoma
 * al costado. A mano en las 8 direcciones (0 este … 7 noreste), con el cinto en la última fila.
 */
const JINETE_CHICO_TIRA_SOGA = [
  [
    '....kHk.....',
    '..xKKKKKx...',
    '....pPn.....',
    '....rR......',
    '..CUVvLP....',
    '..CUVv......',
    '...UVv......',
    '...VVv......',
    '...WWy......',
  ],
  [
    '....kHk......',
    '..xKKKKKx....',
    '....pPp......',
    '....rRS......',
    '...CUVvLP....',
    '...CUVv......',
    '....UVv......',
    '....VVv......',
    '....WWy......',
  ],
  [
    '....kHk....',
    '..xKKKKKx..',
    '....pPp....',
    '...CRSRC...',
    '...CLPLC...',
    '....UVv....',
    '....UVv....',
    '....VVv....',
    '....WWy....',
  ],
  [
    '......kHk....',
    '....xKKKKKx..',
    '......pPp....',
    '......SRr....',
    '....PLUVvC...',
    '......UVvC...',
    '......UVv....',
    '......VVv....',
    '......WWy....',
  ],
  [
    '.....kHk....',
    '...xKKKKKx..',
    '.....nPp....',
    '......Rr....',
    '....PLvVUC..',
    '......vVUC..',
    '......vVU...',
    '......vVV...',
    '......yWW...',
  ],
  [
    '......kHk....',
    '....xKKKKKx..',
    '......qBq....',
    '....PLrRrC...',
    '.....CVVvC...',
    '.....cVVvc...',
    '......VVv....',
    '......VVv....',
    '......WWW....',
  ],
  [
    '.....kHk....',
    '...xKKKKKx..',
    '.....qBq.P..',
    '....CrRrCL..',
    '....CVVvC...',
    '....cVVvc...',
    '.....VVv....',
    '.....VVv....',
    '.....WWW....',
  ],
  [
    '....kHk.....',
    '..xKKKKKx...',
    '....qBB.....',
    '...CrRRLP...',
    '...UVvC.....',
    '...UVv......',
    '...UVv......',
    '...VVv......',
    '...WWW......',
  ],
];

/**
 * 🆕 EL ARO EN EL PESCUEZO DE TU CABALLO, cuando te enlazaron *(Santi: "pasá el aro al pescuezo"; la soga va al caballo y
 * no a vos: por eso enlazado podés seguir tirando)*. A mano, una vista por dirección, en los puntos del caballo chico
 * (x, y: la esquina del mapa). El pescuezo cae en el mismo lugar en los 8 cuadros del galope, así que el mapa sirve para
 * todos; el mustang tiene el dibujo un punto más abajo y su `origen` ya baja con él. S la soga clara y d su sombra sobre
 * el pelo: sin la sombra, el color claro parecía un agujero en el pescuezo. `nudo`: adonde llega la soga.
 */
const COLLAR_CHICO = {
  este: { x: 17, y: 5, filas: ['S...', 'dS..', '.dS.', '..dS'], nudo: [19, 7] },
  sudeste: { x: 15, y: 8, filas: ['S...', 'dSS.', '.ddS'], nudo: [17, 9.5] },
  noreste: { x: 15, y: 7, filas: ['SSS..', 'dddSS', '...dd'], nudo: [17.5, 8] },
  norte: { x: 14, y: 6, filas: ['SSS', 'ddd'], nudo: [15.5, 6.5] },
  sur: { x: 13, y: 8, filas: ['S...S', 'dSSSd', '.ddd.'], nudo: [15.5, 9.5] },
};
/** Dónde llega la soga, en el mundo. */
export function nudoDelCollar(origen, nombre, paso) {
  const C = COLLAR_CHICO[nombre];
  return C ? [origen.x + C.nudo[0] * paso, origen.y + C.nudo[1] * paso] : null;
}
/** Pinta el aro sobre el caballo chico. */
export function collarChico(r, origen, nombre, paso, noche = false) {
  const C = COLLAR_CHICO[nombre];
  if (!C) return;
  const de = (c) => PALETA[noche ? sombrear(c, -1) : c];
  C.filas.forEach((f, j) => {
    for (let i = 0; i < f.length; i++) if (f[i] !== '.') r.rect(origen.x + (C.x + i) * paso, origen.y + (C.y + j) * paso, paso, paso, de(f[i] === 'S' ? 38 : 3));
  });
}

/**
 * 🆕 LA SOGA TENSA, EN LA GRILLA: de `desde` a `hasta` (en el mundo), con `panza` unidades de comba en el medio
 * (se mueve: la calcula la escena). No es un dibujo: el juego calcula por qué puntos de la grilla pasa, porque une dos
 * cosas que se mueven, pero va de a puntos enteros de `paso`, como lo demás.
 */
export function sogaEnGrilla(r, desde, hasta, panza, paso, noche = false) {
  const [x0, y0] = desde, [x1, y1] = hasta;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + panza * 2;
  const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / paso) * 2);
  const vistos = new Set();
  const color = PALETA[noche ? sombrear(36, -1) : 36];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    // (Una curva de tres puntos: la del medio tira para abajo, y la soga pasa por la mitad de esa comba.)
    const x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
    const cx = Math.floor(x / paso), cy = Math.floor(y / paso), k = cx + ',' + cy;
    if (vistos.has(k)) continue;
    vistos.add(k);
    r.rect(cx * paso, cy * paso, paso, paso, color);
  }
}
/** Hacia dónde apunta cada uno (para saber cuál `a` es la boca). */
const HACIA_TIRA = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
/** Dónde está el cinto de un mapa: la última fila con W, y su centro. */
function cintoDe(filas) {
  for (let j = filas.length - 1; j >= 0; j--) {
    const f = filas[j];
    if (!f.includes('W')) continue;
    let a = -1, b = -1;
    // (🐛 Sin contar el caño, que a veces pasa por la fila del cinto: en las diagonales de abajo corría el torso 3 puntos.)
    for (let i = 0; i < f.length; i++) if (f[i] !== '.' && f[i] !== 'a') { if (a < 0) a = i; b = i; }
    return { j, centro: (a + b) / 2 };
  }
  return { j: filas.length - 1, centro: 0 };
}
/**
 * 🆕 EL JINETE DE LA LEY QUE SE CAE EN LA HUIDA *(Santi eligió la caída de costado, como la del galope pero en chico)*.
 * Los 8 cuadros y el tirado, a mano y por partes, con las columnas y filas del caballo chico mirando al este (la fila 19
 * es el suelo): la misma caída que estiloNuevo/caida.js, redibujada a este tamaño. Cada parte es `[columna, fila, filas]`.
 *   0 el golpe · 1 se va para atrás · 2 acostado sobre el anca · 3 se resbala por la grupa · 4 en el aire, de cabeza
 *   5 llega al suelo con la mano · 6 el golpe de espaldas · 7 las piernas bajan · y después el tirado
 * El sombrero vuela aparte. `a` es el pelo: acá se le ve la cabeza sin sombrero.
 */
const CAIDA_CHICA = [
  [
    [8, -2, ['..kHk..', 'xKKKKKx']],
    [10, 1, ['pPn', '.rR']],
    [10, 3, ['UVCC', 'UVv.', 'UVv.', 'VVv.', 'WWy.']],
    [14, 1, ['.Pp', 'LC.']],
    [11, 8, ['IT.', '.IT', 'IT.', 'QOO']],
  ],
  [
    [3, -1, ['..kHk.', 'xKKKKx']],
    [6, 3, ['pPn', '.rR']],
    [7, 5, ['UVVC.', '.UVv.', '..WWy']],
    [10, 2, ['Pp', 'LC', 'C.']],
    [12, 6, ['.IT..', 'T.IT.', '...IT', '...QO']],
  ],
  [
    [0, 0, ['.h', 'HH', 'Hk', '.k']],
    [4, 6, ['nPP', 'aPq', 'aaa']],
    [6, 6, ['UUVW', 'CVVG', 'vvvW']],
    [5, 4, ['p', 'C']],
    [8, 3, ['Pp', 'LC', 'C.']],
    [10, 0, ['....QO', '...ITO', '...IT.', '..IT..', '..IT..', '.IT...', 'IT....']],
  ],
  [
    [-5, 3, ['xKKKKKx', '..kHk..']],
    [2, 8, ['...UW', '.UVVG', 'CVvvW', 'cww..']],
    [-1, 9, ['nPP', 'aPq', 'aa.']],
    [3, 11, ['c', 'C', 'q']],
    [1, 6, ['Pp.', '.LC', '..L']],
    [7, 3, ['....QO', '....IT', '...IT.', '...IT.', '..IT..', '.IT...', 'IT....']],
  ],
  [
    [-9, 4, ['xKKKKx', '..kk..']],
    [1, 5, ['...QOO', '...IT.', '..IT..', '..IT..', '.IT...', 'IT....']],
    [-3, 9, ['...UW', '.UVVG', 'CVVvW', 'cvw..']],
    [-6, 11, ['.nP', 'aPq', 'aa.']],
    [-4, 12, ['.C', 'LC', 'C.', 'Pp']],
  ],
  [
    [-11, 14, ['xKKKKx', '..kk..']],
    [-1, 7, ['..QOO', '..IT.', '.IT..', '.IT..', 'IT...', 'IT...']],
    [-4, 12, ['..UUW', '.UVVW', 'CVVvG', 'cvw..']],
    [-7, 15, ['.nP', 'aPq', 'aa.']],
    [-4, 16, ['.C', 'LC', 'Pp']],
  ],
  [
    [-14, 16, ['xKKKKx', '..kk..']],
    [-2, 12, ['..QO', '..IT', '.IT.', '.IT.', 'IT..', 'IT..']],
    [-6, 17, ['..UUUW', 'CUVVVG', 'cvww..']],
    [-9, 17, ['.nP', 'aPq', 'aaa']],
    [-6, 15, ['Pp.', '.LC', '..L']],
  ],
  [
    [-13, 15, ['xKKKKx', '..kk..']],
    [-6, 17, ['..UUUW', 'CUVVVG', 'cVvvvW']],
    [-9, 17, ['.nP', 'aPq', 'aaa']],
    [-8, 15, ['Pp.', 'pLC']],
    [-1, 16, ['..IT...QO', 'ITTt.IIOO', 'Tt...ttoo']],
  ],
];
/** El tirado que queda en la tierra, con y sin chaqueta (con chaqueta, el costado en sombra y el brazo claro encima). */
const TIRADO_CHICO = {
  comun: [
    [-14, 17, ['.kHk..', 'xKKKKx']],
    [-9, 17, ['.nP', 'aPq', 'aaa']],
    [-6, 17, ['..UUUW', 'CUVVVW', 'cVvvvW']],
    [-1, 16, ['...IT....', '.ITTtI.QO', 'ITt.tIIOO', '......ooo']],
    [-5, 18, ['LCCCPp']],
  ],
  chaqueta: [
    [-14, 17, ['.kHk..', 'xKKKKx']],
    [-9, 17, ['.nP', 'aPq', 'aaa']],
    [-1, 16, ['...IT....', '.ITTtI.QO', 'ITt.tIIOO', '......ooo']],
    [-6, 17, ['..UUEc', 'cUVVcc', 'Cccccc']],
    [-5, 18, ['LLLLPp']],
  ],
};
const OX_CAIDA_CHICA = 15, ARRIBA_CAIDA_CHICA = -3, ANCHO_CAIDA_CHICA = 36, ALTO_CAIDA_CHICA = 24;
const caidasChicas = new Map();
/** El cuadro `k` de la caída chica (con `k` 8, el tirado), con los colores de esa persona. */
export function lienzoCaidaChica(colores, chaqueta, k, luz = 0) {
  const clave = JSON.stringify(colores) + '|' + k + '|' + luz;
  let g = caidasChicas.get(clave);
  if (g) return g;
  if (caidasChicas.size > 200) caidasChicas.clear();
  const idx = new Int16Array(ANCHO_CAIDA_CHICA * ALTO_CAIDA_CHICA).fill(-1);
  const piezas = k < CAIDA_CHICA.length ? CAIDA_CHICA[k] : TIRADO_CHICO[chaqueta ? 'chaqueta' : 'comun'];
  for (const [x0, y0, filas] of piezas) filas.forEach((fila, j) => {
    for (let i = 0; i < fila.length; i++) {
      const c = colores[fila[i]], x = x0 + i + OX_CAIDA_CHICA, y = y0 + j - ARRIBA_CAIDA_CHICA;
      if (fila[i] !== '.' && c != null && x >= 0 && y >= 0 && x < ANCHO_CAIDA_CHICA && y < ALTO_CAIDA_CHICA) idx[y * ANCHO_CAIDA_CHICA + x] = c;
    }
  });
  g = { img: lienzoDeIndices(idx, ANCHO_CAIDA_CHICA, ALTO_CAIDA_CHICA, luz), ox: OX_CAIDA_CHICA, arriba: ARRIBA_CAIDA_CHICA };
  caidasChicas.set(clave, g);
  return g;
}
// (🔁 Dos filas más arriba, para el brazo levantado del revoleo.)
const CHICO = { ancho: 26, alto: 22, arriba: -6 };
const chicos = new Map();
/** `silla`: con la silla, y `persona`: con la persona. Devuelve también dónde tiene la mano, en puntos del caballo chico. */
/**
 * 🆕 `colores`: los de otra persona (un jinete de la ley), encima de los del jugador; `rifle`: con la funda.
 */
// (🪖 `manta`: otros colores para la manta de la silla —N Z X—: la de los soldados, azul.)
export function lienzoJineteChico({ persona = true, silla = true, vista = 'lado', colores = null, rifle = false, apunta = null, lazo = false, revolea = false, lanza = false, tiraSoga = false, armaLarga = null, manta = null }, luz = 0, destello = false) {
  const clave = [persona, silla, luz, destello, vista, colores ? JSON.stringify(colores) : '', rifle, apunta, lazo, revolea, lanza, tiraSoga, armaLarga, manta ? JSON.stringify(manta) : ''].join('|');
  if (chicos.has(clave)) return chicos.get(clave);
  const { ancho, alto, arriba } = CHICO;
  const idx = new Int16Array(ancho * alto).fill(-1), esPersona = new Uint8Array(ancho * alto);
  const tablaPersona = colores ? { ...COLORES_SILLA, ...colores } : COLORES_SILLA;
  const pinta = (m, marca, tabla = COLORES_SILLA) => m.filas.forEach((f, j) => {
    for (let x = 0; x < f.length; x++) if (f[x] !== '.') {
      const k = (m.y + j - arriba) * ancho + x;
      idx[k] = destello ? sombrear(tabla[f[x]], 4) : tabla[f[x]];
      esPersona[k] = marca;
    }
  });
  if (silla) pinta(SILLA_CHICA_DE[vista], 0, manta ? { ...COLORES_SILLA, ...manta } : COLORES_SILLA);
  // (Apuntando, la funda queda vacía: sin la culata que asoma.)
  if (silla && rifle) pinta(apunta == null || revolea || lanza || tiraSoga ? FUNDA_CHICA[vista] : { ...FUNDA_CHICA[vista], filas: FUNDA_CHICA[vista].filas.map((f) => f.replace(/h/g, '.')) }, 0, COLORES_FUNDA);
  // (🆕 `lazo`: con la soga enrollada detrás de la silla, ver LAZO_CHICO.)
  if (silla && lazo) pinta(LAZO_CHICO[vista], 0, { ...COLORES_SILLA, ...COLORES_LAZO });
  let boca = null;
  if (persona && apunta == null) pinta(JINETE_CHICO_DE[vista], 1, tablaPersona);
  if (persona && apunta != null) {
    // 🆕 Tirando: las piernas de la vista del caballo (debajo del cinto) y, encima, el torso que apunta, cinto con cinto.
    // (🆕 El de la ley, con el rifle: la madera de la culata es la `d`.)
    // (🆕 Y vos con arma larga: A el bronce del Winchester y u la luz del caño de la escopeta.)
    // (El caño del Winchester, un tono más claro, el mismo del tren: con el oscuro se perdía contra el cuello del caballo.)
    const tabla = rifle || armaLarga ? { ...tablaPersona, d: 5, a: armaLarga === 'winchester' ? 24 : 23, A: 28, u: 24 } : tablaPersona;
    // (🆕 `revolea`: el brazo arriba con el lazo; la "boca" es la mano de arriba, de donde gira la argolla.)
    // (🆕 `lanza`: el brazo estirado después de tirar el lazo; la "boca" es la mano abierta.)
    const U = (revolea ? JINETE_CHICO_REVOLEA : lanza ? JINETE_CHICO_LANZA : tiraSoga ? JINETE_CHICO_TIRA_SOGA
      : rifle ? JINETE_CHICO_RIFLE : armaLarga === 'winchester' ? JINETE_CHICO_WINCHESTER
      : armaLarga === 'escopeta' ? JINETE_CHICO_ESCOPETA : JINETE_CHICO_TIRA)[apunta];
    const V = JINETE_CHICO_DE[vista], cv = cintoDe(V.filas), cu = cintoDe(U);
    pinta({ y: V.y + cv.j + 1, filas: V.filas.slice(cv.j + 1) }, 1, tablaPersona);
    const dx = Math.round(cv.centro - cu.centro), y0 = V.y + cv.j - cu.j;
    const [hx, hy] = HACIA_TIRA[apunta];
    let mejor = -Infinity;
    U.forEach((f, j) => {
      for (let i = 0; i < f.length; i++) {
        if (f[i] === '.') continue;
        const x = i + dx, y = y0 + j, k = (y - arriba) * ancho + x;
        if (x < 0 || x >= ancho || y - arriba < 0 || y - arriba >= alto) continue;
        idx[k] = destello ? sombrear(tabla[f[i]], 4) : tabla[f[i]];
        esPersona[k] = 1;
        if (!revolea && f[i] === (lanza || tiraSoga ? 'P' : 'a') && x * hx + y * hy > mejor) { mejor = x * hx + y * hy; boca = [x + 0.5, y + 0.5]; }
        if (revolea && f[i] === 'P' && -y > mejor) { mejor = -y; boca = [x + 0.5, y + 0.5]; }
      }
    });
  }
  // El borde fino de la persona encima de la silla, como el grande (ver bordeSilla).
  const puntos = [];
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    if (!esPersona[y * ancho + x]) continue;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nx = x + dx, ny = y + dy, n = ny * ancho + nx;
      if (nx < 0 || ny < 0 || nx >= ancho || ny >= alto || idx[n] < 0 || esPersona[n]) continue;
      puntosDeBorde(puntos, nx, ny, dx, dy);
    }
  }
  const g = { img: lienzoDeIndices(idx, ancho, alto, luz), arriba, mano: MANO_CHICO[vista], boca, finos: puntos.length ? [{ color: 0, puntos }] : [] };
  chicos.set(clave, g);
  return g;
}

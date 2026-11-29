/**
 * 🌵 LOS OBSTÁCULOS DE LA CABALGATA, EN EL ESTILO NUEVO: la roca, el arbusto y el cactus.
 *
 * *(Santi eligió "los 4, grandes y con volumen"; el cuarto, el montículo de arena, lo sacó del juego el 2026-11-29)*. Eran rectángulos del dibujo viejo, chiquitos al lado del caballo.
 * Ahora cada uno es un mapa dibujado a mano en la grilla, del ancho de su choque (`obstaculoRadios`, data/horse.js:
 * lo que ves es lo que te frena) y del alto real al lado del caballo (la gente mide 30 puntos, 1,7 m):
 *
 *  - LA ROCA (27 puntos, 1,5 m): una piedra grande con otra más chica apoyada. La tapa agarra el sol, el frente —el que
 *    da a la cámara— queda en sombra, con sus grietas, y la sombra cae para acá y a la izquierda.
 *  - EL ARBUSTO (24): una mata de jarilla grande, las copas claras arriba y las ramas secas asomando al pie.
 *  - EL CACTUS (21, 2,5 m de alto): un cardón, con tres brazos que salen bajos y suben derechos, redondo (la luz en el
 *    costado de la derecha). 🔁 Primero fue un saguaro: el cardón es más nuestro y no es el de todos los westerns.
 *
 * El sol viene de allá y un poco de la derecha, como en el resto del afuera. De noche, el mismo dibujo con los
 * escalones de luz del suelo. Golpeados (cuando los chocás ya no frenan, y por eso no pueden seguir parados): la roca
 * queda en pedazos, el arbusto aplastado, y el cactus tumbado.
 */
import { CONFIG } from '../../data/config.js';
import { DENSIDAD } from '../../engine/renderer.js';
import { iluminar } from '../../engine/luz.js';
import { estiloNuevo } from '../../engine/estiloNuevo.js';

const PASO = CONFIG.estilo.punto / DENSIDAD;

/** Los colores de las letras (índices de la paleta). */
const COLOR = {
  // La piedra: la tapa al sol, el costado, el frente en sombra y las grietas.
  L: 25, l: 24, M: 23, K: 31,
  // Los verdes, de oscuro a claro, y las ramas secas.
  D: 42, d: 26, g: 27, h: 43, t: 33,
  // La arena: la cresta, el lomo y la ladera.
  W: 38, F: 37, f: 36,
  // La sombra en la tierra.
  s: 34, S: 33,
  // 🏔️ Las mesas y las agujas de la huida, con los marrones de siempre: la tapa al sol, las repisas, la pared, la
  // sombra y las canaletas, y lo más hondo de las mordeduras.
  T: 37, A: 36, P: 35, p: 34, Q: 33, k: 32,
  // 🌳 El algarrobo: la corteza (oscura, el medio y el lado al sol) y las chauchas.
  B: 32, C: 33, c: 34, y: 16,
};

/** Cada obstáculo: su mapa parado, su mapa golpeado y dónde tiene el pie (columna, fila) en cada uno. */
export const OBSTACULOS = {
  roca: {
    pie: [13, 17],
    mapa: [
      '..........LLLL.............',
      '.......LLLLLLLLL...........',
      '.....LLLLLLLLLLLLL.........',
      '...lLLLLLLLLLLLLLLL........',
      '..llLLLLLLLLLLLLLLLl.......',
      '..lllLLLLLLLLLLLLLll.......',
      '.lllllLLLLLLLLLLLlll..LLL..',
      '.MlllllllLLLLLlllllM.LLLLL.',
      '.MMlllllllllllllllMMLLLLLLL',
      'MMMMMllllllllllllMMMlllLLLl',
      'MMMMMMMMlllllllMMMMMlllllll',
      'MMMKMMMMMMMMMMMMMMMMMlllllM',
      'MMMKKMMMMMMMMMMMKMMMMMMlMMM',
      'KMMMKMMMMMMMMMMMKKMMMMMMMMM',
      'KMMMMKMMMMMMMMMMMKMMMMMMMMK',
      'KKMMMMMMMMMMMMMMMMMMKMMMMKK',
      'SKKMMMMMMMMMMMMMMMMMKKMMKKs',
      'SSKKKKKMMMMMMMMMMMKKKKKKKss',
      'SSSSSKKKKKKKKKKKKKKKSSSsss.',
      '.SSSSSSSSSSSSSSSSSSSSsss...',
      '..ssssssssssssssssss.......',
    ],
    golpeadoPie: [10, 3],
    golpeado: [
      '...LL.......ll.....LL.',
      '..lMMM.....lMM....lMMK',
      '.SsMKK..L..SMK..SsKKK.',
      'SSsss..lMs..ss.SSss...',
      '.......sss............',
    ],
  },
  arbusto: {
    pie: [12, 13],
    mapa: [
      '.........h..h...........',
      '.....h..hgh.hgh..h......',
      '....hgh.hgghgggh.hgh....',
      '...hgghhgggggggghgggh...',
      '..hgggggggggdggggggghh..',
      '.hggggdgggggggggdgggghh.',
      '.ggggggggdgggggggggghgg.',
      'hgggdgggggggggdggggghggh',
      'gggggggdggggggggggggdggg',
      '.ddgggggggddgggggggggdd.',
      '.dddddgggdddddggggddddd.',
      '..dddddddddddddddddddd..',
      '...dDdddDdddddDddddDd...',
      '....D.ttD.tt.tD.tt.D....',
      '..sssDsttsssstDsstsDsss.',
      '.sssssssssssssssssssss..',
    ],
    golpeadoPie: [10, 2],
    golpeado: [
      '...h..g..hg.g.h.......',
      '.hgdgDdgdDgddghg.h....',
      'sDtDtgDttDdtDgtDhgd...',
      'ssssssssssssssssssss..',
    ],
  },
  // 🔁 EL CARDÓN *(Santi eligió "cerros de colores", que trae los cardones en vez de los saguaros)*: el tronco y tres
  // brazos que salen bajos y suben derechos casi hasta arriba, como un candelabro. Es el mismo ancho del choque.
  cactus: {
    pie: [10, 39],
    mapa: [
      '.........dgh.........',
      '........Ddghg........',
      '........Ddghg........',
      '........Ddghg..dgh...',
      '........Ddghg.Ddgh...',
      '........Ddghg.Ddgh...',
      '..dgh...Ddghg.Ddgh...',
      '.Ddgh...Ddghg.Ddgh...',
      '.Ddgh...Ddghg.Ddgh...',
      '.Ddgh...Ddghg.Ddgh...',
      '.Ddgh...Ddghg.Ddgh...',
      '.Ddgh...Ddghg.Ddgh...',
      '.Ddgh...Ddghg.Ddgh...',
      '.Ddgh...Ddghg.Ddgh...',
      '.Ddgh...Ddghg.Ddgh.dh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...Ddghg.DdghDdh',
      '.Ddgh...DdghghhhghDdh',
      '.Ddgh...DdghgggggDdh.',
      '.Ddgh...Ddghgdddd.Ddh',
      '.Ddgh...Ddghg.....Ddh',
      '.DdghhhhDdghg.....Ddh',
      '.DgggggggDdghg....Ddh',
      '..ddddddDdghghhhhhgdh',
      '........Ddghgggggggd.',
      '........Ddghgddddddd.',
      '........Ddghg........',
      '........Ddghg........',
      '........Ddghg........',
      '.....ssDDdghggss.....',
      '...ssssssssssss......',
      '..sssssssss..........',
    ],
    golpeadoPie: [27, 5],
    golpeado: [
      '....dgh.......................',
      '....Dgh.......................',
      '.hhhhhhhhhhhhhhhhhhhhhhh..Ddg.',
      'hggggggggggggggggggggggghhDdgh',
      'ggdgggdgggdgggdgggdgggdggDddg.',
      'ddddddddddddddddddddddddd.DDd.',
      '.ssssssssssssssssssssssssssss.',
    ],
  },
  /**
   * 🏔️ LOS MOJONES DE LA HUIDA, EN LA GRILLA *(Santi: "pasar las rocas grandes de la huída a la nueva grilla, con
   * textura, mordeduras y esas cosas, pero no le pongas el color colorido, dejalas del mismo color")*. Con los mismos
   * marrones de antes: la luz de arriba (T), la cara de arriba (A), el frente (P), el frente en sombra (p), el lado y el
   * pie en sombra (Q) y las grietas (k).
   * 🔁 2026-11-29 (Santi: "la roca roja grande, no parece una piedra, no tiene forma de una"). Eran mesas de pisos con
   * canaletas y repisas parejas: se leían como una torta o un edificio de ladrillos. Ahora son peñascos: un bulto
   * redondeado, más ancho abajo, con la cara de arriba al sol (la luz arriba a la derecha, de donde viene el sol), el
   * frente que se va oscureciendo hacia el pie, el lado izquierdo en sombra, y pocas grietas grandes que lo parten
   * (cada una con su labio claro a la derecha), una piedra más chica apoyada al costado y la sombra al pie.
   *  - EL GRANDE: un peñasco alto con una grieta que lo baja entero y una piedra apoyada a la derecha.
   *  - EL PARTIDO: dos piedras pegadas, separadas por una grieta honda, y una chica caída al pie.
   *  - EL BAJO: una piedra ancha y chata con otra chica al lado.
   */
  mojon: {
    celda: 2,
    variantes: [
      {
        pie: [22, 23],
        mapa: [
          '................AATTTTAA....................',
          '.............AAAATTTTTTAAAA.................',
          '...........PAAAAATTTTTTTAAAAA...............',
          '.........PPAAAAAAATTTTTTTTAAAAA.............',
          '........QPPAAAAAAAAATTATTTTAAAAA............',
          '.......QQPPAAAAAAAAAAATTTTTAAAAAA...........',
          '......QQPPAAAAAAAAAAAAATTTAAAAAAAk.ATTA.....',
          '.....QQPPPAAAAAAAAAAAAAAAAAAAAAAAkATTTTA....',
          '....QQPPPPPAAAAAAAAAAAAAAAAAAAAAPkAATTTTA...',
          '....QQpPPPPPPAAAAAAAAAAAAAAAAAPPPkAAAATTAA..',
          '...QQppkPPPPPPPPPPAAAAAAAAAPPPPPPkPAAAAAAAP.',
          '...QQppPkPPPPPPPPPPPPkpPPPPPPPPPpkPPPAAAAPP.',
          '..QQppPPPkTPPPPPPPPPPPAPPPPPPPPppkPPPPPPPPp.',
          '..QQpppPPPkTPPPPPPPPPPPPPPPPPPPppkpPPpPPPpp.',
          '..QQppppPPPkTPPPPPPPPPPPPPPPPPpppkppPPAPppp.',
          '..QQQpppppPPkTPPPPPPPPPPkPPPPpppQkpppPPpppQ.',
          '..QQQpppppppPkTPPPPPPPPPPPPpppppQkpppppppQQ.',
          '..QQQQppppppppkTPpppPPPPPpppppppQkQppppppQQ.',
          '..QQQQkppppppppkpppppppppppppppQQkQQpppppQQ.',
          '..QQQQQpppppppppkppppppppppppppQQkQQQpppQQQ.',
          '..kQQQQQppppppppkkpppppppppppQQQQkQQQQQQQQk.',
          '..kkQQQQQQpppppppkpppppppppQQQQQQkQQQQQQQkk.',
          '.SkkkQQQQQQQQQQQQkQQQQQQQQQQQQQQkkQQQQQkkkS.',
          'SSSkkkkkQQQQQQQQkkQQQQQQQQQQQkkkkkkkkkkkSSs.',
          'SSSSSSkkkkkkkkkkkkkkkkkkkkkkkkkSSSSSSSSsss..',
          '.SSSSSSSSSSSSSSSSSSSSSSSSSSSSsssssssss......',
          '...SSSSSSSSSSSSSSSssssssssssssss............',
          '......ssssssssssssssssss....................',
        ],
      },
      {
        pie: [22, 18],
        mapa: [
          '..........AAAATTAA......AATTTA..............',
          '........AAAAAATTTTAA..AAAATTTTTA............',
          '......PAAAAAAAATTTTAkAAAAAATTTTTA...........',
          '.....PPAAAAApAAAATTTkAAAAAAAATTTTA..........',
          '....QPPAAAAAAAAAAAATkPAAAAAAAAATTTA.........',
          '...QQPPPAAAAAAAAAAAAkPAAAAAAAAAAATTA........',
          '...QQPPPPAAAAAAAAAAPkPPAAAAAAAAAAAATA.......',
          '..QQpPPPPPPPAAAAAAPPkPPPPAAAAAAAAAAAA.......',
          '..QQppPPPPPPPPPPPPPpkTPPPPPPPPPAAAAAAP......',
          '..QQpppkPPPPPPPPPPppkTPPPPPPPPPPPPPPPP......',
          '..QQpppPkPPPPPPPPpppkTPPPPPkpPPPPPPPPpp.....',
          '..QQppppPkPPPPPPppppkTpPPPPPAPkTPPPPppp.....',
          '..QQQppppPPPPPPpppppkTppPPPPPPPkTPPpppp.....',
          '..QQQpppppPPPPpppppQkTpppPPPPPPPkTppppQ.AAT.',
          '..QQQQppppppppppppQQkkppppPPPPPPPkpppQQ.APTA',
          '..kQQQQpppppppppQQQQkQpppppppppppkppQQQQpPPA',
          '..kkQQQQQpppppQQQQQQkQQpppppppppppkQQQkQQppQ',
          '.SkkkQQQQQQQQQQQQQQkkQQQQQQQQQQQQQkQQkkkkQkS',
          'SSSkkkkkkQQQQQQQkkkkkkkQQQQQQQQkkkkkkkSSSs..',
          'SSSSSSSkkkkkkkkkSSSSSSkkkkkkkkkkSSSSSss.....',
          '.SSSSSSSSSSSSSSSSSSSSSSSSSSssssssssss.......',
          '...SSSSSSSSSSSsssssssssssssss...............',
          '......ssssssssssss..........................',
        ],
      },
      {
        pie: [20, 13],
        mapa: [
          '..............AAATTTTAAA....................',
          '...........AAAAAATTTTTTAAAA.................',
          '.........PAAAAAAAATTTTTTTAAAA...............',
          '.......QPPAAAApAAAAAATTTTAAAAAA.............',
          '......QQPPPAAAATAAAAAAAAAAAAAAAk............',
          '.....QQpPPPPPAAAAAAAAAAAAAAAAPPkA.ATTA......',
          '....QQppkPPPPPPPPPPAAAAAAAPPPPPkAATTTTA.....',
          '....QQpppkTPPPPPPPPPPPPPPPPPPpPkPAAATTA.....',
          '...QQQppppkTPPPPPPPPPPkpPPPPppQkPPAAAAP.....',
          '...QQQQpppppkTPPPPPPPPPAPPppppQkppPPPPp.....',
          '...kQQQQpppppkppppPPPPPpppppQQQkQpppppQ.....',
          '...kkQQQQQpppppkpppppppppppQQQQkQQpppQQ.....',
          '..SkkkQQQQQQQQQkkQQQQQQQQQQQQQkkkQQQQQk.....',
          '.SSSkkkkkkQQQQQQkkkQQQQQQQQkkkkkkkkkkkS.....',
          'SSSSSSSSkkkkkkkkkkkkkkkkkkkkkSSSSSSSss......',
          '.SSSSSSSSSSSSSSSSSSSSSSSSssssssssss.........',
          '....SSSSSSSSSSSSsssssssssssss...............',
          '.........ssssssssssssss.....................',
        ],
      },
    ],
  },
  /**
   * 🗿 LAS AGUJAS DEL BOSQUE DE PIEDRAS, con los mismos colores: altas y angostas, de base más ancha, con su canaleta
   * y la punta al sol. Dos, una alta y una más baja y torcida.
   */
  aguja: {
    celda: 2,
    variantes: [
      {
        pie: [6, 24],
        mapa: [
          '....TT......',
          '...ATTA.....',
          '...QPPA.....',
          '...QPpA.....',
          '...QPPPA....',
          '...QAQPA....',
          '..QPAQPA....',
          '..QPAQPPA...',
          '..QPPQPPA...',
          '..QPPkPPA...',
          '..QpPQPpA...',
          '..QPPQPPA...',
          '.QPPAQPPA...',
          '.QPPAQPPPA..',
          '.QPPAQPpPA..',
          '.QPPAkPPPA..',
          '.QpPAQPPPA..',
          '.QPPAQPPpPA.',
          '.QPPAQPPPPA.',
          'QPPPAQPPPPA.',
          'QPpPAQPPAQA.',
          'QPPPAkPPAQPA',
          'QpppAQppAQpA',
          'QQpQQQQpQQQQ',
          'pApQpPApQpAp',
          'SpQpAp.pApS.',
          'SSSSSSsssss.',
          '.ssssssss...',
        ],
      },
      {
        pie: [5, 16],
        mapa: [
          '.....TT...',
          '....ATTA..',
          '....QPPA..',
          '....QPpA..',
          '...QPPPA..',
          '...QPAQA..',
          '...QPAQPA.',
          '...QpAQPA.',
          '..QPPAQPA.',
          '..QPPAkPA.',
          '..QPpAQPPA',
          '..QPPAQPPA',
          '.QPPPAQpPA',
          '.QPPPAQPPA',
          '.QpppAQppA',
          '.QQpQQQpQQ',
          'pApQpPApQp',
          'SpQp.pApS.',
          'SSSSsssss.',
          '.sssssss..',
        ],
      },
    ],
  },
  /**
   * 🌳 EL ALGARROBO *(Santi: "quiero agregar cosas para hacerlo un poco más argentino a pesar de estar ambientado en la
   * frontera americana: algarrobos. Tienen que parecerse bastante y el tamaño acorde")*. Como uno de verdad: el tronco
   * corto y grueso, oscuro y con la corteza rajada (B, C, c), torcido y un poco inclinado, que se abre bajo en tres
   * gajos que se van de costado —uno largo a la izquierda, uno derecho al medio y uno a la derecha que se parte en
   * dos—; la copa ancha y chata como un paraguas, hecha de manchones de hoja fina con huecos por donde se ven las
   * ramas; la luz arriba (sobre todo a la derecha, de donde viene el sol), el frente y la panza de la copa en sombra,
   * algunas chauchas colgando (y) y la sombra de la copa en el suelo, rota por el sol que pasa entre las hojas.
   * Mide unos 4 metros: la gente mide 30 puntos y él 64 hasta la copa, y la copa tiene 94 de ancho.
   * Choca sólo el tronco (data/horse.js), y no se cae: chocado, sigue parado.
   */
  algarrobo: {
    pie: [49, 63],
    mapa: [
      '..........................................................hhghhhhhhh............................',
      '.....................................................hhhh.hhhhghhhhhhhhhh.......................',
      '..................................................hhhgghhhhhhghhhgghhhhhhhhh....................',
      '................................hhhhhhgg........hhggghhgghhhhhhghhhhgghhhhhhhhhh................',
      '............................hggghhhhhhgghhhhh..gggdggghhhhgggghhhgghhhhhhhhhghhhhh..............',
      '.........................hhgggghhgggghhhhhhgg.ggddgggghhgggdgggghhhhggghhhhhhghhhhh.............',
      '.......................hgggddggghhgggghggghhh.dgggddgggggddggghhhggggdggghhhhgghhhgg............',
      '......................gggddggggdggghgggghhhgggdddggggdggghhggggddggggdggghhhggggghggg...........',
      '.....................ggdddggggddggghgggdggghggddgggdddggggddggghggggdddggghhgggdggggh...........',
      '.....................gghggggdggghhgggdgggghggggggdgggghhgggdggggghhhggggdggghhggggghhh..........',
      '....................hgggddggggdgggddggggdgggddddggggdddgggddggggdgggdddggggddddhhhhhhhhhh.......',
      '....................dddDDddddDDDdddddDDddddDDDddddDDdddddDDDddddDDdddddDDDghhhgghhhhhhghhhhh....',
      '............hhghhhhhDhhhgghhhhhhghhhhDhhhDhhhhghhhhhhhgghhhhhDDhhhghhhhhggdgggghhgggdgggghhhgg..',
      '........hggghhhghhhhdgghgggghhggghgggghhhggghhggggdggghhgggghhhgghgghhhggghggggddggghhggggdgghh.',
      '.....hhgggdgggghhhggggdggggddggghggggddggdggggddggghggggddggghhgggdgghhddgggghgggddggggdggghhgg.',
      '....hgggddggghgggghhhgggddggggdgggddgggggggddgggdddggggdggggddgddgggdgggggddgggghgggddgggdggghhh',
      '...ggddgggghgggddggghhddgggdddggggddgggdddddgggddggggdddggddddddddggdddddggghggggddgggdddggggggg',
      '...dgggddggggddggghgghhdddggddddgggddddDDddddggdddDDddddggdddDDDDdddDDdgggdddggggddgggddggggddhh',
      '..ggdddggghggdddggggggg...ddgggddggggdddddddggggdddgggggdddddddddgddddddggggdddggddddgggddggggdd',
      '..dddgggddggggdgggddggg..C.dddggddddggdddddddgggdddddggddddDDDDddDDDDDdggggdddgggddggggdddgggdd.',
      '..ddgggddgggdddggggddddd.C..ddDdddDDddddDDDddddddDDddddDDDdddddDDDD...ddgggddddggdddgggddddDDDD.',
      '..dddDDdddDDddddDDDdddDDC...DDDDDdDDDDDDDDDDD..C.DDDdDDDDDDDDdDDDDD.c..ddDDDddddDDdddDDDDdddDDD.',
      '..DggghhggggDgghhhhgggDD.....DDDDDDDDDDDDDDD..BCc.DDDDDDDDDDDDDDDD..c..DDggghhhDgggghhggghhhDD..',
      '..ggghggggddggghggggddggg.....DDDDDDDDDDDDD...BCc...DDDDDDDDDDDDD...c..dgggghgggddgggghhgggddd..',
      '..ddggggddgggdddggggddggg......DDDDDDDDDDD....BCc......DDDDDDDD.....c...gggddggggdgggddgggddd...',
      '...dddgggdddggddddgggdddd.......DDDDDDDDD.....BCc...................c...ddgggdddggggddgggdddd...',
      '...DDddddggddddDDDdddggdd.........DDDDD.......BCc.........ddgggddggdgggdddddggddddDDDdddDDDD....',
      '...DDDdddDDDDddDDDdddDDD.....ddgggddgdddggddggBCc........dgggdddggddgggdddDDDDdddDDDDDddDDD.....',
      '....DDDddDDDDDDdDDDDDDDD....gddgggdddggdddggddBCc........ddggddddgggdddggddDDDDdDDDDDDdDDD......',
      '....DDDDDDDDDDDDDDDDDDD.....ddggddddggdddgggddBCc.........dddggddddggddddDDDDDDDDDDDDDDDD.......',
      '......DDDDDDDDDDDDDDDDD.....dddgggddddggddddDDBCc.........DDdddggddddDDDDDDD..DDDDDDDDD.........',
      '.........DDDDDDDDDDDDD.......DDdddggddddDDDDDDBCc..........DDdddgggdddDDDDD.....DDDDDD..........',
      '............DDDDDDDDDD........DDDddgggddDDDDD.BCc...........DDDddDDDDDDDDD....BCc...............',
      '...............DDDDDDBBCc......DDDDDDDDDDDDD..BCc.............DDDDDDDDDD....BCc.................',
      '..............y........BCCcc.....DDDDDDDDD....BCc...............DDDDDD....BCc...................',
      '..............y..........BCCcc.....DDDDD......BCc..............DDDDDDDD.BCc.....................',
      '...........................BCCcc....y..y......BCc............BCc.....BCcc.......................',
      '..............................BCCcc.y..y......BCc..........BCc...BCCcc..........................',
      '.................................BCCcc........BCc.........BCc.BCCcc.............................',
      '....................................BCCcc.....BCc........BCCBCCc................................',
      '.......................................BCCcc..BCc.......BCCCcc..................................',
      '..........................................BCCcBCc......BCCcc....................................',
      '............................................BCcBCc...BCCcc......................................',
      '.............................................BCCcCc.BCCc........................................',
      '..............................................BCBCCBCcc.........................................',
      '..............................................BCBCCBCcc.........................................',
      '..............................................BCBCCBCcc.........................................',
      '..............................................BCBCCBCcc.........................................',
      '..............................................BCCBCCBcc.........................................',
      '..............................................BCCBCCBcc.........................................',
      '..............................................BCCBCCBcc.........................................',
      '.............................................BCCBCCBcc..........................................',
      '.............................................BCCBCCBcc..........................................',
      '.............................................BCCBCBCcc..........................................',
      '.............................................BCCBCBCcc..........................................',
      '.............................................BCBCCBCcc..........................................',
      '.............................................BCBCCBCcc..........................................',
      '.............................................BCBCCBCcc..........................................',
      '.............................................BCBCCBCcc..........................................',
      '............................................BBCBCCBCcc..........................................',
      '....................ssssss..ssssssssss.sssssBBCCBCCBCccsss......................................',
      '..........ssssssss.ssssssssssssss..ssssssssBBBCCBCCBCccCcssss...................................',
      '......ssssssssssss.ssssssssssssssssssss.sBSBBBCCCBCCBccCSCcssssss...............................',
      '....ssssssssssssssssssssssssssssssssssssSBBSBSBBBSSBSCCSCScssssssss....sss......................',
      '...sssssssssssssss.ssssssssssssssssssssssSSSSSSSSSSSSssssssssss..ssssss.........................',
      '....sssssssss..ssssssssssssssssss.ssssssssssssssSSSssssssssssss...ssss..........................',
      '......ssssssssss.ssssssssssss..ssssssssssssssssssss.ssssssssss.sss..............................',
      '.........ssssssss..ssssssssssssss.ssssssssssssssssss..ssssss....................................',
      '..............ssssssssss...ssssssssssssssss.ssssssssss..........................................',
      '......................ssssssssssssss....ssssssss................................................',
    ],
  },
  /**
   * 🪵 EL TRONCO CAÍDO (2026-11-28, Santi: "troncos caídos" para cubrirse): un algarrobo seco tumbado de costado.
   * Cobertura baja, como la barra del tren.
   * 🔁 2026-11-29 (Santi: "Al tronco caído quiero que lo hagas un poco más largo y seco, que parezca un tronco del
   * algarrobo"). Era un palo parejo de 2,7 m. Ahora mide unos 3,7 m (58 puntos) y está seco: la corteza
   * gastada al sol, gris arriba (l) y marrón al costado (c, C) y abajo (B), con las rajaduras largas y cortadas del
   * algarrobo, a lo largo y desparejas, y el contorno con bollos. 🔁 La primera vuelta tenía rajaduras en diagonal, parejas: parecía un caño a rayas. A la izquierda, el pie con las raíces
   * cortas que se abren; arriba, el muñón de un gajo quebrado; a la derecha, la punta quebrada con la madera clara
   * astillada (F, f). La sombra cae para acá.
   */
  tronco: {
    pie: [29, 12],
    mapa: [
      '...ll.....................................................',
      '..lcKl.................................l..................',
      '.lcccKl...............................lcK.................',
      '.lcCccKl..lllll..........llllll.......lcK.................',
      'lccCCcccllccccclllllllllllcccccclllllllCKlllllllll.ll.....',
      'lcCCKCccccccKKccccccccccccccccKKKcccccccCccccccccccllcF.F.',
      'cCCKCCCcccccccccKKKKccccccccccccccccKKccccccccKKKccccFfFfF',
      'cCKCCCCCCCCCCCCCCCCCCCBBCCCCCCCCCCCCCCCCCBBBCCCCCCCCCFfFf.',
      'CCKCCBCCCCCBBBCCCCCCCCCCCCCCCCCBBBBCCCCCCCCCCCCCCBBCCfFfC.',
      'CBKCBBCCCCCCCCCCCCCBBBBCCCCCCCCCCCCCCCCBBBCCCCCCCCCCCCfC..',
      'BBKBBBBBBBBBKKBBBBBBBBBBBBBBBKKKBBBBBBBBBBBBBBKKBBBBBBB...',
      'BKBKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK....',
      'KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKS....',
      'K.KKSK.SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSss....',
      '..SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSsssssss........',
      '.....ssssssssssssssssssssssssssssssssssss.................',
    ],
  },
  /**
   * 🌳 EL ALGARROBO DE LA HUIDA (y el de lejos, del otro lado de la vía en el galope): el mismo árbol dibujado de
   * nuevo con la mitad de los puntos. En la huida va con su punto (`celda: 2`), así que mide lo mismo que el del galope.
   */
  algarroboChico: {
    celda: 2,
    pie: [23, 31],
    mapa: [
      '.............................hhhhh..............',
      '..........................hh.hhhhhhhh...........',
      '................hhhh.....hhghhhhghhhhhh.........',
      '..............hhgghhhg.gddgghhhgghhhhhhhg.......',
      '............hggdggghhggdggddggghgggdgghhhh......',
      '...........ggddgggdgghhDddgggddggdgggggdhhhhhg..',
      '....hghhhhggdgggddgghgggggdggggddggghdgghgghhhh.',
      '..hggdgghhddDDdddDDdddddddDDddddDDdddggddgggddhh',
      '.ggddggghggDhhhghhhhDhhhhhhghhhhhDhhddgghgggddgg',
      '.dggddgggddg.gghgggddgggggddgggghgg.ddgggddgggdd',
      '.ddDdddDDdddC.ddgggdd.Bc.dddggdddd.cddDDDddDDddd',
      '.DgghhDgghhD...dDDDd..Bc..dDDDDd....DgghhDggghh.',
      '.gghgggddggg....DDD...Bc...DDDD......gggdggghh..',
      '..ddgggddggg..dggdggddBc....dggddggdd.ddgggddd..',
      '..DDDdddDDDD..ddgdddDDBc....ddgdddDDDD.ddDDDD...',
      '...DDDDDDDDD...ddDDDDDBc.....DDdDDDDD...DDDD....',
      '.....DDDDDDBc...DDDDD.Bc.......DDDDD..Bc........',
      '.......y.....Bc...y...Bc......Bc....Bc..........',
      '...............Bc.y...Bc.....Bc..BCc............',
      '.................Bc...Bc....Bc.BCc..............',
      '...................Bc.Bc...BCBCc................',
      '.....................BcBc.BCc...................',
      '......................BCcBc.....................',
      '......................BCBCc.....................',
      '......................BCBCc.....................',
      '......................BCBCc.....................',
      '.....................BCBCc......................',
      '.....................BCBCc......................',
      '.....................BCBCc......................',
      '..........sss.sssss.sBCBCcss....................',
      '.....ssss.ssssssssssBSBCCBCcss..................',
      '..ssssssssssssssssssSBSBCSCSssss..ss............',
      '.ssssssss.sssssssssssSSSSSSsssss.sss............',
      '...ssssss.sssssssss.ssssssssss.ss...............',
      '.......ssssssss..ssssssssss.....................',
    ],
  },
};

const guardados = new Map();
/**
 * El dibujo de un tipo ya pintado con su luz. `variante`: cuál de sus dibujos (los que tienen varios). Los que no
 * tienen dibujo de golpeados (las mesas, las agujas, el algarrobo) siguen parados aunque los choquen.
 */
function lienzo(tipo, golpeado, luz, variante = 0, espejo = false) {
  const T = OBSTACULOS[tipo];
  const O = T.variantes ? T.variantes[variante % T.variantes.length] : T;
  const caido = golpeado && !!T.golpeado;
  const clave = tipo + '|' + variante + '|' + (caido ? 1 : 0) + '|' + luz + '|' + (espejo ? 1 : 0);
  if (guardados.has(clave)) return guardados.get(clave);
  const derecho = caido ? T.golpeado : O.mapa;
  const an = Math.max(...derecho.map((f) => f.length)), al = derecho.length;
  const mapa = espejo ? derecho.map((f) => dar(f, an)) : derecho;
  const indices = new Int16Array(an * al).fill(-1);
  mapa.forEach((fila, j) => {
    for (let i = 0; i < fila.length; i++) if (fila[i] !== '.') indices[j * an + i] = COLOR[fila[i]];
  });
  const cv = document.createElement('canvas');
  cv.width = an; cv.height = al;
  cv.getContext('2d').putImageData(new ImageData(iluminar({ ancho: an, alto: al, indices, campo: () => luz }), an, al), 0, 0);
  const pie = caido ? T.golpeadoPie : O.pie;
  const g = { img: cv, pie: espejo ? [an - 1 - pie[0], pie[1]] : pie, an, al };
  guardados.set(clave, g);
  return g;
}

/** ¿Este tipo tiene su dibujo nuevo? */
export const tieneObstaculoNuevo = (tipo) => !!OBSTACULOS[tipo];

/**
 * 🪞 DADOS VUELTA (2026-11-29, Santi: "a todos los obstáculos tengan su copia y pegada al revés... para que sean
 * diferentes sin necesidad de nuevo dibujo"). Cada lugar decide, siempre igual, si su obstáculo va como está dibujado o
 * dado vuelta de izquierda a derecha: con la luz y la sombra también dadas vuelta. Choca y para balas igual que se ve.
 */
const dar = (fila, an) => fila.padEnd(an, '.').split('').reverse().join('');
const espejoDe = (ob) => (revolver(Math.round(ob.x) * 7919 + Math.round(ob.y) * 104729) & 1) === 1;

/** El revuelto de siempre: cuál variante le toca a cada lugar, siempre la misma. */
function revolver(n) {
  let t = (n * 374761393 + 668265263) | 0;
  t = Math.imul(t ^ (t >>> 13), 1274126177);
  return (t ^ (t >>> 16)) >>> 0;
}

/**
 * Dibuja el obstáculo con el pie en (`ox`, `ob.y`), en el mundo (`ctx` con la cámara puesta). Se apoya en un punto
 * entero de la grilla, como el suelo con el que corre.
 */
/**
 * 🪨 Si el punto (x, y) del mundo cae sobre la roca `ob` parada (en la piedra, no en su sombra): ahí se queda una bala
 * *(Santi, 2026-11-26: "arreglá que las lonas y piedras paren las balas")*. Se mira sobre el mismo mapa que se dibuja, así
 * que lo que tapa es lo que se ve. Rota (golpeada), ya no tapa.
 */
export function piedraEn(ob, x, y) {
  const para = PARAN_BALAS[ob.tipo];
  if (!para || ob.golpeado) return false;
  const T = OBSTACULOS[ob.tipo], paso = PASO * (T.celda || 1);
  const O = T.variantes ? T.variantes[revolver(Math.round(ob.x) * 31337 + Math.round(ob.y) * 6271) % T.variantes.length] : T;
  const espejo = espejoDe(ob), an = Math.max(...O.mapa.map((f) => f.length));
  const pieX = espejo ? an - 1 - O.pie[0] : O.pie[0];
  const ox = Math.round(ob.x / paso) * paso - pieX * paso, oy = Math.round(ob.y / paso) * paso - O.pie[1] * paso;
  const col = Math.floor((x - ox) / paso);
  const fila = O.mapa[Math.floor((y - oy) / paso)], ch = fila && fila[espejo ? an - 1 - col : col];
  return !!ch && para(ch);
}

/**
 * 🛡️ LAS COBERTURAS DEL CAMPO (2026-11-28, Santi): 'baja' —como la barra de primera clase del tren: la bala que va a las
 * piernas pega en ella, y agachado y bien pegado no te pega ninguna; la dinamita le pasa por encima— o 'normal' —para
 * todas las balas y la dinamita tirada a pie—. Los cactus no están: frenan el paso pero las balas los cruzan.
 */
export const COBERTURA = { roca: 'baja', tronco: 'baja', mojon: 'normal', algarrobo: 'normal' };
/** Qué parte del dibujo para una bala: todo menos la sombra; del algarrobo, sólo el tronco (la copa va arriba). */
const sinSombra = (ch) => ch !== '.' && ch !== 's' && ch !== 'S';
const PARAN_BALAS = { roca: sinSombra, tronco: sinSombra, mojon: sinSombra, algarrobo: (ch) => ch === 'B' || ch === 'C' || ch === 'c' };

/**
 * 👣 LA HUELLA DE UN OBSTÁCULO SEGÚN SU DIBUJO (2026-11-29, Santi: arreglar los choques del campo). Antes cada tipo
 * chocaba con un óvalo de su radio (data/horse.js), igual para las tres rocas grandes —de anchos distintos— y redondo
 * para el tronco, que es largo. Ahora, de la roca, el tronco y la roca grande, se mide el dibujo: lo sólido de las
 * filas del pie (sin la sombra), en su variante y dado vuelta si va dado vuelta. Devuelve el medio y el medio ancho en
 * el mundo ({ cx, rx }), o null para los demás (siguen con su radio).
 */
const CON_HUELLA = { roca: true, tronco: true, mojon: true };
const huellas = new Map();
export function huellaDe(ob) {
  if (!CON_HUELLA[ob.tipo] || ob.golpeado || !OBSTACULOS[ob.tipo]) return null;
  const T = OBSTACULOS[ob.tipo], paso = PASO * (T.celda || 1);
  const v = T.variantes ? revolver(Math.round(ob.x) * 31337 + Math.round(ob.y) * 6271) % T.variantes.length : 0;
  const O = T.variantes ? T.variantes[v] : T, espejo = espejoDe(ob), clave = ob.tipo + '|' + v;
  let h = huellas.get(clave);
  if (!h) {
    const an = Math.max(...O.mapa.map((f) => f.length));
    let c0 = an, c1 = -1;
    for (let j = Math.max(0, O.pie[1] - 3); j <= Math.min(O.mapa.length - 1, O.pie[1]); j++) {
      for (let i = 0; i < O.mapa[j].length; i++) if (sinSombra(O.mapa[j][i])) { c0 = Math.min(c0, i); c1 = Math.max(c1, i); }
    }
    h = { an, c0, c1 };
    huellas.set(clave, h);
  }
  if (h.c1 < 0) return null;
  const pieX = espejo ? h.an - 1 - O.pie[0] : O.pie[0];
  const a = espejo ? h.an - 1 - h.c1 : h.c0, b = espejo ? h.an - 1 - h.c0 : h.c1;
  const x0 = Math.round(ob.x / paso) * paso - pieX * paso;
  return { cx: x0 + ((a + b + 1) / 2) * paso, rx: ((b - a + 1) / 2) * paso };
}

export function dibujarObstaculoNuevo(ctx, ob, ox, noche, mojado = false, o = {}) {
  // (`o.chico`: en la huida, el que tenga su dibujo chico —el algarrobo— va con ése. `o.lejos`: del otro lado de la
  //  vía en el galope, el chico con el punto del galope, o sea a la mitad.)
  const tipo = (o.chico || o.lejos) && OBSTACULOS[ob.tipo + 'Chico'] ? ob.tipo + 'Chico' : ob.tipo;
  const paso = o.lejos ? PASO : PASO * (OBSTACULOS[tipo].celda || 1);
  const variante = revolver(Math.round(ob.x) * 31337 + Math.round(ob.y) * 6271);
  // (⛈️ Con tormenta, un escalón más oscuros, como la arena mojada.)
  const L = lienzo(tipo, ob.golpeado, noche ? CONFIG.tresCuartos.sueloNoche : mojado ? -1 : 0, variante, espejoDe(ob));
  const x = Math.round(ox / paso) * paso - L.pie[0] * paso, y = Math.round(ob.y / paso) * paso - L.pie[1] * paso;
  const prev = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(L.img, x, y, L.an * paso, L.al * paso);
  ctx.imageSmoothingEnabled = prev;
  // 🔁 (2026-11-28: el contorno de la gente se pinta al final, encima de todo: el que se agachaba detrás de una piedra
  // se seguía viendo dibujado en línea por encima de ella. Lo que la piedra tapa, le tapa también el contorno.)
  estiloNuevo.taparGente(ctx, L.img, x, y, L.an * paso, L.al * paso);
}

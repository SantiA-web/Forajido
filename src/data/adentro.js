/**
 * 🍺 LOS INTERIORES DENTRO DEL MUNDO (2026-12-03, etapa 5 del pueblo) *(Santi: "primero hagamos la cantina con tus
 * recomendaciones")*. Ya no es una pantalla aparte: se entra caminando por la puerta, al cruzarla se van el techo y la
 * pared de adelante, y lo de afuera sigue andando (la ley te sigue, los tiros se oyen, por la ventana se tira).
 *
 * 📏 LAS MEDIDAS: las del edificio de verdad (world/pueblo.js). La cantina mide 13 m de frente y 13,5 m de fondo (los
 * negocios de esa época eran angostos y hondos); la pared del fondo, por dentro, está a -92. 🔁 Desde afuera el techo
 * es más corto, para que la puerta de atrás dé a la calle de atrás (world/pueblo.js, `techo`). Todo lo de acá va en unidades
 * del campo, contado desde el medio del frente del edificio: `x` a la derecha, `y` para atrás (negativo: hacia el fondo
 * de la sala, en la pantalla para arriba). Una persona mide 21 de alto; de costado, un metro son unas 12 unidades; de
 * hondo, unas 7 (lo hondo se achata).
 *
 * `muebles`: lo que choca, cubre y frena balas como las cosas de la calle (world/pueblo.js, `tapas`): `x`, `y` (el medio
 * de lo que ocupa en el piso), `r` (medio ancho), `hh` (medio hondo), `alto` (del piso a la tabla de arriba). La barra
 * y el piano frenan una bala que va baja (y te cubren agachado); por encima del alto, la bala pasa.
 * `sillas`: sólo se dibujan (no chocan: se corren). `escalera` (si tiene): choca, no frena balas (es de palos y aire).
 * `gente`: los que están adentro (world/vecinos.js, `local`): dónde (`x`, `y`), para dónde miran (`angulo`), si están
 * sentados, si juegan a las cartas, a qué partes del día vienen (`horas`: 0 mañana, 1 tarde, 2 atardecer, 3 noche) y si
 * en un tiroteo se esconden ahí mismo (`seEsconde`: el cantinero, detrás de la barra) en vez de salir corriendo. Son
 * gente del tren (no se dibuja gente nueva). Lo que dicen, en text/es.js (T.interior.dichos, los de la pantalla vieja).
 */
export const ADENTRO = {
  /**
   * ⚖️ LA OFICINA DEL SHERIFF (2026-12-04) *(Santi: "dale, arrancá con el sheriff"; aprobó: el escritorio con papeles y el
   * cartel de buscados —con tu cara si tienes recompensa—, el armero con rifles en la pared, una celda con rejas —las
   * balas pasan, la gente no—, adentro Dagget y un ayudante, y entrar armado con recompensa es pelea segura)*.
   * Mide 9,5 m de frente y unos 10 de fondo: por dentro, de x -56 a 56 y de y -70 a -3. A la izquierda la oficina, a
   * la derecha la celda (unos 3 m × 4,5 m), contra la pared de la derecha y la del fondo.
   */
  sheriff: {
    pared: 3, zocalo: 7,
    // (Unos 3,5 m: más baja que la cantina, es una oficina; con lugar para la lámpara arriba de los carteles.)
    paredAlta: 44,
    muebles: [
      // El escritorio, de cara a la puerta (2,2 m de ancho, cerrado adelante, con sus cajones): cubre al agachado.
      // (🔁 Juez: con `hh` 5 tenía 1,4 m de hondo; con 4, 1,1 m.)
      { tipo: 'escritorio', x: -18, y: -36, r: 14, hh: 4, alto: 10, aguanta: true },
      // El catre de la celda: de hierro, bajo. (🔁 Contra la pared del fondo quedaba arriba de la reja, como colgado:
      // más adelante, se ve entre los barrotes.)
      { tipo: 'catre', x: 42, y: -58, r: 10, hh: 3, alto: 5, aguanta: true },
    ],
    // (La silla de Dagget, detrás del escritorio.)
    // (🔁 Juez: a 1,3 m del escritorio quedaba lejos para escribir, y Dagget parado delante de ella: los dos en -45.)
    // (🏰 🔁 En -45 el escritorio no lo cubría entero —la cobertura baja cubre entero hasta `pegadoEntero`, 9—: el
    // simulador le pegaba agachado. Pegado al escritorio, en -42.)
    sillas: [{ x: -18, y: -42, mira: Math.PI / 2 }],
    // (🔁 En 6 el brazo de la lámpara pisaba el marco de los carteles.)
    lamparas: [13],
    // (En la pared del fondo, de dónde a dónde en x: el armero con los rifles parados y el tablero de los carteles.)
    armero: [-50, -32],
    carteles: [-14, 4],
    // 🔒 La celda: la reja del costado en `x0`, la de adelante en `y` (hasta la pared de la derecha y la del fondo), la
    // puerta abierta de `puerta[0]` a `puerta[1]` y el alto de los barrotes. Choca con la gente; las balas pasan.
    // (🔁 Juez: con la reja de adelante en -36 la del costado, que se ve de canto, era una tira larguísima; en -44.)
    celda: { x0: 22, y: -44, puerta: [27, 37], alto: 30 },
    velo: 0.3,
    paso: 12,
    // (Ningún vecino: los de adentro son la ley —world/ley.js—.)
    gente: [],
    // ⚖️ Los de la ley que están siempre adentro, de día y de noche: Dagget detrás del escritorio, mirando la puerta, y
    // un ayudante al lado del armero. `mira`: el ángulo en la pantalla (π/2, hacia abajo).
    ley: [
      // (🏰 `cubierto`: tiene el escritorio delante; si entras con recompensa ya te espera agachado detrás, y a los tiros
      // se tira ahí y se asoma sólo para tirar —el simulador: parado a la vista, moría en menos de 2 s 29 veces de 30—.)
      { quien: 'dagget', x: -18, y: -42, mira: Math.PI / 2, cubierto: true },
      { quien: 'ayudante', x: -44, y: -54, mira: 0.6 },
      // 🏰 (LA FORTALEZA *(Santi, 2026-12-04: "el jugador puede ir, dispararle dos tiros al sheriff y matarlo muy rápido. Quiero que tenga un riesgo altísimo ir a disparar a la oficina del sheriff"; eligió la fortaleza con mis recomendaciones)*: un segundo ayudante, con la escopeta del armero, al lado de la celda.)
      { quien: 'ayudante', x: 12, y: -56, mira: Math.PI / 2 + 0.5, arma: 'escopeta' },
    ],
  },
  /**
   * 🐴 EL ESTABLO (2026-12-05) *(Santi, 2026-12-05: "seguí con el establo")*. Dos boxes contra la pared del fondo, cada uno con su
   * caballo detrás de la media puerta —el Criollo y el Mustang, los que se venden (data/horse.js)—, mirándose por
   * encima del tabique. A la derecha, las herramientas colgadas (horquilla, pala, soga, cabezada) y los fardos de pasto
   * apilados debajo. Adelante, el abrevadero a la izquierda y dos barriles a la derecha; el pasillo del medio, libre.
   * `soloDeDia`: de noche cierra, como la armería. El caballerizo anda por el pasillo; hablarle es lo de siempre
   * (comprar un caballo: scenes/shopScene.js). Saca el revólver si tu fama es menor que 150.
   * (Los caballos de los boxes son dibujo: no se los puede herir ni montar.)
   */
  establo: {
    pared: 3, zocalo: 7, paredAlta: 44, soloDeDia: true,
    muebles: [
      // (`animal`: el pelaje del caballo del box; `mira`: -1, al oeste.)
      // (🔁 La media puerta, de 12 a 17 de alto —1,4 m—: con 12 el caballo parecía parado arriba de la puerta.)
      { tipo: 'box', x: -45, y: -60, r: 21, hh: 10, alto: 17, animal: 'criollo' },
      { tipo: 'box', x: -3, y: -60, r: 21, hh: 10, alto: 17, animal: 'mustang', mira: -1 },
      { tipo: 'fardos', x: 42, y: -62, r: 15, hh: 6, alto: 12 },
      { tipo: 'abrevadero', x: -44, y: -14, r: 16, hh: 4, alto: 7 },
      { tipo: 'barriles', x: 52, y: -12, r: 9, hh: 4, alto: 12 },
    ],
    sillas: [],
    // (Las herramientas, colgadas en la pared del fondo sobre los fardos.)
    herramientas: [24, 62],
    lamparas: [-24],
    velo: 0.3, paso: 12,
    gente: [
      { id: 'caballerizo', x: 30, y: -36, angulo: Math.PI * 0.6, horas: [0, 1], arma: 'revolver', pelea: 150 },
    ],
  },
  /**
   * 🔫 LA ARMERÍA (2026-12-04) *(Santi, 2026-12-04: "Ahora hacé la armería y el perista de una, los reviso, si está todo bien pasamos al establo")*. Una vitrina larga cruzada delante del fondo, con
   * los revólveres y las cajas de balas bajo el vidrio; detrás, el armero; en la pared, el armero de los rifles con su
   * cadena. Cajones de munición y barriles en los rincones de adelante. Por la derecha de la vitrina se pasa atrás.
   * `soloDeDia`: de noche la puerta está cerrada (world/pueblo.js), como era la pantalla de antes.
   * El armero (`gente`) pelea siempre: tira con la escopeta desde detrás de la vitrina, como el cantinero.
   * Hablarle abre lo de siempre: comprar un arma o ver acero y filos (scenes/campoScene.js, `hablarConVecino`).
   */
  armeria: {
    pared: 3, zocalo: 7, paredAlta: 44, soloDeDia: true,
    muebles: [
      { tipo: 'vitrina', x: 0, y: -42, r: 34, hh: 5, alto: 13, aguanta: true },
      // (Los cajones de munición cierran el lado izquierdo de la vitrina: al mostrador se entra por la derecha.)
      { tipo: 'cajones', x: -47, y: -44, r: 11, hh: 5, alto: 13 },
      { tipo: 'cajones', x: -46, y: -12, r: 10, hh: 4, alto: 11 },
      { tipo: 'barriles', x: 47, y: -12, r: 9, hh: 4, alto: 12 },
    ],
    sillas: [],
    // (El armero de los rifles, colgado en la pared del fondo, de punta a punta detrás de la vitrina.)
    armero: [-36, 36],
    lamparas: [-50, 50],
    velo: 0.3, paso: 12,
    gente: [
      { id: 'armero', x: 0, y: -56, angulo: Math.PI / 2, horas: [0, 1], seEsconde: true, ruta: [[44, -56], [44, -30]], arma: 'escopeta', barra: true, pelea: Infinity },
    ],
  },
  /**
   * 💰 LA CASA DE EMPEÑOS (2026-12-04) *(Santi, 2026-12-04: "Ahora hacé la armería y el perista de una, los reviso, si está todo bien pasamos al establo")*. Abre siempre —trabaja cuando los otros
   * cierran—. Un cuarto lleno de cosas de otros: bultos y cajones apilados, barriles, una repisa con lo que dejaron en
   * prenda; un mostrador chico, corrido a la derecha, y una sola lámpara (el local más oscuro del pueblo). El perista
   * detrás del mostrador; hablarle es mostrarle lo que traes (los tratos, TRATOS.md). Saca el revólver si tu fama
   * es menor que 150.
   */
  perista: {
    pared: 3, zocalo: 7, paredAlta: 40,
    muebles: [
      { tipo: 'mostrador', x: 10, y: -36, r: 16, hh: 4, alto: 12, aguanta: true },
      { tipo: 'bultos', x: -30, y: -48, r: 12, hh: 6, alto: 14 },
      { tipo: 'cajones', x: -34, y: -14, r: 8, hh: 4, alto: 10 },
      { tipo: 'barriles', x: 34, y: -12, r: 8, hh: 4, alto: 12 },
    ],
    sillas: [],
    // (La repisa de lo empeñado, en la pared del fondo a la izquierda.)
    repisa: [-42, -6],
    lamparas: [24],
    velo: 0.3, paso: 12,
    gente: [
      { id: 'perista', x: 10, y: -50, angulo: Math.PI / 2, horas: [0, 1, 2, 3], seEsconde: true, ruta: [[36, -50], [36, -26]], arma: 'revolver', barra: true, pelea: 150 },
    ],
  },
  cantina: {
    // (Lo que mide la pared: tablas de 3 unidades —unos 25 cm—.)
    pared: 3,
    // (Lo que queda de la pared de adelante con el techo levantado: hasta la rodilla, para que se lea que es una pared.)
    zocalo: 7,
    // 🔁 (Santi: "la pared del fondo de la cantina que sea más corta"): con el techo levantado, las paredes se cortan a
    // esta altura —unos 3,8 m— y no a la del edificio (6 m). Afuera, el edificio sigue igual de alto.
    paredAlta: 46,
    // (Las ventanas de adelante, vistas desde adentro: planas, en el zócalo —el marco y una franja de vidrio, sin
    // subir más— 🔁 *(Santi: "que por dentro se vean más planas, menos invasivas")*. 🗑️ Sin la luz en el piso.)
    muebles: [
      // 🔁 La barra, parada a lo largo de la pared de la izquierda, con la punta de adelante cerrada contra la pared:
      // al pasillo del cantinero (1,8 m) se entra sólo por arriba, por el fondo *(Santi: "quiero que pongas la barra en vertical y cerrés la parte de abajo de la barra, o sea, que solo se pueda entrar por lo que se podría llamar arriba")*.
      // El tramo largo (unos 6 m de hondo), y entre su punta de atrás y la pared del fondo, 1,7 m para pasar.
      // (`aguanta`: la dinamita no la rompe —roble macizo—.)
      { tipo: 'barra', x: -48, y: -60, r: 4, hh: 20, alto: 14, aguanta: true },
      // El tramo que cierra abajo: de la pared de la izquierda a la barra.
      { tipo: 'barra', x: -60, y: -37, r: 16, hh: 3, alto: 14, aguanta: true },
      // El piano, contra la pared del fondo a la derecha.
      { tipo: 'piano', x: 42, y: -89, r: 10, hh: 3, alto: 16, aguanta: true },
      // Las mesas de comer, cuadradas y con patas (🔁 la de la izquierda, más adelante: atrás está la barra).
      { tipo: 'mesa', x: -50, y: -16, r: 7, hh: 4, alto: 9 },
      { tipo: 'mesa', x: -16, y: -50, r: 7, hh: 4, alto: 9 },
      // La de póker, redonda y con paño verde: se tiene que reconocer desde la puerta.
      { tipo: 'poker', x: 14, y: -40, r: 10, hh: 5, alto: 9 },
    ],
    sillas: [
      { x: -60, y: -16, mira: 0 }, { x: -40, y: -16, mira: Math.PI },
      { x: -26, y: -50, mira: 0 },
      { x: 1, y: -40, mira: 0 }, { x: 27, y: -40, mira: Math.PI }, { x: 14, y: -50, mira: Math.PI / 2 },
    ],
    // 🗑️ Sin escalera: la cantina es de un solo piso *(Santi: "eliminá las escaleras, quiero que quede de un solo piso
    // la cantina")*. (El dibujo y el choque de `escalera` siguen en world/pueblo.js, por si otro edificio la usa.)
    // Las lámparas de la pared del fondo (x), y cuánto se oscurece lo de afuera mientras estás adentro (de 0 a 1).
    lamparas: [-6, 30],
    // (Los estantes de las botellas, en la pared del fondo sobre el pasillo del cantinero: de dónde a dónde, en x.)
    estantes: [-74, -36],
    // (🔁 0,35 no se veía: el paso por la paleta de 48 lo devolvía al mismo color. Con 0,5, cada cosa baja un escalón.)
    // 🔁 0,3 *(Santi: "quisiera ver como queda cuando estando adentro no hay tanta diferencia de iluminación con el
    // afuera")*: se nota que estás adentro sin que afuera cambie de color (con 0,5 el toldo rojo se veía marrón).
    // De noche no se usa: lo de afuera ya lo oscurece la noche, y la sala queda con la luz de las lámparas.
    velo: 0.3,
    // (A qué paso caminan los de adentro, como `vel` de los vecinos: unidades del plano por segundo.)
    paso: 12,
    /**
     * 🔫 LOS QUE PELEAN (2026-12-03) *(Santi: "los civiles no pueden quedarse sin hacer nada, haría que el cantinero, si no le estás apuntando a él saque una escopeta de doble cañón y me dispare los dos tiros seguidos. Si no lo matás recarga y vuelve a disparar dos escopetazos seguidos. Los que están sentados o por ahí que algunos saquen un revólver y disparen y otros que huyan")*. Eligió "fijo, pero depende de tu fama": cada uno tiene su arma
     * (`arma`) y se anima a sacarla mientras tu fama sea menor que `pelea` (las franjas de la ley: 25, 75, 150, 250).
     * Sin `arma`, huye siempre. El cantinero (`barra`), siempre: tira desde detrás de la barra.
     *  - Fama 0: sacan el cantinero, el de la barra, los dos del póker y el de la mesa de la derecha.
     *  - Fama 75: el cantinero, el de la barra y el jugador fuerte.  - Fama 250: sólo el cantinero.
     */
    gente: [
      // (`ruta`: por dónde sale de detrás de la barra —la rodea por la punta— antes de ir a la puerta; para volver, al revés.)
      // (🔁 El cantinero, en el pasillo mirando a la sala; sale por arriba, por la punta de atrás de la barra.)
      { id: 'barman', x: -62, y: -60, angulo: 0, horas: [0, 1, 2, 3], seEsconde: true, ruta: [[-62, -85], [-30, -85]], arma: 'escopeta', barra: true, pelea: Infinity },
      { id: 'parroquiano', x: -34, y: -66, angulo: Math.PI, horas: [1, 2, 3], arma: 'revolver', pelea: 150 },
      { id: 'comensal1', x: -60, y: -16, angulo: 0, sentado: true, horas: [0, 1] },
      { id: 'comensal2', x: -40, y: -16, angulo: Math.PI, sentado: true, horas: [1, 2], arma: 'revolver', pelea: 25 },
      { id: 'jugador1', x: -1, y: -40, angulo: 0, sentado: true, cartas: true, horas: [2, 3], arma: 'revolver', pelea: 250 },
      { id: 'jugador2', x: 29, y: -40, angulo: Math.PI, sentado: true, cartas: true, horas: [1, 2, 3], arma: 'revolver', pelea: 75 },
    ],
  },
};

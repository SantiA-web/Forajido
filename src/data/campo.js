/**
 * 🌵 EL CAMPO — LA PRUEBA CHICA (los números y los lugares; el dibujo y las reglas, en scenes/campoScene.js)
 * *(Santi, 2026-11-24: "vos ponés 'salir al campo' o algo así y con tu caballo recorrés el lugar. El lugar sería como
 * en la huida pero zoom… Por el campo podés cazar, ir por caminos, ver granjas, las robás o hablás con la gente… un
 * mundo libre, no infinito pero sí de tamaño considerable. Y podés dar con el campamento de los Rennick pero te tomaría
 * mucho tiempo si no tenés pistas o rastros que seguir"; "vamos con la prueba chica")*.
 *
 * ⚠️ ES UNA PRUEBA: para saber si cabalgar por ahí es divertido antes de llenarlo de cosas. Dibujo con figuras básicas
 * *(Santi: "lo del dibujo lo hacemos con cuadrados y figuras y colores básicos o cosas ya hechas")*.
 *
 * EL MUNDO ES EL MAPA DE RUTAS (data/region.js) AGRANDADO: las mismas vías, los mismos pueblos, la mina y tu
 * campamento, cada uno donde está en el papel. Así lo que ves en el mapa es lo que cabalgás.
 */
export const CAMPO = {
  /** 🔑 La llave: con true, montar en el poste del campamento ([F]) sale al campo en vez de ir directo al pueblo. */
  activa: true,

  /**
   * EL TAMAÑO: cuántos minutos de verdad tarda el Criollo a galope en cruzarlo de oeste a este. Lo de norte a sur sale
   * del papel (el mapa es casi el doble de ancho que de alto, y al norte se avanza menos en pantalla).
   * *(Santi quería 10 de ancho y 5 de alto; para la prueba, 3.)* 🔁 9 desde el 2026-11-24: un vagón mide ~500 y las
   * vías del papel doblaban en tramos de 1.200, así que el tren no entraba en las esquinas; con ×3 los tramos dan para
   * curvas de 1.500 (unos 3 vagones). Santi eligió agrandar el mundo antes que achicar el tren.
   */
  minutosDeAncho: 9,

  /**
   * La lupa del mundo: la del galope de cerca *(Santi: "quiero el zoom que hay en el galope, no el de la huida")*. 🔁 Era
   * 2, la de la huida (el galope de lejos).
   */
  zoom: 4,

  /**
   * 🔍 LA LUPA DE LEJOS *(Santi: "Galopar, subirse a un punto alto o un tiroteo donde los enemigos están lejos, se
   * achica. Caminar con el caballo, llegar a puntos que sean pacíficos (granjas, pueblos) o un tiroteo [...] donde los
   * enemigos están más juntos a vos y preferís puntería, normal")*. Dos tamaños y no un zoom que cambia de a poco, como
   * en el galope (`zoomEscalon` en data/horse.js): a la mitad exacta la grilla pierde siempre los mismos puntos.
   *  - `lejos`: la lupa de lejos, como parte de `zoom` (la mitad: 4 → 2, la de la huida).
   *  - `pase`: segundos de un tamaño al otro (para que no sea un tirón).
   *  - `esperaLejos` / `esperaCerca`: cuánto tiene que durar lo que pide el cambio antes de hacerlo, para que soltar
   *    el galope un segundo no haga ir y venir la cámara. Apuntar cambia enseguida: es a propósito.
   *  - `cercaDeLugar`: cerca de un lugar tranquilo (pueblo, granja, tu campamento), a cuántas veces su radio vuelve la
   *    lupa normal.
   */
  // 🔁 `cercaDeLugar` era 2,5: al salir del campamento galopando el zoom tardaba 4,2 s en alejarse (medido). Con 1,5,
  // unos 2,8 s *(Santi eligió achicarla)*.
  lupa: { lejos: 0.5, pase: 0.3, esperaLejos: 0.6, esperaCerca: 1.2, cercaDeLugar: 1.5 },

  /** EL CABALLO: al trote por defecto (no se cansa); con [SHIFT], a galope, mientras le dure el aguante. */
  caballo: {
    trote: 0.55,          // del galope (`sprintSpeed` del caballo)
    paso: 0.3,            // reventado: al paso
    galopeDura: 35,       // segundos de galope con el aguante lleno
    recupera: 50,         // segundos al trote para llenarlo de nuevo
    giro: 3.2,            // radianes por segundo que tarda en tomar el rumbo
  },

  /**
   * EL RELOJ DE ADENTRO: lo que dura una parte del día para lo que anda solo (las carretas). 🔁 Antes, cada
   * `segundosPorParte` de cabalgar pasaba una parte del día y la luz cambiaba de golpe *(Santi, 2026-11-25: "cuando
   * avanza y la distancia cambia va cambiando las partes del día y se ve muy directo y fuerte el cambio")*. Ahora la
   * luz del campo es la de la salida *("si en el campamento salís de día todo es de día, si salís de noche es de
   * noche")*: cabalgando no cambia la parte; el reloj sigue corriendo para las carretas.
   */
  segundosPorParte: 180,

  /**
   * 🌇 ESPERAR HASTA LA NOCHE, O HASTA EL DÍA *(Santi: "cuando vayas a asaltar o hacer una actividad te da la opción 'esperar hasta la
   * noche' y aparece el cielo cambiando de color en una transición y después vuelve al desierto"; "hacé también
   * esperar hasta el día")*. Cerca de un lugar (menos el campamento) o de una carreta a menos de `carretaA` unidades,
   * [N]: de día, hasta la noche; de noche, hasta la mañana. El cielo tapa el desierto en `tapa` segundos, cambia de
   * color durante `cielo` y lo destapa en `destapa`. 🔁 Más lento y en degradé: en franjas "es muy tildada y trabada".
   */
  esperar: { activa: true, carretaA: 500, tapa: 1.0, cielo: 5.0, destapa: 1.0 },

  /**
   * 🧭 EL VIAJE RÁPIDO (2026-11-27) *(Santi: "Pondría el viaje rápido a los otros pueblos ahora pero sin añadir las cosas
   * del medio. Esto para agilizar el movimiento de cuando tenga que probar las cosas")*. Desde el campamento, a
   * cualquier pueblo; desde un pueblo, al campamento o a otro pueblo; en el medio de la nada, sólo al campamento. Se
   * elige en el mapa [M] (o en el poste del campamento). Montado, y no en medio de un asalto. Pasa lo que tardarías
   * galopando (al reloj de las carretas; la luz no cambia). Llegas montado a la entrada del pueblo, a `llega` del radio
   * del lugar, del lado de donde venías. `fundido`: segundos a negro y desde negro; `negro`, lo que queda negro.
   * ⏭️ Los encuentros del camino van después, en el medio del fundido.
   */
  // (`pueblos`: los que ofrece el poste del campamento, de oeste a este.)
  /**
   * 🧪 PARA PROBAR (2026-11-29, Santi: "quiero que al abrir el mapa, momentáneamente (para probar todo más rápido), me
   * aparezca un puntito con todos los campamentos que vamos creando con diferentes colores"). `campamentosEnMapa`: en
   * el mapa [M], cada campamento de paso con su color (`colores`, por grupo): lleno donde está hoy, hueco en las otras
   * paradas de su agenda. Apagarlo (false) cuando ya no haga falta.
   */
  depurar: { campamentosEnMapa: true, colores: { buscadores: '#8a3a9a', colonos: '#2f8a3a', contrabandistas: '#c8641e', salteadores: '#2a5ac8' } },

  viaje: { activa: true, llega: 0.7, fundido: 0.45, negro: 0.3, pueblos: ['sancristobal', 'piedraroja', 'pasodeloro', 'alamoseco', 'fuertebravo'] },
  /**
   * ⚖️ LA LEY (etapa 6 del campo con vida; world/ley.js) *(Santi, 2026-11-30: "Siempre hay ley, pero no siempre me
   * buscan a mí")*. Etapa 1: las áreas (una por pueblo del viaje rápido) y los alguaciles de cada pueblo.
   *  - `vivoA`: a menos de estos metros de ti andan de verdad (buscan el camino, en fila); más lejos, derecho.
   *  - `salto`: segundos de luz de golpe (esperar, volver días después) que se hacen de lejos aunque estés cerca.
   *  - `alguaciles`: `base` hombres por crimen; `cuervo`: [fama desde, hombres] si el testigo dijo que fuiste tú *(Santi:
   *    "fama de 0 a 75, tres. De 75 a 150 cuatro, de 150 a 250 cinco, más de 250 seis")*; `larga` y `corta`: sus armas
   *    (la mitad cada una; impares, una corta más); `velocidad` (a galope hacia el crimen, en galopes del Criollo: "corren
   *    velozmente a dónde ocurrió") y `trote` (dando vueltas y volviendo); `merodea`: `dias` de luz por la zona *(mío:
   *    2; Santi: "si pasan días sin pistas entonces regresan")*, a menos de `radio` metros, parándose `para` segundos
   *    en cada lugar; `fila`: metros entre uno y otro; `tramo`: metros de cada camino que busca el primero; `porCuadro`:
   *    milisegundos por cuadro para buscarlo; `trabado`: segundos sin acercarse antes de buscar de nuevo;
   *    `saltoSinCamino`: segundos de luz que van derecho si no encuentran camino; `giro`: radianes por segundo.
   *  - `ve` (etapa 3): `reconoce`: [fama desde, metros] a los que te reconocen *(Santi: "0 a 25 nadie me conoce, 25 a 75 me
   *    reconocen si me ven"; las distancias, mías: 10, 20, 30 y 40 m)*; `cono`: radianes a cada lado de adonde miran;
   *    `siempre`: más cerca que esto te ven aunque miren a otro lado; `agachado`: lo que se achica la distancia si vas
   *    agachado; `tarda`: segundos de sospecha para reconocerte en el borde (cerca, la mitad); `galope`: cuánto más
   *    rápido si vas al galope; `olvida`: lo que baja por segundo sin verte; `acto`: metros a los que ven un crimen.
   *  - `alto`: `ventana` segundos para rendirte con [H] (en el tren, 1,5; a caballo y en campo abierto, más) y a cuántos
   *    metros se arriman (`cerca`).
   *  - `vigila`: con fama y sin recompensa, te siguen `dura` segundos a `lejos` metros; después no te vuelven a mirar
   *    por `olvida` segundos de luz.
   *  - `pelea`: como la escolta de las carretas; `dentro`: la parte de su alcance a la que se quedan los de revólver.
   *    Etapa 4: te ven a menos de `vista` metros (no metido en una mata); `olvidan` segundos sin verte y te perdieron:
   *    van a donde te vieron por última vez y siguen tus huellas. 🔁 Antes te soltaban a 120 m y volvían a lo suyo.
   *  - `huellas` (etapa 5): una cada `cada` metros, duran `dias` días *(Santi: "haría que las huellas duren 2 días")*;
   *    se dibujan cada `dibujo` metros y se ven a menos de `seVen` metros de ti *(Santi: "que se dibujen")*;
   *    un salto de más de `salto` metros (el viaje rápido) corta el rastro, como el agua y la piedra.
   *  - `pista`: buscan tus huellas a menos de `busca` metros del crimen (o de donde te vieron); las siguen a `velocidad`
   *    (en galopes del Criollo: más despacio que tú al galope, así que si no paras no te alcanzan), de a `tramo` metros;
   *    al final del rastro, si te ven a menos de `cerca` metros, el alto; si no, miran `espera` segundos y vuelven a mirar.
   *  - `cuentas`: cada alguacil muerto con testigo, lo de un guardia del tren (`CONFIG.bounty.pesoGuardia` y
   *    `HISTORIA.fama.guardia`).
   *  - `alguaciles.reponen`: días que un pueblo queda sin alguaciles si los matas a todos.
   *  - `aviso` (etapa 2): dos crímenes a menos de `junta` metros, en la misma área y antes de que salgan, son un solo
   *    aviso. 🚶 En los campamentos el testigo va a pie (`aPie` m/s), y sale `sale` segundos después *(Santi eligió que el
   *    testigo salga de verdad)*. 🐎 Todos menos los colonos (`acampados.avisanAPie`) ensillan `ensilla` segundos y
   *    van a galope, como los alguaciles. 💰 La recompensa y la fama de ese crimen suben cuando el aviso llega al pueblo;
   *    si matas al testigo y no avisa nadie, no suben.
   *    🛞 En las carretas, los que quedan vivos (el conductor, los pasajeros, los guardias) se llevan la noticia: cuando
   *    la carreta queda a más de `seVa` metros de ti, el aviso llega cuando llegaría la carreta (asustada,
   *    `carretas.vel.rapidaDe`); si los matas a todos
   *    antes, nadie avisa. 🪖 Los soldados van también a los crímenes sin testigo (los de la mañana).
   *  - 👢 `huellas.aPie`: a pie, pisadas de bota que duran esa parte de lo que duran las del caballo.
   *  - 🔥 `fogon.cama`: el bulto del que duerme (para tirarle); `pelea.despiertan`: segundos que tardan en tirar al
   *    despertarse.
   *  - 🪖 `soldados` (etapa 6, el plan aprobado): salen de `fuerte`; `patrullas`: [fama desde, cuántas, hombres en cada
   *    una] (la tabla aprobada: 75 una de 3, 150 dos de 4, 250 tres); uno de arma `corta` y los demás de `larga`, `chalecos` con
   *    chaleco; `velocidad` a galope tendido (en galopes del Criollo); `merodea`: días sin pistas antes de volver a
   *    recorrer los caminos; `descansa`: días en el fuerte después de llevarte; `reponen`: días si los matas a todos;
   *    `cuentas`: cada uno muerto con testigo, el doble que un alguacil; `oyen`: metros a los que oyen un tiro y la
   *    dinamita; `recorre`: cada punto del camino a más de `minimo` metros del anterior, parándose `para` segundos.
   *  - `fogon`: de noche, sentados a `radio` metros del fuego; los caballos, ensillados, a `caballos` metros detrás y a
   *    `entreCaballos` metros uno de otro.
   */
  ley: {
    // (🐎 `choca`: el caballo de la ley con que choca James, medio largo y medio ancho en metros —con el cuerpo de James—.)
    // (`aparta`: cuánto más grande lo ven ellos para esquivar a James, que no pasen rozándolo.)
    // (`libreLejos`: si no hay lugar libre a 18 m —adentro de una meseta—, se busca de a `paso` metros hasta `hasta`.)
    libreLejos: { paso: 6, hasta: 300 },
    activa: true, vivoA: 160, salto: 30, choca: { largo: 1.4, ancho: 0.8, aparta: 1.8 },
    alguaciles: { base: 3, cuervo: [[0, 3], [75, 4], [150, 5], [250, 6]], larga: 'winchester', corta: 'revolver',
      velocidad: 0.95, trote: 0.45, merodea: { dias: 2, radio: 120, para: [6, 18] },
      fila: 3.5, tramo: 60, porCuadro: 4, trabado: 3, saltoSinCamino: 8, giro: 3, reponen: 3 },
    ve: { reconoce: [[25, 10], [75, 20], [150, 30], [250, 40]], cono: 1.2, siempre: 5, agachado: 0.5, tarda: 1.5, galope: 1.6, olvida: 0.4, acto: 60 },
    alto: { ventana: 3, cerca: 9 },
    /*
     * 🏘️ La ley adentro del pueblo (world/ley.js, etapa 8): de día, `guardia` alguaciles a pie (con la patrulla afuera,
     * `afuera`). `paso`: a cuántos metros por segundo camina el de la ronda; `para`: cuántos segundos se para en cada
     * punto; `gira`: cada cuántos segundos mira para otro lado el de la puerta; `miran`: a menos de esos metros te miran
     * pasar; `pecho`: la altura de sus ojos, en metros (las paredes tapan); `monta`: si te alejas a más de esos metros
     * peleando, corren a los caballos; `oyen`: un tiro a menos de esos metros los hace mirar, y la sospecha sube a
     * `tiroSosp`; `acerca`: el que no tiene tiro desde lejos corre esos metros hacia ti, a otra esquina.
     */
    // (🔁 `afuera` 2, como `guardia`: siempre 5 en el pueblo con el sheriff —ver `dagget.oficina`— *(Santi: "Siempre 5")*.)
    pueblo: { activa: true, guardia: 2, afuera: 2, paso: 1.3, para: [3, 8], gira: [2, 5], miran: 8, pecho: 1.5, monta: 45, oyen: 40, tiroSosp: 0.6, acerca: 12,
      /**
       * 🎖️ EL SHERIFF DAGGET Y LOS DE LA OFICINA (2026-12-03, etapa 4 del pueblo) *(Santi: "Dagget debería tener más vida,
       * más habilidad, y algo que lo diferencie de alguaciles comunes. Le pondría 150, más puntería pero también más tiempo
       * para apuntarte y que mantenga distancia. Por supuesto que tendría un Winchester"; y "vamos con todo" a mis cinco
       * agregados)*. Está en la oficina; cuando los de guardia empiezan a tirar, a los `sale` segundos sale él y, con él,
       * los alguaciles de la oficina: cuántos, según tu recompensa (`salen`: [desde $, cuántos]; uno menos si la patrulla
       * anda afuera), la mitad enseguida y el resto `tanda` segundos después. Uno va a cerrar la salida del pueblo más
       * cerca tuyo; el otro te rodea por un callejón; y así.
       *  - Dagget: `vida`, `arma`; `punteria` (la de un alguacil con Winchester es 0,05: menos es mejor); `apunta`: cuántas
       *    veces más tarda en apuntar —y se lo ve llevarse el Winchester al hombro—; `distancia`: se cubre a más de esos
       *    metros de ti y, si te le acercas a menos de la mitad... más un poco, se va a otro reparo; tira de a un tiro y
       *    cambia de reparo; no carga ni huye.
       *  - Al salir grita "¡Suelta el arma!": por `avisa` segundos nadie tira y puedes rendirte ([H]).
       *  - Mientras viva, manda: los de la oficina cierran y rodean. Si cae, se desarman: dejan de avanzar, se van al
       *    reparo más lejos de ti que tengan cerca y esperan `sinJefe` veces más para asomarse. Muerto, no vuelve: lo de
       *    `cuentas` y la marca `murio_dagget` para la historia.
       */
      // (🔁 `planta`: a menos de esos metros no se va a otro reparo —darte la espalda pegado a ti sería morir—: se planta
      // y te tira ahí mismo *(Santi: "está en Dagget, siempre intenta escapar por más de que literalmente esté pegado a él")*.)
      dagget: { activa: true, vida: 150, arma: 'winchester', punteria: 0.025, apunta: 1.6, distancia: 15, planta: 6, avisa: 3, sale: 1.5, tanda: 6,
        // (🔁 `oficina`: cuántos salen con él, siempre —antes, según tu recompensa (`salen`, que queda sin usar)—. Los que
        // mataste faltan hasta que los reponen.)
        oficina: 2,
        // 🏰 (LA FORTALEZA *(Santi, 2026-12-04: "el jugador puede ir, dispararle dos tiros al sheriff y matarlo muy rápido. Quiero que tenga un riesgo altísimo ir a disparar a la oficina del sheriff"; eligió la fortaleza con mis recomendaciones)*.) `adentro`: en su oficina no es lento —ya está detrás del escritorio,
        // esperando—: `apunta` es cuántas veces tarda en apuntar lo de un alguacil común (afuera, `apunta` de arriba:
        // 1,6). 🔁 `cuentas`: matarlo sale carísimo —de 100 y 15 a 300 y 40—: te pone de golpe en la franja de los
        // soldados y de los cazadores grandes. No se le sube la vida: un sheriff que aguanta diez balazos se siente falso.
        // `espera`: agachado detrás del escritorio, cuánto tarda en asomarse la primera vez.
        // `asoma`: asomado, cuántos segundos queda a la vista antes de tirar (ya venía apuntando agachado). 🐛 Sin esto,
        // en el simulador se asomaba, tiraba y se agachaba en el mismo instante: nadie podía tirarle nunca.
        adentro: { apunta: 0.5, espera: 0.6, asoma: 0.6 },
        salen: [[0, 1], [50, 2], [150, 3], [300, 4]], sinJefe: 2, cuentas: { recompensa: 300, fama: 40 } },
      /**
       * 🧾 LA MULTA (2026-12-02, etapa 2): por galopar en el pueblo a la vista de un alguacil, o por atropellar a alguien
       * (lo vio él o se lo contó un vecino). El más cerca viene caminando a `paso` veces el suyo; a `habla` metros te
       * dice cuánto (`montos`, en dólares) y tienes `espera` segundos para pagar con [E]. Si te vas a más de `lejos`
       * metros o no pagas, la falta pasa a recompensa (`recompensa`) y te da el alto.
       */
      /**
       * 🍺 ENTRAR A LA SALA (2026-12-03, etapa 5) *(Santi: "El Sheriff nunca entra a la cantina, ni él ni los de
       * Winchester. Si hay uno de escopeta se prioriza ese y sino uno de revólver. Entra uno a ver, si no lo matan rápido,
       * entra otro con él. Si justo aparece el jugador disparando buscan rápidamente una cobertura, sino la hay tiran una
       * ráfaga rapidísima")*. Para cualquier pelea a pie en el pueblo (los de guardia, los cazadores con los suyos):
       *  - `nunca`: las armas de los que no entran (Dagget tampoco). Se elige primero escopeta o recortada; si no, revólver;
       *    entre iguales, el más cerca.
       *  - `primero`: segundos desde que entraste hasta que entra el primero. `segundo`: si a los tantos segundos adentro
       *    sigue vivo, entra otro con él (nunca más de dos). `reintenta`: si matan a uno, lo que esperan para mandar otro.
       *    `tarda`: si en tantos segundos no avanzó ni un metro hacia la puerta (algo lo trabó), lo deja.
       *  - Al entrar, si te tiene a la vista, o si estando adentro le tiras y te ve: un reparo de la sala a menos de
       *    `reparo` metros (corre ahí); si no hay, la ráfaga de los guardias del tren contra una puerta: `apunta` segundos
       *    y suelta lo de `rafagaPanico` de su arma (si no tiene, `rafaga`), al ritmo de su arma (`rafagaPausa`, nunca
       *    menos de 0,12 s), con `punteria` (sucia: la de un revólver es 0,07). `reaccion`: segundos que cuenta un tiro tuyo
       *    como "recién".
       *  - `linea`: nadie de la ley tira si hay un vecino (o uno de los suyos) a menos de esos metros de la línea del tiro.
       */
      sala: { activa: true, nunca: ['winchester'], primero: 2, segundo: 4, reintenta: 10, tarda: 4, reparo: 3, apunta: 0.25,
        rafaga: 5, punteria: 0.16, reaccion: 0.6, linea: 0.8 },
      /**
       * 🚧 EL CERCO (2026-12-03) *(Santi: "deberían rodear el edificio, poné que en el pueblo hayan 5 alguaciles incluyendo al sheriff. Tres se quedan en la puerta principal, cada uno pone en su mira a un orificio (puerta, y dos ventanas), cuando ven movimiento dentro automáticamente empiezan a disparar, con puntería sucia y gatillo veloz. Los otros dos tienen en la mira la puerta de atrás. Si no hay movimiento esperan a que vengan los tres jinetes, se bajan y de ahí van entrando. Si hay civiles dentro, los alguaciles son más precavidos con las ráfagas")*. Cuando te metes en una sala peleando con los del pueblo:
       *  - Los puestos: uno frente a cada hueco del frente —la puerta y las ventanas— a `frente` metros, y dos detrás de
       *    la puerta de atrás, a `atras` metros y `lado` metros a cada costado. Los de arma larga (y Dagget) van adelante;
       *    los de revólver, atrás. Si cae uno, el que esté libre va a su lugar.
       *  - Desde su puesto miran su hueco: si te ven, tiran a los `gatillo` segundos y después al ritmo de su arma
       *    (`rafagaPausa`, nunca menos de 0,12 s), con `punteria` sucia.
       *  - La patrulla: `jinetes` (si está en el pueblo, salen corriendo de la oficina a los `salen` segundos; si andaba
       *    afuera, llegan a caballo en `vuelven` segundos por la entrada más cerca, se bajan al costado del edificio a
       *    `bajan` metros del frente, uno cada `entre` metros). Los de revólver entran como en `sala`.
       *    Sin patrulla (la mataste, o duerme afuera), a los `sinJinetes` segundos entran los de revólver de los puestos.
       *  - `civiles`: con gente del pueblo adentro: el primer tiro a `apunta` s, los siguientes cada `pausa` s, con
       *    `punteria` limpia; la ráfaga de los que entran, de `rafaga` balas como mucho. Y nunca con uno en la línea.
       */
      // (🔁 `frente` 4,5: a 8 m ya está la casa de enfrente —la calle es angosta—.)
      // (🔁 `atras` 0,8: detrás de la cantina hay un callejón de 2 m, y después otra casa.)
      // (🔁 La patrulla que está en la oficina viene CORRIENDO, no a caballo: está en el mismo pueblo *(Santi: "la patrulla cuando viene al pueblo viene bugueada, como que su caballo se mueve rapidísimo. Además, si yo estoy en el pueblo no tiene sentido que vengan a caballo si están dentro del pueblo estos tipos")*.
      // Salen a los `salen` segundos —agarran los rifles y salen—. A caballo vienen sólo los que andaban afuera, a la
      // velocidad de los alguaciles del campo. 🗑️ `ensillan` y `galope`.)
      // 🧨 `dinamita` (2026-12-03, Santi eligió "sólo sin civiles"): atrincherado `espera` segundos en la sala sin gente
      // del pueblo adentro, uno de los de adelante grita, prende un cartucho (`prende` segundos en la mano, a la vista) y
      // lo tira por su hueco; otro cada `cada` segundos, como mucho `max`. Si lo matas o lo tumbas con el cartucho
      // prendido, se le cae a los pies. 🔁 (Juez de realismo: `prende` 1,6 → 1,0 —con 1,6 caía con menos de un segundo
      // de mecha y no había cómo zafar—; `max` 2 → 3, y ahora por día, no por cerco: entrar y salir no lo reinicia.
      // `error`: no te la clava en las botas: cae a un 12 % de la distancia, para cualquier lado. `lejos`: si entró un
      // civil con el cartucho ya prendido, lo tira para la calle, a esos metros.)
      // 📟 `telegrafo` (2026-12-04, Santi: "siento que es muy fácil matar a todos en el pueblo e irme. Creo que deberían
      // llegar jinetes más rápido de otros lugares y apretarme más"; eligió el telégrafo): a los `manda` segundos de
      // empezar los tiros con la ley en el pueblo, la oficina telegrafía; de los `tandas` pueblos más cerca sale su
      // patrulla —cuántos, según tu recompensa, como siempre (`alguaciles.cuervo`)—. La primera llega a los `primera`
      // segundos del telegrama y cada otra `entre` segundos después. (A galope, de Piedra Roja son ~2,5 minutos: los que
      // llegan antes es porque ya andaban por el camino —salen de un punto del camino, fuera de la vista—.) Una vez por día.
      // (✂️ `corte`: cortar el cable es un crimen *(Santi, 2026-12-04: "poné que cortar el telégrafo sea un crimen")*: el
      // honor baja siempre; la recompensa y la fama, si alguien te vio —un alguacil en el acto, o un vecino que corre a
      // contarlo—. Como robar: sin sangre, menos que matar.)
      telegrafo: { manda: 6, primera: 45, entre: 30, tandas: 3, corte: { honor: -5, recompensa: 25, fama: 2 } },
      cerco: { activa: true, dinamita: { espera: 20, prende: 1.0, cada: 14, max: 3, error: 0.12, lejos: 3 }, frente: 4.5, atras: 0.8, lado: 1.5, gatillo: 0.3, escalon: 0.12, punteria: 0.16, jinetes: 3, salen: 3, vuelven: 20,
        bajan: 4, entre: 2.5, sinJinetes: 30, civiles: { apunta: 0.8, pausa: 0.9, punteria: 0.04, rafaga: 2 } },
      // (`ve`: a cuántos metros un alguacil te ve galopar.)
      multa: { montos: { galope: 5, atropello: 20 }, paso: 1.8, habla: 2.5, espera: 12, lejos: 14, recompensa: 10, ve: 25 } },
    vigila: { dura: 20, lejos: 14, olvida: 240 },
    pelea: { vista: 100, olvidan: 2, cerca: 8, lejos: 20, dentro: 0.8, orbita: 0.25, separa: 1.2, aparta: 1.2, esquiva: 4, giro: 3, punteria: { quieto: 0.05, andando: 0.12 }, despiertan: 2 },
    cuentas: { recompensa: 15, fama: 3 },
    aviso: { junta: 150, aPie: 1.5, sale: 2, ensilla: 6, seVa: 70 },
    huellas: { cada: 8, dias: 2, salto: 40, dibujo: 2, seVen: 20, aPie: 0.5 },
    soldados: { fuerte: 'fuertebravo', patrullas: [[75, 1, 3], [150, 2, 4], [250, 3, 4]], larga: 'winchester', corta: 'revolver', chalecos: 2,
      velocidad: 1, merodea: 3, descansa: 1, reponen: 3, cuentas: { recompensa: 30, fama: 6 }, oyen: { tiro: 150, dinamita: 300 },
      // (🏜️ `recorre.campo`: la parte de las veces que van a un lugar del campo en vez de a un camino —Santi, 2026-12-01—.)
      recorre: { minimo: 300, para: [10, 30], campo: 0.5 }, escalona: 120 },
    // (✂️ Rastrea y corta —Santi, 2026-12-01—: si otra patrulla ya está a menos de `junto` metros del crimen, o con tus
    // huellas, la que llega después va `adelante` metros más allá de tus últimas huellas, en la dirección de los últimos
    // `mira` metros de rastro. 🪖 `soldados.escalona`: segundos entre que sale una patrulla del fuerte y la otra.)
    // (`veces`: cuántas veces se vuelven a adelantar si llegan y te fuiste lejos con las huellas frescas.)
    corta: { junto: 250, adelante: 250, mira: 150, veces: 1 },
    pista: { busca: 60, velocidad: 0.6, tramo: 40, cerca: 25, espera: 2 },
    // (🛏️ `cama`: el acostado medido en su dibujo, en metros desde donde se dibuja —`de` la cabeza `a` los pies,
    // `arriba`/`abajo`; la cabeza hasta `cabeza`, el torso hasta `torso`—. 🔥 `oyen`: a cuántos metros un tiro o la
    // dinamita los despierta; `despiertaEn`: segundos que tardan.)
    fogon: { radio: 2.6, caballos: 5, entreCaballos: 3.2, cama: { de: -0.66, a: 0.98, arriba: 0.26, abajo: 0.3, cabeza: -0.36, torso: 0.24 },
      oyen: { tiro: 60, dinamita: 150 }, despiertaEn: 0.4 },
  },

  /**
   * 🎯 LOS CAZARRECOMPENSAS (2026-12-01; manda CAZARRECOMPENSAS.md, en la raíz; world/ley.js, "etapa 7") *(Santi:
   * "distintos cazarrecompensas, con nombre y apellido, distintas armas y habilidades, distintos métodos")*. Andan
   * con la maquinaria de la ley (de lejos, de cerca, de noche, las huellas, la pelea), pero los manda la recompensa.
   *  - `franjas` (las de Santi: "200, 350, 600, 900"; a los $1.000 llega Cole): cada mañana, en la franja k, la
   *    chance `toma[k]` de que uno tome tu cartel, y hasta `aLaVez[k]` cazándote a la vez.
   *  - `pesos`: con `muchasMuertes` muertes de tu mano o más, el que te quiere muerto pesa `doble`; el que huyó y
   *    vuelve pesa `vuelve`.
   *  - `abandona`: días sin verte, y deja de buscarte. `huyeCon`: vida con la que huyen los que huyen (la primera
   *    vez); vuelven a los `vuelveEn` días (de… a…), con `vuelveConVida`.
   *  - `remata`: si caés y uno que te quiere muerto pelea a menos de estos metros, te remata: el final.
   *  - `piernas`: los que te quieren vivo, la chance de que la bala vaya a las piernas.
   *  - `cuentas`: matar a uno no es un crimen (no son la ley): sólo fama.
   *  - `esperas`: dónde vas seguido (el agua, tu campamento, los pueblos, el puesto, la granja, la mina…); a menos de
   *    `cerca` metros del borde de uno, una visita por día (se mira cada `cada` s). Te esperan a `borde` metros más
   *    allá de su radio, del lado de por donde vienes.
   *  - `pie`: los que esperan, a pie y escondidos *(Santi: "que los Dade esperen de pie y escondidos")*: buscan
   *    reparo a menos de `busca` metros: primero adentro de una mata (los pies `enMata` unidades antes que los de la
   *    mata, que lo tapa), si no `detras` metros atrás de una piedra o tronco; a `separa` metros entre ellos; los caballos atados `caballos` metros a un costado (y `atrasCaballos` hacia el lugar), a `entreCaballos` uno del otro. Pelean como los
   *    bandidos de los campamentos (`reaccion`, `escondido`, `asoma`, `rafaga`, `asomadoMax`, `pecho`, `punteria`…;
   *    `corre` en m/s; el que no te alcanza desde su reparo `sinTiro` veces y estás a menos de `carga` metros, sale a
   *    buscarte —`rapido`, `cargaMax`, `llega`— y después se cubre en el reparo más cerca, a menos de `salto`). Si te alejas a más de `monta` metros o no te ven `olvidan` segundos, corren a los caballos
   *    (`montaMax` segundos como mucho) y te persiguen.
   *  - `lista`: cada cazador. `quiere`: 'vivo' o 'muerto'; `metodos`; `huye`; `negocia` (todavía no se usa);
   *    `hombres` con su `arma` y su `aspecto` (la gente del tren, sin dibujos nuevos); `pista`: a qué parte del galope
   *    sigue tus huellas (la ley, a 0,6); `espera`: días en cada aguada; `venganza`: días hasta que vuelve el hermano.
   */
  cazadores: {
    activa: true,
    franjas: [200, 350, 600, 900], toma: [0.2, 0.3, 0.4, 0.5], aLaVez: [1, 1, 2, 2],
    pesos: { muchasMuertes: 5, doble: 2, vuelve: 3 },
    // (`emboscada`: a cuántos metros salen los que te esperan.)
    abandona: 4, huyeCon: 30, vuelveEn: [2, 4], vuelveConVida: 70, remata: 60, piernas: 0.8, emboscada: 35,
    cuentas: { fama: 4 }, esperas: { cerca: 40, cada: 2, borde: 15 },
    pie: { activa: true, busca: 25, detras: 1.5, enMata: 3, separa: 4, caballos: 30, entreCaballos: 3, atrasCaballos: 8, monta: 45, olvidan: 6, montaMax: 10, corre: 3.4,
      reaccion: 0.7, escondido: [1.0, 2.4], herido: 1.0, asoma: 1.3, rafaga: 2, primerTiro: 0.4, asomadoMax: 2.0, apuntar: 1, pecho: 1.25,
      sinTiro: 3, carga: 30, rapido: 1.25, cargaMax: 4, llega: 0.75, salto: 8,
      punteria: { revolver: 0.07, escopeta: 0.06, recortada: 0.07, winchester: 0.05 } },
    lista: {
      // 🎯 Eli Pruitt, "el Chico": el rastreador joven que te quiere vivo.
      pruitt: { nombre: 'Eli Pruitt', franja: 200, quiere: 'vivo', metodos: ['rastreador'], huye: true, negocia: true, pista: 0.85,
        hombres: [{ nombre: 'Eli Pruitt', arma: 'winchester', aspecto: { piel: 'clara', pelo: 'rubio', peinado: 'corto', sombrero: 'curvo', colorSombrero: 'marron',
          barba: 'afeitado', ropa: 'tiradores', cuerpo: 'flaco', panuelo: 'rojo', arremangada: true, chaqueta: false } }] },
      // 🎯 Los hermanos Dade: te esperan, a pie y escondidos, adonde vas seguido, y te quieren muerto.
      dade: { nombre: 'los hermanos Dade', franja: 200, quiere: 'muerto', metodos: ['banda', 'espera'], huye: false, negocia: false, espera: 1.5, venganza: 3,
        hombres: [
          { nombre: 'Tom Dade', hermano: true, arma: 'escopeta', aspecto: { piel: 'media', pelo: 'negro', peinado: 'costado', sombrero: 'curvo', colorSombrero: 'negro',
            barba: 'completa', ropa: 'chaleco', cuerpo: 'anchos', panuelo: 'pardo', arremangada: false, chaqueta: false } },
          { nombre: 'Abe Dade', hermano: true, arma: 'recortada', aspecto: { piel: 'media', pelo: 'negro', peinado: 'corto', sombrero: 'bombin', colorSombrero: 'marron',
            barba: 'bigote', ropa: 'camisa', cuerpo: 'gordito', panuelo: 'ocre', arremangada: true, chaqueta: false } },
          { nombre: 'un peón de los Dade', arma: 'winchester', aspecto: { piel: 'oscura', pelo: 'castano', peinado: 'pelado', sombrero: 'paja',
            barba: 'patillas', ropa: 'camisa', cuerpo: 'normal', panuelo: 'verde', arremangada: true, chaqueta: false } },
        ] },
    },
  },

  /**
   * ⛺ LOS CAMPAMENTOS DE PASO (etapa 5 del campo con vida, 2026-11-27; world/acampados.js) *(Santi: "dale, vamos con eso
   * y las recomendaciones")*: gente que acampa unos días en un lugar y se va. Números míos.
   *  - **Sin azar: cada grupo tiene su AGENDA escrita** (`agenda`): dónde está (`en`, en el plano) y cuántos días; `en:
   *    null` es que van de camino y no están en ningún lado. Al terminar, vuelve a empezar. `desde`: el día del juego en
   *    que arranca la agenda. Lo que les hagas la cambia: si les robas o les matas a alguien, se van y no vuelven.
   *  - `gente`: cuántos son. `oro`: el oro en polvo que juntaron ($, entre; cambia con la parada).
   *  - `cambio`: cuánto te pagan por cada porción de carne (`carne`) y cuántas te compran por parada (`max`).
   *  - `robar`: robarles con ellos mirando (de día, o despiertos) cuenta `recompensa`, `fama` y `honor`; robarles
   *    dormidos, o llevarte lo que dejaron al escapar, sólo el `honor` (nadie te vio). Matar a uno cuenta como matar a
   *    un civil (`carretas.asalto.cuentas.matar`).
   *  - `oye`: a cuántos metros oyen un tiro (se paran a mirar); `huyen`: a cuántos metros de uno de ellos un tiro los
   *    hace escapar (a `corren` m/s); se pierden de vista a `seVan` metros.
   *  - `cerca`: a cuántos metros del fuego se habla con ellos ([E]). De noche duermen en las carpas: a pie no los
   *    despiertas; a caballo, sí.
   *  - 🔫 `armas` (de cada grupo): la de cada uno, en orden (data/armasGuardia.js), null el que no tiene *(Santi,
   *    2026-11-28: "en el desierto de la frontera es imposible andar sin armas")*. Si les tiras, los armados pelean
   *    (`pelea`) y los otros escapan. Tienen 100 de vida, con el daño del tren.
   *  - `pelea`: `reaccion` segundos hasta que se mueven (cada uno un poco más); corren a `velocidad` m/s a cubrirse
   *    detrás de una piedra a menos de `roca.a` metros (a `roca.lejos` de su medio) o de una carpa (`carpa` veces su
   *    medida, del otro lado), que no quede a menos de `cerca` metros de ti; escondidos, `escondido` segundos (más
   *    `herido` si les pegaste); se asoman `asoma` metros a un costado, tiran `rafaga` tiros (el primero a los
   *    `primerTiro` segundos: apuntaban escondidos) o hasta `asomadoMax` segundos, y vuelven. `apuntar` multiplica lo
   *    que tarda cada arma; `punteria`, cuánto se abre la bala. Sin reparo, tiran parados y cada `buscaReparo` segundos
   *    buscan uno. 🏃 `avanza` (2026-11-28, Santi): los de esas `armas` te van a buscar: de reparo en reparo, cada salto
   *    por lo menos `salto` metros más cerca; y a menos de `carga` metros, con el arma cargada entera, salen corriendo
   *    (`rapido` veces su velocidad, hasta `max` segundos) hasta que les llega el tiro (`llega` veces su alcance), te
   *    tiran y vuelven a cubrirse. Si desde su reparo no les llega el tiro, a los `sinTiro` intentos (uno cada medio segundo) buscan otro
   *    desde donde sí. A más de `suelta` metros de ti, se van. `pecho` y `agachado`: la altura del pecho (de donde
   *    sale la bala y adonde se mira si lo tapa algo; `pechoMontado`, el tuyo a caballo). `carpaDibujo`: medio ancho y alto,
   *    en unidades, del frente de la carpa (lo que para las balas).
   */
  acampados: {
    activa: true,
    cerca: 14, oye: 60, huyen: 15, corren: 3.2, seVan: 70,
    // (🐎 Los que van a avisar a pie; los demás, a caballo *(Santi: "Todos van a caballo salvo los colonos")*.)
    avisanAPie: ['colonos'],
    pelea: { reaccion: 0.7, velocidad: 3.4, roca: { a: 25, lejos: 1.5 }, carpa: 1.1, cerca: 5, escondido: [1.0, 2.4], herido: 1.0,
      asoma: 1.3, rafaga: 2, primerTiro: 0.4, asomadoMax: 2.0, apuntar: 1, punteria: { revolver: 0.07, escopeta: 0.06, winchester: 0.05 },
      buscaReparo: 3, sinTiro: 6, suelta: 45,
      avanza: { armas: ['escopeta'], salto: 3, carga: 20, rapido: 1.25, max: 4, llega: 0.75 }, pecho: 1.25, pechoMontado: 2.0, agachado: 0.8, carpaDibujo: [26, 31],
      // (🔁 2026-11-30, Santi: "creo mis balas no le hicieron daño a los contrabandistas". Le hacían, pero dos se
      // escondían en el mismo reparo, uno encima del otro: le tirabas al de adelante y la bala se la llevaba el otro.
      // Ahora un reparo a menos de `separa` metros del de otro de su banda no le sirve.)
      separa: 1.4 },
    grupos: [
      {
        id: 'buscadores', tipo: 'buscadores', gente: 3, oro: [45, 80], desde: 0,
        // (🔫 Pobres: una escopeta vieja, un revólver y uno sin nada.)
        armas: ['escopeta', 'revolver', null],
        // (Por los arroyos, que es donde está el oro: el Arroyo Seco al norte de tu campamento, el de la Viuda al sur de
        // Piedra Roja y el Arroyo Seco de nuevo, al sur de la Mesa Quemada. 14 días la vuelta.)
        // (Al costado del cauce, no adentro.)
        agenda: [{ en: [195, 46], dias: 3 }, { en: null, dias: 1 }, { en: [81, 116], dias: 3 }, { en: null, dias: 1 },
          { en: [172.5, 152], dias: 4 }, { en: null, dias: 2 }],
      },
      {
        // 🦌 LOS CAZADORES DE CUEROS (2026-11-30): por las Lomas del Oeste, donde andan el venado, el berrendo y la
        // tropilla de guanacos. Tres paradas de tres días, con un día de camino entre una y otra. `vuelven`: lo que les
        // hagas vale esa parada; en la próxima están de nuevo (si los matas a todos, ver `cazadores.vacia`).
        id: 'cazadores', tipo: 'cazadores', gente: 3, oro: [30, 60], desde: 0, vuelven: true,
        armas: ['winchester', 'escopeta', 'escopeta'],
        agenda: [{ en: [48, 116], dias: 3 }, { en: null, dias: 1 }, { en: [56, 142], dias: 3 }, { en: null, dias: 1 },
          { en: [36, 136], dias: 3 }, { en: null, dias: 1 }],
      },
      {
        // 🛞 (Una sola vez: desde el día `desde`, `dias` días al costado del Camino de las Carretas, entre el Paso del Oro y
        // Puesto Seco. Si no haces nada, se van y queda la carreta rota —`restos`—.)
        id: 'colonos', tipo: 'colonos', gente: 2, oro: [10, 25], desde: 1, unaVez: true, restos: true,
        // (El padre con la escopeta; el hijo grande con un revólver. La madre y los chicos, en la carreta.)
        armas: ['escopeta', 'revolver'],
        agenda: [{ en: [196, 131], dias: 4 }],
      },
      {
        // 🏴 LOS CONTRABANDISTAS (2026-11-29, Santi: "vamos con la A y la B"). Acampan escondidos en el sur de las Lomas
        // del Bravo, lejos del Camino del Fuerte —por ahí patrulla el ejército—; un día en el vado del este, para cruzar, y
        // tres del otro lado del río, fuera del mapa. 7 días la vuelta. `otra`: adonde se mudan si alguno se te escapa.
        id: 'contrabandistas', tipo: 'contrabandistas', bandidos: true, gente: 4, oro: [60, 100], desde: 0,
        armas: ['winchester', 'escopeta', 'revolver', 'revolver'],
        // (Te van a buscar: el de la escopeta.)
        avanza: ['escopeta'],
        agenda: [{ en: [338, 160], otra: [320, 170], dias: 3 }, { en: [312, 192], dias: 1 }, { en: null, dias: 3 }],
      },
      {
        // 🏴 LOS SALTEADORES DEL MALPAÍS: su guarida, fija, en el borde de las barrancas, entre la trinchera de la troncal y
        // las Lomas del Oeste. No se mudan: es su casa (`fija`). Los más peligrosos. `oro`: la plata del cofre.
        id: 'salteadores', tipo: 'salteadores', bandidos: true, fija: true, gente: 5, oro: [150, 250], desde: 0,
        armas: ['winchester', 'winchester', 'escopeta', 'revolver', 'revolver'],
        // (Te van a buscar el de la escopeta y los dos de revólver; los de revólver, por los costados: `flanco`.)
        avanza: ['escopeta', 'revolver'], flanco: ['revolver'],
        agenda: [{ en: [28, 86], dias: 1 }],
      },
    ],
    /**
     * 🦌 LOS CAZADORES DE CUEROS (2026-11-30, Santi: "de animales. Que paguen más el cuero pero menos la carne. Que te
     * digan el dato de la caza. Son 3, Winchester y dos escopetas. Si intentas robarles a punta de pistola, cuando te des
     * vuelta para irte puede que te tiren por la espalda (50-50). Si le disparas a uno, todos se van a las armas… y si
     * solo queda uno con menos de 35 de vida escapa").
     *  - `cambio`: la carne a `carne` la porción (hasta `max` por parada; los buscadores pagan 6) y los cueros (y los
     *    cuernos) a `cuero` veces lo que paga el almacén.
     *  - `dato`: te dicen dónde vieron caza buena hoy (venado, berrendo, guanaco), a menos de `radio` metros, los
     *    `cuantos` mejores, y te lo marcan en el mapa. Una vez por parada.
     *  - `robar`: a punta de pistola, su plata y el `fardo` de cueros (al perista, caliente). Al darte vuelta para irte
     *    —mirando a más de `daLaEspalda` radianes de ellos, a menos de `espaldaHasta` metros—, con `espalda` de
     *    chance te tiran (se sortea al robarles).
     *  - `huye`: como los bandidos, pero con `vida` 35: escapa el último, herido; si lo alcanzas, se planta.
     *  - `vacia`: si los matas a todos, a los tantos días anda otro grupo (con otras caras). Si les robas, se van al día
     *    siguiente y vuelven en su próxima parada.
     */
    cazadores: {
      cambio: { carne: 3, max: 4, cuero: 1.25 },
      dato: { radio: 180, cuantos: 3 },
      robar: { recompensa: 40, fama: 2, honor: -15 },
      fardo: [45, 75],
      espalda: 0.5, daLaEspalda: 1.9, espaldaHasta: 30,
      huye: { vida: 35, margen: 0.9 },
      vacia: 5,
      alTirar: 'pelear',
    },
    buscadores: {
      cambio: { carne: 6, max: 3 },
      robar: { recompensa: 40, fama: 2, honor: -10 },
      // (🔫 Si les tiras: los armados pelean; los otros escapan.)
      alTirar: 'pelear',
    },
    /**
     * 🛞 LOS COLONOS VARADOS (2026-11-28, lo que aprobó Santi): `ayuda`: darles `carne` porciones, `honor` (una vez por
     * parada); `arreglo`: arreglarles la rueda lleva `partes` del día y da `honor` (se van al día siguiente); `robar`:
     * el oro de la partida (`oro` del grupo), `comida` porciones a tu carga, `recompensa`, `fama` y `honor`. Robarles
     * dormidos, sólo el honor. `alTirar`: se rinden (no pelean ni escapan); `rinde`: un tiro a menos de esos metros del
     * fuego basta (si el padre ya se plantó, cualquiera que oigan).
     */
    colonos: {
      ayuda: { carne: 2, honor: 5 },
      arreglo: { partes: 1, honor: 10 },
      robar: { recompensa: 25, fama: 1, honor: -20, comida: 2 },
      alTirar: 'rendirse', rinde: 30,
    },
    /**
     * 🏴 LOS BANDIDOS (2026-11-29, Santi aprobó mis recomendaciones salvo el botín y las cadenas, que cambió él).
     *  - `aviso` (metros): de día te ven a `vista` metros (por cómo vas, como los animales: agachado, mucho menos; una
     *    piedra en el medio, nada) o te oyen a `oido`; tardan `nota` segundos en notarte. Ahí te avisan ("¡Date la
     *    vuelta!") y, si sigues hasta menos de `tiran` metros, pelean. Si te vas a más de `olvida` metros, se calman.
     *    Si ya pelearon contigo (`enojados`), no avisan: tiran.
     *  - `guardia`: de noche uno hace guardia caminando alrededor del fuego (a `ronda` metros, a `vel` m/s), con
     *    `vista` y `oido` (de noche, la vista a la mitad: `caza.sentidos.noche`). Si te nota, despierta a todos y pelean.
     *  - `huye` *(Santi, 2026-11-30: "un bandido solo huye cuando tiene 30 de vida o menos y está solo")*: escapa el
     *    que tiene `vida` o menos y no le queda otro peleando. Si quedas a `margen` del alcance de su arma, se planta y te
     *    tira hasta que sales de su alcance; ahí vuelve a escapar *(Santi: "la cantidad de distancia debería depender
     *    del arma")*. 🔁 Antes: cualquiera con menos de 20, el último con menos
     *    de 60.
     *  - `botin`: lo de cada campamento *(Santi: "En A en vez de rifles ponle el cajón de municiones. En la B pondría la
     *    misma mercadería que A pero agregaría un barril de polvora")*: `bultos` (a la carga, como lo de las carretas: van
     *    al perista; frías, nadie las denuncia) con su valor entre los dos números. La plata es `oro` del grupo.
     *  - `bolsillo`: lo que lleva cada uno *(Santi: "todos los bandidos tienen dinero en su bolsillo (entre 5 a 20
     *    dolares)")*: se registra el cuerpo con [E].
     *  - `dinamita` *(Santi: "uno tenga una dinamita, puede ser el de la escopeta o el revólver (es aleatorio pero el
     *    Winchester nunca)")*: sólo los salteadores (`en`). La tira si estás entre `cerca` y `lejos` metros, después de
     *    `espera` segundos peleando; la enciende y la tira a los `prende` segundos. Si lo matas antes, la tiene en el
     *    bolsillo.
     *  - `cuentas`: matarlos o robarles da fama; no da recompensa (nadie va a la ley) ni baja el honor (son bandidos).
     *  - `flanco`: los que rodean buscan reparo a `angulo` radianes de costado (cada uno de un lado), y cada radián que
     *    les falta cuenta como `peso` metros de camino.
     *  - 🔗 `cadena` *(Santi: "jamás puede quedar el campo sin campamento de bandidos de forma permanente")*: en la
     *    guarida, si se te escapa uno, a los `vuelven` días está otra vez con `nuevos` más; si no se escapa nadie, a los
     *    `vacia` días llega otra banda entera. Si les robas y siguen vivos, a los `rehace` días juntaron otro botín. Los
     *    contrabandistas vuelven cada vuelta de su agenda (si se te escapa uno, al otro lugar; si los matas a todos, la
     *    ruta la toma otra cuadrilla).
     */
    bandidos: {
      // (🔁 `tiran` era 32: caminando te notaban a ~30 m y avisaban y tiraban a la vez. Con 18 queda el aviso y unos
      // metros para darte la vuelta.) `olvida`: si después del aviso te vas a más de esto, se olvidan.
      aviso: { tiran: 18, olvida: 70 },
      /**
       * 👁️ CÓMO TE NOTAN, COMO LOS GUARDIAS DEL TREN (2026-11-30, Santi: "no puede ser que estén de espaldas y aún así me
       * ven a varios metros, esto debería ser como en el tren: que se pueda usar sigilo, el mismo sistema de vista y
       * oído"). 🔁 Antes miraban desde el fuego para todos lados (55 m) y te oían a 30 m caminando.
       * Cada uno mira para un lado —sentado, al fuego, moviendo un poco la cabeza (`alrededor`: cuánto y cada cuántos
       * segundos)—; el de guardia, para donde camina. Te ven dentro de su cono (`cono`: media apertura, la del tren,
       * CONFIG.enemy.viewAngle) hasta `vista` metros (de noche, la mitad: `caza.sentidos.noche`), si nada los tapa. Lo
       * que ven llena su sospecha: `cerca` por segundo pegado, `lejos` en el borde (los del tren); por `moviendo` si te
       * movés, por `agachado` agachado y por `montado` a caballo. Con media sospecha (`mira`) se dan vuelta a mirarte.
       * Si no te notan, `memoria` segundos después se olvidan de a `olvido` por segundo.
       * El OÍDO no necesita mirar: tus pisadas se oyen a `pisadas` metros según cómo vas (agachado, nada) y suben la
       * sospecha `oido` por segundo pegado (la del tren). Se eligió B: 30 m de día y 15 de noche; pisadas 5 / 20 / 40.
       */
      // (`sentados`: los que están al fuego miran el fuego y charlan; ven eso de lo que vería uno parado.)
      sentidos: { cono: 0.95, vista: 30, cerca: 2.2, lejos: 0.45, moviendo: 1.5, agachado: 0.45, montado: 1.5, mira: 0.35, sentados: 0.4,
        memoria: 4, olvido: 0.15, oido: 0.55, pisadas: { aPie: 5, trote: 20, galope: 40 }, alrededor: { angulo: 0.5, cada: 9 } },
      guardia: { ronda: 6, vel: 0.8 },
      huye: { vida: 30, margen: 0.9 },
      botin: {
        contrabandistas: { bultos: ['whisky', 'municion'] },
        salteadores: { bultos: ['whisky', 'municion', 'polvora'] },
        valor: { whisky: [60, 120], municion: [60, 120], polvora: [50, 90] },
      },
      bolsillo: [5, 20],
      // (`lejos`, menos que el alcance de la dinamita —`dinamita.alcance`, 8,8 m—.)
      // (🔁 `acerca`: si estás más lejos que `lejos` pero a menos de esto, sale corriendo hasta tenerte a tiro —hasta
      // `max` segundos—. Desde su reparo casi nunca estaba a tiro.)
      dinamita: { en: ['salteadores'], armas: ['escopeta', 'revolver'], cerca: 5, lejos: 8.5, acerca: 22, max: 4, espera: 5, prende: 1.0 },
      cuentas: { matar: { fama: 3 }, robar: { fama: 5 } },
      // (🔁 2026-11-30, Santi: "los bandidos, con tal de rodearme se van bastante lejos". El que rodea sólo usa reparos a
      // menos de `radio` metros de su fuego y a menos de `anda` metros de donde está: de reparo en reparo.)
      flanco: { angulo: 1.0, peso: 12, radio: 15, anda: 10 },
      /**
       * 🪨 LAS PIEDRAS DE CADA CAMPAMENTO (2026-11-30, Santi: "no hay muchos lugares para cubrirse en los camps";
       * "no solo sumés piedras, sino también cosas del campamento"). Desde el fuego, en unidades (la `y` achatada):
       * [x, y, tipo]. Quedan siempre ahí, estén o no. Las cosas del campamento, en ARMADO (world/acampados.js).
       */
      rocas: {
        contrabandistas: [[-205, 62, 'roca'], [196, 74, 'roca'], [-30, 128, 'roca'], [236, -44, 'roca'], [-246, -58, 'mojon']],
        salteadores: [[-214, 34, 'roca'], [204, 78, 'roca'], [64, 126, 'roca'], [-112, 112, 'roca'], [-30, -150, 'mojon'], [232, -62, 'roca']],
      },
      cadena: { vuelven: 3, nuevos: 2, vacia: 4, rehace: 4 },
    },
    contrabandistas: { alTirar: 'pelear' },
    salteadores: { alTirar: 'pelear' },
  },

  /** Desde dónde se puede usar algo con [E] (unidades del mundo): un animal caído, y cada lugar (son grandes). */
  alcance: 70,
  radios: { campamento: 200, granja: 230, mina: 260, pueblo: 330, rennick: 420 },

  /**
   * 🏘️ EL PUEBLO DENTRO DEL CAMPO (2026-12-01, etapa 2 del plan; world/pueblo.js) *(Santi: "arrancá con el pueblo. Es
   * importante que tenga buenas colisiones")*. Por ahora sólo el que existe (`id`), con el plano de noviembre
   * (data/puebloNuevo.js) puesto en el mundo con su esquina de arriba a la izquierda en `origen` (unidades del campo) y
   * agrandado `escala` veces (🔁 era 1: *"las estructuras tienen que ser más grandes, tené en cuenta que el personaje
   * mide 1,80"*; James mide 21 unidades): la calle principal cae sobre el Camino de la Granja, que entra por el oeste, y
   * su punta del este, sin casas, sobre la bajada del camino a la estación.
   *  - `caja`: medio ancho y medio alto (en unidades de la pantalla, desde los pies) de lo que choca contra las paredes:
   *    a pie, angosto (entras en los callejones); a caballo, más ancho (por los caminos sí, por los callejones no).
   *  - `sinPiedras`: unidades alrededor del pueblo sin piedras ni matas del campo.
   *  - `balaFrente`: las balas se paran en el frente de un edificio esas unidades adentro (la bala va a la altura del
   *    pecho del que tira: así le pega al jinete parado pegado a la pared).
   *  - `puerta`: a cuántas unidades de una puerta (de los pies) se puede usar. A caballo no se entra: te dice que bajes.
   *  - `palenques`: dónde se atan los caballos (x del medio, y de los pies, ancho; en unidades del plano). Chocan.
   *  - `vecinos`: la gente del pueblo de antes, caminando su tramo (puntos del plano) ida y vuelta, a `vel` unidades
   *    por segundo; se paran si estás a menos de `para`. El chico vende el diario.
   */
  pueblo: {
    activa: true, id: 'pasodeloro', origen: [35314, 11635], escala: 1.6,
    // (⚖️ Por dónde va y viene el alguacil que recorre la calle principal —en el plano—: world/ley.js, la etapa 8.)
    // (🔁 2026-12-02: de 214 a 216, para no rozar los barriles de la vereda.)
    ronda: [[100, 216], [430, 216], [720, 216], [1010, 216]],
    // (🐴 Entre dos caballos atados en un palenque, en unidades: más o menos un largo de caballo.)
    entreCaballos: 34,
    caja: { pie: [4, 2], montado: [12, 4] }, sinPiedras: 80, puerta: 14, balaFrente: 10,
    // (🔁 2026-12-02: más pegados a la vereda, con la calle más angosta: entre la ronda de los alguaciles y el carril de
    // los jinetes.)
    // (🔁 2026-12-03: el de la cantina, corrido a la izquierda: con la puerta nueva en el medio, quedaba delante de ella.)
    palenques: [[70, 218, 40], [430, 218, 22], [835, 218, 30]],
    // (🚶 2026-12-02, etapa 2: `horas`, las partes del día en que anda afuera —0 mañana, 1 tarde, 2 noche, 3
    // madrugada—; `casa`, la puerta donde se mete —al terminar su hora o cuando hay tiros—. Los tres últimos, nuevos.)
    vecinos: [
      { id: 'viejo', tramo: [[110, 218], [205, 218]], vel: 9, horas: [0, 1], casa: 'establo' },
      { id: 'mujer', tramo: [[300, 230], [392, 230], [392, 323], [560, 323]], vel: 14, horas: [0], casa: 'casa1' },
      { id: 'borracho', tramo: [[430, 231], [506, 231]], vel: 6, horas: [1, 2, 3], casa: 'cantina' },
      // (🔁 2026-12-02: la vuelta de abajo, de 262 a 252: ahí ahora hay barriles contra los fondos.)
      { id: 'chico', tramo: [[560, 230], [740, 230], [740, 237], [600, 237]], vel: 22, horas: [0, 1], casa: 'casa1' },
      { id: 'vaquero', tramo: [[150, 225], [300, 225], [300, 229], [420, 229]], vel: 12, horas: [1, 2], casa: 'cantina' },
      { id: 'tendera', tramo: [[600, 226], [700, 226], [700, 232], [860, 232]], vel: 10, horas: [0, 1], casa: 'perista' },
      { id: 'minero', tramo: [[880, 232], [1040, 232]], vel: 11, horas: [0, 1, 2], casa: 'perista' },
    ],
    para: 22,
    /**
     * 🛢️ Las cosas de la calle (data/puebloNuevo.js, COSAS), etapa 1 de pulir el pueblo:
     *  - `medidas`: medio ancho (r) y alto del frente, en unidades, de las que no son de los campamentos.
     *  - `agua`: cuánto pierde por segundo cada agujero (del barril lleno = 1) y el charco: cuánto crece por segundo y
     *    hasta qué medio ancho (unidades). Un agujero pierde mientras el agua está más arriba que él.
     *  - `polvora`: a los cuántos segundos explota el barril de pólvora de un tiro, y uno que alcanza otra explosión.
     *  - Lo roto vuelve al otro día (lo reponen).
     */
    cosas: {
      medidas: { pila: { r: 8, alto: 17 }, bebedero: { r: 13, alto: 8 } },
      agua: { fuga: 0.04, charco: { crece: 2, max: 11 } },
      polvora: { demora: 0.35, cadena: 0.2 },
    },
    /**
     * 🚶 LA GENTE VIVA (2026-12-02, etapa 2) *(Santi: "los civiles y la gente que pasa por la calle debería sentirse más
     * viva y reaccionar a disparos, a choques con mi caballo")*, en metros y segundos (world/vecinos.js):
     *  - `oyen`: a cuántos metros les llega un tiro tuyo (o una explosión, el doble). Más cerca que `agacha`, se tiran al
     *    suelo `agachados` segundos antes de correr. Después corren a su casa a `corre` veces su paso y se meten; salen
     *    cuando pasaron `vuelven` segundos sin tiros.
     *  - `arma`: con el arma en la mano a menos de esos metros, se paran y te miran; si les apuntas (la mira a menos de
     *    `apuntado` metros de ellos), corren.
     *  - `caballo`: a caballo, a menos de `choca` metros: al galope los tiras (`golpe` de vida, `caido` segundos en el
     *    suelo; después corren) y es falta; al trote, se apartan de un salto `salto` metros. Al galope se apartan solos
     *    si te ven venir a menos de `esquiva`.
     *  - `ven`: a cuántos metros vio lo que hiciste un vecino. El que vio un crimen o una falta corre a la oficina del
     *    sheriff a `corre`; si llega, avisa (si lo matas antes, no).
     *  - `vida`: 100, como todos *(memoria: vida igual que en el tren)*; no tienen arma: un tiro los mata.
     *  - 🙌 `robo` (2026-12-02) *(Santi: "al apuntarle directamente a un civil, este levante las manos y podás robarle")*:
     *    si le apuntas a menos de `manos` metros, levanta las manos y se queda quieto (los de alrededor corren). Mientras
     *    la mira siga a menos de `sigue` metros de él y tú a menos de `lejos`, no se mueve; si no, a los `suelta` segundos
     *    sale corriendo (si le robaste, a la oficina del sheriff). A pie y a menos de `alcance` metros, [E] le roba lo que
     *    lleva (`plata`, en dólares, según quién es; una vez por día), y es un crimen: `recompensa` y `fama` cuando la ley
     *    se entere, `honor` en el acto. Otra vez [E], el culatazo: queda desmayado `culatazo.dura` segundos y al despertar
     *    se va a su casa sin contar nada (si otro lo vio, ése sí cuenta). Los jinetes de paso, uno de cada `saca`, no
     *    levantan las manos: sacan el revólver y pelean como un alguacil a pie (world/ley.js, `pistolero`).
     */
    /**
     * 🐎 LOS JINETES DE PASO (etapa 2): de día, cada `cada` segundos (si hay menos de `max`), llega uno a caballo por
     * una punta de la calle (al trote, `trote` unidades por segundo), ata el caballo en el palenque más cerca de adonde
     * va (`destinos`), entra, se queda `adentro` segundos y se va. Con tiros: el montado se va al galope (`galope`); el
     * de a pie corre a su caballo. Los caballos atados a menos de `espanta` metros de un tiro se sueltan con chance
     * `suelta` y se van solos al galope (el dueño, después, se va caminando).
     *  - `descarga`: el de la carreta del almacén, de mañana: va y viene con un cajón al hombro (`vel`, unidades por
     *    segundo; `carreta` y `puesto`, en el plano).
     */
    jinetes: { cada: [30, 70], max: 2, trote: 55, galope: 142, adentro: [25, 60], destinos: ['cantina', 'armeria', 'establo', 'almacen'],
      espanta: 30, suelta: 0.6, descarga: { vel: 14, carreta: [306, 231], puesto: [331, 213] } },
    gente: { oyen: 45, agacha: 10, agachados: [1.5, 3], corre: 2.6, vuelven: 45, arma: 6, apuntado: 1.6,
      caballo: { choca: 1.1, golpe: 35, caido: 3, salto: 1.6, esquiva: 7 }, ven: 30, vida: 100,
      robo: { manos: 8, sigue: 2.5, lejos: 12, suelta: 2, alcance: 2.2, asusta: 15, recompensa: 10, fama: 1, honor: -8,
        plata: { vecino: [3, 15], tendera: [10, 30], jinete: [12, 35] }, culatazo: { dura: 90, honor: -3 }, saca: 0.25 },
      /**
       * 🔫 LOS DE LA CANTINA QUE PELEAN (2026-12-03; quién, en data/adentro.js). Con un tiro adentro —o un robo, o un
       * muerto— y tú en la sala, los que se animan sacan el arma: `saca` segundos con el arma en la mano, todavía baja
       * (la seña: se ve venir), y después pelean como un alguacil a pie, con 100 de vida y el daño por zonas, pero con
       * `punteria` veces peor puntería y sin salir a buscarte. Si sales de la sala y no vuelves en `olvidan` segundos,
       * lo dejan. El cantinero (`barra`): agachado detrás de la barra mientras le apuntas; si no, se levanta, apunta
       * `apunta` segundos y tira los dos caños seguidos; se agacha, recarga, espera `espera` y otra vez. Si le apuntas
       * antes del primer tiro, se vuelve a agachar. Muerto uno que te tiraba *(Santi eligió: "como combatiente")*:
       * `muerte` (honor siempre; la recompensa y la fama, sólo si alguien lo vio).
       */
      // 🔁 (Juez: `punteria` 1,6 → 2,6 y `escalon`: con fama 0 te sacaban 140 a 170 de daño en 10 s; ahora se parece a
      // un tiroteo con civiles asustados.) `provocar`: tu primer tiro en una sala con gente *(Santi eligió: "el primer
      // tiro es un crimen")* —no cuenta si en los últimos `calma` segundos ya había tiros—.
      armados: { activa: true, saca: [0.6, 1.1], escalon: 0.5, punteria: 2.6, olvidan: 8,
        provocar: { honor: -10, recompensa: 50, fama: 3, calma: 3 },
        barra: { apunta: 0.55, espera: [0.9, 1.8], agacha: 0.6, arribaMax: 2.5 },
        muerte: { honor: -5, recompensa: 15, fama: 3 } } },
  },

  /** Las cosas del suelo: piedras, matas, cactus (como la huida), por celda, siempre las mismas en el mismo lugar. */
  obstaculos: { celda: 170, max: 2, lejosDeLugares: 420, lejosDeVias: 60, lejosDeRelieve: 120,
    /**
     * 🛡️ (2026-11-28, Santi: "añadiría más cosas para cubrirse: troncos caídos, algarrobo y rocas rojas más grandes".)
     * `pesos`: cuánto sale cada tipo (de cada 100, más o menos). Los algarrobos, `algarroboAgua` veces más donde el
     * suelo es verde (cerca del agua). El mojón —la roca roja grande de la huida— va solo en su celda.
     */
    lejosDeCampamentos: 220,
    pesos: { roca: 24, arbusto: 24, cactus: 16, tronco: 12, algarrobo: 7, mojon: 3 }, algarroboAgua: 3 },
  /**
   * 🛡️ LA COBERTURA BAJA (2026-11-28), como la barra de primera clase del tren (CONFIG.coberturaBaja), en unidades del
   * campo: si hay una a menos de `pegado` delante de los pies, la bala que va a las piernas pega en ella; agachado y a
   * menos de `pegadoEntero`, no le pega ninguna. (En el tren son 16 y 8 unidades de allá: 1,36 m y 0,68 m.)
   */
  coberturaBaja: { pegado: 17, pegadoEntero: 9 },
  /**
   * 🛡️ CUBRIRSE CON [SHIFT], COMO EN EL TREN (2026-11-30, Santi: "no existe el shift para las coberturas"). A pie, al
   * lado de una piedra, un tronco, un cajón, un barril, una carpa o una carreta (a menos de `alcance` metros de su
   * borde), [SHIFT] te pega agachado detrás. Los que tiran desde detrás de eso —dentro de `cubre` radianes de cada lado
   * de la línea que va de ti a la cosa— no te ven ni te pegan: la bala queda ahí. Los que te rodean, sí. Clic derecho, te
   * asomas: ahí te ven y te pegan, pero podés tirar (sin asomarte, no). Alejándote más de `alcance`, o [SHIFT], salís.
   * `marca`: segundos que dura la marca roja en el borde de la pantalla del lado de donde te tiraron, si no se los ve.
   */
  cubrirse: { alcance: 1.2, cubre: 1.2, marca: 1.0 },

  /**
   * 🧨 LA DINAMITA EN EL CAMPO (2026-11-28; world/dinamitaCampo.js). Lo del tren (data/explosives.js) pasado a metros:
   * allá 1 unidad son 8,5 cm y acá 8; la gente mide lo mismo en los dos.
   *  - `lleva`: con cuántos cartuchos salís (como en el tren, `CONFIG.player.dynamite`); `max`: cuántos entran.
   *  - `mecha`: segundos desde que la encendés. `alcance`: hasta dónde llega (≈ 8,8 m). `velocidad`: del vuelo.
   *  - `mata` (3,4 m) y `lastima` (5,8 m): a menos de `mata`, 100 —muerto—; hasta `lastima`, de `borde[0]` a
   *    `borde[1]` según lo lejos. Una cobertura normal en el medio te salva siempre; una baja, si estás agachado
   *    pegado a ella. Vale igual para James (memoria: lo que golpea vale igual para todos).
   *  - `rebote`: cuánto antes de la cobertura normal queda la que chocó. `mano` / `manoMontado`: de qué alto sale.
   *  - `arco`: el alto del vuelo (`minimo` más `alto` por cada unidad de largo; a caballo, `montado` más).
   *  - `humo`: su `radio` (tapa lo que mata), cuánto `sube` la copa, en cuánto se `infla`, cuánto `dura`, en cuánto
   *    se `desarma` al final (se le van sacando cuadraditos) y cuánto se ve el `fuego` en los pliegues al principio. `destello`: lo que dura
   *    la estrella de fuego de antes del humo.
   */
  // (🧨 `rompe`: a cuánto rompe carpas, barriles, cajas y carretas —unidades, más el medio ancho de cada cosa—;
  // `pierde`: la parte de la carga de una carreta que se pierde al volarla; `restos`: los pedazos tirados duran `dura`
  // segundos y se desvanecen los últimos `desvanece`.)
  dinamita: { activa: true, rompe: 30, pierde: 0.5, restos: { dura: 30, desvanece: 3 }, lleva: 2, max: 3, mecha: 3.0, alcance: 110, velocidad: 190, mata: 42, lastima: 72, borde: [60, 20],
    // (🧱 `rebotePared`: contra una pared del pueblo rebota más lejos que contra una piedra —unidades—.)
    rebote: 6, rebotePared: 14, mano: 12, manoMontado: 22, arco: { alto: 0.3, minimo: 8, montado: 10 },
    humo: { radio: 50, sube: 22, infla: 0.3, desarma: 1.0, dura: 2.8, fuego: 0.35 }, destello: 0.15,
    /**
     * 🏃 HUIR DEL CARTUCHO (2026-12-04, world/huida.js; *Santi: "seguí con lo de huír del cartucho"*). Igual para todos.
     *  - `reaccion`: segundos hasta darse cuenta, por clase de gente (sorteado entre los dos); `sentado`, más.
     *    Con tu cartucho *(Santi: "que el tiempo de reacción sea lo que decida si va a matar o no")*: `vio` —te vio
     *    prenderlo de pie, a menos de `vePrender` metros: lo esperaba— le resta; `noVio` le suma; `ocupado` —apuntando
     *    o en medio de una ráfaga— le suma. Nunca menos de `minimo`.
     *  - `corre`: metros por segundo escapando, todos. `margen`: segundos que quiere de sobra al llegar; un lugar al
     *    que no llega antes de la mecha no sirve. `alPiso`: con menos mecha que esto, al piso donde esté.
     *  - `ve`: metros de más (sobre lo que lastima) a los que un cartucho ya le preocupa; `sale`: mientras escapa,
     *    hasta dónde lo sigue preocupando; `mismo`: metros dentro de los que es el mismo cartucho.
     *  - `anillos`: a cuántas veces lo que lastima prueba lugares. `holgura`: ningún tramo pasa más cerca del cartucho
     *    que esta parte de donde está. `muestra` / `arranque`: cada cuántas unidades mira si el tramo se pisa, y desde
     *    dónde. `notas`: cómo elige —detrás de pared, fuera del alcance, cuánto le pesa lo que camina—.
     *  - `dePie`: más lejos que esto (metros), espera de pie mirándolo; más cerca, agachado y de espaldas.
     *  - `manoAsusta`: metros a los que el cartucho prendido en una mano asusta a los civiles (alcance de un tiro
     *    más lo que lastima): no escapan de un punto, corren a su casa. Los que pelean no le escapan: te tiran.
     */
    huida: { reaccion: { ley: [0.35, 0.55], bandido: [0.4, 0.6], escopetero: [0.45, 0.7], cantinero: [0.5, 0.8], civil: [0.7, 1.2], sentado: 0.4,
        vio: -0.3, noVio: 0.4, ocupado: 0.6, minimo: 0.1 }, vePrender: 30,
      corre: 4.5, margen: 0.3, alPiso: 0.5, ve: 1, sale: 2, mismo: 0.5, anillos: [1.35, 1.17, 0.8, 0.6], holgura: 0.85, muestra: 3, arranque: 5,
      notas: { pared: 2000, fuera: 1000, largo: 0.1, largoFuera: 0.3 }, dePie: 10, manoAsusta: 14.5 } },

  /**
   * 🔫 LA RECARGA, BALA POR BALA (2026-11-29, Santi: "que el jugador tenga que recargar bala por bala, no algo dificil
   * sino que apriete varias veces R, pero cada arma tiene su tiempo para meter una bala, esto añade tensión al tiroteo y
   * la desición de cuantas balas cargo antes de salir de mi cobertura"). Cada [R] mete una bala; las que apretás
   * mientras mete una quedan en fila. Disparar corta la fila (la que está entrando termina). Sin balas, el clic hace
   * clic y no recarga solo (Santi: "El click vacío no recarga solo").
   * Segundos por bala. El orden lo eligió Santi: "el Colt sea el arma más lenta de recargar, después viene el Winchester
   * de cerca, y después hay un buen salto a la escopeta de doble caño y el arma más veloz para meter una bala es el
   * Smith And Wesson". Sólo en el campo: el asalto y la huida siguen con su recarga de antes (`reloadTime`).
   */
  recarga: { porBala: { colt: 0.7, winchester: 0.6, escopeta: 0.35, smith: 0.25 }, otra: 0.5 },

  /**
   * 🌵 EL SUELO EN MANCHONES (etapa 1 del campo con vida, 2026-11-24): las matas no van parejas por todos lados, como en
   * el galope, sino juntas en zonas, con mucha arena lisa entre una y otra; y más cerca del agua. De lejos el campo se
   * veía apretado; así se ve vacío, y lo que hay se nota. Ver `verdor` en world/campoRelieve.js.
   *  - `escala`: el tamaño de las zonas (unidades del mundo, sin achatar): una con matas, otra de arena lisa.
   *  - `desde` / `hasta`: con el ruido de las zonas debajo de `desde`, arena lisa; arriba de `hasta`, lo más tupido.
   *  - `tupido`: lo más tupido, como parte de los manchones del galope (1 = igual que el galope).
   *  - `agua`: cerca de ríos y arroyos, hasta `suma` más de tupido, a menos de `lejos`.
   *  - `sueltas`: las matitas sueltas en la arena lisa, como parte de las del galope.
   *  - `piedras`: de las piedras, matas y cactus que chocan, cuántos quedan en la arena lisa (en lo tupido, todos).
   *  - `textura`: la textura de la arena, con letras (g grano, m manchas, d detalles): ver `pintarTextura` en
   *    world/estiloNuevo/suelo.js. *(Santi eligió las tres juntas, comparadas con cada una sola.)*
   */
  suelo: { escala: 1400, desde: 0.42, hasta: 0.68, tupido: 1.5, agua: { lejos: 650, suma: 0.9 }, sueltas: 0.5, piedras: 0.3, textura: 'gmd' },

  /**
   * 📡 LAS SEÑALES DE LEJOS (etapa 2 del campo con vida; world/senales.js): lo que se ve antes de llegar y tira al
   * jugador para un lado. Detrás de cada una hay algo.
   *  - `humo`: las chimeneas de los pueblos, la granja y el puesto (de día; a la mañana más que a la tarde), la fogata
   *    de tu campamento y el humo negro de la mina. Los Rennick no humean: están escondidos. Cada `cada` segundos sale
   *    una bocanada que vive `vida` segundos, sube `sube` por segundo, el viento la lleva `viento` por segundo y crece
   *    de `radio[0]` a `radio[1]`. De noche no se ve el humo: se ve el `brillo` de las fogatas y las ventanas.
   *  - `remolinos`: los de polvo, de día, en la arena lisa (`verdorMax`). El tiempo va en tramos de `tramo` segundos y
   *    el campo en celdas de `celda`: en cada celda y tramo, con suerte `chance`, nace uno que dura `dura` segundos.
   *  - `buitres`: dan vueltas sobre lo muerto. Sobre los `restos` (puestos a mano, cada uno con su porqué) y sobre los
   *    animales que cazás, a los `llegan` segundos de caer. Sólo de día.
   */
  senales: {
    activa: true,
    // (🔁 Vivía 15 s: la columna llegaba a 10 m y de lejos no se veía; el humo de verdad sube mucho más.)
    humo: { cada: 0.6, vida: 36, sube: 8, viento: 3.2, radio: [4, 26], espeso: 1.3, chimeneas: { manana: 1, tarde: 0.7 } },
    brillo: { fogata: 30, ventana: 9 },
    remolinos: { tramo: 40, celda: 1000, chance: 0.4, dura: 24, alto: 90, anda: 10, verdorMax: 0.3 },
    buitres: { llegan: 20, radio: [30, 46], alto: 80, vuelta: 0.5 },
    /** En puntos del plano (data/plano.js). Huesos dibujados con figuras básicas, mientras. */
    restos: [
      { x: 210, y: 166, que: 'res' },      // una res de la granja que no llegó al agua, al lado del Arroyo del Muerto
      { x: 190, y: 142, que: 'buey' },     // el buey de una carreta, que lo dejaron en el Camino de las Carretas
      { x: 20, y: 84, que: 'caballo' },    // un caballo reventado al borde del malpaís: alguien quiso cruzarlo
      { x: 320, y: 160, que: 'berrendo' }, // uno que mató el puma, en las Lomas del Bravo
    ],
  },

  /**
   * ⛰️ EL RELIEVE (world/campoRelieve.js; dónde está cada cosa, en data/plano.js). Unidades del mundo: una persona mide
   * unas 20 (1 ≈ 8,5 cm).
   */
  relieve: {
    /**
     * Lo alto que se ve cada cosa (la tapa corrida hacia arriba). Más bajo que de verdad (una meseta de 20 m serían 235,
     * casi la pantalla entera): con estos se ve la barranca y todavía se ve qué hay detrás.
     */
    alto: { meseta: 80, cerro: 120, sierra: 200, malpais: 45 },
    // 🔁 (Arriba de lo alto la lupa se aleja: ahora con la de lejos de `lupa`, no con una propia de 3.)
    /** Cuánto se tarda en subir o bajar por un sendero (segundos), y qué tan ancho es (de verdad). */
    subidaTarda: 0.8, subidaAncho: 140,
    /**
     * Qué tan ancho es un arroyo y un camino de carretas (de verdad). Los ríos, con su ancho del plano por esto.
     * 🔁 Los caminos ya no llevan huellas: lisos *(Santi: "a los caminos no les pongas los huecos de las carretas")*.
     */
    anchoArroyo: 90, anchoCamino: 40, rio: 0.35,
    /** Qué tan ancho es el vado, de cada lado. */
    vadoAncho: 160,
    /** Cuánto frena cada suelo (por la velocidad), y cuánto ayuda el camino al trote. */
    lento: { lomas: 0.7, arroyo: 0.85, vado: 0.45 },
    camino: 1.25,
    /** En las lomas el galope cansa más. */
    galopeLomas: 1.6,
  },

  /**
   * 🏚️ LOS LUGARES NUEVOS. 🔁 Desde el 2026-11-24 dónde está cada uno sale de data/plano.js (y todo lo de acá, en
   * medidas de ese papel: 384×216); acá quedan los nombres y lo que no es un lugar.
   */
  granja: { x: 140, y: 90, nombre: 'La granja de los Hale' },
  /**
   * 🐺 EL CAMPAMENTO DE LOS RENNICK: escondido. No está en el mapa hasta que lo encontrás. Sin pistas, es una aguja en
   * el desierto; con la pista de la granja sabés la zona; las huellas te llevan.
   */
  rennick: { x: 214, y: 176, seVeDesde: 520 },
  /** La pista de la granja: un círculo en el mapa (centro y radio, en el papel) donde puede estar. */
  pistaRennick: { x: 205, y: 168, radio: 26 },
  /** Las huellas: de la granja hacia el sur, hasta el campamento (papel). Se ven de cerca. */
  huellas: { puntos: [[146, 98], [160, 116], [176, 134], [192, 152], [206, 168], [214, 176]], cada: 26, seVenDesde: 260 },
  /**
   * 👣 LAS HUELLAS DE TODOS (etapa 3 del pueblo; world/marcas.js) *(Santi aprobó: "huellas de todos (pisadas, herraduras,
   * surcos); en el pueblo tu rastro se mezcla y se pierde")*. En metros y en partes del día:
   *  - `cerca`: sólo deja marcas lo que anda a menos de esto de ti. `seVen`: de cuán lejos se ven (como las tuyas,
   *    `ley.huellas.seVen`). `salto`: más que esto de una vez (entró a una casa, un viaje) no deja marcas en el medio.
   *  - Cada tipo: `cada` cuántos metros una marca (como las tuyas, `ley.huellas.dibujo`) y cuántas partes del día
   *    `dura`. `surco.trocha`: de la rueda al medio de la carreta, en unidades.
   *  - `siembra`: las calles del pueblo ya pisadas al llegar: cuántos `rastros`, de cuántos `pasos`, de qué `tipos`, y la
   *    parte que va a la calle `principal`.
   * (Mío: duran poco —una parte la gente, dos los caballos, un día las carretas—: el pueblo se vuelve a pisar solo.)
   */
  // (🔁 Al principio, una marca cada 2 m como las tuyas: de a una, sueltas, no se leían como rastros. Ahora, cada paso.)
  marcas: { activa: true, cerca: 120, seVen: 20, salto: 6, max: 6000,
    bota: { cada: 0.8, dura: 1 }, herradura: { cada: 1.2, dura: 2 }, surco: { cada: 2, dura: 4, trocha: 8 }, pezuna: { cada: 0.8, dura: 2 },
    siembra: { rastros: 70, pasos: [10, 40], tipos: [['bota', 0.55], ['herradura', 0.35], ['surco', 0.1]], principal: 0.7 } },

  /**
   * 🦌 LA CAZA (etapa 3 del campo con vida; world/fauna.js). 🔁 Antes era un solo rebaño de berrendos en un lugar fijo.
   * *(Santi, 2026-11-24: "voy con tus recomendaciones pero haría que el berrendo sea considerablemente el más rápido…
   * y le agregaría algo especial que valga la pena cazarlo. También agregaría el zorro rojo, pelaje muy caro. A diferencia
   * del coyote, es que el coyote molesta. Y agregaría un animal argentino: el guanaco, que sea más raro… y que su cuero
   * sea el más caro")*.
   *
   * DÓNDE: el campo va en celdas de `celda`; cada día, cada celda cerca de ti tira su suerte según su zona (`zonas`:
   * el llano, las lomas, cerca del agua) y puede tener un grupo. Lo que cazas no vuelve hasta el día siguiente; lo que
   * dejas muerto, al otro día ya no está (se lo comieron). El zorro, sólo de noche y a la madrugada, en cualquier zona.
   * El guanaco no sale por suerte: hay UNA tropilla (`guanacos`), la de un estanciero que la trajo del sur y se le
   * escapó; vive en las Lomas del Oeste y cada uno que cazas tarda `guanacos.nace` días en volver.
   *
   * CÓMO: cada animal te nota por la vista (`vista`) o por el oído (`oido`), las distancias de cada uno, según cómo
   * vas (`sentidos`); primero se pone alerta y después huye, a `vel` veces el galope del Criollo. El berrendo, el más rápido por lejos (88 km/h de verdad; el caballo, 65-70): no se lo alcanza. Pero es
   * curioso (`curiosidad`): si te quedas quieto un rato, se acerca a mirarte. El coyote molesta: va a lo que dejas
   * muerto (`coyote.llega` s después), se lo come en `coyote.come` s y, mientras anda cerca, espanta a los demás.
   *
   * QUÉ DA: `carne` (porciones; la banda come 4 por día y dura COMIDA.caza.desierto.dura días), `cuero` (lo que paga
   * el almacén) y el berrendo, sus cuernos (`trofeo`). Carnear lleva `carnear` segundos quieto, y mientras tanto
   * el día corre `rapidezCarnear` veces más rápido (un venado, una hora larga). El caballo carga `carga`.
   * El tiro (pegue o no) espanta todo lo que haya a `espantaTiro`. Cada uno aguanta `aguante` (ver `tiros`).
   */
  /**
   * 🚶 A PIE ([F] para bajarte, frenado): `trota` y `agachado` las velocidades del tren (CONFIG.player); `subir`: a
   * cuánto del caballo se puede volver a subir; `bajarHasta`: hasta qué velocidad del caballo te podés bajar;
   * `enArbusto`: la velocidad metido en un arbusto *(Santi: "en los arbustos te metes casi adentro")*.
   */
  aPie: { trota: 78, agachado: 40, subir: 30, bajarHasta: 20, bajaAdelante: 6, enArbusto: 0.6 },
  /**
   * 🐎 SILBARLE AL CABALLO CON [H] (2026-11-30, Santi: "al tocar alguna tecla puedas silbarle al caballo que venga";
   * "el caballo te puede escuchar a unas tres pantallas grandes (de poco zoom)"; "que el silbido sea un área pequeña, no
   * algo exacto. El caballo siempre va a dónde se silbó, si el jugador se mueve el caballo no lo persigue").
   * A pie: si tu caballo está a menos de `oye` metros (tres pantallas alejadas, de 77 m), viene al trote a un lugar
   * libre al azar a menos de `zona` metros de donde silbaste, y ahí se queda. Si no encuentra por dónde pasar durante
   * `trabado` segundos, se para donde está. Los bandidos a menos de `bandidos` metros lo oyen (como un galope): les sube
   * la sospecha `sospecha` de golpe y se dan vuelta a mirar.
   */
  // (🔁 Iba derecho y, con un cerro en el medio, daba vueltas contra él: ahora busca el camino antes de salir, en una
  // grilla de `casilla` metros, mirando hasta `busca` casillas; si no hay, no sale. `trabado`: segundos sin acercarse
  // al próximo punto del camino y se para. `porCuadro`: milisegundos que busca en cada cuadro —buscar todo de una trababa
  // el juego hasta casi un segundo—.)
  silbido: { oye: 230, zona: 4, trabado: 3, bandidos: 40, sospecha: 0.5, casilla: 2.5, busca: 40000, porCuadro: 6 },
  /** 🆕 Apuntar (clic derecho): cuánto tarda en sacar el arma y en guardarla, y cuánto queda arriba después de un tiro (s). */
  apuntar: { saca: 0.25, guarda: 0.4, queda: 1.5 },
  /**
   * 🪨 LAS PIEDRAS PARAN LAS BALAS (scenes/campoScene.js, `piedraEnElTiro`) *(Santi, 2026-11-26: "arreglá que las lonas y
   * piedras paren las balas")*: la bala se queda donde cruza el dibujo de la roca (no su sombra). Así, agachado detrás de
   * una te cubre entero; parado, el pecho asoma por encima y te pueden pegar (y tú a él). Montado (o sentado en un
   * pescante) el arma va más alta y la bala pasa por encima, salvo cerca de adonde iba, donde ya bajó: `altoPasa` es la
   * parte del tiro (desde el que tira) en que todavía va por encima.
   */
  balaEnPiedra: { altoPasa: 0.6 },
  /**
   * 🛞 LAS CARRETAS (etapa 4 del campo con vida, paso 1; world/carretas.js) *(Santi, 2026-11-25: "pondría varios tipos de
   * carretas… vamos de menos a más"; "arrancá por el 1")*. Andan por los caminos del plano, por su derecha
   * (`porLaDerecha`, unidades del medio del camino), y antes que ellas se ve su polvo.
   *  - `caminos`: por cuál anda cada una. Cada día, para cada sentido, con suerte `chance` parte una a la mañana (en la
   *    primera `saleHasta` de la mañana) de una punta; `tipos`, cuántas de cada clase (el dibujo, por ahora, es uno
   *    solo: la de carga). Anda sólo con luz; de noche queda parada donde está y sigue al otro día.
   *  - `vel`: las dos velocidades, en galopes del Criollo *(Santi, 2026-11-25: "las velocidades deberían concordar con el
   *    movimiento de los caballos"; eligió la A, "por ahora solo con A")*. `paso` (≈ 6,5 km/h, la de siempre; los
   *    caballos irán con la animación del caballo gris caminando) y `rapida`, asustada (≈ 25 km/h, con el galope del
   *    Criollo): más que tu trote (0,55), menos que tu galope, así la alcanzas sólo gastando aguante. Las patas, cuando
   *    estén los caballos de tiro, a la velocidad de cada una, para que no patinen.
   *  - `huella`: lo que ocupa, en metros desde el medio de los ejes (`atras`, `adelante` hasta el pescante, `ancho`
   *    de cada lado); si hay alguien a menos de `paraA` metros adelante, se para y espera.
   *  - `vueltaRueda`: lo que avanza en una vuelta de 8 cuadros de las ruedas (la de atrás gira un rayo: 0,68 m × 2π / 8).
   *  - `polvo`: cada `cada` segundos de andar, una bocanada detrás (`atras` metros), que vive `vida` segundos, sube
   *    `sube` por segundo, el viento la corre `viento` por segundo y crece de `radio[0]` a `radio[1]`. Es lo que se ve de lejos.
   */
  carretas: {
    activa: true,
    caminos: {
      // (🔁 2026-11-26: y la diligencia, paso 2B parte 3: por acá, que no tiene tren, pasa la del correo.)
      'Camino de las Carretas': { chance: 0.6, tipos: { carga: 2, colono: 1, diligencia: 1 } },
      'Camino Real': { chance: 0.4, tipos: { carga: 1, mina: 1 } },
      'Camino de la Granja': { chance: 0.25, tipos: { colono: 1 } },
      // (El Camino del Fuerte, del ejército: cuando esté la ley que patrulla, etapa 6.)
    },
    saleHasta: 0.6,
    // (🔁 `rapidaDe`: asustadas, las pesadas van al trote —con mineral o mercadería, mulas o bueyes, no galopan—; la
    // diligencia, liviana, con `rapida`. Revisión: todas iban a 25 km/h.)
    // (🔁 2026-11-27: `acelera` y `frena`, cuánto cambia el ritmo por segundo —1 es el paso—: antes cambiaba de golpe y
    // daba tirones. Al paso frena en un cuarto de segundo; la diligencia apurada, en uno.)
    vel: { paso: 0.16, rapida: 0.6, rapidaDe: { carga: 0.3, mina: 0.3, colono: 0.3 }, acelera: 1.5, frena: 4 },
    // (🔁 2026-11-27: cuándo se dibuja contada desde la cámara —ver `desdeDonde` en world/carretas.js—: con la diferencia
    // entre su velocidad y la tuya por debajo de `pegadaEntra` de la suya; vuelve al suelo por encima de `pegadaSale`.)
    pegadaEntra: 0.3, pegadaSale: 0.5,
    /**
     * 🐎 EL SUSTO: apura a los caballos (`vel.rapida`) si un jinete viene al galope hacia ella a menos de `ve` metros, o
     * si suena un tiro a menos de `oye` metros. Sigue rápida `dura` segundos desde el último susto. (Cuando la manejes
     * tú, paso 3, son las mismas dos.)
     */
    susto: { ve: 45, oye: 90, dura: 20 },
    /**
     * 🔫 ASALTARLA (paso 2, world/asaltoCarreta.js) *(Santi, 2026-11-25: "arrancá con tus numeros y los guardias para el
     * 2B")*. Los números son los míos, para probar.
     *  - `frena`: se le apunta al conductor (con la mira a menos de `conductor.mira` metros de su pecho) desde menos de
     *    `metros`, durante `apuntar` segundos, y frena. La tienes mientras le apuntas o estás a menos de `cerca` metros;
     *    si no, a los `suelta` segundos sigue su camino (y apura a los caballos).
     *  - `usarA`: a cuántos metros se le habla con [E].
     *  - `conductor`: dónde va sentado (`adelante` del medio de los ejes, `alto` del suelo), dónde tiene el pecho (`pecho`,
     *    sobre el asiento), el tamaño que alcanza la bala (`radio`) y, muerto, a cuánto del medio queda tirado (`caido`).
     *    Yendo hacia el fondo la lona lo tapa: se frena apuntándole a la carreta (a `lonaMira` del medio de la lona, que
     *    está `lona` arriba del suelo).
     *    Todo en metros.
     *  - `botin`: lo de cada tipo. `plata` del conductor; la de colonos lleva `comida` (porciones para la despensa), la de
     *    carga `bultos` de mercadería que vale `valor` cada uno en el perista. (La de la mina, por ahora como la de carga:
     *    sus guardias son el paso 2B.)
     *  - `bultosMax` y `comidaMax`: lo que carga el caballo.
     *  - `cuentas`: con un testigo vivo (el conductor, o alguien de otra carreta a menos de `testigoA` metros), robarla
     *    suma `recompensa` y la `fama` de su tipo. Matar al conductor: `matar.honor` siempre; con testigo, además
     *    `matar.recompensa` y `matar.fama` (un civil, como en el tren). Sin testigos, ni recompensa ni fama: nadie sabe
     *    que fue el Cuervo.
     */
    asalto: {
      activa: true,
      // (🔁 `sueltaRendido`: la que se rindió porque mataste a sus guardias —quizás de lejos— te espera más.)
      // (🔁 2026-11-26, revisión con jueces, por Santi: "el conductor solo me hace caso cuando le apunto desde arriba del
      // caballo". A pie no se puede ir al paso de la carreta: el mouse queda quieto, ella sigue, y la mira se le salía del
      // pecho antes de 1,5 s; y cada vez que se salía, la cuenta bajaba y se borraba. Ahora vale apuntarle a la carreta
      // entera —`conductor.carreta`—, alcanza `apuntar` 1 s, salirse un momento sólo la baja a la mitad y se borra
      // recién a los `perdona` segundos sin apuntarle. `suelta` era 5: a los `aviso` segundos te avisa que se va.)
      frena: { metros: 25, apuntar: 1.0, perdona: 0.6, cerca: 8, suelta: 8, aviso: 2, sueltaRendido: 12 },
      usarA: 5,
      // (🔁 Lo que se tarda en tomar la plata, la carga o lo de los pasajeros, con el mundo andando: antes era al
      // instante, con el menú abierto y los tiros parados en el aire.)
      tomar: 1.5,
      // (🔁 `pecho` era 0,6: el punto caía en el regazo, lejos de la cabeza. `mira` era 1,2. `carreta`: el óvalo alrededor
      // de la carreta donde también vale apuntar —a `alto` metros del suelo, de `radio` metros, `aplasta` más alto que
      // ancho—.)
      conductor: { adelante: 1.7, alto: 1.1, pecho: 0.95, radio: 0.45, mira: 1.8, caido: 1.8, lona: 2.0, lonaMira: 2.2, bajado: 1.6, pechoDePie: 1.25,
        carreta: { alto: 1.3, radio: 3.0, aplasta: 1.3 },
        // (El pescante de la diligencia, más alto y más atrás que el de las carretas.)
        de: { diligencia: { adelante: 1.42, alto: 1.97, bajado: 2.3 } } },
      botin: {
        colono: { plata: [10, 25], comida: 2 },
        carga: { plata: [20, 40], bultos: 2, valor: [30, 40] },
        // (🔁 2026-11-26, Santi: "voy con tus recomendaciones": de ida a la mina lleva la paga de los mineros en un cofre
        // que se fuerza en `cofre.forzar` segundos; de vuelta, mineral, que no te puedes llevar: sólo la plata del conductor.)
        // (🔁 Revisión: el cofre era [150, 250]: con tres Winchester pagaba menos que la diligencia. Y la de vuelta, que tiene
        // el mismo escopetero y un jinete, daba sólo la plata del conductor: ahora lleva una muestra de mineral que se
        // vende al perista —`minaVuelta`—.)
        mina: { plata: [20, 40], cofre: [250, 350] },
        // (🔁 2026-11-27, Santi: "mejor elijamos la C, que no tendremos que dibujar más". La muestra valía [50, 70]: con la
        // plata, ~$90, menos que la de carga y con un Winchester y un jinete. Ahora ~$160. Un cofre de oro pedía dibujo nuevo.)
        minaVuelta: { plata: [20, 40], bultos: 1, valor: [110, 150], mineral: true },
        // (🆕 La diligencia: el cochero, los `pasajeros` —entre los dos números— con `porPasajero` cada uno, y la caja del
        // correo bajo el pescante, que se fuerza como el cofre.)
        // (🔁 La caja era [200, 400]: la diligencia daba ~$410 con un solo guardia, la mejor y la más fácil. Ahora lleva
        // también un jinete de escolta y la caja es más chica.)
        diligencia: { plata: [15, 30], pasajeros: [2, 4], porPasajero: [15, 45], cofre: [120, 250] },
      },
      // (Los pasajeros de la diligencia, bajados en fila detrás del cochero, cada `entre` metros; uno sí y uno no,
      // `afuera` metros más lejos de la diligencia.)
      pasajeros: { entre: 1.5, afuera: 1.0 },
      // (🚶 Terminado el asalto, el conductor y los pasajeros vuelven caminando a `vuelven` m/s: él a su asiento, ellos a
      // la puerta. La carreta los espera. 2026-11-27, Santi: "los pasajeros desaparecen al terminar el asalto".)
      vuelven: 1.4,
      cofre: { forzar: 8 },
      bultosMax: 2, comidaMax: 4,
      // (🔁 Revisión: la recompensa por robar, según lo que vale —era 150 para todas—; y matar a un civil con testigo
      // cuesta más que robar —era 110, menos que robar: matar a todos salía siempre mejor—.)
      // (🔁 Revisión: `testigoA` era 90, el triple de lo que se ve; ahora 60, y avisa. `denuncia`: lo que cuesta que una
      // que se te escapó te denuncie sin que te llevaras nada —antes costaba lo mismo que robarla, y regalaba fama—.)
      cuentas: { testigoA: 60, recompensa: { colono: 30, carga: 60, mina: 120, minaVuelta: 60, diligencia: 150 }, fama: { colono: 2, carga: 3, mina: 8, minaVuelta: 4, diligencia: 20 }, matar: { honor: -25, recompensa: 200, fama: 5 },
        denuncia: { recompensa: 50, fama: 0 } },
    },
    /**
     * 🔫 LOS ESCOPETEROS (paso 2B, parte 1; world/escopeteros.js) *(Santi, 2026-11-26: "propongo que el escopetero pueda
     * bajarse y ser un guardia a pie"; "en las carretas de carga sí quiero un escopetero al lado")*. Números míos.
     *  - `escopetero`: en qué carretas va (`en`), con qué arma (las de los guardias del tren, data/armasGuardia.js: la de
     *    la mina, de la compañía, con Winchester), a cuántos metros a la derecha del medio del pescante (`lado`; el
     *    conductor va a la misma distancia a la izquierda) y a cuántos cae si lo matas sentado (`caido`).
     *  - Se da cuenta si le apuntas a menos de `apuntarA` metros de la carreta desde menos de `ve`, si te acercas a menos
     *    de `cerca` con el arma afuera, si oye un tiro a menos de `oye`, o si la frenas; tarda `reaccion` segundos.
     *  - `alcance`, `apuntar`, `cadencia`: por cuánto se multiplican los del arma (1 = como en el tren). `punteria`: cuánto
     *    se abre su bala, en radianes a cada lado (la escopeta abre su abanico).
     *  - `pie`: bajado, camina a `velocidad` m/s hasta el otro lado de la carreta (una elipse de `largo` por `ancho`
     *    metros desde el medio) y se cubre: agachado entre `escondido` segundos, asomado `asomado`; cada `cambia`
     *    segundos mira si tiene que cambiar de lado.
     *  - `cuerpo`: el pecho, de pie, a `pecho` metros del suelo; la bala lo alcanza a `radio`. `vida`: la suya (como un
     *    guardia del tren: dos balas, a `danio.aGuardia` cada una). `danio.aJames`: lo que te saca cada bala suya (un
     *    perdigón, por el factor de la escopeta), como en el tren.
     *  - `james`: tu vida en el campo (la del tren, 100) y cuánto quedas sin que te vuelvan a pegar (`invulnerable`).
     *    El pecho: a pie `pecho`, agachado `agachado`, montado `montado` metros. Si llega a 0, caes herido y te llevan
     *    preso, como en el tren. Se te cura al volver al campamento.
     *  - `cuentas`: cada escopetero muerto con un testigo vivo (el conductor), `recompensa` y `fama`.
     */
    guardias: {
      activa: true,
      // (🔁 `otra`: algunos llevan otra arma, [arma, de 0 a 1 cuántos]: con escopeta todos, de lejos se les ganaba siempre.)
      escopetero: { en: ['carga', 'mina', 'diligencia'], arma: { carga: 'escopeta', mina: 'winchester', diligencia: 'escopeta' },
        otra: { carga: ['winchester', 0.3], diligencia: ['winchester', 0.35] }, lado: 0.32, caido: 1.6 },
      // (🔁 `oye` era 90: un tiro de caza lejos los echaba a pelear. Más lejos, sólo apura a la carreta: `susto.oye`.)
      ve: 40, apuntarA: 4, cerca: 15, oye: 35, reaccion: 0.8,
      alcance: 1, apuntar: 1, cadencia: 1, punteria: { winchester: 0.05, escopeta: 0.05 },
      // (🔁 2026-11-26, Santi: "la atraviesan, no usan los espacios": a pie anda por un anillo alrededor de la carreta
      // —`largo` y `ancho` metros desde el medio, más que ella—, escondido entre `escondido` segundos y asomado por una
      // punta o `afuera` veces más lejos; tira `rafaga` tiros, o hasta `asomadoMax` segundos, y vuelve a cubrirse.)
      // 🔁 (2026-11-26, revisión con un juez, por Santi: "el escopetero no es bueno, se queda demasiado vulnerable".) Antes
      // caminaba a 2,4 m/s, se asomaba hasta 5 s apuntando desde cero y escondido esperaba [1, 2,2]: quedaba a la vista
      // tres cuartos del tiempo. Ahora apunta mientras está escondido (sabe dónde estás) y al asomarse tira a los
      // `primerTiro` segundos (según su arma), el segundo tras la pausa del arma (`rafagaPausa`), y vuelve a cubrirse
      // (`asomadoMax` 1,6). Se asoma por un punto a menos de `asomaHasta` metros de su reparo si hay (sorteado entre los que
      // hay), y si te quedas quieto más de `flanquea` segundos a menos de `flanqueaA` metros, sale por la otra punta.
      // Herido, se cubre enseguida y espera `herido` segundos más.
      // (🔁 2026-11-27, Santi: "no se oculta detrás de la carreta, recarga enfrente mío, no usa el entorno". `reparo`: la caja
      // de la carreta que lo tapa de verdad —metros atrás y adelante del medio, y a cada lado; sin la lanza—: la línea
      // entre él y tú tiene que pasar por adentro. `roca`: se cubre también detrás de una piedra a menos de `a` metros de
      // la carreta, a `lejos` metros del medio de la piedra; elige lo que menos cuesta: lo que camina, cada metro a la
      // vista `expuesto` veces más, y la piedra `costo` metros de más.)
      pie: { velocidad: 3.6, largo: 2.7, ancho: 1.8, afuera: 1.5, escondido: [0.8, 2.8], rafaga: 2, asomadoMax: 1.6, aparte: 0.7,
        primerTiro: { escopeta: 0.25, winchester: 0.3 }, asomaHasta: 2.0, flanquea: 4, flanqueaA: 15, herido: 1.0,
        // (`acosado`: cada vez que lo sacas de su reparo o lo hieres, la piedra le cuesta esos metros menos —hasta
        // `acosadoMax` veces—; se le pasa uno cada `calma` segundos. 🔁 `acosado` era 3: con el camino contado de verdad,
        // nunca le convenía. 🔁 `lejos` era 1,2: rodeándola, de costado le pasaba por adentro.)
        reparo: { atras: 1.7, adelante: 1.8, ancho: 1.0 }, roca: { a: 12, lejos: 1.5, expuesto: 3, costo: 0, acosado: 5, acosadoMax: 3, calma: 6 } },
      // (🔁 La escopeta llega más lejos en el campo —×1,5: unos 14 m—: si no, entre sus 10 m y los 19 de tu Colt nunca
      // se asomaba, y tú le tirabas tranquilo. De lejos el abanico se abre y entran pocos perdigones.)
      alcancePor: { escopeta: 1.5 },
      // (🔫 Las armas sin `alcance` en data/armasGuardia.js —el revólver: en el tren no hace falta—, hasta acá, en
      // unidades: 19 m, como tu Colt.)
      alcanceSinDato: 240,
      // 🛡️ DEFENDERSE (🔁 2026-11-26, Santi: "puedo estar bastante lejos de la carreta y les puedo disparar de frente
      // porque no se cubren, ni se bajan"; eligió "según dónde estés" y que el conductor se baje y se cubra). Una carreta
      // con guardias, amenazada (oyó tu tiro, le apuntaste o la viste con el arma afuera): si estás adelante —a menos de
      // `adelante` grados de su camino— o le pegaste a ella o a su gente, a los `frena` segundos frena; el escopetero se
      // baja a pelear y el conductor se esconde detrás. Si no, acelera para escaparse. Siguen viaje cuando pasan `calma`
      // segundos sin tiros y estás a más de `suelta` metros. Si no les queda ningún guardia vivo, el conductor se rinde.
      // (🔁 Si le pegas, frena al instante. Y se van también si estás fuera del alcance de sus armas más `margen` metros:
      // antes, entre 10 y 40 m con la escopeta, nadie hacía nada nunca. Parada —le cortaste el camino, o de noche—,
      // se defiende aunque no estés adelante: no puede escapar.)
      // (🔁 `frena` era 1,2: se quedaba sentado al descubierto mientras la carreta frenaba.)
      // (🔁 `margen` era 5: con la escopeta a 14 m, a 19 m ya volvían caminando a sus asientos a la vista y tu Colt los
      // alcanzaba. Con 20, vuelven cuando tus armas ya no llegan: tu Winchester, a 32 m.)
      // (`vuelven`: volviendo a sus asientos, si te acercas a menos de la distancia a la que se fueron, menos estos metros,
      // se dan cuenta y vuelven a cubrirse. 2026-11-27, Santi: "el escopetero se puede engañar mientras vuelve a subir".)
      defensa: { adelante: 50, frena: 0.7, calma: 20, suelta: 40, margen: 20, vuelven: 5 },
      cuerpo: { pecho: 1.25, agachado: 0.8 },
      // 🎯 (🔁 2026-11-26, Santi: "veo como si las balas no le pegaran siempre cuando sí debería") Dónde pega una bala: una
      // columna del tamaño del dibujo (world/cuerpos.js), de `abajo` metros sobre los pies hasta `pie`, `agachado` o
      // `sentado`, con `radio` de cada lado; montado, de `montado[0]` a `montado[1]` metros sobre la silla (negativo:
      // bajo la silla). Vale para todos: conductores, pasajeros, escopeteros, la escolta y tú. Antes, una bolita de 0,45 m
      // alrededor del pecho: al sentado no se le pegaba en la cabeza ni los hombros, y al jinete le quedaba arriba del sombrero.
      columna: { radio: 0.25, abajo: 0.3, pie: 1.55, agachado: 1.25, sentado: 1.2, montado: [-0.3, 0.85] },
      // (💥 100 de vida, y cada bala saca lo del tren según la zona —CONFIG.golpe.danio, `danioEnColumna` en
      // world/cuerpos.js— *(Santi, 2026-11-28: "Todo el mundo debería tener 100 de vida y ser igual al sistema que ya hay
      // en el tren")*. 🔁 Antes `danio: { aJames: 25, aGuardia: 50 }`: 50 fijos por bala a ellos, 25 a ti.)
      vida: 100,
      // (`montado`: el pecho, metros sobre la silla. 🔁 Era 2,1 m sobre el suelo: quedaba arriba del sombrero.)
      // (🩸 `roja`: desde cuánta vida se pone en rojo —el número y la viñeta—. `vineta` *(Santi, 2026-12-04: "cuando el
      // jugador llegue a vida en rojo que se pongan unas viñetas rojas que alerten al jugador")*. 🔁 ("se ve bastante
      // rara, haría una línea pequeña casi de rojo puro y después sí le podés meter el difuminado para que no se pierda
      // tanta pantalla, tampoco lo haría latir tanto, apenas un poco".) En el borde, una línea de `linea` puntos casi
      // roja pura (`lineaAlfa`); hacia adentro se va apagando en `ancho` puntos, más fuerte cuanto menos vida (`alfa`:
      // con `roja` y con 0). Late apenas: `late` es cuánto sube y baja, `latido` veces por segundo.
      // 🩹 `repone` *(Santi, 2026-12-04: "después de esperar un ratito sin que te peguen y sin moverte tanto suba la vida a
      // 30")*: a los `espera` segundos sin que te peguen y quieto —o agachado: hasta `quieto` de velocidad—, la vida sube
      // `porSeg` por segundo hasta `hasta`. Correr o galopar no corta lo que ya subió: vuelve a contar la espera.)
      james: { vida: 100, invulnerable: 0.6, pecho: 1.25, agachado: 0.8, montado: 0.5, caido: 2.5, roja: 25,
        vineta: { linea: 1, lineaAlfa: 0.8, ancho: 9, alfa: [0.3, 0.5], late: 0.12, latido: 1 },
        repone: { hasta: 30, espera: 5, porSeg: 3, quieto: 40 } },
      cuentas: { recompensa: 15, fama: 3 },
      /**
       * 🐎 LA ESCOLTA A CABALLO (paso 2B, parte 2; world/escolta.js). Números míos.
       *  - `en`: cuántos jinetes lleva cada tipo de carreta. `arma`: la de ellos (data/armasGuardia.js).
       *  - Escoltando: `atras` metros detrás de la carreta y `lado` a cada costado. `giro`: lo que dobla el caballo
       *    (radianes por segundo). `velocidad`: la de su caballo, en galopes del Criollo (un poco menos: con uno
       *    bueno te les escapas).
       *  - Peleando: quedan a entre `cerca` y `lejos` metros de ti, corridos `rodea` radianes de costado (te rodean).
       *    `punteria`: cuánto se les abre la bala, quietos o andando. Te sueltan si te alejas más de `sueltan` metros
       *    de la carreta. (Dónde les pega tu bala: `guardias.columna`.)
       */
      // (🔁 `en`, por dibujo o por tipo: la de la mina yendo, con la paga —`minaIda`—, dos; de vuelta, con mineral, uno; la
      // diligencia, uno.)
      escolta: { en: { minaIda: 2, mina: 1, diligencia: 1 }, arma: 'winchester', atras: 5, lado: 2.5, giro: 3, velocidad: 0.95,
        cerca: 10, lejos: 20, sueltan: 120, punteria: { quieto: 0.05, andando: 0.12 },
        // (🔁 Esquivan lo que choca mirando `esquiva` metros adelante. Peleando, cada uno en su ángulo alrededor tuyo: gira
        // `orbita` radianes por segundo, y si otro queda a menos de `separa` radianes se aparta `aparta` por segundo. Antes
        // `rodea`: el punto de llegada corrido de costado, cada uno para su lado; se cruzaban y quedaban encimados.)
        esquiva: 4, orbita: 0.25, separa: 1.6, aparta: 1.2,
        // (🆕 Escoltando, trabado más de 2 s o a más de `lejosDeSuCarreta` metros de ella, y a más de `ocultoA` de ti: vuelve
        // a su puesto, sin que lo veas.)
        lejosDeSuCarreta: 120, ocultoA: 80 },
    },
    // (🔁 Iba 7 a su derecha: con las huellas a la trocha de la carreta, va por el medio, con una rueda en cada huella.)
    porLaDerecha: 0,
    huella: { atras: 1.9, adelante: 2.2, ancho: 1.2, paraA: 7 },
    // 🛞 RODEO (2026-11-26): la que anda esquiva a una carreta parada (asaltada, defendiéndose o sin conductor) en vez de
    // atravesarla: a menos de `largo` metros de ella se abre hasta quedar a `aparte` metros de costado, en `entra` metros.
    // (Apareció probando la defensa: otra diligencia se metió adentro de la que estaba frenada.)
    // (`aparte` 5: la gente bajada anda hasta 2,7 m del medio de la parada y los pasajeros hasta 3,6; la que pasa
    // ocupa 1,2 de cada lado: así no los pisa.)
    // 🔁 Revisión (2026-11-26): de costado se mueve a lo sumo `lateral` metros por metro que avanza (quieta, nada: antes
    // saltaba 5 m si se frenaba en el medio del rodeo), y entra más largo (`largo` 14, `entra` 8: con 10 y 5 iba casi de
    // costado). Las que se cruzan de frente se corren `cruce` metros cada una a su derecha, desde `cruceVe` metros
    // (antes se atravesaban).
    rodeo: { aparte: 5, largo: 14, entra: 8, lateral: 0.6, cruce: 1.5, cruceVe: 14 },
    // 🚦 (2026-11-27, Santi: "dos carretas que van para el mismo lado pueden encimarse".) La de atrás, con otra que anda
    // delante por el mismo camino (a menos de `ancho` metros de costado): desde `ve` metros se acomoda a su paso, y a
    // `cerca` metros (de medio a medio) frena.
    sigue: { ve: 14, cerca: 8, ancho: 2.5 },
    // 🏃 ESCAPAR CAMPO TRAVIESA (2026-11-26, Santi: "si te ponés enfrente de la carreta, el conductor podría elegir
    // salirse del camino y seguir escapando. Debería tener como prioridad llegar a un pueblo"; me preguntó qué sería lo
    // más normal). Las de `tipos` —la diligencia: liviana y rápida, con plata y correo— no frenan si te pones adelante
    // o las amenazas: se salen del camino y van a galope al pueblo más cerca (no el que queda de tu lado), esquivando
    // piedras, matas, mesetas y a ti (miran `mira` metros adelante y giran hasta `giro` radianes por segundo). Las
    // pesadas (carga, mina) y los colonos frenan, como antes. A menos de `llega` metros del pueblo, el viaje termina
    // ahí y te denuncia. Si se queda trabada más de `atasca` segundos, frena y se defiende.
    // (`recula`: si no puede seguir ni girar, retrocede a esa fracción de su velocidad, girando. `aTi`: cuánto lugar te
    // deja, en metros.)
    // 🔁 Revisión (2026-11-26):
    //  - `vel`: escapando va a esa fracción del galope (más que asustada en el camino: si no, la alcanzabas enseguida).
    //  - `recula`: ahora es una fracción de su paso, no de su galope (reculaba más rápido de lo que anda).
    //  - La ruta: al soltarla busca por dónde llegar rodeando mesetas y agua, en una grilla de `grilla` metros, hasta
    //    `margen` metros afuera del rectángulo entre ella y el pueblo, mirando a lo sumo `buscaHasta` casillas. Si en
    //    `sinAvance` segundos no se acerca, la busca de nuevo; a la segunda, cuenta como trabada.
    //  - `llegaSola`: si pasan esos segundos de luz sin que la veas andar (te fuiste del campo), llegó: irse ya no es un
    //    truco para que no te denuncie.
    huida: { tipos: ['diligencia'], llega: 30, mira: 7, giro: 0.9, atasca: 3, recula: 0.3, aTi: 1.5,
      vel: 0.7, grilla: 8, margen: 300, buscaHasta: 40000, sinAvance: 10, llegaSola: 30, llegaCerca: 120 },
    vueltaRueda: 0.534,   // (🔁 era 0,712: la carreta nueva, la de Santi, tiene 8 rayos atrás: 0,68 m × 2π / 8)
    // (🔁 Subía 6 por segundo y espeso: salía una cinta blanca recta. El de una carreta al paso es bajo y ralo, y el
    // viento lo corre: se ve como una nube chata detrás.)
    polvo: { cada: 0.5, vida: 7, sube: 2.2, viento: 3, radio: [8, 30], espeso: 0.55, atras: 2 },
    bordeFino: true,
  },
  caza: {
    activa: true,
    /** 🦌 PRUEBA: el venado del camino "B" (3D pasado a puntos). En false, vuelve la figura de rectángulos. */
    // (🧪 `bordeFino`: el contorno de un píxel, como el del jugador, en vez del de un punto.)
    dibujoNuevo: { venado: true, berrendo: true, bordeFino: true },
    celda: 1400,
    hasta: 2600,                 // qué tan lejos de ti se pueblan las celdas
    grupo: 90,                   // qué tan desparramado está un grupo
    zonas: {
      llano: { chance: 0.22, berrendo: 3, liebre: 5 },
      lomas: { chance: 0.38, venado: 3, berrendo: 1, liebre: 1, coyote: 1 },
      agua: { chance: 0.38, venado: 4, liebre: 2, coyote: 1 },
    },
    zorro: { chance: 0.08, partes: ['noche', 'madrugada'] },
    animales: {
      // vel ×galope, grupo, vista y oído (distancias), carne, cuero, carnear (s)
      // (Liebre: orejas enormes. Berrendo: la vista más aguda del desierto. Venado: oído fino, ve más el movimiento.
      // Coyote: bueno en todo. Zorro: el mejor oído, y ve de noche. Guanaco: tiene centinela.)
      liebre:   { vel: 0.9, grupo: [1, 1], vista: 160, oido: 320, carne: [1, 1], cuero: 1, carnear: 3, aguante: 0.5, zigzag: true },
      berrendo: { vel: 1.75, grupo: [4, 6], vista: 420, oido: 200, carne: [2, 3], cuero: 3, carnear: 6, aguante: 2, trofeo: 10 },
      venado:   { vel: 1.0, grupo: [2, 3], vista: 200, oido: 300, carne: [3, 4], cuero: 5, carnear: 8, aguante: 2.5 },
      coyote:   { vel: 0.95, grupo: [1, 2], vista: 260, oido: 300, carne: [0, 0], cuero: 2, carnear: 4, aguante: 1, veDeNoche: 0.85 },
      zorro:    { vel: 0.8, grupo: [1, 1], vista: 220, oido: 380, carne: [0, 0], cuero: 14, carnear: 4, aguante: 0.7, zigzag: true, veDeNoche: 0.9 },
      guanaco:  { vel: 0.85, grupo: [4, 5], vista: 340, oido: 220, carne: [4, 5], cuero: 20, carnear: 9, aguante: 3 },
    },
    /** El berrendo curioso: quieto `quieto` s, los que están a menos de `radio` se acercan despacio hasta `hasta`. */
    // (🔁 Se acercaba a 0,12 del galope: de 600 a 130 tardaba casi medio minuto.)
    /**
     * 👂👁️ LOS SENTIDOS *(Santi: "galopando se escucha y se ve muchísimo, al trote menos; a pie ya podés acercarte más,
     * y agachado casi sin ruido, pero todavía pueden verte; entre los arbustos no te ven")*. `como`: cuánto ruido hacés
     * y cuánto se te ve (multiplican el oído y la vista de cada animal). Quieto, se ve mucho menos: la vista agarra el
     * movimiento. Metido en un arbusto no te ve nadie; agachado detrás de una roca o un arbusto, tampoco el que está del
     * otro lado (`tapan`, a cuánto de vos tiene que estar). `noche`: la vista de noche (salvo `veDeNoche`).
     * `alerta`: los segundos que tarda en decidirse a huir desde que te nota; `calma`, en olvidarse; más cerca que
     * `sinAviso` de su alcance, huye sin avisar. `huye`: los segundos que huye; `grupo`: a cuánto se lleva a los suyos.
     */
    sentidos: {
      como: {
        galope: { ruido: 1, vista: 1 },
        trote: { ruido: 0.55, vista: 0.8 },
        montadoQuieto: { ruido: 0, vista: 0.6 },
        aPie: { ruido: 0.3, vista: 0.55 },
        aPieQuieto: { ruido: 0, vista: 0.3 },
        agachado: { ruido: 0.08, vista: 0.35 },
        agachadoQuieto: { ruido: 0, vista: 0.15 },
      },
      tapan: 40,
      noche: 0.5,
      alerta: 1.2,
      calma: 2.5,
      sinAviso: 0.5,
      huye: 4,
      grupo: 160,
    },
    curiosidad: { quieto: 3, radio: 700, hasta: 130, vel: 0.25, asusta: 80 },
    coyote: { llega: 35, come: 20, espanta: 380 },
    guanacos: { x: 44, y: 126, radio: 160, cuantos: 5, nace: 4 },
    carga: { carne: 10, cueros: 4 },
    rapidezCarnear: 4,
    espantaTiro: 600,
    /**
     * 🎯🩸 LOS BALAZOS *(Santi: "un disparo a la cabeza los abate al instante al igual que cerca del corazón, un tiro en
     * las otras zonas lo deja sangrando [...] con revólveres el tiro es más débil y con armas grandes más fuerte")*. La
     * fuerza es la del arma en el asalto (Colt 1, Winchester 1,4, cada perdigón 0,5), y baja con la distancia como allá.
     * Se multiplica por la zona (`zonas`); si llega al `aguante` del animal, cae en el acto. Si no, queda herido: corre más
     * lento (hasta `lentoMin` de su velocidad), deja una gota cada `gotaCada` unidades (duran `gotaDura` s, una parte del
     * día) y se desangra: cae a los `sangra` × aguante / herida segundos (un venado con un Colt al cuerpo, a los 62 s).
     * Cada tiro que no es a la cabeza le saca `cueroAgujero` al precio del cuero. `montadoQuieto`: la dispersión arriba
     * del caballo frenado (andando, la de la huida). `reaccion`: los segundos que tardan en asustarse con el estampido.
     */
    tiros: {
      zonas: { cabeza: 4, corazon: 3, cuerpo: 1 },
      lentoMin: 0.5,
      sangra: 25,
      gotaCada: 10,
      gotaDura: 180,
      cueroAgujero: 0.25,
      montadoQuieto: 1.5,
      reaccion: 0.3,             // lo que tardan en asustarse con el estampido: la bala llega antes
    },
  },
};

/**
 * 🌵 LOS TEXTOS DEL CAMPO (scenes/campoScene.js). ⚠️ Provisorios, de la prueba chica. Lo que ve el jugador va con
 * tuteo neutro.
 */
/** Si el nombre es de varios ("los hermanos Dade"), para el verbo. */
const varios = (n) => /^los /.test(n);
/** "a" + el lugar, con "al" si va con "el": "al establo", "a la cantina". */
const alEl = (n) => (/^el /.test(n) ? 'al ' + n.slice(3) : 'a ' + n);

export const TC = {
  ayuda: '[WASD] CABALGAR · [SHIFT] GALOPE · [CLIC] DISPARAR · [Q] DINAMITA · [E] USAR · [F] BAJARTE · [M] MAPA',
  ayudaAPie: '[WASD] CAMINAR · [ESPACIO] AGACHARTE · [SHIFT] CUBRIRTE · [CLIC] DISPARAR · [Q] DINAMITA · [E] USAR · [F] SUBIR AL CABALLO · [H] SILBAR · [M] MAPA',
  // (🐎 2026-11-30: el silbido.)
  caballoNoOye: 'Tu caballo está muy lejos para oírte.',
  caballoTrabado: 'Tu caballo no encuentra por dónde pasar.',
  // (🛡️ 2026-11-30: pegado a una cobertura, como en el tren.)
  ayudaCubierto: 'A CUBIERTO · [CLIC DERECHO] ASOMARTE · [CLIC] DISPARAR ASOMADO · [SHIFT] SALIR',
  sinCobertura: 'No hay nada al lado para cubrirte.',
  frenaParaBajar: 'Frena primero para bajarte.',
  caballoLejos: 'Tu caballo está lejos.',
  ayudaMapa: '[M] [ESC] CERRAR',
  aguante: 'Aguante',
  cansado: 'El caballo no da más: al paso.',
  /** 🧱 Al llegar al borde de la región, según el lado. */
  borde: {
    norte: 'La sierra no se cruza.',
    oeste: 'Más allá, el malpaís sigue por días. No hay nada para ti allí.',
    este: 'Aquí empieza el Territorio. No conoces a nadie allí: mejor volver.',
    sur: 'Del otro lado está México. Por ahora, no tienes nada que hacer allí.',
  },

  /** 🌇 Esperar hasta la noche (de día) o hasta el día (de noche), cerca de un lugar o de una carreta. */
  esperar: { noche: '[N] Esperar hasta la noche', dia: '[N] Esperar hasta el día', yaNoche: 'Cayó la noche.', yaDia: 'Amaneció.' },
  // 🧭 El viaje rápido (en el mapa).
  viaje: {
    ayuda: '[CLIC] o [NÚMERO] VIAJAR · [M] [ESC] CERRAR',
    aPie: 'Súbete al caballo para viajar.',
    asalto: 'No puedes irte en medio de un asalto.',
    ocupado: 'Ahora no puedes viajar.',
    // (Los nombres vienen en mayúsculas, como en el mapa: aquí, como se escriben.)
    llegaste: (n) => 'Llegaste a ' + n.toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()).replace(/ (Del|De|La|El) /g, (m) => m.toLowerCase()) + '.',
    // (En el poste del campamento.)
    poste: 'IR A UN PUEBLO',
    a: (n) => 'IR A ' + n,
    volver: 'VOLVER',
  },

  // ⛺ Los campamentos de paso (world/acampados.js, CAMPO.acampados).
  acampados: {
    buscadores: {
      titulo: 'Buscadores de oro',
      cuerpo: 'Tres hombres con barro hasta las rodillas, alrededor del fuego. Una batea, dos palas y una mula flaca.\n"Si vienes por el oro, llegaste tarde: este arroyo ya no da nada." Se ríen sin ganas.',
      // (Cómo los despertaste: llegando a caballo, a pie —"Despertarlos"— o con un tiro.)
      despertaste: {
        caballo: 'Llegas a caballo en la oscuridad y los tres salen de las carpas; uno te apunta con una escopeta vieja.\n"¡Quieto ahí!… Ah. Creímos que eras de los otros." Bajan el arma, pero no la sueltan.',
        aPie: 'Pateas una lata y los tres salen de las carpas a los tumbos; uno te apunta con una escopeta vieja.\n"¡Quieto ahí!… Ah. Creímos que eras de los otros." Bajan el arma, pero no la sueltan.',
        tiro: 'El tiro los despertó: los tres están afuera, uno con una escopeta vieja apuntando a la oscuridad.\n"¿Quién anda ahí?… Ah, eres tú. ¿Fuiste tú el del tiro?"',
      },
      deNoche: 'Los tres siguen despiertos al lado del fuego. Ya no van a dormir esta noche.',
      dormidos: 'Duermen. El fuego está bajo. Al lado de la carpa grande hay una lata con tapa: ahí guardan el oro.',
      dormidosSinLata: 'Duermen. El fuego está bajo. Donde estaba la lata del oro sólo queda la marca en la tierra.',
      abandonado: 'Se fueron corriendo y dejaron todo: las carpas, la batea y la lata del oro.',
      abandonadoSinLata: 'Las carpas, la batea y la mula. La lata del oro ya no está.',
      opciones: {
        charlar: 'Charlar',
        carne: (n, plata) => 'Venderles carne (' + n + (n === 1 ? ' porción' : ' porciones') + ' por $' + plata + ')',
        agua: 'Pedir agua para el caballo',
        robar: (oro) => 'Sacar el revólver y llevarte su oro ($' + oro + ')',
        robarDormidos: (oro) => 'Llevarte la lata del oro sin despertarlos ($' + oro + ')',
        despertar: 'Despertarlos',
        tomar: (oro) => 'Llevarte la lata del oro ($' + oro + ')',
        irse: 'Irse',
      },
      // (Lo que cuentan, uno por cada lugar de su agenda: lo que vieron por ahí.)
      rumores: [
        '"La carreta de la mina sube con la paga del mes y dos jinetes de escolta. Baja con el mineral y uno solo. Si yo fuera bandido…" El viejo no termina y escupe al fuego.',
        '"Al sur, en el Arroyo del Muerto, hay gente que no quiere que la vean. Fuimos a lavar arena y nos echaron a tiros."',
        '"En el fuerte, los soldados del puente miran a cada uno que pasa y lo comparan con los carteles. Yo no tengo cartel, y me revisaron hasta la mula."',
      ],
      yaCharlaron: '"Ya te contamos lo que sabemos, amigo."',
      vendiste: (n, plata) => 'Te pagan $' + plata + ' en polvo de oro por ' + n + (n === 1 ? ' porción' : ' porciones') + ' de carne.',
      agua: 'Uno baja al arroyo con el balde. El caballo bebe largo.',
      robaste: (oro, cuentas) => 'Te dan la lata sin decir nada. $' + oro + '. ' + cuentas,
      robasteDormidos: (oro, cuentas) => 'Te llevas la lata. Nadie se despierta. $' + oro + '. ' + cuentas,
      tomaste: (oro, cuentas) => 'Te llevas la lata. $' + oro + '. ' + cuentas,
      huyen: 'Los buscadores escapan corriendo.',
      pelean: '¡Los buscadores sacan las armas! El que no tiene, escapa.',
      mataste: (cuentas) => 'Mataste a un buscador. ' + cuentas,
    },
    // 🦌 (Los cazadores de cueros, 2026-11-30. Sin nada de la historia: gente de paso.)
    cazadores: {
      titulo: 'Cazadores de cueros',
      cuerpo: 'Tres hombres curtidos por el sol, alrededor del fuego. Detrás, los cueros estaqueados al viento y tiras de carne secándose. Un Winchester apoyado en la carreta, dos escopetas a mano.\n"Si traes cueros, te pagamos mejor que en el pueblo. La carne, no tanto: de eso nos sobra."',
      despertaste: {
        caballo: 'Llegas a caballo en la oscuridad y los tres ya están de pie, con las armas.\n"Despacio, forastero… Bueno. Siéntate, si vienes en paz."',
        aPie: 'Una rama cruje bajo tu bota y el del Winchester se sienta de golpe, apuntándote.\n"Despacio, forastero… Bueno. Siéntate, si vienes en paz."',
        tiro: 'El tiro los despertó: los tres están afuera, con las armas, mirando a la oscuridad.\n"¿Fuiste tú? Nos espantas la caza."',
      },
      deNoche: 'Los tres siguen despiertos al lado del fuego, con las armas cerca.',
      dormidos: 'Duermen. El fuego está bajo. Junto a la carreta, un fardo de cueros atado y la bolsa con lo que les pagaron.',
      dormidosSinLata: 'Duermen. El fuego está bajo. La bolsa de la plata ya no está.',
      abandonado: 'No queda nadie. Los cueros estaqueados, la carne secándose, el fardo de cueros y la bolsa con la plata.',
      abandonadoSinLata: 'Los cueros estaqueados y la carne secándose. La bolsa de la plata ya no está.',
      opciones: {
        charlar: 'Charlar',
        dato: 'Preguntar dónde hay caza',
        cueros: (n, plata) => 'Venderles los cueros (' + n + ' por $' + plata + ')',
        carne: (n, plata) => 'Venderles carne (' + n + (n === 1 ? ' porción' : ' porciones') + ' por $' + plata + ')',
        robar: (oro, fardo) => 'Sacar el revólver y llevarte su plata ($' + oro + ')' + (fardo ? ' y el fardo de cueros' : ''),
        robarDormidos: (oro) => 'Llevarte la bolsa de la plata sin despertarlos ($' + oro + ')',
        fardo: (valor) => 'Llevarte el fardo de cueros (unos $' + valor + ' con el perista)',
        despertar: 'Despertarlos',
        tomar: (oro) => 'Llevarte la bolsa de la plata ($' + oro + ')',
        irse: 'Irse',
      },
      // (Lo que cuentan, uno por cada lugar de su agenda.)
      rumores: [
        '"Hay una tropilla de guanacos por estas lomas. Bichos del sur, de un estanciero que los trajo y se le escaparon. El cuero vale el triple que el de un venado."',
        '"Los del Malpaís bajan de las barrancas cuando les falta carne. A nosotros nos dejan en paz: les vendemos barato y no preguntamos."',
        '"El berrendo no se alcanza a caballo, ni lo intentes. Quédate quieto, que es curioso: él se acerca a mirarte."',
      ],
      yaCharlaron: '"Ya te contamos lo que sabemos."',
      dato: (lista) => '"Hoy vimos ' + lista + '. Te lo marco en el mapa."',
      bichos: (tipo, n) => ({ venado: n > 1 ? n + ' venados' : 'un venado', berrendo: n > 1 ? n + ' berrendos' : 'un berrendo', guanaco: n > 1 ? 'la tropilla de guanacos (' + n + ')' : 'un guanaco' })[tipo] || tipo,
      enLugares: (k) => ' en ' + (['', '', 'dos', 'tres'][k] || k) + ' lugares',
      sinDato: '"Hoy no vimos nada que valga la bala. Pasa mañana."',
      yaDato: '"Ya te dijimos dónde. Si no lo encuentras, es que se movieron."',
      vendiste: (n, plata) => 'Te pagan $' + plata + ' por ' + n + (n === 1 ? ' porción' : ' porciones') + ' de carne. "Para los perros."',
      vendisteCueros: (n, plata) => 'Los revisan uno por uno y te pagan $' + plata + ' por ' + n + '. "Buen trabajo."',
      robaste: (oro, fardo, cuentas) => 'Te dan la bolsa' + (fardo ? ' y te cargan el fardo de cueros' : '') + ' sin quitarte los ojos de encima. $' + oro + '. ' + cuentas,
      robasteDormidos: (oro, cuentas) => 'Te llevas la bolsa. Nadie se despierta. $' + oro + '. ' + cuentas,
      tomaste: (oro, cuentas) => 'Te llevas la bolsa. $' + oro + '. ' + cuentas,
      tomasteFardo: (cuentas) => 'Te cargas el fardo de cueros. ' + cuentas,
      sinLugar: 'No te cabe más en el caballo.',
      nombreFardo: 'Fardo de cueros',
      porLaEspalda: '¡Te diste vuelta y te tiran por la espalda!',
      huyen: 'El último de los cazadores escapa hacia las lomas.',
      pelean: '¡Los cazadores van a las armas!',
      encara: '"¡Basta de correr!" El cazador se da vuelta y te apunta.',
      mataste: (cuentas) => 'Mataste a un cazador. ' + cuentas,
    },
    // 🛞 (Los colonos varados. Textos provisorios: sin nada de la historia todavía —Santi, 2026-11-28—.)
    colonos: {
      titulo: 'Colonos varados',
      cuerpo: 'Una carreta de colonos con una rueda partida, tirada al lado del camino. El padre tiene la escopeta a mano; el hijo mayor, un revólver en el cinto. Desde la carreta te miran la madre y dos chicos.\n"Buenas. Si sabes de ruedas, nos vendría bien una mano."',
      despertaste: {
        caballo: 'Llegas a caballo en la oscuridad y el padre baja de la carreta con la escopeta.\n"¿Quién va?… Está bien. No queremos problemas."',
        aPie: 'Tocas la lona de la carreta y el padre se asoma con la escopeta.\n"¿Quién va?… Está bien. No queremos problemas."',
        tiro: 'El tiro los despertó: el padre y el hijo están afuera, con las armas, mirando a la oscuridad.\n"¿Fuiste tú el del tiro? Acá hay chicos durmiendo."',
      },
      deNoche: 'El padre y el hijo siguen despiertos al lado del fuego, con las armas cerca.',
      dormidos: 'Duermen todos en la carreta. Debajo del pescante hay un cajón con lo que les queda: algo de plata y comida.',
      dormidosSinLata: 'Duermen todos en la carreta. Debajo del pescante ya no está el cajón.',
      abandonado: 'No queda nadie despierto. En la carreta, el cajón con la plata y la comida.',
      abandonadoSinLata: 'La carreta con la rueda partida. El cajón ya está vacío.',
      opciones: {
        charlar: 'Charlar',
        ayudar: (n) => 'Darles carne (' + n + ' porciones)',
        arreglar: 'Ayudarlos a cambiar la rueda (una parte del día)',
        amenazar: 'Sacar el revólver y pedirles lo que tienen',
        robar: (oro) => 'Llevarte la plata y la comida ($' + oro + ')',
        robarDormidos: (oro) => 'Llevarte el cajón sin despertarlos ($' + oro + ')',
        despertar: 'Despertarlos',
        tomar: (oro) => 'Llevarte el cajón ($' + oro + ')',
        irse: 'Irse',
      },
      charla: '"Íbamos al oeste. En el vado del arroyo se partió el rayo de la rueda, y la de repuesto la vendimos en el Paso para comer." El padre mira la rueda. "Con dos hombres se cambia en una tarde."',
      yaCharlaron: '"No hay mucho más que contar, amigo."',
      charlaArreglada: '"Mañana temprano salimos. Si pasas por el oeste, pregunta por nosotros."',
      ayudaste: (cuentas) => 'La madre recibe la carne sin decir nada; los chicos no le sacan los ojos. ' + cuentas,
      arreglando: 'Cambiando la rueda…',
      arreglaste: (cuentas) => 'La rueda queda puesta. "Mañana salimos. Gracias, de verdad." ' + cuentas,
      arreglada: 'La carreta ya tiene la rueda puesta. Cargan las cosas para salir mañana.',
      firme: 'El padre se pone delante de la carreta con la escopeta y no la baja.\n"Acá no hay nada para ti. Sigue tu camino."',
      rinden: 'El padre tira la escopeta al suelo: "¡Está bien, está bien! No tires más, hay chicos."',
      rendidos: 'Están con las manos arriba. El padre no te saca los ojos de encima.',
      robados: 'No te dicen nada. La madre abraza a los chicos.',
      robaste: (oro, comida, cuentas) => 'Te llevas $' + oro + ' y ' + comida + ' porciones de comida. ' + cuentas,
      robasteDormidos: (oro, cuentas) => 'Te llevas el cajón. Nadie se despierta. $' + oro + '. ' + cuentas,
      tomaste: (oro, cuentas) => 'Te llevas el cajón. $' + oro + '. ' + cuentas,
      huyen: 'Los colonos se esconden en la carreta.',
      pelean: 'Los colonos se esconden en la carreta.',
      mataste: (cuentas) => 'Mataste a un colono. ' + cuentas,
    },
    // 🏴 (Los bandidos, 2026-11-29. Sin nombres ni nada de la historia: gente de paso.)
    contrabandistas: {
      titulo: 'Contrabandistas',
      aviso: '"¡Eh, tú! ¡Date la vuelta, forastero! Esto no es para ti." Un Winchester te sigue desde el fuego.',
      guardia: '"¿Quién anda ahí?… ¡Arriba todos!" El de guardia te vio.',
      pelean: '¡Los contrabandistas sacan las armas!',
      huyen: 'Uno de los contrabandistas escapa hacia el río.',
      encara: '"¡Ya está bien!" El que escapaba se da vuelta y te apunta.',
      cerca: '"Te dijimos que te fueras." Nadie baja el arma.',
      dormidos: 'Duermen. El fuego está bajo. Junto a las carpas, los cajones que van a cruzar el río y una bolsa con la plata del viaje.',
      abandonado: 'Las carpas, los caballos atados y los cajones que iban a cruzar. Nadie.',
      vacio: 'Ya no queda nada que llevarse.',
      opciones: {
        plata: (n) => 'Llevarte la plata ($' + n + ')',
        bulto: (nombre, valor) => 'Llevarte ' + nombre + ' (unos $' + valor + ' con el perista)',
        irse: 'Irse',
      },
      bultos: { whisky: 'el cajón de whisky', municion: 'el cajón de munición', polvora: 'el barril de pólvora' },
      nombres: { whisky: 'Cajón de whisky', municion: 'Cajón de munición', polvora: 'Barril de pólvora' },
      laPlata: (n) => 'la plata ($' + n + ')',
      registrar: '[E] Registrar el cuerpo',
      registraste: (plata, dinamita) => 'En los bolsillos: $' + plata + (dinamita ? ' y un cartucho de dinamita' : '') + '.',
      sinLugar: 'No te cabe más en el caballo.',
      tomaste: (que, cuentas) => 'Te llevas ' + que + '. ' + cuentas,
      dinamita: '¡Dinamita! ¡Aléjate!',
      mataste: (cuentas) => 'Mataste a uno de los contrabandistas. ' + cuentas,
    },
    salteadores: {
      titulo: 'Salteadores del Malpaís',
      aviso: '"¡Quieto ahí! Un paso más y te enterramos en la barranca." Dos rifles asoman entre las carpas.',
      guardia: '"¡Ahí, entre las piedras! ¡Despierten!" El de guardia te vio.',
      pelean: '¡Los salteadores salen a pelear!',
      huyen: 'Uno de los salteadores escapa hacia las barrancas.',
      encara: '"¡Ven, entonces!" El que escapaba se da vuelta y te apunta.',
      cerca: '"Te avisamos." Nadie baja el arma.',
      dormidos: 'Duermen. El fuego está bajo. Junto a la carpa grande, el cofre con lo que vienen robando, los cajones y un barril de pólvora.',
      abandonado: 'La guarida, sin nadie: las carpas, los caballos, el cofre y la mercadería.',
      vacio: 'Ya no queda nada que llevarse.',
      opciones: {
        plata: (n) => 'Llevarte la plata ($' + n + ')',
        bulto: (nombre, valor) => 'Llevarte ' + nombre + ' (unos $' + valor + ' con el perista)',
        irse: 'Irse',
      },
      bultos: { whisky: 'el cajón de whisky', municion: 'el cajón de munición', polvora: 'el barril de pólvora' },
      nombres: { whisky: 'Cajón de whisky', municion: 'Cajón de munición', polvora: 'Barril de pólvora' },
      laPlata: (n) => 'la plata ($' + n + ')',
      registrar: '[E] Registrar el cuerpo',
      registraste: (plata, dinamita) => 'En los bolsillos: $' + plata + (dinamita ? ' y un cartucho de dinamita' : '') + '.',
      sinLugar: 'No te cabe más en el caballo.',
      tomaste: (que, cuentas) => 'Te llevas ' + que + '. ' + cuentas,
      dinamita: '¡Dinamita! ¡Aléjate!',
      mataste: (cuentas) => 'Mataste a uno de los salteadores. ' + cuentas,
    },
  },

  /** Lo que dice la etiqueta al acercarte a algo. */
  /** 🏘️ El pueblo dentro del campo (world/pueblo.js). */
  pueblo: {
    nombres: { establo: 'el establo', armeria: 'la armería', almacen: 'el almacén', cantina: 'la cantina', sheriff: 'la oficina del sheriff', perista: 'la casa de empeños' },
    entrar: (n) => '[E] Entrar ' + alEl(n),
    bajate: (n) => '[F] Bájate para entrar ' + alEl(n),
    aCaballo: (n) => 'A caballo no se entra ' + alEl(n) + '. Bájate con [F].',
    mirar: '[E] Mirar',
    // 📟 El poste del telégrafo, al lado del sheriff.
    cortarCable: '[E] Cortar el cable del telégrafo',
    // ⚖️ El tablero de los buscados, en la oficina del sheriff.
    verCarteles: '[E] Mirar los carteles',
    // (🔒 La armería, de noche.)
    cerrada: 'Cerrado',
    carteles: (recompensa) => (recompensa > 0
      ? 'SE BUSCA, VIVO O MUERTO. $' + recompensa + ' de recompensa. El dibujo no se te parece mucho, pero el sombrero sí.'
      : 'Caras de otros: cuatreros, un asaltante de diligencias, un tal "Manco" Ruiz. La tuya todavía no está.'),
    cableCortado: (quien) => 'Cortaste el cable: hoy nadie va a pedir ayuda por telégrafo.' + (quien === 'ley' ? ' Un alguacil te vio: es un crimen.'
      : quien === 'testigo' ? ' Alguien te vio y corre a la oficina a contarlo.' : ''),
    puesto: '[E] Comprar y vender',
    hablar: (id) => (id === 'chico' ? '[E] Comprar el diario' : '[E] Hablar'),
    nada: 'No hay nadie.',
  },

  usar: {
    campamento: '[E] Volver al campamento',
    pueblo: (nombre) => `[E] Entrar a ${nombre}`,
    puebloLejos: (nombre) => nombre,
    mina: '[E] Mina La Viuda',
    granja: '[E] La granja',
    rennick: '[E] El campamento de los Rennick',
    presa: (animal) => `[E] Carnear ${animal}`,
    presaMontado: (animal) => `[F] Bájate para carnear ${animal}`,
    montar: '[F] Subir al caballo',
    tanque: '[E] Dar de beber al caballo',
    puesto: '[E] Puesto Seco',
    carreta: '[E] Asaltar la carreta',
    acampado: (nombre) => '[E] ' + nombre,
  },

  /** 🔫 Asaltar una carreta (world/asaltoCarreta.js). */
  carreta: {
    alto: '¡Alto! El conductor frena y levanta las manos.',
    siguio: 'La carreta sigue su camino, a toda prisa.',
    mataste: 'Mataste al conductor.',
    seRinde: '¡Me rindo! ¡No dispares!',
    niLoSuenes: '¡Ni lo sueñes! ¡Llevo escolta!',
    // (🔁 La de carga no lleva escolta: lleva escopetero.)
    niLoSuenesPor: { carga: '¡Ni lo sueñes! ¡Tengo con qué defenderme!' },
    muyLejos: 'Estás muy lejos: acércate para que te vea.',
    seVa: 'El conductor mira a los caballos: si te alejas, se va.',
    seVaBarra: 'Se va…',
    teVieron: 'Una carreta que pasaba te vio.',
    mineral: 'Muestra de mineral',
    escapa: '¡La diligencia se sale del camino y escapa!',
    denuncia: (que, pueblo, n) => que + ' llegó a ' + pueblo + ' y te denunció. Recompensa: +$' + n + '.',
    seDefienden: 'La carreta frena: se bajan a pelear.',
    titulo: { colono: 'La carreta de los colonos', carga: 'La carreta de carga', mina: 'La carreta de la mina', diligencia: 'La diligencia' },
    cuerpo: 'El conductor tiene las manos arriba y no te quita los ojos de encima.',
    cuerpoMuerto: 'El conductor está tirado al lado de la carreta.',
    opciones: {
      plata: (n) => 'Llevarte la plata del conductor ($' + n + ')',
      plataMuerto: (n) => 'Revisarle los bolsillos ($' + n + ')',
      comida: (n) => 'Llevarte la comida (' + n + (n === 1 ? ' porción)' : ' porciones)'),
      bultos: (n) => 'Llevarte la carga (' + n + (n === 1 ? ' bulto' : ' bultos') + ' de mercadería)',
      mineral: (n) => 'Llevarte el mineral (' + n + (n === 1 ? ' muestra' : ' muestras') + ')',
      irse: 'Dejarlo ir',
      irseMuerto: 'Irte',
    },
    bulto: 'Bulto de mercadería',
    tomaste: {
      plata: (n) => 'Te llevaste $' + n + '.',
      comida: (n) => 'Cargaste ' + n + (n === 1 ? ' porción' : ' porciones') + ' de comida en el caballo.',
      bultos: (n) => 'Cargaste ' + n + (n === 1 ? ' bulto' : ' bultos') + ' en el caballo. Véndelos al perista.',
    },
    noCabeBultos: 'El caballo no carga más bultos.',
    noCabeComida: 'El caballo no carga más comida.',
    cofre: (n) => 'Forzar el cofre de la paga ($' + n + ')',
    cajaCorreo: (n) => 'Forzar la caja del correo ($' + n + ')',
    pasajeros: (k, n) => 'Robarles a los ' + k + ' pasajeros ($' + n + ')',
    robastePasajeros: (n) => 'Los pasajeros te dieron todo: $' + n + '.',
    matastePasajero: 'Mataste a un pasajero.',
    // 🧨 (La dinamita)
    destrozada: 'La carreta voló en pedazos: se perdió la mitad de la carga.',
    destrozadaCofre: 'La carreta voló en pedazos. El cofre de hierro aguantó.',
    cuerpoDestrozada: 'De la carreta quedó una pila de tablas. Entre los pedazos, lo que se salvó.',
    pasajerosAdentro: (n, cuentas) => (n === 1 ? 'El pasajero que iba adentro murió. ' : 'Los ' + n + ' pasajeros que iban adentro murieron. ') + cuentas,
    cuerpoDiligencia: 'El cochero tiene las manos arriba y los pasajeros bajaron detrás de él. Bajo el pescante va la caja del correo.',
    forzando: 'Forzando el candado…',
    forzaste: (n) => 'Lo abriste: $' + n + '.',
    dejasteElCofre: 'Lo dejaste a medias.',
    dejasteAMedias: 'Te alejaste: lo dejaste a medias.',
    tomando: { plata: 'Tomando la plata…', carga: 'Cargando el caballo…', pasajeros: 'Revisando a los pasajeros…' },
    frenando: '¡Alto!…',
    cuerpoMina: 'El conductor tiene las manos arriba. En la caja hay un cofre con candados.',
    escopetero: ({ recompensa, fama }) => 'Mataste al escopetero.' + (recompensa ? ' Recompensa +$' + recompensa + ' · Fama +' + fama : ' Nadie te vio.'),
    jinete: ({ recompensa, fama }) => 'Mataste a un jinete de la escolta.' + (recompensa ? ' Recompensa +$' + recompensa + ' · Fama +' + fama : ' Nadie te vio.'),
    caiste: 'Caíste herido. Te esposaron ahí mismo.',
    cuentas: ({ recompensa, fama, honor, testigo }) => {
      const p = [];
      if (recompensa) p.push('Recompensa +$' + recompensa);
      if (fama) p.push('Fama +' + fama);
      if (honor) p.push('Honor ' + honor);
      return (testigo ? 'Te vieron. ' : 'Nadie te vio. ') + (p.length ? p.join(' · ') : 'Nadie sabe que fue el Cuervo.');
    },
    descargaste: (bultos, comida) => [bultos ? bultos + (bultos === 1 ? ' bulto' : ' bultos') + ' para el perista' : '', comida ? comida + (comida === 1 ? ' porción' : ' porciones') + ' de comida a la despensa' : ''].filter(Boolean).join(' y ') + '.',
  },

  /** Lo que no se puede cruzar (lo dice al chocar). */
  noSePasa: {
    barranca: 'La barranca es muy alta. Busca el sendero.',
    meseta: 'Una barranca a pique. Hay que rodearla o buscar el sendero.',
    cerro: 'Muy empinado para el caballo. Busca el sendero.',
    sierra: 'La sierra. Por aquí no se pasa.',
    malpais: 'Barrancas rotas: el caballo no pasa.',
    agua: 'El río es hondo aquí. Busca un vado.',
  },
  subiste: (nombre) => `Arriba de ${nombre}: desde aquí se ve lejos.`,
  bajaste: 'De vuelta en el llano.',
  escondido: 'En el arroyo: no te ven de lejos.',
  tanque: 'El caballo bebe del tanque de la vía.',
  puesto: 'Puesto Seco: la estación vieja, vacía. El pozo está seco y los rieles, oxidados.',

  noHayNada: (nombre) => `${nombre}. Por ahora no tienes nada que hacer aquí.`,
  mina: 'Hombres con polvo de mina en la ropa. Uno te mira demasiado. Mejor no quedarse.',

  granja: {
    titulo: 'La granja de los Hale',
    cuerpo: 'Un hombre flaco deja el balde y te mira llegar. Atrás, una mujer mete a los chicos en la casa.\n"Agua hay. Comida, poca. ¿Qué busca?"',
    opciones: {
      rennick: 'Preguntar por unos jinetes, los Rennick',
      agua: 'Pedir agua para el caballo',
      irse: 'Irse',
    },
    rennick: '"Pasan de noche, hacia el sur, para el lado del llano de las Llanuras. Cuatro o cinco. No paran aquí, y yo no pregunto."\nTe señala el sur con el mentón. En el suelo, junto al corral, hay huellas de caballos herrados.',
    rennickYa: '"Ya le dije lo que sé. Al sur."',
    agua: 'El hombre llena el balde. El caballo bebe largo.',
  },

  rennick: {
    encontraste: 'Humo detrás de las piedras: el campamento de los Rennick.',
    titulo: 'El campamento de los Rennick',
    cuerpo: 'Tres carpas, un fuego y seis caballos atados. Dos hombres juegan a las cartas. Eli no está.\nDesde aquí no te ven.',
    opciones: { mirar: 'Mirar un rato más', irse: 'Irse sin hacer ruido' },
    mirar: 'Uno de los hombres limpia una escopeta. Otro carga cajas en una carreta: dinamita, por cómo las trata.\n(⚠️ Prueba: aquí después se puede espiar, hablar con Eli o robarles.)',
  },

  /** 🦌 LA CAZA (world/fauna.js). */
  animal: { liebre: 'la liebre', berrendo: 'el berrendo', venado: 'el venado', coyote: 'el coyote', zorro: 'el zorro', guanaco: 'el guanaco' },
  piel: (tipo) => (tipo === 'zorro' ? 'el pelaje' : 'el cuero'),
  carneando: 'Carneando...',
  bajateParaCarnear: 'Para carnear tienes que bajarte del caballo: [F].',
  /** 🩸 Le pegaste y no cayó. */
  heriste: (animal) => 'Heriste ' + animal.replace(/^el /, 'al ').replace(/^la /, 'a la ') + ': sigue el rastro de sangre.',
  cueroAgujereado: (piel, pct) => 'Los balazos le hicieron agujeros a ' + piel + ': vale ' + pct + '% menos.',
  balas: (n, max) => 'Balas ' + n + '/' + max + ' · [R] recargar',
  // 🧨 (La dinamita: cuántas llevas, y encendida, lo que le queda a la mecha.)
  dinamita: (n) => 'Dinamita ' + n + ' · [Q] encender',
  mecha: (s) => '¡Mecha! ' + s.toFixed(1) + ' s · [CLIC DERECHO] tirar',
  cargando: (n, max, fila) => 'Balas ' + n + '/' + max + ' · cargando' + (fila > 0 ? ' (+' + fila + ')' : ''),
  carneoCortado: 'Dejaste de carnear.',
  carneaste: ({ animal, carne, piel, cuernos }) => {
    const cosas = [];
    if (carne) cosas.push(carne + (carne === 1 ? ' porción' : ' porciones') + ' de carne');
    if (piel) cosas.push(piel);
    if (cuernos) cosas.push('los cuernos');
    const lista = cosas.length > 1 ? cosas.slice(0, -1).join(', ') + ' y ' + cosas[cosas.length - 1] : cosas[0];
    return 'Carneaste ' + animal + (lista ? ': ' + lista + '.' : '.');
  },
  noCargaCarne: (n) => 'El caballo no carga más carne: dejaste ' + n + (n === 1 ? ' porción.' : ' porciones.'),
  noCargaCuero: 'No cabe otro cuero en el caballo: véndelos en el almacén.',
  /** 🩸 Tu vida, cuando no está entera. */
  vida: (n) => 'Vida ' + Math.max(0, Math.round(n)),
  carga: (carne, maxCarne, cueros, maxCueros, cuernos, bultos, comida) =>
    'Carne ' + carne + '/' + maxCarne + ' · Cueros ' + cueros + '/' + maxCueros + (cuernos ? ' · Cuernos ' + cuernos : '') + (bultos ? ' · Bultos ' + bultos : '') + (comida ? ' · Comida ' + comida : ''),
  descargaste: (n) => 'Bajaste ' + n + (n === 1 ? ' porción' : ' porciones') + ' de carne para la banda.',
  pistaEnElMapa: 'El sur, para el lado de las Llanuras: lo marcaste en el mapa.',

  mapa: {
    titulo: 'El desierto',
    // (🦌 Lo que te marcan los cazadores.)
    caza: { venado: 'venados', berrendo: 'berrendos', guanaco: 'guanacos' },
    tu: 'Tú',
    campamento: 'Campamento',
    granja: 'Granja',
    rennick: 'Rennick',
    pista: '¿Rennick?',
  },
  // ⚖️ La ley del campo (world/ley.js).
  /** 🚶 La gente de Paso del Oro (world/vecinos.js). */
  gente: {
    contoCrimen: 'Alguien salió de la oficina del sheriff. Ya saben lo que hiciste.',
    contoFalta: 'El que tiraste fue a quejarse con el alguacil.',
    mataste: (quien) => (quien === 'ley' ? 'Lo mataste delante de un alguacil.' : quien === 'testigo' ? 'Lo mataste. Alguien lo vio y corre a la oficina del sheriff.' : 'Lo mataste. Nadie lo vio.'),
    // 🙌 Robarle a punta de pistola.
    robar: '[E] Robarle',
    culatazo: '[E] Culatazo',
    bajate: 'Bájate del caballo para robarle',
    robaste: (plata, cuentas) => 'Le sacaste $' + plata + '. ' + cuentas,
    vaAContar: 'Cuando dejes de apuntarle, va a ir a contárselo al sheriff.',
    desmayado: 'Quedó desmayado. Cuando despierte no va a contar nada.',
    desmayadoVisto: 'Quedó desmayado, pero alguien lo vio y corre a la oficina del sheriff.',
    saca: '¡No levanta las manos: saca el revólver!',
    // 🔫 Los de la cantina que pelean.
    sacan: '¡En la cantina sacan las armas!',
    provocaste: (quien) => (quien === 'ley' ? 'Abriste fuego en la cantina delante de un alguacil. Eso es un crimen.'
      : quien === 'testigo' ? 'Abriste fuego en la cantina. Alguien corre a contárselo al sheriff.'
      : 'Abriste fuego en la cantina. Todos te vieron: el sheriff se va a enterar.'),
    escopeta: '¡El cantinero saca una escopeta de dos caños de debajo de la barra!',
    matasteArmado: (quien) => (quien === 'ley' ? 'Lo mataste delante de un alguacil. Te estaba tirando, pero igual cuenta.'
      : quien === 'testigo' ? 'Lo mataste. Te estaba tirando, pero alguien lo vio y corre a la oficina del sheriff.' : 'Lo mataste. Te estaba tirando, y nadie lo vio.'),
  },
  // 🔪 El cuerpo a cuerpo (la ruedita del mouse, como en el tren).
  mano: {
    noqueaste: 'Lo dejaste desmayado. Cuando despierte va a dar la alarma.',
    noqueasteVisto: 'Lo dejaste desmayado, pero los otros lo vieron.',
    despierta: 'El que desmayaste se despertó y da la alarma.',
    despiertaLey: 'El alguacil que desmayaste se despertó. ¡Te buscan!',
    bajate: 'Bájate del caballo para pelear cuerpo a cuerpo.',
  },
  ley: {
    alto: '¡ALTO! ¡MANOS ARRIBA!',
    // 📟 El telegrama de la oficina del sheriff: de dónde vienen.
    telegrafo: (lugares) => 'Telegrafiaron pidiendo ayuda: vienen jinetes de ' + lugares + '.',
    rendirse: '[H] RENDIRTE',
    fuego: '¡Es el Cuervo! ¡Fuego!',
    // 🎖️ El sheriff Dagget.
    // ⚖️ Entraste a la oficina del sheriff armado y con recompensa.
    oficina: { armado: '¡Es el del cartel, y viene armado! ¡FUEGO!' },
    dagget: {
      sale: 'El sheriff Dagget sale de la oficina con su Winchester.',
      suelta: '¡SUELTA EL ARMA, CUERVO!',
      salen: (n) => (n === 1 ? 'Sale un alguacil más de la oficina.' : 'Salen ' + n + ' alguaciles más de la oficina.'),
      muere: (cuentas) => 'Mataste al sheriff Dagget. Sus hombres se quedaron sin quien los mande. ' + cuentas,
      volado: 'El sheriff Dagget murió en la explosión. Sus hombres se quedaron sin quien los mande.',
    },
    teVigilan: 'Los alguaciles te reconocieron. No tienen de qué acusarte, pero no te sacan los ojos de encima.',
    teSoltaron: 'Los alguaciles te perdieron de vista. Van a buscar tus huellas.',
    ahiEsta: '¡Ahí está! ¡Es él!',
    aguaBorra: 'El agua borra tus huellas.',
    piedraBorra: 'En la piedra no quedan huellas.',
    puebloBorra: 'Tus huellas se pierden entre las de todo el pueblo.',
    mataste: (cuentas) => 'Mataste a un alguacil. ' + cuentas,
    sinAlguaciles: (pueblo) => pueblo + ' se quedó sin alguaciles por unos días.',
    matasteSoldado: (cuentas) => 'Mataste a un soldado. ' + cuentas,
    sinSoldados: 'El fuerte va a tardar unos días en mandar otra patrulla.',
    vaAvisar: (pueblo) => 'Uno de ellos sale a pie hacia ' + pueblo + ' a avisar a los alguaciles.',
    nadieAvisa: 'Ya no queda nadie que vaya a avisar. Nadie sabe que fuiste tú.',
    despiertan: '¡Arriba! ¡Nos atacan!',
    siLlegaCola: ' (cuando la noticia llegue al pueblo)',
    siLlega: ({ recompensa, fama, honor }) => 'Te vieron. ' + (honor ? 'Honor ' + honor + '. ' : '') + 'Si la noticia llega al pueblo: Recompensa +$' + recompensa + (fama > 0 ? ' · Fama +' + fama : '') + '.',
    llegoNoticia: (pueblo, { recompensa, fama }) => 'La noticia llegó a ' + pueblo + '.' + (recompensa ? ' Recompensa +$' + recompensa : '') + (fama > 0 ? ' · Fama +' + fama : ''),
    vaAvisarACaballo: (pueblo) => 'Uno de ellos ensilla y sale al galope hacia ' + pueblo + ' a avisar a los alguaciles.',
    salenSoldados: (fuerte) => 'Tu fama llegó a ' + fuerte + ': salieron soldados a buscarte.',
    // (🏘️ En el pueblo: world/ley.js, etapa 8.)
    // 🧾 La multa (world/ley.js).
    multaLlama: '"¡Eh, tú! Quieto ahí."',
    multa: (tipo, monto) => (tipo === 'atropello' ? '"Casi matas a esa gente. Son $' + monto + '." [E] para pagar.' : '"Aquí no se galopa, forastero. Son $' + monto + '." [E] para pagar.'),
    multaCartel: (monto) => 'MULTA: $' + monto,
    multaPagar: (monto) => '[E] Pagar $' + monto,
    multaPagada: (monto) => 'Pagas $' + monto + '. "Que no se repita."',
    multaSinPlata: 'No tienes con qué pagar.',
    noPagaste: (r) => 'No pagaste la multa. Tu recompensa sube $' + r + '.',
    aCaballoPueblo: 'Los alguaciles corren a sus caballos. Vienen detrás de ti.',
    // 🚧 El cerco (world/ley.js).
    cerco: {
      rodean: 'Los alguaciles te rodean: apuntan a la puerta y a las ventanas, y a la puerta de atrás.',
      llegan: 'Llegó la patrulla a caballo. Se bajan para entrar a buscarte.',
      salen: 'Salen más alguaciles de la oficina del sheriff, corriendo hacia aquí.',
      // ⚖️ (Estás en la oficina misma: vienen por la calle.) (🐛 Juez: se llamaba `llegan` y pisaba el de la patrulla.)
      lleganCalle: 'Llegan más alguaciles corriendo por la calle.',
      // 🧨 El que prende la dinamita para tirarla por la ventana.
      dinamita: '¡Sal de ahí o te volamos! Un alguacil prendió un cartucho de dinamita.',
    },
    partida: (pueblo) => 'En ' + pueblo + ' arman una partida para salir a buscarte.',
  },
  // 🎯 Los cazarrecompensas (CAZARRECOMPENSAS.md). (🔁 `varios`: "los hermanos Dade" va en plural —decía "los hermanos
  // Dade tomó tu cartel"—.)
  cazadores: {
    tomo: (n) => 'Se corre la voz en los pueblos: ' + n + (varios(n) ? ' tomaron' : ' tomó') + ' tu cartel.',
    vuelve: (n) => 'Se corre la voz: ' + n + (varios(n) ? ' volvieron' : ' volvió') + ' a tomar tu cartel.',
    alto: (n) => n + ': «Se acabó. Ven conmigo y nadie sale herido.» ([H] para rendirte)',
    fuego: (n) => '¡' + n + '! Vienen a matarte.',
    emboscada: (n) => '¡Una emboscada! Son ' + n + '. Te estaban esperando.',
    aCaballo: (n) => n + (varios(n) ? ' corren a sus caballos. Vienen' : ' corre a su caballo. Viene') + ' detrás de ti.',
    huye: (n) => n + ' huye herido. Va a volver.',
    jura: (n) => n + ' huye y jura que va a volver por ti.',
    mataste: (n) => 'Mataste a ' + n + '.',
    abandona: (n) => 'Dicen que ' + n + (varios(n) ? ' dejaron' : ' dejó') + ' de buscarte.',
    teRemata: (n) => n + ' se acerca a rematarte.',
    teLleva: (n) => n + ' te lleva preso.',
    prueba: (n) => '[Prueba] Recompensa $200. ' + n + (varios(n) ? ' tomaron' : ' tomó') + ' tu cartel.',
  },
};

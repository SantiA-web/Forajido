# FORAJIDO — prototipo, fase 2 (paso A)

Western pixel art de asaltos a trenes.

La fase 1 preguntaba si asaltar **un vagón** era divertido. La respuesta fue que
sí, y ahora la pregunta cambió: **el tren entero son siete vagones y una sola
salida**, y lo que hay que averiguar es si eso genera la duda de "¿un vagón más,
o me bajo ya?".

Sigue sin haber arte: todo son rectángulos de colores a propósito.

---

## Cómo jugar

Doble clic en **`jugar.bat`**.

Se abre una ventana negra (el servidor) y el navegador con el juego.
Dejá la ventana negra abierta mientras jugás; para cerrar todo, `Ctrl+C` ahí.

**O en un solo archivo, sin servidor:** clic derecho en **`armar-archivo.ps1`** →
"Ejecutar con PowerShell". Deja **`Forajido-jugar.html`** en la carpeta del
proyecto: todo el juego adentro de un único HTML que se abre con doble clic, sin
servidor ni internet, y que se puede copiar a otra compu o a un pendrive. No se
actualiza solo: después de cambiar el juego, hay que volver a armarlo. No se sube
a git (es un resultado, no código).

## El estilo nuevo (en construcción, se prueba con `F9`)

El juego se está pasando a **pixel art de verdad**: todo el cuadro en una
grilla de puntos de 3×3 (640×360 en un monitor de 1080), una **paleta cerrada
de 48 colores**, la gente de 27 puntos sin cara, dibujada a mano, y la
**luz por escalones** (el día y la noche salen del mismo dibujo). Mientras se
dibuja, el juego sigue con el dibujo de hoy: **`F9` prende y apaga la
prueba** (o abrí el juego con `?nuevo` en la dirección). **Ya están dibujados el
vagón de pasajeros por dentro** y **el comedor** (el de la gente común: mesas de madera pelada con vajilla de lata, bancos con la gente sentada a la mesa comiendo y tomando del jarro, y el que duerme acostado con el sombrero en la cara, cortinas gastadas abiertas de día y cerradas de noche) **y el dormitorio** (camarotes de madera barnizada con su cama, el lavatorio o una alfombra gastada, y la cortina de paño que de noche se cierra y tapa la vista) **y primera clase** (sillones de terciopelo verde con su mesita y su vela, la alfombra del pasillo, cortinas hasta el piso y una barra con su estante de botellas y una puertita vaivén; detrás de la barra, con clic derecho, se tira por encima), de día (el sol entra por los ventanales) y de
noche (los faroles de la pared), **y vos adentro del vagón**, en las 8
direcciones, corriendo, agachado y con las tres armas (el revólver con el codo doblado, y el brazo recto cuando apuntás con clic derecho o disparás); **los guardias comunes** (con el uniforme bordó y la estrella: el revólver en la funda mientras patrullan, lo sacan al pelear; sentados de franco con las cartas, rendidos de rodillas, tirados en el piso) **y los pasajeros** (sentados leyendo el diario, barajando, mirando por la ventana o revisando la maleta; de noche, dormidos; y muchos fuman: los guardias cuando paran o juegan, los pasajeros sentados), cada uno con su cuerpo (normal, gordito, flaco o de hombros anchos; de perfil, la panza del gordito queda en su lugar mientras camina y los brazos pasan por delante y por detrás), su barba y su ropa (la mitad de los guardias con chaqueta); **los guardias especiales**: el Encargado del tren (gorra de plato, saco azul marino y la cartera), el blindado (la placa de acero), el Pistolero (de negro, un revólver en cada mano) **el Sheriff** (sombrero alto con la estrella, guardapolvo de cuero que se abre al correr y la estrella grande en el pecho) y **el Cazarrecompensas** (el sombrero de ala más ancha, la capa roja que vuela cuando corre y el estado del jefe en la orilla, del lado de la luz); lo demás todavía es el dibujo viejo pasado por
la grilla y la paleta, y se ve tosco: cada etapa lo va reemplazando. El plan está en NOTAS-DISENO.md, "EL ESTILO NUEVO".

## La vista: tres cuartos (en construcción)

El juego **llena la pantalla en cualquier monitor**, sin bordes y sin perder
nitidez. Se dibuja a través de una **lupa fija de ×4**: una unidad del mundo se
pinta con 4×4 puntos de pantalla, así el arte puede tener detalle sin que cambie
ninguna medida de la lógica. Lo que cambia de un monitor a otro es cuánto mundo
se ve: 480×270 unidades en 1920×1080, 640×360 en 2560×1440 y 342×192 en
1366×768, donde se ve menos. El campamento, el pueblo, los interiores, el mapa y
la tienda están armados para una pantalla fija, así que en un monitor chico
bajan su propia lupa hasta entrar. **[ALT+ENTER]** pone la pantalla completa
desde el juego; F11 también sirve.

Se ve desde arriba en **tres cuartos**, como Stardew Valley o los Zelda
de SNES: se ve el frente de las cosas, y lo que está más adelante tapa a lo de
atrás. Se está pasando por etapas, primero el tren:

| Etapa | Qué | Estado |
|---|---|---|
| A | El orden de dibujo: paredes, asientos, carga y el resto con volumen, y todo ordenado por dónde tiene los pies | ✅ |
| B | La gente en **sombras cabezonas** (lo que se ve hoy; ya está diseñado su reemplazo, ver abajo): siluetas negras y sombrerudas (14 a 19 px) donde el color sale de los detalles —el pañuelo, la insignia, la estrella, la capa—, en 8 direcciones y caminando. El estado de los guardias va en los ojos y encima de la cabeza: un "?" que se va llenando o un "!" fijo mientras pelean. El jugador se agacha detrás de la cobertura, los guardias se sientan de franco y se rinden con pañuelo blanco, y en el galope vas en silueta sobre el caballo de siempre. La caja que recibe las balas no cambió | ✅ |
| C | Las cosas: botín, puertas, cajones, barriles, dinamita, balas | Falta |
| D | El techo | Falta |
| E | El galope en tres cuartos: del tren se ve la pared y la tapa del techo (y lo que llevan los vagones abiertos), del caballo el lomo y la montura, del jinete el ala del sombrero, y el desierto llena la pantalla. Al girar con W o S el caballo cambia de pose (nueve): se lo ve alejarse hacia las vías o venir de frente hacia abajo. Corre con pose de carrera (cuello estirado, cola y crin al viento, el jinete echado hacia adelante), las patas pisan justo cuando suena cada golpe del "tucu-TÚN", y cada pisada levanta una nube de polvo que queda atrás. Mientras estás lejos asoma el cielo arriba de todo. Se juega igual | ✅ |
| F | Mirar los 13 vagones | Falta |
| G | El campamento y el pueblo | Falta |
| H | Los interiores del pueblo (la tienda ya se ve de cerca y de perfil) | Falta |

**La gente a 80 px.** Las sombras cabezonas quedaron atrás: ahora es **gente
curtida**, con más resolución, caras con expresión, piernas largas, trote con
empuje y el revólver en las 8 direcciones. Se decidió jugando una prueba
aparte, en `prototipos/gente-80px/` (doble clic en `Prueba-72.html`).
**Hechas las etapas 1, 2 y 3:** el motor dibuja con la lupa de ×4; toda la gente
—vos, los guardias, los pasajeros, los jefes, los caídos— usa el dibujo nuevo, y
el vagón también: tablas con veta y clavos, paredes de tablones, ventanillas con
reflejo, asientos con respaldo y cajones con fleje. El archivo viejo
`data/siluetas.js` ya no existe; con la **4** se redibujaron las balas, el
fogonazo, el botín, la dinamita, los barriles y la mercadería, y con la **5** el
caballo con su jinete —que ahora es una persona del juego y no media— y el
desierto, uno solo para el galope y para los costados del tren. La **5b**
terminó el caballo: dejó de ser dos rectángulos con patas y pasó a dibujarse
punto por punto con medidas de caballo de verdad (el anca redonda, el ijar, la
paleta, la crin, el ojo), **el giro dejó de ser sólo el cuello** —ahora el
cuerpo se acorta y se ladea, el anca o el pecho asoman de punta y las patas
convergen— y el jinete **reacciona**: se dobla de la cintura en vez de
deslizarse, gira de a poco pasando por el tres cuartos, amortigua el rebote del
lomo y lleva las riendas.

**Y en la 5c el caballo dejó de dibujarse con código.** Después de cinco
versiones dibujadas —cada una con su defecto: demasiado larga, sin contraste,
sin forma— Santi generó la suya con una página de pixel art, y esa entró tal
cual: una hoja de ocho cuadros de galope por cinco direcciones, metida adentro
de un `.js` para que viaje con el archivo de un solo clic. El jinete, las
riendas, el polvo y el enganche de los cuadros al sonido de los cascos siguen
siendo nuestros. La lección quedó escrita en NOTAS-DISENO.md y es corta: **un
caballo no se calcula**.

Y el **jinete** se rehizo dos veces encima de eso, porque con el caballo bueno
se veían todos sus defectos: primero dejó de ir sentado como un pasajero del
vagón y pasó a ir **a horcajadas**, con la montura y el estribo dibujados por
él (el sprite es un animal pelado); después dejó de ir **tirado para atrás**
—había un signo cambiado que lo echaba más atrás cuanto más fuerte galopaba—,
llevó las **dos manos a las riendas**, y las piernas se abrieron hasta pasar el
costado del animal, que es lo único que se le ve de atrás. El **Mustang** ya no
es el mismo caballo: se le cambia el tono a la hoja y se le deja la luz, así que
un pelaje nuevo son cuatro números.

Y con el caballo y el jinete ya bien, **el tren visto desde afuera pasó a ser lo
peor de la pantalla** —y, medido, también lo más caro: un vagón costaba entre 40
y 102 llamadas de dibujo POR CUADRO, más de la mitad del cuadro entero. Ahora se
arma una vez por tipo de vagón y se estampa (7 llamadas), el dibujo va al doble
de fino —el mismo pixel que el caballo— y con eso entraron gratis las tablas de
la pared, las ventanillas con reflejo, las puertas, lo que hay debajo del vagón
y **la sombra en el piso**, que era lo que más hacía falta: el caballo tiraba la
suya y el tren no tiraba ninguna.

En la **6** las pantallas fijas dejaron de tener gente de tres rectángulos: el
campamento pasó a tres cuartos (con cielo, horizonte y sus cosas sólidas), el
pueblo y los interiores tienen la misma gente del tren, los muebles tienen
volumen y el caballo es el sprite en todos lados. Y en la **7, la última**, el
techo que pisás es el mismo que ves desde el caballo: la linterna de los coches,
la pasarela de los furgones, las chapas del blindado y la garita del cabús.

**La mudanza a la resolución nueva está terminada.** Queda una sola cosa
anotada: el caballo de la pantalla de compra del establo sigue dibujado con
código, porque tiene un ciclo de comer que el sprite no tiene (se puede cambiar
cuando haya una animación de "comer" generada con la misma página). El detalle
y los números están en NOTAS-DISENO.md ("La gente curtida a 80 px" y las
etapas 3 a 7).

**Es sólo dibujo.** Lo que recibe las balas y choca sigue siendo la misma caja
de siempre, a la altura del cuerpo: la cobertura, la puntería y todo lo medido
siguen iguales. Las alturas se ajustan en `CONFIG.tresCuartos`.

- **La pared del fondo** mide 20 px, con su cara y sus ventanillas, y tira
  sombra sobre el piso.
- **La pared de adelante**, vista desde adentro, es sólo un borde, para no
  esconderte a nadie; **desde afuera** muestra su cara alta, colgando por debajo
  del vagón. Lo mismo las divisiones que tienen adentro detrás.
- **Los jinetes de arriba del tren** quedan detrás de la pared del fondo: se los
  ve **en silueta** a través de ella, con el gesto de apuntar incluido.

> ¿Por qué hace falta un servidor? Porque el juego usa módulos de JavaScript
> (`import` / `export`) y los navegadores los bloquean si abrís el `index.html`
> directamente desde el disco. El servidor no instala nada: es un script de
> PowerShell que ya viene con Windows.

## Controles

### El campamento (donde empieza y termina todo)

El juego **empieza en tu campamento**, de noche. Te movés con `W A S D` y usás
las cosas con `E`. No te podés alejar mucho: el límite es hasta dónde llega la
luz de la fogata, y el suelo se apaga antes de que llegues al borde.

| Qué hay | Qué hace |
|---|---|
| **La fogata** | Sentarte. Y es el reloj: **encendida = de noche** |
| **El poste** | Tus caballos: **`E` lo atiende y elegís cuál montás, `F` montás y salís al campo** (el pueblo está en el campo; `[M]` el mapa, `[E]` entrar o volver; por los caminos andan carretas: apuntale al conductor para frenarla y `[E]` para asaltarla; si alguien te ve, la ley sale a buscarte: alguaciles por el crimen, soldados según tu fama; en el alto, `[H]` te rinde) |
| **La carpa** | **Dormir: cambia de día a noche y al revés** |
| **El cajón** | **Con qué salís: elegís entre todas las armas que tenés** |
| **El cartel** | **El mapa de rutas: por acá salís a robar** |

El caballo es lo único con dos verbos, porque es lo único que además de ser una
cosa es un vehículo. Y `F` es el mismo botón con el que volvés desde el pueblo:
montar es el verbo de viajar, para los dos lados.

**Y el campamento es donde te equipás, no el pueblo.** En la tienda se COMPRA;
acá se ELIGE, gratis y a cualquier hora. Comprar el Smith no te hace perder el
Colt: queda en el cajón, y volver a él es abrirlo y elegirlo. Lo mismo con el
acero y con los caballos en el poste. Ir hasta el pueblo es para conseguir algo
nuevo, nunca para cambiarte de ropa.

### Paso del Oro, dentro del campo

El pueblo ya no es una pantalla aparte: está en el campo y se entra a caballo por la calle. Adentro de **la cantina,
la oficina del sheriff, la armería, la casa de empeños y el establo se entra caminando**: el techo se levanta y
adentro está su gente. `E` habla: el armero y el caballerizo te abren su tienda, el perista te compra lo que
traes. La armería y el establo cierran de noche. Si estás debajo de un techo, se ve transparente.

La ley del pueblo: dos alguaciles de día y Dagget, que sale cuando hay tiros; el telégrafo llama a las patrullas
(`E` en el poste corta el cable). Los cazarrecompensas te buscan según tu recompensa.

### El pueblo (`F` en el caballo)

Una calle de tierra, de día, más ancha que la pantalla: hay que recorrerla.
`E` entra o habla, `F` te devuelve al campamento desde tu caballo.

**A los cuatro locales se entra**, y cada uno es un lugar con su gente:

| Dónde | Cuándo abre | Qué hay adentro |
|---|---|---|
| **Establo** | **Sólo de día** | **Los caballos, y se los puede ir a ver** |
| **Armería** | **Sólo de día** | **Las armas, y se las puede ir a ver.** El armero vende dos cosas: fuego y **acero** (cuchillo y hacha) |
| **Cantina** | Siempre | Contratar compañeros. Barra, mesas y **mesa de póker** |
| **Oficina del Sheriff** | Siempre | **Tu cartel de "se busca", a cuánto estás de la horca, y el ayudante que por el doble lo hace desaparecer** |
| **Casa de empeños** | **Siempre** | **El perista: acá se vende lo que sacaste del tren de carga** |

**El perista abre cuando los demás cierran**, y es lo único que hay que saber del
personaje: el establo y la armería son negocios honestos con horario. Está en la
**última puerta de la calle**, pegado a la oficina del sheriff — el que te compra
lo robado trabaja a dos puertas de la ley y nadie dice nada. No hace falta
escribirlo: se lee caminando.

De noche, **las ventanas encendidas te dicen desde lejos cuáles están
abiertos**: no hace falta caminar hasta la puerta para que te digan que no.

Y hay vecinos con los que se puede hablar, en la calle y adentro. La cartelera
del sheriff funciona de verdad — es donde tu recompensa está escrita en una
pared.

### La tienda: el que vende te pregunta

Al **armero** y al **caballerizo** no les hablás: te preguntan.

```
"¿Y? ¿Qué desea?"
   ▸ COMPRAR UN CABALLO
     NADA, GRACIAS
```

`W/S` para elegir, `E` para aceptar, `Esc` para cortar. Mientras hablás no te
movés, y **"nada, gracias" es una respuesta**, no un botón de cerrar: el tipo
te contesta.

Si le decís que sí, **vas a ver la mercadería de cerca**: los caballos en su
corral, las armas sobre el paño del mostrador. Es la única pantalla del juego
que se ve **de perfil y de cerca** — en todo el resto mirás desde arriba a un
tipo que camina. Un caballo que ves de cerca se elige; uno que leés en una
lista se calcula.

**Y los caballos están vivos.** Respiran, sacuden la cola, mueven una oreja,
parpadean, aflojan una pata — y cada nueve segundos **bajan la cabeza al
pasto, mastican y la vuelven a subir**. No hay 3D: el volumen sale de que cada
parte del animal se dibuje con cuatro tonos y las esquinas comidas, y la
profundidad de que las dos patas del lado de allá vayan más apagadas y
corridas unos píxeles.

| Tecla | Qué hace |
|---|---|
| `A` / `D` | Pasar de uno al otro |
| `Esc` | Volver, **parado donde estabas** |

**El que ya tenés está en la lista**, marcado, porque la pregunta de una tienda
nunca es "¿me sirve?" sino **"¿es mejor que el que tengo?"**. Cada barra lleva
además **una rayita clara en donde está el tuyo hoy**: la comparación entera,
en un píxel, sin un solo número escrito.

Más lleno es mejor, siempre — salvo el **RUIDO** de un arma, que va en rojo:
ése es lo único que se compra queriendo que sea bajo.

También se llega caminando hasta el mostrador o los pesebres, sin hablar con
nadie. Lo que más importa mirar tiene que ser lo más fácil de alcanzar.

**Parado frente al que querés, `[E]` lo compra.** Sin ese es tuyo. Si no te
alcanza la plata, te dice cuánto te falta y no cobra nada; si ya es tuyo,
apretar `E` de nuevo no vuelve a cobrarte. Comprar y equipar son el mismo
gesto — hoy no hay más de un arma o un caballo a la vez, así que no hace
falta un paso aparte para "usarlo".

Y **contratar compañeros** en la cantina sigue sin existir: es un sistema mucho
más caro y no depende de esto.

### El día y la noche

**Dormir en la carpa da vuelta la hora**, y eso decide qué podés hacer: el
establo y la armería cierran de noche. Dormir deja de ser "pasar el tiempo" y
pasa a ser abrir la mitad del pueblo y cerrar la otra.

**No hay reloj en pantalla en ningún lado.** La hora la dicen la luz y la
fogata del campamento (encendida de noche, apagada de día) — lo que se puede
mostrar no se escribe, igual que el aro del ruido o la marca del salto.

> **El galope sí se ve distinto según la hora:** de día el desierto es de arena,
> el mismo ocre que rodea al campamento, y de lejos se ve el sol; de noche la
> tierra es oscura, de lejos asoman la luna y las estrellas, y el tren pasa con
> las ventanillas prendidas. Con tormenta el cielo va gris. Pero es sólo el
> paisaje — se roba igual. El asalto no cambia nunca, y tiene sentido: adentro
> de un vagón la hora no se ve. Los trenes nocturnos de verdad, con la escolta
> dormida y todo lo demás, son una vuelta aparte.

**De noche, la mayoría de los pasajeros duerme** (tres de cada cuatro): sentados
o en la litera del dormitorio, con una "z" encima. **El que duerme no te ve**, así
que de noche se puede cruzar un vagón entero y robarlo sin que nadie grite. Pero
**un tiro o una explosión los despiertan a todos, asustados**, un grito cerca los
despierta, y el que estás robando abre los ojos con el revólver en la cara.

**Y el pueblo tiene cielo.** De día es un azul polvoriento que se va aclarando
hacia el horizonte, con una loma detrás de las fachadas; de noche el mismo cielo
bajo el velo se lee como un atardecer. Es el único color frío del juego, y está
para que los ocres de todo lo demás se lean como cálidos: hasta que existió, el
cielo del pueblo era del mismo marrón que la tierra.

**El campamento de día tiene sombras y desierto alrededor.** Todo lo que hay en
el claro —la carpa, el cajón, el cartel, los postes, el caballo, vos— tira su
sombra para el mismo lado, y afuera del círculo de tierra pisada hay matorrales
y piedras. De noche no: ahí la única luz es la fogata, y el fondo negro significa
que la luz se termina.

Después de cada asalto volvés acá, con lo que hayas juntado y con la
recompensa que te hayas ganado. Ese ciclo —campamento, tren, campamento— es lo
que hace que un asalto tenga consecuencias en el siguiente.

### El mapa de la región (el cartel del campamento)

Un mapa de papel de la época: tinta marrón, manchas de humedad, rosa de los
vientos, y las vías dibujadas con el travesaño clásico del ferrocarril. Es la
única pantalla del juego que se maneja **con el mouse** — en todo el resto sos
un tipo que camina; acá sos un tipo mirando un papel.

| | |
|---|---|
| Mover el cursor por una vía | La resalta y el cartucho de abajo te dice qué tramo es |
| **Un puntito con humo avanzando** | **Ese ramal tiene un tren andando ahora** |
| Clic izquierdo | Salís a alcanzarlo |
| `Esc` o clic derecho | Doblás el mapa y volvés al campamento |

**Las vías son CIRCUITOS, no idas y vueltas.** Un tren no llega a un punto y se
vuelve marcha atrás por donde vino: hace una vuelta completa — sale de una
estación, para en unas cuantas y termina volviendo a la misma de donde salió.
Hay **cuatro circuitos** que se cruzan entre sí, dos de ellos con **túneles**:
donde la vía entra en la sierra se corta, sigue punteada por debajo del cerro y
tiene una boca dibujada en cada extremo.

**Y dos líneas que vienen de otra región.** Entran por el borde derecho del
papel, cruzan y se pierden por otro lado. Ésas no dan la vuelta: se van, y esa
vía queda **sin ningún tren** un rato hasta que asoma el próximo. Son la costura
con las regiones que todavía no existen, y de paso le enseñan al mapa algo que
ninguna otra vía puede — que a veces no hay nada que robar y hay que esperar.

Hay una mina y un puesto abandonado además de los pueblos, porque no todo ramal
une dos ciudades. Y el **Ramal del Puesto** está muerto, en tinta más clara: que
uno no sirva es lo que hace que el mapa se lea en vez de mirarse.

### El tren que ves es un tren de verdad, y va cambiando solo

**El cartucho no inventa un tren cuando lo mirás: te lee el que está dando
vueltas ahí.** Cada tren tiene su tipo, su escolta y su formación de vagones, y
los va cambiando mientras recorre su circuito:

| Cuándo | Qué le cambia |
|---|---|
| **Al pasar por una parada** | **La escolta.** Puede subir, bajar o quedarse igual: en cada estación sube y baja gente armada |
| **Al cerrar la vuelta** (volver a su terminal) | **El tren entero.** Ya no es el mismo servicio: otro tipo, otra formación |

Señalando una vía, el cartucho te dice **qué tren es, una pista de su carga, con
cuánta escolta viaja y dónde para próximo** — todo antes de salir a buscarlo. Y
la vía señalada te **marca sus paradas en el mapa**: un anillo en cada estación
donde para, y uno doble rojo en su terminal, que es donde deja de ser este tren.

Esa última línea es la que hace legible todo el sistema. Sin saber a dónde va,
ver la escolta cambiar sola se leería como que el juego hace trampa; sabiéndolo,
**esperar a que pase por una parada es una jugada** como cualquier otra.

> **Como todos los trenes andan a la misma velocidad, el tamaño del circuito
> decide cada cuánto cambian.** El Circuito de la Mina da la vuelta en ~22s y
> cambia de tren seguido; la Línea del Norte tarda más de un minuto y es "el
> tren de esa línea" durante toda tu visita. El tamaño dejó de ser decoración.

**Y el mapa sigue corriendo aunque no lo mires.** Dormir, comprar un caballo o
hacer un asalto entero mueve los trenes de verdad: al volver, los encontrás
donde llegaron, no donde los dejaste.

### El caballo tiene tres números, y los tres se sienten en la mano

| Stat | Qué es | Qué caballo |
|---|---|---|
| **Velocidad** | Qué tan rápido alcanzás la cola del tren | Con el **Criollo** (el que tenés al empezar) son ~11 s galopando a fondo, desde la esquina del desierto. |
| **Equilibrio** | Cuánto te perdona el salto al enganche | Con el Criollo, la mayoría de tus saltos van a salir sucios (despiertan el vagón) salvo que apuntes casi exacto. Con el Mustang, bastante menos. |
| **Resistencia** | Hasta qué enganche te alcanza el aliento antes de quedarte sin fuerzas para seguir acelerando, **y cuánto dura el asalto** | El Criollo llega al **3º**. El Mustang, más rápido pero más corto de aliento, llega al **2º** y no más. |

**Ningún caballo es estrictamente mejor que otro.** El Mustang es el que
elegís si querés entrar rápido y bajarte pronto; el Criollo, lento y torpe
para caer, es el único que hoy te deja empujar hasta el tercer enganche.

**El reloj del asalto es tu caballo.** Mientras estás adentro, el caballo trota
al lado del tren y se va cansando. Arriba, en el medio, hay **una herradura y una
barra** que se vacía: es cuánto le queda. Cuando falta poco la barra se pone roja
y la herradura **titila**. Si se vacía, el caballo no da más y se queda atrás, y
sin caballo no hay cómo bajarse: te agarran en la estación.

Cuánto aguanta depende del tren y del caballo. El tren pone la base (180 s el de
pasajeros, 216 s el de carga, que va más lento y cansa menos) y la resistencia la
multiplica:

| Caballo | Resistencia | Tren de pasajeros (180 s) | Tren de carga (216 s) |
|---|---|---|---|
| Criollo | 5 → ×1,2 | **216 s** | **259 s** |
| Mustang | 2 → ×0,8 | **144 s** | **173 s** |

Lo que galopaste para adelantarte en la llegada ya viene descontado: la barra
arranca un poco gastada, porque el caballo llega cansado.

### Galopando a la par del tren (antes de subir)

Arrancás **en una esquina del desierto**, abajo y muy atrás. **El tren se ve
desde el primer segundo**: chiquito, allá arriba a la derecha, con la vía
llegando hasta él. No galopás hacia un horizonte vacío — galopás hacia algo que
tenés a la vista todo el tiempo.

**Y el desierto tiene hora.** De día es de arena, el mismo ocre que rodea al
campamento — porque es el mismo desierto. De noche es tierra oscura y lo único
que se recorta son las siluetas.

**Y la cámara se va cerrando sola.** Al principio el tren mide cuatro baldosas y
ves el desierto entero; a medida que te acercás, la escena se cierra hasta
quedar a la misma escala que el asalto. Nadie te avisa que estás llegando: se ve.

**Y se cierra cuando estás cerca del tren, no sólo cuando avanzás.** Si llegás a
la par de la cola pero bien al sur, la cámara sigue abierta lo justo para que
entren las ventanillas del tren arriba y tu caballo abajo; a medida que subís
hacia la vía, se cierra. Pegado al tren, para saltar, va a escala 1 y quieta.

**No se galopa por un pasillo.** Estás casi trescientos píxeles por debajo de la
vía, así que llegar al tren es una **diagonal larga y libre** — elegís tu propia
línea, esquivando **rocas, arbustos y cactus**. Y esquivar
no es gratis, porque cuanto más te arrimás al tren más te ven.

**Y no todos estorban igual.** La roca es lo único sólido de verdad y la que más
lugar ocupa; el arbusto es ancho y te enreda; y el cactus es alto pero de tronco
flaco. Por eso elegir POR DÓNDE pasar es una decisión y no sólo "esquivá todo":
siempre hay una línea barata y una cara.

**El caballo apunta a donde lo llevás, y no obedece al instante.** No manejás al
animal: manejás al jinete que tira de las riendas. El caballo tarda medio segundo
en terminar de virar, y cuando soltás sigue derivando un momento antes de
enderezarse. Es la diferencia entre conducir una máquina y montar un bicho.

### Y el tren se va. De verdad.

**El tren viaja a su propia velocidad y no te espera.** Si te quedás quieto, si
te demorás rodeando un cactus, si te comés una roca — el tren sigue, y lo ves
alejarse. Alcanzarlo es algo que tenés que hacer, no algo que pasa solo.

**Ahí es donde la velocidad de tu caballo significa algo nuevo:** no es sólo
cuánto tardás en llegar, es **cuánto te podés distraer**.

| | Galopando | Sin apretar nada |
|---|---|---|
| **Criollo** | le gana terreno al tren | **el tren se le va.** No puede demorarse |
| **Mustang** | le gana el doble | **le sigue el paso.** Puede rodear un obstáculo con calma |

Con el Criollo, cada segundo que no galopás es terreno perdido. Con el Mustang,
esquivar sale casi gratis. Es la misma stat de siempre, pero ahora se siente en
una decisión distinta: no "¿llego?", sino "¿me puedo dar el lujo?".

Se ve desde arriba, igual que el asalto: es el mismo tren, dibujado de verdad.

| Tecla | Acción |
|---|---|
| `D` o flecha derecha | **Galopar**: te adelantás, y gasta el caballo |
| `A` o flecha izquierda | Aflojar las riendas: te quedás atrás |
| `W` / `S` | **Acercarte o alejarte del tren** |
| **`Espacio`** | **Saltar** (hay que estar pegado y sobre un enganche) |

**Alcanzar la cola es gratis**: no gasta aguante y **no le come un segundo al
reloj del asalto**. Todo lo que te adelantes más allá, sí. Perseguir al tren no
es una decisión —lo tenés que hacer siempre— y un costo que no se puede evitar
no es un precio, es un número menos en el reloj.

> Ahí es donde va a pesar **la velocidad del caballo**: la brecha se cierra a
> su `sprintSpeed`, así que uno más rápido llega antes a la cola y le sobra
> reloj para adelantarse. Con la persecución corta de antes, la diferencia
> entre dos caballos era medio segundo — la stat existía en la ficha y no en
> las manos.

**Y se puede subir al techo.** Si estás pegado al **cuerpo** de un vagón (no a
un enganche) y ese vagón tiene techo, `Espacio` no salta: **abre una barra**
con un puntero que va y viene. El segundo `Espacio` la frena. **Verde** subís
en silencio, **amarillo** subís pero despertás el vagón, **rojo** no llegás.

Es la **única** barra de timing del juego, y es a propósito: el enganche tiene
un punto que apuntar y el techo no —es una franja entera—, así que ahí la
habilidad no tenía de dónde salir sola. El vagón de ganado va al aire libre y
**no tiene techo**: al lado de ése la marca no aparece.

### Arriba del tren

| Tecla | Acción |
|---|---|
| `A` `D` / flechas | Avanzar, agazapado (es como se va arriba: lento y en silencio) |
| **`A` `A` / `D` `D`** (doble toque y mantener) | **Sprint**: parado y rápido, con ruido. A los 2,5 s seguidos perdés pie y te vas al borde |
| **`Shift`** | **Cuerpo a tierra** (pasás por debajo del cartel) |
| **`Espacio`** | **Saltar** (el cajón; y desde el sprint, el hueco entre vagones) |
| `E` (mantener, en el borde) | Descolgarte al enganche, en silencio |

**Ojo que las teclas cambian acá arriba.** Adentro del vagón `Espacio` es
agacharse; en el techo es saltar, y `Shift` te tira cuerpo a tierra. Arriba ya
vas agazapado: parado sólo se va en sprint, y se paga con el riesgo de caerte.
Agazapado el salto no alcanza para cruzar de un techo al otro: hay que tomar
envión con el sprint.

**Con tormenta el techo es más difícil:** te agarrás menos del alero (40% en
vez de 60%; en el de carga 50% en vez de 70%), perdés pie a 1,5 s de sprint en
vez de 2,5, y agazapado vas más lento (42 en vez de 50).

**Los jinetes también te tiran arriba**, y cuánto te pueden pegar depende de
cómo vas: cuerpo a tierra por el medio, nunca; agazapado, poco (15% por tiro);
parado o en sprint, más (35%); en la curva de su lado, mucho (55%), aunque los
del otro lado no te pueden dar; y colgado del alero un solo tiro te suelta. A
los de este lado los ves levantar el arma; a los del otro lado, que van detrás
del tren, les asoma el sombrero y el caño por encima del techo cuando te apuntan.

**Si caés al hueco entre dos vagones**, te ves caer y golpear contra el
enganche antes de pasar adentro.

**Desde el techo también les tirás a los jinetes**, con tu arma de siempre y la
mira del mouse. Les podés tirar sólo donde ellos te pueden pegar a vos: cuerpo a
tierra en el medio no le tirás a nadie (la mira se pone roja), y en una curva,
sólo a los de ese lado. Los del otro lado cabalgan lejos y se ven por encima
del techo, más chicos, sobre el campo. Cada tiro despierta a los guardias del
vagón de abajo. Arriba los tiros son de galería, como en Wild Guns: ves el
fogonazo y dónde cayó la bala (chispazo rojo en el jinete, chispas en el tren o
una nube de tierra). Cuando le pegás a un jinete se sacude, salta un chorro
rojo, aparece una cruz en la mira y todo se frena un instante; si lo matás, se
le vuela el sombrero.

**Arriba mirás con el mouse, como adentro:** te movés con las teclas y el
cuerpo mira a la mira. Según dónde la pongas, mirás a cuatro lugares:

| La mira está… | Mirás… | Cómo se ve |
|---|---|---|
| A la altura del techo, adelante o atrás | Al **este** o al **oeste**, a lo largo del techo | De costado |
| Más abajo que el alero de acá | Al **sur**, a los jinetes de acá | De tres cuartos de frente, agazapado, apuntando con las dos manos y la vista baja |
| Más arriba que tu cabeza | Al **norte**, a los jinetes de allá | De tres cuartos de espaldas, echado hacia ellos |

Sobre la línea abierta de cada lado hay una **submirada**: con los de acá girás
un poco más hacia la pantalla, y con los de allá levantás la vista a la altura
de la cámara. Si caminás para un lado mirando para el otro, retrocedés
caminando de espaldas. En sprint el cuerpo va para donde corrés y sólo el brazo
apunta. Cuerpo a tierra y quieto, estirás el brazo con el arma hacia la mira. El
fogonazo sale de la boca del arma dibujada.

**Los jinetes van en dos líneas de cada lado**: la mitad pegados al tren y la
mitad abiertos, al costado de la vía (desde ahí pegan menos, y vos a ellos
también). Si herís a uno pegado, o le apuntás con el clic derecho un segundo,
se abre, y entra otro de los abiertos a tirarte: lo ves avisar mientras se
acerca, y dispara apenas llega.

- **Los carteles vienen hacia vos**, no están quietos: el tren avanza y te los
  lleva por delante. No se pueden rodear — o te agachás, o saltás.
- **Comerte uno cuesta caro**: perdés una vida, tardás en levantarte y, sobre
  todo, **el golpe delata dónde estás exactamente**. Los guardias de ese vagón
  dejan de adivinar.
- **El techo se corta entre vagón y vagón.** Hay que saltar el hueco, y para
  eso hay que llegar corriendo: un salto parado no cruza.
- **Los de abajo no te ven, pero te oyen.** Agachado no hacés ruido. Si te
  detectan, te tiran a ciegas hacia arriba.
- **Al vagón blindado no se baja desde el techo.** Se cruza por encima y nada
  más: la única llave sigue siendo la dinamita.
- **Te movés por todo el ancho del techo.** En el medio está el lomo, plano. A
  los costados, la curva: ahí **resbalás hacia afuera**, cada vez más rápido.
  Quieto donde empieza la curva te caés en 1,5 s; agachado, en 3. Caminando
  hacia adentro salís. Lo avisan la sombra de la curva, el polvito en los pies
  y la suela raspando.
- **Si pasás el borde, a veces te agarrás del alero** (6 de cada 10; en el tren
  de carga, que va más lento, 7). Colgado, mantené `W` (del lado de acá) o `S`
  (del de allá) un segundo para volver a subir. Los jinetes de ese lado te ven.
  Si te pegan o pasan 4 segundos, te soltás.
- **Caerte del tren termina el asalto**: perdés una vida, tu caballo te levanta
  y te vas con lo que llevás.
- **El pórtico cruza el techo entero; el cajón sólo ocupa el lomo**: lo podés
  saltar o rodear por la curva, arriesgándote a resbalar.

**Arriba, la vista cambia: el tren se ve de costado (vista lateral).** Corrés
por el techo de perfil, el cartel cuelga a la altura de tu cabeza y el cajón
está apoyado arriba, así que se ve sin pensar si agacharte o saltar. Moverte a
lo ancho del techo se ve así: en el medio caminás sobre la línea de arriba;
hacia el lado de allá te hundís detrás del techo y queda la cabeza; hacia el de
acá bajás por la curva que tenés adelante. Mientras resbalás, el borde hacia el
que vas se prende en naranja. Si los guardias de abajo te tiran, saltan
astillas del techo donde pasan las balas. La góndola es más baja que los coches.
Los jinetes de acá galopan delante del tren; los de allá, detrás. Al subir y al
bajar hay un fundido corto.

Te cruza el viento con polvo, el humo de la locomotora te pasa por encima de a
bancos (de noche, con chispas), el tren se mece y se oye el viento. De noche
se ven las ventanillas prendidas y el techo a la luz de la luna.

### Adentro del tren

**El vagón se está meciendo, y se nota en el piso.** El sol entra por los
ventanales y cae sobre las tablas, y el charco se inclina despacio: la base
queda clavada a su ventanal y la punta se va de un lado al otro. Entra sólo
por la pared del fondo —el sol está arriba, no abajo del tren— y de noche es
luna, apenas visible.

La luz **aclara lo que toca** en vez de pintarle un color encima: las tablas
siguen mostrando su veta, y el asiento, la carga o el guardia que queden en el
haz se ven iluminados.

**Y el sol va bajando mientras dura el asalto.** Al subir, el haz entra largo
y fuerte; a medida que corre el reloj se va apagando de a poco, hasta quedar
en la mitad de lo que aclaraba de más. Nunca llega a cero: el sol baja, no se
pone. El haz no tiene bordes: es pleno contra la ventana y se apaga de a poco
hacia los costados y hacia la punta.

**De noche el tren queda a oscuras** (55% del brillo, con un poco de azul de
luna), y cada 8 casillas, sobre el pasillo, cae un charco de **luz cálida** de
un farol que no se ve: las tablas, los asientos y quien pase por ahí quedan
iluminados, y el charco se hamaca con el mismo vaivén que la luz. De día no hay nada. Es sólo dibujo: los guardias ven igual de día
que de noche.

**Adentro de un vagón, la cámara también se mece**, con el mismo ritmo y para
el mismo lado que la luz y los faroles: las tres cosas se mueven juntas. Son 6 píxeles de cada lado, y entra y sale de a poco. En el
techo, en los enganches y en la plataforma de atrás no se mece. **Mientras
apuntás (clic derecho), la cámara se queda quieta**, como si el forajido
plantara los pies para tirar; al soltar vuelve a mecerse. La mira se queda
siempre debajo del mouse, y la bala va a lo que ves debajo de ella.

**Por los huecos entre vagones se ve la vía pasando**: el mismo desierto de los
costados, a la misma velocidad, con el terraplén y los rieles en el medio.

**En el enganche no hay pared.** Desde la pasarela les podés tirar a los
jinetes que van al costado del tren, y ellos te ven y te tiran a vos. Tampoco
te podés parapetar contra el aire: la única cobertura ahí son las puntas de los
vagones.

**La plataforma de atrás, la del caballo, es corta y tiene barandas**: dos
casillas, las dos de salida, con la baranda del vagón de ganado a los costados
(te podés parapetar detrás, pero no para una bala). Arrancás el asalto parado
ahí. Aunque sea más corta que un enganche, saltar a ella desde el caballo es
igual de exigente que saltar a un enganche.

No se mueve ni el tren ni la cámara: si se moviera el vagón se moverían con él
el piso, las paredes y vos, y en pantalla no pasaría nada. Lo que se lee como
movimiento es siempre una cosa moviéndose contra otra.

| Tecla | Acción |
|---|---|
| `W A S D` o flechas | Moverse |
| Mouse | Apuntar. **Apuntale al cuerpo**: a la cabeza, al torso o a las piernas, le pega igual |
| Clic izquierdo | Disparar |
| **Clic derecho (mantener)** | **Afinar la puntería.** A cubierto, además te asoma |
| **`Espacio` (mantener)** | **Agacharse**: mitad de velocidad, tardan el doble en verte |
| `Shift` | Pegarse a una pared o a un asiento (cubrirse) |
| **Ruedita del mouse** | **Golpe cuerpo a cuerpo.** Alcanza con moverla apenas, para cualquier lado |
| `F` | Lo mismo, por si preferís el teclado — **salvo al lado de un barril de pólvora, que lo empuja** |
| **`Q`** | **Encender un cartucho de dinamita** |
| Clic izquierdo (con la mecha encendida) | Lanzarla |
| `R` | **Recargar.** Mientras lo hacés caminás lento, como si fueras de costado |
| `E` (mantener) | Robar botín / **amenazar a un pasajero** / escapar |
| **`E` al lado del caballo** | **Colgar lo que llevás en las alforjas.** Soltá y volvé a mantener para escapar |
| **`TAB`** | **Abrir la mochila.** Y el tren no te espera: el reloj sigue corriendo |
| **Arrastrar** (mochila abierta) | **Acomodar un bulto**: lo agarrás con el clic izquierdo y lo soltás donde quieras |
| **Ruedita** (con un bulto en la mano) | **Girarlo**: así un atado largo se puede parar en una columna |
| **Clic derecho** (mochila abierta) | **Tirar al piso** lo que estás señalando |
| **El mouse por encima** | Te dice qué es y **cuánto vale de base** |
| `W A S D` (con la mochila abierta) | Mover el cursor por la grilla |
| `E` (con la mochila abierta) | **Soltar lo que está señalado** |

Estando a cubierto **no podés disparar hasta asomarte**, y mientras estás
asomado sos un blanco. Ese es el intercambio. Te despegás con `Shift` otra vez
o caminando en dirección contraria a la pared. Nadie se asoma del todo: ni vos
ni los guardias exponen más cuerpo del necesario.

Agacharse y cubrirse quedaron en manos distintas a propósito: la izquierda
sostiene la barra mientras te movés, y el cuchillo salió al mouse para no tener
que soltar el apuntado cuando tenés a alguien pegado a la espalda.

### Caminar de costado o de espaldas te cuesta

**No rendís igual para todos lados** — depende de hacia dónde apuntás, no de
hacia dónde caminás. Si apretás `D` y el arma mira hacia la derecha, vas de
frente y a velocidad normal. Si apretás `D` y apuntás hacia abajo o hacia
arriba, estás yendo de costado respecto a tu propia mira, y vas más lento. Si
apretás `D` y apuntás hacia la izquierda, estás retrocediendo de espaldas —
más lento todavía, lo mismo que ya cuesta agacharse, apuntar o cubrirse.

Es continuo, no un interruptor: cuanto más de costado, más despacio, hasta el
mínimo cuando vas exactamente de espaldas. Encarar algo pasó a valer la pena.

### La mira te dice, siempre, qué tan sucia tirás

El puntero no es una cruz: es **un círculo, y su tamaño es tu arma**. Es una
medida del arma en este instante, no una predicción de dónde va a caer
justo esta bala — apuntar cerca o lejos no lo cambia, sólo lo que ensucia tu
puntería de verdad:

| | El círculo |
|---|---|
| Llevás un arma sucia | Nace más grande. El Smith siempre es más ancho que el Colt |
| **Clic derecho: apuntás** | **Se cierra** en un tercio de segundo |
| **El tren se sacude** (tren de carga) | **Se abre de golpe, en tu cara** |
| No podés disparar (recargando, tumbado, escondido sin asomarte) | Se pone **rojo** |

**Apuntar cuesta**, y cobra en lo mismo que cobra todo en este juego: tiempo y
exposición, nunca vida. Tarda en cerrarse, y mientras lo mantenés **caminás a
la mitad de velocidad** — el mismo precio que ya cuesta agacharse. Así abrir
fuego de inmediato y plantarte a apuntar primero son dos jugadas distintas.

**Cuánto cierra depende del arma, y ahí la tienda vende algo que se ve.** El
Colt casi se clava: su virtud siempre fue la puntería y apuntar la lleva al
máximo. El Smith mejora, pero **apuntado sigue tirando más sucio que el Colt
sin apuntar**: es mano rápida, no pulso fino. Comprarlo nunca fue un ascenso.

**Y a cubierto la mira ya está cerrada.** Pegarte a una pared con `Shift` es
estar afianzado —la misma razón por la que el sacudón del tren no te arrastra
si estás cubierto—, así que cuando te asomás con el clic derecho salís ya
apuntando, sin el tercio de segundo. Es la primera vez que cubrirse te da algo
**ofensivo** y no sólo un lugar donde esconderte. El precio ya estaba puesto:
asomado sos un blanco, los jinetes te cazan en la ventanilla y los guardias del
blindado te tiran dinamita justamente cuando te ven parapetado.

**Y el círculo es una idea, no una garantía.** La mayoría de los tiros salen
exactamente como el círculo lo muestra, pero de vez en cuando (1 de cada 6-7)
el pulso se te va de verdad y ese tiro sale más sucio de lo que se veía —
aunque hayas apuntado perfecto y el guardia entrara entero adentro del
círculo. Nadie se salva: al Cazarrecompensas, a los guardias y a los jinetes
también se les puede ir la puntería. Nada en pantalla avisa cuándo va a pasar
— si lo avisara, volvería a ser una promesa exacta en vez de una idea.

**Y cada disparo te ensucia el próximo, un rato.** El retroceso agranda el
círculo apenas tirás —la mitad si estás apuntando— y se apaga solo. El Colt,
disparado a su propio ritmo, siempre se limpia justo a tiempo para el
siguiente tiro; el Smith, más rápido, no llega a limpiarse del todo entre uno
y otro. Lo que el Smith gana en cadencia lo paga en pulso.

### La dinamita (`Q` para encender, clic izquierdo para lanzar)

Salís con **dos cartuchos**, y **te pueden entrar hasta tres**: el tercero se
consigue arriba del tren, en el vagón de armas (más abajo). Es lo único del
juego que se repone durante un asalto.

**La mecha corre desde que apretás `Q`, no desde que la tirás.** Tres segundos.
Ahí está todo el juego de esta arma:

- **La tirás enseguida:** le quedan casi tres segundos en el piso. Los guardias
  la ven caer y salen corriendo. Sirve para **moverlos**, no para matarlos.
- **La "cocinás" y la tirás sobre el final:** explota casi al caer y no llegan
  a huir. Pero estás más cerca del estruendo y a un segundo de que te vuele
  la mano.
- **Si nunca la tirás, te explota en la mano** y te saca 75 de tus 100 de vida.

Otras reglas:

- Alcance: **6,5 baldosas**. Si apuntás más lejos, cae ahí nomás; si hay una
  pared en el medio, cae antes en vez de atravesarla.
- **Muerte instantánea a 2,5 baldosas**, herida hasta 4.
- **Las paredes y los asientos frenan la explosión.** Un asiento entre vos y el
  cartucho te salva. Es lo que hace que la dinamita **incomode** la cobertura
  en vez de volverla inútil: te obliga a cambiar de cobertura, no a dejar de
  usarla.
- **A cubierto hay que asomarse primero** (clic derecho), igual que para
  disparar. Nadie tira nada con la espalda pegada a una pared.
- No distingue entre guardias y pasajeros.
- **Y retumba en casi todo el tren.** Un tiro pone en rojo a todo TU vagón y
  en amarillo a los dos de al lado —**pero ésos no cruzan: se quedan en el
  suyo, despiertos y mirando la puerta**. Hasta que suene la alarma de
  verdad, lo que pasa en un vagón se queda en ese vagón; después, los de
  atrás sí te vienen a buscar. Una explosión, en cambio, los deja
  **en combate (rojo)**, hasta tres
  vagones para cada lado. Los de atrás te vienen a buscar; los de adelante te
  esperan en su vagón, ya con el arma levantada. Volar la puerta del blindado
  **enciende la alarma sí o sí**: no existe hacerlo y seguir limpio.

**Los guardias del vagón blindado tienen una cada uno.** Y la usan por un motivo
concreto: **cuando te ven parapetado**. Si te estás moviendo no la necesitan, te
disparan y listo. Cuando uno enciende la mecha se ve un `!` naranja y una chispa
parpadeando sobre su cabeza: eso quiere decir *salí de la cobertura ahora
mismo*, que es lo contrario de todo lo demás que aprendiste, así que el aviso es
grande a propósito.

**El otro que la tira es el Dinamitero**, y no se parece en nada: aquéllos tienen
revólver y usan el cartucho para sacarte de atrás de un asiento; éste **no tiene
otra cosa**, así que te la tira estés como estés (ver "El Dinamitero", más
abajo).

### El cuerpo a cuerpo (ruedita del mouse)

Hay **dos situaciones**, y son siempre las mismas sin importar qué lleves:

- **Por la espalda, a un guardia que no te vio: lo sacás del tablero de un solo
  golpe y en silencio.** Es la única forma de hacerlo sin un disparo.
- **De frente: es un escándalo** y viene todo el mundo.

Lo que cambia según el arma es qué tan fuerte pega, qué tan rápido, y **si por
la espalda mata o sólo lo deja inconsciente**:

| | Por la espalda | De frente | Qué tan rápido |
|---|---|---|---|
| **La culata** de tu propia arma | **Lo deja inconsciente** | No hace daño, sólo lo aturde | **Rapidísima** — más que un tiro |
| **El cuchillo de monte** | Lo mata | Le saca una vida | Un poco más lenta |
| **El hacha de leñador** | Lo mata | **Le saca tres: lo mata de un golpe** | **Lentísima** |

**La culata es gratis: es lo que ya tenés en la mano.** No es el arma mala que
vas a reemplazar — es la más rápida de las tres y sirve para lo mismo que el
cuchillo. Lo que NO compra es tiempo.
Con el revólver es el golpe más rápido del juego; **con el Winchester o la
escopeta pega más lento pero aturde más** (0,60 s de frente en vez de 0,45), y
cada arma tiene su golpe: el rifle en arco, la escopeta de un empujón.
El cuchillo lo saca la mano libre sin soltar el arma, corta de un tajo y lo
guarda; si lo compraste, se ve su vaina en el cinto.

> **Un desmayado se levanta a los 25 segundos**, y mientras tanto está tirado en
> el piso delatándote igual que un cadáver: de lejos nadie distingue. Y cuando se
> despierta ya no vuelve a confiarse nunca. Noquear no es sigilo gratis — es
> sigilo prestado. **Comprar el filo no compra poder: compra que el problema no
> vuelva.**
>
> A cambio, no matar te sale más barato en la horca: un guardia muerto con la
> alarma sonando te sube la recompensa, uno dormido no.

Y si te sobra un segundo, **al que noqueaste lo podés rematar**: un desmayado
cuenta como alguien que no te ve.
- **Los guardias también pegan, pero sólo con el arma vacía.** Si te les pegás
  y tienen balas cargadas, se plantan y te tiran a quemarropa (la ráfaga, el
  escopetazo); recién cuando se quedan sin balas te muelen a golpes. Pegarse a
  uno no es refugio.
- **Huyen de la dinamita y esperan afuera**: se alejan hasta un poco más allá
  del radio de la explosión, se quedan ahí mirándote (y tirándote si te ven)
  hasta que explota.
- **Los cuerpos quedan tirados.** Un guardia que ve un cadáver da la alarma.
  Dónde matás importa tanto como a quién.

### Cada guardia lleva su arma, y tiene que recargarla

Ya no tiran todos con el mismo revólver, ni tiran para siempre. **Cada uno nace
con un arma, se le ve en las manos, y cuando la vacía tiene que recargar.**

| Arma | Cómo pelea | Balas | Recarga |
|---|---|---|---|
| **Revólver Colt** | Media distancia, de a dos balas, como siempre | 6 | 3 s, bala por bala |
| **Winchester** | **Se queda lejos** y tira de a una, apuntando más: avisa más, pero es **el más preciso y el de la bala más rápida**: a 140 px te pega 2 de cada 3 tiros si estás quieto, y casi 1 de cada 4 aunque te muevas. Apurado (si lo encarás, o a ciegas por una puerta) tira hasta 3, con 0,6 s de palanca entre una y otra. Ve más lejos una vez que está peleando | 10 | 4 s |
| **Escopeta de doble caño** | **Te viene a buscar**, de cobertura en cobertura. Larga seis perdigones en abanico: a 30 px te saca ~37 de vida por caño, a 60 px ~14, a 100 px casi nada | 2 | 2,5 s |
| **Recortada** (el Dinamitero) | La escopeta serruchada: más abierta y más corta | 2 | 2 s |
| **Dos revólveres** (el Pistolero) | Ráfagas de cuatro, rápido y sucio | 12 | 4,5 s |

**Peleando, el arma también dice qué tan rápido se mueven** (de cobertura en
cobertura, persiguiéndote, cargándote): los de armas livianas —revólver, dos
revólveres, recortada— van a 70 px/s; los de armas pesadas —Winchester,
escopeta de doble caño— a 62. Vos vas a 78. Patrullando tranquilos, todos
igual de lentos que siempre.

**Quién lleva qué:** el guardia común (también el Encargado y los de franco),
6 de cada 10 revólver, 2 Winchester y 2 escopeta. El **blindado** (vagón
blindado y almacén), 4 de cada 10 Winchester, 4 escopeta y 2 revólver. El
Pistolero, sus dos revólveres; el Dinamitero, la recortada además de la
dinamita; el **Sheriff**, Winchester de lejos y revólver si le quedás a menos
de 70 px.

**Se ve qué lleva, y se ve en el cuerpo:**

- **El Winchester** es largo y claro, con la **caja de bronce** dorada, el aro
  de la palanca y el tubo del cargador. **Se apunta con la cabeza sobre el
  arma**: de costado, el ojo en la mira; de frente, los codos abiertos y la boca
  del caño mirándote; de espaldas, **los codos arriba** y el caño asomando al
  lado del sombrero.
- **La escopeta** es corta, gruesa y casi negra, con madera rojiza, y **se
  dispara desde la cadera**: de frente se le ven las dos bocas a la altura de
  la cintura; de espaldas, **los codos abajo**. La recortada del Dinamitero es
  la misma, serruchada.

Así, aunque no llegues a ver el arma, la postura te dice cuál es. **Y se oye:**
el escopetazo es grave y sucio, el Winchester seco.

**Recargar es tu ventana.** El que vacía el arma grita **"¡RECARGO!"**, se mete
detrás de su cobertura (hasta el Pistolero, que nunca se cubre) y le aparece
arriba de la cabeza **un tambor que se va llenando**: mientras se vea, ese
guardia no te puede tirar. Si no tiene dónde meterse, recarga ahí mismo,
caminando más lento. Y el que sabe **recarga de oficio**: escondido y con menos
de la mitad del cargador, carga antes de volver a asomarse — ése no grita,
porque no lo agarraste vacío.

### Pelean en equipo: uno cubre, el otro avanza

Los guardias que pelean **en el mismo vagón** se reparten el trabajo según el
arma que llevan:

| Arma | Qué hace en el grupo |
|---|---|
| **Winchester** | **Cubre.** Se queda atrás y tira. Nunca es el que avanza |
| **Escopeta** | **Avanza**, de cobertura en cobertura, cuando alguien la cubre |
| **Revólver** | Lo que falte: cubre si no hay Winchester, avanza si no hay escopeta. Si están los tres, **avanza segundo**: cuando llega la escopeta, sale él, por el otro costado |

- **"¡TE CUBRO!" / "¡AVANZO!"**: si estás agachado detrás de algo (o el que
  quiere avanzar no te ve), uno empieza a tirar **a donde te vio** y el otro
  corre a una cobertura más cerca. **De a uno por vez**, y el grito te avisa
  que alguien viene. Si te quedás abajo, las balas pegan en lo que te tapa; si
  salís a tirar mientras te cubren, **te pegan a vos**. No hay más castigo que
  ése: las balas son de verdad. El que cubre no avanza, y si el compañero le
  tapa el tiro se corre al costado.
- Si estás **afuera tirando**, no avanza nadie: todos te tiran.
- **Cubren al que recarga**: cuando uno grita "¡RECARGO!", otro se pone a tirar.
- **Nunca recargan todos a la vez.** Con dos o más en el vagón, siempre queda
  uno con balas: el que tiene una sola se la guarda mientras otro carga, y
  nadie empieza a cargar si otro ya está cargando (cuenta también el herido que
  se va y el que está tirado en el piso).
- **Se dan cuenta cuando empezás a recargar** (si te ven, o si están a menos de
  110 px y oyen el tambor): el de la escopeta o el revólver sale a acercarse
  ya, aunque esté solo. **Pero no saben cuándo terminaste**: el que salió llega
  hasta su cobertura aunque ya tengas el arma llena. Ahí lo esperás.
- **"¡TE RODEO!": si te escondés, te buscan el ángulo.** Si nadie del vagón te
  ve hace 1,5 s, uno sale a buscar un lugar desde donde te vería (dando la
  vuelta a los cajones, del lado descubierto de lo que te tapa), mientras los
  demás te tiran a donde te vieron para que no te muevas. **Uno por vez**, y es
  el de la escopeta o el revólver: el del Winchester sólo si no hay otro. Si te
  ve en el camino o llega, se queda en ese ángulo tirándote; si en 5 s no lo
  logró, abandona, y el próximo sale 3 s después.
- **Se pasan tu posición y no se olvidan si no te moviste.** Si uno del vagón
  te ve, todos saben dónde estás. Y mientras sigas donde te vieron, no se
  olvidan de vos. Para que te pierdan tenés que **irte sin que te vean**: ahí
  sí, a los ~9 s dejan de buscarte.
- **"¡CUIDO LA SALIDA!"**: cuando suena la alarma, uno de los guardias que
  quedaron **entre vos y tu caballo** no te viene a buscar: se planta del lado
  del caballo de la puerta de su vagón, cubierto (o parado en el pasillo si no
  hay dónde), apuntando a esa puerta, y no se olvida de vos. Uno solo por
  asalto. Si lo pasás, pelea como cualquiera. Si a los de atrás ya los
  liquidaste, no queda nadie para cuidarla.
- **"¡SE FUE PARA ATRÁS!" / "¡PARA ADELANTE!"**: si un guardia te ve cruzar
  una puerta, avisa, y los del vagón donde entraste se ponen en rojo y te
  esperan 6 s cubiertos apuntando a esa puerta. Si cruzás sin que nadie te vea,
  no se entera nadie.

### "¡Alto, manos arriba!" — rendirte con H

Si **tu recompensa es menor a $900** y todavía nadie disparó en el asalto, el
primer guardia que te ve grita **"¡ALTO! ¡MANOS ARRIBA!"** y nadie tira durante
**1,5 segundos**. Abajo tuyo aparece **[H] RENDIRTE** con una barrita que se
vacía. Pasa una sola vez por asalto. Con más recompensa ya no te piden nada:
te quieren muerto.

- **Con H te rendís.** Vas a la cárcel igual, pero **no te suman los $300** de
  que te agarren. Lo que hiciste en el asalto (los muertos) sí cuenta.
- **La plata y las alforjas siguen la misma regla que al caer**: te quedás con
  la parte que te toca según lo cerca que estés del caballo, y el caballo vuelve
  con las alforjas, marcadas. Así rendirte nunca es peor que morir: es lo mismo
  sin los $300.
- **Si disparás o tirás dinamita**, se terminó la charla.

### Los guardias no pelean todos igual, ni de principio a fin

Un guardia no es un muñeco que dispara hasta que se le acaba la vida. Hay dos
momentos en los que se le nota que es una persona, y los dos dependen de la
situación exacta en la que está:

- **Si lo cargás de frente, se desespera.** Un guardia que te ve, expuesto,
  viniendo derecho hacia él, deja de esperar escondido y te suelta **una ráfaga
  de cinco balas**. Tira más sucio que de costumbre, y si todavía no llegó a su
  cobertura, dispara mientras camina. Correr por el pasillo apretando el gatillo
  dejó de ser gratis.
- **Si un tiro más al cuerpo lo puede matar y tiene un compañero al lado, se
  repliega.** Te da la espalda y se va caminando por el pasillo, **sin
  disparar** — mientras el otro se planta y sostiene el lugar cubriéndolo.
  Cuando termina la maniobra, el que cubría vuelve a venir por vos.
  **Y el que se replegó ya no vuelve a avanzar nunca:** se queda atrás peleando
  parapetado. Herirlo no lo saca del tablero, pero te lo saca de encima.

**Y no le pasa a todo el tren.** Sólo **un tercio de los guardias viaja
acompañado**; el resto va solo, y a ése no hay quién lo cubra. Que un guardia
tenga con quién replegarse o no es algo que ya estaba decidido por dónde le tocó
viajar, no por lo que hagas vos.

**Y el que está solo, sin nadie con quién replegarse, a veces se rinde.** De
rodillas, con las manos arriba: deja de disparar y de moverse. Ahí la decisión
es tuya — perdonarlo (no tocarlo, seguir de largo) o rematarlo. Las dos mueven
`honor`, el tercer número de tu reputación (junto a `fame`, cuánto te conocen, y
`bounty`, cuánto pagan por tu cabeza): perdonar lo sube, rematar a alguien
rendido lo baja fuerte, rematar a alguien que noqueaste vos lo baja un poco
menos, y matar a un pasajero también pesa. **También sube un poco si elegís
la culata en vez del filo** al noquear a alguien por la espalda que nunca te
vio — dejarlo vivo cuando el cuchillo lo hubiera matado igual de silencioso.
**Y `honor` retroalimenta la rendición**: cuanto más te teman, menos guardias
se entregan — ya saben que los vas a matar igual — y cuanto más te respeten,
más lo hacen.

**Sentarte junto a la fogata del campamento te dice cómo estás parado**:
cuánta fama tenés y qué tan bien (o mal) te ven, en una frase.

**Y un rendido puede estar fingiendo.** Cada tanto, si te alejaste de verdad
(encañonado no se anima a nada), puede decidir jugársela: **se para**, despacio,
de rodillas a de pie, y a mitad de camino cambia de color — el mismo aviso que
ya usa el resto del tren. Si lo tocás mientras se para (el mismo gesto de
rematar de siempre) lo cortás ahí, y esa vez no cuenta como rematar a un
indefenso: viste venir la traición, así que es defenderte, no una ejecución. Si
no reaccionás, termina de pararse y te dispara por la espalda — un solo tiro,
certero, el precio de no estar atento. **Cuanto más pagan por tu cabeza
(`bounty`), más se anima a intentarlo.**

> Los dos avisan igual que siempre: nada de esto le saca a un guardia el gesto
> de levantar el arma antes de disparar. Le sacan la calma, no el telegrafiado.

## Qué hay que hacer

### El tren

```
   [cola]--[1]--[2]--[3]--[4]--[5]--[6]--  -->  locomotora
      ↑      ↑     ↑
      🐴     🐴    🐴      los guiones son enganches: aire libre, sin cobertura
      1      2     3
   los tres lugares donde podés dejar el caballo
```

**Hay dos trenes y no se arman igual** (ver "Los dos tipos de tren", más abajo):

| | Vagones | Siempre | Sorteado |
|---|---|---|---|
| **De pasajeros** | 8 | El **caboose** es el 1 | Dormitorio, comedor, dos de pasajeros, el **especial** (vagón de guardias o primera clase, mitad y mitad), correo y **express** (el blindado, nunca antes del 4) |
| **De carga** | 9 | El **caboose** es el 1 | **Almacén** (nunca antes del 3), dos cerrados, dos **plataformas**, ganado, **góndola** (nunca en las puntas) y **refrigerado** |

Colgando de la parte de atrás, detrás del caboose, está la **plataforma
trasera**. Y adelante de todo va la **locomotora**, en los dos trenes: de ahí salen
los refuerzos, y **se puede entrar**. La puerta es blindada; adentro hay un pasillo
angosto entre el tanque y el carbón, y la cabina con la caldera en el medio. Hay un
maquinista que levanta las manos si lo apuntás, un fogonero que te pega con la pala y
un blindado, y el premio es botín: una caja fuerte y dos bolsas. Por arriba no se llega:
el camino del techo termina en el último vagón, y desde el caballo tampoco se salta a ella.

**Y uno de cada cuatro trenes de carga cambia una plataforma por el vagón de
armas** (ver "El vagón de armas", más abajo). Es lo primero que cambia de qué
está HECHO el tren y no sólo quién va arriba — y lo único de todo eso que **se ve
desde el galope**, antes de subir. Es uno de cada cuatro y no la mitad porque no
cambia un vagón: cuando aparece, **hay pólvora repartida por todo el tren**.

**El caballo es uno solo y se queda donde lo dejaste.** Antes de subir elegís
hasta dónde adelantarlo: la cola, el enganche entre el vagón 1 y el 2, o el del
2 y el 3. **Ahí subís vos, y ese punto es la única forma de bajarse del tren.**
Si lo dejaste adelante, la plataforma de cola sigue existiendo pero no hay nadie
esperándote: ir para allá es meterse en un callejón sin salida.

**No miden todos lo mismo**, y es a propósito: si todos midieran igual, el tren
no tendría ritmo — cruzar el de ganado (una bolsa, un guardia) costaría lo
mismo que cruzar el blindado. Anchos: pasajeros y dormitorio 40 baldosas,
comedor 34, correo, cerrado, almacén, guardias, primera clase y refrigerado 32,
blindado 30, góndola 28, ganado, plataforma y **armas 24**, y el caboose 20 — el
de armas mide lo mismo que el de ganado porque, como él, es un vagón de paso.

### El vagón de armas: cuando aparece, cambia el tren entero

**Uno de cada cuatro trenes de CARGA cambia una de sus dos plataformas por un
vagón de armas.** Nunca es el primero ni el último, y desde afuera se ve cuál te
tocó.

> Antes vivía en el tren estándar y se mudó con la reestructuración de los
> tipos. Como el de carga pasó a ser la mitad del sorteo (antes el estándar era
> la otra mitad), **el vagón de armas sigue apareciendo en el 12,5% de los
> asaltos, exactamente igual que antes** — medido con 120.000 trenes. Con los
> trenes nuevos reemplaza a una plataforma y no al ganado: el ganado es uno solo
> y viaja siempre, así que la estampida no se pierde nunca (medido: lo traen el
> 24,9% de 10.000 trenes de carga).

Y cuando aparece **no cambia sólo su propio pasillo**: hay barriles de pólvora
repartidos por casi todos los vagones — el caboose, el almacén, los cerrados, las
plataformas. La góndola y el refrigerado no llevan (en el refrigerado, entre
pasillos de una baldosa, un barril prendido no dejaría por dónde huir). Un tren
con vagón de armas es un tren distinto de punta a punta, y por eso es uno de cada
cuatro y no la mitad.

**Y nunca es el primer vagón ni el último**: siempre tiene vecinos a los dos
lados, porque la ronda del Dinamitero los necesita (ver más abajo). *(Antes
tampoco podía ir pegado al blindado; esa regla se fue con el blindado del tren
de carga.)*

Un barril de pólvora es tres cosas a la vez:

| | |
|---|---|
| **`[E]` sostenido** | Te llevás **un cartucho de dinamita** — si ese barril tiene uno. Es el único lugar del juego donde se repone algo |
| **`F`** | Lo **empujás**: sale rodando hacia la cola y se vuelve tuyo (ver abajo) |
| **Tres balazos** | Se prende, con una mecha corta — y **arrastra a todos los del vagón** |

**No todos te dan dinamita, y ésa es la regla nueva.** Todos explotan igual:
todos llevan la franja roja cruzada, que se ve de lejos. Pero sólo uno de cada
tres tiene un cartucho armado adentro; en los demás hay pólvora suelta y nada
que guardarse. **Se sabe al acercarse**: a los que te dan uno se les ven tres
cartuchos asomando por la tapa. De lejos, todos son exactamente la misma
amenaza.

> Un tren con pólvora repartida trae unos ocho o nueve barriles, y de ésos salen
> unos **tres cartuchos** — justo lo que te entra encima. Recorrer el tren entero
> te llena la cartuchera y ni uno más.

**Y sacarle el cartucho lo desactiva.** El barril no desaparece: queda **vacío**,
y un barril vacío ya no explota nunca más. Sigue frenando balas y se sigue
pudiendo empujar — pero deja de ser una bomba. Son tres estados y cada señal
dice una cosa: la franja roja, *esto explota*; los cartuchos asomando, *y además
hay uno para vos*; la tapa abierta con un hueco negro, *de acá ya sacaste*.

**El tope es tres cartuchos.** Si llegás con la dinamita llena, el barril no se
abre: lo que te queda es una bomba puesta en el mapa.

**Y lo prende CUALQUIER bala, no sólo la tuya.** Un guardia que te tira y falla
también puede volar un vagón. Cada barril aguanta tres tiros, así que una bala
perdida no alcanza — pero un tiroteo sostenido ahí adentro sí.

**La cadena es del VAGÓN, no del tren.** Cuando algo explota, se prenden los
barriles **de ese vagón** y ninguno más: no hay una reacción que recorra el tren
de punta a punta. Y avanza, no estalla junta — cada uno prende al siguiente unas
décimas después, del más cercano al estruendo al más lejano, así que **se puede
correr mientras llega**. Pero la onda va más rápido que vos, así que hay que
salir **para el lado donde ya no quedan barriles**.

#### Y el vagón de armas propiamente dicho es un vagón de paso

Es **corto**, como el de ganado, con **dos guardias** y **una sola bolsa**. No
está hecho para quedarse: entrás por la pólvora, o porque está en el camino.

Adentro hay **cuatro barriles** —la mayor concentración del tren— y **ninguna
otra cobertura**. Ahí está toda su tensión: los barriles frenan balas igual que
cualquier bulto, así que son lo único detrás de lo que te podés parapetar, y
aguantan tres tiros antes de matarte. **Cubrirse acá es elegir una bomba.**

**Y una explosión ahí adentro no deja nada.** No es una dinamita grande: es un
vagón lleno de pólvora. Quieto en cualquier parte del centro, morís; en las
puntas salís con la mitad de la vida; y de los guardias no queda uno. La mecha
te da poco más de dos segundos, y **el único refugio es salir** — correrte
adentro ya no alcanza.

**Ninguna caja fuerte**, tampoco: su tensión es otra.

### Y el barril se puede empujar: `F`

> *(En el código estos barriles se llaman `cajon` / `cajonPolvora` — el nombre
> `barril` ya estaba tomado por los que ruedan solos por el pasillo. Son cosas
> distintas: éstos están quietos hasta que vos los movés.)*

Un barril —cargado o vacío— sale rodando **siempre hacia la cola**, nunca hacia
la locomotora: el tren acelera y lo suelto se va para atrás. Por eso `F` no es
tanto empujar como **destrabar**, y por eso, si estás del lado de la cola, sale
hacia vos. Tu propia arma no te distingue.

| Lo que hace rodando | |
|---|---|
| **Atropella** | Al que se le cruza lo tumba un segundo y medio — lo mismo que a vos. **Nunca mata**: si lo querés muerto, le disparás al barril |
| **Rompe la puerta** que se le cruce, de un golpe | Salvo la de chapa del blindado, que lo frena en seco |
| **A veces salta el enganche** | Tres de cada diez cruzan al vagón vecino en vez de caerse al vacío |
| **Y si le disparás** | Cargado, revienta donde esté; vacío, se hace astillas |

**Los guardias lo leen, y no todos igual.** A uno vacío, si le sobra tiempo, le
disparan para hacerlo astillas; si lo tienen encima, se corren al costado. Pero
si ve la franja roja no le dispara a nada: sale del pasillo y **se aleja**.

> Y de ahí sale la mejor jugada del vagón: si el blindado te queda hacia la cola,
> podés mandarle un barril cargado hasta su puerta de chapa —que lo frena— y
> volarla de un tiro, **sin gastar ninguno de tus cartuchos**.

**Y trae un tipo con dinamita dando vueltas.** El *Dinamitero* no se queda
adentro: hace una ronda entre el vagón de armas y los dos de al lado, y tarda
casi un minuto en dar la vuelta entera. Si está adentro cuando empieza el lío,
su primera tanda vuela los barriles de una. **Esperar a que salga es una
jugada**, y es la primera vez que quedarse quieto y mirar resuelve algo en este
juego.

**Y no lo vas a encontrar siempre en el mismo momento.** Arranca cada asalto en
un punto cualquiera de su vuelta y para un lado cualquiera, así que dos asaltos
al mismo tipo de tren no te lo ponen en el mismo lado. Cronometrarlo sirve
**dentro** de un asalto, no entre uno y otro.

> **Por qué el vagón de armas nunca cae pegado al blindado, ni al final del
> tren.** La ronda del Dinamitero va de la mitad de un vecino a la mitad del
> otro — pero necesita vecinos **en los que se pueda entrar**, y el blindado no
> lo es (su puerta de chapa no se empuja desde afuera) ni lo es el final del
> tren. Con cualquiera de los dos al lado, la vuelta se le acortaba a 640-700 px
> en vez de ~1050 y pasaba **55% del tiempo adentro** en vez del 41% normal:
> "esperá a que salga" dejaba de existir. Sólo lo del blindado pasaba en el 43%
> de los trenes con vagón de armas. Ahora el sorteo lo impide.

> Si el vagón vuela, ese tren se quedó sin dónde reponer. Volarlo para sacarte
> de encima a los guardias y perder los tres cartuchos es una decisión, no un
> accidente.

### El Dinamitero: no tiene revólver, y eso lo explica todo

> **Ahora lleva una escopeta recortada** además de la dinamita (ver "Cada
> guardia lleva su arma"). Ya no retrocede si te le pegás: te tira con la
> recortada. Lo de abajo sigue valiendo para su dinamita.


No es un guardia con un cartucho de más. **Es lo único que sabe hacer**, y de
ahí sale cada cosa que le pasa:

| | |
|---|---|
| **Lanza de a DOS a la vez** | Y no al mismo lugar: **una a cada lado tuyo**. No te cierran un camino, te cierran los dos |
| **Tarda 5 segundos en recargar** | Y en esos cinco segundos está **desarmado del todo**. Es la mejor ventana del vagón |
| **Se le ven los cartuchos** | Dos en la bandolera cuando está cargado, dos huecos oscuros cuando no. Desde lejos se sabe si conviene entrar ahora o esperar |
| **No se cubre nunca** | Necesita el pasillo libre: parapetado se taparía el tiro a sí mismo. Está siempre a la vista |
| **Pero aguanta cuatro balazos** | El techo del juego, y el único guardia común que lo toca. No tiene con qué contestar de lejos: lo que compra es durar |
| **Y si te le pegás, retrocede** | Su cartucho tiene un mínimo — más cerca se volaría él. Acercarse es la respuesta, pero hay que perseguirlo |
| **Lleva la llave del tren** | Una puerta trabada no lo frena: la abre y sigue. Es el único del tren que puede — y si lo venís siguiendo, te deja unos **tres segundos** para colarte detrás suyo antes de que se cierre |

**Parado justo en el medio de una tanda perdés dos de tus cuatro vidas**: caés
en el borde de las dos, no en el centro de ninguna. Lo que mata es correr hacia
una de las dos sin mirar dónde cayó la otra.

> Tira más lejos que vos —su brazo llega a nueve baldosas y media, contra las
> seis y media de tu dinamita— y es lo justo: vos le podés contestar con el
> revólver desde donde quieras, y él no tiene con qué.

### La escolta

Antes de subir, la pantalla te dice **qué tan escoltado viaja el tren**. Eso
decide cuánto aguanta cada guardia — y, en el escalón más alto, también qué
tan bien pelea:

| | Sale | Guardia común | Guardia blindado |
|---|---|---|---|
| **Fácil** (ronda tranquila) | 65% | 2 balazos | 3 balazos |
| **Media** (tren escoltado) | 35% | 3 balazos | 4 balazos |

Cuatro es el techo del juego y no va a subir nunca: es lo que garantiza que las
armas de un tiro sigan matando de un tiro para siempre.

Hay una tercera, **Alta vigilancia**, que está construida y **apagada**: no
toca la vida (ya está en el tope) sino que mejora cómo pelean — puntería,
tiempo de reacción, velocidad de sospecha y cada cuánto se asoman. Sale en 0%
por ahora. Es una llave (`peso: 0` en `data/train.js`), no una amputación:
subirle el peso la devuelve al juego sin tocar una línea de código.

### Los dos tipos de tren

Además de qué tan escoltado viaja, cada tren tiene un TIPO — un catálogo en
`data/train.js` (`TRAIN_TYPES`), igual patrón que las armas o los caballos.

**Hubo tres, y el eje era la velocidad**: rápido, lento y punto medio. Eso es un
eje de dificultad disfrazado de variedad — un tren que se distingue por su reloj
es el mismo tren con otro cronómetro. Ahora son dos y **se distinguen por lo que
traen adentro**:

| | Sale | Vagones | Largo | El asalto dura | Qué te ataca |
|---|---|---|---|---|---|
| **De pasajeros** | 50% | 8 (caboose, dormitorio, comedor, 2 de pasajeros, el especial, correo, express) | 4.800 px | 180 s | **La gente te delata** |
| **De carga** | 50% | 9 (caboose, almacén, 2 cerrados, 2 plataformas, ganado, góndola, refrigerado) | 4.528 px | **216 s** | **El tren te ataca a vos** |

**El de carga dura un 20% más.** Duraban lo mismo (180 s, ~40 s cada 1.000 px de
tren), hasta que Santi pidió más tiempo para el de carga: *va más lento, así que
el caballo se cansa menos*. Solo no servía —medido con un bot, con 25% más de
tiempo sacaba lo mismo, porque la mochila ya estaba llena—, así que llegó junto
con **las alforjas del caballo** (ver "La mochila"): el tiempo de más es el de
volver a descargar y entrar otra vez, y el de llegar al almacén cuando toca en
la otra punta.

### Los vagones nuevos

*(Santi: "me gustaría cambiar el sistema de los vagones de los trenes. Añadiendo
vagones más especiales y selectivos")* — el diseño completo, con cada decisión y
su tabla, está en NOTAS-DISENO.md. Se construye por etapas y **cada sistema nuevo
entra solo**. Casi todos están armados con mecánicas que ya existían; el
refrigerado, los guardias de franco y la góndola ya tienen la suya:

| Vagón | Tren | Qué es | Lo que falta |
|---|---|---|---|
| **Caboose** | Los dos | La tripulación, siempre el vagón 1. Un guardia, una bolsa. El escritorio del guarda con su taza de café, la estufa, el barril de agua que se mueve con el tren, la leña, los repuestos y una cama | El **vigía** que mira la vía de atrás y se da vuelta al azar (la escalerita a la torrecita ya está) |
| **Dormitorio** | Pasajeros | Diez camarotes con su litera y una abertura al pasillo. Cuatro pasajeros, cada uno en su cabina | Las **puertas** de los camarotes |
| **Vagón de guardias** | Pasajeros (especial) | Cuatro guardias **de franco**, sentados de a dos en cajones de munición, jugando a las cartas a la luz de una vela: distraídos y lentos para armarse. Un cuartel de catres de lona, con el armero y la estufa. Cuando sale, el tren sube de 16 a 18 guardias | — |
| **Correo** | Pasajeros | El coche postal: casilleros con las cartas y mesas de clasificar contra el fondo; adelante, carros de mimbre llenos de sacas y pilas de cajones de encomiendas. Sin pasajeros, guardia seria y la caja fuerte al fondo | Las bolsas, todavía con el dibujo viejo |
| **Blindado** | Pasajeros (express) | La bóveda de chapa, sin ventanillas: la jaula con la plata, dos cajas fuertes, cuatro guardias blindados con dinamita. **Parapetos de bolsas de arena** de cobertura baja (como la barra) y cofres de caudales para cubrirse | — |
| **Primera clase** | Pasajeros (especial) | **Los tres ricos** del tren, con sombrero de copa, y dos guardaespaldas VIGILANDO. ~$600 entre los tres | — |
| **Cerrado** | Carga | El correo liviano de siempre, con su nombre de tren de carga | — |
| **Plataforma** | Carga | Carga amarrada sin paredes: te tapa de los guardias, no de los jinetes | — |
| **Góndola** | Carga | **Carbón hasta arriba**: se cruza por encima, al 75% de la velocidad, trepando y bajando en los enganches. Paredes altas: los jinetes no te alcanzan. Montículos para cubrirte de los guardias | — |
| **Refrigerado** | Carga | Hileras de reses colgadas, dos guardias. **Las reses tapan la vista y no las balas**, y se atraviesan a media velocidad | — |

> **Nada de esto está jugado.** Está medido (10.000 trenes de cada uno cumplen
> todas las reglas, 300 armados sin un solo aviso) y mirado, no jugado.

#### Las reses del refrigerado

Son una casilla propia (`R`), lo contrario de la ventanilla:

| | Cómo funciona |
|---|---|
| **La vista** | Te tapan, pero **la res que pisás no cuenta**: tiene que haber otra entre vos y el guardia. Pisar la primera no te esconde; meterte hasta el fondo de la hilera, sí |
| **Las balas** | Pasan. La explosión de la dinamita también |
| **Caminar** | Se atraviesan **a la mitad**, para todos: vos 39 px/s, un guardia persiguiéndote 23. El pasillo del medio no tiene reses, así que cruzar el vagón no frena |
| **El guardia que te pierde** | **Te tira a ciegas** a donde te vio por última vez: ráfagas de 5 balas cada ~3,2 s, igual que contra una puerta cerrada |
| **Cobertura** | No hay: una res no es sólida, así que no te podés pegar a ella |

#### Los guardias de franco

Dos parejas, cada una sentada al lado de su mesa de cartas (una en la mitad de la
cola y otra en la de la locomotora):

| | Cómo funciona |
|---|---|
| **Tranquilos** | Son "Conversando" de siempre: ven la mitad de lejos y con la mitad del ángulo, sospechan más lento, y si uno se pone amarillo el de enfrente se entera 1 s después. La charla habla de cartas |
| **Al despertarse** | La **primera vez** que entran en combate (te vieron, sonó la alarma o les pegaste) **no tienen el arma en la mano durante 1,5 s**: no tiran, ni a ciegas, ni pegan. Se ve: están en rojo y sin caño |
| **Mientras la descuelgan** | Cada uno tira una moneda: **se queda quieto** donde está, o **corre a cubrirse a media velocidad** |
| **Primera bala** (medido) | Guardia normal ~1,6-2,0 s · de franco que se cubre ~2,4-3,0 s · de franco quieto ~3,2-3,7 s |
| **Redada** | Siguen los 4 sentados, y llegan 4 de servicio despiertos que patrullan las rondas libres |

#### La góndola

El carbón llena el vagón hasta arriba: **no hay adentro**. Cruzarla es caminar por
encima del carbón, y eso es lo mismo que caminar por el techo.

| | Cómo funciona |
|---|---|
| **Subir y bajar** | Sin puertas: por la **escalera de soga** de cada punta, mantené **[E] 0,4 s** al borde, en silencio. La escalera se queda quieta mientras la usan. Hasta que no trepaste, el carbón es una pared |
| **Caerse** | **No te podés caer**: la pared de las puntas y la de los costados te frenan |
| **Cruzarla** | **Al 75% de la velocidad**, para todos: vos 58 px/s (7,7 s de punta a punta; era a la mitad, 11,5 s), un guardia persiguiéndote 35. Los guardias y el Sheriff la cruzan trepando (0,4 s quietos en la pared): nadie queda cortado. **Las reses de la estampida no llegan**: se pierden contra la pared |
| **Por el techo** | Si venís por arriba de otro vagón, seguís de largo sin caerte, y frena igual. Desde el caballo se puede saltar encima |
| **Jinetes** | **No te alcanzan**: las paredes de la góndola son altas y vas encima del carbón. No te ven ni te pegan, ni sobre el carbón ni por el techo |
| **Montículos** | Cobertura contra los guardias: tapan la vista y las balas. Con los **frenos rotos se corren**: un reguero de terrones avisa adónde van, y dejan un pozo donde estaban |
| **El carbón** | Te hundís hasta la pantorrilla y dejás huellas. Con cada golpe, por el corte de las puntas baja carbón |
| **A la intemperie** | Te llueve encima, y desde el galope te ven tan rápido como al lado del ganado |
| **Barriles** | No se sueltan en el carbón |

La regla del reparto es **una mecánica, una sola casa**: si algo aparece en los
dos trenes, no distingue nada.

| | **De pasajeros** | **De carga** |
|---|---|---|
| **Suyo, y de nadie más** | **Primera clase** con sus ricos y guardaespaldas, el vagón de guardias, los pasajeros que delatan la caja fuerte oculta, los testigos, el civil encubierto, y los dos que suben por vos (**el Cazarrecompensas y el Sheriff**) | **La carga que se suelta** y **el piso que traiciona**, el ganado que se puede soltar, **el vagón de armas** con su pólvora y su Dinamitero, y **el vagón almacén** con la mercadería que después hay que vender |
| **La pregunta** | ¿podés robarles sin que ninguno grite? | ¿podés cruzarlo sin que el tren te mate? |

**Los barriles que ruedan y el piso traicionero son del de carga**, y no por
conveniencia: un barril que se suelta en el pasillo **es carga suelta**.

Y ahí apareció algo que no se buscaba: en el tren del sigilo, un barril no es un
peligro de combate —no te saca vida— pero **el porrazo se oye**. O sea que en el
de carga, la carga suelta es lo que te delata. Y encaja con la mochila en vez de
pelearse con ella: en este tren todo lo que te complica es carga — la que se
suelta y te tumba, y la que llevás en la espalda y te frena.

### En el de carga no se roba plata: se roba mercadería

Del tren de pasajeros salís con el bolsillo lleno. Del de carga salís **cargado
de cosas que todavía no valen nada**, y el asalto te deja una tarea: encontrar a
quién vendérselas.

| Nivel | Vale | De dónde sale |
|---|---|---|
| **Común** *(fardo de tabaco, cajón de whisky, rollo de telas…)* | $60-120 | Las bolsas |
| **Valioso** *(cubertería de plata, estuche de relojes, polvo de oro…)* | $220-560 | Una caja fuerte |
| **Raro** *(reloj de oro, documentos lacrados, lingotes de plata)* | **$900-1800** | **Sólo** una caja del almacén, o una caja fuerte oculta |

Uno de cada cinco cajas del almacén trae el raro, o sea que **cuatro de cada diez
trenes de carga llevan al menos uno**. Y la caja oculta es el otro lugar — también
en el tren de pasajeros, que es lo único que ahí te puede dejar algo para vender.
Estaba escondida por algo.

**Y se ve lo que es.** La mercadería no es un cuadrado amarillo en el piso como
la plata del tren de pasajeros: son **cajones con listones, fardos atados con
soga, rollos de tela, sacos, estuches, un botiquín con su cruz, lingotes
apilados, papeles con sello de lacre**. Todo con su sombra, y **apoyado contra la
estiba** en vez de tirado en el medio del pasillo.

El color lo da el nivel (madera lo común, gris de chapa lo valioso, dorado el
raro) y la forma la da la silueta, así que de un vistazo sabés las dos cosas sin
que ninguna tape a la otra.

### La mochila: veinte casillas, y cada cosa tiene su forma

Llevás una mochila en la espalda —**se le ve el bulto, y crece con lo que
metés**— y adentro hay una grilla de **5×4** (era de 4×4: se agrandó una columna
junto con las alforjas). Se abre con `TAB`, y el reloj sigue
corriendo mientras la mirás.

| Forma | Qué |
|---|---|
| **1×1** | Reloj de oro, documentos lacrados, joyero, polvo de oro, **un cartucho de dinamita** |
| **2×1** | Cubertería de plata, estuche de relojes, botiquín |
| **3×1** | Fardo de tabaco, rollo de telas, saco de café, atado de cueros |
| **2×2** | **Lingotes de plata**, cajón de whisky, cajón de munición, caja de herramientas |

**Y no alcanza con que sobre lugar: tiene que sobrar lugar de la forma
correcta.** Si lo que queda son columnas sueltas de una casilla, un cajón de 2×2
**no entra** aunque sobren cuatro. Un anillo, en cambio, entra en cualquier
rendija.

**Y se ven las veinte casillas siempre**, aunque un cajón ocupe cuatro: cada
casilla ocupada se pinta por separado, con su separador, y **un contorno claro
rodea el bulto entero**. Así se lee todo sin una palabra — *hueco oscuro entre
casillas, la misma cosa; línea clara, ahí termina un bulto y empieza otro*. De un
vistazo sabés cuánto abulta cada cosa y de qué forma es el lugar que te queda.

Los bultos largos **se acuestan solos** cuando los levantás, si es lo único que
cabe: un atado de 3×1 entra parado en una columna. Agarrar nunca te hace parar a
pensar — este juego cobra en tiempo y exposición, no en administración.

### Las alforjas del caballo

Cuando la mochila se llena, **volvés al caballo y le colgás lo que traés**:
parado al lado, mantené `E` un segundo y todo lo que entra pasa a las alforjas
(**16 casillas**, sin acomodar nada: se cuelga lo que entra, lo más caro por
casilla primero). La dinamita se queda en la mochila. Después **soltá la `E`**:
volver a mantenerla es escapar, así nadie se va del tren por querer descargar.

Lo que está en el caballo **no pesa ni se suelta**, y en el `TAB` aparece en un
renglón aparte: cuántas cosas, cuánto lugar queda y cuánto valen. Al escapar se
suma con lo de la mochila. **Y si perdés el asalto, se salva**: te maten o se
te acabe el caballo, el caballo vuelve con lo que tenía colgado. Pero llega
**marcado** —te descubrieron igual—, así que el perista lo paga a precio de
base, sin el doble de lo limpio. Lo de la mochila sí se pierde.

Es lo que hace que el tren de carga se juegue en viajes: llenar, volver,
descargar, entrar otra vez — y cada viaje es el tren de punta a punta de nuevo.

### Y adentro se acomoda con el mouse

**Arrastrás los bultos con el clic izquierdo**, como en cualquier mochila, y
mientras lo llevás en la mano se ve el hueco que dejó.

| | |
|---|---|
| **La ruedita** | **Gira** lo que tenés agarrado. Es lo que te deja decidir si un atado va acostado o parado, en vez de que lo decida el juego |
| **Verde o rojo** | La silueta encajada en la grilla te dice si ahí entra, **antes** de soltar — y ya te muestra girado si va a tener que girar para caber |
| **Si no entra** | Vuelve exactamente de donde salió. **Arrastrar no te puede hacer perder nada**: para tirar algo está el clic derecho |
| **El mouse por encima** | Te dice qué es y **cuánto vale de base** |

El precio dice **base** porque es el del objeto, no el que vas a cobrar: el
perista lo duplica si la mercadería salió limpia y lo mueve hasta un ±20% según
tu nombre, y eso no se sabe todavía parado en el pasillo de un vagón.

### Y se puede soltar: ahí está la decisión

**Clic derecho, o `E` sobre lo que señala el cursor.** El cursor también se mueve
con `W A S D`, y lo señalado se resalta en la grilla **y** en la lista de abajo.

**Lo que sueltas no se destruye: cae a tus pies** y se puede volver a levantar
(rápido, porque ya está abierto y tirado en el piso). Así soltar no es tirar, es
**cambiar** — soltás el saco de café, agarrás los lingotes, y el café sigue ahí
si cambiás de idea. Si te vas sin él, cuenta como botín que dejaste.

Sin esto la mochila era un callejón: se llenaba por orden de llegada y no había
forma de cambiar nada, así que "¿cuál me llevo?" no era una decisión sino el
orden en que te cruzaste las cosas.

> **La dinamita no se suelta**, y es a propósito: de un cartucho te deshacés
> usándolo. Si hace falta el lugar, la respuesta es tirarlo — que además hace algo.

**Y mientras revolvés la bolsa no te movés, no apuntás y no disparás.** El mundo
sigue andando: los guardias caminan, el reloj baja y los jinetes siguen tirando
por la ventanilla. No es una pantalla de gestión — es un tipo parado en un pasillo
con la bolsa abierta, y eso se paga como todo acá. Reacomodar la carga en medio de
un tiroteo cuesta; hacerlo en un vagón vacío es gratis. **Elegir dónde hacerlo es
parte del juego.**

> **La dinamita entra en la misma mochila**, y de ahí sale sola la asimetría
> entre los dos trenes: en el de pasajeros se roba plata, que no ocupa lugar, así
> que la mochila queda libre para explosivos; en el de carga, cada cartucho es
> una caja que no te llevás.

**Y el bulto te frena.** Media mochila es gratis; de ahí en adelante el freno
sube derecho hasta **−25%** con la mochila llena (nació en −35% y se bajó jugándola). Reemplazó al sistema viejo, que
te frenaba por lo que la plata VALÍA: unos documentos de $1.500 no pesan, un saco
de café de $60 sí.

Ahí está la decisión que el de carga no tenía: no es "¿me alcanza el reloj?", es
**"¿cuál me llevo?"** — una caja del almacén, que puede traer el raro, compite
contra el cajón que ya tenés adentro.

**Un objeto sólo se conserva si escapás**, sin rescate parcial: unos billetes se
esconden en la bota, un lingote no.

### El perista: el precio lo deciden dos cosas que no se ven

Te compra el lote entero de un gesto, y **te dice el precio desglosado** —
porque es la única forma de que dos sistemas invisibles se puedan jugar:

| | |
|---|---|
| **Mercadería limpia** | Si en ese asalto **no sonó la alarma**, nadie está buscando la carga y **te paga el doble**. Es el bono de trabajo limpio (que se calcula sobre el dinero, así que acá no se podía aplicar) dicho en el idioma de este tren |
| **Tu nombre** (`honor`) | Al que tiene fama de cumplir no lo estafan; al que todos desprecian le ofrecen dos monedas. **Hasta ±20%** |

Los escalones de honor: nada entre −15 y 15, **±3%** pasando 15, **±8%** pasando
40, **±15%** pasando 60 y **±20%** pasando 100. Son escalones y no una recta a
propósito: así hay un momento en que *cruzás* algo y el precio cambia de verdad.

Un lote típico (dos cajas y tres bolsas) paga **$1.336** si la mercadería está
marcada y **$2.672** si salió limpia — y entre el peor y el mejor nombre posible,
de $2.271 a $3.206.

> Es el primer lugar donde `honor` cuesta plata. Y queda anotado lo que deja
> desbalanceado: el honor bajo pasó a ser **puro castigo** (ya te costaba que
> menos guardias se rindan) sin que ser temido te dé nada a cambio.

### El vagón almacén: el depósito, y viaja siempre

El tren de carga lleva **un vagón almacén**, y a diferencia del de armas **no se
sortea: está siempre**. Es a propósito — el de armas es una sorpresa que te
cambia el plan del día; éste es la razón por la que subís a un tren de carga, y
algo que decide la identidad de un tren no puede aparecer una de cada cuatro
veces.

| | |
|---|---|
| **Viaja cerrado con llave** | **Sus dos puertas nacen trabadas.** No son de chapa: son madera y se rompen a tiros como cualquier otra — **pero eso hace ruido** |
| **Dos cajas fuertes** | Es el único lugar del tren donde vale la pena quedarse ocho segundos quieto, dos veces. El resto del de carga reparte su botín en bolsas |
| **Cuatro guardias, y son BLINDADOS** | Aguantan un tiro más y se les ve la placa. Son los únicos duros del tren de carga — y quedan **encerrados adentro**: nadie sale a buscarte y nadie entra a ayudarlos. Romper la puerta te deja de una con los cuatro, esperándote |
| **Estanterías gruesas** | Pasillos más angostos que los del correo: adentro se pelea peor. Es un depósito, no un furgón de reparto |
| **Nadie a quien preguntarle** | No lleva pasajeros, como todo este tren |
| **Nunca en los dos primeros vagones** | Lo más caro del tren no puede quedar a un paso de la salida. Con el caboose siempre primero, eso es "desde el 3" |

Es **uno de los tres vagones cerrados** del tren de carga; los otros dos son
cerrados comunes.

**Y el tren de carga ya no lleva vagón blindado.** El almacén heredó su papel —y
sus cuatro guardias duros— con otra llave: aquél era "el premio y la trampa" y
sólo lo abría la dinamita; éste es el premio con la puerta trabada, que se abre
**a los gritos**. Que en este
tren no haya ningún lugar que exija explosivos es coherente con lo que es: acá
no viaja el oro del banco, viaja mercadería.

> El precio de las dos cajas fuertes dejó de ser *matar a los guardias que las
> cuidan* —que en un tren de carga son pocos— y pasó a ser el precio de siempre
> de este juego: **tiempo y exposición**. Acá no se entra callado.

**El de carga es además la primera respuesta real** al botín demasiado
concentrado que anotan las notas de diseño (ver NOTAS-DISENO.md): en vez de una
caja fuerte grande en un vagón, varias bolsas chicas repartidas en varios.

### En el tren de carga, la pregunta es: ¿podés llevártelo entero sin que nadie grite?

El de pasajeros te pregunta **cómo llegar** y **a quién le creés**. Éste
pregunta otra cosa: **si podés hacerlo sin despertarlo**. Es el único donde eso
es realmente jugable — guardias sueltos, mucho espacio y tiempo de sobra.

Y desde la reestructuración de los tipos, es también el tren al que **el propio
tren le juega en contra** (los barriles que ruedan, el piso que tironea, la
pólvora). Las dos cosas parecen contradecirse y no lo hacen: un barril no te
saca vida, **te tumba y hace ruido**. En el tren del sigilo, la carga suelta es
justamente lo que te delata.

**El premio ya existía y ahora se ve.** Salir sin que suene la alarma da el
DOBLE de botín, pero antes era un número que te enterabas en la pantalla de
resultados. Ahora el HUD dice **LIMPIO** todo el asalto: la racha está a la
vista, y perderla se siente.

**El ganado se puede soltar.** El vagón de ganado —uno solo, y viaja siempre—
trae dos tranqueras que se abren con [E]. La manada sale corriendo hacia la locomotora y
**voltea a cualquier guardia que esté en el pasillo** (1,3 s en el piso, sin
matarlo). Es la primera cosa del juego que VOS le hacés al tren en vez de al
revés, y es lo que hace jugable el sigilo: hasta ahora "ir limpio" sólo se
podía EVITANDO pelear.

Pero no es gratis, y los tres costos importan:

| | |
|---|---|
| **Abrir la tranquera** | Casi un segundo quieto en el pasillo, al descubierto — el mismo precio que la caja fuerte |
| **Hace ruido** | Los guardias vienen a mirar qué pasó. **No enciende la alarma** —no es un tiro— pero tampoco es silencioso |
| **Te atropella a vos también** | Las reses no distinguen a nadie. Por eso se amontonan un segundo antes de salir: ésa es tu ventana para meterte en un hueco entre corrales |

**El guardia atropellado queda 3 segundos en el piso** — tiempo real para
llegar caminando y rematarlo. Una manada lo voltea UNA vez: las cinco reses del
mismo tropel son un solo evento. Lo que sí lo mata es que lo agarre **otra
estampida** mientras sigue caído — o sea, que hayas llegado a abrir una segunda
tranquera a tiempo.

**Y la manada no entra al vagón blindado.** Se frena en su puerta, como todo lo
demás: al blindado no se entra sin volar la puerta con dinamita, y eso no tiene
excepciones.

**Lo que llevás encima te frena, pero por lo que abulta, no por lo que vale.**
Hubo un sistema anterior, exclusivo de este tren: con la alarma sonando, cada
$100 encima te sacaba un 2% de velocidad. **Se retiró.** Ahora el freno lo decide
la mochila, en los dos trenes y suene o no la alarma — ver "La mochila", más
arriba.

> Es la misma familia de castigo que sostiene todo lo demás: acá nada te quita
> vida por equivocarte — el barril te tumba, la caja fuerte tarda, el salto
> sucio despierta un vagón. Todos cobran en **tiempo y exposición**. Que cargar
> te vuelva lento en vez de sacarte algo es esa regla, aplicada a *cuánto
> llevás* en lugar de *cuánto tardaste*.

### Y en el de carga, el tren también es tu enemigo

Cada tanto **se suelta una tanda de barriles y cajones** que bajan rodando por
el pasillo hacia la cola. No es decorado y no se puede ignorar:

| | |
|---|---|
| **Esquivarlos** | Salirte del pasillo — un hueco entre asientos, el carril de arriba del comedor. Gratis, pero te saca de donde estabas **y hay que quedarse afuera hasta que pase la tanda entera** |
| **Reventarlos** | **Aguantan 3 tiros cada uno.** Una tanda de tres son NUEVE balas: más de un tambor lleno del Colt. Con el arma sola no alcanza |
| **Comértelo** | **Caés de espaldas y tardás segundo y medio en levantarte.** No perdés vida — pero no podés disparar, ni moverte, ni cubrirte, y el porrazo se oye |

**Vienen de a 2 o 3, separados medio segundo.** De a uno se esquivaban
demasiado fácil: te corrías, volvías al pasillo y listo. Escalonados, el hueco
entre uno y el siguiente es de unos 50 px — pasa por encima tuyo en un cuarto
de segundo, o sea que no te alcanza para meterte y volver a salir.

> **Un barril te tumba una vez, no una por cada uno de la tanda.** Mientras
> estás en el piso, los que siguen te pasan por encima sin tocarte. Sin esa
> regla una tanda de tres te dejaría cuatro segundos y medio tirado, que ya no
> es presión sino perder el control de la partida.

Medido con un jugador de prueba que **nunca** esquiva: lo tumban 7 veces en 30
segundos, siempre 1,52 s cada vez, y **nunca pierde vida**. Son unos 10 s de
piso en un asalto de 70 — el 15% del reloj, sólo por ignorarlos.

**Que no saque vida es a propósito.** El precio es tiempo y exposición: segundo
y medio tirado en el piso, en un vagón donde hay gente apuntándote, ya es de lo
más caro del juego. Sumarle daño encima lo volvería el peor castigo por el error
más fácil de cometer.

**Ruedan siempre hacia la cola** porque el tren acelera y lo suelto se va para
atrás. Entrando te vienen de frente; volviendo te alcanzan por la espalda — la
misma cosa se lee distinto según para dónde vayas.

**Y se caen del tren en el enganche.** El barril que llega al borde del vagón se
va al vacío, así que el enganche —que no tiene cobertura y te deja servido a los
jinetes— es el único lugar donde esto no te alcanza. Otro intercambio, no un
refugio.

### Y el propio piso se vuelve traicionero

Cada ~10 segundos el vagón se pone difícil de verdad, de dos maneras posibles —
y las dos avisan ANTES de pegar, siempre con el mismo ritmo: un balanceo chico
sin efecto (podés prepararte), y recién después el sacudón.

**El balanceo:** más dispersión al disparar, **para vos y para los guardias
por igual**. No es que el juego te castigue — es que apuntar fino en un piso
que se mueve es difícil para cualquiera. Tu Colt (0,035 de mira) lo sufre
mucho más que un guardia que ya tira sucio de por sí: el sacudón se lleva
puesta justo la ventaja de la puntería. **A cubierto no te afecta** — estar
pegado a una pared es estar afianzado.

**El tirón:** el tren acelera o frena de golpe (se ve en el paisaje de
afuera, que acelera o frena con él) y **te empuja unos pasos** — hacia la
cola si acelera, hacia la locomotora si frena. Si acelera, además **sacude la
carga**: dispara una tanda extra de barriles. Frenando no.

**Y son cosas distintas del balanceo de los barriles**: podés tener una tanda
de barriles Y un tirón encima al mismo tiempo. Es el Viejo Oeste: traicionero.

Entre vagón y vagón hay un **enganche al aire libre**. Ahí empezás el asalto
(nunca aparecés adentro de un vagón, de cara a un guardia) y ahí no hay dónde
esconderse de verdad: cruzar de un vagón al otro te expone siempre, aunque
las puertas de los costados te tapen un instante (ver abajo).

### Conocés los vagones, pero nunca sabés qué te vas a encontrar

Los vagones de cada tren los conocés (ver "El tren", más arriba).
Lo que cambia es **quién viaja y cómo está el tren ese día**, y se sortea de
nuevo en cada servicio.

**Y ahora esto le pasa a los DOS trenes.** Antes era exclusivo del estándar, o
sea que la mitad de tus asaltos no veía nunca una tormenta, ni una redada, ni
una puerta trabada, ni un vagón conversando: todo el trabajo de "variedad de lo
que pasa en los trenes" le tocaba a la mitad del juego. El clima y una redada no
son la identidad de nadie — son el día que le tocó a ese servicio, y eso le
puede tocar a cualquiera.

Lo que **sí** es exclusivo del tren de pasajeros son las cosas que dependen de
tener a quién amenazar: **el civil encubierto**. La caja fuerte oculta está en
los dos: en el de pasajeros te la delata un pasajero, y en el de carga un papel
metido en lo que saqueás.

**Cómo está el tren** — pueden salir varias a la vez, o ninguna:

| | Qué pasa |
|---|---|
| **Tormenta** | **Te tapa**: la lluvia se come el ruido, así que te oyen mucho menos. Y se oye de verdad — lluvia sobre la chapa del techo y truenos (ver abajo) |
| **Alerta ya activada** | Subís con la alarma sonando, antes de hacer nada. Es el que más caro se paga, así que es el más raro |
| **Redada** | Más guardias (cada patrulla viene duplicada) **y** pelean mejor. Sólo si ya pagan bien por tu cabeza |
| **Puerta bloqueada** | Una, dos o tres puertas vienen **trabadas**: empujarlas no las abre, hay que romperlas a tiros. Nunca sabés cuáles ni cuántas |

#### La tormenta es la noche del ladrón

**La lluvia tapa el ruido**, así que con tormenta te oyen bastante menos:

| | Despejado | Tormenta |
|---|---|---|
| Un disparo se oye a | 14 baldosas | **8** |
| Tus pasos, a | 3,6 baldosas | **2** |

Medido con un guardia quieto y de espaldas: **pegado a él te oye catorce veces
menos, y a dos baldosas y media ya no te oye nada**. Caminar deja de delatarte.

> **Y el clima se ve en el mapa antes de elegir la vía**, así que la tormenta no
> es una lotería que sufrís: es una decisión. Esperar el tren con lluvia para
> hacer el trabajo limpio es una jugada.

**Lo que NO cambia** es a cuántos vagones despierta un disparo — eso lo deciden
tu arma y el tipo de tren, y siguen igual. La tormenta te ayuda a **moverte**,
no a tirotear.

#### Y además te dice cuándo estás expuesto

La lluvia no suena igual en todos lados, y ahí está lo que la hace útil además
de linda:

| Dónde estás | Qué oís |
|---|---|
| **Bajo techo**, adentro de un vagón | El agua **golpeando la chapa** encima tuyo. Es el sonido más fuerte de la tormenta |
| **En un enganche**, en un **vagón abierto** (el ganado, las plataformas, la góndola) o **arriba del techo** | La chapa se apaga y suben **el agua y el viento**: ahora te está lloviendo a vos |

Y eso es exactamente cuándo los jinetes de afuera te pueden pegar un tiro. **Se
oye que saliste** sin que ningún cartel lo diga — el clima ya era la señal.

Los truenos caen cada nueve a veintidós segundos, y uno de cada cuatro cae
cerca: ése es el único que corta el fondo y te hace levantar la cabeza. No hacen
nada — todavía.

**Qué está haciendo la gente de cada vagón** — uno por vagón:

| | Qué ves |
|---|---|
| **Normal** | Su ronda de siempre |
| **Conversando** | Dos guardias parados, **enfrentados**, hablando (se les ven frases cortadas arriba de la cabeza). Distraídos: sospechan más lento y ven la mitad |
| **Vigilando la puerta** | Uno se planta en la puerta y la mira. Los demás siguen su ronda |
| **Vigilando la caja** | Lo mismo, pero pegado a la caja fuerte. Sólo donde de verdad hay una |

Los dos que vigilan dicen **VIGILANDO** arriba de la cabeza todo el tiempo:
es un estado, no una frase suelta.

**Los ricos viajan en primera clase.** Cada uno lleva encima cuatro veces lo que
lleva cualquiera, pero **tarda más en soltarlo** — más tiempo quieto, y con
alguien mirando. Se los reconoce por el **sombrero de copa**: es la silueta más
alta del tren, asoma por encima de los respaldos; saco largo oscuro, chaleco claro con la cadena del reloj y a veces guantes. Detrás de la barra atiende el **bartender** (delantal blanco y moño). Viajan **de dos a cuatro**, echados en
sus sillones con los pies en un banquito. **Cada uno trae su guardaespaldas** de saco negro, camisa
blanca y bombín, parado detrás del sillón, que no patrulla y dice
**VIGILANDO** arriba de la cabeza, armado con una **pistola Volcanic** de armazón dorado (tira más
rápido que un revólver). Cada tanto un rico se levanta: va a la **barra** (el bartender le sirve) o
**visita a otro** a charlar, y su guardaespaldas lo sigue de lejos y toma posición: en la puerta, en la
puertita de la barra o del otro lado de la mesita. El **bartender no duerme nunca**: seca copas de frente
o **ordena el estante de espaldas** — ese rato no te ve venir. Si lo asustás, el rico que esperaba en
la barra se vuelve a su sillón sin copa.

> **Antes eran un "paquete"**: un rico con su guardaespaldas podía caer en
> cualquier vagón con gente, y ésa era la gracia — el vagón de pasajeros de
> siempre podía ser, esa vez, el que más plata llevaba. Con los trenes nuevos
> los ricos se mudaron a su vagón (una mecánica, una casa) y el paquete quedó
> apagado. Se perdió esa sorpresa, y fue una decisión.

### Y una caja fuerte escondida, en cualquier vagón

Uno de cada cuatro trenes esconde una caja fuerte **que no se ve**. Puede
estar en cualquier vagón menos el blindado, y no está a la vista: no se
dibuja, no se puede abrir, para vos no existe.

**Tres pasajeros del tren saben dónde está.** No hay nada que los distinga
de los otros diez, ni tienen por qué viajar en el mismo vagón que la caja.
Cuando amenazás a uno de los tres, además de la plata te suelta el dato:

```
VAGÓN 3: DEBAJO DE UNA MESA
```

Y eso es todo lo que te llevás: **la caja no se marca en pantalla**. Tenés
que ir hasta ese vagón y buscarla — aparece recién cuando la tenés al lado,
como cualquier cosa al alcance de la mano. Los escondites dependen del vagón:
debajo de una ventana o de un asiento en los de pasajeros y en primera clase,
debajo de una mesa en el comedor, el correo y el vagón de guardias, debajo del
escritorio o de una ventana en el caboose, y debajo de una ventana en los
camarotes del dormitorio.

**En el tren de carga también, y ahí lo dicen papeles.** Con la misma chance (1
de cada 4). Como no hay pasajeros a quien preguntarle, **tres de las cosas que
se saquean** —bolsas, bultos, cajones de mercadería, de cualquier vagón— llevan
un papel adentro. Al agarrar una, además del botín leés:

```
UN PAPEL: VAGÓN 5, ENTRE LOS BULTOS
```

Escondites del tren de carga: entre la carga (vagón cerrado), entre los cajones
(almacén y vagón de armas), entre el hielo (refrigerado), junto al corral
(ganado), entre los bultos (plataforma), y en el caboose. En la góndola no:
ahí se camina arriba del carbón.

**Y en los dos trenes, registrando a ciertos guardias.** El **Encargado del
tren** (gorra, saco de botones dorados y una cartera de cuero colgada al
costado), el **Dinamitero** y los **Pistoleros** llevan papeles encima. Muerto o
noqueado, parate al lado del cuerpo y mantené `[E] Registrar` un segundo y
medio, en silencio: siempre encontrás unos pesos ($40-80), y si el tren esconde
una caja, el papel que dice dónde está. Si estaba noqueado y se despierta antes,
ya no se deja.

El Encargado va **uno por tren** y da vueltas entre sus vagones: el almacén y
los cerrados en el de carga, el correo y el comedor en el de pasajeros. Lleva la
llave del tren, y está aunque no haya caja: si sólo viajara cuando hay una,
verlo ya sería la pista.

Vale más que una caja normal ($400-900 contra $150-600) y tarda más en
abrirse (8 segundos contra 6,5): estaba escondida por algo.

> Y por eso amenazar pasajeros dejó de ser siempre la misma cuenta. Antes
> eran unos pesos ahora y un grito dentro de cuatro segundos, así que pasado
> el primer asalto saltearlos era casi siempre lo correcto. Ahora cualquiera
> de ellos puede ser el que sabe dónde está la mejor caja del tren, y no hay
> forma de saber cuál.

**Y quién viaja armado.** Acá está lo que no se ve venir — pero **hoy los
tres están construidos y apagados**, esperando su momento igual que "Alta
vigilancia". Ninguno sale sorteado todavía: prenderlos es cambiar un número
en `data/modifiers.js`, no escribir código.

- **El pistolero.** Dos revólveres, gatillo velocísimo y puntería floja: te
  llena el pasillo de plomo —**tandas de cuatro tiros casi pegados, tres
  veces y media más balas que un guardia común**— y **no se cubre nunca**:
  se planta en medio del pasillo a disparar. Es el
  más peligroso y el más fácil de matar a la vez: aguanta lo mismo que
  cualquiera y siempre está a la vista. **Sólo se esconde si lo obligás**:
  si te perdió de vista busca dónde parapetarse, y en cuanto te vuelve a ver
  sale otra vez al pasillo. Y si un compañero suyo le tapa el tiro, se corre
  al costado o se adelanta para recuperar el ángulo — no espera turno. Se lo reconoce por las dos culatas
  al cinto, y por el segundo caño cuando dispara. **Sólo aparece cuando ya
  sos alguien**: hace falta que paguen caro por tu cabeza Y que te tengan
  miedo — las dos cosas a la vez.
- **El civil encubierto.** Uno de los pasajeros no es un pasajero. Se lo
  puede rodear, asustar y robar como a cualquiera, y no hay nada que lo
  distinga — hasta que **le das la espalda**. Ahí saca el arma: se oye el
  martillo del revólver y se lo ve sacarla, un segundo largo, antes del
  primer tiro. Si estás atento, llegás a darte vuelta.

  Encañonado no se anima: mientras le apuntes es un pasajero asustado como
  cualquier otro. **El pánico y el temblor son parte del disfraz.**

  **Y sigue vestido de civil cuando pelea.** No se convierte en un guardia
  con sombrero: es el mismo tipo de recién, ahora en rojo y con un arma. Lo
  que te deja no es un enemigo más — es la duda, para todo el resto de la
  partida.

> **Por qué están apagados.** El pistolero y el civil encubierto se jugaron y
> se afinaron (de ahí salieron dos bugs de verdad: la cadencia del pistolero
> que no se aplicaba, y que se quedaba clavado cuando un compañero le tapaba
> el tiro), y quedaron en reserva para volver a prenderlos cuando el resto
> del sistema de variedad esté armado. Son llaves, no amputaciones — la misma
> decisión que ya se tomó con "Alta vigilancia".

**El dinamitero, en cambio, ya está en el juego** — pero no como un sorteo
suelto, sino como un tipo con nombre y lugar: hay UNO por tren que traiga el
vagón de armas, dando vueltas por ahí (ver "El vagón de armas", más arriba).
Repartir además dos o tres al azar por el tren fue justamente lo que se
descartó: si cualquiera puede tener dinamita, mirar dónde está el que la tiene
deja de servir para nada.

### Las puertas

> **En el estilo nuevo** las puertas son finitas, del alto de una persona: dos hojas con su marco que giran al
> empujarlas (la blindada, una sola hoja de chapa que se abre lenta, sólo desde adentro). **Abiertas también
> chocan, y los tiros que les pegás cuentan** para su vida. La pared de la punta del vagón es finita.
>
> **Los enganches se estiran y se encogen**: el tren tiene peso, y cada enganche es un resorte con topes. Cada tanto
> la locomotora pega un tirón (con el crujido de aviso) que corre por el tren de enganche en enganche; tu vagón se
> sacude, y los faroles y el agua se hamacan con él. En el de pasajeros, de 36 a 60; en el de carga, de 42 a 54.
> **Si el enganche en el que estás choca contra su tope, trastabillás** 0,6 s (sin moverte ni tirar), y durante el
> golpe a todos les tiemblan las manos. Cruzar uno estirado lleva más tiempo.
>
> **Frenos rotos** (1 de cada 10 trenes, te avisa un cartel al subir): cada 15-25 s un frenazo con chirrido. Los
> enganches se cierran y **aplastan al que esté adentro**; en los vagones todos trastabillan, y **lo de las repisas
> se cae** (su sombra avisa dónde): lo liviano te saca media vida, lo pesado te mata. Después, un arrancón. Lo
> tirado queda en el piso, se desliza con los sacudones y se rompe a tiros. Los guardias leen dónde va a caer.

Cada vagón tiene **dos puertas, en su propio borde** — no una compartida con
el de al lado. Cruzar de un vagón a otro es: la puerta del que dejás, la
pasarela al aire libre, la puerta del que entrás. Doce en total, incluida la
entrada desde la cola (por donde también se escapa).

- **Abrirla es gratis.** Empujarla —caminar hacia ella— ya la abre, para vos
  y para los guardias. Nunca te frena.
- **Cerrada, tapa la vista pero no las balas.** Es madera: alguien del otro
  lado no te ve, pero te puede tirar igual, a ciegas — no apunta, así que
  dispara en ráfagas más largas que un tiro normal. Y vos podés contestarle
  del mismo modo. Pero **sólo le tiran a la puerta que tienen al lado**: nadie
  vacía el cargador hacia un punto al que su propia bala no llega, ni con un
  compañero metido en la línea.
- **Se cierra sola** si nadie queda parado en el marco. Da un respiro cada
  vez que cruzás una puerta, no sólo la primera vez.
- **Tiene vida.** Unos pocos tiros la rompen, y rota queda abierta para
  siempre.
- **Las dos del vagón blindado no son madera: son chapa.** Frenan el paso y
  **frenan las balas** — tus tiros y los de ellos mueren contra la puerta, no
  la atraviesan ni la rompen. Desde afuera tampoco se empujan. Al blindado no
  se entra ni caminando ni a los tiros: **la única llave es la dinamita**, y
  una vez volada la puerta queda abierta para siempre.
- **Los guardias del blindado nunca salen de su vagón.** Ni persiguiéndote,
  ni con la puerta ya volada: no abandonan el puesto pase lo que pase.
- **Y una puerta trabada sí la abre el Dinamitero**, que lleva la llave del
  tren. La cruza y **se cierra detrás suyo, todavía trabada**: para vos la
  única llave sigue siendo el plomo. Lo que te deja es una ventana de **unos
  tres segundos** —la sostiene mientras cruza, más el vaivén de siempre— si
  estabas cerca cuando pasó.

### La decisión que abre el asalto: el galope

El asalto **no empieza con un menú**. Empieza galopando al costado del tren en
movimiento, con la locomotora allá adelante. Ahí se decide todo:

- **Desde afuera ves qué tipo de vagón es cada uno, pero no lo que tiene
  adentro.** Ni cuánta guardia, ni cuánto botín.
- **Adelantarte te saltea vagones de entrada.** Llegar al medio del tren por
  afuera, a caballo, te ahorra cruzar dos vagones de guardias despiertos. Eso es
  lo caro del asalto.
- **Pero te cierra el otro lado.** El caballo queda donde saltaste y es tu única
  salida, así que los vagones que quedan detrás pasan a costar tan caro como los
  de adelante. Ganás un lado del tren y perdés el otro.
- **El aguante no se recupera.** Es un presupuesto fijo: gastado, gastado.
- **Cada segundo que galopás se lo come el asalto.** No es un castigo inventado:
  el reloj del asalto arranca descontado por lo que tardaste.
- **Y te pueden ver.** Galopar pegado a un vagón con gente adentro te expone: si
  te descubren, **entrás al asalto con la alarma ya sonando**, o sea sin bono de
  trabajo limpio y con guardias caminando hacia vos antes de robar nada.

Medido con un piloto de prueba que esquiva bien, 5 corridas por fila, con el
**Criollo** (el caballo con el que empezás):

| Dónde saltás | Reloj de la persecución que sobra |
|---|---|
| La cola | ~34 s |
| Enganche 1-2 | ~19 s |
| Enganche 2-3 (el máximo del Criollo) | **~11 s** |

Con el **Mustang** (más rápido, pero con menos fondo) el máximo es el
enganche 1-2, y llega ahí con ~31 s de sobra. Cada caballo tiene su propio
techo — ver "El caballo tiene tres números", más arriba.

> El reloj de la aproximación son **45 segundos**. Ese número se mueve cada vez
> que cambia el largo de la persecución, y siempre con el mismo criterio: lo que
> tiene que quedar igual es **lo que te sobra después de alcanzar la cola**,
> porque ahí es donde vive la decisión de hasta qué enganche adelantarte — y ésa
> ya está jugada y afinada.

**La tensión del carril:** lejos del tren nadie te ve, pero **para saltar hay que
arrimarse**, y arrimarse es justo donde te miran. Cuanto más tardes en acertar el
enganche, más te exponés. Es la misma idea que ya funciona adentro del vagón: la
posición que te salva de unos te entrega a otros.

**Y si te descubren, te disparan por las ventanillas.** Cada tiro que te pega te
saca vida y espanta al caballo — y **esa vida te la llevás adentro**: podés
empezar el asalto con 1 de 4. No podés morir galopando, pero podés llegar hecho
un desastre. Para zafar: alejarte del tren o acelerar y dejar ese vagón atrás.

### El salto tiene grados, y es una habilidad

No alcanza con llegar al enganche: hay que **caer bien**.

| Grado | Qué pasa |
|---|---|
| **Limpio** — caés en el centro | Entrás en silencio |
| **Sucio** — dentro, pero descentrado | Entrás igual, pero **despertás al vagón** |
| **Errado** — fuera del enganche | No subís: trastabillás y el tren te gana |

Que el precio de un mal salto sea **ruido y no daño** es lo que hace que valga la
pena perfeccionarlo: no te lastima, te arruina el sigilo.

La marca verde en el borde del tren te muestra **la zona donde el salto sale
limpio**. Es más chica que el enganche entero, así que hay que apuntar. Y como
**ir rápido te hace cruzarla en menos tiempo**, la dificultad sale sola de tu
propia velocidad: aflojar te da margen, pero te cuesta reloj.

**Un caballo mejor no salta más lejos: te perdona más.** Lo que compra la tienda
(fase 3) es una zona limpia más ancha — el que aprendió a clavarla en el centro
no necesita comprar nada.

**Y hay piedras y arbustos** al costado de la vía. Chocar no te mata: te frena en
seco y hay que volver a levantar velocidad. Lo importante no es el choque, es que
**para esquivar hay que moverte**, y a veces la única salida es pegarte al tren.

Medido con un jugador de prueba que camina derecho sin disparar: **ir hacia
adelante DENTRO del tren cuesta casi el doble que volver** (del vagón 1 al 4 son
29 s y 2,8 de vida; la vuelta del 4 al caballo, 23 s y 1,6). Volviendo pasás por
vagones que ya reventaste, con los perseguidores detrás. Yendo, entrás a vagones
frescos. **Por eso el galope vale lo que cuesta.**

### Adentro

Tenés **180 segundos**, en los dos trenes, menos lo que hayas tardado galopando.

Eran 170 y bajaron a 145 por un motivo concreto (con los trenes nuevos, un tercio
más largos, volvieron a subir a 180): con 170 se podía hacer el tren
entero. Mientras barrer todo entre en el reloj, "¿cuánto me llevo?" no es una
pregunta, porque la respuesta es siempre "todo".

- Las bolsas se abren en 0,6 s y valen entre $30 y $65.
- **A los pasajeros se los puede amenazar** (`E`, 1,4 s): aflojan entre $25 y $70.
  Un pasajero al que tenés al alcance de la mano **no grita** — nadie se pone a
  los gritos con un revólver en la cara. Pero después de robarle te queda **un
  testigo vivo con cuatro segundos de cuerda**: lleva un relojito sobre la cabeza
  y cuando se acaba, grita. Plata ahora, alarma después. El vagón comedor es el
  que más gente lleva, y por eso pasó a ser el tercero en valor del tren.
- **Se puede amenazar a cualquiera, aunque ya esté alerta.** Al que salió
  corriendo lo alcanzás (vos vas a 78 y ellos a 66) y frena en seco cuando le
  apuntás. Que la alarma suene temprano ya no significa perder esa plata para
  siempre: significa que sale más cara, en tiempo.
- La caja fuerte tarda **8 segundos**, **hace ruido** y **no sabés cuánto
  tiene hasta abrirla**: entre $150 y $600. A veces es una buena tarde y a
  veces te arriesgaste al pedo. Es una apuesta, no una cuenta — y son ocho
  segundos quieto, de espaldas, en un vagón que ya te oyó. El blindado
  tiene **dos**.

  **Con el arma en la mano no se abre.** Disparar o recargar interrumpe el
  forcejeo: hay que resolver el vagón primero y robar después. Pero **lo que
  llevabas no se pierde** — volvés y seguís desde donde ibas, así que los
  ocho segundos se pueden pagar en cuotas.

  **Y si no querés esperar, la reventás con dinamita.** Queda abierta con el
  botín a la vista y levantarlo cuesta lo que una bolsa. No es gratis: te
  come uno de tus dos cartuchos y la alarma suena sí o sí. Una caja reventada
  se ve distinta de una cerrada, para que sepas de un vistazo cuál te falta.
- **Y de vez en cuando, una caja fuerte es el golpe de tu vida de verdad.**
  Una de cada veinte trae mucho más: entre $2.500 y $4.000, ocho o nueve veces
  lo normal. Nada avisa cuál — se ve exactamente igual a cualquier otra hasta
  el segundo en que la abrís.
- **Si escapás sin que suene la alarma, el botín vale el doble.**
- Para escapar hay que llegar a donde dejaste el caballo y mantener `E`.
- **No hay otra salida.** No podés tirarte del tren, y el caballo está en un
  solo lugar. Si te matan o se acaba el tiempo, te capturan — y ahí importa
  DÓNDE estabas.

**Morir cerca del caballo no es lo mismo que morir lejos.** Si te agarran a
metros de la salida, te quedás con la mitad de lo que habías juntado — casi
lo lográs, y se nota en el bolsillo. Si te agarran en la otra punta del tren,
apenas un 10%: seguís perdiendo casi todo, pero nunca absolutamente todo. En
el medio, escala según qué tan lejos estabas de verdad.

**Y encadenar asaltos limpios paga cada vez más.** Cada uno seguido —sin que
la alarma sonara, escapando de verdad— suma un bonus extra por encima del
doble de siempre: +8% más por cada uno de la racha, hasta un techo de +150%.
El premio se siente en el mismo asalto que lo extendés, no en el siguiente. Y
se corta con **cualquier cosa que no sea un escape limpio** — te agarraron, o
escapaste pero ya te habían oído — así que sostenerla de verdad da miedo
perderla: en la pantalla de resultados, si la cortás, te dice cuánto llevabas.

### La ley cabalgando afuera

Con la alarma sonando, a los **25 segundos** aparecen **los dos primeros
jinetes de la ley juntos**, uno de cada lado. Tardan: la ley no está pegada
al tren, tiene que llegar. Cuando llegan, tiran seguido — mal, pero seguido.

**Cuántos llegan garantizados depende de tu recompensa** (`gameState.bounty`,
la que ya traías al subir a este tren, no lo que hagas durante el asalto). Si
da para más de dos, los que sobran llegan de a uno, cada 15 segundos:

| Recompensa al subir | Jinetes garantizados |
|---|---|
| 0 | 2 (uno por lado — el piso, igual que siempre) |
| 300+ | 3 |
| 700+ | 4 |
| 1000+ | 5 |

**No te siguen: cazan la ventana (o baranda) más cercana a vos.** Cada uno se
reclama una franja de verdad del tren — no una posición inventada relativa a
la tuya — y se queda ahí clavado hasta que otra pasa a ser la más cercana. Si
dos van por el mismo lado, se reparten franjas DISTINTAS a propósito, para
que se lean como dos amenazas y no una sola detrás de la otra.

El ritmo (25 s la tanda de 2, cada 15 s los siguientes) es el mismo para
todos hasta llegar a ese piso: lo que cambia con la recompensa es cuántos
llegan garantizados, no qué tan rápido. **Pero ninguno de los dos es un
techo real** — pasado el piso, siguen llegando cada vez más seguido mientras
la alarma no se apague, la misma escalada que la gente de la locomotora.

**Y esos de más no vienen todos detrás tuyo.** Los garantizados persiguen
como siempre; los que llegan por la escalada nacen **emboscadores**: reclaman
una ventana bien adelante —hacia la locomotora— y se quedan ahí, quietos,
esperando. No los ves venir corriendo: los encontrás ya apostados cuando
llegás a esa parte del tren. En cuanto los cruzás, dejan de esperar y pasan a
perseguir como cualquier otro. Es la diferencia entre que la ley te rodee
(todos atrás) y que la ley te espere (algunos adelante, sin que sepas
exactamente dónde hasta que estás ahí).

Te disparan **por las ventanillas**. Y ahí está lo que hace interesante a todo
el sistema:

> **La cobertura que te salva de los guardias de adentro es justo la que te
> deja servido a los de afuera, y al revés.**

Si te pegás con `Shift` debajo de una ventanilla, el jinete deja de verte —
pero quedás de cara al pasillo, donde te ven los guardias. Ya no hay una
posición que te tape de todo.

Cosas que conviene saber:

- **Te tiran aunque no te vean.** Si te escondiste, siguen castigando la
  ventanilla donde te vieron meterte, por si volvés a asomarte. Duran unos
  quince segundos insistiendo antes de aflojar.
- **Agachado contra la pared estás a salvo:** esas balas pasan por encima
  tuyo, debajo del marco de la ventana. Esconderse funciona — lo que te cuesta
  es tiempo, que en un asalto de 170 segundos no es poco.
- **Se distinguen las dos amenazas.** Cuando te apuntan a vos, levantan el arma
  con una línea larga y clara; cuando le tiran al lugar donde estabas, el gesto
  es corto y anaranjado. Son cosas distintas y se responden distinto.
- **Solo te apuntan si estás enmarcado en una ventanilla.** Desalineado unos
  metros, no tienen ángulo.
- **Avisan.** Levantan el arma **medio segundo** antes de tirar, igual que los
  guardias. Ese es tu tiempo para salir de ahí, y es ajustado a propósito:
  alcanza para reaccionar y correrte del marco, no para pensarlo.
- **Tienen mala puntería a propósito, pero ya no es demasiado mala.**
  Rediseñada: escala con la distancia (como la de los guardias) y empeora si
  te movés. Medido: de 20 tiros, entre 1 y 3 pegan, según qué tan alineado
  estés y si te estás moviendo — antes eran 1 de cada 27, casi ninguno.
- **Apenas 10-20px desalineado de la ventana, directamente no consiguen
  tiro.** El hueco por el que tiene que pasar la bala es angosto de verdad
  (ver NOTAS-DISENO), así que "tirarte diagonal" ya es mucho más difícil
  por la propia geometría, sin necesidad de ningún número aparte.
- **Les podés contestar.** Dos balazos de Colt por la ventanilla y el jinete se
  cae del caballo. A través de la pared, no: tus balas mueren igual que las suyas.
- **El vagón blindado no tiene ventanillas.** Adentro estás a salvo de ellos.
- **El vagón de ganado va al aire libre**, con barandas en vez de paredes. Es
  el peor lugar del tren para que te agarre la ley.
- Sin alarma no aparecen nunca. La ley reacciona al quilombo.

Y no se mueven mientras apuntan: es lo que hace que el ángulo que avisan sea
el que de verdad sale.

### La huida: los jinetes que quedaban te siguen

Si escapás **con la alarma sonando**, con plata encima y con jinetes de la ley
todavía vivos, no vas directo a los resultados: **te siguen**. Son los mismos
que quedaban en el asalto (uno, dos, cinco...), así que lo que hiciste adentro
se paga afuera.

**No hay reloj: se gana con el caballo.** Todos galopan. Arrancan a 110 detrás
tuyo; tu caballo va siempre a fondo y los de la ley a **142, lo mismo que el
Criollo** (cada uno un poco distinto, hasta 5 más o 5 menos). Cuando uno queda
a 250 —fuera de la pantalla— **lo perdiste**. La huida termina cuando no te
sigue ninguno: porque los perdiste o porque los tiraste. La barra de arriba
dice cuánto le falta al más cercano para quedar perdido.

| Tu caballo | Qué podés hacer |
|---|---|
| Criollo (142) | **No los podés perder corriendo**: van a tu misma velocidad. O los bajás, o aguantás hasta que sus caballos aflojen |
| Mustang (180) | Los perdés en 3 o 4 segundos. Eso es lo que pagaste |

**A los 45 segundos los caballos de la ley aflojan** y bajan a 120 (te avisa un
cartel). Ahí los dejás atrás aunque no hayas disparado — pero para entonces ya
soltaste casi toda la plata.

- **`W/A/S/D` eligen el rumbo** y el caballo gira hacia ahí, con sus nueve
  poses (alejándose, de perfil, viniendo de frente; hacia el oeste el dibujo se
  espeja). Doblar cerrado cuesta envión. El mouse apunta y el clic dispara,
  igual que en el asalto; `R` recarga, `SHIFT` frena para pelear, y el revólver
  sale con las balas que le quedaban.
- **Se ve más campo que en el resto del juego**: la huida se dibuja con una
  lupa de 3 en vez de 4, o sea 426 × 300 en vez de 320 × 225.
- **`A` frena**: tu caballo baja a 85 y los jinetes se te ponen al costado.
  Frenar es para pelear: al costado les tirás cómodo, pero también te tiran
  ellos de cerca.
- A caballo se tira peor: tu dispersión se multiplica por 3, y **acá no hay
  forma de apuntar**: el clic derecho no hace nada en la huida.
- **No sos un búho.** Tirar hasta 150° del lado de tu brazo (abajo en la
  pantalla) y 110° del otro es cómodo. Más atrás podés, pero **el círculo se
  agranda** —hasta 1,5 veces derecho hacia atrás— y, como no ves adelante,
  **el caballo se tuerce solo** cada tanto, un segundo, para arriba o para
  abajo. Corregilo con `W/S` o te comés una piedra.
- **El campo no es una textura repetida**: hay manchas grandes de terreno
  distinto —arena clara, tierra apretada, pedregullo oscuro— así que en una
  corrida pasás por unas ocho zonas, una cada dos segundos y medio. No hay cielo
  ni montañas pintadas al fondo: acá la cámara mira casi desde arriba y podés
  cabalgar a cualquier lado, así que el paisaje lo hace el suelo.
- **Y hay MOJONES**: mesas de roca grandes, con su meseta plana arriba, que se
  ven de lejos y te sirven para ubicarte. Están plantadas en el mundo, no
  pintadas en un fondo: crecen cuando te acercás, les podés pasar al lado y te
  frenan si las chocás. Ves unas cuatro por corrida y chocás una cada dos.
- **Al que bajás se le escapa el caballo**: el cuerpo queda en el suelo y el
  animal sigue galopando solo, con la silla puesta, hasta perderse.
- **El revólver te sigue el mouse todo el tiempo**: el brazo apunta a donde
  mirás aunque el caballo siga derecho, para adelante, para los costados o
  para atrás. Gira el brazo, no el cuerpo.
- **Los jinetes de la ley llevan RIFLE**, y se les ve siempre: cruzado sobre las
  piernas mientras galopan, agarrado con las dos manos. Es lo que explica que te
  tiren desde cualquier distancia.
- Antes de tirar, cada jinete **avisa con el arma**: se frena y **se lleva el
  rifle a la cara**, encarándote, agachándose detrás. El arma pasa de las
  piernas a la altura del mentón en medio segundo, así que se ve venir de lejos
  y desde cualquier lado. El tiro va hacia donde estabas cuando empezó a
  apuntar, así que moverte en ese medio segundo es esquivarlo.
- **Tiran desde cualquier distancia y la bala vuela a 380** (tu Colt, a 550).
  No hay un tope de alcance: el límite es cuándo dejan de seguirte (520). De
  lejos el pulso se les abre —a 450 unidades el abanico es el doble— así que
  son fuego de contención, pero te siguen tirando mientras te alejás. Medido:
  con el Criollo la huida pasó a costar $588 de cada $1.000 (antes $418), y el
  Mustang dejó de ser gratis ($84, antes $0).
- **La bala es un trazo, no un cuadradito**: se dibuja el tramo que recorre en
  un pedacito de segundo, con la punta encendida. La de ellos, más larga y
  apagada; la tuya, corta y clara.
- **El caballo tiene FONDO, y se gasta siempre.** Galopar cuesta 3,5 por
  segundo: el Criollo aguanta **45 segundos** de galope y el Mustang, **17**.
  Frenado o al paso recupera. Si se vacía, **el caballo cae al paso y la única
  salida es pelear** — no perdés el asalto, pero los tenés encima.
- **[ESPACIO] es el envión**: un toque de 1 segundo, +35%, igual para todos
  (unas +50 unidades de ventaja). Cuesta 15 del fondo, o sea cuatro segundos de
  galope. **La ACELERACIÓN decide cada cuánto lo tenés** (Criollo, 9 s;
  Mustang, 5,3) y qué tan rápido entra. La barrita abajo del dinero es el
  fondo, y la rayita de abajo, la espera del envión.
- Medido: con el Criollo, usarlo bien te ahorra $215 de cada $1.000. **Con el
  Mustang es una trampa**: su tanque de 17 segundos no da para enviones, y
  gastarlos lo deja a pie.
- **Ellos también tienen envión**, pero corto y contado: lo usan para volver a
  pegarse cuando quedaron a más de 320, dos veces por huida y nunca después de
  que sus caballos aflojen.
- **Te anticipan**: no persiguen dónde estás sino **dónde vas a estar** dentro
  de seis décimas, así que cuando doblás te cortan la curva por adentro en vez
  de dibujarla entera detrás tuyo.
- **Y uno te cruza de verdad.** Cada nueve segundos a uno le toca **adelantarse
  y meterse en tu camino**: corre al 45% más durante cinco segundos para
  pasarte, grita al abrirse de la fila y, cuando ya te pasó, **se planta a tu
  velocidad** para quedarse cruzado adelante. Uno solo a la vez: dos cortando
  serían una pinza de la que no se sale. Medido con el Criollo: lo logra **dos
  veces por huida**, y hay alguien adelante tuyo el 40% del tiempo. **Con el
  Mustang casi no lo consiguen**: a 180 no lo alcanzan ni corriendo.
- **Cada tiro que te pegan te hace soltar una bolsa** con el 10% de lo que
  sacaste del tren. **Nunca te agarran**: lo peor que puede pasar es llegar
  con menos plata.
- **Y uno se te puede colgar a la par: el FORCEJEO.** Mientras te tiene
  agarrado no podés disparar y el caballo se va frenando (del 60% al 30% de tu
  galope), pero **no te saca bolsas**. Salís **machacando [E]** —seis golpes y
  lo tirás del caballo—, o te lo sacás con el envión (sin tirarlo), o los
  separa un choque contra una piedra. Si no hacés nada, te suelta a los cuatro
  segundos. Medido: te agarran casi una vez por corrida, y con el Mustang no te
  alcanzan nunca.
- **Y uno de cada dos lleva LAZO.** Se le ve enrollado en la montura, así que
  sabés cuál te lo puede tirar. Cuando le toca **se acerca** con el envión
  prestado, **revolea la soga sobre la cabeza siete décimas** —ése es tu
  aviso— y la suelta. Puede fallar: acierta el 70% a 60 unidades y sólo el 30%
  a 160, y le cuesta 25 puntos más si estás doblando.
- **Si te engancha** es el forcejeo pero de lejos: te frena igual (del 60% al
  30%) y encima **te arrastra para atrás**, o sea que perdés terreno. Se sale
  **machacando [E] ocho veces**, o si chocás contra una piedra. **Cortar la
  soga lo deja sin lazo** para el resto de la huida, pero al jinete no lo
  tirás: está lejos.
- **Pero enlazado SÍ podés disparar**, al revés que en el forcejeo: la soga va
  al pescuezo del caballo, no a vos, así que las manos te quedan libres. Y eso
  le da vuelta la jugada: el que te enlaza queda **atado a vos, cerca y
  quieto** — enlazarte lo expone. Si lo bajás, la soga se va con él.
- **El envión esquiva el lazo, pero no lo corta.** Si lo usás cuando ves el
  revoleo, le queda el 40% de la puntería. Una vez enlazado, un tirón de
  velocidad más bien tensa la soga: ahí sólo sirve [E]. Medido: **te enlazan
  una vez por corrida**, y el 84% de las veces la cortás vos.
- Después de zafar de un forcejeo **o de un lazo**, nadie puede volver a
  agarrarte por siete segundos. Son cuatro mecánicas que te sacan el control
  (el que te cruza, el que se arrima, el forcejeo y el lazo) y **sale una a la
  vez**: si no, la huida deja de ser tuya.
- **Al que tirás del caballo no lo mataste**: va aparte en los resultados y
  **no te sube la recompensa**.
- **Hay obstáculos, los mismos del galope** (rocas, arbustos y cactus). Chocar te frena medio segundo y **se te acercan**: con el
  Criollo, un choque son unos 5 segundos más de huida. **Ellos también los
  esquivan**: miran adelante y se corren, pero si lo ven tarde o están
  apuntando (apuntando no se corren), se la comen y quedan atrás.
- La mira funciona igual que en el asalto: el círculo mide tu arma (tres veces
  más grande a caballo), y de vez en cuando se te va el pulso.
- **Un jinete aguanta dos tiros, pero a quemarropa basta uno** (a menos de 90).
  Medido: con un solo tiro por jinete, la huida se resolvía a los tiros en
  cinco segundos y nada de lo demás llegaba a pasar; ahora dura 17 a 24 y hay
  que elegir a quién bajar.
- **Acá no se apunta con el clic derecho.** A caballo, esquivando piedras y con
  la ley tirándote, el que dispara lo hace como puede. En el asalto sigue
  existiendo.
- **Y recargar al galope cuesta**: el revólver tarda casi el doble si no
  frenás. Con dos tiros por jinete, el cilindro se vacía de verdad (8 a 13
  balas por corrida), así que cuándo recargás es una decisión.
- Cada jinete que tirás acá cuenta como uno tirado en el asalto, **y te sube
  la recompensa igual**: matar a la ley siempre se paga.

Y la pantalla de resultados dice cuántas bolsas soltaste y cuánto era.

**La música del juego son dos canciones**, "Fogata de noche" (una instrumental
y la otra con la armónica al frente). Suenan en **el campamento y en el pueblo**
—los dos lugares donde no te están persiguiendo— y **se acuerdan dónde
quedaron**: salir al asalto no las reinicia, y al volver siguen desde el segundo
en que las cortaste. Ir del campamento al pueblo tampoco las corta. Cuando una
termina, arranca la otra. Van a **0,11 de volumen**: por debajo del fuego, los
grillos y lo que diga la gente.

**La brújula muestra la silueta de cada refugio**, no una letra: dos bloques
con un hueco para la quebrada, tres agujas para el bosque, una flecha que apunta
y la distancia. **Y se apaga cuando ya lo ves** (se desvanece entre 320 y 160),
salvo adentro de la garganta de la quebrada, donde es lo único que te dice para
qué lado sigue.

**Y el bosque de piedras es un MANCHÓN DE AGUJAS**, sin puerta: 260 unidades de
agujas de roca altas y apretadas —siete por cada 100 x 100— y **se gana llegando
al corazón**, un claro de 90 en el medio. Las agujas son obstáculos de verdad:
chocarlas te frena como una piedra, y los jinetes también se las comen. Medido,
cuesta **4 choques por corrida**. Así los dos refugios piden cosas distintas: la
quebrada es puntería y el bosque es manejo.

**Y no arrancan todos encima tuyo.** Los tres primeros salen pegados (110 a 138)
y el resto entre 280 y 445, viniendo al galope tendido a sumarse — **y sin tirar
mientras corren**. Con siete jinetes eso es la diferencia entre llegar con $629
y llegar con $929.

**La quebrada no es un anillo: es un MACIZO CON UNA GARGANTA.** Una pared de
roca de 2.600 unidades atravesada en tu camino, con una boca de **60** — y
detrás no hay campo abierto: hay **260 de garganta** que se cierra a **46** y
hace una curva. Se gana **al fondo**, no en la boca, y **ellos frenan en la
boca** (para la ley la garganta es roca maciza), así que el último tramo lo
hacés solo entre las dos paredes. La brújula te apunta al hueco y
de lejos se ve la silueta del paredón con el corte a la vista, así que
corregir a tiempo es gratis. **Lo que se paga es no mirar**: medido, llegar 300
unidades errado y corregir temprano cuesta 1,6 segundos, y llegar encima sin
haber corregido son 17 segundos raspando la pared con ellos tirándote. El bosque
de rocas sigue siendo un anillo con entrada.

**Y la huida es CAMPO ABIERTO.** No hay un camino: hay un campo y vos galopás
a donde quieras —norte, sur, este u oeste—, con la cámara siguiéndote. El
caballo tarda en doblar, así que el rumbo es una decisión y no un botón.

**Hay dos refugios repartidos en el campo del desierto**: **la quebrada** y
**el bosque de rocas**. Cada uno es un anillo —de roca o de peñascos— con
**una entrada**: meterte adentro termina la huida, pero la entrada hay que
encontrarla, y si le pegás al anillo te clavás contra él. La ley también
choca. Dónde están y cuánto falta lo dice la brújula del borde de la pantalla,
con la inicial de cada uno (Q, B). *(El río existe y está escrito entero, pero
espera su región: en el desierto no va.)*

**Y dónde caen se sortea de verdad.** Cada uno saca su rumbo dentro de un
abanico de 120° para cada lado —uno puede quedarte al costado o un poco
atrás— y SU distancia, entre 2.200 y 4.500. Nunca caen a menos de 90° uno del
otro, así que nunca están "casi en la misma dirección": medido en 300
corridas, se separan 139° en promedio y cada uno es el más cercano la mitad de
las veces.

**Cada refugio tiene su terreno Y te da algo distinto**, porque si los dos son
iguales elegir es tirar una moneda:

- **El bosque de rocas** es un bosque de verdad: 900 unidades de campo sembrado
  de piedras, una cada 43. Los últimos ocho segundos son esquivar y esquivar
  —pasan 17 piedras al lado tuyo— pero la ley te sigue sin elegir por dónde:
  vos te comés 4 y **ellos 13**. Y meterte ahí **tapa a los jinetes que tiraste
  en la huida**: nadie vio dónde terminaron, así que no te suben la recompensa
  (son 15 cada uno).
- **La quebrada** esconde la entrada de costado o casi del otro lado: hay que
  rodear el paredón con ellos encima, y eso cuesta un par de segundos y algún
  balazo. A cambio, **te devuelve una de las bolsas que soltaste** (el 10% del
  botín).

O sea: **la quebrada te da plata ahora y el bosque te saca peso de encima.**
Son dos monedas distintas, y por eso elegir no es medir cuál queda más cerca.

**Gana lo que pase primero:** los perdés, los tirás a todos, o llegás a un
refugio con los que queden encima. Con el Criollo llegar son unos 27
segundos; con el Mustang normalmente los perdés mucho antes y no ves ninguno.
Mientras corrés, el suelo cambia (arena, pedregal, pasto seco) y pasan de lejos
la vía que dejaste, huesos de vaca, un rancho abandonado y una carreta rota.

**Y cuando te tienen encima, el borde de la pantalla se pone rojo**, del lado
por donde vienen.

**Y se siente como una persecución:** los seis caballos levantan polvo, las
matas pasan pegadas a la cámara, hay rayas de velocidad, la cámara se balancea
con el galope y se sacude cuando te pegan. La ley grita "¡alto ahí!" antes de
tirar, los caballos relinchan cuando cae uno o cuando chocás, y las balas que
te pasan cerca silban.

**Tres formas de no pasar por esto:** escapar sin que suene la alarma,
escapar antes de que lleguen los jinetes (tardan 25 segundos desde la
alarma), o bajarlos a todos antes de saltar.

> ⚠️ **Gráficos simples a propósito.** Lo nuevo del asalto se dibuja simple
> para ir rápido y se viste después: las bolsas, el **!** y el panel de la
> huida están en la lista "Por vestir" de NOTAS-DISENO.md.

### El Cazarrecompensas: cuando tu recompensa sube demasiado, alguien sube al tren por vos

**Con $900 o más de recompensa, en los trenes DE PASAJEROS ya no viajás solo.**
Sube un cazarrecompensas — por la cola, igual que vos — y aprieta hacia la
locomotora. O sea que se te mete **entre vos y tu caballo**.

No es un guardia con más vida. Un guardia custodia el tren y reacciona a que
entraste; éste ya venía en camino antes de que subieras:

- **No patrulla, no sospecha, no se olvida.** Sabe en qué vagón estás y va
  para allá, cruzando el tren entero si hace falta. Esconderte adentro del
  vagón te da tiempo; nunca lo apaga.
- **No se le puede poner uno a la espalda.** Un guardia mira para donde
  camina. Éste tiene la cabeza en 360°.
- **Aguanta 400 de vida**: ocho balazos al cuerpo (dos tambores del Colt,
  con una recarga obligada en el medio) o cuatro a la cabeza. Es lo único del
  juego que pasa el techo de los guardias (200).
- **Corre tan rápido como vos.** Si le disparaste hace poco, se acerca
  cubriéndose (para no regalarte un tiro limpio); si no, te persigue derecho.
  Correr a fondo en línea recta ya no te lo saca de encima gratis.

**Y en cuanto se despierta, se cierra el tren.** Ninguna puerta de madera se
abre empujando mientras siga vivo y cazándote — hay que romperla, con las
mismas balas de siempre (no hace falta dinamita), como a cualquier otra cosa
que se interponga. La de chapa del blindado sigue igual, con la dinamita
como única llave. Si lo matás, el tren se destraba entero.

**Y no aparece en el tren de carga**, a propósito: ése ya tiene su propio
enemigo — el tren mismo, y la pregunta del sigilo.

#### Primero te mide. Después viene.

**No sube en el segundo cero: se hace esperar.** El asalto arranca sin él, y
recién **a los 35 segundos** aparece atrás, cuando ya te metiste en el tren.

Y cuando sube, no corre hacia vos: **te sigue a distancia, casi una pantalla
atrás, sin disparar un solo tiro.** Su rifle llegaría desde ahí y elige no
usarlo. Lo ves de reojo cada vez que mirás para la cola, caminando tranquilo,
y no hace nada.

**Lo que lo saca de ahí es que te pares a robar.** Una bolsa, un pasajero, y
sobre todo la caja fuerte — seis segundos y medio quieto, de espaldas. Robar
dejó de costar sólo tiempo: ahora **lo llama**.

También se despierta si le quedás muy cerca o si le tirás. Nada más: el acecho
no se termina solo. Por primera vez en el juego, quedarte quieto y callado es
una forma de que un enemigo **no** venga.

#### Sus dos armas dicen dónde querés estar

**Su equipo se sortea cada vez que aparece:**

| Equipo | Chance | Cómo pelea |
|---|---|---|
| **Winchester + revólver** | 50% | Lo de siempre (abajo): se queda a 90 px y te trabaja con el rifle |
| **Escopeta + revólver** | 25% | Revólver de lejos y la escopeta a menos de 70 px. Se queda a 45 px, no a 90: **te viene encima** |
| **Dos revólveres** | 25% | Sin arma larga: ráfagas de cuatro a cualquier distancia, a 70 px |

Mientras te acecha ya lleva en la mano el arma larga de su equipo: mirándolo
sabés cuál le tocó. **Y también recarga**, con el mismo grito y el mismo tambor
que un guardia.

| | |
|---|---|
| **Rifle** (de lejos) | Preciso y lento. La respuesta es **cortarle la vista**, no tirotearlo de frente. Y cada tiro suyo despierta **dos vagones**: pelearlo a los tiros te empeora el camino de vuelta aunque no te pegue nunca |
| **Revólver** (de cerca) | Sucio y rápido. Es lo que saca cuando le quedaste encima |

**Si te le pegás demasiado, retrocede** para tomar carrera. Pegársele lo saca
de su mejor distancia — a cambio de comerte el revólver de cerca.

#### La embestida, y el segundo que te regala si la leés

Cada tanto **se planta en seco y encara**. Una línea gruesa parpadeante marca
por dónde va a pasar: es el aviso más grande del juego, y dura medio segundo
largo.

Después sale disparado en línea recta **hacia donde estabas cuando se plantó**.
No te sigue — por eso esquivarla es cuestión de leer y correrse, no de correr
más rápido que él.

- **Si te agarra:** te tumba, te arranca de tu cobertura y te deja casi un
  segundo en el piso. No es el daño lo que duele, es dónde te deja.
- **Si erra: queda un segundo largo aturdido.** Ésa es la única ventana en la
  que le podés pegar gratis — con el Colt son dos tiros y medio, un cuarto de
  su vida. **Esquivarla no te salva nomás: te regala el mejor segundo del
  asalto.**
- **Y le rompe la puerta de chapa al vagón blindado.** Es lo único además de
  la dinamita que la abre, y queda abierta para siempre. Si lo llevás hasta
  ahí, te está abriendo el vagón más caro del tren — si sobrevivís adentro.

**Y si le pegás un tiro, te embiste.** No espera los siete segundos: un balazo
le destraba la carga al instante. Ésa es su respuesta a que le dispares, y es
lo que hace que no se lo pueda matar parado en el pasillo apretando el
gatillo — tenés que dejar de tirar y moverte.

**A la mitad de la vida se pone serio:** grito, destello, y de ahí en más hace
lo mismo pero más seguido. Los avisos no se achican nunca.

> Se pelea **cubriéndose**: se mete detrás de un asiento y sólo se expone al
> asomarse para disparar, y se acerca saltando de una cobertura a la
> siguiente en vez de cruzar el pasillo de frente. Para matarlo hay que
> flanquearlo o cazarlo en la ventana del aturdido.

#### Matarlo es la única forma de bajar tu recompensa sin ir preso

| | |
|---|---|
| **Te baja la recompensa un 35%** | Proporcional: vale lo mismo recién cruzado el umbral que al borde de la horca |
| **Suma 150 de fama** | Y es lo primero en todo el juego que mueve ese número |
| **Cuenta aunque te capturen** | No es botín: es un hecho, y ya pasó |

**Pero tenés que matarlo vos.** Si lo agarra una bala perdida en el tiroteo,
deja de perseguirte y nada más: la ley no te perdona la cabeza porque un
guardia haya tenido mala puntería.

Ahí está la decisión: escaparle es lo seguro, y enfrentarlo es lo único que te
aleja de la horca sin entregarte.

### El Sheriff: el que nunca te viene a buscar

**Entre $600 y $899 de recompensa, hay chance de que viaje un sheriff en tu
próximo tren de pasajeros.** No es seguro: es una apuesta cada vez que subís.

Es el opuesto exacto del cazarrecompensas. Aquél viene por vos; éste **no da un
solo paso hacia vos**. Aguanta **tres balazos** —entre un guardia común y uno
blindado— y apenas suena la alarma **sale caminando hacia la locomotora**.

**Se defiende, pero no te persigue.** Si lo encarás se planta, se cubre y te
dispara como cualquier guardia; en cuanto le cortás la vista, retoma la
caminata. O sea que esconderte de él no te da un respiro: te lo aleja.

**Y no se repliega hasta la locomotora: se repliega hasta donde puede.** Si el
vagón blindado le queda en el camino, esa puerta de chapa lo frena a él igual
que a vos —la única llave sigue siendo la dinamita— así que termina plantado de
espaldas a la chapa, en el último metro de tren que le queda, esperándote.

Lo difícil no es matarlo. Es **llegar**:

- **Se lleva tres guardias con él.** Donde va, van. Y se suman a los que ya
  viven en cada vagón que cruzás persiguiéndolo.
- **Esos tres no te cargan: te esperan.** Pelean parapetados alrededor de él,
  se asoman **por lados opuestos** para cubrir dos ángulos en vez de uno, y
  **se turnan**: nunca están los cuatro expuestos a la vez. No los vas a poder
  sacar de su cobertura haciéndolos venir. Matando al Sheriff dejan de ser
  escolta y salen a buscarte como guardias normales — o sea que ganar tiene su
  propio precio.
- **Los guardias de su vagón pelean mejor** — apuntan mejor, reaccionan antes y
  te descubren más rápido. El aura se mueve con él, así que el peor vagón del
  tren es siempre donde esté parado.
- **Tu arma hace más ruido del que debería.** Cada disparo tuyo despierta un
  vagón más de lo normal, o sea más gente **entre vos y el caballo**.

Y ahí está el precio: cada vagón que avanzás detrás de él es un vagón más lejos
de tu salida. No te cuesta vida — te cuesta camino de vuelta.

**Matarlo no baja tu recompensa** (él no vino por vos: es seguridad del tren).
Suma fama, y sobre todo apaga las tres cosas de arriba al instante. Podés
ignorarlo perfectamente y robar con el tren en contra todo el asalto — ésa es
la decisión.

### La alarma no inventa guardias: despierta a los que hay, y sólo hacia atrás

Cuando alguien te ve y grita, o cuando disparás, el ruido corre por el tren.
Pero **no corre igual para los dos lados**:

- **Los de atrás vienen.** El vagón donde sonó, y los de atrás que alcance el
  ruido, **se movilizan y van caminando hasta vos**. Son los que te cortan el
  camino al caballo.
- **Los de adelante no vienen a buscarte, pero tampoco se quedan quietos donde
  estaban.** Van directo a la puerta de SU vagón, listos de verdad — no
  alertas nomás, en combate — y ahí se plantan. No cruzan a buscarte, pero
  cuando empujes esa puerta no te va a recibir nadie dormido: te va a estar
  esperando alguien que ya tiene el arma lista. (Los guardias del blindado
  quedan afuera de esto — ya tienen su propia regla, "nunca abandonan el
  puesto", y con eso alcanza.)

> **El ruido no te trae enemigos encima: te los pone entre vos y el caballo.**

De ahí salen dos cosas:

- **Limpiar un vagón sirve.** De un vagón donde ya no queda nadie no sale
  nadie. Nunca vas a ver a un guardia aparecer de un lugar por el que ya
  pasaste.
- **Avanzar sigue teniendo sorpresa**, porque el vagón de adelante ya no te
  recibe dormido.

### Cuánto tren se entera lo decide tu arma

El alcance de la alarma no es una constante: es **cuánto ruido hiciste**.

| | Alcance |
|---|---|
| El grito de un guardia | 1 vagón |
| **Un tiro de Colt** | **1 vagón** |
| Armas más ruidosas (cuando existan) | 2 o 3 |

Un arma ruidosa no te suma enemigos: **te los despierta más atrás**, o sea más
lejos en tu camino de vuelta. Ese va a ser el precio real de la potencia, y es
lo que hace que la tienda no venda poder sino **permiso para hacer ruido**.

La alarma **ya no se propaga sola con el tiempo**. Antes se enteraba un vagón
más cada catorce segundos hicieras lo que hicieras; ahora, si te quedás callado,
el tren no se entera solo. La presión la manejás vos.

Lo único que entra de afuera viene de la **locomotora**, por la punta de
adelante. Nunca por atrás: atrás está el aire libre y tu caballo.

**Y cuanto más te quedás, más seguido vienen.** Los primeros cuatro llegan
cada 16 segundos, pero de ahí en más el intervalo se acorta con cada uno: si
la alarma sigue sonando pasado el minuto y medio, están entrando casi cada 6
segundos — el mismo ritmo con el que arrancó, ahora sin techo. Quedarte a
robar un vagón de más no es gratis nunca, pero quedarte MUCHO de más se pone
literalmente peor con cada segundo, no sólo más caro en reloj. Con los jinetes
de afuera pasa exactamente lo mismo.

**Saben dónde te vieron, no dónde estás.** Si rompés el contacto y te movés
callado, van al lugar equivocado. Pero cada tiro tuyo vuelve a delatarte.

## Los guardias

- **No son todos iguales, y se nota mirándolos.** El **guardia blindado** (los
  del vagón blindado) tiene una placa gris en el pecho y un sombrero más ancho:
  **la placa le protege el pecho** (ahí tus tiros le sacan menos de la mitad),
  pero no la cabeza. **No hay barritas de vida**: cada tiro que recibe le deja
  una mancha de sangre en el torso, hasta tres.
- **Dónde le pegás importa.** Todos tienen 100 de vida (el Dinamitero, 200), y
  vos también. Cada bala saca un número al azar según la parte del cuerpo:

  | Parte | Tus tiros a un guardia | Los suyos a vos |
  |---|---|---|
  | **Cabeza** | 100 a 120: un guardia común cae siempre | 45 a 55 |
  | **Torso** | 40 a 60: a veces dos tiros, a veces tres | 20 a 30 |
  | **Piernas** | 8 a 15, casi nada, pero lo puede tirar al piso | 5 a 10 |
  | **Pecho del blindado** | 16 a 24: unos cinco o seis tiros | — |

- **La mira elige la parte; la puntería decide si le das.** Con la mira sobre la
  cabeza de un guardia, la bala va a la cabeza 9 de cada 10 veces de cerca
  apuntando (clic derecho), y la mitad de las veces en el límite del alcance.
  Sin apuntar, 7 de cada 10 de cerca y 3 de lejos. Si falla, le pega en la
  parte de al lado. Ellos no eligen: la mayoría de sus balas te dan en el
  cuerpo, y en promedio te sacan lo mismo que antes (unos cuatro tiros al
  cuerpo te matan).
- **Y el arma, la distancia y la recarga.** El Colt recarga en 2,5 segundos y el
  Smith en 1: medido con un bot, lo que más decide un tiroteo es el tiempo
  (cadencia y recarga), no el daño. Así, **de lejos sin pararte gana el Colt y
  de cerca el Smith**. El **Colt** pega completo hasta el 70% de su
  alcance y en la punta saca el 70%: es el de media distancia. El **Smith**
  pega completo sólo hasta el 40% y en la punta saca la mitad: es el de pelear
  cerca. Las balas de los guardias pierden como el Colt.
- **💥 La escopeta de doble caño ($1.200, en la armería).** La misma de los
  guardias, desde la cadera: dos cartuchos y **seis perdigones en abanico**
  por disparo, cada uno de medio tiro. A 30 px un caño saca ~100 —**mata a un
  guardia común**—; a 60 px ~54; a 100 px ~18. El círculo de la mira muestra
  hasta dónde se abre el abanico, y apuntando (clic derecho) se cierra.
  **Recarga de a un cartucho, 1,1 s cada uno**: con uno adentro ya podés tirar
  (el gatillo corta la recarga). Cada escopetazo **despierta el vagón de al
  lado**. A caballo, en la huida, también sirve, pero los jinetes suelen andar
  lejos.
- **🎯 El Winchester ($2.000, en la armería).** El de los guardias: caja de
  bronce, apuntado con la cabeza sobre el arma. **Cada bala pesa ×1,4**:
  apuntando al cuerpo saca ~65-70 a cualquier distancia que veas en pantalla
  (el Colt, ~31-39): dos tiros a un común, uno a la cabeza. Es el más preciso
  (se abre la mitad que el Colt) y llega a 400 px. Su contra es la palanca:
  **un tiro cada 0,8 s**. Diez balas que se cargan **de a una, 0,4 s cada
  una**, y con una adentro ya podés tirar. Suena fuerte: despierta el vagón de
  al lado. Y **pesa**: con él caminás un poco más lento (72 px/s en vez de 78),
  aunque seguís siendo más rápido que todos los guardias.
- **Un tiro en la pierna lo puede tirar al piso** (la mitad de las veces).
  Tirado te sigue disparando; si tiene una cobertura cerca se levanta y va, y
  si no, se levanta solo a los 3 segundos. **El segundo tiro en las piernas lo
  deja rengo**: camina un 25% más lento durante 15 segundos. A vos un tiro en
  la pierna también te puede tirar (1 de cada 5), pero nunca te deja rengo.
- **Las puertas, los cajones y los barriles muestran el daño en la madera**:
  intactos, dañados (un par de agujeros y una rajadura), muy dañados
  (agujeros, rajaduras y una esquina arrancada: un tiro más y se rompen) y
  rotos.
- **El color del cuerpo NUNCA dice el tipo, dice el estado** (gris tranquilo,
  amarillo sospechando, rojo combate). Eso es lo más importante que hay que
  poder leer de un vistazo, así que el tipo va en la silueta.
- **Te van viendo, no te ven de golpe.** El "?" sobre la cabeza se va llenando
  de abajo hacia arriba con cuánto sospechan (naranja cuando falta poco). Si
  rompés el contacto antes de que se llene, se vacía solo; lleno, te vieron y
  pasa a ser el "!".
- **Y te oyen caminar.** No hace falta que te vean: uno de espaldas te escucha
  igual. El aro amarillo que late alrededor tuyo es hasta dónde te están
  oyendo — unas 3,5 baldosas. **Agachado (`Espacio`) no hacés ni un ruido**, y
  ahí sí te podés pegar a la espalda de cualquiera. Medido: caminando a dos
  baldosas de un guardia de espaldas te descubre en dos segundos; agachado a la
  misma distancia, nunca.
- **No hay línea roja.** El único aviso de que van a disparar es que se paran
  en seco, levantan el arma y se oye el martillo. Hay que leerlos.
- **Se cubren.** En combate no te vienen a buscar de frente: buscan un asiento
  o una pared, se parapetan y disparan asomándose. Para matarlos hay que
  moverse y flanquearlos.
- **Gritan.** El primero que te ve avisa a los demás y suena la alarma.
- **No se olvidan rápido.** Te siguen buscando unos nueve segundos después de
  perderte de vista, y la sospecha después baja despacio. Ya no pasa que te
  disparen, te escondas dos segundos y vuelvan a silbar como si nada.
- **El que ve un cadáver queda marcado para el resto del asalto.** No vuelve
  nunca más a su ronda tranquilo: se olvida a un tercio de velocidad, su
  sospecha nunca baja del todo y te busca el doble de tiempo. Por eso importa
  tanto **dónde** matás, no solo a quién.
- **Tienen mala puntería, como corresponde.** La dispersión crece con la
  distancia: de lejos aciertan cerca de 1 de cada 5 tiros y el resto es fuego
  de contención. De cerca sí son peligrosos de verdad.
- **No se pisan entre ellos ni disparan a través de un compañero**, y si te
  movés bien pueden llegar a pegarse entre ellos.
- **Los pasajeros gritan, pero solo miran para adelante.** La rayita les marca
  hacia dónde. A los que te dan la espalda se los puede rodear; a los que
  miran hacia la entrada hay que esquivarlos, taparse o callarlos.

---

## La recompensa (`bounty`)

No mide lo que hiciste: mide **si te identificaron haciéndolo**.

- **Sin alarma y sin captura, no se mueve nunca**, aunque hayas matado o
  robado muchísimo. Si nadie sobrevive para describirte, la ley no tiene a
  quién buscar.
- **Si sonó la alarma** (escapaste o no), suma por cada guardia o jinete
  muerto (`bounty.pesoGuardia`) y por cada pasajero muerto
  (`bounty.pesoCivil`, bastante más caro: un civil nunca era una amenaza).
  También suma, la mitad que un guardia, por cada pasajero **amenazado**
  (`bounty.pesoAmenaza`): robar es un delito real, pero no es matar a nadie.
  Igual en los tres tipos de tren.
- **Si te capturan**, suma además un salto fijo (`bounty.capturaFlat`),
  aparte de todo lo anterior: tienen tu cara.
- **La plata robada no la toca.** Un ladrón cuidadoso que vacía el tren entero
  sin matar a nadie puede tener recompensa cero.
- **Se paga en la cárcel** — o **matando al cazarrecompensas** (ver arriba), o
  **comprándole al ayudante del sheriff que tu cartel se pierda**.
- **Limpiar tu nombre cuesta el doble de tu recompensa, y todo de una.** En la
  oficina del sheriff, hablale al ayudante: *"Por $X, ese cartel se pierde."*
  Si no traés toda la plata no te cobra nada y te dice cuánto te falta; si la
  traés, te pide que confirmes y tu recompensa vuelve a cero. No es pagar la
  recompensa: es comprar el silencio de la ley, y por eso sale el doble (con lo
  mismo que la recompensa, convenía siempre y dejaba de importar).

Se ve en la pantalla de resultados, en el campamento, en el pueblo y —sobre
todo— en el cartel de "se busca" de la oficina del sheriff.

## La cárcel, y la horca

**El juego nunca te mata en el tren.** Te caen a tiros y te esposan, o se
acaba el reloj y el tren llega a la estación con vos adentro. Las dos terminan
en la cárcel.

**La fianza es tu recompensa, y se cobra con lo que tengas:**

- **Si te alcanza**, pagás, salís, y la recompensa vuelve a cero.
- **Si no**, te sacan todo lo que tenías, la deuda baja por lo que pagaste, y
  salís con el resto encima.

**Pero por encima de `prision.umbralHorca` ($1200) te cuelgan, tengas la plata
o no.** Sos demasiado buscado para que te suelten por dinero, y ahí se termina
la partida. Ese es todo el filo del sistema: **la plata te salva del castigo
chico, y sólo mantener la recompensa baja te salva del grande.**

Por eso la recompensa dejó de ser un contador y pasó a ser **una cuenta
regresiva**. Y por eso el bono de trabajo limpio dejó de ser un extra: no
subir la recompensa es cómo se sobrevive.

> La cuenta regresiva **se ve**, que es la condición para que no se sienta
> tramposa: la oficina del sheriff te avisa a cuánto estás, y te lo dice más
> fuerte cuando ya falta poco.

---

## El test que importa

Jugalo **10 veces** y contestá:

1. **¿Dejaste el caballo en los tres lugares, o hay uno que conviene siempre?**
   Y en particular: **cuando el blindado cae en la posición 3, ¿dejar el caballo
   en el enganche 2-3 es automático?** Si es que sí, el precio (15 s) es
   demasiado barato.
2. **¿En algún momento dudaste entre volverte ya o avanzar un vagón más?**
   ¿Dónde estabas cuando dudaste? Esta es LA pregunta de la fase 2.
3. **¿Los guardias siguen siendo fáciles de matar?** Con la alarma sonando te
   tienen que caer tres o cuatro encima, no uno. Si igual los barrés de a uno,
   el próximo ajuste son los números (vida, puntería, tiempo de aviso).
4. **¿Los 170 segundos alcanzan?** ¿Te quedaste sin tiempo estando cerca, o te
   sobró? Sin válvula de escape, quedarse corto es perderlo todo.
5. **¿La caja fuerte a ciegas se siente a apuesta o a tomadura de pelo?**
   Y ojo con el vagón blindado: tiene dos, y puede comerse el asalto entero.

La 2 decide si seguimos con el paso B o volvemos a ajustar esto.

---

## Dónde tocar las cosas

Casi todo lo que vas a querer cambiar está en tres archivos:

- **`src/data/config.js`** — todos los números: velocidad, vida, daño, duración
  del asalto, visión y puntería de los guardias, ritmo de los refuerzos, colores.
- **`src/data/wagons.js`** — los seis tipos de vagón: el mapa (dibujado con
  caracteres), las rondas de los guardias, los pasajeros y el botín.
- **`src/data/train.js`** — el catálogo de tipos de tren (`TRAIN_TYPES`: de qué
  vagones está hecho cada uno, sus reglas de mezcla) y el de dificultades
  (`DIFICULTADES`: cuánta vida y, en Alta, qué tan bien pelean los guardias).
- **`src/data/bosses.js`** — los mini jefes (el Cazarrecompensas y el Sheriff).
  En qué banda de recompensa aparece cada uno y con qué probabilidad, sus armas,
  la embestida, la fase de furia, la escolta y qué te deja matarlos.
- **`src/data/guards.js`** — los tipos de guardia y cuánto aguanta cada uno.
- **`src/data/weapons.js`** — las armas. El Colt es la vara con la que se miden
  todas las demás.
- **`src/data/horse.js`** — los caballos, y las reglas del galope.
- **`src/data/tienda.js`** — qué vende cada local, con qué barras se compara y
  cómo se dibuja cada cosa de cerca. Agregar un artículo es agregarlo a su
  catálogo y nombrarlo acá.

Agregar un tipo de vagón nuevo es escribir una plantilla en `wagons.js` y
nombrarla en `train.js`. No hay que tocar ni una línea de lógica.

Cambiá algo, guardá, recargá el navegador (`F5`). No hay que compilar nada.

### Si querés que los guardias sean más o menos duros

| Número en `config.js` | Qué hace |
|---|---|
| `enemy.spreadFar` | **Su puntería de lejos.** Más alto = fallan más |
| `enemy.spreadNear` | Su puntería de cerca |
| `enemy.suspicionNear` / `suspicionFar` | Qué tan rápido te descubren |
| `enemy.viewDistance` / `viewAngle` | Cuánto y cuán ancho ven |
| `enemy.aimTime` | Cuánto avisan antes de disparar (más bajo = más letal) |
| `enemy.burstSize` | Cuántos tiros por asomada |
| `enemy.coverHoldMin/Max` | Cuánto se esconden entre ráfaga y ráfaga |
| `enemy.separation` | Cuánto se respetan el espacio entre ellos |
| `enemy.loseTargetTime` | Cuánto te siguen buscando tras perderte |
| `enemy.suspicionDecay` | Qué tan rápido se olvidan |
| `enemy.spookedFloor` | De cuánto no baja el que vio un cadáver |
| `alert.wagonRadius` | A cuántos vagones llega el GRITO de un guardia |
| `weapons.*.noiseWagons` | A cuántos vagones llega un TIRO de esa arma |
| `explosives.dinamita.noiseWagons` | A cuántos vagones **retumba una explosión** (y los deja en rojo, no en amarillo) |
| `player.dynamiteMax` | **Cuántos cartuchos te entran encima** (salís con `player.dynamite`, y el vagón de armas te sube hasta acá) |
| `explosives.cajonPolvora.vida` | **Cuántos tiros aguanta un barril de pólvora** antes de prenderse. Es la perilla que decide si el vagón de armas es una lotería o una decisión |
| `explosives.cajonPolvora.fuse` / `cadena` | La mecha del barril, y cada cuánto prende al siguiente. **Los dos números que deciden si se puede escapar de la cadena** |
| `explosives.cajonPolvora.recarga` | Cuántos cartuchos te da abrir uno |
| `explosives.cajonPolvora.chanceCartucho` | **Qué proporción de barriles trae un cartucho para llevarse.** Todos explotan igual; esto decide sólo cuántos además te dan algo, y es lo que mantiene la dinamita escasa con pólvora repartida por todo el tren |
| `TRAIN_TYPES.estandar.sustituciones` | **Cada cuánto sale el vagón de armas** (y con él la pólvora en todo el tren) |
| `explosives.cajonPolvora.lethalRadius` / `blastRadius` | **Cuánto arrasa la cadena.** Van atados a la mecha: si crecen, hay que dar más aviso o el vagón se vuelve una trampa sin salida |
| `explosives.cajonPolvora.enemyDamage` / `playerEdgeDamage` | El daño del BORDE. Es lo que decide si en las puntas del vagón queda alguien vivo — más barato de mover que los radios |
| `explosives.cajonPolvora.cruzaEnganche` | Cada cuánto un barril empujado salta al vagón vecino en vez de caerse al vacío |
| `explosives.cajonPolvora.tumba` | Cuánto queda en el piso el guardia que atropella. Nunca lo mata |
| `enemy.dinamiteroRecarga` | **Cuánto tarda el Dinamitero en volver a tener las dos en la mano** — y cuánto dura la ventana en la que está desarmado |
| `enemy.dinamiteroPorTanda` | Cuántas lanza de una |
| `enemy.dinamiteroSeparacion` | **A qué distancia tuya cae cada una.** Decide si quedarte quieto te cuesta 2 vidas o las 4: por debajo de `explosives.dinamita.lethalRadius` te mata |
| `enemy.dinamiteroAlcance` / `dinamiteroRangoMax` | Cuánto vuela su cartucho y hasta dónde decide tirar. **Van atados**: el alcance tiene que ser el rango más la separación, o la tanda deja de caer separada |
| `enemy.dinamiteroMargen` | Hasta dónde retrocede cuando lo tenés encima, por encima de `throwMinRange` |
| `TRAIN_TYPES.<id>.sustituciones` (`data/train.js`) | Cada cuánto ese tren cambia un vagón por otro. Hoy: **el de carga** cambia ganado por armas una de cada cuatro veces |
| `TRAIN_TYPES.<id>.peso` (`data/train.js`) | **Cada cuánto sale ese tipo de tren.** Hoy 50/50 entre pasajeros y carga. Si se mueve, hay que mover `sustituciones` en sentido contrario o el vagón de armas cambia de frecuencia sin que nadie lo pida |
| `TRAIN_TYPES.<id>.modificadores` (`data/train.js`) | Si ese tren entra en el sorteo de **clima, estado, comportamientos y tipos de guardia**. Hoy: los dos |
| `TRAIN_TYPES.<id>.gente` (`data/train.js`) | Si ese tren sortea **paquete y civil encubierto**. Hoy: sólo el de pasajeros — los dos necesitan pasajeros a quienes amenazar. La caja fuerte oculta sale en los dos trenes |
| `loot.strongboxTime` | Cuánto tardás en abrir una caja fuerte |
| `alert.interval` / `alert.max` | Ritmo y tope de la gente de la locomotora |
| `raid.duration` | Los segundos del asalto entero |
| `rodante.vida` / `velocidad` | **Los barriles del tren de carga:** cuántos tiros aguantan y qué tan rápido vienen |
| `rodante.rafagaMin` / `rafagaMax` / `rafagaGap` | **Cuántos vienen por tanda y cada cuánto sale el siguiente.** Los tres números que deciden si se pueden esquivar de a uno o hay que quedarse afuera del pasillo |
| `rodante.adelanto` / `pistaMinima` | Desde dónde aparecen y cuánta pista te dejan como mínimo para reaccionar |
| `rodante.levantarse` | Cuánto tardás en levantarte si te lleva puesto uno |
| `TRAIN_TYPES.<id>.rodantesCada` (`data/train.js`) | Cada cuánto arranca una tanda. Sin ese campo, ese tipo de tren no suelta nada |
| `traqueteo.dispersionExtra` | **Cuánto más dispersan TODOS** (guardias y jugador) durante el sacudón. Se suma, no multiplica — castiga más al que apunta fino |
| `traqueteo.empujePx` | Cuánto te arrastra el tirón (acelerón o frenada) |
| `traqueteo.avisoTiempo` / `efectoTiempo` | Cuánto dura el aviso sin efecto y cuánto el sacudón de verdad |
| `TRAIN_TYPES.<id>.traqueteoCada` (`data/train.js`) | Cada cuánto se pone traicionero el piso. Sin ese campo, ese tren nunca lo hace |
| `mochila.sinCostoHasta` / `frenoMaximo` | **Cuánto te frena lo que llevás en la mochila.** Hasta la mitad llena no frena nada; de ahí sube derecho hasta −25% con la mochila llena |
| `mochila.columnas` / `filas` | El tamaño de la grilla (hoy 5×4). Es lo que decide si un cajón de 2×2 todavía entra |
| `alforjas.casillas` / `tiempoCargar` | **Cuánto le colgás al caballo** (16 casillas, sin forma) y cuánto tenés que mantener `E` para hacerlo (1 s) |
| `estampida.abrirHold` / `arranque` | Lo que tardás en abrir la tranquera, y el respiro que tenés para correrte antes de que salga la manada |
| `estampida.reses` / `velocidad` / `alcance` | Cuántas salen, qué tan rápido y cuánto corren antes de perderse adelante |
| `estampida.aturdeGuardia` | Cuánto queda en el piso el guardia atropellado — 3 s, calculado para que te dé tiempo a llegar y rematarlo (el cuerpo a cuerpo, para comparar: 0,45 s) |
| `estampida.matalAturdido` | Si una SEGUNDA estampida mata al que ya está caído (las reses de una misma manada no, es un solo evento) |
| `TRAIN_TYPES.<id>.estampida` (`data/train.js`) | Si los vagones de ganado de ese tren traen tranqueras. Sin ese campo, son pasillo de paso |
| `caballo.maxAdelanto` | Red de seguridad sin uso activo (el aguante ya es el límite real — ver abajo) |
| `HORSES.<id>.sprintSpeed` | **Velocidad de ese caballo**: qué tan rápido se adelanta galopando y qué tan rápido alcanza el tren |
| `horse.inicioDetras` | **Cuán atrás del tren arrancás**, o sea cuánto dura la persecución (para todos los caballos) |
| `HORSES.<id>.aguanteMax` / `aguanteGasto` | **Resistencia de ese caballo**: hasta qué enganche le alcanza el aliento — se calibra por caballo, no hay una escala genérica |
| `HORSES.<id>.saltoPreciso` / `saltoTolerancia` | **Equilibrio de ese caballo**: cuánto perdona el salto (enganche y techo) |
| `horse.tiempoAproximacion` | Cuánto dura el galope antes de subir sí o sí (para todos los caballos) |
| `raid.maxCobroAproximacion` | Tope de lo que el galope le come al asalto |
| `doors.health` | Tiros que aguanta una puerta común antes de romperse |
| `doors.closeDelay` | Cuánto tarda una puerta en cerrarse sola |
| `enemy.doorBurstSize` / `doorSpread` / `doorFireCooldown` | La ráfaga a ciegas de un guardia a través de una puerta cerrada |
| `prision.umbralHorca` | **A partir de qué recompensa te cuelgan** (no se puede pagar) |
| `prision.avisoCerca` | Desde qué fracción del umbral el sheriff pasa de informar a advertir |
| `techo.ancho` | Qué tan angosta es la franja pisable del techo |
| `techo.obstaculoCada` / `obstaculoVel` | Cada cuánto viene un cartel y qué tan rápido te barre. **Los dos números que deciden si el techo es jugable** |
| `techo.saltoDuracion` / `saltoBoost` | Tu salto arriba: cuánto dura y cuánto avanza. Si no se cruza el hueco entre vagones, es acá |
| `techo.levantarse` | Cuánto tardás en levantarte tras comerte un cartel |
| `techo.bajarAlcance` / `bajarHold` | Desde qué distancia del borde podés descolgarte, y cuánto hay que mantener `[E]` |
| `enemy.techoBurstSize` / `techoSpread` / `techoFireCooldown` | La ráfaga a ciegas de un guardia hacia arriba, a través del techo |
| `APROXIMACION.barraVelocidad` / `barraVerde` / `barraAmarillo` (`data/horse.js`) | La barra del salto al techo: qué tan rápido va el puntero y qué tan anchas son las zonas |

### El mapa se dibuja con letras

```
#  pared                      .  suelo libre
S  asiento (cobertura)        +  pasarela del enganche (aire libre)
C  carga, mesa o corral       X  el vacío: fuera del tren
W  VENTANILLA                 E  salida (solo en la plataforma trasera)
H  media pared / baranda
```

`#`, `S` y `C` frenan las tres cosas. **`W` y `H` frenan el paso pero NO la
vista ni las balas**: son por donde te dispara la ley desde afuera, y por donde
vos le podés contestar.

Las tres propiedades (`solid`, `blocksSight`, `blocksBullets`) están separadas
en `world/tilemap.js`. Eso es lo que permitió meter la ventanilla sin tocar el
sistema de combate.

**Cada vagón mide 40 columnas por 10 filas, siempre**, y las filas 4 y 5 tienen
que empezar y terminar con `+`. Esas son las reglas que permiten engancharlos:
el tren se arma pegando los layouts uno al lado del otro, con un tramo de
enganche en el medio, y queda un solo mapa largo de 266×10 tiles.

En los vagones de pasajeros el pasillo mide **dos baldosas**: entran tres
personas de ancho y ni una más. Las filas de arriba y abajo son pared doble,
así que el interior es de verdad chico.

Entre bloque y bloque de asientos hay un hueco de **dos baldosas de ancho y dos
de fondo**, catorce en total. Son la única forma de salirse del pasillo y son
callejones sin salida: sirven para cubrirse y para romper la línea de visión de
alguien que viene por el pasillo, pero no para avanzar. **El fondo de dos
baldosas es lo que los hace servir**: metido hasta el fondo, el que camina por
el pasillo solo te ve cuando pasa justo por delante de tu hueco.

Si te equivocás en el largo de una fila, el juego te avisa en la consola (`F12`)
diciendo cuál falla. Y si ponés un guardia, un pasajero o una bolsa encima de
una pared, también te avisa.

### Por qué el tren es UN mapa largo y no siete mapas

Es la decisión técnica más importante de esta fase. La visión, la línea de
tiro, la cobertura, las balas, la IA y la cámara ya sabían trabajar sobre "un
mapa". Al hacer que el tren sea un mapa largo, **todo eso siguió funcionando
sin tocar una línea**, y encima los guardias del vagón de al lado existen de
verdad: te oyen, te pueden ver por el enganche y pueden venir caminando.

El costo es que hay ~2700 tiles y 13 guardias. Se resuelve dibujando solo las
columnas que entran en pantalla (91% menos trabajo) y no actualizando a los
guardias que están patrullando a más de 700 px. Los que ya te vieron se
actualizan siempre, a cualquier distancia, para que te puedan perseguir de un
vagón a otro.

### Cómo hacen los guardias para cruzar el tren

Con `engine/pathfind.js`. Antes un guardia caminaba **derecho** hacia vos, y
alcanzaba porque estaban siempre en el mismo vagón. Ahora uno del vagón 4 tiene
que llegar al 1: salir de su fila, encontrar el pasillo, cruzar dos enganches y
meterse por la puerta correcta. Caminar derecho contra eso es quedarse trabado
contra un asiento para siempre.

El buscador de rutas es una búsqueda en anchura sobre la grilla de tiles, y solo
se usa cuando el objetivo está a más de 150 px: para tres pasos sería tonto y se
vería robótico. Medido con ocho guardias persiguiendo a la vez: 0,085 ms por
cuadro, sobre un presupuesto de 16,7.

---

## Mapa del proyecto

```
src/
  engine/    piezas genéricas que no saben nada de western
             (bucle, canvas, teclado, colisiones, cámara, eventos, azar, audio)
  scenes/    las pantallas: campamento (camp), pueblo (town), interiores
             (interior), mapa de rutas (mapa), galope (ride), asalto (raid),
             resultados y cárcel
  entities/  jugador, guardia, pasajero, bala, botín
  systems/   IA, combate, cobertura, alarma
  world/     el tren, los vagones y la grilla de tiles
  ui/        el HUD (es HTML, no dibujo en canvas)
  state/     gameState: TODO lo que sobrevive a un asalto
  data/      el contenido: números, armas, vagones, composición del tren
  text/      los textos en español, todos juntos
```

Dos reglas que sostienen la arquitectura:

1. **`engine/` no importa nada de las carpetas de arriba.** Es reutilizable.
2. **El contenido va en `data/`, no en el código.** Agregar un vagón o un arma
   nunca debería obligarte a tocar un sistema.

El audio está sintetizado con osciladores: no hay ni un archivo de sonido. Es
provisorio a propósito. Cuando el juego funcione se reemplaza cada efecto por
un sample real sin tocar nada más.

### Sacarle una foto a la pantalla (`foto.ps1`)

Doble clic en **`foto.ps1`** y después, desde la consola del navegador:

```js
fetch('http://localhost:8099/loquesea', { method: 'POST',
  headers: { 'Content-Type': 'text/plain' },
  body: document.getElementById('game').toDataURL('image/png') })
```

Queda `loquesea.png` en la carpeta del juego. Sirve para mirar un detalle
con calma (recortándolo y agrandándolo antes de mandarlo se ve píxel por
píxel) y sobre todo para poder revisar el dibujo cuando el juego se está
manejando desde una consola y la ventana no está componiendo cuadros. No
toca nada del juego: se puede borrar.

### Depurar desde la consola (`F12`)

```js
FORAJIDO.state          // el estado de la partida
FORAJIDO.config         // todos los números, editables en vivo
FORAJIDO.loop           // el bucle: .stop() congela el mundo, .start() lo suelta
FORAJIDO.services.raid  // el asalto en curso: player, enemies, passengers, loot
FORAJIDO.services.train // el tren: wagons, map, exitZone, caballoEn, wagonAt(x)
FORAJIDO.services.ride  // el galope: x, aguante, reloj, plataformas, alcanceMaximo
FORAJIDO.services.camp  // el campamento: x, y, sentado, cerca, objetos, mensaje
FORAJIDO.services.town  // el pueblo: x, y, cerca, mensaje, gente, edificios
FORAJIDO.services.mapa  // el mapa: encima (la vía señalada), rutas, conTren
FORAJIDO.services.interior // el local en el que estás: id, x, y, cerca, puntos,
                           // y dialogo/opcion si te está hablando un vendedor
FORAJIDO.services.tienda   // la vidriera: id, items, item, datos, tuyo, precio

// Congelar el mundo para poder MIRAR algo con calma. Sin esto, entre dos
// llamadas a la consola el juego avanza solo y la foto no muestra lo que dejaste:
FORAJIDO.loop.stop()
FORAJIDO.services.scenes.update(1/60); FORAJIDO.services.input.endFrame()  // un cuadro
FORAJIDO.services.scenes.render(FORAJIDO.services.renderer)                // y dibujalo
FORAJIDO.loop.start()

// Cambiar la hora a mano (normalmente se cambia durmiendo en la carpa):
FORAJIDO.state.esDeDia = true

// De qué está hecho el tren de esta partida:
FORAJIDO.services.train.wagons.map(w => w.short)

// Saltear la pantalla de abordaje y entrar por donde quieras:
FORAJIDO.services.scenes.goTo('raid', { caballoEn: 3 })

// Para probar algo en el fondo del tren hay que destrabar el tope del caballo,
// que normalmente llega hasta el 3:
FORAJIDO.config.caballo.maxAdelanto = 6
FORAJIDO.services.scenes.goTo('raid', { caballoEn: 6 })
```

---

## El sonido

**No hay ni un archivo de audio.** Todo se genera con osciladores y ruido
filtrado (`src/engine/audio.js`): cuesta cero y se cambia moviendo un número.
Cuando el juego funcione, cada función se reemplaza por un sample sin tocar
nada más.

Hay dos clases de sonido y se manejan distinto:

- **Efectos** — un disparo, un golpe, un trueno. Se piden por nombre
  (`audio.play('explosion')`) y se apagan solos.
- **Capas de fondo** — el traqueteo del tren, la lluvia, el viento, el fuego.
  Tienen nombre y **volumen que se mueve en vivo** (`audio.ambiente`,
  `audio.volumen`). Es lo que permite que la lluvia cambie al salir del vagón
  en vez de prenderse y apagarse de golpe.

### Y hay música: una criolla y una armónica

- La **guitarra criolla** puntea un arpegio suave que **no para**: es la base, y
  es lo que hace que esto sea música y no ruiditos sueltos. Va sobre cuatro
  acordes de La menor (Am, F, G, Am) que dan la vuelta cada catorce segundos.
- La **armónica** pasa por arriba con frases de tres a cinco notas cada diez o
  veinte segundos, **y nunca toca la misma dos veces**: se sortean.
- Las notas salen de una **escala pentatónica menor**, que además de sonar a
  desierto tiene una propiedad práctica: no tiene notas que suenen mal juntas.
  Por eso los dos instrumentos pueden tocar sueltos, sin coordinarse, y no hay
  forma de que choquen.

**Es música de FONDO, y eso manda sobre todo lo demás:** la criolla tiene ataque
blando, nada entra de golpe, el pulso es lento y ninguna frase termina en un
acento. Nada acá tiene que poder hacerte levantar la vista.

> El acompañamiento se repite y la melodía no, y es a propósito: de lo que uno
> se cansa es de una melodía repetida, nunca de un punteo suave.

**Sólo suena en el campamento y en el pueblo** — los dos lugares donde no hay
nadie apuntándote. En el asalto y en el galope no hay música a propósito: ahí
el sonido es información, y una melodía encima taparía justo lo que hay que oír.

**Y el viento respira.** Ruido filtrado a volumen constante no suena a aire:
suena a estática, a disco rayado. Lo que hace que el oído lea "viento" no es el
filtro sino que **varíe** — así que las capas de viento van moduladas por dos
osciladores lentos de períodos que no encajan (6,5 y 10,5 segundos), sobre el
volumen **y** sobre el filtro: una ráfaga real no es lo mismo más fuerte,
además se abre. Y entre ráfaga y ráfaga casi no queda nada, así que el viento
nunca es un fondo permanente.

**Cada lugar suena a lo suyo**, y el fondo dice cosas que no están escritas:

| Dónde | Qué se oye |
|---|---|
| **El campamento** | El desierto, y **la fogata sólo de noche** — porque de día está apagada, que es el reloj del juego |
| **El pueblo** | La calle. De noche, más callada |
| **El mapa** | Casi nada: es un papel que mirás en tu campamento, no un lugar |
| **El galope** | El viento, y **las zancadas** — un "tucu-TÚN" de tres pisadas y después silencio, no un pulso parejo: un cuadrúpedo no pisa a intervalos iguales. El ritmo sigue a lo que corre el caballo, y cada pisada lleva un "toc" y el soplido de la arena |
| **El asalto** | El traqueteo y el clac-clac de las juntas de la vía |

## Lo que todavía NO existe (a propósito)

Arte, sonido grabado, historia, fama, compañeros y guardado. (`recompensa` ya
se mueve — ver más abajo — pero todavía no hace nada: nadie la gasta ni la usa
para nada, y los mini jefes que iba a destrabar siguen sin construirse. La
plata SÍ se gasta ya, en el establo y la armería.)

## Dónde estamos en la fase 2

| Paso | Qué es | Estado |
|---|---|---|
| **A** | El tren de seis vagones y la retirada al furgón de cola | hecho |
| **A+** | El caballo se elige: una sola salida, y la elegís vos | hecho |
| **B** | Ventanillas y la ley cabalgando a la par, disparando adentro | hecho y jugado |
| **C** | Abordaje de verdad | hecho y jugado (por enganche **y por el techo**) |
| **D** | **Aproximación a caballo** | hecho y jugado |

El **A+** salió del feedback jugando: retirarse temprano ganaba siempre. Midiendo
apareció el motivo — **meterse adelante costaba casi el doble que volver** — y
la respuesta fue mover la salida en vez de tocar el botín.

El **C+D** reemplazó la pantalla de abordaje por el galope. El abordaje **por el
techo** quedó pendiente a propósito: obliga a inventar un segundo nivel del mapa,
y no tiene sentido pagarlo antes de haber jugado el galope. Ya se jugó, el diseño
del techo se cerró discutiendo, y esta vuelta se construyó (ver NOTAS-DISENO.md
para el detalle y lo que quedó verificado a ciegas, sin poder jugarlo todavía).

Van en ese orden por **valor de juego**, no por orden narrativo. El caballo va
último porque es el más caro de construir y el que menos importa si el interior
del tren no funciona.

**La fase 2 se dio por cerrada en su objetivo central.** Jugando con los cinco
pasos completos, la pregunta que abrió toda la fase —*¿un vagón más, o me
bajo?*— tiene respuesta: la duda aparece mirando el reloj, un jugador mejor
avanza más y uno peor se queda atrás, y el galope se sigue sintiendo con
sentido. Ver "EL ⚠" más abajo para el detalle.

**Y con el abordaje por el techo jugado y confirmado, la fase 2 está
completa: los cinco pasos, hechos y jugados.** El techo se midió a propósito
contra el pasillo para ver si un camino paralelo rompía el equilibrio, y no
lo rompe: tarda lo mismo, pero despierta la mitad del tren y te cuesta una
vida mucho más impredecible. Es otra forma de riesgo, no un atajo.

Lo que queda anotado para más adelante (nada de esto bloquea): los mini
jefes, las armas que faltan y el botín demasiado concentrado en dos vagones.

## Y la fase 3 ya arrancó: el campamento

Con la fase 2 cerrada, el agujero grande dejó de ser el asalto y pasó a ser
**que no había ninguna razón para subirse a un segundo tren**: la plata y la
recompensa se acumulaban sin destino, y cada asalto arrancaba idéntico.

El **campamento** es la primera pieza que arregla eso (ver NOTAS-DISENO), y el
**pueblo** es la segunda. Los dos están construidos y jugables, con todo lo que
debería ser interactivo respondiendo, pero **todavía sin transacciones**: se
construyen primero los lugares y después se les cuelgan las tiendas. Al revés
—hacer la tienda y después buscarle dónde ponerla— es como se termina con un
menú disfrazado de lugar.

El **mapa de rutas** es la tercera, y ya está: elegís qué tren tomar señalando
la vía con el cursor. Con eso el ciclo quedó completo de punta a punta —
**campamento → mapa → galope → asalto → resultados → campamento**.

La cuarta es **la tienda**: el armero y el caballerizo te preguntan qué querés,
ahí se va a ver la mercadería de cerca (ver arriba), y **ya se puede
comprar** — `[E]` cobra y equipa en el mismo gesto.

**Y ya hay tres tipos de tren y dos dificultades activas** (ver "Los tres tipos
de tren" y "La escolta", más arriba). No los sortea el cursor: los lleva puestos
cada tren mientras da vueltas por su circuito, y los va cambiando en sus paradas
y al cerrar la vuelta.

**En el campo, el tiroteo tiene su ritmo**: recargas bala por bala apretando
[R] (cada arma tarda distinto: el Colt es el más lento, el Smith el más rápido),
la mira se agranda con cada tiro y vuelve a su tamaño cuando el arma está lista,
y te deslizas por el borde de las piedras en vez de quedarte clavado. La
dinamita ([Q], clic derecho) rompe carpas, barriles, cajas y carretas.

**Hay bandidos en el campo**: los contrabandistas de las Lomas y los salteadores
del Malpaís. Se les puede llegar con sigilo, como a los guardias del tren
(agachado no te oyen; de espaldas no te ven), y a pie **[SHIFT]** te pega a una
piedra, caja, barril, carpa o carreta: clic derecho para asomarte y tirar. Si te
pega alguien que no se ve, una flecha roja en el borde dice de dónde. A pie,
**[H]** le silba al caballo: si está a menos de 230 m, viene solo. En las Lomas del Oeste
acampan **cazadores de cueros**: te pagan los cueros mejor que el almacén y te
marcan en el mapa dónde vieron caza ese día.

Lo que sigue: que el caballo comprado perdone también el salto al techo (hoy
`saltoPreciso` lo lee el galope pero la barra del techo usa una constante
aparte).

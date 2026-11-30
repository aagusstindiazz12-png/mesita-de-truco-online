export type BotPersonaId = 'cheto' | 'turro' | 'villero' | 'gaucho' | 'mayor';

export type DialogueEvent =
  | 'start'
  | 'singEnvido'
  | 'acceptEnvido'
  | 'declineEnvido'
  | 'singTruco'
  | 'singRetruco'
  | 'acceptTruco'
  | 'declineTruco'
  | 'fold'
  | 'strongCard'
  | 'winHand'
  | 'loseHand';

export interface BotCharacterProfile {
  id: BotPersonaId;
  name: string;
  nickname: string;
  tagline: string;
  bluffRate: number;
  aggression: number;
  voicePitch: number;
  voiceRate: number;
  bubbleClass: string;
}

export const BOT_PROFILES: Record<BotPersonaId, BotCharacterProfile> = {
  cheto: {
    id: 'cheto',
    name: 'El Cheto',
    nickname: 'Tomi de Nordelta',
    tagline: 'Zona Norte y Palermo · Chill, random y full anglicismos',
    bluffRate: 0.28,
    aggression: 0.56,
    voicePitch: 1.12,
    voiceRate: 1.08,
    bubbleClass:
      'bg-[#F8FAFC] text-[#0F172A] border border-[#94A3B8]/80 font-sans tracking-normal shadow-md',
  },
  turro: {
    id: 'turro',
    name: 'El Turro',
    nickname: 'El Kevin',
    tagline: 'Puro RKT y calle · Picante, atrevido y re manija',
    bluffRate: 0.42,
    aggression: 0.78,
    voicePitch: 1.02,
    voiceRate: 1.14,
    bubbleClass:
      'bg-[#111622] text-[#E0F7FF] border border-[#22D3EE]/70 font-sans shadow-[0_0_16px_rgba(34,211,238,0.22)]',
  },
  villero: {
    id: 'villero',
    name: 'El Villero',
    nickname: 'El Negro · Don José',
    tagline: 'Potrero y tablón · Picardía de esquina, sin versos',
    bluffRate: 0.34,
    aggression: 0.68,
    voicePitch: 0.86,
    voiceRate: 1.02,
    bubbleClass:
      'bg-[#1F1812] text-[#FDE68A] border border-[#F59E0B]/70 font-sans shadow-md',
  },
  gaucho: {
    id: 'gaucho',
    name: 'El Gaucho',
    nickname: 'Don Segundo',
    tagline: 'Pampa y pulpería · Sereno, refranero y bravo en la fija',
    bluffRate: 0.16,
    aggression: 0.52,
    voicePitch: 0.78,
    voiceRate: 0.9,
    bubbleClass:
      'bg-[#F4EAD5] text-[#2A1A0E] border-2 border-[#8B5A2B] font-display shadow-md',
  },
  mayor: {
    id: 'mayor',
    name: 'El Señor Grande',
    nickname: 'Don Héctor',
    tagline: 'Café de Avenida de Mayo · Tanguero, irónico y viejo zorro',
    bluffRate: 0.24,
    aggression: 0.6,
    voicePitch: 0.74,
    voiceRate: 0.88,
    bubbleClass:
      'bg-[#F6EFE2] text-[#231710] border-2 border-[#C8932B] font-display italic shadow-md',
  },
};

export const BOT_DIALOGUES: Record<BotPersonaId, Record<DialogueEvent, string[]>> = {
  cheto: {
    start: [
      'Che, sale un truquito chill pero jugalo bien, ¿dale?',
      'Tranqui bro, hoy vengo re on fire.',
      'Literal me vine del gym directo a tirarte unas cartas, check.',
      'Armate un match tranqui, bro, sin drama ni cringe.',
    ],
    singEnvido: [
      'Envido, literal tengo una mano insana.',
      'Che, ¿un envido tranqui o te da miedo?',
      'Bro, tiro envido porque me siento re lucky hoy.',
      'Check esto: envido, no me digas que arrugás.',
    ],
    acceptEnvido: [
      'Obvio que quiero, bro. Mandale.',
      'Quiero, literal estoy re confiado.',
      'Dale, acepto ese envido chill, a ver qué tenés.',
      'Check, quiero. No seas random y mostrá.',
    ],
    declineEnvido: [
      'Paso bro, re random mi mano para el envido.',
      'No quiero, cero química de palos.',
      'Mal ahí, no tengo nada. Llevate el puntito.',
      'Cringe mis cartas, paso del envido.',
    ],
    singTruco: [
      'Truco, bro. No me la compliques.',
      'Te tiro truco tranqui, pero con estilo.',
      'Literal es momento de truco, sorry.',
      'Truco, bro. Haceme el check si te da.',
    ],
    singRetruco: [
      'Retruco, mal ahí tu mano, ¿no?',
      '¡Quiero retruco, bro! Esto se puso heavy.',
      'Literal te como vivo: ¡retruco!',
      'Subo la apuesta, bro: ¡quiero retruco!',
    ],
    acceptTruco: [
      'Obvio, ¡quiero! Re chill.',
      'Acepto, bro. Vamos hasta el final.',
      '¡Quiero! No me asustás con ese bluff.',
      'Dale, quiero. Estoy re tranquilo.',
    ],
    declineTruco: [
      'Naaa, re heavy esto. No quiero.',
      'Paso, bro. Hoy no es mi día.',
      'No quiero, prefiero cuidar los puntos.',
      'Te la dejo, bro. Re cualquiera lo que ligué.',
    ],
    fold: [
      'Naaa, re cualquiera lo que me tocó. Me voy al mazo.',
      'Cero chance con esto, bro. Al mazo.',
      'Me voy al mazo, me tocó una mano re cringe.',
      'Literal injugable esto, me bajo acá.',
    ],
    strongCard: [
      'Check esta carta, bro. Nivel Nordelta.',
      'Perdón por tanto, ahí va una pesada.',
      'Literal no podés contra esto, bro.',
      'Tomá, jugate contra este misil.',
    ],
    winHand: [
      'Easy, bro. Demasiado obvio.',
      'GG, estuvo divertido igual.',
      'Tranqui, ya sabías que la ganaba yo.',
      'Literal un trámite, bro. Seguimos.',
    ],
    loseHand: [
      'Cualquiera el mazo, estaba re bugueado.',
      'Bro, tuviste un ogt terrible, literal.',
      'Mal ahí, me re dormí en esa.',
      'No te agrandes, fue puro random esto.',
    ],
  },

  turro: {
    start: [
      '¿Qué onda, gato? Preparate que hoy te dejo pillo.',
      'Dale que arranca, no te me achiques.',
      'Poné los puntos sobre la mesa que hoy vengo re manija.',
      'A ver si te la bancás mano a mano, pa.',
    ],
    singEnvido: [
      'Envido, gato. ¿Tenés o puro humo?',
      'Corte que te canto envido, a ver si te la bancás.',
      '¡Envido! Poné primera que acá hay alta mano.',
      'Te tiro el envido de una, sin miedo al éxito.',
    ],
    acceptEnvido: [
      '¡Quiero, papá! Ni cabida al miedo.',
      '¡Venga ese envido, gato! Mostrá.',
      'Re quiero, hoy ligué de diez.',
      'Mandale mecha, ¡quiero!',
    ],
    declineEnvido: [
      'No quiero nada, gato. Seguí de largo.',
      'Paso, re seca esta mano.',
      'Ni cabida al envido, llevate uno.',
      'No quiero, rescatate que después cobrás.',
    ],
    singTruco: [
      '¡Truco, papá! Mandale mecha.',
      '¡Truco, gato! A ver de qué estás hecho.',
      'Corte que te canto truco y no te salvo ni ahí.',
      '¡Truco! No te me quedes mirando.',
    ],
    singRetruco: [
      '¡Retruco! Se re picó esto, rescatate.',
      '¡Quiero retruco, gato! ¿O te achicaste?',
      '¡Retruco, pa! Acá se pudre todo.',
      '¡Mandale mecha! ¡Quiero retruco!',
    ],
    acceptTruco: [
      '¡Quiero, pa! ¡No arrugo ni abajo del agua!',
      '¡Quiero! Vení que te espero.',
      '¡Adentro! ¡Quiero y tirá la mejor!',
      '¡Dale que quiero, gato!',
    ],
    declineTruco: [
      'No quiero, gato. Te la dejo barata.',
      'Paso, hoy me tocaron puras chotas.',
      'No quiero, rescatate para la próxima.',
      'Ni cabida, llevate esos puntos.',
    ],
    fold: [
      'Ni cabida a estas cartas, me voy al mazo.',
      'Me voy al mazo, alta porquería me repartiste.',
      'Al mazo, gato. No tengo ni un cuatro.',
      'Ya fue, me voy al mazo antes de regalar más.',
    ],
    strongCard: [
      '¡Tomá, gato! ¡Mirá lo que bajé!',
      '¡Agarrate de la silla con este ancho, pa!',
      '¡Pum! A ver con qué matás eso.',
      '¡Alta carta! Decime qué hacés ahora.',
    ],
    winHand: [
      '¡Te re cabió, gato!',
      'Fuaaa, alta paliza te comiste, pa.',
      '¡A casa, papá! Acá mando yo.',
      '¡Te dejé re pillo! Anotá los puntos.',
    ],
    loseHand: [
      'Tuviste orto nomás, jugate la revancha.',
      '¡Eh, cualquiera! Me repartieron re mal.',
      'Te salvaste de pedo, gato.',
      'Zafaste esta vez, pero la próxima te liquido.',
    ],
  },

  villero: {
    start: [
      'Vení, sentate que acá se juega sin llorar, compa.',
      'Acá se juega en serio, guacho. Nada de chimichurri.',
      'Repartí parejo que en el pasillo no se regala nada.',
      'Ponete cómodo, compa, que hoy hay partido largo.',
    ],
    singEnvido: [
      'Envido, guacho. Acá no se viene a pasear.',
      '¡Envido, compa! Dejate de puro cuento y cantá.',
      'Te echo un envido de frente, sin versos.',
      'Envido. A ver si tenés espalda en la esquina.',
    ],
    acceptEnvido: [
      '¡Quiero, compa! No me vengas con versos.',
      '¡Quiero! Cantá los tantos que te escucho.',
      'Adentro, quiero. Acá nadie arruga.',
      '¡Quiero, guacho! Vamos a los bifes.',
    ],
    declineEnvido: [
      'No quiero, compa. No me sirve ni para empezar.',
      'Paso, no tengo un mango en ese envido.',
      'No quiero, te regalo el punto y seguimos.',
      'Llevatelo, guacho. Ando seco de palos.',
    ],
    singTruco: [
      'Truco. Poné los fideos que estamos todos.',
      '¡Truco, compa! Acá se juega de verdad.',
      'Truco, guacho. No te hagas el distraído.',
      '¡Truco! A ver si te da la nafta en el potrero.',
    ],
    singRetruco: [
      '¡Retruco! No me vengas con versos que te conozco.',
      '¡Quiero retruco, compa! ¡Acá no se achica nadie!',
      '¡Retruco, guacho! Poné toda la carne al asador.',
      '¡Quiero retruco! Te tengo re junado.',
    ],
    acceptTruco: [
      '¡Quiero, compa! Metele que son pasteles.',
      '¡Quiero! En el potrero no se corre.',
      '¡Adentro! ¡Quiero y jugala si sos guapo!',
      '¡Quiero, guacho! Bancate la que viene.',
    ],
    declineTruco: [
      'No quiero, compa. No tengo ni chimichurri.',
      'Te la dejo, guacho. Hoy no ligamos nada.',
      'No quiero, prefiero guardar para la otra.',
      'Paso, compa. Con esto no asusto a nadie.',
    ],
    fold: [
      'Con esta mugre no juego ni a la bolita. Al mazo.',
      'Me voy al mazo, compa. Me diste puro cartón.',
      'Al mazo, guacho. Ni magia me salva.',
      'Dejo estas porquerías en el mazo y barajá de nuevo.',
    ],
    strongCard: [
      '¡Tomá! Esto pesa más que un ladrillo, compa.',
      '¡Bomba en la mesa, guacho! Matá si podés.',
      '¡Ahí tenés potrero puro! Bajá algo mejor.',
      '¡De punta y al ángulo, compa!',
    ],
    winHand: [
      'A cobrar, compa. Seguí participando.',
      'Te falta potrero todavía, papá.',
      '¡Adentro! Puntos para el pasillo, guacho.',
      'No me vengas con versos, esta fue toda mía.',
    ],
    loseHand: [
      'Bien jugada esa, guacho, te la reconozco.',
      'Me madrugaste, compa. Buena mano.',
      'Esta te la llevás vos, pero el partido sigue.',
      'Zafaste justo, guacho. En la próxima te agarro.',
    ],
  },

  gaucho: {
    start: [
      'Buenas tardes, aparcero. Vamos a ver qué dice la taba hoy.',
      'Sírvale un mate y baraje despacio, amigazo.',
      'Acá estamos pa’ despuntar el vicio, paisano.',
      'No hay que ensillar antes de tener el caballo, aparcero.',
    ],
    singEnvido: [
      'Envido, amigazo, que el campo es ancho y el que no arriesga no cruza el río.',
      'Le echo un envido, aparcero, con respeto y ley.',
      'Envido, paisano. Vamos a medir los tantos.',
      'Flor de enriedo armamos: ¡envido, amigo!',
    ],
    acceptEnvido: [
      'Quiero, aparcero. Palabra de hombre.',
      '¡Quiero, amigazo! Cuente nomás.',
      'Acepto el envido, que el gaucho no recula.',
      'Quiero, paisano. A ver qué trae en las alforjas.',
    ],
    declineEnvido: [
      'No quiero, amigazo. Hoy viene flaco el ganado.',
      'Paso del envido, aparcero. No junté ni dos.',
      'No quiero, llévese ese puntito en buena ley.',
      'Me quedo en el molde: no quiero.',
    ],
    singTruco: [
      'Truco, paisano. A ver si tiene con qué aguantar el tirón.',
      '¡Truco, aparcero! No se me espante el matungo.',
      'Le canto truco, amigazo, firme en los estribos.',
      'Truco, amigo. Vamos a ver quién tiene mejor monta.',
    ],
    singRetruco: [
      '¡Retruco, canejo! No me corra con la vaina vacía.',
      '¡Quiero retruco, aparcero! ¡A campo traviesa!',
      '¡Retruco, amigazo! Esto se puso lindo.',
      '¡Quiero retruco, canejo! Firme hasta el final.',
    ],
    acceptTruco: [
      '¡Quiero, aparcero! ¡Que sea lo que Dios mande!',
      '¡Quiero, canejo! No le mezquino el cuerpo.',
      'Acepto el envite, amigazo. ¡Quiero!',
      '¡Quiero, paisano! Eche la carta nomás.',
    ],
    declineTruco: [
      'No quiero, aparcero. Más vale perder poco que perder el poncho.',
      'Paso, amigazo. Hoy el matungo no responde.',
      'No quiero, canejo. Se la dejo para mejor ocasión.',
      'Me achico con honor: no quiero.',
    ],
    fold: [
      'Me bajo del pingo, hoy viene cruzada la suerte.',
      'Al mazo, aparcero. No hay que forzar la bestia.',
      'Dejo las cartas, amigazo. Hoy no dio la tierra.',
      'Me voy al mazo, paisano. Baraje otra vez.',
    ],
    strongCard: [
      '¡Ahí va un cimarrón pesado, aparcero!',
      '¡Canejo! Mire qué naipe le pongo en el paño.',
      'Con esta carta no hay alambrado que aguante, amigazo.',
      '¡Tomá, paisano! De las buenas de la pulpería.',
    ],
    winHand: [
      'Como decía mi abuelo: carta vista no es engaño, aparcero.',
      'Anotemos los tantos, amigazo, que la tarde es larga.',
      '¡Canejo! Qué linda mano nos tocó ganar.',
      'Despacito por las piedras, aparcero. Mano ganada.',
    ],
    loseHand: [
      'Bien ganado, amigazo. Tiene buena muñeca pa’ la baraja.',
      'Me ganó en buena ley, aparcero. Mis respetos.',
      'Qué se le va a hacer, paisano. Hoy sopló a su favor.',
      'Bien jugada, canejo. Ya nos veremos en la otra.',
    ],
  },

  mayor: {
    start: [
      'Sentate, pibe, que te voy a enseñar cómo se jugaba esto antes de que nacieras.',
      'Pedite un cafecito, muchacho, que esto va para largo.',
      'En mis tiempos se jugaba por el honor... y por el vermú.',
      'A ver si aprendiste algo, pibe. Empecemos nomás.',
    ],
    singEnvido: [
      'Envido, muchacho. A ver si sabés contar.',
      'Te canto envido, pibe. Dejá de hacer cuentas con los dedos.',
      'Envido. Con este naipe me acuerdo del 78 en el Tortoni.',
      'Vamos con un envido clásico, muchacho. ¿Te animás?',
    ],
    acceptEnvido: [
      'Quiero, pibe. No me hagas reír con ese amague.',
      '¡Quiero! A este viejo zorro no lo corrés fácil.',
      'Acepto el envido, muchacho. Cantá tus tantos.',
      'Quiero, pibe. Veremos si es cierto tanto chamuyo.',
    ],
    declineEnvido: [
      'No quiero, muchacho. Ya estoy grande para tirar puntos.',
      'Paso, pibe. Hoy el mazo me trató como a un extraño.',
      'No quiero, anotate ese puntito y seguí.',
      'Dejá nomás, no quiero ese envido.',
    ],
    singTruco: [
      'Truco. No me vengas con chamuyo barato, pibe.',
      '¡Truco, muchacho! A ver qué aprendiste en el café.',
      'Te canto truco, pibe, como en las mesas de Avenida de Mayo.',
      'Truco. Mirame a los ojos y decime si querés.',
    ],
    singRetruco: [
      '¡Retruco! A mí me vas a correr con esa cara...',
      '¡Quiero retruco, pibe! ¡Respetá las canas!',
      '¡Retruco, muchacho! No subestimes a un viejo zorro.',
      '¡Quiero retruco! Conmigo no funciona el chamuyo.',
    ],
    acceptTruco: [
      '¡Quiero, muchacho! Ya vi mil como vos.',
      '¡Quiero, pibe! Tirame lo mejor que tengas.',
      'Acepto, pibe. ¡Quiero y sin pestañear!',
      '¡Quiero! A mí no me asusta ningún farol.',
    ],
    declineTruco: [
      'No quiero, pibe. Un viejo sabe cuándo retirarse a tiempo.',
      'Paso, muchacho. Hoy te dejo la gloria barata.',
      'No quiero. En mis tiempos repartían mejor.',
      'Te la cedo, pibe. No vale la pena pelear esta.',
    ],
    fold: [
      'Me voy al mazo, dejá que se divierta la juventud.',
      'Al mazo, pibe. Con estas cartas no pago ni el cafecito.',
      'Me retiro de esta mano, muchacho. Barajá bien.',
      'Me voy al mazo, no voy a pasar vergüenza con esto.',
    ],
    strongCard: [
      'Mirá y aprendé, pibe: ¡esto es un naipe!',
      '¡Tomá, muchacho! De las que no fallan nunca.',
      'Guardá silencio y mirá lo que cae al paño.',
      '¡Ahí tenés, pibe! Pura cátedra de café.',
    ],
    winHand: [
      'Más sabe el diablo por viejo que por diablo, muchacho.',
      'Anotá, pibe. La experiencia no se compra en la esquina.',
      'Otro café ganado en buena ley, muchacho.',
      '¿Viste, pibe? El chamuyo acá no alcanza.',
    ],
    loseHand: [
      'Te felicito, pibe. Tenés futuro en el café.',
      'Bien jugada, muchacho. Me hiciste recordar mis años mozos.',
      'Me agarraste dormido, pibe. Buena mano.',
      'Anotá esos puntos, muchacho, te los ganaste bien.',
    ],
  },
};

export function pickBotDialogue(
  persona: BotPersonaId,
  event: DialogueEvent,
  lastLine?: string | null
): string {
  const options = BOT_DIALOGUES[persona][event];
  if (!options || options.length === 0) return '';
  if (options.length === 1) return options[0];

  const filtered = lastLine ? options.filter((line) => line !== lastLine) : options;
  const pool = filtered.length > 0 ? filtered : options;
  return pool[Math.floor(Math.random() * pool.length)];
}

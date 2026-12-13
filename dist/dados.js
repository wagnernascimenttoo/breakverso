'use strict';
/* =========================================================
   Conteúdo do BreakVerso. Edite aqui para criar cenas, palavras, frases e eventos novos.
   Índice: BV.scenes (cenas em inglês) · BV.glossary · BV.phrases · BV.callTopics · BV.exercises
           BV.es (tudo em espanhol) · BV.events e BV.eventPhrases (Agenda) · BV.config (técnico)
   ========================================================= */
/* Cenas da aba Conversar.
   Em cada etapa da cena:
   fill   = frase com lacuna (use ___ uma vez)
   full   = a mesma frase completa (o começo e o fim precisam ser iguais aos de fill)
   ask    = pergunta que a outra pessoa faz em seguida
   model  = um exemplo de resposta para a pergunta */
const BV = {};

BV.scenes = {
  'Cypher na jam': {
    tip: 'Você está numa jam fora do Brasil e quer entrar na roda.',
    turns: [
      {fill:'Can I ___ in?', full:'Can I jump in?', ask:'Yo, nice round! How long have you been breaking?', model:'I have been breaking for six years.'},
      {fill:'Your footwork ___ really clean.', full:'Your footwork is really clean.', ask:'Thanks! Where are you from?', model:'I am from São Paulo, Brazil.'},
      {fill:'Let’s ___ another round!', full:'Let’s go another round!', ask:'What do you like most about this jam?', model:'I love the music and the energy of the cypher.'}
    ]
  },
  'Batalha: inscrição e regras': {
    tip: 'Você chegou ao evento e precisa se inscrever e entender o formato.',
    turns: [
      {fill:'Where ___ I sign up for the battle?', full:'Where do I sign up for the battle?', ask:'Are you entering the one-on-one or the two-on-two?', model:'I am entering the one-on-one.'},
      {fill:'What time ___ the prelims start?', full:'What time do the prelims start?', ask:'How many rounds do you want to prepare for the top 16?', model:'I want to prepare two rounds for the top 16.'},
      {fill:'Who ___ the judges today?', full:'Who are the judges today?', ask:'Are you nervous about the battle?', model:'A little, but I am ready to have fun.'}
    ]
  },
  'Depois da batalha': {
    tip: 'A batalha acabou. Hora de cumprimentar, pedir feedback e fazer contato.',
    turns: [
      {fill:'That ___ a great battle!', full:'That was a great battle!', ask:'Thanks! Which of my rounds did you like the most?', model:'I liked your second round. The freeze on the beat was sick.'},
      {fill:'Can I ___ you for some feedback?', full:'Can I ask you for some feedback?', ask:'Sure. What do you want to improve?', model:'I want to improve my musicality and my transitions.'},
      {fill:'Let’s ___ in touch.', full:'Let’s keep in touch.', ask:'Do you have Instagram?', model:'Yes, I do. Follow me and I will follow you back.'}
    ]
  },
  'Conhecer outra crew': {
    tip: 'Você conheceu uma crew estrangeira e quer apresentar a sua.',
    turns: [
      {fill:'I ___ from Brazil.', full:'I am from Brazil.', ask:'Cool! What is your crew called?', model:'My crew is called Raiz Crew.'},
      {fill:'We ___ every Tuesday and Thursday.', full:'We train every Tuesday and Thursday.', ask:'Where do you usually train in Brazil?', model:'We usually train at a community center in my city.'},
      {fill:'Would you like to ___ a session with us?', full:'Would you like to have a session with us?', ask:'Sure! What time does your session start?', model:'It starts at seven p.m.'}
    ]
  },
  'Trocar contatos': {
    tip: 'Instagram, WhatsApp e vídeos: como manter o contato depois do evento.',
    turns: [
      {fill:'What ___ your Instagram?', full:'What is your Instagram?', ask:'It is on my jacket. Do you post your training videos?', model:'Yes, I post clips from training and battles.'},
      {fill:'Can I ___ you in the video?', full:'Can I tag you in the video?', ask:'Of course! Do you use WhatsApp?', model:'Yes. Can I send you a message there?'},
      {fill:'Send me a ___ when you come to Brazil.', full:'Send me a message when you come to Brazil.', ask:'I will! What should I see in your city?', model:'You should come to our weekly session and the jams downtown.'}
    ]
  },
  'Workshop: explicar um movimento': {
    tip: 'Num workshop, você pede e dá instruções sobre um movimento.',
    turns: [
      {fill:'You ___ put your hand here.', full:'You need to put your hand here.', ask:'Got it. Can you show me the next step?', model:'Sure. First kick your leg, then switch your hands.'},
      {fill:'Keep your elbow ___ your hip.', full:'Keep your elbow on your hip.', ask:'Does this freeze hurt your wrist?', model:'A little. I need to warm up my wrists first.'},
      {fill:'Could you ___ it slower, please?', full:'Could you do it slower, please?', ask:'How long did it take you to learn this move?', model:'It took me about three months.'}
    ]
  },
  'Combinar um treino': {
    tip: 'Você quer treinar com alguém que conheceu na viagem.',
    turns: [
      {fill:'Are you ___ to train tomorrow?', full:'Are you free to train tomorrow?', ask:'Yes! Where should we meet?', model:'Let’s meet at the gym near the station.'},
      {fill:'I ___ bring a speaker.', full:'I will bring a speaker.', ask:'Nice. What music do you like for training?', model:'I like old school breakbeats and funk.'},
      {fill:'See you ___ seven.', full:'See you at seven.', ask:'Can I bring a friend from my crew?', model:'Of course! The more, the better.'}
    ]
  },
  'Convidar para evento no Brasil': {
    tip: 'Sua crew está organizando um evento e você quer convidar alguém de fora.',
    turns: [
      {fill:'We ___ organizing a jam in Brazil.', full:'We are organizing a jam in Brazil.', ask:'Nice! When is it?', model:'It is in March, on the fifteenth.'},
      {fill:'Would you like to ___ a judge?', full:'Would you like to be a judge?', ask:'Maybe! Do you cover travel and hotel?', model:'We can cover the hotel, and we are looking for a sponsor for the flight.'},
      {fill:'I ___ send you the details by email.', full:'I will send you the details by email.', ask:'Great. What is the battle format?', model:'It is two-on-two, with a seven to smoke at the end.'}
    ]
  },
  'Aeroporto': {
    tip: 'Você está viajando para competir. Imigração, portão e bagagem.',
    turns: [
      {fill:'Where ___ gate five?', full:'Where is gate five?', ask:'What is the purpose of your visit?', model:'I am here to compete in a breaking event.'},
      {fill:'I ___ staying for one week.', full:'I am staying for one week.', ask:'Where are you staying?', model:'I am staying at a hostel near the venue.'},
      {fill:'Where can I ___ up my bag?', full:'Where can I pick up my bag?', ask:'Do you have anything to declare?', model:'No, just clothes and sneakers.'}
    ]
  },
  'Hotel ou hostel': {
    tip: 'Check-in, Wi-Fi e onde deixar a mala no dia da volta.',
    turns: [
      {fill:'I ___ a reservation.', full:'I have a reservation.', ask:'How many nights are you staying?', model:'Three nights, please.'},
      {fill:'Is there a place to ___ here?', full:'Is there a place to practice here?', ask:'There is a small gym. Do you need anything else?', model:'Yes. What is the Wi-Fi password?'},
      {fill:'Can I ___ my bag here after checkout?', full:'Can I leave my bag here after checkout?', ask:'Sure. What time is your flight?', model:'My flight is at nine p.m.'}
    ]
  },
  'Transporte': {
    tip: 'Chegar ao local do evento de ônibus, metrô ou trem.',
    turns: [
      {fill:'How do I ___ to the venue?', full:'How do I get to the venue?', ask:'Which bus will you take?', model:'I will take bus number twelve.'},
      {fill:'Does this train ___ downtown?', full:'Does this train go downtown?', ask:'Yes, it does. Where are you going?', model:'I am going to a breaking event downtown.'},
      {fill:'How ___ is a ticket?', full:'How much is a ticket?', ask:'Do you want a one-way or a round-trip ticket?', model:'A round-trip ticket, please.'}
    ]
  },
  'Restaurante': {
    tip: 'Comer com a galera depois do evento.',
    turns: [
      {fill:'Can I ___ the menu, please?', full:'Can I have the menu, please?', ask:'What would you like to eat?', model:'I would like a chicken salad, please.'},
      {fill:'I don’t ___ meat.', full:'I don’t eat meat.', ask:'No problem. Anything to drink?', model:'Just water, please.'},
      {fill:'Can we ___ the bill, please?', full:'Can we get the bill, please?', ask:'Are you paying together or separately?', model:'Separately, please.'}
    ]
  }
};

/* [termo em inglês, significado em português, exemplo em inglês] */
BV.glossary = {
  'Fundamentos': [
    ['toprock','dança em pé, a entrada do round','He starts every round with a long toprock.'],
    ['footwork','passos no chão com as mãos apoiadas (também downrock)','Her footwork is fast and clean.'],
    ['power moves','movimentos de giro contínuo e força','Windmills and flares are power moves.'],
    ['freeze','pose congelada que segura o corpo parado','He ended the round with a freeze on the beat.'],
    ['transition','ligação entre um movimento e outro','Work on your transitions from toprock to footwork.'],
    ['set','sequência preparada para um round','I have three sets ready for the battle.'],
    ['combo','combinação de movimentos encadeados','That power combo was crazy.'],
    ['foundation','a base técnica e cultural do breaking','Good foundation makes your style stronger.'],
    ['musicality','dançar de acordo com a música e as batidas','The judges look for musicality.'],
    ['flow','fluidez, dançar sem travar','Your flow is really smooth.'],
    ['on beat / off beat','no tempo / fora do tempo da música','Try to hit the freeze on beat.']
  ],
  'Movimentos': [
    ['six-step','passo básico de footwork em seis tempos','Everyone learns the six-step first.'],
    ['CC','passo de footwork com troca de pernas (CCs)','Do two CCs before the freeze.'],
    ['windmill','giro de costas e peito no chão','She can do ten windmills in a row.'],
    ['flare','giro com as pernas abertas sobre as mãos','Keep your legs straight in the flare.'],
    ['headspin','giro de cabeça','He wears a beanie for headspins.'],
    ['airflare','giro aéreo em diagonal sobre as mãos','Airflares need a lot of practice.'],
    ['baby freeze','freeze básico com o joelho apoiado no cotovelo','The baby freeze is a good first freeze.'],
    ['chair freeze','freeze com o cotovelo na cintura e pernas cruzadas','Keep your elbow on your hip in the chair freeze.'],
    ['air chair','freeze apoiado em uma mão só','Her air chair was super stable.'],
    ['swipe','giro com troca de mãos e pés no ar','He did three swipes into a freeze.'],
    ['kick-out','saída rápida com as pernas esticadas','Finish your footwork with a kick-out.'],
    ['thread','passar a perna por dentro do braço ou da outra perna','Those threads were really creative.']
  ],
  'Batalha': [
    ['battle','batalha','The battle starts at three p.m.'],
    ['cypher','roda de dança','Let’s jump in the cypher.'],
    ['round','vez de dançar na batalha','I have two rounds left.'],
    ['crew','grupo de dançarinos','My crew is from Brazil.'],
    ['judge','jurado','The judges voted for the Brazilian crew.'],
    ['prelims','eliminatórias / seletiva','I passed the prelims!'],
    ['top 16 / bracket','fase de chaves / chaveamento','We made it to the top 16.'],
    ['one-on-one / two-on-two','1 contra 1 / 2 contra 2','I signed up for the one-on-one.'],
    ['seven to smoke','formato em que quem ganha fica até vencer sete','He won the seven to smoke.'],
    ['call-out','desafio direto a alguém','She called him out in the cypher.'],
    ['bite','copiar o movimento de alguém','Don’t bite other people’s moves.'],
    ['burn','resposta forte que “queima” o adversário','That was a big burn!'],
    ['crash','errar e cair durante o movimento','I crashed my power move in the final.'],
    ['MC / host','apresentador do evento','The MC called our names.'],
    ['DJ','quem toca as músicas','The DJ played classic breaks.']
  ],
  'Cena e gírias': [
    ['jam','evento aberto com rodas e batalhas','There is a jam this Saturday.'],
    ['session','treino em grupo','Are you coming to the session tonight?'],
    ['b-boy / b-girl / breaker','dançarino(a) de breaking','She is a b-girl from Recife.'],
    ['breakbeat','trecho de percussão usado para dançar','This breakbeat is a classic.'],
    ['props / respect','reconhecimento, respeito','Big props to the organizers!'],
    ['dope / sick / fire','muito bom, incrível','Your last round was sick!'],
    ['clean','limpo, bem executado','Your footwork is so clean.'],
    ['original','original, com estilo próprio','The judges want original moves.'],
    ['signature move','movimento marca registrada','That spin is his signature move.'],
    ['hit me up','me chama, me procura','Hit me up when you come to Brazil.'],
    ['spot','lugar de treino','Do you know a good spot to train?']
  ]
};

/* Frases de networking: [inglês, português] */
BV.phrases = {
  'Me apresentar': [
    ['Hi, I’m ___, a b-boy from ___, Brazil.','Oi, sou ___, b-boy de ___, Brasil.'],
    ['I’ve been breaking for ___ years.','Danço breaking há ___ anos.'],
    ['My crew is called ___.','Minha crew se chama ___.'],
    ['I’m mostly into footwork and freezes.','Curto mais footwork e freezes.'],
    ['This is my first time here.','É minha primeira vez aqui.']
  ],
  'Elogiar e dar props': [
    ['Your round was sick!','Seu round foi incrível!'],
    ['I really like your style.','Curti muito seu estilo.'],
    ['That freeze was right on the beat.','Aquele freeze caiu certinho na batida.'],
    ['Respect for that set.','Respeito por aquele set.'],
    ['Your musicality is amazing.','Sua musicalidade é demais.']
  ],
  'Pedir dica e feedback': [
    ['Can you give me some feedback on my round?','Pode me dar um feedback sobre meu round?'],
    ['What should I work on?','No que eu devo trabalhar?'],
    ['How do you train your power moves?','Como você treina seus power moves?'],
    ['Can you show me that transition again?','Pode me mostrar aquela transição de novo?'],
    ['Do you teach workshops?','Você dá workshops?']
  ],
  'Trocar contatos': [
    ['What’s your Instagram?','Qual é seu Instagram?'],
    ['Can I follow you?','Posso te seguir?'],
    ['Can I tag you in the video?','Posso te marcar no vídeo?'],
    ['Let’s keep in touch.','Vamos manter contato.'],
    ['Send me a DM anytime.','Me manda uma DM quando quiser.']
  ],
  'Combinar treino': [
    ['Do you know a good spot to train here?','Conhece um bom lugar para treinar aqui?'],
    ['Are you training this week?','Você vai treinar esta semana?'],
    ['Can I join your session?','Posso participar do seu treino?'],
    ['What time do you usually train?','Que horas você costuma treinar?'],
    ['I’ll bring a speaker.','Eu levo uma caixa de som.']
  ],
  'Convidar para o Brasil': [
    ['If you ever come to Brazil, hit me up.','Se um dia vier ao Brasil, me chama.'],
    ['We’re organizing a jam in ___.','Estamos organizando uma jam em ___.'],
    ['Would you like to judge our battle?','Você gostaria de ser jurado da nossa batalha?'],
    ['Would you like to teach a workshop?','Você gostaria de dar um workshop?'],
    ['We can host you.','A gente pode te hospedar.']
  ],
  'Quando não entender': [
    ['Sorry, could you say that again?','Desculpa, pode repetir?'],
    ['Could you speak a bit slower?','Pode falar um pouco mais devagar?'],
    ['What does ___ mean?','O que significa ___?'],
    ['How do you say ___ in English?','Como se diz ___ em inglês?'],
    ['My English isn’t perfect, but I’m learning.','Meu inglês não é perfeito, mas estou aprendendo.']
  ]
};

/* Perguntas para a Sala de prática em dupla */
BV.callTopics = [
  'Introduce yourself: name, city, crew and how long you have been breaking.',
  'Who inspired you to start breaking?',
  'What is your favorite move, and why?',
  'Describe the breaking scene in your city.',
  'What was the best battle you ever watched?',
  'How do you prepare for a battle?',
  'What music do you like to train to?',
  'Which country would you like to visit for an event?',
  'Tell me about your crew.',
  'What do you want to improve this year?',
  'Invite your partner to an event in your city.',
  'Exchange contacts: ask for Instagram and explain how to find you.'
];

/* [frase com ___, resposta certa, outras respostas aceitas...] */
BV.exercises = {
  base: [
    ['She ___ from London. (be)','is'], ['I ___ a reservation. (have)','have'],
    ['___ you practice every day? (do)','do'], ['We ___ to jams on Fridays. (go)','go'],
    ['My crew ___ every Tuesday. (train)','trains'], ['He ___ footwork and freezes. (like)','likes'],
    ['I ___ do airflares yet. (can, negativa)',"can't",'cannot']
  ],
  ongoing: [
    ['They ___ in the cypher now. (be + dance)','are dancing'], ['I ___ for the bus. (be + wait)','am waiting'],
    ['She ___ her windmills. (be + practice)','is practicing','is practising'], ['We ___ a jam in Brazil. (be + organize)','are organizing','are organising'],
    ['The DJ ___ classic breaks. (be + play)','is playing']
  ],
  past: [
    ['Yesterday we ___ to a battle. (go)','went'], ['She ___ a video last week. (make)','made'],
    ['Did you ___ the tickets? (get)','get'], ['I ___ my power move in the final. (crash)','crashed'],
    ['We ___ the top 16 last year. (win)','won'], ['He ___ me some feedback after the battle. (give)','gave']
  ],
  plan: [
    ['I ___ join a workshop tomorrow. (be going to)','am going to',"'m going to"], ['I think she ___ be here soon. (will)','will'],
    ['We ___ enter the two-on-two. (be going to)','are going to',"'re going to"], ['I ___ send you the details. (will)','will']
  ],
  experience: [
    ['I ___ to London twice. (have + be)','have been'], ['She has never ___ a battle. (judge)','judged'],
    ['___ you ever ___ a headspin? (have + try, use / entre as palavras)','have / tried'],
    ['We ___ in three countries. (have + compete)','have competed'], ['I ___ that move many times. (have + see)','have seen']
  ]
};

/* ===================== ESPANHOL =====================
   Mesma estrutura do inglês. As dicas das cenas (tip) vêm das cenas em inglês. */
BV.es = {};
BV.es.scenes = {
  'Cypher na jam': [
    {fill:'¿Puedo ___?', full:'¿Puedo entrar?', ask:'¡Buena ronda! ¿Cuánto tiempo llevas bailando breaking?', model:'Llevo seis años bailando breaking.'},
    {fill:'___ footwork es muy limpio.', full:'Tu footwork es muy limpio.', ask:'¡Gracias! ¿De dónde eres?', model:'Soy de São Paulo, Brasil.'},
    {fill:'¿Hacemos ___ ronda?', full:'¿Hacemos otra ronda?', ask:'¿Qué es lo que más te gusta de esta jam?', model:'Me encanta la música y la energía del cypher.'}
  ],
  'Batalha: inscrição e regras': [
    {fill:'¿Dónde me ___ para la batalla?', full:'¿Dónde me inscribo para la batalla?', ask:'¿Vas a competir en el uno contra uno o en el dos contra dos?', model:'Voy a competir en el uno contra uno.'},
    {fill:'¿A qué hora ___ las preliminares?', full:'¿A qué hora empiezan las preliminares?', ask:'¿Cuántas rondas vas a preparar para el top 16?', model:'Voy a preparar dos rondas para el top 16.'},
    {fill:'¿Quiénes ___ los jueces hoy?', full:'¿Quiénes son los jueces hoy?', ask:'¿Estás nervioso por la batalla?', model:'Un poco, pero estoy listo para disfrutar.'}
  ],
  'Depois da batalha': [
    {fill:'¡___ una gran batalla!', full:'¡Fue una gran batalla!', ask:'¡Gracias! ¿Cuál de mis rondas te gustó más?', model:'Me gustó tu segunda ronda. El freeze en el beat estuvo increíble.'},
    {fill:'¿Me ___ dar un consejo?', full:'¿Me puedes dar un consejo?', ask:'Claro. ¿Qué quieres mejorar?', model:'Quiero mejorar mi musicalidad y mis transiciones.'},
    {fill:'Sigamos en ___.', full:'Sigamos en contacto.', ask:'¿Tienes Instagram?', model:'Sí. Sígueme y te sigo de vuelta.'}
  ],
  'Conhecer outra crew': [
    {fill:'___ de Brasil.', full:'Soy de Brasil.', ask:'¡Qué bien! ¿Cómo se llama tu crew?', model:'Mi crew se llama Raiz Crew.'},
    {fill:'___ los martes y los jueves.', full:'Entrenamos los martes y los jueves.', ask:'¿Dónde suelen entrenar en Brasil?', model:'Solemos entrenar en un centro comunitario de mi ciudad.'},
    {fill:'¿Quieres ___ con nosotros?', full:'¿Quieres entrenar con nosotros?', ask:'¡Claro! ¿A qué hora empieza la sesión?', model:'Empieza a las siete de la tarde.'}
  ],
  'Trocar contatos': [
    {fill:'¿Cuál ___ tu Instagram?', full:'¿Cuál es tu Instagram?', ask:'Está en mi chaqueta. ¿Subes videos de tus entrenamientos?', model:'Sí, subo clips de entrenamientos y batallas.'},
    {fill:'¿Te puedo ___ en el video?', full:'¿Te puedo etiquetar en el video?', ask:'¡Claro! ¿Usas WhatsApp?', model:'Sí. ¿Te puedo escribir por ahí?'},
    {fill:'Escríbeme cuando ___ a Brasil.', full:'Escríbeme cuando vengas a Brasil.', ask:'¡Lo haré! ¿Qué debería ver en tu ciudad?', model:'Deberías venir a nuestra sesión semanal y a las jams del centro.'}
  ],
  'Workshop: explicar um movimento': [
    {fill:'___ que poner la mano aquí.', full:'Tienes que poner la mano aquí.', ask:'Entendido. ¿Me muestras el siguiente paso?', model:'Claro. Primero patea con la pierna y luego cambia las manos.'},
    {fill:'Apoya el codo ___ la cadera.', full:'Apoya el codo en la cadera.', ask:'¿Este freeze te duele en la muñeca?', model:'Un poco. Primero tengo que calentar las muñecas.'},
    {fill:'¿Puedes hacerlo más ___, por favor?', full:'¿Puedes hacerlo más despacio, por favor?', ask:'¿Cuánto tiempo te llevó aprender este paso?', model:'Me llevó unos tres meses.'}
  ],
  'Combinar um treino': [
    {fill:'¿Estás ___ para entrenar mañana?', full:'¿Estás libre para entrenar mañana?', ask:'¡Sí! ¿Dónde nos vemos?', model:'Nos vemos en el gimnasio cerca de la estación.'},
    {fill:'Yo ___ un parlante.', full:'Yo llevo un parlante.', ask:'Genial. ¿Qué música te gusta para entrenar?', model:'Me gustan los breakbeats clásicos y el funk.'},
    {fill:'Nos vemos ___ las siete.', full:'Nos vemos a las siete.', ask:'¿Puedo llevar a un amigo de mi crew?', model:'¡Claro! Cuantos más, mejor.'}
  ],
  'Convidar para evento no Brasil': [
    {fill:'___ organizando una jam en Brasil.', full:'Estamos organizando una jam en Brasil.', ask:'¡Qué bueno! ¿Cuándo es?', model:'Es en marzo, el día quince.'},
    {fill:'¿Te gustaría ___ juez?', full:'¿Te gustaría ser juez?', ask:'¡Quizás! ¿Cubren el viaje y el hotel?', model:'Podemos cubrir el hotel y estamos buscando un patrocinador para el vuelo.'},
    {fill:'Te ___ los detalles por correo.', full:'Te envío los detalles por correo.', ask:'Perfecto. ¿Cuál es el formato de la batalla?', model:'Es dos contra dos, con un seven to smoke al final.'}
  ],
  'Aeroporto': [
    {fill:'¿Dónde ___ la puerta cinco?', full:'¿Dónde está la puerta cinco?', ask:'¿Cuál es el motivo de su visita?', model:'Vengo a competir en un evento de breaking.'},
    {fill:'Me ___ una semana.', full:'Me quedo una semana.', ask:'¿Dónde se va a hospedar?', model:'Me voy a hospedar en un hostal cerca del evento.'},
    {fill:'¿Dónde ___ recoger mi maleta?', full:'¿Dónde puedo recoger mi maleta?', ask:'¿Tiene algo que declarar?', model:'No, solo ropa y zapatillas.'}
  ],
  'Hotel ou hostel': [
    {fill:'___ una reserva.', full:'Tengo una reserva.', ask:'¿Cuántas noches se va a quedar?', model:'Tres noches, por favor.'},
    {fill:'¿Hay un lugar para ___ aquí?', full:'¿Hay un lugar para entrenar aquí?', ask:'Hay un gimnasio pequeño. ¿Necesita algo más?', model:'Sí. ¿Cuál es la contraseña del wifi?'},
    {fill:'¿Puedo ___ mi maleta aquí después del checkout?', full:'¿Puedo dejar mi maleta aquí después del checkout?', ask:'Claro. ¿A qué hora es su vuelo?', model:'Mi vuelo es a las nueve de la noche.'}
  ],
  'Transporte': [
    {fill:'¿Cómo ___ al lugar del evento?', full:'¿Cómo llego al lugar del evento?', ask:'¿Qué autobús vas a tomar?', model:'Voy a tomar el autobús número doce.'},
    {fill:'¿Este tren ___ al centro?', full:'¿Este tren va al centro?', ask:'Sí. ¿Adónde vas?', model:'Voy a un evento de breaking en el centro.'},
    {fill:'¿Cuánto ___ el boleto?', full:'¿Cuánto cuesta el boleto?', ask:'¿Quieres un boleto de ida o de ida y vuelta?', model:'De ida y vuelta, por favor.'}
  ],
  'Restaurante': [
    {fill:'¿Me ___ la carta, por favor?', full:'¿Me trae la carta, por favor?', ask:'¿Qué le gustaría comer?', model:'Quisiera una ensalada de pollo, por favor.'},
    {fill:'No ___ carne.', full:'No como carne.', ask:'No hay problema. ¿Algo para tomar?', model:'Solo agua, por favor.'},
    {fill:'¿Nos ___ la cuenta, por favor?', full:'¿Nos trae la cuenta, por favor?', ask:'¿Van a pagar juntos o por separado?', model:'Por separado, por favor.'}
  ]
};

/* Exemplos do glossário em espanhol (os termos do breaking são em inglês no mundo todo) */
BV.es.glossaryEx = {
  'toprock':'Empieza cada ronda con un toprock largo.', 'footwork':'Su footwork es rápido y limpio.',
  'power moves':'Los windmills y los flares son power moves.', 'freeze':'Terminó la ronda con un freeze en el beat.',
  'transition':'Trabaja tus transiciones del toprock al footwork.', 'set':'Tengo tres sets listos para la batalla.',
  'combo':'Ese combo de power fue una locura.', 'foundation':'Una buena base hace más fuerte tu estilo.',
  'musicality':'Los jueces buscan musicalidad.', 'flow':'Tu flow es muy fluido.',
  'on beat / off beat':'Intenta clavar el freeze en el beat.', 'six-step':'Todos aprenden primero el six-step.',
  'CC':'Haz dos CCs antes del freeze.', 'windmill':'Ella hace diez windmills seguidos.',
  'flare':'Mantén las piernas estiradas en el flare.', 'headspin':'Usa gorro para los headspins.',
  'airflare':'Los airflares necesitan mucha práctica.', 'baby freeze':'El baby freeze es un buen primer freeze.',
  'chair freeze':'Apoya el codo en la cadera en el chair freeze.', 'air chair':'Su air chair fue súper estable.',
  'swipe':'Hizo tres swipes y entró en un freeze.', 'kick-out':'Termina tu footwork con un kick-out.',
  'thread':'Esos threads fueron muy creativos.', 'battle':'La batalla empieza a las tres de la tarde.',
  'cypher':'Vamos a entrar al cypher.', 'round':'Me quedan dos rondas.', 'crew':'Mi crew es de Brasil.',
  'judge':'Los jueces votaron por la crew brasileña.', 'prelims':'¡Pasé las preliminares!',
  'top 16 / bracket':'Llegamos al top 16.', 'one-on-one / two-on-two':'Me inscribí en el uno contra uno.',
  'seven to smoke':'Él ganó el seven to smoke.', 'call-out':'Ella lo retó en el cypher.',
  'bite':'No copies los pasos de otros.', 'burn':'¡Eso fue un gran burn!',
  'crash':'Me caí en mi power move en la final.', 'MC / host':'El MC dijo nuestros nombres.',
  'DJ':'El DJ puso breaks clásicos.', 'jam':'Hay una jam este sábado.',
  'session':'¿Vienes a la sesión esta noche?', 'b-boy / b-girl / breaker':'Ella es una b-girl de Recife.',
  'breakbeat':'Este breakbeat es un clásico.', 'props / respect':'¡Todo el respeto para los organizadores!',
  'dope / sick / fire':'¡Tu última ronda estuvo increíble!', 'clean':'Tu footwork está muy limpio.',
  'original':'Los jueces quieren pasos originales.', 'signature move':'Ese giro es su paso característico.',
  'hit me up':'Escríbeme cuando vengas a Brasil.', 'spot':'¿Conoces un buen lugar para entrenar?'
};

/* Frases de networking em espanhol: [espanhol, português] */
BV.es.phrases = {
  'Me apresentar': [
    ['Hola, soy ___, b-boy de ___, Brasil.','Oi, sou ___, b-boy de ___, Brasil.'],
    ['Llevo ___ años bailando breaking.','Danço breaking há ___ anos.'],
    ['Mi crew se llama ___.','Minha crew se chama ___.'],
    ['Me gustan más el footwork y los freezes.','Curto mais footwork e freezes.'],
    ['Es mi primera vez aquí.','É minha primeira vez aqui.']
  ],
  'Elogiar e dar props': [
    ['¡Tu ronda estuvo increíble!','Seu round foi incrível!'],
    ['Me encanta tu estilo.','Curti muito seu estilo.'],
    ['Ese freeze cayó justo en el beat.','Aquele freeze caiu certinho na batida.'],
    ['Respeto por ese set.','Respeito por aquele set.'],
    ['Tu musicalidad es impresionante.','Sua musicalidade é demais.']
  ],
  'Pedir dica e feedback': [
    ['¿Me das tu opinión sobre mi ronda?','Pode me dar um feedback sobre meu round?'],
    ['¿En qué debería trabajar?','No que eu devo trabalhar?'],
    ['¿Cómo entrenas tus power moves?','Como você treina seus power moves?'],
    ['¿Me muestras esa transición otra vez?','Pode me mostrar aquela transição de novo?'],
    ['¿Das workshops?','Você dá workshops?']
  ],
  'Trocar contatos': [
    ['¿Cuál es tu Instagram?','Qual é seu Instagram?'],
    ['¿Te puedo seguir?','Posso te seguir?'],
    ['¿Te puedo etiquetar en el video?','Posso te marcar no vídeo?'],
    ['Sigamos en contacto.','Vamos manter contato.'],
    ['Escríbeme por DM cuando quieras.','Me manda uma DM quando quiser.']
  ],
  'Combinar treino': [
    ['¿Conoces un buen lugar para entrenar aquí?','Conhece um bom lugar para treinar aqui?'],
    ['¿Vas a entrenar esta semana?','Você vai treinar esta semana?'],
    ['¿Puedo ir a tu sesión?','Posso participar do seu treino?'],
    ['¿A qué hora sueles entrenar?','Que horas você costuma treinar?'],
    ['Yo llevo un parlante.','Eu levo uma caixa de som.']
  ],
  'Convidar para o Brasil': [
    ['Si algún día vienes a Brasil, escríbeme.','Se um dia vier ao Brasil, me chama.'],
    ['Estamos organizando una jam en ___.','Estamos organizando uma jam em ___.'],
    ['¿Te gustaría ser juez de nuestra batalla?','Você gostaria de ser jurado da nossa batalha?'],
    ['¿Te gustaría dar un workshop?','Você gostaria de dar um workshop?'],
    ['Te podemos hospedar.','A gente pode te hospedar.']
  ],
  'Quando não entender': [
    ['Perdón, ¿puedes repetir?','Desculpa, pode repetir?'],
    ['¿Puedes hablar un poco más despacio?','Pode falar um pouco mais devagar?'],
    ['¿Qué significa ___?','O que significa ___?'],
    ['¿Cómo se dice ___ en español?','Como se diz ___ em espanhol?'],
    ['Mi español no es perfecto, pero estoy aprendiendo.','Meu espanhol não é perfeito, mas estou aprendendo.']
  ]
};

/* Assuntos para a Sala ao vivo em espanhol */
BV.es.callTopics = [
  'Preséntate: nombre, ciudad, crew y cuánto tiempo llevas bailando breaking.',
  '¿Quién te inspiró a empezar a bailar breaking?',
  '¿Cuál es tu paso favorito y por qué?',
  'Describe la escena de breaking de tu ciudad.',
  '¿Cuál es la mejor batalla que has visto?',
  '¿Cómo te preparas para una batalla?',
  '¿Con qué música te gusta entrenar?',
  '¿Qué país te gustaría visitar para un evento?',
  'Háblame de tu crew.',
  '¿Qué quieres mejorar este año?',
  'Invita a tu compañero a un evento en tu ciudad.',
  'Intercambien contactos: pide su Instagram y explica cómo encontrarte.'
];

/* Exercícios de verbos em espanhol: [frase com ___, resposta certa, outras aceitas...] */
BV.es.exercises = {
  base: [
    ['Ella ___ de Madrid. (ser)','es'], ['Yo ___ una reserva. (tener)','tengo'],
    ['¿Tú ___ todos los días? (entrenar)','entrenas'], ['Nosotros ___ a jams los viernes. (ir)','vamos'],
    ['Mi crew ___ los martes. (entrenar)','entrena'], ['A él le ___ el footwork. (gustar)','gusta'],
    ['Yo todavía no ___ hacer airflares. (poder)','puedo']
  ],
  ongoing: [
    ['Ellos ___ en el cypher ahora. (estar + bailar)','están bailando'], ['Yo ___ el autobús. (estar + esperar)','estoy esperando'],
    ['Ella ___ sus windmills. (estar + practicar)','está practicando'], ['Nosotros ___ una jam en Brasil. (estar + organizar)','estamos organizando'],
    ['El DJ ___ breaks clásicos. (estar + poner)','está poniendo']
  ],
  past: [
    ['Ayer ___ a una batalla. (nosotros, ir)','fuimos'], ['Ella ___ un video la semana pasada. (hacer)','hizo'],
    ['¿___ las entradas? (tú, comprar)','compraste'], ['Me ___ en la final. (caer)','caí'],
    ['___ el top 16 el año pasado. (nosotros, ganar)','ganamos'], ['Él me ___ un consejo después de la batalla. (dar)','dio']
  ],
  plan: [
    ['Mañana ___ a hacer un workshop. (yo, ir a)','voy'], ['Creo que ella ___ pronto. (llegar, futuro)','llegará'],
    ['Nosotros ___ a competir en el dos contra dos. (ir a)','vamos'], ['Te ___ los detalles. (enviar, futuro)','enviaré']
  ],
  experience: [
    ['Yo ___ a Madrid dos veces. (haber + ir)','he ido'], ['Ella nunca ___ una batalla. (haber + juzgar)','ha juzgado'],
    ['¿Alguna vez ___ un headspin? (tú, haber + intentar)','has intentado'], ['Nosotros ___ en tres países. (haber + competir)','hemos competido'],
    ['Yo ___ ese paso muchas veces. (haber + ver)','he visto']
  ]
};

/* Agenda de eventos internacionais de breaking.
   Datas conferidas em dezembro de 2026 (fontes: sites oficiais e and8.dance).
   Cada evento: nome, início, fim, cidade, país, região, tipo, língua dos organizadores (en, es ou pt) e site. */
BV.eventsChecked = '2026-12-13';
BV.eventsMore = 'https://and8.dance/en/events';
BV.events = [
  {name: 'Flavourama Europe Qualifier', start: '2027-02-11', end: '2027-02-14', city: 'Viena', country: 'Áustria', region: 'Europa', kind: 'Seletiva', talk: 'en', url: 'https://and8.dance/en/events'},
  {name: 'Red Bull BC One Cypher Belgium', start: '2027-02-20', end: '2027-02-21', city: 'Leuven', country: 'Bélgica', region: 'Europa', kind: 'Seletiva 1x1', talk: 'en', url: 'https://www.redbull.com/int-en/event-series/bc-one'},
  {name: 'Camp of Hip-Hop Torremolinos', start: '2027-02-20', end: '2027-02-27', city: 'Torremolinos', country: 'Espanha', region: 'Europa', kind: 'Workshops', talk: 'es', url: 'https://and8.dance/en/events'},
  {name: 'Batalha da Laje', start: '2027-03-27', end: '2027-03-27', city: 'Rio de Janeiro', country: 'Brasil', region: 'Américas', kind: 'Batalha', talk: 'pt', url: 'https://and8.dance/en/events'},
  {name: 'Rockin’ Sensation', start: '2027-03-27', end: '2027-03-27', city: 'Seul', country: 'Coreia do Sul', region: 'Ásia', kind: 'Batalha', talk: 'en', url: 'https://and8.dance/en/events'},
  {name: 'World Breaking Classic World Final', start: '2027-05-22', end: '2027-05-23', city: 'Eindhoven', country: 'Holanda', region: 'Europa', kind: 'Final mundial', talk: 'en', url: 'https://and8.dance/en/events'},
  {name: 'Check The Style World Final', start: '2027-05-27', end: '2027-05-30', city: 'L’Aquila', country: 'Itália', region: 'Europa', kind: 'Final mundial', talk: 'en', url: 'https://and8.dance/en/e/5671'},
  {name: 'Step Ya Game Up', start: '2027-07-17', end: '2027-07-19', city: 'Nova York', country: 'Estados Unidos', region: 'Américas', kind: 'Batalha e workshops', talk: 'en', url: 'https://and8.dance/en/events'},
  {name: 'Outbreak Europe (The Legits Blast)', start: '2027-07-18', end: '2027-07-25', city: 'Banská Bystrica', country: 'Eslováquia', region: 'Europa', kind: 'Festival', talk: 'en', url: 'https://www.thelegitsblast.com/'},
  {name: 'German Breaking Championships', start: '2027-07-30', end: '2027-08-01', city: 'Stuttgart', country: 'Alemanha', region: 'Europa', kind: 'Campeonato', talk: 'en', url: 'https://and8.dance/en/events'},
  {name: 'The Notorious IBE', start: '2027-08-06', end: '2027-08-08', city: 'Heerlen', country: 'Holanda', region: 'Europa', kind: 'Festival', talk: 'en', url: 'https://www.thenotoriousibe.com/'},
  {name: 'UK B-Boy Championships World Finals', start: '2027-08-14', end: '2027-08-15', city: 'Manchester', country: 'Reino Unido', region: 'Europa', kind: 'Final mundial', talk: 'en', url: 'https://and8.dance/en/events'},
  {name: 'The World Battle | URB-X', start: '2027-08-25', end: '2027-08-29', city: 'Porto', country: 'Portugal', region: 'Europa', kind: 'Festival', talk: 'pt', url: 'https://and8.dance/en/events'},
  {name: 'Breakthrough Festival', start: '2027-09-09', end: '2027-09-12', city: 'Zurique', country: 'Suíça', region: 'Europa', kind: 'Festival', talk: 'en', url: 'https://and8.dance/en/events'},
  {name: 'Red Bull BC One World Final', start: '2027-10-23', end: '2027-10-23', city: 'Cidade do Cabo', country: 'África do Sul', region: 'África', kind: 'Final mundial', talk: 'en', url: 'https://www.redbull.com/int-en/events/red-bull-bc-one-world-final-cape-town-2027'},
  {name: 'Battle of the Year World Final', start: '2027-11-06', end: '2027-11-06', city: 'Hannover', country: 'Alemanha', region: 'Europa', kind: 'Final mundial', talk: 'en', url: 'https://battleoftheyear.net/'}
];
/* Frases para se inscrever e falar com organizadores: [frase, tradução] */
BV.eventPhrases = {
  en: {
    'Inscrição': [
      ['Hi! I’d like to sign up for the 1vs1 battle.', 'Oi! Quero me inscrever na batalha 1x1.'],
      ['Is registration still open?', 'As inscrições ainda estão abertas?'],
      ['Is there a registration fee?', 'Tem taxa de inscrição?'],
      ['Can I sign up on the day of the event?', 'Dá para se inscrever no dia do evento?'],
      ['Is there a prelims round or a video qualification?', 'Tem rodada de seletiva ou classificação por vídeo?'],
      ['Our crew wants to enter the crew battle. How many dancers per crew?', 'Nossa crew quer entrar na batalha de crews. Quantos dançarinos por crew?']
    ],
    'Viagem e visto': [
      ['Could you send me an invitation letter for my visa?', 'Vocês podem me mandar uma carta-convite para o visto?'],
      ['Do you have a partner hotel or a hostel nearby?', 'Vocês têm hotel parceiro ou hostel perto?'],
      ['How do I get to the venue from the airport?', 'Como chego ao local saindo do aeroporto?'],
      ['Is there any support for international dancers?', 'Tem algum apoio para dançarinos estrangeiros?']
    ],
    'No dia do evento': [
      ['Where is the check-in for the dancers?', 'Onde é o check-in dos dançarinos?'],
      ['What time do the prelims start?', 'Que horas começa a seletiva?'],
      ['Is there a warm-up area?', 'Tem área de aquecimento?'],
      ['Which number am I in the line-up?', 'Qual é meu número na ordem?'],
      ['Who are the judges today?', 'Quem são os jurados hoje?']
    ],
    'Depois do evento': [
      ['Thank you for the event! Everything was well organized.', 'Obrigado pelo evento! Tudo muito bem organizado.'],
      ['Where can I find the photos and videos?', 'Onde encontro as fotos e os vídeos?'],
      ['I’d love to come back next year.', 'Quero muito voltar no ano que vem.'],
      ['We organize a jam in Brazil. Would you like to partner with us?', 'Organizamos uma jam no Brasil. Querem fazer parceria com a gente?']
    ]
  },
  es: {
    'Inscrição': [
      ['¡Hola! Me gustaría inscribirme en la batalla 1vs1.', 'Oi! Quero me inscrever na batalha 1x1.'],
      ['¿Todavía están abiertas las inscripciones?', 'As inscrições ainda estão abertas?'],
      ['¿Hay que pagar inscripción?', 'Tem taxa de inscrição?'],
      ['¿Me puedo inscribir el mismo día del evento?', 'Dá para se inscrever no dia do evento?'],
      ['¿Hay preselección o clasificación por video?', 'Tem seletiva ou classificação por vídeo?'],
      ['Nuestra crew quiere entrar en la batalla de crews. ¿Cuántos bailarines por crew?', 'Nossa crew quer entrar na batalha de crews. Quantos dançarinos por crew?']
    ],
    'Viagem e visto': [
      ['¿Me pueden enviar una carta de invitación para el visado?', 'Vocês podem me mandar uma carta-convite para o visto?'],
      ['¿Tienen un hotel asociado o un hostal cerca?', 'Vocês têm hotel parceiro ou hostel perto?'],
      ['¿Cómo llego al lugar desde el aeropuerto?', 'Como chego ao local saindo do aeroporto?'],
      ['¿Hay algún apoyo para bailarines extranjeros?', 'Tem algum apoio para dançarinos estrangeiros?']
    ],
    'No dia do evento': [
      ['¿Dónde es el registro de los bailarines?', 'Onde é o check-in dos dançarinos?'],
      ['¿A qué hora empieza la preselección?', 'Que horas começa a seletiva?'],
      ['¿Hay una zona para calentar?', 'Tem área de aquecimento?'],
      ['¿Qué número tengo en el orden?', 'Qual é meu número na ordem?'],
      ['¿Quiénes son los jueces hoy?', 'Quem são os jurados hoje?']
    ],
    'Depois do evento': [
      ['¡Gracias por el evento! Todo estuvo muy bien organizado.', 'Obrigado pelo evento! Tudo muito bem organizado.'],
      ['¿Dónde puedo encontrar las fotos y los videos?', 'Onde encontro as fotos e os vídeos?'],
      ['Me encantaría volver el próximo año.', 'Quero muito voltar no ano que vem.'],
      ['Organizamos una jam en Brasil. ¿Les gustaría ser nuestros aliados?', 'Organizamos uma jam no Brasil. Querem fazer parceria com a gente?']
    ]
  }
};

/* Configurações técnicas.
   siteUrl: endereço do site publicado (ex.: https://seuusuario.github.io/breakverso/).
            Quando preenchido, os links de sala ao vivo apontam para ele.
   peerServer: servidor que só apresenta os dois aparelhos (sinalização). null usa o
            serviço gratuito do PeerJS. A chamada em si vai direto entre os aparelhos.
   iceServers: servidores STUN/TURN. Para redes muito fechadas, adicione um TURN, ex.:
            {urls:'turn:SEU_SERVIDOR:3478', username:'USUARIO', credential:'SENHA'} */
BV.config = {
  siteUrl: 'https://wagnernascimenttoo.github.io/breakverso/',
  supabaseUrl: 'https://lywxcfiyvinsflsvapln.supabase.co',   /* ex.: https://abcdxyz.supabase.co */
  supabaseKey: 'sb_publishable_mzoyC2xz0d2s92jGJtMdbw_UXp9XKw9',   /* chave anon public (feita para ficar no site) */
  peerServer: null,
  /* TURN do Metered: link de credenciais com a apiKey (feita para ficar no site). Vazio = sem TURN.
     Ex.: 'https://breakverso.metered.live/api/v1/turn/credentials?apiKey=SUA_APIKEY' */
  turnApi: '',
  /* Caminhos de rede da chamada. STUN acha o caminho direto; TURN (Metered, plano grátis de 500 MB/mês)
     retransmite quando o direto não passa (4G, redes de empresa ou escola). Estes dados ficam visíveis no site
     de qualquer jeito: se um dia forem abusados, crie outra credencial no painel do Metered e troque aqui. */
  iceServers: [
    {urls: 'stun:stun.l.google.com:19302'},
    {urls: 'stun:stun.relay.metered.ca:80'},
    {urls: ['turn:global.relay.metered.ca:80', 'turn:global.relay.metered.ca:80?transport=tcp',
            'turn:global.relay.metered.ca:443', 'turns:global.relay.metered.ca:443?transport=tcp'],
     username: '17c8218cc7cab7d93b4e143b', credential: '1vzP1Fp5WvJ5VyCV'}
  ]
};

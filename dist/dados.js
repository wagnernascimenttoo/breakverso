'use strict';
/* Conteúdo do BreakVerso. Edite aqui para criar cenas, palavras e frases novas.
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
  iceServers: [
    {urls: 'stun:stun.l.google.com:19302'},
    {urls: 'stun:stun.cloudflare.com:3478'}
  ]
};

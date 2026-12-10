'use strict';
/* Idiomas da interface: português (padrão) e inglês, para o parceiro estrangeiro.
   O idioma é escolhido pelo botão PT/EN, por ?lang=en no link ou pelo idioma do navegador.
   Para traduzir um texto novo da página, acrescente "texto em português": "English text" abaixo. */
const LANG = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'pt' || q === 'en') { try { localStorage.setItem('breakverso-lang', q); } catch {} return q; }
  let saved = null; try { saved = localStorage.getItem('breakverso-lang'); } catch {}
  if (saved === 'pt' || saved === 'en') return saved;
  return (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
})();
const L = (pt, en) => LANG === 'en' ? en : pt;

const EN = {
  'Pronúncia': 'Pronunciation',
  'Treinar pronúncia': 'Practice pronunciation',
  'Frases de': 'Phrases from',
  'Cenas': 'Scenes',
  'Melhor nota nesta frase': 'Best score for this phrase',
  'Ouça, aperte o microfone e fale a frase em inglês. O app mostra palavra por palavra o que saiu claro.': 'Listen, press the mic and say the phrase in English. The app shows word by word what came out clear.',
  'Falar agora': 'Speak now',
  'Próxima frase': 'Next phrase',
  'Funciona no Chrome, Edge e Safari. O áudio é processado pelo serviço de voz do navegador.': 'Works in Chrome, Edge and Safari. Audio is processed by the browser’s speech service.',
  'BreakVerso | Inglês na Prática para b-boys e b-girls': 'BreakVerso | Breaking culture, across languages',
  'Pular para o conteúdo': 'Skip to content',
  'BreakVerso, início': 'BreakVerso, home',
  'Principal': 'Main',
  'Praticar': 'Practice',
  'Sala ao vivo': 'Live room',
  'Dias seguidos praticando': 'Days in a row',
  'dias seguidos': 'day streak',
  'Pontos de experiência': 'Experience points',
  'Instalar app': 'Install app',
  'Meu perfil': 'My profile',
  'Perfil': 'Profile',
  'Inglês para b-boys e b-girls': 'For b-boys and b-girls worldwide',
  'Inglês na': 'Connect',
  'Prática.': 'Worldwide.',
  'Da roda ao aeroporto. Treine o inglês das batalhas, workshops e viagens, e converse ao vivo com breakers do mundo todo.':
    'From the cypher to the airport. Brazilian breakers practice English here. Jump into a live room, swap styles and stories, and pick up some Portuguese too.',
  'Começar a praticar': 'Start practicing',
  'Entrar numa sala ao vivo': 'Join a live room',
  'O que tem no BreakVerso': 'What is in BreakVerso',
  'cenas reais': 'real scenes',
  'termos da cena': 'breaking terms',
  'Ao vivo': 'Live',
  'chamada com breakers': 'calls with breakers',
  'Treino': 'Training',
  'Sala de treino': 'Training room',
  'Escolha o modo. Seu progresso fica salvo neste aparelho.': 'The practice modes are made for Portuguese speakers learning English. Your progress stays on this device.',
  'Modos de prática': 'Practice modes',
  'Conversar': 'Role-play',
  'Glossário': 'Glossary',
  'Verbos': 'Verbs',
  'Fotos e vídeos': 'Photos & videos',
  'Progresso': 'Progress',
  'Situação': 'Scene',
  'Progresso da cena': 'Scene progress',
  'Ativar tutora com IA local': 'Turn on local AI tutor',
  'Conversa': 'Conversation',
  'Sua resposta em inglês': 'Your answer in English',
  'Escreva sua resposta em inglês…': 'Type your answer in English…',
  'Enviar': 'Send',
  'Dica': 'Hint',
  'Ouvir exemplo': 'Listen',
  'Responder por voz': 'Answer by voice',
  'Recomeçar': 'Restart',
  'Categoria': 'Category',
  'Buscar': 'Search',
  'freeze, roda, jurado…': 'freeze, cypher, judge…',
  'Quiz rápido': 'Quick quiz',
  'Termo em inglês': 'Term in English',
  'Escreva o termo em inglês': 'Type the term in English',
  'Conferir': 'Check',
  'Outra palavra': 'Another word',
  'Tempo verbal': 'Tense',
  'Presente': 'Present',
  'Ações em andamento': 'Ongoing actions',
  'Passado': 'Past',
  'Planos': 'Plans',
  'Experiências': 'Experiences',
  'Complete em inglês': 'Complete in English',
  'Próximo exercício': 'Next exercise',
  'Use um print ou clipe de batalha, treino ou workshop. O arquivo fica só neste aparelho.': 'Use a screenshot or clip from a battle, training or workshop. The file stays on this device.',
  'Foto ou vídeo curto (até 30 MB)': 'Photo or short video (up to 30 MB)',
  'Remover arquivo': 'Remove file',
  'Descreva a cena (pode ser em português) ou cole a legenda do vídeo': 'Describe the scene or paste the video caption',
  'Ex.: b-girl faz footwork, entra num freeze e o DJ troca o breakbeat': 'E.g. a b-girl does footwork, hits a freeze and the DJ changes the breakbeat',
  'Criar exercício': 'Create exercise',
  'cenas completas': 'scenes completed',
  'de acertos': 'correct',
  'Revisar os verbos': 'Review verbs',
  'Apagar meu progresso': 'Clear my progress',
  'Kit de networking': 'Networking kit',
  'Monte sua apresentação para jams, batalhas e DMs. Os dados ficam só neste aparelho.': 'Build your intro for jams, battles and DMs. Your data stays on this device.',
  'Nome de b-boy / b-girl': 'B-boy / b-girl name',
  'Você é': 'You are',
  'Cidade': 'City',
  'Anos dançando': 'Years dancing',
  'Seu forte': 'Your strength',
  'um pouco de tudo': 'a bit of everything',
  'Objetivo': 'Goal',
  'batalhar no evento': 'battle at the event',
  'fazer um workshop': 'take a workshop',
  'treinar com a galera local': 'train with local breakers',
  'convidar para um evento no Brasil': 'invite people to an event in Brazil',
  'Sua apresentação': 'Your intro',
  'Ouvir': 'Listen',
  'Copiar': 'Copy',
  'DM para depois do evento': 'DM for after the event',
  'Frases prontas': 'Ready-made phrases',
  'Converse por áudio ou vídeo com alguém que você conheceu numa jam ou pela internet. Crie uma sala e mande o código ou o link. A chamada vai direto de um aparelho para o outro e não é gravada.':
    'Talk by audio or video with a breaker you met at a jam or online. Create a room and send the code or link. The call goes straight between your devices and is never recorded.',
  'Criar uma sala': 'Create a room',
  'Tipo de chamada': 'Call type',
  'Áudio e vídeo': 'Audio and video',
  'Só áudio': 'Audio only',
  'Criar sala': 'Create room',
  'Código da sala': 'Room code',
  'Copiar link': 'Copy link',
  'Compartilhar': 'Share',
  'Entrar numa sala': 'Join a room',
  'Entrar': 'Join',
  'Peça o código ou o link para quem criou a sala. Ao entrar, seu áudio (e a câmera, se escolhida) vai direto para essa pessoa.':
    'Ask the room creator for the code or link. When you join, your audio (and camera, if chosen) goes straight to that person.',
  'Parceiro de prática': 'Practice partner',
  'Aguardando a outra pessoa entrar…': 'Waiting for the other person to join…',
  'Você': 'You',
  'Controles da chamada': 'Call controls',
  'Preparando…': 'Getting ready…',
  'Microfone': 'Microphone',
  'Câmera': 'Camera',
  'Sair da chamada': 'Leave call',
  'Assunto para a conversa': 'Conversation topic',
  'Outro assunto': 'Another topic',
  'Chat da chamada': 'Call chat',
  'Mensagem': 'Message',
  'Mande uma palavra ou um link…': 'Send a word or a link…',
  'Modo manual (quando a sala não conecta)': 'Manual mode (when the room does not connect)',
  'Use se o serviço de salas estiver fora do ar ou bloqueado na sua rede. Quem cria envia o convite. Quem aceita devolve a resposta. Quem criou cola a resposta e confirma.':
    'Use this if the room service is down or blocked on your network. The creator sends an invite. The other person sends back an answer. The creator pastes the answer and confirms.',
  'Criar convite': 'Create invite',
  'Aceitar convite': 'Accept invite',
  'Confirmar resposta': 'Confirm answer',
  'Copiar código': 'Copy code',
  'Código recebido': 'Code received',
  'Seu código para compartilhar': 'Your code to share',
  'Inglês na prática para a cena do breaking. Funciona offline depois da primeira visita.': 'English and Portuguese practice for the breaking scene. Works offline after your first visit.',
  'Seu inglês no BreakVerso': 'Your profile',
  'Isso ajusta a tutora e as dicas. Dá para mudar quando quiser.': 'This adjusts the tutor and the hints. You can change it anytime.',
  'Nível': 'Level',
  'Ainda não sei': 'Not sure yet',
  'Iniciante': 'Beginner',
  'Intermediário': 'Intermediate',
  'Avançado': 'Advanced',
  'Batalhar em eventos fora do Brasil': 'Battle at events abroad',
  'Fazer workshops': 'Take workshops',
  'Fazer contatos com breakers estrangeiros': 'Connect with breakers abroad',
  'Receber gringos no Brasil': 'Host foreign breakers in Brazil',
  'Viajar': 'Travel',
  'Variedade': 'English variety',
  'Os dois': 'Both',
  'Inglês americano': 'American English',
  'Inglês britânico': 'British English',
  'Selecione': 'Select',
  'Fazer teste rápido': 'Quick test',
  'Salvar e começar': 'Save and start'
};

/* Troca os textos fixos da página. Listas com conteúdo (cenas, glossário, frases) ficam de fora. */
function applyLanguage(root=document.body){
  if (LANG !== 'en') return;
  const tr = s => { const k = s.replace(/\s+/g, ' ').trim(); return EN[k]; };
  document.title = EN[document.title] || document.title;
  const skip = el => el.closest('script,style,svg,[lang="en"],#scene,#glossCat,#phraseCat,#messages,#glossList,#phraseList,#history,#callChat');
  root.querySelectorAll('option:not([value])').forEach(o => o.value = o.textContent);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    if (!n.nodeValue.trim() || skip(n.parentElement)) continue;
    const t = tr(n.nodeValue); if (t) n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), t);
  }
  root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el => {
    for (const a of ['placeholder', 'aria-label', 'title']) { const v = el.getAttribute(a); const t = v && tr(v); if (t) el.setAttribute(a, t); }
  });
  document.documentElement.lang = 'en';
}

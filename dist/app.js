'use strict';
/* BreakVerso — lógica do app.
   Conteúdo: dados.js (inglês e espanhol) · Textos da interface em inglês: i18n.js */
applyLanguage();

/* =========================================================
   1. Utilidades
   ========================================================= */
const el = id => document.getElementById(id);
const config = BV.config || {};
/* Cria um elemento HTML com propriedades e filhos: make("li", {className: "x"}, filho1, filho2) */
const make = (tag, props = {}, ...children) => { const n = Object.assign(document.createElement(tag), props); n.append(...children); return n; };
/* Cria um ícone SVG a partir dos símbolos do index.html (ex.: icon("video") usa #i-video) */
const icon = name => {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), u = document.createElementNS(ns, 'use');
  s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#i-' + name); s.append(u); return s;
};
/* Espera alguns milissegundos (usado com await) */
const wait = ms => new Promise(r => setTimeout(r, ms));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Rolagem suave, exceto para quem pediu menos animação no sistema */
const smooth = () => (reduceMotion ? 'auto' : 'smooth');
/* Compara respostas sem ligar para maiúsculas, acentos e pontuação */
const normalize = text => String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[’‘`´]/g, "'").replace(/[.,!?¿¡;:"“”]/g, '').replace(/\s*\/\s*/g, ' ').trim().replace(/\s+/g, ' ');
const sameAnswer = (value, answers) => answers.some(a => normalize(a) === normalize(value));
const first3 = text => text.split(' ').slice(0, 3).join(' ') + '…';
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
/* Mensagem quando o navegador nega microfone ou câmera */
const permissionMsg = () => L('Permissão de microfone ou câmera recusada. Libere no cadeado da barra de endereço.', 'Microphone or camera permission denied. Allow it from the lock icon in the address bar.');

/* Mostra um aviso rápido no canto da tela */
function toast(text, kind = '') {
  const t = make('div', {className: 'toast ' + kind, textContent: text});
  el('toasts').append(t); setTimeout(() => t.remove(), 3200);
}
/* Copia um texto para a área de transferência e avisa */
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast(L('Copiado!', 'Copied!')); return true; }
  catch { toast(L('Não deu para copiar. Selecione o texto e use Ctrl+C.', 'Could not copy. Select the text and press Ctrl+C.')); return false; }
}
/* Mostra o resultado de uma resposta (verde se acertou, vermelho se errou) */
function setResult(id, good, text) { el(id).textContent = text; el(id).className = good ? 'ok' : 'bad'; }
/* Limpa o resultado mostrado */
function clearResult(id) { el(id).textContent = ''; el(id).className = ''; }

/* =========================================================
   2. Estado salvo neste aparelho
   ========================================================= */
let state;
try { state = JSON.parse(localStorage.getItem('breakverso') || '{}') || {}; } catch { state = {}; }
state.history ??= []; state.done ??= []; state.kit ??= {}; state.xp ??= 0; state.streak ??= 0;
state.srs ??= {}; state.pron ??= {};
/* Salva o estado no navegador (localStorage) */
const save = () => { try { localStorage.setItem('breakverso', JSON.stringify(state)); } catch {} };

/* =========================================================
   3. Idioma que a pessoa está aprendendo (inglês ou espanhol)
   ========================================================= */
const TARGET = state.target === 'es' ? 'es' : 'en';
const ES = TARGET === 'es';
const TP = ES ? 'es:' : '';                                   /* prefixo do progresso em espanhol */
/* Nome de um idioma no meio de uma frase (minúsculo em português e espanhol) */
const langName = code => ({pt: {en: 'inglês', es: 'espanhol', pt: 'português'}, en: {en: 'English', es: 'Spanish', pt: 'Portuguese'},
  es: {en: 'inglés', es: 'español', pt: 'portugués'}})[LANG][code];
const tName = langName(TARGET);
const CONTENT = {
  en: {scenes: BV.scenes, phrases: BV.phrases, exercises: BV.exercises, topics: BV.callTopics},
  es: {
    scenes: Object.fromEntries(Object.entries(BV.es.scenes).map(([n, turns]) => [n, {tip: BV.scenes[n].tip, turns}])),
    phrases: BV.es.phrases, exercises: BV.es.exercises, topics: BV.es.callTopics
  }
};
const {scenes, phrases, exercises, topics: callTopics} = CONTENT[TARGET];
/* Acha uma cena pela chave salva (chaves em espanhol começam com "es:") */
const sceneOf = key => key.startsWith('es:') ? CONTENT.es.scenes[key.slice(3)] : CONTENT.en.scenes[key];
/* Acha os exercícios de verbos pela chave salva */
const exercisesOf = key => key.startsWith('es:') ? CONTENT.es.exercises[key.slice(3)] : CONTENT.en.exercises[key];
/* Sotaque usado na voz e no reconhecimento de fala */
const speechLang = () => ES ? (state.dialectEs === 'es' ? 'es-ES' : 'es-MX') : (state.dialect === 'uk' ? 'en-GB' : 'en-US');

/* Textos que mudam com o idioma de estudo */
function applyTarget() {
  document.querySelectorAll('main [lang="en"]').forEach(n => { n.lang = TARGET; });
  if (LANG !== 'pt') el('heroLang').parentElement.innerHTML = L('', 'Connect') + ' <em>' + L('', 'Worldwide.') + '</em>';
  else el('heroLang').textContent = ES ? 'Espanhol' : 'Inglês';
  const ph = L('em ', 'in ') + tName;
  el('reply').placeholder = L('Escreva sua resposta ', 'Type your answer ') + ph + '…';
  el('verbReply').placeholder = L('Complete ', 'Complete ') + ph;
  el('srsReply').placeholder = L('Responda ', 'Answer ') + ph;
  el('glossNote').hidden = !ES;
  if (ES) document.querySelectorAll('[data-target-text]').forEach(n => {
    for (const t of n.childNodes) if (t.nodeType === 3) t.nodeValue = t.nodeValue.replace(/inglês/g, 'espanhol').replace(/English/g, 'Spanish').replace(/inglés/g, 'español');
  });
  document.querySelectorAll('input[name=target]').forEach(r => { r.checked = r.value === TARGET; });
  document.title = L('BreakVerso | ' + (ES ? 'Espanhol' : 'Inglês') + ' na Prática para b-boys e b-girls', 'BreakVerso | Breaking culture, across languages');
}
/* Troca o idioma de estudo e recarrega a página */
function setTarget(value) {
  if (value === TARGET) return;
  state.target = value; save(); location.reload();
}
document.querySelectorAll('input[name=target]').forEach(r => { r.onchange = () => setTarget(r.value); });

/* =========================================================
   4. XP, sequência de dias e histórico
   ========================================================= */
const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/* Dias seguidos praticando (zera se pulou um dia) */
function currentStreak() {
  const y = new Date(); y.setDate(y.getDate() - 1);
  return [dayKey(), dayKey(y)].includes(state.lastDay) ? state.streak : 0;
}
/* Atualiza XP e dias seguidos no topo */
function renderScore() { el('xp').textContent = state.xp; el('streak').textContent = currentStreak(); }
/* Soma XP, atualiza a sequência de dias e anima os contadores */
function addXP(points) {
  const today = dayKey();
  if (state.lastDay !== today) { state.streak = currentStreak() > 0 ? state.streak + 1 : 1; state.lastDay = today; }
  state.xp += points; save(); renderScore();
  if (!reduceMotion) for (const id of ['xpChip', 'streakChip']) { const c = el(id); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
}
/* Guarda uma atividade no histórico e dá XP */
function record(label, good, points) {
  state.history.unshift({label, good, day: new Date().toLocaleDateString('pt-BR')});
  state.history = state.history.slice(0, 100); save();
  addXP(points ?? (good ? 10 : 2));
}
renderScore();

/* =========================================================
   5. Voz: ouvir e falar
   ========================================================= */
function speak(text) {
  if (!('speechSynthesis' in window)) { toast(L('Leitura em voz alta indisponível neste navegador.', 'Text-to-speech is not available in this browser.')); return; }
  const u = new SpeechSynthesisUtterance(String(text).replace(/_{2,}/g, '…').replace(/@/g, ' '));
  u.lang = speechLang(); u.rate = .9;
  const voices = speechSynthesis.getVoices();
  u.voice = voices.find(v => v.lang.replace('_', '-') === u.lang) || voices.find(v => v.lang.startsWith(TARGET)) || null;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
/* Botão de alto-falante que lê um texto em voz alta */
const listenButton = text => {
  const b = make('button', {type: 'button', className: 'ghost sm', title: L('Ouvir', 'Listen')}, icon('volume'));
  b.setAttribute('aria-label', L('Ouvir: ', 'Listen: ') + text); b.onclick = () => speak(text); return b;
};
/* Abre o reconhecimento de voz do navegador e devolve as interpretações possíveis */
function listen({onStart, onEnd, onResult}) {
  if (!Recognition) { toast(L('Seu navegador não reconhece voz. Use o Chrome, o Edge ou o Safari.', 'Your browser has no speech recognition. Use Chrome, Edge or Safari.')); return null; }
  const r = new Recognition();
  r.lang = speechLang(); r.interimResults = false; r.maxAlternatives = 5;
  r.onresult = e => onResult([...e.results[0]].map(a => a.transcript));
  r.onerror = e => toast(['not-allowed', 'service-not-allowed'].includes(e.error) ? permissionMsg()
    : e.error === 'no-speech' ? L('Não ouvi nada. Fale mais perto do microfone.', 'I heard nothing. Speak closer to the mic.')
    : L('Não deu para reconhecer agora. Tente de novo.', 'Could not recognize now. Try again.'));
  r.onend = onEnd;
  try { r.start(); onStart?.(); return r; } catch { onEnd?.(); return null; }
}

/* =========================================================
   6. Abas da Sala de treino e navegação
   ========================================================= */
const tabs = ['chat', 'srs', 'pron', 'glossary', 'verbs', 'media', 'progress'];
const onShow = {};
/* Abre uma aba da Sala de treino e roda o que ela precisa (mapa onShow) */
function show(tab, focus = true) {
  if (!tabs.includes(tab)) tab = 'chat';
  for (const id of tabs) {
    const on = id === tab, btn = el('tab-' + id);
    el(id).hidden = !on; btn.setAttribute('aria-selected', on); btn.tabIndex = on ? 0 : -1;
  }
  state.last = tab; save(); onShow[tab]?.();
  if (focus) el('tab-' + tab).focus({preventScroll: true});
}
document.querySelectorAll('[role=tab]').forEach(b => {
  b.onclick = () => show(b.dataset.tab);
  b.onkeydown = e => {
    const i = tabs.indexOf(b.dataset.tab), k = {ArrowRight: 1, ArrowLeft: -1}[e.key];
    if (k) { e.preventDefault(); show(tabs[(i + k + tabs.length) % tabs.length]); }
    if (e.key === 'Home') { e.preventDefault(); show(tabs[0]); }
    if (e.key === 'End') { e.preventDefault(); show(tabs[tabs.length - 1]); }
  };
});
el('resume').onclick = () => { el('praticar').scrollIntoView({behavior: smooth()}); show(state.last || 'chat'); };
if (state.history.length) el('resume').firstChild.textContent = L('Continuar praticando ', 'Keep practicing ');
el('statScenes').textContent = Object.keys(scenes).length;
if ('IntersectionObserver' in window) {
  const links = [...document.querySelectorAll('nav a')];
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === '#' + en.target.id)); }), {rootMargin: '-45% 0px -50% 0px'});
  ['praticar', 'kit', 'mural', 'sala'].forEach(id => io.observe(el(id)));
}

/* =========================================================
   7. Perfil (nível, objetivo, idioma de estudo)
   ========================================================= */
for (const id of ['level', 'goal', 'dialect', 'dialectEs']) if (state[id]) el(id).value = state[id];
el('target').value = TARGET;
/* No perfil, mostra a variedade certa (inglês EUA/Reino Unido ou espanhol América Latina/Espanha) */
function profileDialects() { const es = el('target').value === 'es'; el('dialectBox').hidden = es; el('dialectEsBox').hidden = !es; }
el('target').onchange = profileDialects; profileDialects();
const QUICK_TEST = ES
  ? {label: 'Complete “Ayer ___ a una batalla.”', options: ['voy', 'fui', 'iré'], answer: 'fui', ok: L('Isso! Fui é o passado de ir.', 'Right! “Fui” is the past of “ir”.'), tip: L('Dica: “ayer” pede o passado de ir.', 'Hint: “ayer” needs the past of “ir”.')}
  : {label: 'Complete “Yesterday I ___ to a battle.”', options: ['go', 'went', 'going'], answer: 'went', ok: L('Isso! Went é o passado de go.', 'Right! “Went” is the past of “go”.'), tip: L('Dica: “yesterday” pede o passado de go.', 'Hint: “yesterday” needs the past of “go”.')};
el('testLabel').textContent = QUICK_TEST.label;
el('testAnswer').replaceChildren(new Option(L('Selecione', 'Select'), ''), ...QUICK_TEST.options.map(o => new Option(o)));
el('test').onclick = () => { el('testBox').hidden = false; el('testAnswer').focus(); };
el('testAnswer').onchange = () => { el('testResult').textContent = el('testAnswer').value === QUICK_TEST.answer ? QUICK_TEST.ok : QUICK_TEST.tip; };
el('prefs').onclick = () => el('profile').showModal();
el('profileForm').onsubmit = e => {
  e.preventDefault();
  for (const id of ['level', 'goal', 'dialect', 'dialectEs']) state[id] = el(id).value;
  const newTarget = el('target').value; save(); el('profile').close();
  if (newTarget !== TARGET) { setTarget(newTarget); return; }
  renderVariant(); aiSession?.destroy?.(); aiSession = null; updateAI();
  toast(L('Perfil salvo. Bora treinar!', "Profile saved. Let's train!"));
};
/* Mostra a dica de vocabulário da variedade escolhida */
function renderVariant() {
  const notes = ES ? {
    latam: L('América Latina: ustedes · carro · computadora · celular. Os dois são aceitos.', 'Latin America: ustedes · carro · computadora · celular. Both are accepted.'),
    es: L('Espanha: vosotros · coche · ordenador · móvil. Os dois são aceitos.', 'Spain: vosotros · coche · ordenador · móvil. Both are accepted.')
  } : {
    us: L('Inglês americano: check (conta) · round-trip · elevator · vacation', 'American English: check · round-trip · elevator · vacation'),
    uk: L('Inglês britânico: bill (conta) · return ticket · lift · holiday', 'British English: bill · return ticket · lift · holiday'),
    both: L('EUA: check, round-trip, elevator · Reino Unido: bill, return ticket, lift. Os dois são aceitos.', 'US: check, round-trip, elevator · UK: bill, return ticket, lift. Both are accepted.')
  };
  el('variant').textContent = ES ? notes[state.dialectEs] || notes.latam : notes[state.dialect] || notes.both;
}
renderVariant();

/* =========================================================
   8. IA local do Chrome (opcional)
   ========================================================= */
const aiOptions = {expectedInputs: [{type: 'text', languages: [TARGET]}], expectedOutputs: [{type: 'text', languages: [TARGET]}]};
let aiSession = null, aiPending;
/* Pergunta ao Chrome se a IA local está disponível */
const aiAvailability = async (options = aiOptions) => { try { return await globalThis.LanguageModel?.availability(options) ?? 'unavailable'; } catch { return 'unavailable'; } };
/* Mostra o estado da IA local */
const aiStatus = v => { el('aiStatus').textContent = v; };
/* Atualiza o botão e o texto da IA local conforme a disponibilidade */
async function updateAI() {
  const status = await aiAvailability();
  el('enableAI').hidden = !!aiSession || !['available', 'downloadable', 'downloading'].includes(status);
  aiStatus(aiSession ? L('✦ Tutora com IA local ativa: ela comenta suas respostas livres.', '✦ Local AI tutor on: it comments on your free answers.')
    : status === 'available' ? L('A IA local do Chrome está pronta. Ative para receber comentários personalizados.', 'Chrome’s local AI is ready. Turn it on for personal feedback.')
    : status === 'downloadable' ? L('Seu Chrome pode baixar uma IA local gratuita para comentar suas respostas.', 'Your Chrome can download a free local AI to comment on your answers.')
    : status === 'downloading' ? L('A IA local está sendo baixada.', 'The local AI is downloading.') : '');
}
/* Prepara (e baixa, se preciso) a sessão da IA local */
async function getAI() {
  if (aiSession) return aiSession;
  if (!globalThis.LanguageModel) throw Object.assign(new Error('unsupported'), {name: 'NotSupportedError'});
  const who = ES ? 'a friendly Spanish tutor. Answer in simple Spanish' : 'a friendly English tutor. Answer in simple English';
  aiPending ??= LanguageModel.create({
    ...aiOptions,
    initialPrompts: [{role: 'system', content: 'You are ' + who + ', with short sentences, for Brazilian b-boys and b-girls (breaking dancers). Use breaking culture vocabulary (cypher, battle, round, crew, jam, session). Give brief, encouraging feedback and accept valid regional variants. Learner level: ' + (state.level || 'unknown') + '. Learner goal: ' + (state.goal || 'unknown') + '.'}],
    monitor(m) { m.addEventListener('downloadprogress', ev => aiStatus(L('Baixando o modelo local… ', 'Downloading the local model… ') + Math.round(ev.loaded * 100) + '%')); }
  });
  try { aiSession = await aiPending; return aiSession; } finally { aiPending = null; }
}
/* Pede um comentário à IA local; sem IA, devolve null */
const askAI = input => aiSession ? aiSession.prompt(input) : Promise.resolve(null);
el('enableAI').onclick = async () => {
  el('enableAI').disabled = true; aiStatus(L('Preparando a tutora local…', 'Preparing the local tutor…'));
  try { await getAI(); await updateAI(); toast(L('Tutora com IA ativada.', 'AI tutor on.')); }
  catch (error) {
    aiStatus(({
      NotAllowedError: L('O navegador bloqueou a ativação. Abra o BreakVerso numa aba própria e tente de novo.', 'The browser blocked it. Open BreakVerso in its own tab and try again.'),
      NotSupportedError: L('O navegador não ofereceu um modelo compatível.', 'The browser has no compatible model.'),
      QuotaExceededError: L('Sem espaço para preparar o modelo.', 'Not enough space for the model.')
    }[error?.name] || L('Não foi possível preparar o modelo.', 'Could not prepare the model.')) + L(' A prática guiada continua funcionando.', ' Guided practice still works.'));
  } finally { el('enableAI').disabled = false; }
};
updateAI();

/* =========================================================
   9. Conversar (cenas)
   ========================================================= */
const doneKey = name => TP + name;
/* Parte que falta na frase da cena (o que vai no lugar de ___) */
const blankOf = turn => { const [pre, suf] = turn.fill.split('___'); return turn.full.slice(pre.length, turn.full.length - suf.length); };
const WHO = {tutor: L('Tutora', 'Tutor'), scene: L('Na cena', 'In the scene'), me: L('Você', 'You')};
const AVATAR = {tutor: 'BV', scene: TARGET.toUpperCase(), me: L('EU', 'ME')};
let step = 0, busy = false;
/* Partes da cena escolhida */
const turns = () => scenes[el('scene').value].turns;
/* A cena chegou ao fim? */
const sceneOver = () => step >= turns().length * 2;
/* Parte atual da cena */
const currentTurn = () => turns()[Math.floor(step / 2)];

/* Preenche a lista de cenas, marcando as já completas */
function fillSceneOptions() {
  el('scene').replaceChildren(...Object.keys(scenes).map(n => new Option((state.done.includes(doneKey(n)) ? '✓ ' : '') + n, n)));
}
/* Coloca uma mensagem na conversa (tutora, cena ou você) */
function message(who, text, kind = '') {
  const bubble = make('div', {className: 'bubble'}, make('span', {className: 'who', textContent: WHO[who]}), document.createTextNode(text));
  if (who === 'scene') bubble.lang = TARGET;
  el('messages').append(make('div', {className: 'msg ' + who + ' ' + kind}, make('span', {className: 'av', textContent: AVATAR[who]}), bubble));
  el('messages').scrollTop = el('messages').scrollHeight;
}
/* Mensagem da tutora ou da cena, com a voz se estiver ligada */
async function say(text, kind = '', who = 'tutor') {
  if (!reduceMotion) {
    const dots = make('div', {className: 'msg typing'}, make('span', {className: 'av', textContent: AVATAR[who]}), make('div', {className: 'bubble'}, make('i'), make('i'), make('i')));
    el('messages').append(dots); el('messages').scrollTop = el('messages').scrollHeight;
    await wait(Math.min(900, 250 + text.length * 6)); dots.remove();
  }
  message(who, text, kind);
}
/* Atualiza a barra de progresso da cena */
function updateBar() {
  const pct = Math.round(Math.min(100, step / (turns().length * 2) * 100));
  el('sceneBar').style.width = pct + '%'; el('sceneMeter').setAttribute('aria-valuenow', pct);
}
/* Pede para completar a frase da parte atual */
const askFill = () => say(L('Complete a frase: ', 'Complete the sentence: ') + currentTurn().fill);
/* Começa (ou recomeça) a cena escolhida */
async function startScene() {
  state.scene = el('scene').value; save(); step = 0; el('messages').replaceChildren(); updateBar();
  el('sceneTip').textContent = scenes[state.scene].tip;
  message('tutor', L('Cena: ', 'Scene: ') + state.scene + '. ' + turns().length + L(' partes. Em cada uma, complete a frase e depois responda à pergunta como se estivesse lá.', ' parts. In each one, complete the sentence and then answer the question as if you were there.'));
  await askFill();
}
/* Fecha a cena, dá XP e sugere a próxima */
async function finishScene() {
  updateBar();
  const key = doneKey(state.scene), firstTime = !state.done.includes(key), pts = firstTime ? 50 : 20;
  if (firstTime) { state.done.push(key); fillSceneOptions(); el('scene').value = state.scene; }
  record(L('Cena completa: ', 'Scene complete: ') + state.scene, true, pts);
  toast(L('Cena completa! +', 'Scene complete! +') + pts + ' XP', 'xp');
  const next = Object.keys(scenes).find(n => !state.done.includes(doneKey(n)));
  await say(L('Cena completa! 🔥 ', 'Scene complete! 🔥 ') + (next ? L('Próxima sugestão: ', 'Next suggestion: ') + next + '.'
    : L('Você completou todas as cenas. Repita as mais difíceis ou use a Sala ao vivo com alguém de verdade.', 'You finished every scene. Repeat the hard ones or try the Live room with a real partner.')), 'good');
}
el('chatForm').onsubmit = async e => {
  e.preventDefault(); if (busy) return;
  const field = el('reply'), value = field.value.trim(); if (!value) return;
  field.value = '';
  if (sceneOver()) { await say(L('Esta cena terminou. Escolha outra situação ou clique em Recomeçar.', 'This scene is over. Pick another one or click Restart.')); return; }
  busy = true; message('me', value);
  const turn = currentTurn(), index = Math.floor(step / 2);
  try {
    if (step % 2 === 0) {
      const good = sameAnswer(value, [turn.full, blankOf(turn)]);
      record(state.scene + ': ' + turn.full, good); srsMark('fill|' + TP + state.scene + '|' + index, good);
      if (good) { await say(L('Boa! ✓ ', 'Nice! ✓ ') + turn.full, 'good'); step++; updateBar(); await say(turn.ask, '', 'scene'); }
      else await say(L('Quase. A frase certa é:\n', 'Almost. The right sentence is:\n') + turn.full + L('\nEscreva de novo para fixar.', '\nType it again to lock it in.'), 'fix');
    } else {
      if (value.split(/\s+/).length < 2) { await say(L('Tente responder com uma frase completa. Comece assim: “', 'Try a full sentence. Start like this: “') + first3(turn.model) + '”', 'fix'); return; }
      const lang = ES ? 'Spanish' : 'English';
      const reply = await askAI('Role-play scene: ' + state.scene + '. You asked: "' + turn.ask + '". The learner answered: "' + value + '". Give short, friendly feedback in simple ' + lang + ' (one or two sentences). Correct mistakes gently. Do not ask a new question.').catch(() => null);
      addXP(5);
      await say((reply ? reply + '\n\n' : L('Valeu! ', 'Thanks! ')) + L('Uma resposta possível: ', 'A possible answer: ') + turn.model, 'good');
      step++;
      if (sceneOver()) await finishScene(); else { updateBar(); await askFill(); }
    }
  } finally { busy = false; field.focus(); }
};
el('hint').onclick = () => {
  if (sceneOver()) { say(L('Cena completa. Escolha outra situação.', 'Scene complete. Pick another one.')); return; }
  const turn = currentTurn();
  if (step % 2 === 0) { const blank = blankOf(turn); say(L('Dica: a parte que falta começa com “', 'Hint: the missing part starts with “') + blank[0] + L('” e tem ', '” and has ') + blank.split(' ').length + L(' palavra(s).', ' word(s).')); }
  else say(L('Dica: comece assim: “', 'Hint: start like this: “') + first3(turn.model) + L('” e acrescente um detalhe seu.', '” and add a detail of your own.'));
};
el('listen').onclick = () => {
  if (sceneOver()) { speak(turns().at(-1).model); return; }
  const turn = currentTurn(); speak(step % 2 === 0 ? turn.full : turn.ask + ' … ' + turn.model);
};
el('dictate').onclick = () => listen({
  onStart: () => { el('dictate').classList.add('primary'); el('speechStatus').textContent = L('Ouvindo… fale em ', 'Listening… speak in ') + tName + '.'; },
  onEnd: () => el('dictate').classList.remove('primary'),
  onResult: alts => { el('reply').value = alts[0]; el('speechStatus').textContent = L('Confira a transcrição antes de enviar.', 'Check the transcript before sending.'); el('reply').focus(); }
});
el('pronHere').onclick = () => {
  const turn = sceneOver() ? turns().at(-1) : currentTurn();
  el('pronSource').value = 'scenes'; setPron(step % 2 === 0 && !sceneOver() ? turn.full : turn.model); show('pron');
};
el('scene').onchange = startScene;
el('restartScene').onclick = startScene;
fillSceneOptions();
if (state.scene && scenes[state.scene]) el('scene').value = state.scene;
startScene();

/* =========================================================
   10. Glossário e quiz
   ========================================================= */
const allTerms = Object.entries(BV.glossary).flatMap(([cat, list]) => list.map(([term, pt, ex]) => ({cat, term, pt, ex: ES ? BV.es.glossaryEx[term] || ex : ex})));
/* Respostas aceitas para um termo do glossário (ex.: "toprock / uprock") */
const termAnswers = t => t.term.split(' / ').concat(t.term);
el('statTerms').textContent = allTerms.length;
el('glossCat').replaceChildren(new Option(L('Todas', 'All'), ''), ...Object.keys(BV.glossary).map(c => new Option(c)));
/* Termos do glossário que passam pela categoria e pela busca */
function glossFiltered() {
  const cat = el('glossCat').value, q = normalize(el('glossSearch').value);
  return allTerms.filter(t => (!cat || t.cat === cat) && (!q || normalize(t.term + ' ' + t.pt).includes(q)));
}
/* Desenha a lista do glossário */
function renderGloss() {
  const list = glossFiltered();
  el('glossList').replaceChildren(...(list.length ? list.map(t => make('li', {},
    make('div', {}, make('span', {className: 'tag', textContent: t.cat}), make('b', {textContent: t.term, lang: 'en'}),
      make('small', {textContent: L('', 'Portuguese: ') + t.pt}), make('em', {textContent: t.ex, lang: TARGET})),
    listenButton(t.ex))) : [make('li', {textContent: L('Nenhum termo encontrado.', 'No terms found.')})]));
}
let quizTerm, glossTimer;
/* Sorteia a próxima pergunta do quiz do glossário */
function nextQuiz() {
  const pool = glossFiltered().length ? glossFiltered() : allTerms;
  let pick; do { pick = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && pick === quizTerm);
  quizTerm = pick; el('quizQuestion').textContent = L('Qual é o termo para: “', 'Which term means (Portuguese): “') + quizTerm.pt + '”?';
  el('quizReply').value = ''; clearResult('quizResult');
}
el('glossCat').onchange = () => { renderGloss(); nextQuiz(); };
el('glossSearch').oninput = () => { clearTimeout(glossTimer); glossTimer = setTimeout(renderGloss, 120); };
el('quizNext').onclick = nextQuiz;
el('quizForm').onsubmit = e => {
  e.preventDefault();
  const good = sameAnswer(el('quizReply').value, termAnswers(quizTerm));
  setResult('quizResult', good, (good ? L('✓ Isso! ', '✓ Right! ') : L('Resposta: ', 'Answer: ') + quizTerm.term + '. ') + L('Exemplo: ', 'Example: ') + quizTerm.ex);
  record(L('Glossário: ', 'Glossary: ') + quizTerm.term, good); srsMark('gloss|' + quizTerm.term, good);
};
renderGloss(); nextQuiz();

/* =========================================================
   11. Verbos
   ========================================================= */
let verbIndex = 0;
/* Exercício de verbo atual */
const currentVerb = () => exercises[el('tense').value][verbIndex];
/* Mostra o exercício de verbo atual */
function renderVerb() { el('verbQuestion').textContent = currentVerb()[0]; el('verbReply').value = ''; clearResult('verbResult'); }
el('tense').onchange = () => { verbIndex = 0; renderVerb(); };
el('nextVerb').onclick = () => { verbIndex = (verbIndex + 1) % exercises[el('tense').value].length; renderVerb(); el('verbReply').focus(); };
el('verbForm').onsubmit = e => {
  e.preventDefault();
  const [question, ...answers] = currentVerb(), good = sameAnswer(el('verbReply').value, answers);
  setResult('verbResult', good, good ? L('✓ Acertou! Passe para o próximo.', '✓ Correct! Go to the next one.') : L('Ainda não. A resposta esperada é: ', 'Not yet. The expected answer is: ') + answers[0] + '.');
  record(question, good); srsMark('verb|' + TP + el('tense').value + '|' + verbIndex, good);
};
renderVerb();

/* =========================================================
   12. Pronúncia
   ========================================================= */
const NUMBERS = ES
  ? ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciseis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte']
  : ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const CONTRACTIONS = {"i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "it's": 'it is', "that's": 'that is', "what's": 'what is', "let's": 'let us', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not', "aren't": 'are not', "can't": 'cannot', "won't": 'will not', "i've": 'i have', "we've": 'we have', "you've": 'you have', "i'll": 'i will', "we'll": 'we will', "you'll": 'you will', "i'd": 'i would', "we'd": 'we would', "you'd": 'you would', "there's": 'there is', "here's": 'here is', lets: 'let us', im: 'i am', dont: 'do not', cant: 'cannot', didnt: 'did not', doesnt: 'does not', isnt: 'is not', ive: 'i have', youre: 'you are', whats: 'what is', thats: 'that is'};
/* Separa a frase em palavras comparáveis (sem acento, pontuação ou maiúsculas; números por extenso) */
function pronWords(text) {
  return normalize(String(text).replace(/p\.m\./gi, 'pm').replace(/a\.m\./gi, 'am')).replace(/[@-]/g, ' ').replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/).filter(Boolean).flatMap(w => {
      w = w.replace(/^'+|'+$/g, '');
      if (!ES && CONTRACTIONS[w]) return CONTRACTIONS[w].split(' ');
      const n = NUMBERS.indexOf(w); if (n >= 0) return [String(n)];
      return w ? [w] : [];
    });
}
/* Marca quais palavras da frase apareceram na fala (maior subsequência comum) */
function pronCompare(target, spoken) {
  const display = String(target).replace(/_{2,}/g, '').split(/\s+/).filter(Boolean);
  const flat = []; display.forEach((w, i) => pronWords(w).forEach(x => flat.push({x, i})));
  const sp = pronWords(spoken), n = flat.length, m = sp.length;
  const dp = Array.from({length: n + 1}, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = flat[i].x === sp[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) { if (flat[i].x === sp[j]) { hit[i++] = true; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  const okWord = display.map((_, di) => flat.every((f, k) => f.i !== di || hit[k]));
  return {display, okWord, score: n ? Math.round(hit.filter(Boolean).length / n * 100) : 0};
}
const pronPools = {
  scenes: () => Object.values(scenes).flatMap(s => s.turns.flatMap(t => [t.full, t.model])),
  phrases: () => Object.values(phrases).flat().map(([t]) => t).filter(t => !t.includes('___')),
  glossary: () => allTerms.map(t => t.ex)
};
let pronTarget = '', pronRec = null;
/* Mostra a melhor nota já tirada nesta frase */
function showBest() { const b = state.pron[TP + pronTarget]; el('pronBest').hidden = b == null; el('pronBest').textContent = b == null ? '' : L('Sua melhor nota: ', 'Your best: ') + b + '%'; }
/* Troca a frase de pronúncia */
function setPron(text) { pronTarget = text; el('pronTarget').textContent = text; el('pronResult').replaceChildren(); showBest(); }
/* Sorteia a próxima frase de pronúncia */
function nextPron() {
  const pool = pronPools[el('pronSource').value]();
  let t; do { t = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && t === pronTarget);
  setPron(t);
}
/* Mostra palavra por palavra o que saiu claro e a nota */
function showPron({display, okWord, score}, heard) {
  const msg = score >= 90 ? L('Perfeito! Saiu muito claro.', 'Perfect! Very clear.')
    : score >= 70 ? L('Muito bom! Repita as palavras em vermelho.', 'Great! Practice the words in red.')
    : L('Vamos de novo: ouça e repita devagar as palavras em vermelho.', 'Try again: listen and slowly repeat the words in red.');
  el('pronResult').replaceChildren(
    make('div', {className: 'pron-score'}, make('b', {textContent: score + '%'}), make('span', {textContent: msg})),
    make('div', {className: 'pron-words', lang: TARGET}, ...display.map((w, i) => make('span', {className: okWord[i] ? 'hit' : 'miss', textContent: w}))),
    make('p', {className: 'heard', textContent: L('O app entendeu: “', 'The app heard: “') + heard + '”'}));
  const key = TP + pronTarget;
  if (state.pron[key] == null || score > state.pron[key]) { state.pron[key] = score; save(); }
  record(L('Pronúncia: ', 'Pronunciation: ') + pronTarget, score >= 70, score >= 90 ? 15 : score >= 70 ? 10 : 3);
  showBest();
}
/* Desliga o microfone da pronúncia */
function micOff() { pronRec = null; el('pronMic').classList.remove('on'); el('pronMic').setAttribute('aria-pressed', 'false'); el('pronMicLabel').textContent = L('Falar agora', 'Speak now'); }
el('pronMic').onclick = () => {
  if (pronRec) { pronRec.stop(); return; }
  pronRec = listen({
    onStart: () => { el('pronMic').classList.add('on'); el('pronMic').setAttribute('aria-pressed', 'true'); el('pronMicLabel').textContent = L('Ouvindo… toque para parar', 'Listening… tap to stop'); },
    onEnd: micOff,
    onResult: alts => {
      let best = null, heard = alts[0] || '';
      for (const a of alts) { const c = pronCompare(pronTarget, a); if (!best || c.score > best.score) { best = c; heard = a; } }
      showPron(best, heard);
    }
  });
};
el('pronSource').onchange = nextPron;
el('pronNext').onclick = nextPron;
el('pronListen').onclick = () => speak(pronTarget);
nextPron();

/* =========================================================
   13. Revisão espaçada (caixas de Leitner)
   Errou: caixa 1, aparece hoje. Acertou: sobe de caixa e volta em 1, 3, 7, 16 e 35 dias.
   ========================================================= */
const SRS_DAYS = [0, 1, 3, 7, 16, 35], DAY = 86400000;
/* Início do dia de hoje (para a revisão) */
const startOfDay = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
/* Registra acerto ou erro na revisão espaçada e marca a próxima data */
function srsMark(key, good) {
  const it = state.srs[key];
  if (!it) { if (good) return; state.srs[key] = {box: 1, due: startOfDay()}; }
  else if (good) { it.box = Math.min(it.box + 1, SRS_DAYS.length); it.due = startOfDay() + SRS_DAYS[it.box - 1] * DAY; }
  else { it.box = 1; it.due = startOfDay(); }
  save(); srsBadge();
}
/* Cada item da revisão: glossário (comum aos dois idiomas), verbos e frases das cenas (por idioma) */
function srsItem(key) {
  const [type, a, b] = key.split('|');
  if (type !== 'gloss' && a.startsWith('es:') !== ES) return null;
  if (type === 'gloss') {
    const t = allTerms.find(x => x.term === a); if (!t) return null;
    return {label: L('Glossário', 'Glossary'), prompt: L('Qual é o termo para: “', 'Which term means (Portuguese): “') + t.pt + '”?', answers: termAnswers(t), speakText: t.term, extra: t.ex};
  }
  if (type === 'verb') {
    const e = exercisesOf(a)?.[+b]; if (!e) return null; const [q, ...ans] = e;
    return {label: L('Verbos', 'Verbs'), prompt: q, answers: ans, speakText: q, extra: ''};
  }
  if (type === 'fill') {
    const t = sceneOf(a)?.turns[+b]; if (!t) return null;
    return {label: a.replace(/^es:/, ''), prompt: L('Complete: ', 'Complete: ') + t.fill, answers: [t.full, blankOf(t)], speakText: t.full, extra: t.full};
  }
  return null;
}
/* Itens da revisão que vencem hoje */
const srsDue = () => Object.entries(state.srs).filter(([k, v]) => v.due <= Date.now() && srsItem(k))
  .sort((x, y) => x[1].box - y[1].box || x[1].due - y[1].due).map(([k]) => k);
let srsCur = null, srsAnswered = false;
/* Número da aba Revisão */
function srsBadge() { const n = srsDue().length; el('srsCount').textContent = n; el('srsCount').hidden = !n; }
/* Desenha a aba Revisão com o próximo cartão */
function srsRender() {
  const due = srsDue(), mine = Object.keys(state.srs).filter(k => srsItem(k));
  const mastered = mine.filter(k => state.srs[k].box >= 5).length;
  el('srsStats').textContent = L('Para revisar hoje: ', 'Due today: ') + due.length + ' · ' + L('Na sua lista: ', 'In your list: ') + mine.length + ' · ' + L('Já fixadas: ', 'Mastered: ') + mastered;
  srsAnswered = false; clearResult('srsResult'); el('srsReply').value = ''; srsBadge();
  srsCur = due[0] || null;
  el('srsCard').hidden = !srsCur; el('srsEmpty').hidden = !!srsCur;
  if (!srsCur) {
    el('srsEmpty').textContent = mine.length
      ? L('Tudo revisado por hoje! 🎉 Volte amanhã: o que você acertou aparece de novo em alguns dias para não esquecer.', 'All done for today! 🎉 What you got right comes back in a few days so you don’t forget.')
      : L('Sua lista está vazia. Pratique nas abas Conversar, Glossário e Verbos: tudo que você errar entra aqui para revisar nos próximos dias.', 'Your list is empty. Practice in Role-play, Glossary and Verbs: anything you miss comes here for review.');
    return;
  }
  const it = srsItem(srsCur);
  el('srsLabel').textContent = it.label + ' · ' + L('caixa ', 'box ') + state.srs[srsCur].box + '/' + SRS_DAYS.length;
  el('srsPrompt').textContent = it.prompt; el('srsReply').focus({preventScroll: true});
}
el('srsForm').onsubmit = e => {
  e.preventDefault();
  if (srsAnswered || !srsCur) { srsRender(); return; }
  const it = srsItem(srsCur), good = sameAnswer(el('srsReply').value, it.answers);
  srsAnswered = true; srsMark(srsCur, good); record(L('Revisão: ', 'Review: ') + it.prompt, good, good ? 12 : 2);
  setResult('srsResult', good, (good ? L('✓ Isso! Volta daqui a ', '✓ Right! Back in ') + SRS_DAYS[state.srs[srsCur].box - 1] + L(' dia(s).', ' day(s).')
    : L('Resposta: ', 'Answer: ') + it.answers[0] + L('. Vai aparecer de novo hoje.', '. It comes back today.')) + (it.extra && it.extra !== it.answers[0] ? '\n' + it.extra : ''));
  el('srsNext').focus();
};
el('srsNext').onclick = srsRender;
el('srsListen').onclick = () => { const it = srsCur && srsItem(srsCur); if (it) speak(srsAnswered ? it.answers[0] : it.speakText); };
onShow.srs = srsRender;
srsBadge();

/* =========================================================
   14. Progresso
   ========================================================= */
function progress() {
  const total = state.history.length, good = state.history.filter(x => x.good).length;
  el('kpiXp').textContent = state.xp; el('kpiStreak').textContent = currentStreak();
  el('kpiScenes').textContent = Object.keys(scenes).filter(n => state.done.includes(doneKey(n))).length + '/' + Object.keys(scenes).length;
  el('kpiRate').textContent = total ? Math.round(good / total * 100) + '%' : '–';
  el('stats').textContent = total ? L('Últimas atividades neste aparelho:', 'Latest activity on this device:') : L('Suas atividades vão aparecer aqui.', 'Your activity will show up here.');
  el('history').replaceChildren(...state.history.slice(0, 12).map(x => make('li', {},
    make('span', {textContent: x.day + ' · ' + x.label}),
    make('span', {className: 'st ' + (x.good ? 'y' : 'n'), textContent: x.good ? L('Acerto', 'Correct') : L('Revisar', 'Review')}))));
}
onShow.progress = progress;
el('review').onclick = () => show('srs');
el('clearProgress').onclick = () => {
  if (!confirm(L('Apagar histórico, XP, revisões e cenas completas deste aparelho?', 'Clear history, XP, reviews and completed scenes on this device?'))) return;
  Object.assign(state, {history: [], done: [], srs: {}, pron: {}, xp: 0, streak: 0, lastDay: null});
  save(); renderScore(); progress(); fillSceneOptions(); el('scene').value = state.scene; srsBadge();
  toast(L('Progresso apagado.', 'Progress cleared.'));
};

/* =========================================================
   15. Fotos e vídeos
   ========================================================= */
let mediaURL = null, selected = null;
/* Tira a foto ou vídeo escolhido */
function clearMedia() { if (mediaURL) URL.revokeObjectURL(mediaURL); mediaURL = selected = null; el('mediaPreview').replaceChildren(); el('mediaOutput').textContent = ''; }
el('removeMedia').onclick = () => { clearMedia(); el('file').value = ''; el('mediaContext').value = ''; el('mediaStatus').textContent = L('Arquivo removido.', 'File removed.'); };
el('file').onchange = () => {
  clearMedia(); const f = el('file').files[0]; if (!f) return;
  if (!/^(image|video)\//.test(f.type) || f.size > 30 * 1024 * 1024) { el('file').value = ''; el('mediaStatus').textContent = L('Escolha uma imagem ou vídeo com até 30 MB.', 'Pick an image or video up to 30 MB.'); return; }
  selected = f; mediaURL = URL.createObjectURL(f);
  el('mediaPreview').append(make(f.type.startsWith('image/') ? 'img' : 'video', {src: mediaURL, alt: L('Imagem para a atividade', 'Image for the activity'), controls: true}));
  el('mediaStatus').textContent = L('Arquivo pronto. Descreva a cena abaixo e clique em Criar exercício.', 'File ready. Describe the scene below and click Create exercise.');
};
/* Monta o exercício de foto ou vídeo sem IA (vocabulário + frases para escrever) */
function localMediaLesson(context) {
  const text = normalize(context), ptKey = t => t.pt.split(/[,(]/)[0].trim();
  const found = allTerms.filter(t => t.term.split(' / ').some(v => text.includes(normalize(v))) || (ptKey(t).length > 3 && text.includes(normalize(ptKey(t)))));
  const words = (found.length ? found : allTerms.filter(t => ['toprock', 'footwork', 'freeze', 'cypher', 'DJ'].includes(t.term))).slice(0, 6);
  const frames = ES ? '1. Veo a una b-girl / un b-boy haciendo ___.\n2. El DJ está poniendo ___.\n3. Mi parte favorita es cuando ___.'
    : '1. I can see a b-girl / b-boy doing ___.\n2. The DJ is playing ___.\n3. My favorite part is when ___.';
  return (found.length ? L('Termos do breaking que aparecem na sua cena:\n', 'Breaking terms in your scene:\n') : L('Vocabulário para descrever a cena:\n', 'Vocabulary to describe the scene:\n'))
    + words.map(t => '• ' + t.term + ' = ' + t.pt).join('\n')
    + L('\n\nExercício: escreva 3 frases em ', '\n\nExercise: write 3 sentences in ') + tName + L(' sobre a cena usando essas palavras.\n', ' about the scene using these words.\n') + frames
    + L('\nDepois, leia em voz alta ou leve as frases para a aba Conversar.', '\nThen read them out loud or take them to the Role-play tab.');
}
el('mediaLesson').onclick = async () => {
  const context = el('mediaContext').value.trim(), photo = selected?.type.startsWith('image/'), lang = ES ? 'Spanish' : 'English';
  const options = {expectedInputs: [{type: 'text', languages: [TARGET]}, {type: 'image'}], expectedOutputs: [{type: 'text', languages: [TARGET]}]};
  el('mediaLesson').disabled = true;
  try {
    if (photo && await aiAvailability(options) === 'available') {
      const session = await LanguageModel.create(options);
      try {
        el('mediaOutput').textContent = await session.prompt([{role: 'user', content: [{type: 'text', value: 'This image is from a breaking (breakdance) battle, jam or training. Create a short beginner ' + lang + ' exercise based only on visible details, using breaking vocabulary when it fits. Ask one question.'}, {type: 'image', value: selected}]}]);
        record(L('Atividade com mídia', 'Media activity'), true); return;
      } finally { session.destroy(); }
    }
    if (!context) { el('mediaOutput').textContent = L('Descreva a cena (pode ser em português) ou cole a legenda do vídeo para criar o exercício.', 'Describe the scene or paste the video caption to create the exercise.'); return; }
    const ai = await askAI('Create a short ' + lang + ' exercise for a Brazilian breaker about this breaking scene description or transcript. Use breaking vocabulary. Description: ' + context).catch(() => null);
    el('mediaOutput').textContent = ai || localMediaLesson(context);
    record(L('Atividade com mídia', 'Media activity'), true);
  } catch { el('mediaOutput').textContent = localMediaLesson(context); }
  finally { el('mediaLesson').disabled = false; }
};

/* =========================================================
   16. Kit de networking (apresentação e DM no idioma de estudo)
   ========================================================= */
const kitFields = ['inName', 'inType', 'inCity', 'inCrew', 'inYears', 'inStyle', 'inInsta', 'inGoal'];
for (const id of kitFields) if (state.kit[id] != null) el(id).value = state.kit[id];
const KIT = {
  en: {
    years: y => y < 1 ? ' I just started breaking.' : ' I’ve been breaking for ' + (y === 1 ? 'one year' : y + ' years') + '.',
    style: s => s === 'all-round' ? ' I like a bit of everything: toprock, footwork, power moves and freezes.' : ' I’m mostly into ' + s + '.',
    intro: (v, extra) => 'Hi! I’m ' + v.name + ', a ' + v.type + ' from ' + v.city + ', Brazil.' + extra + ' Nice to meet you!',
    crew: c => ' I rep ' + c + '.', insta: i => ' My Instagram is ' + i + '.',
    dm: (v, body) => 'Hey! It’s ' + v.name + ' from ' + v.city + ', Brazil. We met at ' + L('[nome do evento]', '[event name]') + '.\n' + body + '\nLet’s keep in touch!',
    goals: city => ({
      battle: [' I’m here to battle, and I’d love to meet new people.', 'Great battle! Respect for your rounds. Can I tag you in the video?'],
      workshop: [' I came for the workshop, and I want to learn as much as I can.', 'Thanks for the workshop! It helped me a lot. Do you have any tips for me to keep practicing?'],
      train: [' I’d love to train with you while I’m here. Do you know a good spot?', 'Are you training this week? I’d love to join your session.'],
      invite: [' We’re organizing a jam in Brazil, and I’d love to invite you.', 'We’re organizing a jam in ' + city + ', and we’d love to have you there as a judge or teacher. Can I send you the details?']
    })
  },
  es: {
    years: y => y < 1 ? ' Acabo de empezar en el breaking.' : ' Llevo ' + (y === 1 ? 'un año' : y + ' años') + ' bailando breaking.',
    style: s => ({'all-round': ' Me gusta un poco de todo: toprock, footwork, power moves y freezes.', footwork: ' Me gusta sobre todo el footwork.', toprock: ' Me gusta sobre todo el toprock.', 'power moves': ' Me gustan sobre todo los power moves.', freezes: ' Me gustan sobre todo los freezes.'}[s]),
    intro: (v, extra) => '¡Hola! Soy ' + v.name + ', ' + v.type + ' de ' + v.city + ', Brasil.' + extra + ' ¡Mucho gusto!',
    crew: c => ' Represento a ' + c + '.', insta: i => ' Mi Instagram es ' + i + '.',
    dm: (v, body) => '¡Hola! Soy ' + v.name + ', de ' + v.city + ', Brasil. Nos conocimos en ' + L('[nome do evento]', '[event name]') + '.\n' + body + '\n¡Sigamos en contacto!',
    goals: city => ({
      battle: [' Vine a competir y me encantaría conocer gente nueva.', '¡Buena batalla! Respeto por tus rondas. ¿Te puedo etiquetar en el video?'],
      workshop: [' Vine al workshop y quiero aprender todo lo que pueda.', '¡Gracias por el workshop! Me ayudó mucho. ¿Tienes algún consejo para seguir practicando?'],
      train: [' Me encantaría entrenar contigo mientras estoy aquí. ¿Conoces un buen lugar?', '¿Vas a entrenar esta semana? Me encantaría ir a tu sesión.'],
      invite: [' Estamos organizando una jam en Brasil y me encantaría invitarte.', 'Estamos organizando una jam en ' + city + ' y nos encantaría tenerte como juez o profesor. ¿Te puedo enviar los detalles?']
    })
  }
}[TARGET];
/* Limpa o Instagram digitado: aceita @usuario, usuario ou o link do perfil */
const handleOf = v => String(v || '').trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');
/* Monta a apresentação e a DM do Kit com os dados do formulário */
function buildKit() {
  const raw = Object.fromEntries(kitFields.map(id => [id, el(id).value.trim()]));
  state.kit = raw; save();
  const v = {name: raw.inName || L('[seu nome]', '[your name]'), city: raw.inCity || L('[sua cidade]', '[your city]'), type: raw.inType};
  const years = raw.inYears === '' ? null : Number(raw.inYears), h = handleOf(raw.inInsta), insta = h ? '@' + h : '';
  const [goalLine, dmBody] = KIT.goals(v.city)[raw.inGoal];
  el('introText').textContent = KIT.intro(v, (years === null ? '' : KIT.years(years)) + (raw.inCrew ? KIT.crew(raw.inCrew) : '') + KIT.style(raw.inStyle) + goalLine + (insta ? KIT.insta(insta) : ''));
  el('dmText').textContent = KIT.dm(v, dmBody) + (insta ? ' ' + insta : '');
}
el('inName').addEventListener('change', () => {
  const n = normalize(el('inName').value);
  if (/^b-?girl/.test(n)) el('inType').value = 'b-girl'; else if (/^b-?boy/.test(n)) el('inType').value = 'b-boy';
  buildKit();
});
kitFields.forEach(id => el(id).addEventListener('input', buildKit));
el('introForm').onsubmit = e => e.preventDefault();
buildKit();
document.querySelectorAll('[data-say]').forEach(b => { b.onclick = () => speak(el(b.dataset.say).textContent); });
document.querySelectorAll('[data-copy]').forEach(b => { b.onclick = () => copyText(el(b.dataset.copy).textContent); });
/* Lista de frases com categoria: usada no Kit e na Agenda */
function fillPhrases(catId, listId, groups) {
  const render = () => el(listId).replaceChildren(...groups[el(catId).value].map(([text, pt]) => make('li', {},
    make('div', {}, make('em', {textContent: text, lang: TARGET}), make('small', {textContent: L('', 'Portuguese: ') + pt})), listenButton(text))));
  el(catId).replaceChildren(...Object.keys(groups).map(c => new Option(T(c), c)));
  el(catId).onchange = render; render();
}
fillPhrases('phraseCat', 'phraseList', phrases);

/* =========================================================
   17. Agenda de eventos internacionais (fixos + sugeridos pela comunidade) e mensagem para o organizador
   ========================================================= */
const evDate = d => new Date(d + 'T12:00:00');
/* Período do evento escrito no idioma (ex.: 18–25 de jul. de 2027) */
const evRange = (e, locale, opts) => new Intl.DateTimeFormat(locale, opts).formatRange(evDate(e.start), evDate(e.end));
const evToday = dayKey();
/* Eventos da agenda = lista fixa de dados.js + eventos da comunidade aprovados no Supabase */
const byStart = (a, b) => a.start.localeCompare(b.start);
let events = BV.events.filter(e => e.end >= evToday).sort(byStart);
const EV_MSG = {
  en: {
    cat: {'1vs1': t => 'the 1vs1 ' + (t === 'b-girl' ? 'b-girl' : 'b-boy') + ' battle', crew: () => 'the crew battle', workshop: () => 'the workshops'},
    hi: v => 'Hi! I’m ' + v.name + ', a ' + v.type + ' from ' + v.city + ', Brazil' + (v.crew ? ', repping ' + v.crew : '') + '.',
    signup: (v, e) => 'I’d like to sign up for ' + v.cat + ' at ' + e + '. How can I register, and is there a registration fee?\nThank you!',
    visa: (v, e) => 'I’m planning to travel to ' + e + ' to take part in ' + v.cat + '. Could you send me an invitation letter for my visa application? I can send my passport details by email.\nThank you very much!',
    info: (v, e) => 'I’m coming to ' + e + ' for ' + v.cat + '. Do you have a partner hotel or a hostel near the venue? Could you also share the schedule?\nThanks a lot!',
    thanks: (v, e) => 'Thank you for ' + e + '! Everything was really well organized and the vibe was amazing. Where can I find the photos and videos? I’d love to come back next year.',
    insta: i => '\nInstagram: ' + i, locale: 'en-GB'
  },
  es: {
    cat: {'1vs1': t => 'la batalla 1vs1 ' + (t === 'b-girl' ? 'b-girl' : 'b-boy'), crew: () => 'la batalla de crews', workshop: () => 'los workshops'},
    hi: v => '¡Hola! Soy ' + v.name + ', ' + v.type + ' de ' + v.city + ', Brasil' + (v.crew ? ', de ' + v.crew : '') + '.',
    signup: (v, e) => 'Me gustaría inscribirme en ' + v.cat + ' de ' + e + '. ¿Cómo me inscribo? ¿Hay que pagar inscripción?\n¡Gracias!',
    visa: (v, e) => 'Pienso viajar a ' + e + ' para participar en ' + v.cat + '. ¿Me pueden enviar una carta de invitación para solicitar el visado? Puedo enviar los datos de mi pasaporte por correo.\n¡Muchas gracias!',
    info: (v, e) => 'Voy a ir a ' + e + ' para ' + v.cat + '. ¿Tienen un hotel asociado o un hostal cerca del lugar? ¿Me pueden compartir el horario?\n¡Muchas gracias!',
    thanks: (v, e) => '¡Gracias por ' + e + '! Todo estuvo muy bien organizado y el ambiente fue increíble. ¿Dónde puedo encontrar las fotos y los videos? Me encantaría volver el próximo año.',
    insta: i => '\nInstagram: ' + i, locale: 'es'
  }
}[TARGET];
/* Card de um evento na Agenda */
function eventCard(e, i) {
  const d = evDate(e.start), loc = LOCALE;
  const write = make('button', {className: 'primary sm', type: 'button'}, icon('send'), document.createTextNode(L('Escrever ao organizador', 'Message the organizer')));
  write.onclick = () => { el('evPick').value = i; buildEventMsg(); el('evForm').scrollIntoView({behavior: smooth(), block: 'center'}); };
  return make('li', {className: String(i) === el('evPick').value ? 'picked' : ''},
    make('div', {className: 'date', ariaHidden: 'true'}, make('b', {textContent: d.getDate()}), make('span', {textContent: d.toLocaleDateString(loc, {month: 'short'}).replace('.', '')})),
    make('div', {},
      make('h3', {textContent: e.name}),
      make('div', {className: 'meta', textContent: evRange(e, loc, {day: 'numeric', month: 'short', year: 'numeric'}) + ' · ' + T(e.city) + ', ' + T(e.country)}),
      make('div', {className: 'tags'}, ...[T(e.kind), T(e.region), L('Organização fala ', 'Organizers speak ') + langName(e.talk), e.community && L('Enviado pela comunidade', 'Community submitted')]
        .filter(Boolean).map(t => make('span', {textContent: t}))),
      make('div', {className: 'row'}, write, make('a', {className: 'btn ghost sm', href: e.url, target: '_blank', rel: 'noopener noreferrer', textContent: L('Site', 'Website')}),
        e.community ? reportButton({id: e.id, label: e.name + ' · ' + e.city + ', ' + e.country, kind: 'event'}) : '')));
}
/* Desenha a lista da Agenda com busca e filtro de região */
function renderEvents() {
  const q = normalize(el('evSearch').value), region = el('evRegion').value;
  const list = events.map((e, i) => [e, i]).filter(([e]) => (!region || e.region === region)
    && (!q || normalize([e.name, e.city, e.country, T(e.city), T(e.country), e.kind].join(' ')).includes(q)));
  const checked = new Date(BV.eventsChecked + 'T12:00:00').toLocaleDateString(LOCALE, {month: 'long', year: 'numeric'});
  el('evStatus').textContent = list.length + L(' evento(s). Datas conferidas em ', ' event(s). Dates checked in ') + checked + L('. Confirme no site do evento antes de comprar passagem.', '. Confirm on the event website before booking a flight.');
  el('evList').replaceChildren(...list.map(([e, i]) => eventCard(e, i)));
}
/* Monta a mensagem para o organizador do evento escolhido */
function buildEventMsg() {
  const e = events[el('evPick').value]; if (!e) return;
  const k = state.kit, h = handleOf(k.inInsta);
  const v = {name: k.inName || L('[seu nome]', '[your name]'), city: k.inCity || L('[sua cidade]', '[your city]'), type: k.inType || 'b-boy', crew: k.inCrew};
  v.cat = EV_MSG.cat[el('evCat').value](v.type);
  const name = e.name + ' (' + evRange(e, EV_MSG.locale, {day: 'numeric', month: 'long'}) + ')';
  el('evMsg').textContent = EV_MSG.hi(v) + '\n' + EV_MSG[el('evGoal').value](v, name) + (h ? EV_MSG.insta('@' + h) : '');
  el('evSite').href = e.url;
  const note = e.talk === TARGET ? '' : e.talk === 'pt' ? L('A organização fala português: dá para escrever em português também.', 'The organizers speak Portuguese, so you can also write in Portuguese.')
    : e.talk === 'es' ? L('A organização fala espanhol. Para a mensagem sair em espanhol, escolha Espanhol em “Estou aprendendo”.', 'The organizers speak Spanish. To get the message in Spanish, pick Spanish under “I am learning”.') : '';
  el('evTalk').textContent = note; el('evTalk').hidden = !note;
  renderEvents();
}
/* Preenche a lista "Evento" do formulário, mantendo o evento escolhido */
function fillEventPick(keep = null) {
  el('evPick').replaceChildren(...events.map((e, i) => new Option(e.name + ' · ' + evRange(e, LOCALE, {day: 'numeric', month: 'short'}), i)));
  const i = keep ? events.indexOf(keep) : -1; if (i >= 0) el('evPick').value = i;
}
fillEventPick();
el('evMore').replaceChildren(document.createTextNode(L('Mais eventos, inclusive na América Latina: ', 'More events, including in Latin America: ')),
  make('a', {href: BV.eventsMore, target: '_blank', rel: 'noopener noreferrer', textContent: 'and8.dance'}));
let evTimer;
el('evSearch').oninput = () => { clearTimeout(evTimer); evTimer = setTimeout(renderEvents, 120); };
el('evRegion').onchange = renderEvents;
['evPick', 'evGoal', 'evCat'].forEach(id => { el(id).onchange = buildEventMsg; });
el('evForm').onsubmit = e => e.preventDefault();
kitFields.forEach(id => el(id).addEventListener('input', buildEventMsg));
fillPhrases('evPhraseCat', 'evPhraseList', BV.eventPhrases[TARGET]);
buildEventMsg();

/* Agenda colaborativa: busca os eventos aprovados e liga o botão "Sugerir um evento".
   Roda quando a Agenda aparece na tela (depois que o resto do app.js já carregou). */
const EV_COLS = 'id,name,start_date,end_date,city,country,region,kind,talk,url';
async function loadCommunityEvents() {
  if (!SB) return;
  let rows;
  try { rows = await sb('/rest/v1/community_events?select=' + EV_COLS + '&order=start_date.asc&limit=200') || []; }
  catch (err) { if (err.status !== 404 && !/community_events/.test(err.detail)) el('evSuggest').hidden = false; return; } /* tabela ainda não criada: sem botão */
  el('evSuggest').hidden = false;
  const keep = events[el('evPick').value];
  const extra = rows.map(r => ({id: r.id, name: r.name, start: r.start_date, end: r.end_date, city: r.city, country: r.country, region: r.region, kind: r.kind, talk: r.talk, url: r.url, community: true}));
  events = [...BV.events.filter(e => e.end >= evToday), ...extra].sort(byStart);
  fillEventPick(keep); buildEventMsg();
}
/* Converte @perfil ou instagram.com/perfil em link https */
function eventUrl(v) {
  v = String(v).trim();
  if (/^@[A-Za-z0-9._]{1,30}$/.test(v)) return 'https://instagram.com/' + v.replace(/^@/, '');
  if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
  return v.replace(/^http:\/\//i, 'https://');
}
el('evSuggest').onclick = () => {
  el('eStatus').textContent = ''; el('eOk').checked = false;
  el('eStart').min = el('eEnd').min = evToday;
  el('eTalk').value = TARGET; el('eventDialog').showModal();
};
el('eStart').onchange = () => { el('eEnd').min = el('eStart').value; if (!el('eEnd').value || el('eEnd').value < el('eStart').value) el('eEnd').value = el('eStart').value; };
el('eCancel').onclick = () => el('eventDialog').close();
el('eventForm').onsubmit = async e => {
  e.preventDefault();
  const start = el('eStart').value, end = el('eEnd').value, url = eventUrl(el('eUrl').value);
  const days = (evDate(end) - evDate(start)) / 864e5;
  if (start < evToday || days < 0 || days > 30) { el('eStatus').textContent = L('Confira as datas: o evento precisa ser futuro e durar até 30 dias.', 'Check the dates: the event must be in the future and last up to 30 days.'); return; }
  if (!/^https:\/\/[^\s.]+\.[^\s]{2,}$/.test(url)) { el('eStatus').textContent = L('Link inválido. Cole o site ou o Instagram oficial do evento.', 'Invalid link. Paste the official website or Instagram of the event.'); return; }
  const body = {name: el('eName').value.trim(), start_date: start, end_date: end, city: el('eCity').value.trim(), country: el('eCountry').value.trim(),
    region: el('eRegion').value, kind: el('eKind').value, talk: el('eTalk').value, url, contact: el('eContact').value.trim() || null};
  el('eSend').disabled = true; el('eStatus').textContent = L('Enviando…', 'Sending…');
  try {
    await sb('/rest/v1/community_events', {method: 'POST', headers: {Prefer: 'return=minimal'}, body: JSON.stringify(body)});
    addXP(10); toast(L('Evento enviado! Ele aparece na agenda depois da revisão.', 'Event sent! It shows up in the calendar after review.'), 'xp');
    for (const id of ['eName', 'eStart', 'eEnd', 'eCity', 'eCountry', 'eUrl']) el(id).value = '';
    el('eventDialog').close();
  } catch (err) {
    el('eStatus').textContent = /evento_duplicado/.test(err.detail) ? L('Esse evento já foi sugerido. Valeu!', 'This event was already suggested. Thanks!')
      : /limite_por_hora/.test(err.detail) ? L('Muitas sugestões agora. Tente de novo daqui a pouco.', 'Too many suggestions right now. Try again soon.')
      : /data_invalida/.test(err.detail) ? L('Confira as datas: o evento precisa ser futuro e durar até 30 dias.', 'Check the dates: the event must be in the future and last up to 30 days.')
      : L('Não deu para enviar agora. Tente de novo em instantes.', 'Could not send right now. Try again in a moment.');
  } finally { el('eSend').disabled = false; }
};
if ('IntersectionObserver' in window) {
  const o = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { o.disconnect(); loadCommunityEvents(); } }, {rootMargin: '300px'});
  o.observe(el('agenda'));
} else setTimeout(loadCommunityEvents);

/* =========================================================
   18. Sala ao vivo (PeerJS para apresentar os aparelhos, WebRTC para a chamada)
   ========================================================= */
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PREFIX = 'breakverso-v3-';
/* Gera um código de sala de 6 caracteres sem letras parecidas (0/O, 1/I) */
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), n => ALPHA[n % ALPHA.length]).join('');
/* Escreve o código como ABC-123 */
const pretty = c => c.slice(0, 3) + '-' + c.slice(3);
/* Tira traços e espaços do código digitado */
const cleanCode = c => String(c).toUpperCase().replace(/[^A-Z0-9]/g, '');
/* Caminhos de rede da chamada: STUN (grátis) + TURN do Metered quando config.turnApi estiver preenchido.
   O TURN retransmite a chamada quando a conexão direta não passa (4G, redes de empresa ou escola). */
const STUN = config.iceServers || [{urls: 'stun:stun.l.google.com:19302'}];
let iceCache = null;
async function getIceServers() {
  if (!config.turnApi) return STUN;
  if (iceCache && Date.now() - iceCache.at < 30 * 60 * 1000) return iceCache.list;   /* reaproveita por 30 min */
  try {
    const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 4000);
    const turn = await fetch(config.turnApi, {signal: ctrl.signal}).then(r => r.ok ? r.json() : []);
    clearTimeout(t);
    const list = [...STUN, ...(Array.isArray(turn) ? turn.filter(x => x && x.urls) : [])];
    iceCache = {at: Date.now(), list}; return list;
  } catch { return STUN; }                                                          /* sem TURN, tenta só direto */
}
let peer = null, stream = null, media = null, dataConn = null, rawPC = null, timer = null, roomCode = '', roomBusy = false;
/* Mostra o estado da sala */
const callStatus = v => { el('callStatus').textContent = v; };
/* Mostra um erro da sala em palavras simples */
const callError = e => callStatus(e?.name === 'NotAllowedError' ? permissionMsg() : peerErrors[e?.type] || e?.message || String(e));
/* A pessoa escolheu chamada com vídeo? */
const wantVideo = () => document.querySelector('input[name=callType]:checked').value === 'video';
const serviceDown = L('O serviço de salas não respondeu. Tente de novo em instantes ou use o Modo manual abaixo.', 'The room service did not respond. Try again in a moment or use Manual mode below.');
const peerErrors = {
  'peer-unavailable': L('Sala não encontrada. Confira o código ou peça para a pessoa criar a sala de novo e manter a página aberta.', 'Room not found. Check the code, or ask the person to create the room again and keep the page open.'),
  'network': L('Sem conexão com o serviço de salas. Confira a internet ou use o Modo manual abaixo.', "Can't reach the room service. Check your internet or use Manual mode below."),
  'server-error': serviceDown, 'socket-error': serviceDown,
  'socket-closed': L('A conexão com o serviço de salas caiu. Tente de novo.', 'Lost connection to the room service. Try again.'),
  'browser-incompatible': L('Este navegador não suporta chamadas. Use Chrome, Edge, Firefox ou Safari atualizados.', 'This browser does not support calls. Use an up-to-date Chrome, Edge, Firefox or Safari.'),
  'ssl-unavailable': L('O serviço de salas exige HTTPS.', 'The room service requires HTTPS.')
};
/* Mostra o selo do estado da chamada (Ao vivo, Aguardando...) */
function setLive(text, live = false) {
  el('callState').textContent = text; el('callPill').classList.toggle('live', live);
  clearInterval(timer); el('callTimer').textContent = '';
  if (live) {
    const start = Date.now();
    timer = setInterval(() => { const s = Math.floor((Date.now() - start) / 1000); el('callTimer').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000);
  }
}
/* Mostra ou esconde a tela da chamada */
function showStage(on, keepSetup = false) {
  el('stage').hidden = !on; el('callSetup').hidden = on && !keepSetup;
  if (on) el('stage').scrollIntoView({behavior: smooth(), block: 'start'});
}
/* Texto sobre o vídeo enquanto espera a outra pessoa */
function setWaiting(text) { el('waiting').hidden = !text; el('waiting').textContent = text || ''; }
/* Pede microfone (e câmera) ao navegador; sem câmera, segue só com áudio */
async function getMedia(video) {
  if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) throw new Error(L('Este navegador não faz chamadas. Use Chrome, Edge, Firefox ou Safari atualizados, por HTTPS.', "This browser can't make calls. Use an up-to-date Chrome, Edge, Firefox or Safari over HTTPS."));
  try { stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}, video: video ? {width: {ideal: 1280}, height: {ideal: 720}} : false}); }
  catch (e) {
    if (!video || !['NotFoundError', 'NotReadableError', 'OverconstrainedError'].includes(e.name)) throw e;
    stream = await navigator.mediaDevices.getUserMedia({audio: true});
    toast(L('Câmera indisponível. Entrando só com áudio.', 'Camera not available. Joining with audio only.'));
  }
  el('local').srcObject = stream; el('camera').hidden = !stream.getVideoTracks().length;
  el('mic').setAttribute('aria-pressed', 'true'); el('camera').setAttribute('aria-pressed', 'true');
}
/* Coloca o áudio e vídeo da outra pessoa na tela (uma vez só) */
function attachRemote(remote) {
  if (el('remote').srcObject === remote) return; /* chega um evento por faixa (áudio e vídeo) */
  el('remote').srcObject = remote; setWaiting(''); setLive(L('Ao vivo', 'Live'), true);
  toast(L('Conectado! Bom treino.', 'Connected! Have a great session.')); addXP(30);
}
/* Acompanha a conexão direta e avisa quando cair ou reconectar */
function watchPC(pc) {
  pc?.addEventListener('connectionstatechange', () => {
    const s = pc.connectionState;
    if (s === 'failed') { setLive(L('Falhou', 'Failed')); callStatus(L('A conexão direta falhou. Redes muito fechadas (empresa, faculdade, alguns 4G) podem exigir um servidor TURN. Tente outra rede.', 'The direct connection failed. Very strict networks (offices, universities, some mobile data) may need a TURN server. Try another network.')); }
    if (s === 'disconnected') setLive(L('Reconectando…', 'Reconnecting…'));
    if (s === 'connected') setLive(L('Ao vivo', 'Live'), true);
  });
}
/* Coloca uma mensagem no chat da chamada */
function chatLine(who, text) {
  el('callChat').append(make('div', {className: 'chatline'}, make('b', {textContent: who + ': '}), document.createTextNode(text)));
  el('callChat').scrollTop = el('callChat').scrollHeight;
}
/* Liga o canal de texto (chat) da chamada */
function bindData(conn) {
  dataConn = conn;
  conn.on('data', d => { if (typeof d === 'string') chatLine(L('Parceiro', 'Partner'), d.slice(0, 500)); });
  conn.on('close', () => { if (dataConn === conn) dataConn = null; });
}
/* Liga o áudio e vídeo da chamada */
function bindMedia(call) {
  media?.close?.(); media = call;
  call.on('stream', attachRemote);
  call.on('error', () => {});
  call.on('close', () => {
    if (media !== call) return;
    media = null; el('remote').srcObject = null;
    setWaiting(roomCode ? L('A outra pessoa saiu. A sala continua aberta.', 'The other person left. The room is still open.') : L('Chamada encerrada.', 'Call ended.'));
    setLive(roomCode ? L('Aguardando', 'Waiting') : L('Encerrada', 'Ended'));
  });
  watchPC(call.peerConnection);
}
/* Conecta ao serviço PeerJS com um id (o código da sala) */
async function openPeer(id) {
  if (!window.Peer) throw new Error(L('O componente de chamadas não carregou. Atualize a página.', 'The call component did not load. Refresh the page.'));
  const iceServers = await getIceServers();
  return new Promise((resolve, reject) => {
    const p = new Peer(id, {...(config.peerServer || {}), config: {iceServers}, debug: 0});
    const fail = e => { p.off('open', ok); p.destroy(); reject(e); };
    const ok = () => { p.off('error', fail); resolve(p); };
    p.once('open', ok); p.once('error', fail);
    setTimeout(() => { if (!p.open && !p.destroyed) fail(Object.assign(new Error('timeout'), {type: 'server-error'})); }, 12000);
  });
}
/* Liga os eventos do PeerJS (chamada recebida, erros) */
function wirePeer(p) {
  p.on('error', e => { callError(e); if (e.type === 'peer-unavailable') leaveCall(false); });
  p.on('disconnected', () => setTimeout(() => { if (!p.destroyed && p.disconnected) p.reconnect(); }, 1500));
}
/* Texto e link do convite da sala */
function roomInvite() {
  const base = config.siteUrl ? config.siteUrl.replace(/#.*$/, '') : location.protocol === 'https:' ? location.origin + location.pathname : '';
  const code = pretty(roomCode), link = base ? base + '#sala=' + code : '';
  return {link, text: link
    ? L('Bora treinar idiomas no BreakVerso? Entre na minha sala: ', 'Let’s talk on BreakVerso! Join my room: ') + link + L(' (código ', ' (code ') + code + ')'
    : L('Bora treinar idiomas no BreakVerso? Abra o BreakVerso, vá em Sala ao vivo e entre com o código ', 'Let’s talk on BreakVerso! Open BreakVerso, go to Live room and join with the code ') + code};
}
/* Mostra o código da sala criada e os botões de convite */
function showRoom() {
  const inv = roomInvite();
  el('roomBox').hidden = false; el('roomCode').textContent = pretty(roomCode);
  el('waRoom').href = 'https://wa.me/?text=' + encodeURIComponent(inv.text);
  el('copyRoom').lastChild.textContent = inv.link ? L('Copiar link', 'Copy link') : L('Copiar convite', 'Copy invite');
  el('shareRoom').hidden = !navigator.share;
  el('roomHint').textContent = inv.link ? L('Mande o link. A sala fica aberta enquanto esta página estiver aberta.', 'Send the link. The room stays open while this page is open.')
    : L('Você está na versão local: mande o código. A outra pessoa abre o BreakVerso e entra com ele.', 'You are on the local version: send the code. The other person opens BreakVerso and joins with it.');
}
el('copyRoom').onclick = () => { const inv = roomInvite(); copyText(inv.link || inv.text); };
el('shareRoom').onclick = async () => { const inv = roomInvite(); try { await navigator.share({title: 'BreakVerso', text: inv.text, ...(inv.link ? {url: inv.link} : {})}); } catch {} };
/* Roda uma ação da sala tratando erros num lugar só */
async function roomAction(fn) {
  if (roomBusy) return; roomBusy = true;
  try { await fn(); } catch (e) { leaveCall(false); callError(e); } finally { roomBusy = false; }
}
el('createRoom').onclick = () => roomAction(async () => {
  el('createRoom').disabled = true; callStatus(L('Criando sala…', 'Creating room…'));
  try {
    leaveCall(false); await getMedia(wantVideo());
    for (let i = 0; i < 4 && !peer; i++) {
      roomCode = newCode();
      try { peer = await openPeer(PREFIX + roomCode.toLowerCase()); } catch (e) { if (e.type !== 'unavailable-id') throw e; }
    }
    if (!peer) throw new Error(L('Não foi possível reservar um código. Tente de novo.', 'Could not reserve a code. Try again.'));
    wirePeer(peer);
    peer.on('call', call => { if (media?.open) { call.close(); return; } call.answer(stream); bindMedia(call); });
    peer.on('connection', bindData);
    showRoom(); showStage(true, true);
    setWaiting(L('Sala ', 'Room ') + pretty(roomCode) + L(' aberta. Aguardando a outra pessoa entrar…', ' is open. Waiting for the other person to join…'));
    setLive(L('Aguardando', 'Waiting')); callStatus(L('Sala criada. Mande o código ou o link para o seu parceiro.', 'Room created. Send the code or link to your partner.'));
  } finally { el('createRoom').disabled = false; }
});
el('joinForm').onsubmit = e => {
  e.preventDefault();
  const code = cleanCode(el('joinCode').value);
  if (code.length !== 6) { callStatus(L('O código tem 6 letras ou números, por exemplo K7Q-4MZ.', 'The code has 6 letters or numbers, e.g. K7Q-4MZ.')); el('joinCode').focus(); return; }
  if (code === roomCode) { callStatus(L('Esse é o código da sua própria sala. Mande-o para outra pessoa.', 'That is your own room code. Send it to someone else.')); return; }
  roomAction(async () => {
    callStatus(L('Entrando na sala ', 'Joining room ') + pretty(code) + '…');
    leaveCall(false); await getMedia(wantVideo());
    peer = await openPeer(undefined); wirePeer(peer);
    showStage(true); setWaiting(L('Conectando à sala ', 'Connecting to room ') + pretty(code) + '…'); setLive(L('Conectando…', 'Connecting…'));
    const host = PREFIX + code.toLowerCase();
    bindMedia(peer.call(host, stream));
    const conn = peer.connect(host, {reliable: true}); conn.on('open', () => bindData(conn));
    callStatus('');
  });
};
/* Encerra a chamada e libera microfone e câmera */
function leaveCall(announce = true) {
  media?.close?.(); dataConn?.close?.(); peer?.destroy?.(); rawPC?.close();
  stream?.getTracks().forEach(t => t.stop());
  media = dataConn = peer = rawPC = stream = null; roomCode = '';
  el('local').srcObject = null; el('remote').srcObject = null;
  el('roomBox').hidden = true; el('callChat').replaceChildren(); el('incoming').value = ''; el('outgoing').value = '';
  setLive(L('Encerrada', 'Ended')); showStage(false);
  if (announce) callStatus(L('Chamada encerrada.', 'Call ended.'));
}
el('hangup').onclick = () => leaveCall(true);
window.addEventListener('pagehide', () => leaveCall(false));
for (const [id, kind, on, off] of [['mic', 'audio', L('Microfone ligado', 'Microphone on'), L('Microfone desligado', 'Microphone off')], ['camera', 'video', L('Câmera ligada', 'Camera on'), L('Câmera desligada', 'Camera off')]]) {
  el(id).onclick = () => {
    const track = stream?.getTracks().find(t => t.kind === kind);
    if (!track) { toast(L('Indisponível nesta chamada.', 'Not available in this call.')); return; }
    track.enabled = !track.enabled; el(id).setAttribute('aria-pressed', track.enabled); toast(track.enabled ? on : off);
  };
}
el('callChatForm').onsubmit = e => {
  e.preventDefault(); const text = el('callMsg').value.trim(); if (!text) return;
  if (!dataConn?.open) { toast(L('O chat funciona quando a outra pessoa estiver conectada pela sala.', 'Chat works once the other person is connected through the room.')); return; }
  dataConn.send(text); chatLine(L('Você', 'You'), text); el('callMsg').value = '';
};
let topic = 0;
/* Mostra o assunto de conversa sorteado */
const renderTopic = () => { el('callPrompt').textContent = callTopics[topic]; };
el('callTopic').onclick = () => { topic = (topic + 1) % callTopics.length; renderTopic(); };
el('callListen').onclick = () => speak(callTopics[topic]);
renderTopic();
el('joinCode').addEventListener('input', e => { const c = cleanCode(e.target.value).slice(0, 6); e.target.value = c.length > 3 ? pretty(c) : c; });
/* Abre a sala direto quando o link tem #sala=CODIGO */
function readHash() {
  const m = location.hash.match(/sala=([A-Za-z0-9-]{6,8})/); if (!m) return;
  el('joinCode').value = pretty(cleanCode(m[1])); el('sala').scrollIntoView();
  toast(L('Convite recebido! Clique em Entrar quando estiver pronto.', "Invite received! Click Join when you're ready."));
  el('joinCode').focus({preventScroll: true});
}
readHash(); window.addEventListener('hashchange', readHash);

/* Modo manual: troca de códigos sem o serviço de salas */
function decode(type) {
  let d;
  try { d = JSON.parse(atob(el('incoming').value.replace(/\s+/g, ''))); } catch { throw new Error(L('Cole o código completo recebido.', 'Paste the full code you received.')); }
  if (d?.type !== type || typeof d.sdp !== 'string') throw new Error(type === 'offer'
    ? L('Este código não é um convite. Quem criou o convite deve colar a resposta e clicar em Confirmar resposta.', 'This code is not an invite. The creator should paste the answer and click Confirm answer.')
    : L('Este código não é uma resposta. Para aceitar um convite, clique em Aceitar convite.', 'This code is not an answer. To accept an invite, click Accept invite.'));
  return d;
}
/* Modo manual: espera o navegador juntar os caminhos de rede */
function gather(pc) {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise(resolve => {
    const done = () => { clearTimeout(t); pc.removeEventListener('icegatheringstatechange', check); resolve(); };
    const check = () => { if (pc.iceGatheringState === 'complete') done(); };
    const t = setTimeout(done, 6000); pc.addEventListener('icegatheringstatechange', check);
  });
}
/* Modo manual: cria a conexão direta sem o serviço de salas */
async function manualPC(video) {
  leaveCall(false); await getMedia(video);
  rawPC = new RTCPeerConnection({iceServers: await getIceServers()});
  stream.getTracks().forEach(t => rawPC.addTrack(t, stream));
  rawPC.ontrack = e => attachRemote(e.streams[0]);
  watchPC(rawPC); showStage(true, true); el('manualMode').open = true; setLive(L('Aguardando', 'Waiting'));
}
/* Modo manual: gera o código de convite ou resposta para copiar */
async function shareDescription(pc, msg) {
  await gather(pc); el('outgoing').value = btoa(JSON.stringify(pc.localDescription)); callStatus(msg);
}
/* Modo manual: roda uma ação mostrando erros na tela */
const manual = fn => async () => { try { await fn(); } catch (e) { callError(e); } };
el('callStart').onclick = manual(async () => {
  await manualPC(wantVideo());
  await rawPC.setLocalDescription(await rawPC.createOffer());
  await shareDescription(rawPC, L('Envie o convite (código à direita) para o parceiro.', 'Send the invite (code on the right) to your partner.'));
});
el('join').onclick = manual(async () => {
  const invite = decode('offer');
  await manualPC(wantVideo() && /^m=video /m.test(invite.sdp));
  await rawPC.setRemoteDescription(invite);
  await rawPC.setLocalDescription(await rawPC.createAnswer());
  await shareDescription(rawPC, L('Envie o código de resposta a quem criou o convite.', 'Send the answer code to the person who created the invite.'));
});
el('apply').onclick = manual(async () => {
  if (rawPC?.signalingState !== 'have-local-offer') throw new Error(L('Crie um convite antes de confirmar a resposta.', 'Create an invite before confirming the answer.'));
  await rawPC.setRemoteDescription(decode('answer')); setLive(L('Conectando…', 'Connecting…'));
});
el('copyCode').onclick = () => { if (!el('outgoing').value) { toast(L('Crie ou aceite um convite primeiro.', 'Create or accept an invite first.')); return; } copyText(el('outgoing').value); };

/* =========================================================
   19. Mural de parceiros (Supabase)
   Publicar cria um código de edição guardado neste aparelho. Com ele dá para editar ou apagar.
   ========================================================= */
const SB = config.supabaseUrl && config.supabaseKey ? {url: config.supabaseUrl.replace(/\/+$/, ''), key: config.supabaseKey} : null;
const PUBLIC_COLS = 'id,created_at,name,city,country,crew,speaks,wants,level,availability,instagram,bio';
const PROFILE_FIELDS = {name: 'mName', instagram: 'mInsta', city: 'mCity', country: 'mCountry', crew: 'mCrew', level: 'mLevel', speaks: 'mSpeaks', wants: 'mWants', availability: 'mAvail', bio: 'mBio'};
const LANG_WORDS = {english: ['english', 'ingles', 'eng'], portugu: ['portugu'], spanish: ['spanish', 'espanhol', 'espanol']};
let partners = [], editing = null; /* editing = {id, token} quando o formulário está editando */
async function sb(path, options = {}) {
  const headers = {apikey: SB.key, 'Content-Type': 'application/json', ...(SB.key.startsWith('eyJ') ? {Authorization: 'Bearer ' + SB.key} : {}), ...options.headers};
  const r = await fetch(SB.url + path, {...options, headers});
  if (!r.ok) {                                             /* erro com a mensagem do banco, p.ex. perfil_duplicado */
    const body = await r.json().catch(() => ({}));
    throw Object.assign(new Error('HTTP ' + r.status), {status: r.status, detail: String(body.message || '')});
  }
  return r.status === 204 ? null : r.json().catch(() => null);
}
/* Chama uma função do banco (update_partner ou delete_partner) */
const rpc = (fn, args) => sb('/rest/v1/rpc/' + fn, {method: 'POST', body: JSON.stringify(args)});
/* Gera o segredo do código de edição (48 caracteres) */
const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('');
/* Código de edição que a pessoa guarda: id.segredo */
const editCodeOf = p => p.id + '.' + p.token;
/* Lê um código de edição colado; devolve null se for inválido */
function parseEditCode(code) { const m = String(code).trim().match(/^([0-9a-f-]{36})\.([0-9a-f]{32,64})$/i); return m ? {id: m[1], token: m[2]} : null; }
/* Busca os perfis do mural (só colunas públicas) */
async function loadPartners() {
  el('muralStatus').textContent = L('Carregando…', 'Loading…');
  try { partners = await sb('/rest/v1/partners?select=' + PUBLIC_COLS + '&order=created_at.desc&limit=200') || []; renderPartners(); }
  catch { el('muralStatus').textContent = L('Não deu para carregar o mural agora. Confira a internet.', 'Could not load the board right now. Check your internet.'); }
}
/* Desenha o mural com busca e filtro de idioma */
function renderPartners() {
  const q = normalize(el('muralSearch').value), lang = el('muralLang').value;
  const list = partners.filter(p => (!q || normalize([p.name, p.city, p.country, p.crew, p.speaks, p.wants, p.bio].join(' ')).includes(q))
    && (!lang || LANG_WORDS[lang].some(w => normalize(p.speaks || '').includes(w))));
  el('muralStatus').textContent = partners.length ? list.length + L(' breaker(s) no mural', ' breaker(s) on the board') : L('Ninguém publicou ainda. Seja o primeiro!', 'Nobody has posted yet. Be the first!');
  el('muralList').replaceChildren(...list.map(partnerCard));
  el('muralEdit').hidden = !state.myPost;
}
/* Card de um perfil do mural */
function partnerCard(p) {
  const h = handleOf(p.instagram), initial = (p.name || '?').replace(/^b-?(boy|girl)\s*/i, '').trim().charAt(0).toUpperCase() || 'B';
  const call = make('button', {className: 'primary sm', type: 'button'}, icon('video'), document.createTextNode(L('Chamar para a sala', 'Invite to a room')));
  call.onclick = () => inviteFromBoard(h);
  const tags = [T(p.level), p.speaks && L('Fala: ', 'Speaks: ') + p.speaks, p.wants && L('Quer: ', 'Wants: ') + p.wants, p.availability].filter(Boolean);
  return make('li', {className: state.myPost?.id === p.id ? 'mine' : ''},
    make('div', {className: 'who'}, make('span', {className: 'avatar', textContent: initial}),
      make('div', {}, make('h3', {textContent: p.name}), make('div', {className: 'meta', textContent: [p.city, p.country].filter(Boolean).join(', ') + (p.crew ? ' · ' + p.crew : '')}))),
    make('div', {className: 'tags'}, ...tags.map(t => make('span', {textContent: t}))),
    p.bio ? make('p', {className: 'bio', textContent: p.bio}) : '',
    make('div', {className: 'row'}, call, make('a', {className: 'btn ghost sm', href: 'https://instagram.com/' + encodeURIComponent(h), target: '_blank', rel: 'noopener noreferrer', textContent: '@' + h}),
      state.myPost?.id === p.id ? '' : reportButton(p)));
}
/* Denúncia de perfil do mural, spot ou evento: abre o diálogo; cada item só pode ser denunciado uma vez por aparelho */
let reporting = null;
const REPORT_KINDS = {
  partner: {table: 'reports', col: 'partner_id', title: ['Denunciar perfil', 'Report profile'], first: 'spam'},
  spot: {table: 'spot_reports', col: 'spot_id', title: ['Denunciar spot', 'Report spot'], first: 'nao_existe'},
  event: {table: 'event_reports', col: 'event_id', title: ['Denunciar evento', 'Report event'], first: 'evento_falso'}
};
/* Botão de denunciar. item = perfil do mural ou {id, label, kind: 'spot' | 'event'} */
function reportButton(item) {
  const kind = item.kind === 'spot' || item.kind === 'event' ? item.kind : 'partner', cfg = REPORT_KINDS[kind];
  const label = kind === 'partner' ? item.name + ' · @' + handleOf(item.instagram) : item.label;
  const b = make('button', {className: 'ghost sm report-btn', type: 'button', title: L(...cfg.title)}, icon('flag'));
  b.setAttribute('aria-label', L('Denunciar ', 'Report ') + (kind === 'partner' ? item.name : item.label));
  b.onclick = () => {
    if ((state.reported || []).includes(item.id)) { toast(L('Você já denunciou isto. Obrigado!', 'You already reported this. Thanks!')); return; }
    reporting = {id: item.id, table: cfg.table, col: cfg.col};
    el('reportTitle').textContent = L(...cfg.title);
    for (const o of el('rReason').options) o.hidden = !!o.dataset.for && !o.dataset.for.split(' ').includes(kind);
    el('rReason').value = cfg.first;
    el('reportWho').textContent = label; el('rNote').value = ''; el('rStatus').textContent = ''; el('reportDialog').showModal();
  };
  return b;
}
/* Abre a DM do Instagram e copia o convite da sala, se houver */
function inviteFromBoard(handle) {
  window.open('https://ig.me/m/' + encodeURIComponent(handle), '_blank', 'noopener');
  if (peer && roomCode) { copyText(roomInvite().text); toast(L('Convite da sua sala copiado. Cole na DM!', 'Your room invite is copied. Paste it in the DM!')); return; }
  el('sala').scrollIntoView({behavior: smooth()});
  toast(L('Crie sua sala aqui e mande o link na DM.', 'Create your room here and send the link in the DM.'));
  el('createRoom').focus({preventScroll: true});
}
/* Abre o formulário do mural: vazio para publicar, preenchido para editar */
function openMuralForm(row = null, auth = null) {
  editing = auth; el('mStatus').textContent = ''; el('mOk').checked = !!row;
  el('muralDlgTitle').textContent = row ? L('Editar meu perfil', 'Edit my profile') : L('Publicar no mural', 'Post on the board');
  el('mSend').textContent = row ? L('Salvar', 'Save') : L('Publicar', 'Post');
  el('mDelete').hidden = !row; el('mCodeBox').hidden = !auth; if (auth) el('mCode').value = editCodeOf(auth);
  if (row) for (const [col, id] of Object.entries(PROFILE_FIELDS)) el(id).value = row[col] ?? '';
  else {
    const k = state.kit;
    const defaults = {mName: k.inName, mInsta: k.inInsta, mCity: k.inCity, mCrew: k.inCrew,
      mCountry: LANG === 'pt' ? 'Brasil' : '', mSpeaks: {pt: 'Português', en: 'English', es: 'Español'}[LANG], mWants: LANG !== 'pt' ? 'Português' : ES ? 'Español' : 'English'};
    for (const [id, v] of Object.entries(defaults)) if (!el(id).value && v) el(id).value = v;
  }
  el('muralDialog').showModal();
}
/* Busca o próprio perfil e abre para editar */
async function openEditor(auth) {
  try {
    const rows = await sb('/rest/v1/partners?select=' + PUBLIC_COLS + '&id=eq.' + encodeURIComponent(auth.id));
    if (!rows?.length) throw new Error('not found');
    openMuralForm(rows[0], auth);
  } catch { toast(L('Perfil não encontrado. Ele pode ter expirado (60 dias): publique de novo.', 'Profile not found. It may have expired (60 days): post again.')); }
}
if (!SB) { el('muralOn').hidden = true; el('muralOff').hidden = false; }
else {
  let searchTimer;
  el('muralSearch').oninput = () => { clearTimeout(searchTimer); searchTimer = setTimeout(renderPartners, 120); };
  el('muralLang').onchange = renderPartners;
  el('muralOpen').onclick = () => openMuralForm();
  el('muralEdit').onclick = () => openEditor(state.myPost);
  el('editCodeForm').onsubmit = e => {
    e.preventDefault(); const auth = parseEditCode(el('editCode').value);
    if (!auth) { toast(L('Código de edição inválido.', 'Invalid edit code.')); return; }
    state.myPost = auth; save(); el('editCode').value = ''; el('muralCodeBox').open = false; openEditor(auth);
  };
  el('mCancel').onclick = () => el('muralDialog').close();
  el('rCancel').onclick = () => el('reportDialog').close();
  el('reportForm').onsubmit = async e => {
    e.preventDefault(); if (!reporting) return;
    el('rSend').disabled = true;
    try {
      await sb('/rest/v1/' + reporting.table, {method: 'POST', headers: {Prefer: 'return=minimal'},
        body: JSON.stringify({[reporting.col]: reporting.id, reason: el('rReason').value, note: el('rNote').value.trim() || null})});
      state.reported = [...(state.reported || []), reporting.id].slice(-200); save();
      el('reportDialog').close(); toast(L('Denúncia enviada. Obrigado por cuidar da comunidade!', 'Report sent. Thanks for looking after the community!'));
    } catch { el('rStatus').textContent = L('Não deu para enviar agora. Tente de novo em instantes.', 'Could not send right now. Try again in a moment.'); }
    finally { el('rSend').disabled = false; }
  };
  el('mCodeCopy').onclick = () => copyText(el('mCode').value);
  el('mDelete').onclick = async () => {
    if (!editing || !confirm(L('Apagar seu perfil do mural? Isso não pode ser desfeito.', 'Delete your profile from the board? This cannot be undone.'))) return;
    try {
      if (!await rpc('delete_partner', {p_id: editing.id, p_token: editing.token})) throw new Error('denied');
      delete state.myPost; save(); el('muralDialog').close(); toast(L('Perfil apagado.', 'Profile deleted.')); loadPartners();
    } catch { el('mStatus').textContent = L('Não deu para apagar. Confira o código de edição.', 'Could not delete. Check your edit code.'); }
  };
  el('muralForm').onsubmit = async e => {
    e.preventDefault();
    const h = handleOf(el('mInsta').value);
    if (!/^[A-Za-z0-9._]{1,30}$/.test(h)) { el('mStatus').textContent = L('Instagram inválido. Use só o @usuario.', 'Invalid Instagram. Use just your @username.'); return; }
    if (!editing && state.lastPost && Date.now() - state.lastPost < 20 * 3600 * 1000) { el('mStatus').textContent = L('Você já publicou hoje. Para mudar algo, use Editar meu perfil.', 'You already posted today. To change something, use Edit my profile.'); return; }
    const body = Object.fromEntries(Object.entries(PROFILE_FIELDS).map(([col, id]) => [col, el(id).value.trim() || null]));
    body.instagram = '@' + h;
    el('mSend').disabled = true; el('mStatus').textContent = L('Salvando…', 'Saving…');
    try {
      if (editing) {
        if (!await rpc('update_partner', {p_id: editing.id, p_token: editing.token, p: body})) throw new Error('denied');
        toast(L('Perfil atualizado!', 'Profile updated!'));
      } else {
        const token = newToken(), post = data => sb('/rest/v1/partners?select=id', {method: 'POST', headers: {Prefer: 'return=representation'}, body: JSON.stringify(data)});
        /* Banco ainda sem a coluna edit_token (mural-editar.sql não rodado): publica sem código de edição */
        const rows = await post({...body, edit_token: token}).catch(err => /edit_token/.test(err.detail) ? post(body).then(() => null) : Promise.reject(err));
        if (rows?.[0]?.id) state.myPost = {id: rows[0].id, token};
        state.lastPost = Date.now(); addXP(20);
        toast(rows ? L('Perfil publicado! Para mudar algo depois, use “Editar meu perfil”.', 'Profile posted! To change something later, use “Edit my profile”.') : L('Perfil publicado!', 'Profile posted!'), 'xp');
      }
      save(); el('muralDialog').close(); loadPartners();
    } catch (err) {
      el('mStatus').textContent = /perfil_duplicado/.test(err.detail) ? L('Já existe um perfil com esse Instagram publicado hoje. Use “Editar meu perfil”.', 'A profile with this Instagram was already posted today. Use “Edit my profile”.')
        : /limite_por_hora/.test(err.detail) ? L('Muitos perfis novos agora. Tente de novo daqui a pouco.', 'Too many new profiles right now. Try again soon.')
        : L('Não deu para salvar agora. Tente de novo em instantes.', 'Could not save right now. Try again in a moment.');
    } finally { el('mSend').disabled = false; }
  };
  if ('IntersectionObserver' in window) {
    const o = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { o.disconnect(); loadPartners(); } }, {rootMargin: '300px'});
    o.observe(el('mural'));
  } else loadPartners();
}

/* =========================================================
   20. Spots de treino (mapa Leaflet + OpenStreetMap, tabela spots no Supabase)
   O mapa só é carregado quando a seção aparece na tela. Leaflet fica em window.leaflet
   (o nome L já é a função de tradução do i18n.js).
   ========================================================= */
const SPOT_COLS = 'id,name,kind,city,country,place,schedule,free,instagram,notes,lat,lng,created_at';
const SPOT_KINDS = {praca: ['Praça / rua', 'Park / street'], estudio: ['Estúdio / academia', 'Studio / gym'], treino: ['Treino aberto', 'Open session'], outro: ['Outro', 'Other']};
const SPOT_COLORS = {praca: '#3ddc97', estudio: '#b091ff', treino: '#ff5479', outro: '#ffcc66'};
let spots = [], spotMap = null, spotLayer = null, spotMarkers = new Map(), spotPicking = false, spotPin = null, spotDraft = null;
/* Nome do tipo de spot no idioma da interface */
const spotKindName = k => L(...(SPOT_KINDS[k] || SPOT_KINDS.outro));
/* Carrega um arquivo JS ou CSS uma vez só */
function loadAsset(src) {
  return new Promise((ok, fail) => {
    const css = src.endsWith('.css'), n = css ? make('link', {rel: 'stylesheet', href: src}) : make('script', {src});
    n.onload = ok; n.onerror = fail; document.head.append(n);
  });
}
/* Cria o mapa: fundo OpenStreetMap escurecido, zoom e clique para cadastrar */
async function initSpotMap() {
  await Promise.all([loadAsset('leaflet.css'), loadAsset('leaflet.js')]);
  const LF = window.leaflet;
  spotMap = LF.map('spotMap', {worldCopyJump: true, scrollWheelZoom: false, minZoom: 2}).setView([0, 0], 2);
  el('spotMap').querySelector('p')?.remove();
  spotMap.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(spotMap);
  spotLayer = LF.layerGroup().addTo(spotMap);
  spotMap.on('focus', () => spotMap.scrollWheelZoom.enable());
  spotMap.on('blur', () => spotMap.scrollWheelZoom.disable());
  spotMap.on('click', e => { if (spotPicking) openSpotForm(e.latlng.lat, e.latlng.lng); });
}
/* Busca os spots no Supabase (só os que não foram escondidos por denúncia) */
async function loadSpots() {
  el('spotStatus').textContent = L('Carregando…', 'Loading…');
  try { spots = await sb('/rest/v1/spots?select=' + SPOT_COLS + '&order=created_at.desc&limit=1000') || []; }
  catch (err) {
    spots = [];
    /* Tabela ainda não criada (spots.sql não rodado): mostra o aviso de "em breve" */
    if (err.status === 404 || /spots/.test(err.detail)) { el('spotsOn').hidden = true; el('spotsOff').hidden = false; return; }
    el('spotStatus').textContent = L('Não deu para carregar os spots agora. Confira a internet.', 'Could not load the spots right now. Check your internet.'); return;
  }
  renderSpots(true);
}
/* Desenha os pontos no mapa e os cards na lista, com busca e filtro de tipo */
function renderSpots(fit = false) {
  const q = normalize(el('spotSearch').value), kind = el('spotKind').value;
  const list = spots.filter(s => (!kind || s.kind === kind) && (!q || normalize([s.name, s.city, s.country, s.place, s.notes, s.instagram].join(' ')).includes(q)));
  el('spotStatus').textContent = spots.length ? list.length + L(' spot(s). Confirme o horário com a crew local antes de ir.', ' spot(s). Confirm the time with the local crew before you go.')
    : L('Nenhum spot ainda. Cadastre o lugar onde você treina!', 'No spots yet. Add the place where you train!');
  el('spotList').replaceChildren(...list.slice(0, 60).map(spotCard));
  if (!spotMap) return;
  const LF = window.leaflet; spotLayer.clearLayers(); spotMarkers.clear();
  for (const s of list) {
    const m = LF.circleMarker([s.lat, s.lng], {radius: 8, weight: 2, color: '#0d0a16', fillColor: SPOT_COLORS[s.kind] || SPOT_COLORS.outro, fillOpacity: .95})
      .bindPopup(() => spotPopup(s)).addTo(spotLayer);
    spotMarkers.set(s.id, m);
  }
  if (fit && list.length) spotMap.fitBounds(list.map(s => [s.lat, s.lng]), {padding: [30, 30], maxZoom: 12});
}
/* Link do Google Maps com a rota até o spot */
const routeUrl = s => 'https://www.google.com/maps/dir/?api=1&destination=' + s.lat.toFixed(6) + ',' + s.lng.toFixed(6);
/* Conteúdo do balão que abre ao tocar num ponto do mapa */
function spotPopup(s) {
  return make('div', {className: 'spot-pop'}, make('b', {textContent: s.name}), make('span', {textContent: spotKindName(s.kind) + ' · ' + [s.city, s.country].join(', ')}),
    s.schedule ? make('span', {textContent: s.schedule}) : '',
    make('a', {href: routeUrl(s), target: '_blank', rel: 'noopener noreferrer', textContent: L('Como chegar', 'Directions')}));
}
/* Card de um spot na lista */
function spotCard(s) {
  const h = handleOf(s.instagram);
  const view = make('button', {className: 'ghost sm', type: 'button'}, icon('pin'), document.createTextNode(L('Ver no mapa', 'Show on map')));
  view.onclick = () => {
    const m = spotMarkers.get(s.id); if (!m) return;
    el('spotMap').scrollIntoView({behavior: smooth(), block: 'center'});
    spotMap.flyTo([s.lat, s.lng], 15, {animate: !reduceMotion, duration: 1.2}); spotMap.once('moveend', () => m.openPopup());
  };
  const tags = [spotKindName(s.kind), s.free ? L('Gratuito', 'Free') : L('Pago', 'Paid'), s.schedule].filter(Boolean);
  return make('li', {className: 'spot'},
    make('span', {className: 'dot', style: 'background:' + (SPOT_COLORS[s.kind] || SPOT_COLORS.outro)}),
    make('div', {}, make('h3', {textContent: s.name}), make('div', {className: 'meta', textContent: [s.city, s.country].join(', ') + (s.place ? ' · ' + s.place : '')}),
      make('div', {className: 'tags'}, ...tags.map(t => make('span', {textContent: t}))),
      s.notes ? make('p', {className: 'bio', textContent: s.notes}) : '',
      make('div', {className: 'row'}, view, make('a', {className: 'btn ghost sm', href: routeUrl(s), target: '_blank', rel: 'noopener noreferrer'}, icon('arrow'), document.createTextNode(L('Como chegar', 'Directions'))),
        h ? make('a', {className: 'btn ghost sm', href: 'https://instagram.com/' + encodeURIComponent(h), target: '_blank', rel: 'noopener noreferrer', textContent: '@' + h}) : '',
        reportButton({id: s.id, label: s.name + ' · ' + [s.city, s.country].join(', '), kind: 'spot'}))));
}
/* Liga ou desliga o modo "toque no mapa para marcar o spot" */
function setSpotPicking(on) {
  spotPicking = on; el('spotPick').hidden = !on; el('spotMap').classList.toggle('picking', on);
  if (on) el('spotMap').scrollIntoView({behavior: smooth(), block: 'center'});
}
/* Abre o formulário de cadastro com o ponto escolhido no mapa */
function openSpotForm(lat, lng) {
  setSpotPicking(false); setSpotPoint(lat, lng);
  el('sStatus').textContent = ''; el('sOk').checked = false;
  const k = state.kit || {};
  if (!el('sCity').value && k.inCity) el('sCity').value = k.inCity;
  if (!el('sCountry').value) el('sCountry').value = LANG === 'pt' ? 'Brasil' : '';
  el('spotDialog').showModal();
}
/* Guarda o ponto escolhido e mostra um alfinete provisório no mapa */
function setSpotPoint(lat, lng) {
  spotDraft = {lat: +lat.toFixed(6), lng: +lng.toFixed(6)};
  el('sWhere').textContent = L('Ponto no mapa: ', 'Map point: ') + spotDraft.lat.toFixed(4) + ', ' + spotDraft.lng.toFixed(4);
  if (spotPin) spotPin.remove();
  spotPin = window.leaflet.circleMarker([lat, lng], {radius: 10, weight: 3, color: '#fff', fillColor: '#ff5479', fillOpacity: 1}).addTo(spotMap);
}
/* Pede a localização do aparelho (só usada para centralizar ou marcar o ponto; não é enviada sozinha) */
function myPosition() {
  return new Promise((ok, fail) => {
    if (!navigator.geolocation) { fail(new Error('geo')); return; }
    navigator.geolocation.getCurrentPosition(p => ok([p.coords.latitude, p.coords.longitude]), fail, {enableHighAccuracy: true, timeout: 10000, maximumAge: 60000});
  });
}
if (!SB) { el('spotsOn').hidden = true; el('spotsOff').hidden = false; }
else {
  let spotTimer;
  el('spotSearch').oninput = () => { clearTimeout(spotTimer); spotTimer = setTimeout(() => renderSpots(true), 150); };
  el('spotKind').onchange = () => renderSpots(true);
  el('spotAdd').onclick = () => setSpotPicking(!spotPicking);
  el('spotPickCancel').onclick = () => setSpotPicking(false);
  el('spotNear').onclick = async () => {
    try { const pos = await myPosition(); spotMap?.flyTo(pos, 12, {animate: !reduceMotion, duration: 1.2}); }
    catch { toast(L('Não deu para pegar sua localização. Libere a localização no navegador.', 'Could not get your location. Allow location in your browser.')); }
  };
  el('sGeo').onclick = async () => {
    try { const [lat, lng] = await myPosition(); setSpotPoint(lat, lng); spotMap.setView([lat, lng], 16); }
    catch { el('sStatus').textContent = L('Não deu para pegar sua localização. Libere a localização no navegador.', 'Could not get your location. Allow location in your browser.'); }
  };
  el('sCancel').onclick = () => el('spotDialog').close();
  el('spotDialog').addEventListener('close', () => { if (spotPin) { spotPin.remove(); spotPin = null; } });
  el('spotForm').onsubmit = async e => {
    e.preventDefault(); if (!spotDraft) return;
    const val = id => el(id).value.trim() || null, h = handleOf(el('sInsta').value);
    if (h && !/^[A-Za-z0-9._]{1,30}$/.test(h)) { el('sStatus').textContent = L('Instagram inválido. Use só o @usuario.', 'Invalid Instagram. Use just your @username.'); return; }
    const body = {name: val('sName'), kind: el('sKind').value, city: val('sCity'), country: val('sCountry'), place: val('sPlace'), schedule: val('sSchedule'),
      free: el('sFree').checked, instagram: h ? '@' + h : null, notes: val('sNotes'), ...spotDraft};
    el('sSend').disabled = true; el('sStatus').textContent = L('Salvando…', 'Saving…');
    try {
      await sb('/rest/v1/spots', {method: 'POST', headers: {Prefer: 'return=minimal'}, body: JSON.stringify(body)});
      addXP(15); toast(L('Spot cadastrado! Valeu por ajudar a cena.', 'Spot added! Thanks for helping the scene.'), 'xp');
      for (const id of ['sName', 'sPlace', 'sSchedule', 'sInsta', 'sNotes']) el(id).value = '';
      el('spotDialog').close(); loadSpots();
    } catch (err) {
      el('sStatus').textContent = /spot_duplicado/.test(err.detail) ? L('Esse spot já está no mapa nessa cidade.', 'This spot is already on the map in this city.')
        : /limite_por_hora/.test(err.detail) ? L('Muitos spots novos agora. Tente de novo daqui a pouco.', 'Too many new spots right now. Try again soon.')
        : L('Não deu para salvar agora. Tente de novo em instantes.', 'Could not save right now. Try again in a moment.');
    } finally { el('sSend').disabled = false; }
  };
  /* Só baixa o Leaflet e os spots quando a seção chega perto da tela */
  const startSpots = () => initSpotMap().catch(() => { el('spotMap').hidden = true; }).finally(loadSpots);
  if ('IntersectionObserver' in window) {
    const o = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { o.disconnect(); startSpots(); } }, {rootMargin: '300px'});
    o.observe(el('spots'));
  } else startSpots();
}

/* =========================================================
   21. Fale com a gente (tabela feedback no Supabase)
   ========================================================= */
if (!SB) el('contato').hidden = true;
el('contactForm').onsubmit = async e => {
  e.preventDefault();
  const message = el('cMsg').value.trim();
  if (message.length < 5) { el('cStatus').textContent = L('Escreva um pouco mais.', 'Please write a bit more.'); return; }
  el('cSend').disabled = true; el('cStatus').textContent = L('Enviando…', 'Sending…');
  try {
    await sb('/rest/v1/feedback', {method: 'POST', headers: {Prefer: 'return=minimal'},
      body: JSON.stringify({kind: el('cKind').value, message, contact: el('cContact').value.trim() || null, lang: LANG})});
    el('cMsg').value = ''; el('cStatus').textContent = L('Mensagem enviada. Valeu!', 'Message sent. Thanks!');
  } catch { el('cStatus').textContent = L('Não deu para enviar agora. Tente de novo em instantes.', 'Could not send right now. Try again in a moment.'); }
  finally { el('cSend').disabled = false; }
};

/* =========================================================
   22. Idioma da interface, app instalável e modo offline
   ========================================================= */
/* Botão de idioma: passa para o próximo (PT -> EN -> ES -> PT) */
const NEXT_LANG = LANGS[(LANGS.indexOf(LANG) + 1) % LANGS.length];
el('langLabel').textContent = NEXT_LANG.toUpperCase();
el('langBtn').setAttribute('aria-label', {pt: 'Mudar para português', en: 'Switch to English', es: 'Cambiar a español'}[NEXT_LANG]);
el('langBtn').onclick = () => {
  if ((peer || rawPC) && !confirm(L('Mudar o idioma encerra a chamada. Continuar?', 'Changing the language ends the call. Continue?'))) return;
  try { localStorage.setItem('breakverso-lang', NEXT_LANG); } catch {}
  const u = new URL(location.href); u.searchParams.delete('lang');
  if (u.href === location.href) location.reload(); else location.replace(u.href);
};
let installEvent = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; el('install').hidden = false; });
el('install').onclick = async () => { if (!installEvent) return; installEvent.prompt(); await installEvent.userChoice.catch(() => {}); installEvent = null; el('install').hidden = true; };
window.addEventListener('appinstalled', () => { el('install').hidden = true; toast(L('BreakVerso instalado!', 'BreakVerso installed!')); });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
/* Avisa quando o aparelho está sem internet */
const net = () => { el('netStatus').textContent = navigator.onLine ? '' : L('Você está offline: a prática funciona normalmente, mas a Sala ao vivo e o Mural precisam de internet.', 'You are offline: practice works, but the Live room and the Board need internet.'); };
addEventListener('online', net); addEventListener('offline', net); net();

applyTarget();
show(state.last || 'chat', false);
if (!state.level && LANG === 'pt' && !location.hash.includes('sala=')) el('profile').showModal();

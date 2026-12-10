'use strict';
/* BreakVerso — lógica do app. O conteúdo fica em dados.js e os idiomas em i18n.js. */
applyLanguage();
const el = id => document.getElementById(id);
const {scenes, glossary, phrases, callTopics, exercises, config = {}} = BV;

/* ---------- Estado salvo ---------- */
let state;
try { state = JSON.parse(localStorage.getItem('breakverso') || '{}') || {}; } catch { state = {}; }
state.history ??= []; state.done ??= []; state.kit ??= {}; state.xp ??= 0; state.streak ??= 0;
const save = () => { try { localStorage.setItem('breakverso', JSON.stringify(state)); } catch {} };
const normalize = text => String(text).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”]/g,'').replace(/\s*\/\s*/g,' ').trim().replace(/\s+/g,' ');
const make = (tag, props={}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };
const icon = name => { const s=document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('class','ic'); s.setAttribute('aria-hidden','true'); const u=document.createElementNS('http://www.w3.org/2000/svg','use'); u.setAttribute('href','#i-'+name); s.append(u); return s; };
const wait = ms => new Promise(r=>setTimeout(r,ms));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Avisos (toasts) ---------- */
function toast(text, kind=''){
  const t=make('div',{className:'toast '+kind,textContent:text}); el('toasts').append(t);
  setTimeout(()=>t.remove(), 3200);
}

/* ---------- XP e sequência de dias ---------- */
const dayKey = (d=new Date()) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function currentStreak(){
  const y=new Date(); y.setDate(y.getDate()-1);
  return [dayKey(), dayKey(y)].includes(state.lastDay) ? state.streak : 0;
}
function renderScore(){
  el('xp').textContent=state.xp; el('streak').textContent=currentStreak();
}
function addXP(points){
  const today=dayKey();
  if(state.lastDay!==today){ state.streak = currentStreak()>0 ? state.streak+1 : 1; state.lastDay=today; }
  state.xp+=points; save(); renderScore();
  if(!reduceMotion) for(const id of ['xpChip','streakChip']){ const c=el(id); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
}
const record = (label, good, points) => {
  state.history.unshift({label, good, day:new Date().toLocaleDateString('pt-BR')});
  state.history = state.history.slice(0,100); save();
  addXP(points ?? (good?10:2));
};
renderScore();

/* ---------- Voz ---------- */
function speak(text){
  if(!('speechSynthesis' in window)){ toast(L('Leitura em voz alta indisponível neste navegador.','Text-to-speech is not available in this browser.')); return; }
  const utterance = new SpeechSynthesisUtterance(String(text).replace(/_{2,}/g,'blank').replace(/@/g,'at '));
  utterance.lang = state.dialect==='uk' ? 'en-GB' : 'en-US'; utterance.rate = .9;
  utterance.voice = speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')===utterance.lang) || null;
  speechSynthesis.cancel(); speechSynthesis.speak(utterance);
}
const listenButton = text => { const b = make('button',{type:'button',className:'ghost sm'},icon('volume')); b.setAttribute('aria-label','Ouvir: '+text); b.title='Ouvir'; b.onclick=()=>speak(text); return b; };
async function copyText(text){
  try{ await navigator.clipboard.writeText(text); toast(L('Copiado!','Copied!')); return true; }
  catch{ toast(L('Não deu para copiar. Selecione o texto e use Ctrl+C.','Could not copy. Select the text and press Ctrl+C.')); return false; }
}

/* ---------- Abas ---------- */
const tabs = ['chat','srs','pron','glossary','verbs','media','progress'];
function show(tab, focus=true){
  if(!tabs.includes(tab)) tab='chat';
  for(const id of tabs){
    const on=id===tab, btn=el('tab-'+id);
    el(id).hidden=!on; btn.setAttribute('aria-selected',on); btn.tabIndex=on?0:-1;
  }
  state.last=tab; save(); if(tab==='progress') progress(); if(tab==='srs') queueMicrotask(()=>srsRender());
  if(focus) el('tab-'+tab).focus({preventScroll:true});
}
document.querySelectorAll('[role=tab]').forEach(b=>{
  b.onclick=()=>show(b.dataset.tab);
  b.onkeydown=e=>{
    const i=tabs.indexOf(b.dataset.tab), k={ArrowRight:1,ArrowLeft:-1}[e.key];
    if(k){ e.preventDefault(); show(tabs[(i+k+tabs.length)%tabs.length]); }
    if(e.key==='Home'){ e.preventDefault(); show(tabs[0]); }
    if(e.key==='End'){ e.preventDefault(); show(tabs[tabs.length-1]); }
  };
});
show(state.last || 'chat', false);
el('resume').onclick=()=>{ el('praticar').scrollIntoView({behavior:reduceMotion?'auto':'smooth'}); show(state.last || 'chat'); };
if(state.history.length) el('resume').firstChild.textContent=L('Continuar praticando ','Keep practicing ');
el('statScenes').textContent=Object.keys(scenes).length;

/* Destaca a seção visível no menu */
const navLinks=[...document.querySelectorAll('nav a')];
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>entries.forEach(en=>{ if(en.isIntersecting) navLinks.forEach(a=>a.classList.toggle('active',a.hash==='#'+en.target.id)); }),{rootMargin:'-45% 0px -50% 0px'});
  ['praticar','kit','mural','sala'].forEach(id=>io.observe(el(id)));
}

/* ---------- Perfil ---------- */
function openProfile(){ el('profile').showModal(); }
for(const id of ['level','goal','dialect']) if(state[id]) el(id).value=state[id];
el('prefs').onclick=openProfile;
el('profileForm').onsubmit=e=>{
  e.preventDefault(); for(const id of ['level','goal','dialect']) state[id]=el(id).value;
  save(); el('profile').close(); renderVariant(); aiSession?.destroy?.(); aiSession=null; updateAI();
  toast(L('Perfil salvo. Bora treinar!','Profile saved. Let\'s train!'));
};
el('test').onclick=()=>{el('testBox').hidden=false;el('testAnswer').focus();};
el('testAnswer').onchange=()=>{el('testResult').textContent=el('testAnswer').value==='went'?'Isso! Went é o passado de go.':'Dica: “yesterday” pede o passado de go.';};
function renderVariant(){
  const notes={
    us:'Inglês americano: check (conta) · round-trip · elevator · vacation',
    uk:'Inglês britânico: bill (conta) · return ticket · lift · holiday',
    both:'EUA: check, round-trip, elevator · Reino Unido: bill, return ticket, lift. Os dois são aceitos.'
  };
  el('variant').textContent=notes[state.dialect] || notes.both;
}
renderVariant();

/* ---------- Conversar (cenas) ---------- */
Object.keys(scenes).forEach(name=>el('scene').add(new Option((state.done.includes(name)?'✓ ':'')+name, name)));
if(state.scene && scenes[state.scene]) el('scene').value=state.scene;
let step=0, aiSession=null, busy=false;
const turns = () => scenes[el('scene').value].turns;
const blankOf = turn => { const [pre,suf]=turn.fill.split('___'); return turn.full.slice(pre.length, turn.full.length-suf.length); };
const AV={'Tutora':'BV','Na cena':'EN','Você':'EU'};
function message(who,text,kind=''){
  const cls={'Você':'me','Na cena':'scene'}[who]||'';
  const bubble=make('div',{className:'bubble'},make('span',{className:'who',textContent:who}),document.createTextNode(text));
  if(who==='Na cena') bubble.lang='en';
  const div=make('div',{className:'msg '+cls+' '+kind},make('span',{className:'av',textContent:AV[who]||'BV'}),bubble);
  el('messages').append(div); el('messages').scrollTop=el('messages').scrollHeight;
}
async function tutor(text,kind='',who='Tutora'){
  if(!reduceMotion){
    const t=make('div',{className:'msg typing'},make('span',{className:'av',textContent:AV[who]}),make('div',{className:'bubble'},make('i'),make('i'),make('i')));
    el('messages').append(t); el('messages').scrollTop=el('messages').scrollHeight;
    await wait(Math.min(900,250+text.length*6)); t.remove();
  }
  message(who,text,kind);
}
function updateBar(){
  const pct=Math.round(Math.min(100, step/(turns().length*2)*100));
  el('sceneBar').style.width=pct+'%'; el('sceneMeter').setAttribute('aria-valuenow',pct);
}
const askFill = () => tutor('Complete a frase: '+turns()[step/2].fill);
async function startScene(){
  state.scene=el('scene').value; save(); step=0; el('messages').replaceChildren(); updateBar();
  el('sceneTip').textContent=scenes[state.scene].tip;
  message('Tutora','Cena: '+state.scene+'. '+turns().length+' partes. Em cada uma, complete a frase e depois responda à pergunta como se estivesse lá.');
  await askFill();
}
el('scene').onchange=startScene;
el('restartScene').onclick=startScene;
startScene();
async function finishScene(){
  updateBar();
  const first=!state.done.includes(state.scene);
  if(first){ state.done.push(state.scene); const o=[...el('scene').options].find(o=>o.value===state.scene); if(o) o.textContent='✓ '+state.scene; }
  record('Cena completa: '+state.scene,true,first?50:20);
  toast(L('Cena completa! +','Scene complete! +')+(first?50:20)+' XP','xp');
  const names=Object.keys(scenes), next=names.find(n=>!state.done.includes(n));
  await tutor('Cena completa! 🔥 '+(next?'Próxima sugestão: '+next+'.':'Você completou todas as cenas. Repita as mais difíceis ou use a Sala ao vivo com alguém de verdade.'),'good');
}
el('chatForm').onsubmit=async e=>{
  e.preventDefault(); if(busy) return;
  const field=el('reply'), value=field.value.trim(); if(!value)return;
  if(step>=turns().length*2){ field.value=''; await tutor('Esta cena terminou. Escolha outra situação ou clique em Recomeçar.'); return; }
  busy=true; field.value=''; message('Você',value);
  const turn=turns()[Math.floor(step/2)];
  try{
    if(step%2===0){
      const good=[normalize(turn.full),normalize(blankOf(turn))].includes(normalize(value));
      record(state.scene+': '+turn.full,good); srsMark('fill|'+state.scene+'|'+Math.floor(step/2),good);
      if(good){ await tutor('Boa! ✓ '+turn.full,'good'); step++; updateBar(); await tutor(turn.ask,'','Na cena'); }
      else await tutor('Quase. A frase certa é:\n'+turn.full+'\nEscreva de novo para fixar.','fix');
    }else{
      if(value.split(/\s+/).length<2){ await tutor('Tente responder com uma frase completa. Comece assim: “'+turn.model.split(' ').slice(0,3).join(' ')+'…”','fix'); return; }
      const reply=await askAI('Role-play scene: '+state.scene+'. You asked: "'+turn.ask+'". The learner answered: "'+value+'". Give short, friendly feedback in simple English (one or two sentences). Correct mistakes gently. Do not ask a new question.').catch(()=>null);
      addXP(5);
      await tutor((reply ? reply+'\n\n' : 'Valeu! ')+'Uma resposta possível: '+turn.model,'good');
      step++;
      if(step>=turns().length*2) await finishScene(); else { updateBar(); await askFill(); }
    }
  }finally{busy=false;field.focus();}
};
el('hint').onclick=()=>{
  if(step>=turns().length*2){ tutor('Cena completa. Escolha outra situação.'); return; }
  const turn=turns()[Math.floor(step/2)];
  if(step%2===0){ const blank=blankOf(turn); tutor('Dica: a parte que falta começa com “'+blank[0]+'” e tem '+blank.split(' ').length+' palavra(s).'); }
  else tutor('Dica: comece assim: “'+turn.model.split(' ').slice(0,3).join(' ')+'…” e acrescente um detalhe seu.');
};
el('listen').onclick=()=>{
  const all=turns(); if(step>=all.length*2){ speak(all[all.length-1].model); return; }
  const turn=all[Math.floor(step/2)];
  speak(step%2===0 ? turn.full : turn.ask+' ... '+turn.model);
};
el('dictate').onclick=()=>{
  const Recognition=window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!Recognition){toast(L('Reconhecimento de voz indisponível neste navegador. Você pode digitar.','Speech recognition is not available in this browser. You can type instead.'));return;}
  const recognition=new Recognition(); recognition.lang=state.dialect==='uk'?'en-GB':'en-US';
  recognition.onresult=e=>{el('reply').value=e.results[0][0].transcript;el('speechStatus').textContent='Confira a transcrição antes de enviar. O áudio pode ser processado pelo serviço do navegador.';el('reply').focus();};
  recognition.onerror=()=>{el('speechStatus').textContent='Não foi possível transcrever. Você pode digitar.';};
  recognition.onend=()=>el('dictate').classList.remove('primary');
  recognition.start(); el('dictate').classList.add('primary'); el('speechStatus').textContent='Ouvindo… fale em inglês.';
};

/* ---------- IA local (Chrome) ---------- */
const textAIOptions={ expectedInputs:[{type:'text',languages:['en']}], expectedOutputs:[{type:'text',languages:['en']}] };
const aiAvailability=async (options=textAIOptions)=>{
  try{return await globalThis.LanguageModel?.availability(options) ?? 'unavailable';}
  catch{return 'unavailable';}
};
const aiStatus=value=>{el('aiStatus').textContent=value;};
async function updateAI(){
  const status=await aiAvailability();
  el('enableAI').hidden=!!aiSession || !['available','downloadable','downloading'].includes(status);
  if(aiSession){aiStatus('✦ Tutora com IA local ativa: ela comenta suas respostas livres.');return;}
  if(status==='available'){aiStatus('A IA local do Chrome está pronta. Ative para receber comentários personalizados.');return;}
  if(status==='downloadable'){aiStatus('Seu Chrome pode baixar uma IA local gratuita para comentar suas respostas.');return;}
  if(status==='downloading'){aiStatus('A IA local está sendo baixada.');return;}
  aiStatus('');
}
el('enableAI').onclick=async()=>{
  el('enableAI').disabled=true;
  aiStatus('Preparando a tutora local…');
  try{ await getAI(); await updateAI(); toast(L('Tutora com IA ativada.','AI tutor on.')); }
  catch(error){
    const explanation={
      NotAllowedError:'O navegador bloqueou a ativação. Abra o BreakVerso numa aba própria e tente de novo.',
      SecurityError:'A página incorporada pode bloquear a IA local. Abra o BreakVerso numa aba própria.',
      NotSupportedError:'O navegador não ofereceu um modelo compatível.',
      QuotaExceededError:'Sem espaço para preparar o modelo.'
    }[error?.name] || 'Não foi possível preparar o modelo. Confira a conexão e tente novamente.';
    aiStatus(explanation+' A prática guiada continua funcionando.');
  }finally{el('enableAI').disabled=false;}
};
updateAI();
let aiPending;
async function getAI(){
  if(aiSession)return aiSession;
  if(!globalThis.LanguageModel) throw Object.assign(new Error('unsupported'),{name:'NotSupportedError'});
  aiPending ??= LanguageModel.create({
    ...textAIOptions,
    initialPrompts:[{role:'system',content:'You are a friendly English tutor for Brazilian b-boys and b-girls (breaking dancers). Use simple English, short sentences and breaking culture vocabulary (cypher, battle, round, crew, jam, session). Give brief, encouraging feedback and accept valid American and British variants. Learner level: '+(state.level||'unknown')+'. Learner goal: '+(state.goal||'unknown')+'.'}],
    monitor(monitor){ monitor.addEventListener('downloadprogress',event=>{ aiStatus('Baixando o modelo local… '+Math.round(event.loaded*100)+'%'); }); }
  });
  try{aiSession=await aiPending;return aiSession;}
  finally{aiPending=null;}
}
async function askAI(input){ return aiSession ? aiSession.prompt(input) : null; }

/* ---------- Glossário ---------- */
const allTerms = Object.entries(glossary).flatMap(([cat,list])=>list.map(([term,pt,ex])=>({cat,term,pt,ex})));
el('statTerms').textContent=allTerms.length;
el('glossCat').add(new Option(L('Todas','All'),''));
Object.keys(glossary).forEach(cat=>el('glossCat').add(new Option(cat)));
function glossFiltered(){
  const cat=el('glossCat').value, q=normalize(el('glossSearch').value);
  return allTerms.filter(t=>(!cat||t.cat===cat) && (!q || normalize(t.term+' '+t.pt).includes(q)));
}
function renderGloss(){
  const list=glossFiltered();
  el('glossList').replaceChildren(...(list.length ? list.map(t=>make('li',{},
    make('div',{}, make('span',{className:'tag',textContent:t.cat}), make('b',{textContent:t.term,lang:'en'}), make('small',{textContent:L('','Português: ')+t.pt}), make('em',{textContent:t.ex,lang:'en'})),
    listenButton(t.term+'. '+t.ex))) : [make('li',{textContent:L('Nenhum termo encontrado.','No terms found.')})]));
}
let quizTerm;
function nextQuiz(){
  const pool=glossFiltered().length?glossFiltered():allTerms;
  let pick; do{ pick=pool[Math.floor(Math.random()*pool.length)]; }while(pool.length>1 && pick===quizTerm);
  quizTerm=pick; el('quizQuestion').textContent=L('Qual é o termo para: “','Which term means (in Portuguese): “')+quizTerm.pt+'”?'; el('quizReply').value=''; el('quizResult').textContent=''; el('quizResult').className='';
}
el('glossCat').onchange=()=>{renderGloss();nextQuiz();};
let glossTimer; el('glossSearch').oninput=()=>{clearTimeout(glossTimer);glossTimer=setTimeout(renderGloss,120);};
el('quizNext').onclick=nextQuiz;
el('quizForm').onsubmit=e=>{
  e.preventDefault();
  const options=quizTerm.term.split(' / ').map(normalize), value=normalize(el('quizReply').value);
  const good=options.includes(value) || normalize(quizTerm.term)===value;
  el('quizResult').textContent=(good?L('✓ Isso! ','✓ Right! '):L('Resposta: ','Answer: ')+quizTerm.term+'. ')+L('Exemplo: ','Example: ')+quizTerm.ex;
  el('quizResult').className=good?'ok':'bad';
  record('Glossário: '+quizTerm.term,good); srsMark('gloss|'+quizTerm.term,good);
};
renderGloss(); nextQuiz();

/* ---------- Verbos ---------- */
let verbIndex=0;
const currentVerb=()=>exercises[el('tense').value][verbIndex];
function renderVerb(){el('verbQuestion').textContent=currentVerb()[0];el('verbReply').value='';el('verbResult').textContent='';el('verbResult').className='';}
el('tense').onchange=()=>{verbIndex=0;renderVerb();};
el('nextVerb').onclick=()=>{verbIndex=(verbIndex+1)%exercises[el('tense').value].length;renderVerb();el('verbReply').focus();};
el('verbForm').onsubmit=e=>{
  e.preventDefault(); const [question,...answers]=currentVerb(), good=answers.some(x=>normalize(x)===normalize(el('verbReply').value));
  el('verbResult').textContent=good?'✓ Acertou! Passe para o próximo.':'Ainda não. A resposta esperada é: '+answers[0]+'.';
  el('verbResult').className=good?'ok':'bad'; record(question,good); srsMark('verb|'+el('tense').value+'|'+verbIndex,good);
};
renderVerb();


/* ---------- Pronúncia ---------- */
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const CONTR={"i'm":"i am","you're":"you are","we're":"we are","they're":"they are","it's":"it is","that's":"that is","what's":"what is","let's":"let us","don't":"do not","doesn't":"does not","didn't":"did not","isn't":"is not","aren't":"are not","can't":"cannot","won't":"will not","i've":"i have","we've":"we have","you've":"you have","i'll":"i will","we'll":"we will","you'll":"you will","i'd":"i would","we'd":"we would","you'd":"you would","there's":"there is","here's":"here is","lets":"let us","im":"i am","dont":"do not","cant":"cannot","didnt":"did not","doesnt":"does not","isnt":"is not","ive":"i have","youre":"you are","whats":"what is","thats":"that is"};
function pronWords(text){
  const base=String(text).toLowerCase().replace(/[’‘`´]/g,"'").replace(/p\.m\./g,'pm').replace(/a\.m\./g,'am')
    .replace(/@/g,' ').replace(/[^a-z0-9'\s-]/g,' ').replace(/-/g,' ');
  return base.split(/\s+/).filter(Boolean).flatMap(w=>{
    w=w.replace(/^'+|'+$/g,'');
    if(CONTR[w]) return CONTR[w].split(' ');
    const n=NUM.indexOf(w); if(n>=0) return [String(n)];
    if(w==='cannot') return ['cannot'];
    return w?[w]:[];
  }).map(w=>w==='can'?'can':w);
}
/* Mostra quais palavras do alvo apareceram na fala (maior subsequência comum) */
function pronCompare(target, spoken){
  const display=String(target).replace(/_{2,}/g,'').split(/\s+/).filter(Boolean);
  const keys=display.map(w=>pronWords(w)); // cada palavra exibida pode virar 1+ chaves
  const flat=[]; keys.forEach((k,i)=>k.forEach(x=>flat.push({x,i})));
  const sp=pronWords(spoken);
  const n=flat.length,m=sp.length, dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--) dp[i][j]=flat[i].x===sp[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const hit=new Array(n).fill(false); for(let i=0,j=0;i<n&&j<m;){ if(flat[i].x===sp[j]){hit[i]=true;i++;j++;} else if(dp[i+1][j]>=dp[i][j+1]) i++; else j++; }
  const okWord=display.map((_,di)=>{ const parts=flat.map((f,k)=>[f,k]).filter(([f])=>f.i===di); return !parts.length || parts.every(([,k])=>hit[k]); });
  const scored=flat.length?Math.round(hit.filter(Boolean).length/flat.length*100):0;
  return {display, okWord, score:scored};
}
const pronPools={
  scenes:()=>Object.values(scenes).flatMap(s=>s.turns.flatMap(t=>[t.full,t.model])),
  phrases:()=>Object.values(phrases).flat().map(([en])=>en).filter(t=>!t.includes('___')),
  glossary:()=>allTerms.map(t=>t.ex)
};
state.pron ??= {};
let pronTarget='', pronRec=null;
function setPron(text){
  pronTarget=text; el('pronTarget').textContent=text; el('pronResult').replaceChildren();
  const best=state.pron[text]; el('pronBest').textContent=best!=null?L('Sua melhor nota: ','Your best: ')+best+'%':''; el('pronBest').hidden=best==null;
}
function nextPron(){
  const pool=pronPools[el('pronSource').value]();
  let t; do{ t=pool[Math.floor(Math.random()*pool.length)]; }while(pool.length>1&&t===pronTarget);
  setPron(t);
}
el('pronSource').onchange=nextPron;
el('pronNext').onclick=nextPron;
el('pronListen').onclick=()=>speak(pronTarget);
function showPron(result, heard){
  const {display,okWord,score}=result;
  const msg=score>=90?L('Perfeito! Saiu muito claro.','Perfect! Very clear.'):score>=70?L('Muito bom! Repita as palavras em vermelho.','Great! Practice the words in red.'):L('Vamos de novo: ouça e repita devagar as palavras em vermelho.','Try again: listen and slowly repeat the words in red.');
  el('pronResult').replaceChildren(
    make('div',{className:'pron-score'},make('b',{textContent:score+'%'}),make('span',{textContent:msg})),
    make('div',{className:'pron-words',lang:'en'},...display.map((w,i)=>make('span',{className:okWord[i]?'hit':'miss',textContent:w}))),
    make('p',{className:'heard',textContent:L('O app entendeu: ','The app heard: ')+'“'+heard+'”'})
  );
  const prev=state.pron[pronTarget]; if(prev==null||score>prev){ state.pron[pronTarget]=score; save(); }
  record(L('Pronúncia: ','Pronunciation: ')+pronTarget, score>=70, score>=90?15:score>=70?10:3);
  el('pronBest').textContent=L('Sua melhor nota: ','Your best: ')+state.pron[pronTarget]+'%'; el('pronBest').hidden=false;
}
el('pronMic').onclick=()=>{
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){ toast(L('Seu navegador não reconhece voz. Use o Chrome, o Edge ou o Safari.','Your browser has no speech recognition. Use Chrome, Edge or Safari.')); return; }
  if(pronRec){ pronRec.stop(); return; }
  const r=new Recognition(); pronRec=r;
  r.lang=state.dialect==='uk'?'en-GB':'en-US'; r.interimResults=false; r.maxAlternatives=5; r.continuous=false;
  const stop=()=>{ pronRec=null; el('pronMic').classList.remove('on'); el('pronMic').setAttribute('aria-pressed','false'); el('pronMicLabel').textContent=L('Falar agora','Speak now'); };
  r.onresult=e=>{
    const alts=[...e.results[0]].map(a=>a.transcript);
    let best=null,heard=alts[0]||'';
    for(const a of alts){ const c=pronCompare(pronTarget,a); if(!best||c.score>best.score){best=c;heard=a;} }
    showPron(best,heard);
  };
  r.onerror=e=>{ toast(e.error==='not-allowed'||e.error==='service-not-allowed'?L('Microfone bloqueado. Libere no cadeado da barra de endereço.','Microphone blocked. Allow it from the lock icon in the address bar.'):e.error==='no-speech'?L('Não ouvi nada. Fale mais perto do microfone.','I heard nothing. Speak closer to the mic.'):L('Não deu para reconhecer agora. Tente de novo.','Could not recognize now. Try again.')); };
  r.onend=stop;
  try{ r.start(); el('pronMic').classList.add('on'); el('pronMic').setAttribute('aria-pressed','true'); el('pronMicLabel').textContent=L('Ouvindo… toque para parar','Listening… tap to stop'); }
  catch{ stop(); }
};
el('pronHere').onclick=()=>{
  const all=turns(); let t;
  if(step>=all.length*2) t=all[all.length-1].model; else { const turn=all[Math.floor(step/2)]; t=step%2===0?turn.full:turn.model; }
  el('pronSource').value='scenes'; setPron(t); show('pron');
};
nextPron();


/* ---------- Revisão espaçada (caixas de Leitner) ---------- */
/* Errou: volta para a caixa 1 e aparece hoje. Acertou: sobe de caixa e só volta depois de 1, 3, 7, 16 e 35 dias. */
const SRS_DAYS=[0,1,3,7,16,35];
const DAY=86400000;
state.srs ??= {};
const startOfDay=(t=Date.now())=>{ const d=new Date(t); d.setHours(0,0,0,0); return d.getTime(); };
function srsMark(key,good){
  const it=state.srs[key];
  if(!it){ if(good) return; state.srs[key]={box:1,due:startOfDay()}; }
  else if(good){ it.box=Math.min(it.box+1,SRS_DAYS.length); it.due=startOfDay()+SRS_DAYS[it.box-1]*DAY; }
  else { it.box=1; it.due=startOfDay(); }
  save(); srsBadge();
}
function srsItem(key){
  const [type,a,b]=key.split('|');
  if(type==='gloss'){ const t=allTerms.find(x=>x.term===a); if(!t) return null;
    return {label:L('Glossário','Glossary'),prompt:L('Qual é o termo em inglês para: “','English term for: “')+t.pt+'”?',answers:t.term.split(' / ').concat(t.term),extra:t.ex}; }
  if(type==='verb'){ const e=exercises[a]?.[+b]; if(!e) return null; const [q,...ans]=e;
    return {label:L('Verbos','Verbs'),prompt:q,answers:ans,extra:''}; }
  if(type==='fill'){ const t=scenes[a]?.turns[+b]; if(!t) return null;
    return {label:a,prompt:L('Complete: ','Complete: ')+t.fill,answers:[t.full,blankOf(t)],extra:t.full}; }
  return null;
}
const srsDue=()=>Object.entries(state.srs).filter(([k,v])=>v.due<=Date.now()&&srsItem(k)).sort((x,y)=>x[1].box-y[1].box||x[1].due-y[1].due).map(([k])=>k);
let srsCur=null, srsAnswered=false;
function srsBadge(){
  const n=srsDue().length, b=el('srsCount');
  b.textContent=n; b.hidden=!n;
}
function srsRender(){
  const due=srsDue(), learned=Object.values(state.srs).filter(v=>v.box>=5).length, total=Object.keys(state.srs).length;
  el('srsStats').textContent=L('Para revisar hoje: ','Due today: ')+due.length+' · '+L('Na sua lista: ','In your list: ')+total+' · '+L('Já fixadas: ','Mastered: ')+learned;
  srsAnswered=false; el('srsResult').textContent=''; el('srsResult').className=''; el('srsReply').value='';
  if(!due.length){
    srsCur=null; el('srsCard').hidden=true; el('srsEmpty').hidden=false;
    el('srsEmpty').textContent=total?L('Tudo revisado por hoje! 🎉 Volte amanhã: o que você acertou aparece de novo em alguns dias para não esquecer.','All done for today! 🎉 Come back tomorrow: what you got right comes back in a few days so you don’t forget.')
      :L('Sua lista está vazia. Pratique nas abas Conversar, Glossário e Verbos: tudo que você errar entra aqui para revisar nos próximos dias.','Your list is empty. Practice in Role-play, Glossary and Verbs: anything you miss comes here for review.');
    srsBadge(); return;
  }
  srsCur=due[0]; const it=srsItem(srsCur);
  el('srsEmpty').hidden=true; el('srsCard').hidden=false;
  el('srsLabel').textContent=it.label+' · '+L('caixa ','box ')+state.srs[srsCur].box+'/'+SRS_DAYS.length;
  el('srsPrompt').textContent=it.prompt; el('srsReply').focus({preventScroll:true});
  srsBadge();
}
el('srsForm').onsubmit=e=>{
  e.preventDefault();
  if(srsAnswered){ srsRender(); return; }
  const it=srsItem(srsCur); if(!it) return srsRender();
  const v=normalize(el('srsReply').value), good=it.answers.some(a=>normalize(a)===v);
  srsAnswered=true; srsMark(srsCur,good); record(L('Revisão: ','Review: ')+it.prompt,good,good?12:2);
  el('srsResult').className=good?'ok':'bad';
  el('srsResult').textContent=(good?L('✓ Isso! Volta daqui a ','✓ Right! Back in ')+SRS_DAYS[state.srs[srsCur].box-1]+L(' dia(s).',' day(s).'):L('Resposta: ','Answer: ')+it.answers[0]+L('. Vai aparecer de novo hoje.','. It will come back today.'))+(it.extra&&it.extra!==it.answers[0]?'\n'+it.extra:'');
  el('srsNext').focus();
};
el('srsNext').onclick=srsRender;
el('srsListen').onclick=()=>{ const it=srsItem(srsCur); if(it) speak(srsAnswered?it.answers[0]:it.prompt.replace(/^[^:]*: /,'')); };
el('tab-srs').addEventListener('click',srsRender);
srsBadge();

/* ---------- Progresso ---------- */
function progress(){
  const total=state.history.length, good=state.history.filter(x=>x.good).length;
  el('kpiXp').textContent=state.xp; el('kpiStreak').textContent=currentStreak();
  el('kpiScenes').textContent=state.done.filter(n=>scenes[n]).length+'/'+Object.keys(scenes).length;
  el('kpiRate').textContent=total?Math.round(good/total*100)+'%':'–';
  el('stats').textContent=total?L('Últimas atividades neste aparelho:','Latest activity on this device:'):L('Suas atividades vão aparecer aqui.','Your activity will show up here.');
  el('history').replaceChildren(...state.history.slice(0,12).map(x=>make('li',{},make('span',{textContent:x.day+' · '+x.label}),make('span',{className:'st '+(x.good?'y':'n'),textContent:x.good?L('Acerto','Correct'):L('Revisar','Review')}))));
}
el('review').onclick=()=>{el('tense').value='past';verbIndex=0;renderVerb();show('verbs');};
el('clearProgress').onclick=()=>{if(confirm(L('Apagar histórico, XP e cenas completas deste aparelho?','Clear history, XP and completed scenes on this device?'))){Object.assign(state,{history:[],done:[],xp:0,streak:0,lastDay:null});save();renderScore();progress();[...el('scene').options].forEach(o=>o.textContent=o.value);toast(L('Progresso apagado.','Progress cleared.'));}};

/* ---------- Fotos e vídeos ---------- */
let mediaURL, selected;
function clearMedia(){if(mediaURL)URL.revokeObjectURL(mediaURL);mediaURL=null;selected=null;el('mediaPreview').replaceChildren();el('mediaOutput').textContent='';}
el('removeMedia').onclick=()=>{clearMedia();el('file').value='';el('mediaContext').value='';el('mediaStatus').textContent='Arquivo removido.';};
el('file').onchange=()=>{
  clearMedia(); const f=el('file').files[0]; if(!f)return;
  if(!/^(image|video)\//.test(f.type)||f.size>30*1024*1024){el('file').value='';el('mediaStatus').textContent='Escolha uma imagem ou vídeo com até 30 MB.';return;}
  selected=f;mediaURL=URL.createObjectURL(f);
  const item=document.createElement(f.type.startsWith('image/')?'img':'video');item.src=mediaURL;item.alt='Imagem para a atividade';item.controls=true;el('mediaPreview').append(item);
  el('mediaStatus').textContent='Arquivo pronto. Descreva a cena abaixo e clique em Criar exercício.';
};
function localMediaLesson(context){
  const text=normalize(context);
  const found=allTerms.filter(t=>t.term.split(' / ').some(v=>text.includes(normalize(v))) || t.pt.split(/[,(]/)[0].trim().length>3 && text.includes(normalize(t.pt.split(/[,(]/)[0].trim())));
  const words=(found.length?found:allTerms.filter(t=>['toprock','footwork','freeze','cypher','DJ'].includes(t.term))).slice(0,6);
  return (found.length?'Termos do breaking que aparecem na sua cena:\n':'Vocabulário para descrever a cena:\n')+
    words.map(t=>'• '+t.term+' = '+t.pt).join('\n')+
    '\n\nExercício: escreva 3 frases em inglês sobre a cena usando essas palavras.\n1. I can see a b-girl / b-boy doing ___.\n2. The DJ is playing ___.\n3. My favorite part is when ___.\nDepois, leia em voz alta ou leve as frases para a aba Conversar.';
}
el('mediaLesson').onclick=async()=>{
  const context=el('mediaContext').value.trim(), photo=selected?.type.startsWith('image/');
  const options={expectedInputs:[{type:'text',languages:['en']},{type:'image'}],expectedOutputs:[{type:'text',languages:['en']}]};
  el('mediaLesson').disabled=true;
  try{
    if(photo && await aiAvailability(options)==='available'){
      const session=await LanguageModel.create(options);
      try{el('mediaOutput').textContent=await session.prompt([{role:'user',content:[{type:'text',value:'This image is from a breaking (breakdance) battle, jam or training. Create a short beginner English exercise based only on visible details, using breaking vocabulary when it fits. Ask one question.'},{type:'image',value:selected}]}]);record('Atividade com mídia',true);return;}finally{session.destroy();}
    }
    if(!context){el('mediaOutput').textContent='Descreva a cena (pode ser em português) ou cole a legenda do vídeo para criar o exercício.';return;}
    const ai=await askAI('Create a short English exercise for a Brazilian breaker about this breaking scene description or transcript. Use breaking vocabulary. Description: '+context).catch(()=>null);
    el('mediaOutput').textContent=ai || localMediaLesson(context);
    record('Atividade com mídia',true);
  }catch{el('mediaOutput').textContent=localMediaLesson(context||'');}
  finally{el('mediaLesson').disabled=false;}
};

/* ---------- Kit de networking ---------- */
const kitFields=['inName','inType','inCity','inCrew','inYears','inStyle','inInsta','inGoal'];
for(const id of kitFields) if(state.kit[id]!=null) el(id).value=state.kit[id];
function buildKit(){
  const v=Object.fromEntries(kitFields.map(id=>[id,el(id).value.trim()]));
  state.kit=v; save();
  const name=v.inName||L('[seu nome]','[your name]'), city=v.inCity||L('[sua cidade]','[your city]'), years=v.inYears===''?null:Number(v.inYears);
  const insta=v.inInsta ? (v.inInsta.startsWith('@')?v.inInsta:'@'+v.inInsta) : '';
  const yearsLine = years===null ? '' : years<1 ? ' I just started breaking.' : ' I’ve been breaking for '+(years===1?'one year':years+' years')+'.';
  const styleLine = v.inStyle==='all-round' ? ' I like a bit of everything: toprock, footwork, power moves and freezes.' : ' I’m mostly into '+v.inStyle+'.';
  const goals={
    battle:[' I’m here to battle, and I’d love to meet new people.','Great battle! Respect for your rounds. Can I tag you in the video?'],
    workshop:[' I came for the workshop, and I want to learn as much as I can.','Thanks for the workshop! It helped me a lot. Do you have any tips for me to keep practicing?'],
    train:[' I’d love to train with you while I’m here. Do you know a good spot?','Are you training this week? I’d love to join your session.'],
    invite:[' We’re organizing a jam in Brazil, and I’d love to invite you.','We’re organizing a jam in '+city+', and we’d love to have you there as a judge or teacher. Can I send you the details?']
  }[v.inGoal];
  el('introText').textContent='Hi! I’m '+name+', a '+v.inType+' from '+city+', Brazil.'+yearsLine+(v.inCrew?' I rep '+v.inCrew+'.':'')+styleLine+goals[0]+(insta?' My Instagram is '+insta+'.':'')+' Nice to meet you!';
  el('dmText').textContent='Hey! It’s '+name+' from '+city+', Brazil. We met at '+L('[nome do evento]','[event name]')+'.\n'+goals[1]+'\nLet’s keep in touch!'+(insta?' '+insta:'');
}
el('inName').addEventListener('change',()=>{ const n=normalize(el('inName').value); if(/^b-?girl/.test(n)) el('inType').value='b-girl'; else if(/^b-?boy/.test(n)) el('inType').value='b-boy'; buildKit(); });
kitFields.forEach(id=>el(id).addEventListener('input',buildKit));
el('introForm').onsubmit=e=>e.preventDefault();
buildKit();
document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>speak(el(b.dataset.say).textContent));
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copyText(el(b.dataset.copy).textContent));
Object.keys(phrases).forEach(cat=>el('phraseCat').add(new Option(cat)));
function renderPhrases(){
  el('phraseList').replaceChildren(...phrases[el('phraseCat').value].map(([en,pt])=>make('li',{},
    make('div',{}, make('em',{textContent:en,lang:'en'}), make('small',{textContent:L('','Português: ')+pt})), listenButton(en))));
}
el('phraseCat').onchange=renderPhrases; renderPhrases();

/* ---------- Sala ao vivo ---------- */
const ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const PREFIX='breakverso-v3-';
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>ALPHA[n%ALPHA.length]).join('');
const pretty=c=>c.slice(0,3)+'-'+c.slice(3);
const cleanCode=c=>String(c).toUpperCase().replace(/[^A-Z0-9]/g,'');
const peerOptions=()=>({...(config.peerServer||{}), config:{iceServers:config.iceServers||[{urls:'stun:stun.l.google.com:19302'}]}, debug:0});
let peer=null, stream=null, media=null, dataConn=null, rawPC=null, timer=null, startedAt=0, roomCode='';
const callStatus=v=>{el('callStatus').textContent=v;};
const wantVideo=()=>document.querySelector('input[name=callType]:checked').value==='video';
function setLive(text, live=false){
  el('callState').textContent=text; el('callPill').classList.toggle('live',live);
  clearInterval(timer); el('callTimer').textContent='';
  if(live){ startedAt=Date.now(); timer=setInterval(()=>{const s=Math.floor((Date.now()-startedAt)/1000); el('callTimer').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');},1000); }
}
function showStage(on){
  el('stage').hidden=!on; el('callSetup').hidden=on;
  if(on) el('stage').scrollIntoView({behavior:reduceMotion?'auto':'smooth',block:'start'});
}
async function getMedia(video){
  if(!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) throw new Error(L('Este navegador não faz chamadas. Use Chrome, Edge, Firefox ou Safari atualizados, abrindo pelo iniciador ou por um site HTTPS.','This browser can\'t make calls. Use an up-to-date Chrome, Edge, Firefox or Safari over HTTPS.'));
  try{ stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:video?{width:{ideal:1280},height:{ideal:720}}:false}); }
  catch(e){
    if(video && ['NotFoundError','NotReadableError','OverconstrainedError'].includes(e.name)){ stream=await navigator.mediaDevices.getUserMedia({audio:true}); toast(L('Câmera indisponível. Entrando só com áudio.','Camera not available. Joining with audio only.')); }
    else throw e;
  }
  el('local').srcObject=stream;
  el('camera').hidden=!stream.getVideoTracks().length;
  el('mic').setAttribute('aria-pressed','true'); el('camera').setAttribute('aria-pressed','true');
}
function attachRemote(remoteStream){
  if(el('remote').srcObject===remoteStream) return;
  el('remote').srcObject=remoteStream; el('waiting').hidden=true; setLive(L('Ao vivo','Live'),true);
  toast(L('Conectado! Bom treino de inglês.','Connected! Have a great session.')); addXP(30);
}
function watchPC(pc){
  if(!pc) return;
  pc.addEventListener('connectionstatechange',()=>{
    const s=pc.connectionState;
    if(s==='failed'){ setLive(L('Falhou','Failed')); callStatus(L('A conexão direta falhou. Redes muito fechadas (empresa, faculdade, alguns 4G) podem exigir um servidor TURN. Tente outra rede ou peça ajuda para configurar o TURN em dados.js.','The direct connection failed. Very strict networks (offices, universities, some mobile data) may need a TURN server. Try another network.')); }
    if(s==='disconnected') setLive(L('Reconectando…','Reconnecting…'));
    if(s==='connected') setLive(L('Ao vivo','Live'),true);
  });
}
function chatLine(who,text){
  const line=make('div',{className:'chatline'},make('b',{textContent:who+': '}),document.createTextNode(text));
  el('callChat').append(line); el('callChat').scrollTop=el('callChat').scrollHeight;
}
function bindData(conn){
  dataConn=conn;
  conn.on('data',d=>{ if(typeof d==='string') chatLine(L('Parceiro','Partner'),d.slice(0,500)); });
  conn.on('close',()=>{ if(dataConn===conn) dataConn=null; });
}
function bindMedia(call){
  media?.close?.(); media=call;
  call.on('stream',attachRemote);
  call.on('close',()=>{ if(media!==call) return; media=null; el('remote').srcObject=null; el('waiting').hidden=false; el('waiting').textContent=roomCode?L('A outra pessoa saiu. A sala continua aberta.','The other person left. The room is still open.'):L('Chamada encerrada.','Call ended.'); setLive(roomCode?L('Aguardando','Waiting'):L('Encerrada','Ended')); });
  call.on('error',()=>{});
  watchPC(call.peerConnection);
}
const peerErrors={
  'peer-unavailable':L('Sala não encontrada. Confira o código ou peça para a pessoa criar a sala de novo e manter a página aberta.','Room not found. Check the code, or ask the person to create the room again and keep the page open.'),
  'network':L('Sem conexão com o serviço de salas. Confira a internet ou use o Modo manual abaixo.','Can\'t reach the room service. Check your internet or use Manual mode below.'),
  'server-error':L('O serviço de salas não respondeu. Tente de novo em instantes ou use o Modo manual abaixo.','The room service did not respond. Try again in a moment or use Manual mode below.'),
  'socket-error':L('O serviço de salas não respondeu. Tente de novo em instantes ou use o Modo manual abaixo.','The room service did not respond. Try again in a moment or use Manual mode below.'),
  'socket-closed':L('A conexão com o serviço de salas caiu. Tente de novo.','Lost connection to the room service. Try again.'),
  'browser-incompatible':L('Este navegador não suporta chamadas. Use Chrome, Edge, Firefox ou Safari atualizados.','This browser does not support calls. Use an up-to-date Chrome, Edge, Firefox or Safari.'),
  'ssl-unavailable':L('O serviço de salas exige HTTPS.','The room service requires HTTPS.')
};
function openPeer(id){
  if(!window.Peer) throw new Error(L('O componente de chamadas não carregou. Atualize a página.','The call component did not load. Refresh the page.'));
  return new Promise((resolve,reject)=>{
    const p=new Peer(id,peerOptions());
    const fail=e=>{ p.off('open',ok); reject(e); };
    const ok=()=>{ p.off('error',fail); resolve(p); };
    p.once('open',ok); p.once('error',fail);
    setTimeout(()=>fail(Object.assign(new Error('timeout'),{type:'server-error'})),12000);
  });
}
function wirePeer(p){
  p.on('error',e=>{ callStatus(peerErrors[e.type]||L('Erro na chamada: ','Call error: ')+(e.type||e.message)); if(e.type==='peer-unavailable'){ leaveCall(false); } });
  p.on('disconnected',()=>{ if(!p.destroyed) setTimeout(()=>{ if(!p.destroyed && p.disconnected) p.reconnect(); },1500); });
}
function shareBase(){
  if(config.siteUrl) return config.siteUrl.replace(/#.*$/,'');
  if(location.protocol==='https:') return location.origin+location.pathname;
  return '';
}
function roomInvite(){
  const base=shareBase(), code=pretty(roomCode);
  return base ? {link:base+'#sala='+code, text:L('Bora treinar inglês no BreakVerso? Entre na minha sala: ','Let’s talk on BreakVerso! Join my room: ')+base+'#sala='+code+L(' (código ',' (code ')+code+')'}
              : {link:'', text:L('Bora treinar inglês no BreakVerso? Abra o BreakVerso, vá em Sala ao vivo e entre com o código ','Let’s talk on BreakVerso! Open BreakVerso, go to Live room and join with the code ')+code};
}
function showRoom(){
  el('roomBox').hidden=false; el('roomCode').value=pretty(roomCode); el('roomCode').textContent=pretty(roomCode);
  const inv=roomInvite();
  el('waRoom').href='https://wa.me/?text='+encodeURIComponent(inv.text);
  el('copyRoom').lastChild.textContent=inv.link?L('Copiar link','Copy link'):L('Copiar convite','Copy invite');
  el('shareRoom').hidden=!navigator.share;
  el('roomHint').textContent=inv.link?L('Mande o link. A sala fica aberta enquanto esta página estiver aberta.','Send the link. The room stays open while this page is open.'):L('Você está na versão local: mande o código. A outra pessoa precisa abrir o BreakVerso (site publicado ou ZIP) e entrar com ele.','You are on the local version: send the code. The other person needs to open BreakVerso and join with it.');
}
el('copyRoom').onclick=()=>{ const inv=roomInvite(); copyText(inv.link||inv.text); };
el('shareRoom').onclick=async()=>{ const inv=roomInvite(); try{ await navigator.share({title:L('Sala BreakVerso','BreakVerso room'),text:inv.text,...(inv.link?{url:inv.link}:{})}); }catch{} };

let roomBusy=false;
el('createRoom').onclick=async()=>{
  if(roomBusy) return; roomBusy=true; el('createRoom').disabled=true; callStatus(L('Criando sala…','Creating room…'));
  try{
    await getMedia(wantVideo());
    for(let i=0;i<4 && !peer;i++){
      roomCode=newCode();
      try{ peer=await openPeer(PREFIX+roomCode.toLowerCase()); }
      catch(e){ if(e.type!=='unavailable-id') throw e; }
    }
    if(!peer) throw new Error(L('Não foi possível reservar um código. Tente de novo.','Could not reserve a code. Try again.'));
    wirePeer(peer);
    peer.on('call',call=>{
      if(media && media.open){ call.close(); return; }
      call.answer(stream); bindMedia(call);
    });
    peer.on('connection',bindData);
    showRoom(); showStage(true); el('roomCode').focus?.();
    el('waiting').hidden=false; el('waiting').textContent=L('Sala ','Room ')+pretty(roomCode)+L(' aberta. Aguardando a outra pessoa entrar…',' is open. Waiting for the other person to join…');
    setLive(L('Aguardando','Waiting')); callStatus(L('Sala criada. Mande o código ou o link para o seu parceiro.','Room created. Send the code or link to your partner.'));
    el('callSetup').hidden=false; // mantém o código visível
  }catch(e){ leaveCall(false); callStatus(e.name==='NotAllowedError'?L('Permissão de microfone ou câmera recusada. Libere no cadeado da barra de endereço.','Microphone or camera permission denied. Allow it from the lock icon in the address bar.'):(peerErrors[e.type]||e.message)); }
  finally{ roomBusy=false; el('createRoom').disabled=false; }
};
el('joinForm').onsubmit=async e=>{
  e.preventDefault(); if(roomBusy) return;
  const code=cleanCode(el('joinCode').value);
  if(code.length!==6){ callStatus(L('O código tem 6 letras ou números, por exemplo K7Q-4MZ.','The code has 6 letters or numbers, e.g. K7Q-4MZ.')); el('joinCode').focus(); return; }
  if(code===roomCode){ callStatus(L('Esse é o código da sua própria sala. Mande-o para outra pessoa.','That is your own room code. Send it to someone else.')); return; }
  roomBusy=true; callStatus(L('Entrando na sala ','Joining room ')+pretty(code)+'…');
  try{
    leaveCall(false);
    await getMedia(wantVideo());
    peer=await openPeer(undefined); wirePeer(peer);
    showStage(true); el('waiting').hidden=false; el('waiting').textContent=L('Conectando à sala ','Connecting to room ')+pretty(code)+'…'; setLive(L('Conectando…','Connecting…'));
    const host=PREFIX+code.toLowerCase();
    bindMedia(peer.call(host,stream));
    const conn=peer.connect(host,{reliable:true}); conn.on('open',()=>bindData(conn));
    callStatus('');
  }catch(e){ leaveCall(false); callStatus(e.name==='NotAllowedError'?L('Permissão de microfone ou câmera recusada. Libere no cadeado da barra de endereço.','Microphone or camera permission denied. Allow it from the lock icon in the address bar.'):(peerErrors[e.type]||e.message)); }
  finally{ roomBusy=false; }
};
function leaveCall(announce=true){
  media?.close?.(); media=null; dataConn?.close?.(); dataConn=null;
  peer?.destroy?.(); peer=null; roomCode='';
  rawPC?.close(); rawPC=null;
  stream?.getTracks().forEach(t=>t.stop()); stream=null;
  el('local').srcObject=null; el('remote').srcObject=null;
  el('roomBox').hidden=true; el('callChat').replaceChildren(); setLive(L('Encerrada','Ended'));
  el('incoming').value=''; el('outgoing').value='';
  showStage(false);
  if(announce) callStatus(L('Chamada encerrada.','Call ended.'));
}
el('hangup').onclick=()=>leaveCall(true);
window.addEventListener('pagehide',()=>leaveCall(false));
for(const [id,kind,label] of [['mic','audio',L('Microfone','Microphone')],['camera','video',L('Câmera','Camera')]]){
  el(id).onclick=()=>{
    const track=stream?.getTracks().find(t=>t.kind===kind);
    if(!track){ toast(label+L(' indisponível.',' not available.')); return; }
    track.enabled=!track.enabled; el(id).setAttribute('aria-pressed',track.enabled);
    toast(label+(track.enabled?L(kind==='audio'?' ligado':' ligada',' on'):L(kind==='audio'?' desligado':' desligada',' off')));
  };
}
el('callChatForm').onsubmit=e=>{
  e.preventDefault(); const text=el('callMsg').value.trim(); if(!text) return;
  if(!dataConn?.open){ toast(L('O chat funciona quando a outra pessoa estiver conectada pela sala.','Chat works once the other person is connected through the room.')); return; }
  dataConn.send(text); chatLine('Você',text); el('callMsg').value='';
};
let topic=0;
const callPrompt=()=>{el('callPrompt').textContent=callTopics[topic];};
el('callTopic').onclick=()=>{topic=(topic+1)%callTopics.length;callPrompt();};
el('callListen').onclick=()=>speak(callTopics[topic]);
callPrompt();
/* Link de convite: #sala=ABC-123 */
function readHash(){
  const m=location.hash.match(/sala=([A-Za-z0-9-]{6,8})/);
  if(m){ el('joinCode').value=pretty(cleanCode(m[1])); el('sala').scrollIntoView(); toast(L('Convite recebido! Clique em Entrar quando estiver pronto.','Invite received! Click Join when you\'re ready.')); el('joinCode').focus({preventScroll:true}); }
}
readHash(); window.addEventListener('hashchange',readHash);
el('joinCode').addEventListener('input',e=>{ const c=cleanCode(e.target.value).slice(0,6); e.target.value=c.length>3?pretty(c):c; });

/* Modo manual (sem serviço de salas) */
function decode(type){
  let description;
  try{description=JSON.parse(atob(el('incoming').value.replace(/\s+/g,'')));}catch{throw new Error(L('Cole o código completo recebido.','Paste the full code you received.'));}
  if(description?.type!==type || typeof description.sdp!=='string')throw new Error(type==='offer'?'Este código não é um convite. Quem criou o convite deve colar a resposta e clicar em Confirmar resposta.':'Este código não é uma resposta. Para aceitar um convite, clique em Aceitar convite.');
  return description;
}
function gather(pc){
  if(pc.iceGatheringState==='complete') return Promise.resolve();
  return new Promise(resolve=>{
    const done=()=>{clearTimeout(t);pc.removeEventListener('icegatheringstatechange',check);resolve();};
    const check=()=>{if(pc.iceGatheringState==='complete')done();};
    const t=setTimeout(done,6000); pc.addEventListener('icegatheringstatechange',check);
  });
}
async function manualPC(video){
  leaveCall(false); await getMedia(video);
  rawPC=new RTCPeerConnection({iceServers:config.iceServers});
  stream.getTracks().forEach(t=>rawPC.addTrack(t,stream));
  rawPC.ontrack=e=>attachRemote(e.streams[0]);
  watchPC(rawPC); showStage(true); el('callSetup').hidden=false; el('manualMode').open=true; setLive(L('Aguardando','Waiting'));
}
const manual=fn=>async()=>{ try{ await fn(); }catch(e){ callStatus(e.name==='NotAllowedError'?L('Permissão de microfone ou câmera recusada.','Microphone or camera permission denied.'):e.message); } };
el('callStart').onclick=manual(async()=>{
  await manualPC(wantVideo());
  await rawPC.setLocalDescription(await rawPC.createOffer()); await gather(rawPC);
  el('outgoing').value=btoa(JSON.stringify(rawPC.localDescription)); callStatus(L('Envie o convite (código à direita) para o parceiro.','Send the invite (code on the right) to your partner.'));
});
el('join').onclick=manual(async()=>{
  const invite=decode('offer');
  await manualPC(wantVideo() && /^m=video /m.test(invite.sdp));
  await rawPC.setRemoteDescription(invite);
  await rawPC.setLocalDescription(await rawPC.createAnswer()); await gather(rawPC);
  el('outgoing').value=btoa(JSON.stringify(rawPC.localDescription)); callStatus(L('Envie o código de resposta a quem criou o convite.','Send the answer code to the person who created the invite.'));
});
el('apply').onclick=manual(async()=>{
  if(rawPC?.signalingState!=='have-local-offer') throw new Error(L('Crie um convite antes de confirmar a resposta.','Create an invite before confirming the answer.'));
  await rawPC.setRemoteDescription(decode('answer')); setLive(L('Conectando…','Connecting…'));
});
el('copyCode').onclick=()=>{ if(!el('outgoing').value){ toast(L('Crie ou aceite um convite primeiro.','Create or accept an invite first.')); return; } copyText(el('outgoing').value); };


/* ---------- Mural de parceiros (Supabase) ---------- */
const SB=config.supabaseUrl&&config.supabaseKey ? {url:config.supabaseUrl.replace(/\/+$/,''), key:config.supabaseKey} : null;
const sbHeaders=()=>({apikey:SB.key, ...(SB.key.startsWith('eyJ')?{Authorization:'Bearer '+SB.key}:{}), 'Content-Type':'application/json'});
let partners=[];
const LANGS={english:['english','inglês','ingles','inglés','eng'],portugu:['portugu'],spanish:['spanish','espanhol','español','espanol']};
const handleOf=v=>String(v||'').trim().replace(/^@/,'').replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/\/.*$/,'');
async function loadPartners(){
  el('muralStatus').textContent=L('Carregando…','Loading…');
  try{
    const r=await fetch(SB.url+'/rest/v1/partners?select=*&order=created_at.desc&limit=200',{headers:sbHeaders()});
    if(!r.ok) throw new Error(r.status);
    partners=await r.json(); renderPartners();
  }catch{ el('muralStatus').textContent=L('Não deu para carregar o mural agora. Confira a internet.','Could not load the board right now. Check your internet.'); }
}
function renderPartners(){
  const q=normalize(el('muralSearch').value), lang=el('muralLang').value;
  const list=partners.filter(p=>{
    const hay=normalize([p.name,p.city,p.country,p.crew,p.speaks,p.wants,p.bio].join(' '));
    const want=normalize(p.speaks||'');
    return (!q||hay.includes(q)) && (!lang||LANGS[lang].some(w=>want.includes(w)));
  });
  el('muralStatus').textContent=partners.length ? list.length+L(' breaker(s) no mural',' breaker(s) on the board') : L('Ninguém publicou ainda. Seja o primeiro!','Nobody has posted yet. Be the first!');
  el('muralList').replaceChildren(...list.map(p=>{
    const h=handleOf(p.instagram);
    const ig=make('a',{className:'btn ghost sm',href:'https://instagram.com/'+encodeURIComponent(h),target:'_blank',rel:'noopener noreferrer',textContent:'@'+h});
    const call=make('button',{className:'primary sm',type:'button'},icon('video'),document.createTextNode(L('Chamar para a sala','Invite to a room')));
    call.onclick=()=>inviteFromBoard(h);
    const tags=[LANG==='en'&&EN[p.level]?EN[p.level]:p.level,p.speaks&&L('Fala: ','Speaks: ')+p.speaks,p.wants&&L('Quer: ','Wants: ')+p.wants,p.availability].filter(Boolean);
    return make('li',{},
      make('div',{className:'who'},make('span',{className:'avatar',textContent:(p.name||'?').replace(/^b-?(boy|girl)\s*/i,'').slice(0,1).toUpperCase()||'B'}),
        make('div',{},make('h3',{textContent:p.name}),make('div',{className:'meta',textContent:[p.city,p.country].filter(Boolean).join(', ')+(p.crew?' · '+p.crew:'')}))),
      make('div',{className:'tags'},...tags.map(t=>make('span',{textContent:t}))),
      p.bio?make('p',{className:'bio',textContent:p.bio}):'',
      make('div',{className:'row'},call,ig));
  }));
}
function inviteFromBoard(handle){
  window.open('https://ig.me/m/'+encodeURIComponent(handle),'_blank','noopener');
  if(peer&&roomCode){ copyText(roomInvite().text); toast(L('Convite da sua sala copiado. Cole na DM!','Your room invite is copied. Paste it in the DM!')); return; }
  el('sala').scrollIntoView({behavior:reduceMotion?'auto':'smooth'});
  toast(L('Crie sua sala aqui e mande o link na DM.','Create your room here and send the link in the DM.'));
  el('createRoom').focus({preventScroll:true});
}
if(!SB){ el('muralOn').hidden=true; el('muralOff').hidden=false; }
else{
  let mt; el('muralSearch').oninput=()=>{clearTimeout(mt);mt=setTimeout(renderPartners,120);};
  el('muralLang').onchange=renderPartners;
  el('muralOpen').onclick=()=>{
    const k=state.kit||{};
    if(!el('mName').value) el('mName').value=k.inName||'';
    if(!el('mInsta').value) el('mInsta').value=k.inInsta||'';
    if(!el('mCity').value) el('mCity').value=k.inCity||'';
    if(!el('mCrew').value) el('mCrew').value=k.inCrew||'';
    if(LANG==='en'){ if(el('mCountry').value==='Brasil') el('mCountry').value=''; if(el('mSpeaks').value==='Português') el('mSpeaks').value='English'; if(el('mWants').value==='English') el('mWants').value='Português'; }
    el('mStatus').textContent=''; el('muralDialog').showModal();
  };
  el('mCancel').onclick=()=>el('muralDialog').close();
  el('muralForm').onsubmit=async e=>{
    e.preventDefault();
    const h=handleOf(el('mInsta').value);
    if(!/^[A-Za-z0-9._]{1,30}$/.test(h)){ el('mStatus').textContent=L('Instagram inválido. Use só o @usuario.','Invalid Instagram. Use just your @username.'); return; }
    if(state.lastPost && Date.now()-state.lastPost<20*3600*1000){ el('mStatus').textContent=L('Você já publicou hoje. Tente de novo amanhã.','You already posted today. Try again tomorrow.'); return; }
    const v=id=>el(id).value.trim()||null;
    const body={name:v('mName'),instagram:'@'+h,city:v('mCity'),country:v('mCountry'),crew:v('mCrew'),level:v('mLevel'),speaks:v('mSpeaks'),wants:v('mWants'),availability:v('mAvail'),bio:v('mBio')};
    el('mSend').disabled=true; el('mStatus').textContent=L('Publicando…','Posting…');
    try{
      const r=await fetch(SB.url+'/rest/v1/partners',{method:'POST',headers:{...sbHeaders(),Prefer:'return=minimal'},body:JSON.stringify(body)});
      if(!r.ok) throw new Error(r.status);
      state.lastPost=Date.now(); save(); addXP(20);
      el('muralDialog').close(); toast(L('Perfil publicado no mural!','Profile posted on the board!'),'xp'); loadPartners();
    }catch{ el('mStatus').textContent=L('Não deu para publicar agora. Tente de novo em instantes.','Could not post right now. Try again in a moment.'); }
    finally{ el('mSend').disabled=false; }
  };
  if('IntersectionObserver' in window){ const o=new IntersectionObserver(es=>{ if(es.some(x=>x.isIntersecting)){ o.disconnect(); loadPartners(); } },{rootMargin:'300px'}); o.observe(el('mural')); }
  else loadPartners();
}

/* ---------- App instalável e offline ---------- */
let installEvent=null;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installEvent=e; el('install').hidden=false; });
el('install').onclick=async()=>{ if(!installEvent) return; installEvent.prompt(); await installEvent.userChoice.catch(()=>{}); installEvent=null; el('install').hidden=true; };
window.addEventListener('appinstalled',()=>{ el('install').hidden=true; toast(L('BreakVerso instalado!','BreakVerso installed!')); });
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(()=>{});
function net(){ el('netStatus').textContent=navigator.onLine?'':L('Você está offline: a prática funciona normalmente, mas a Sala ao vivo precisa de internet.','You are offline: practice works, but the Live room needs internet.'); }
addEventListener('online',net); addEventListener('offline',net); net();

/* Primeira visita: perfil */
if(!state.level && LANG==='pt' && !location.hash.includes('sala=')) openProfile();

/* Idioma */
el('langLabel').textContent=LANG==='en'?'PT':'EN';
el('langBtn').setAttribute('aria-label',LANG==='en'?'Mudar para português':'Switch to English');
el('langBtn').onclick=()=>{
  if((peer||rawPC) && !confirm(L('Mudar o idioma encerra a chamada. Continuar?','Changing the language ends the call. Continue?'))) return;
  try{ localStorage.setItem('breakverso-lang', LANG==='en'?'pt':'en'); }catch{}
  const u=new URL(location.href); u.searchParams.delete('lang'); if(u.href===location.href) location.reload(); else location.replace(u.href);
};

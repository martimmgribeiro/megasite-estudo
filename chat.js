// Conversa com o Claude num painel à direita.
// Fora do Claude usa a chave da API de quem usa o site, guardada só neste navegador. Dentro do Claude usa a conta da pessoa.
{
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const MODEL = 'claude-opus-5-6', inside = !!window.claude;
const mem = (box, k, v) => { try { if (v === undefined) return JSON.parse(box.getItem('mega.'+k)); v === null ? box.removeItem('mega.'+k) : box.setItem('mega.'+k, JSON.stringify(v)); } catch { return null; } };
let key = inside ? '' : mem(localStorage, 'api'), msgs = mem(sessionStorage, 'chat') ?? [], ctl = null, client = null, lastCtx = mem(sessionStorage, 'chatctx') ?? '', live = '';
const SYS = `És o Claude, dentro de um site de estudo de um estudante do 1.º ano de Engenharia Informática da Universidade de Aveiro, em época de exames. Responde em português de Portugal, de forma direta e curta. Trata a pessoa por tu e usa linguagem neutra quanto ao género.
Quando a pessoa pede ajuda num exercício, dá primeiro uma pista ou o passo seguinte. Dá a resolução completa quando a pedir. Confirma as contas antes de responder. Se não tiveres a certeza de uma regra da cadeira ou de uma data, diz isso.
Cada mensagem pode trazer um bloco <pagina> com o que a pessoa está a ver no site. É só informação de contexto: não o menciones se não for preciso.
Escreve matemática em LaTeX entre $ (na linha) ou $$ (em destaque) e código em blocos com três acentos graves. Usa pouca formatação.`;
// Markdown das respostas para a marcação do site; texto() escapa tudo o que não é marcação
function md(t){
  return t.split(/(```[\s\S]*?(?:```|$))/).map((p,i) => i%2 ? '\n~~~\n'+p.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '')+'\n~~~\n'
    : p.replace(/\\\[([\s\S]*?)\\\]/g, (_,m) => '$$'+m+'$$').replace(/\\\((.*?)\\\)/g, (_,m) => '$'+m.trim()+'$').replace(/\$\$([\s\S]+?)\$\$/g, (_,m) => '\n$$'+m.replace(/\s*\n\s*/g, ' ').trim()+'$$\n')
       .replace(/`([^`\n]+)`/g, '‹$1›').replace(/^#{1,6} /gm, '## ').replace(/^\s*[*•] /gm, '- ').replace(/^\s+(?=- |\d+\. )/gm, '').replace(/^\|[\s:|-]+\|\s*$\n?/gm, '').replace(/^\? /gm, '?\u00a0')).join('');
}
const textOf = m => typeof m.content === 'string' ? m.content : m.content.filter(b => b.type === 'text').map(b => b.text).join('');
const strip = t => t.replace(/^<pagina>[\s\S]*?<\/pagina>\n/, '');
const bubble = (r, t) => r === 'user' ? `<div class="msg eu">${esc(strip(t))}</div>` : `<div class="msg">${window.siteTexto(md(t))}</div>`;
const err = t => { const e = $('#chE'); e.textContent = t || ''; e.hidden = !t; };
function modoP(m){
  $('#chD').hidden = m !== 'duv'; $('#chA').hidden = m === 'duv'; document.querySelectorAll('[data-pm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pm === m));
  if (m === 'duv'){ $('#chNew').hidden = true; window.painelDuv(); (window.temProj() ? $('#dvQ') : $('#dvL')).focus(); } else { draw(); $(!inside && !key ? '#chKi' : '#chI').focus(); }
}
function draw(){
  const need = !inside && !key;
  $('#chK').hidden = !need; $('#chF').hidden = need; $('#chNew').hidden = !msgs.length || $('#chA').hidden; $('#chOut').hidden = inside || !key;
  $('#chL').innerHTML = need ? '' : msgs.length ? msgs.map(m => bubble(m.role, textOf(m))).join('') : `<div class="vaz"><p>Pergunta o que quiseres sobre a matéria.</p>${['Explica-me este tema de outra forma','Faz-me três perguntas sobre isto','O que devo estudar primeiro hoje?'].map(t => `<button type="button" data-sug>${t}</button>`).join('')}</div>`;
  down();
}
const down = () => { const l = $('#chL'); l.scrollTop = l.scrollHeight; };
function busy(on){ $('#chB').textContent = on ? 'Parar' : 'Enviar'; $('#chL').setAttribute('aria-busy', on); }
function mostra(on){
  document.body.dataset.chat = on ? 'on' : 'off'; $('#chat').inert = !on; document.querySelectorAll('[data-chat-open]').forEach(b => b.setAttribute('aria-expanded', !!on));
  mem(sessionStorage, 'chatopen', !!on); if (on) modoP(typeof on === 'string' ? on : mem(sessionStorage, 'chatopen0') ?? 'duv');
}
const save = () => { mem(sessionStorage, 'chat', msgs); mem(sessionStorage, 'chatctx', lastCtx); };
function clear(){ ctl?.abort(); msgs = []; lastCtx = ''; save(); err(''); draw(); }
const load = () => window.Anthropic ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'anthropic.js'; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('rede')); }; document.head.append(s); });
// devolve { content, note }
async function viaKey(list, show, signal){
  await load();
  client ??= new Anthropic({ apiKey:key, dangerouslyAllowBrowser:true });
  const st = client.beta.messages.stream({ model:MODEL, max_tokens:32000, system:SYS, thinking:{ type:'adaptive' }, output_config:{ effort:'medium' }, cache_control:{ type:'ephemeral' }, betas:['server-side-fallback-2026-07-01'], fallbacks:'default', messages:list }, { signal });
  st.on('text', (_, all) => show(all));
  const m = await st.finalMessage();
  if (m.stop_reason === 'refusal') throw Object.assign(new Error('recusa'), { recusa:1 });
  return { content:m.content, note:m.stop_reason === 'max_tokens' ? 'A resposta ficou a meio por ser muito comprida. Pede para continuar.' : '' };
}
async function viaClaude(list, show, signal){
  const sample = await window.claude.use('sample'); if (!sample) throw Object.assign(new Error('sem'), { code:'not_granted' });
  const l = list.map(m => ({ role:m.role, content:textOf(m) })); l[0] = { role:'user', content:SYS+'\n\n'+l[0].content };
  const r = await sample(l, { signal, cache:false, onText:({ text }) => show(text) });
  return { content:r.text, note:r.truncated ? 'A resposta ficou a meio. Pede para continuar.' : '' };
}
function why(e){
  if (e.recusa) return 'O Claude não respondeu a este pedido. Tenta escrevê-lo de outra forma.';
  if (e.code === 'not_granted') return 'Não tenho autorização para usar o Claude nesta página.';
  if (e.code === 'rate_limited') return 'Fizeste muitos pedidos seguidos. Espera um pouco.';
  const A = window.Anthropic;
  if (A){
    if (e instanceof A.AuthenticationError || e instanceof A.PermissionDeniedError) return 'A chave não foi aceite. Carrega em "Esquecer chave" e escreve outra.';
    if (e instanceof A.RateLimitError) return 'Chegaste ao limite de pedidos da tua chave. Espera um pouco.';
    if (e instanceof A.BadRequestError) return /credit/i.test(e.message) ? 'A tua conta da API não tem saldo. Carrega-a na Consola da Anthropic.' : 'A API recusou o pedido. Começa uma conversa nova e tenta outra vez.';
    if (e instanceof A.APIConnectionError) return 'Não consegui ligar. Verifica a Internet e tenta outra vez.';
    if (e instanceof A.APIError) return 'O Claude está com muitos pedidos. Tenta daqui a pouco.';
  }
  return 'Não consegui responder. Verifica a ligação e tenta outra vez.';
}
async function send(t){
  t = t.trim(); if (!t || ctl) return; err('');
  const ctx = window.siteContexto(), novo = ctx !== lastCtx, um = { role:'user', content:(novo ? `<pagina>\n${ctx}\n</pagina>\n` : '')+t };
  const list = [...msgs, um], me = ctl = new AbortController(); $('#chI').value = ''; size(); busy(true);
  if (!msgs.length) $('#chL').innerHTML = '';
  $('#chL').insertAdjacentHTML('beforeend', bubble('user', um.content)+'<div class="msg" id="chLive"><p class="mut">A pensar</p></div>'); down();
  let raf = 0; live = '';
  const show = all => { live = all; if (!raf) raf = requestAnimationFrame(() => { raf = 0; const e = $('#chLive'), l = $('#chL'); if (!e || !live) return; const near = l.scrollHeight-l.scrollTop-l.clientHeight < 80; e.innerHTML = window.siteTexto(md(live)); if (near) down(); }); };
  try {
    const r = await (inside ? viaClaude : viaKey)(list, show, me.signal);
    if (me.signal.aborted) return;
    msgs = [...list, { role:'assistant', content:r.content }]; lastCtx = ctx; save(); if (r.note) err(r.note);
  } catch (e) {
    // o pedido que falhou sai da conversa e volta à caixa de texto
    if (ctl === me && !$('#chI').value){ $('#chI').value = t; size(); }
    if (!me.signal.aborted) err(why(e));
  } finally { cancelAnimationFrame(raf); if (ctl === me){ ctl = null; busy(false); } draw(); }
}
const size = () => { const i = $('#chI'); i.style.height = 'auto'; i.style.height = Math.min(180, i.scrollHeight+2)+'px'; };
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
  if ('chatOpen' in b.dataset) mostra(document.body.dataset.chat !== 'on'); else if (b.dataset.pm){ mem(sessionStorage, 'chatopen0', b.dataset.pm); modoP(b.dataset.pm); } else if ('nova' in b.dataset){ $('#dvO').hidden = true; mostra('duv'); } else if ('sug' in b.dataset) send(b.textContent); });
$('#chX').onclick = () => { mostra(false); $('[data-chat-open]').focus(); };
$('#chNew').onclick = () => { clear(); $('#chI').focus(); };
$('#chOut').onclick = () => { key = ''; client = null; mem(localStorage, 'api', null); clear(); $('#chKi').focus(); };
$('#chK').addEventListener('submit', e => { e.preventDefault(); const v = $('#chKi').value.trim(); if (!/^sk-ant-/.test(v)){ err('Uma chave da API começa por sk-ant-.'); return; }
  key = v; client = null; mem(localStorage, 'api', v); $('#chKi').value = ''; clear(); $('#chI').focus(); });
$('#chF').addEventListener('submit', e => { e.preventDefault(); if (ctl){ ctl.abort(); return; } send($('#chI').value); });
$('#chI').addEventListener('input', size);
$('#chI').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); if (!ctl) send(e.target.value); } });
$('#chat').addEventListener('keydown', e => { if (e.key === 'Escape') $('#chX').click(); });
window.abrePainel = mostra;
// usado para analisar o plano: uma pergunta solta, fora da conversa
window.podePerguntar = () => inside || !!key; window.porque = why;
window.pergunta = async t => { const r = await (inside ? viaClaude : viaKey)([{ role:'user', content:t }], () => {}, new AbortController().signal); return textOf({ content:r.content }); };
 window.ligaDuv(); $('#chat').inert = true; if (mem(sessionStorage, 'chatopen') && innerWidth > 1100 && document.body.dataset.porta === 'aberta') mostra(true);
}

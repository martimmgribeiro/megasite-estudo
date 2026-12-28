// Conversa com o Gemini num painel à direita. A chave é de quem usa o site e fica só neste navegador.
// O que o Gemini sabe e pode fazer vem de window.site (no fim de app.js).
{
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const API = 'https://generativelanguage.googleapis.com/v1beta/models';
// [modelo, quanto pensa]. Todos têm versão gratuita; quando um chega ao limite ou demora a começar, tenta-se o seguinte.
const MODOS = { rapido:[['gemini-3.5-flash-lite', 'low'], ['gemini-3.6-flash', 'minimal'], ['gemini-3.8-flash', 'low'], ['gemini-3.1-flash-lite', null]],
                fundo:[['gemini-3.8-flash', 'medium'], ['gemini-3.6-flash', 'medium'], ['gemini-3.5-flash-lite', 'high'], ['gemini-3.1-flash-lite', null]] };
const ESPERA = { rapido:9000, fundo:45000 };
const mem = (box, k, v) => { try { if (v === undefined) return JSON.parse(box.getItem('mega.'+k)); v === null ? box.removeItem('mega.'+k) : box.setItem('mega.'+k, JSON.stringify(v)); } catch { return null; } };
const dentro = !!window.claude; // dentro do Claude a página não pode ligar-se ao Google
let key = mem(localStorage, 'gem') ?? '', msgs = mem(sessionStorage, 'gconv') ?? [], conv = mem(sessionStorage, 'gid') ?? null, ctl = null, live = '', modo = mem(localStorage, 'gmodo') === 'fundo' ? 'fundo' : 'rapido', desfaz = null, cheio = {};
mem(localStorage, 'api', null); // chave do chat antigo
const SYS = `És o assistente de estudo do site "Época de exames", de um estudante do 1.º ano de Engenharia Informática da Universidade de Aveiro. Responde em português de Portugal, de forma direta e curta. Trata a pessoa por tu e usa linguagem neutra quanto ao género.
Em baixo tens os dados do site neste momento: horário de hoje, plano, notas, provas, temas, simulacros, dúvidas e a página aberta. Usa-os para responder. Se te perguntarem o que estudar agora, diz a hora, a cadeira, o tema e porquê.
Se a página aberta for um tema, o resumo dele já vem nos dados. Usa a mesma notação e o mesmo método. Chama ler_tema só quando precisares do resumo ou dos exercícios de outro tema. Não chames funções para perguntas que os dados já respondem, e se precisares de várias chama-as todas de uma vez.
Podes mexer no site com as funções. Muda alguma coisa só quando a pessoa o pedir ou aceitar a tua sugestão, e depois diz numa frase o que mudou. Nunca digas que mudaste algo se a função devolveu erro.
Num exercício, dá primeiro uma pista ou o passo seguinte. Dá a resolução completa quando a pedirem. Confirma as contas antes de responder. Não inventes regras das cadeiras nem datas: se não estão nos dados, diz isso.
Escreve matemática em LaTeX entre $ (na linha) ou $$ (em destaque) e código em blocos com três acentos graves. Usa pouca formatação e não mostres os códigos internos dos temas.`;
// Markdown das respostas para a marcação do site; siteTexto() escapa tudo o que não é marcação
function md(t){
  return t.split(/(```[\s\S]*?(?:```|$))/).map((p,i) => i%2 ? '\n~~~\n'+p.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '')+'\n~~~\n'
    : p.replace(/\\\[([\s\S]*?)\\\]/g, (_,m) => '$$'+m+'$$').replace(/\\\((.*?)\\\)/g, (_,m) => '$'+m.trim()+'$').replace(/\$\$([\s\S]+?)\$\$/g, (_,m) => '\n$$'+m.replace(/\s*\n\s*/g, ' ').trim()+'$$\n')
       .replace(/`([^`\n]+)`/g, '‹$1›').replace(/^#{1,6} /gm, '## ').replace(/^\s*[*•] /gm, '- ').replace(/^\s+(?=- |\d+\. )/gm, '').replace(/^\|[\s:|-]+\|\s*$\n?/gm, '').replace(/^\? /gm, '?\u00a0')).join('');
}
const textOf = m => (m.parts ?? []).map(p => p.text ?? '').join('');
const feitos = m => (m.parts ?? []).map(p => p.functionResponse?.response?.feito).filter(Boolean);
function bolha(m){
  const f = feitos(m); if (f.length) return `<ul class="fez">${f.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const t = textOf(m); if (!t.trim()) return '';
  return m.role === 'user' ? `<div class="msg eu">${esc(t)}</div>` : `<div class="msg">${window.siteTexto(md(t))}</div>`;
}
const err = t => { const e = $('#chE'); e.textContent = t || ''; e.hidden = !t; };
const down = () => { const l = $('#chL'); l.scrollTop = l.scrollHeight; };
function draw(){
  const sem = !key || dentro;
  $('#chK').hidden = !sem || dentro; $('#chF').hidden = sem; $('#chFora').hidden = !dentro; $('#chNew').hidden = $('#chG').hidden = sem || !msgs.length; $('#chG').disabled = !!conv; $('#chG').textContent = conv ? 'Guardada' : 'Guardar dúvida'; $('#chOut').hidden = $('#chM').hidden = sem;
  $('#chL').innerHTML = sem ? '' : msgs.length ? msgs.map(bolha).join('')+(desfaz ? '<button type="button" class="btn quiet sm" data-desfaz>Desfazer mudanças</button>' : '')
    : `<div class="vaz"><p>Pergunta o que quiseres sobre o teu estudo.</p>${window.siteSugestoes().map(t => `<button type="button" data-sug>${esc(t)}</button>`).join('')}</div>`;
  down();
}
function busy(on){ $('#chB').textContent = on ? 'Parar' : 'Enviar'; $('#chL').setAttribute('aria-busy', on); }
function mostra(on){
  document.body.dataset.chat = on ? 'on' : 'off'; $('#chat').inert = !on; document.querySelectorAll('[data-chat-open]').forEach(b => b.setAttribute('aria-expanded', !!on));
  mem(sessionStorage, 'chatopen', !!on); if (on){ draw(); (key ? $('#chI') : $('#chKi')).focus(); }
}
const save = () => { mem(sessionStorage, 'gconv', msgs); mem(sessionStorage, 'gid', conv); if (conv) mem(localStorage, 'conv.'+conv, msgs); };
function nova(l = [], id = null){ ctl?.abort(); ctl = null; busy(false); msgs = l; conv = id; desfaz = null; save(); err(''); draw(); }

// ---------- ligação ----------
const falha = (code, msg, reason) => Object.assign(new Error(msg || code), { code, reason });
async function erroDe(r){ let e = {}; try { const j = await r.json(); e = (Array.isArray(j) ? j[0] : j).error ?? {}; } catch {} return falha(r.status, e.message, e.details?.find(d => d.reason)?.reason); }
async function pede([modelo, nivel], corpo, show, sinal, espera){
  // desiste deste modelo se não chegar nada a tempo
  const lim = new AbortController(), signal = AbortSignal.any([sinal, lim.signal]); let tarde = false; const rel = setTimeout(() => { tarde = true; lim.abort(); }, espera);
  try { return await corre(modelo, { ...corpo, generationConfig:{ ...corpo.generationConfig, ...(nivel ? { thinkingConfig:{ thinkingLevel:nivel } } : {}) } }, show, signal, () => clearTimeout(rel)); }
  catch (e) { throw tarde && !sinal.aborted ? falha(503) : e; } finally { clearTimeout(rel); }
}
async function corre(modelo, corpo, show, signal, chegou){
  const r = await fetch(`${API}/${modelo}:streamGenerateContent?alt=sse`, { method:'POST', signal, headers:{ 'content-type':'application/json', 'x-goog-api-key':key }, body:JSON.stringify(corpo) });
  if (!r.ok) throw await erroDe(r);
  const rd = r.body.pipeThrough(new TextDecoderStream()).getReader(), parts = []; let buf = '', fim = '', bloq = '';
  const linha = l => { if (!l.startsWith('data:')) return; let j; try { j = JSON.parse(l.slice(5)); } catch { return; } if (j.error) throw falha(j.error.code, j.error.message);
    const c = j.candidates?.[0]; bloq ||= j.promptFeedback?.blockReason ?? ''; fim = c?.finishReason ?? fim;
    if (c) chegou();
    for (const p of c?.content?.parts ?? []){ if (p.thought) continue; const u = parts.at(-1);
      // junta texto seguido; uma assinatura fica na parte em que veio
      if (p.text != null && u?.text != null && !u.thoughtSignature){ u.text += p.text; if (p.thoughtSignature) u.thoughtSignature = p.thoughtSignature; } else parts.push({ ...p }); }
    show(textOf({ parts })); };
  for (;;){ const { value, done } = await rd.read(); if (done) break; buf += value; let i; while ((i = buf.indexOf('\n')) >= 0){ linha(buf.slice(0, i).trim()); buf = buf.slice(i+1); } }
  linha(buf.trim());
  if (bloq || ['SAFETY','PROHIBITED_CONTENT','BLOCKLIST','RECITATION','SPII'].includes(fim)) throw falha('recusa');
  if (!fim) throw falha('cortada');
  if (!parts.length) throw falha('vazia');
  return { parts, fim };
}
// passa ao modelo seguinte quando um está no limite, em baixo ou não existe para esta chave
async function pedeAlgum(corpo, show, signal, qual = modo){
  let ult; const l = MODOS[qual]; for (const x of l){ const m = x[0]; if (cheio[m] > Date.now()) continue;
    try { return await pede(x, corpo, show, signal, x === l.at(-1) ? 60000 : ESPERA[qual]); } catch (e) { if (signal.aborted || ![404, 429, 500, 503].includes(e.code)) throw e; ult = e; cheio[m] = Date.now()+(e.code === 404 ? 864e5 : 6e4); } }
  throw ult ?? falha(429);
}
const base = () => ({ systemInstruction:{ parts:[{ text:SYS+'\n\n'+window.site.dados() }] }, generationConfig:{} });
function why(e){
  if (e.code === 'recusa') return 'O Gemini não respondeu a este pedido. Tenta escrevê-lo de outra forma.';
  if (e.code === 'cortada' || e.code === 'vazia') return 'A resposta não chegou completa. Tenta outra vez.';
  if (e.reason === 'API_KEY_INVALID' || e.code === 401) return 'A chave não foi aceite. Carrega em "Esquecer chave" e cola outra.';
  if (e.code === 403) return 'Esta chave não tem acesso ao Gemini. Confirma no Google AI Studio que é uma chave da API do Gemini.';
  if (e.code === 429) return 'Chegaste ao limite gratuito do Gemini. Espera um minuto. Se continuar, foi o limite do dia, que volta de manhã.';
  if (e.code === 400) return 'O Gemini recusou o pedido. Começa uma conversa nova e tenta outra vez.';
  if (e.code >= 500) return 'O Gemini está com muitos pedidos. Tenta daqui a pouco.';
  return 'Não consegui ligar ao Gemini. Verifica a Internet e tenta outra vez.';
}
async function send(t){
  t = t.trim(); if (!t || ctl || !key || dentro) return; err('');
  const antes = msgs, me = ctl = new AbortController(); let list = [...msgs, { role:'user', parts:[{ text:t }] }], foto = null;
  $('#chI').value = ''; size(); busy(true); desfaz = null;
  let passo = 'A pensar'; const pinta = () => { $('#chL').innerHTML = list.map(bolha).join('')+`<div class="msg" id="chLive"><p class="mut">${passo}</p></div>`; down(); };
  let raf = 0; const show = all => { live = all; if (!raf) raf = requestAnimationFrame(() => { raf = 0; const e = $('#chLive'), l = $('#chL'); if (!e || !live.trim()) return; const near = l.scrollHeight-l.scrollTop-l.clientHeight < 80; e.innerHTML = window.siteTexto(md(live)); if (near) down(); }); };
  try {
    pinta();
    for (let volta = 0; volta < 8; volta++){
      live = ''; const r = await pedeAlgum({ ...base(), contents:list, tools:[{ functionDeclarations:window.site.funcoes }] }, show, me.signal); if (me.signal.aborted) return;
      list = [...list, { role:'model', parts:r.parts }]; const calls = r.parts.filter(p => p.functionCall);
      if (!calls.length){ if (r.fim === 'MAX_TOKENS') err('A resposta ficou a meio. Pede para continuar.'); break; }
      foto ??= window.site.foto(); passo = calls.some(p => p.functionCall.name === 'ler_tema') ? 'A ler o tema' : 'A acabar';
      const res = calls.map(({ functionCall:f }) => { let x; try { x = window.site.faz(f.name, f.args ?? {}); } catch { x = { erro:'A função falhou.' }; } return { functionResponse:{ ...(f.id ? { id:f.id } : {}), name:f.name, response:x } }; });
      list = [...list, { role:'user', parts:res }]; cancelAnimationFrame(raf); raf = 0; pinta();
      if (volta === 7) err('O Gemini parou a meio. Pede-lhe para continuar.');
    }
    msgs = list; save();
  } catch (e) {
    if (me.signal.aborted && ctl !== me) return;
    // se já mexeu no site, a conversa fica com o que foi feito; senão o pedido volta à caixa de texto
    if (list.some((m,i) => i >= antes.length && feitos(m).length)){ msgs = [...list.slice(0, list.findLastIndex(m => feitos(m).length)+1), { role:'model', parts:[{ text:'Fiz esta mudança, mas a resposta parou a meio.' }] }]; save(); }
    else if (!$('#chI').value){ $('#chI').value = t; size(); }
    if (!me.signal.aborted) err(why(e));
  } finally { cancelAnimationFrame(raf); if (ctl === me){ ctl = null; busy(false); if (foto && msgs !== antes && msgs.slice(antes.length).some(m => m.parts.some(p => p.functionResponse?.response?.desfaz))) desfaz = foto; draw(); } }
}
const size = () => { const i = $('#chI'); i.style.height = 'auto'; i.style.height = Math.min(180, i.scrollHeight+2)+'px'; };
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('chatOpen' in d) mostra(document.body.dataset.chat !== 'on');
  else if ('nova' in d){ mostra(true); if (key) nova(); $(key ? '#chI' : '#chKi').focus(); }
  else if (d.gm){ modo = d.gm; mem(localStorage, 'gmodo', modo); pintaModo(); $('#chI').focus(); }
  else if ('sug' in d) send(b.textContent);
  else if ('desfaz' in d){ window.site.volta(desfaz); desfaz = null; msgs = [...msgs, { role:'user', parts:[{ text:'Desfiz as mudanças que acabaste de fazer.' }] }, { role:'model', parts:[{ text:'Está como estava antes.' }] }]; save(); draw(); } });
$('#chX').onclick = () => { mostra(false); $('[data-chat-open]').focus(); };
$('#chNew').onclick = () => { nova(); $('#chI').focus(); };
const pintaModo = () => document.querySelectorAll('[data-gm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.gm === modo)); pintaModo();
$('#chG').onclick = () => { conv = window.site.guardaDuvida(textOf(msgs.find(m => m.role === 'user')).trim()); save(); draw(); };
$('#chOut').onclick = () => { key = ''; mem(localStorage, 'gem', null); nova(); $('#chKi').focus(); };
$('#chK').addEventListener('submit', async e => { e.preventDefault(); const v = $('#chKi').value.trim(), b = $('#chK .btn'); if (!/^[\w.-]{20,}$/.test(v)){ err('Isto não parece uma chave. Copia-a outra vez do Google AI Studio.'); return; }
  err(''); b.disabled = true; b.textContent = 'A testar a chave';
  try { const r = await fetch(API+'?pageSize=1', { headers:{ 'x-goog-api-key':v } }); if (!r.ok) throw await erroDe(r); key = v; mem(localStorage, 'gem', v); $('#chKi').value = ''; nova(); $('#chI').focus(); }
  catch (x) { err(x.reason === 'API_KEY_INVALID' ? 'O Google não aceitou esta chave. Copia-a outra vez.' : why(x)); }
  finally { b.disabled = false; b.textContent = 'Testar e guardar'; } });
$('#chF').addEventListener('submit', e => { e.preventDefault(); if (ctl){ ctl.abort(); return; } send($('#chI').value); });
$('#chI').addEventListener('input', size);
$('#chI').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); if (!ctl) send(e.target.value); } });
$('#chat').addEventListener('keydown', e => { if (e.key === 'Escape') $('#chX').click(); });
window.gemini = {
  pronto:() => !!key && !dentro, abre:() => mostra(true), porque:why,
  // pergunta numa conversa nova, a partir de um botão do site
  pergunta(t){ mostra(true); if (!key || dentro) return; nova(); send(t); },
  continua(id){ mostra(true); if (key) nova(mem(localStorage, 'conv.'+id) ?? [], id); },
  tem:id => !!mem(localStorage, 'conv.'+id), esquece:id => { mem(localStorage, 'conv.'+id, null); if (conv === id){ conv = null; save(); draw(); } },
  // uma resposta em JSON, fora da conversa
  async json(t){ const b = base(); b.generationConfig.responseMimeType = 'application/json'; const r = await pedeAlgum({ ...b, contents:[{ role:'user', parts:[{ text:t }] }] }, () => {}, new AbortController().signal, 'fundo'); return JSON.parse(textOf(r)); }
};
$('#chat').inert = true; if (mem(sessionStorage, 'chatopen') && innerWidth > 1100 && document.body.dataset.porta === 'aberta') mostra(true);
}

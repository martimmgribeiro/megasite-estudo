{
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const num = (n, d = 1) => n == null ? '' : (+n).toFixed(d).replace('.', ',');
const hours = m => { const h = Math.floor(m/60), r = Math.round(m%60); return h ? h+' h'+(r ? ' '+r : '') : r+' min'; };
const fmt = (s, o) => new Intl.DateTimeFormat('pt-PT', o).format(day(s));
const cap = s => s[0].toUpperCase()+s.slice(1);
const longD = s => cap(fmt(s, { weekday:'long', day:'numeric', month:'long' }));
const shortD = s => fmt(s, { day:'numeric' })+' '+fmt(s, { month:'short' }).replace('.', '');
const today = () => iso(new Date()), nowM = () => { const d = new Date(); return d.getHours()*60+d.getMinutes(); };
const rel = s => { const n = diff(today(), s); return n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : cap(fmt(s, { weekday:'long' })); };
const linkRow = l => `<div class="links">${l.map(([n,u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>`;

// ---------- dados guardados ----------
const store = { get(k){ try { return JSON.parse(localStorage.getItem('mega.'+k)); } catch { return null; } },
                set(k,v){ try { localStorage.setItem('mega.'+k, JSON.stringify(v)); } catch {} } };
const vazio = () => ({ done:{}, ex:{}, rev:{}, sim:{}, duv:[] });
const empty = () => ({ grades:{}, targets:{}, exams:{}, conf:{}, off:[], edit:{} });
// ---------- modo claro e escuro ----------
const dark = matchMedia('(prefers-color-scheme: dark)'), modoSite = () => document.documentElement.dataset.theme || (dark.matches ? 'dark' : 'light');
let modo = store.get('modo');
function pintaModo(){ const r = document.documentElement, b = $('#modo'), m = modo ?? modoSite(); if (modo) r.dataset.modo = modo; else delete r.dataset.modo; const t = m === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'; b.dataset.agora = m; r.toggleAttribute('data-escuro', m === 'dark'); b.setAttribute('aria-label', t); b.title = t; }
const S = { perfil:{ ...empty(), ...store.get('perfil') }, temas:{ ...vazio(), ...store.get('temas') }, log:store.get('log') ?? [] };
let run = window.claude?.hot?.data?.run ?? store.get('run'), sound = store.get('sound') ?? true;
let db = null, base = '', local = false;
const ready = {}, queue = { perfil:[], temas:[] }, pend = { perfil:0, temas:0 }, chain = {};
const clone = o => JSON.parse(JSON.stringify(o));
const say = t => { const n = $('#notice'); n.textContent = t || ''; n.hidden = !t; };
const failed = () => say('Não consegui guardar a última alteração. Verifica a ligação e volta a fazê-la.');
function put(k){
  pend[k]++; const v = clone(S[k]);
  chain[k] = (chain[k] ?? Promise.resolve()).then(() => db.doc(base+'/'+k).set(v)).then(() => say('')).catch(failed).finally(() => pend[k]--);
}
// Antes de a base de dados responder, as alterações ficam em fila e aplicam-se sobre o que lá estiver
function change(k, fn){
  fn(S[k]); store.set(k, S[k]);
  if (ready[k]) put(k); else if (!local) queue[k].push(fn);
  later();
}
const logQ = [];
function addLog(e){ S.log = [...S.log, e]; store.set('log', S.log); if (ready.log) sendLog(e); else if (!local) logQ.push(e); later(); }
function sendLog(e){ const { id, ...d } = e; db.doc(base+'/lists/log/'+id).set(d).catch(failed); }
function editLog(id, patch){ const e = S.log.find(x => x.id === id); if (!e) return; Object.assign(e, patch); store.set('log', S.log); if (ready.log) sendLog(e); later(); }
function dropLog(id){ S.log = S.log.filter(x => x.id !== id); store.set('log', S.log); if (ready.log) db.doc(base+'/lists/log/'+id).delete().catch(failed); later(); }
async function connect(){
  if (!window.claude){ local = true; return; } // fora do Claude, tudo fica no navegador
  const slow = setTimeout(() => { if (!ready.perfil) say('Ainda a ligar aos teus dados guardados. O que vês pode estar desatualizado.'); }, 10000);
  const [d, u] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]).catch(() => []);
  const uid = d && u ? await u.id() : null;
  if (!uid){ clearTimeout(slow); local = true; say('Sem ligação aos dados guardados. O que fizeres fica só neste navegador.'); later(); return; }
  db = d; base = 'data/users/'+uid;
  const bad = () => { clearTimeout(slow); if (!ready.perfil) say('Não consegui abrir os teus dados guardados. Recarrega a página.'); };
  for (const k of ['perfil','temas']) db.doc(base+'/'+k).onSnapshot(s => {
    if (s.metadata?.fromCache || pend[k]) return;
    S[k] = { ...(k === 'perfil' ? empty() : vazio()), ...(s.exists ? clone(s.data()) : {}) };
    const first = !ready[k]; ready[k] = true;
    if (first){ clearTimeout(slow); say(''); if (queue[k].length){ queue[k].forEach(f => f(S[k])); queue[k] = []; put(k); } }
    if (k === 'perfil' && S.perfil.modo && S.perfil.modo !== modo){ modo = S.perfil.modo; store.set('modo', modo); pintaModo(); }
    store.set(k, S[k]); later();
  }, bad);
  db.collection(base+'/lists/log').onSnapshot(s => {
    if (s.metadata?.fromCache) return;
    const got = s.docs.map(x => ({ id:x.id, ...clone(x.data()) }));
    if (!ready.log){ ready.log = true; logQ.forEach(e => { if (!got.some(g => g.id === e.id)) got.push(e); sendLog(e); }); logQ.length = 0; }
    S.log = got.sort((a,b) => a.at < b.at ? -1 : 1); store.set('log', S.log); later();
  }, bad);
}

// ---------- cálculo ----------
const target = c => S.perfil.targets[c.id] ?? 16;
const conf = c => S.perfil.conf[c.id] ?? c.conf;
const ucs = () => UCS.map(c => ({ ...c, exam:{ ...c.exam, ...S.perfil.exams[c.id] } }));
const uc = id => ucs().find(c => c.id === id) ?? { id, short:id, name:id, topics:[], rev:[], links:[], exam:{} };
const topic = (c, id) => id === '_rev' ? { id, name:'Provas e revisão', how:'', links:c.rev }
  : c.topics.find(t => t.id === id) ?? { id, name:'Estudo livre', how:'', links:c.links ?? [] };
const tlinks = (c, t) => [...(t.links ?? []), ...(t.id === '_rev' ? [] : c.common ?? [])];
let P;
const goRun = () => run.phase === 'test' ? '#s-'+run.id : at(run.uc, run.topic);
const runName = () => run.phase === 'test' ? SIMS[run.id].name : topic(uc(run.uc), run.topic).name;
const tid = t => t === '_rev' ? 'rev' : t;
const at = (u, t) => '#t-'+u+'-'+tid(t);
function diasCom(all, sc, edit, off){
  const ctx = { log:S.log, today:today(), now:nowM(), keep:run?.phase !== 'break' ? run : null, edit };
  return fill(allocate(all, sc, START, off, ctx), all, S.temas.done, ctx);
}
function compute(){
  const all = ucs(), sc = {}, st = {};
  for (const c of all){ st[c.id] = standing(c, S.perfil.grades, target(c)); sc[c.id] = score(c, S.perfil.grades, target(c), conf(c)); }
  const days = diasCom(all, sc, S.perfil.edit, S.perfil.off);
  // minutos feitos mais os que ainda faltam
  const n = {}; S.log.forEach(l => n[l.uc] = (n[l.uc] ?? 0)+l.min); for (const d of days) for (const x of d.items) if (x && !x.log && !x.missed) n[x.uc] = (n[x.uc] ?? 0)+30;
  P = { all, st, sc, days, n, byN:[...all].sort((a,b) => (n[b.id] ?? 0)-(n[a.id] ?? 0)), byDate:[...all].sort((a,b) => (a.exam.date+(a.exam.time ?? '')).localeCompare(b.exam.date+(b.exam.time ?? ''))) };
}
function next(){
  const t = today();
  for (const d of P.days){ if (d.date < t) continue;
    const i = d.items.findIndex((x,i) => x && !x.log && !x.missed && !(run && run.date === d.date && run.slot === i));
    if (i >= 0) return { date:d.date, slot:i, uc:d.items[i].uc, topic:d.items[i].topic }; }
  return null;
}

// ---------- texto dos resumos ----------
// Marcação: ## título, - lista, 1. lista, | tabela |, ~~~ código ~~~, ? pergunta com = resposta, ‹código›, **negrito**, $matemática$
const math = (t, d) => { try { return katex.renderToString(t, { displayMode:d, throwOnError:false }); } catch { return '<code>'+esc(t)+'</code>'; } };
function inl(s){
  let out = '', last = 0;
  for (const m of s.matchAll(/‹([^›]*)›|\$\$([\s\S]+?)\$\$|\$([^$]+)\$|\*\*(.+?)\*\*/g)){
    out += esc(s.slice(last, m.index)); last = m.index+m[0].length;
    out += m[1] != null ? `<code>${esc(m[1])}</code>` : m[2] ? math(m[2], true) : m[3] ? math(m[3], false) : `<strong>${inl(m[4])}</strong>`;
  }
  return out+esc(s.slice(last));
}
const cells = l => { const c = ['']; let q = ''; for (const ch of l.trim().slice(1, -1)){ if (ch === '‹') q = '›'; else if (ch === '$' && !q) q = '$'; else if (ch === q) q = ''; if (ch === '|' && !q) c.push(''); else c[c.length-1] += ch; } return c.map(x => inl(x.trim().replaceAll('\\frac', '\\dfrac'))); };
function texto(src){
  const L = src.trim().split('\n'), out = []; let i = 0;
  const take = (re, f) => { const g = []; while (i < L.length && re.test(L[i])) g.push(f(L[i++])); return g; };
  while (i < L.length){
    const l = L[i];
    if (l.startsWith('~~~')){ const g = []; i++; while (i < L.length && !L[i].startsWith('~~~')) g.push(L[i++]); i++; out.push(`<pre tabindex="0">${esc(g.join('\n'))}</pre>`); }
    else if (l.startsWith('## ')){ out.push(`<h2>${inl(l.slice(3))}</h2>`); i++; }
    else if (l.startsWith('|')){ const g = take(/^\|/, cells); out.push(`<div class="scroll"><table>${g.map((r,k) => `<tr>${r.map(c => k ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</table></div>`); }
    else if (l.startsWith('- ')) out.push(`<ul>${take(/^- /, x => `<li>${inl(x.slice(2))}</li>`).join('')}</ul>`);
    else if (/^\d+\. /.test(l)) out.push(`<ol>${take(/^\d+\. /, x => `<li>${inl(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`);
    else if (l.startsWith('? ')){ const a = (L[i+1] ?? '').replace(/^= /, ''); out.push(`<details class="qa"><summary><span>${inl(l.slice(2))}</span></summary><div>${inl(a)}</div></details>`); i += 2; }
    else if (l.trim()){ out.push(l.startsWith('$$') && l.endsWith('$$') ? inl(l) : `<p>${inl(l)}</p>`); i++; }
    else i++;
  }
  return `<div class="txt">${out.join('')}</div>`;
}

// ---------- vistas ----------
const secs = n => n+(n === 1 ? ' sessão' : ' sessões');
const wk = (s, o = 'short') => cap(fmt(s, { weekday:o }).slice(0,3));
// junta sessões seguidas da mesma cadeira num só bloco
const blocks = d => { const g = []; d.items.forEach((x,i) => { if (!x) return; const l = g.at(-1); if (l && l.uc === x.uc) l.s.push({ ...x, i }); else g.push({ uc:x.uc, s:[{ ...x, i }] }); }); return g; };
const names = b => [...new Set(b.s.map(x => x.topic).filter(Boolean))].map(t => topic(uc(b.uc), t).name).join('; ');
function vHoje(){
  const n = next(), c = n && uc(n.uc), t = n && topic(c, n.topic), has = P.days.some(y => y.date === today() && (y.exams.length || y.items.some(x => x && !x.missed)));
  const d = P.days.find(x => x.date === (n && !has ? n.date : today())), isT = d?.date === today();
  let top;
  const hue = run && run.phase !== 'break' ? run.uc : n?.uc;
  if (run && run.phase !== 'break') top = `<p>${esc(uc(run.uc).name)}</p><h1>${esc(runName())}</h1><div class="big" data-clock></div><div class="row"><a class="btn" href="${goRun()}">${run.phase === 'test' ? 'Voltar ao simulacro' : 'Voltar ao tema'}</a></div>`;
  else if (n) top = `<p>${rel(n.date)} às ${SLOTS[n.slot][0]}, ${esc(c.name)}</p><h1>${esc(t.name)}</h1><div class="row"><button class="btn" data-start="${n.date}|${n.slot}">Começar 30 minutos</button><a class="btn quiet" href="${at(c.id, t.id)}">Só ler</a></div>`;
  else top = `<h1>Acabaram as provas do plano</h1><div class="row"><a class="btn" href="#estudar">Estudar um tema</a></div>`;
  const list = d ? blocks(d).map(b => { const on = b.s.filter(x => !x.missed); if (on.length) b = { ...b, s:on }; const k = b.s.filter(x => x.log).length, go = b.s.find(x => !x.log && !x.missed), all = k === b.s.length; return `<li><div class="line ${go ? '' : 'over'}"><span class="mut">${SLOTS[b.s[0].i][0]}</span><div class="c"><b>${dot(b.uc)}${esc(uc(b.uc).short)}</b><span class="small mut">${esc(names(b))}</span><span class="small mut">${k ? k+' de ' : ''}${secs(b.s.length)}, até às ${SLOTS[b.s.at(-1).i][1]}</span></div>${go ? `<button class="btn quiet sm" data-start="${d.date}|${go.i}" aria-label="Começar ${esc(uc(b.uc).short)}">Começar</button>` : all ? '<span class="good">Feito</span>' : '<span class="mut small">Passou</span>'}</div></li>`; }).join('') : '';
  const ex = (d?.exams ?? []).map(id => `<li><div class="line"><span class="acc">${esc(uc(id).exam.time ?? '')}</span><b>Prova de ${esc(uc(id).short)}</b></div></li>`).join('');
  const rv = due().length, sess = P.days.find(x => x.date === today())?.items.filter(x => x) ?? [], fz = sess.filter(x => x.log).length, wkM = S.log.filter(l => { const k = diff(l.date, today()); return k >= 0 && k < 7; }).reduce((a,l) => a+l.min, 0), nx7 = P.days.filter(x => x.date >= today()).slice(0, 7), exN = Object.keys(S.temas.ex ?? {}).filter(exOf).length;
  const px = P.byDate.find(c => new Date(c.exam.date+'T'+(c.exam.time || '09:00')) > new Date());
  return `${px ? `<section class="conta" data-cd="${px.exam.date}T${esc(px.exam.time || '09:00')}" aria-label="Tempo até à prova de ${esc(px.short)}"><p>${dot(px.id)}<b>${esc(px.short)}</b> <span class="mut">${longD(px.exam.date)}${px.exam.time ? ', '+esc(px.exam.time) : ''}</span></p><div class="cdn" role="timer">${['dias','h','min','s'].map(x => `<span><b></b>${x}</span>`).join('')}</div></section>` : ''}<div class="dash"><div class="next" style="${hue ? cv(hue) : ''}">${top}</div>
<div class="card side"><h2>${isT || !sess.length ? 'Hoje' : 'Feito hoje'}</h2>${ring(fz, sess.length, 'sessões feitas hoje', '--c:var(--acc)')}<dl><div><dt>Últimos 7 dias</dt><dd>${hours(wkM)}</dd></div><div><dt>Exercícios feitos</dt><dd>${exN}</dd></div></dl></div></div>
${rv ? `<a class="card go" href="#rever"><b>${rv === 1 ? '1 exercício' : rv+' exercícios'} para rever</b><span class="acc">Rever</span></a>` : ''}
<section><h2>Provas</h2><div class="provas">${P.byDate.filter(c => c.exam.date >= today()).map(c => { const k = diff(today(), c.exam.date), s = P.st[c.id]; return `<a class="prova" style="${cv(c.id)}" href="#e-${c.id}"><b>${dot(c.id)}${esc(c.short)}</b><strong>${k === 0 ? 'Hoje' : k}</strong><span>${k === 0 ? '' : k === 1 ? 'dia' : 'dias'}</span><span class="small">${wk(c.exam.date)}, ${shortD(c.exam.date)}${c.exam.time ? ', '+esc(c.exam.time) : ''}</span><span class="small">${s.goal == null ? '' : 'Precisas de '+num(s.goal)}</span></a>`; }).join('')}</div></section>
<div class="two">${d ? `<section class="card"><div class="hd"><h2>${isT ? 'Plano de hoje' : rel(d.date)}</h2>${d.off || !abertas(d).length ? '' : `<button class="btn quiet sm" data-edia="${d.date}">Editar</button>`}</div>${d.off ? '<p class="mut">Dia de folga.</p>' : ''}<ul class="list">${ex}${list}</ul></section>` : ''}
${nx7.length ? `<section class="card"><h2>Próximos dias</h2><p class="small mut">Sessões de 30 minutos por dia</p>${columns(nx7)}${legend(UCS.map(c => c.id).filter(i => nx7.some(x => x.items.some(y => y?.uc === i && !y.missed))))}</section>` : ''}</div>`;
}
const exs = (u, t) => EXERCICIOS[u]?.[t] ?? [];
const doneEx = (u, t) => exs(u, t).filter((_,i) => S.temas.ex?.[u+'.'+t+'.'+i]).length;
let curUc = store.get('uc') ?? 'alga', cur = null, tab = 'resumo';
function vEstudar(){
  const exAll = uc(curUc).topics.reduce((a,t) => a+exs(curUc, t.id).length, 0), exDone = uc(curUc).topics.reduce((a,t) => a+doneEx(curUc, t.id), 0);
  const mx = Math.max(...(uc(curUc).topics.map(t => t.w)), 1), c = uc(UCS.some(c => c.id === curUc) ? curUc : 'alga'), W = c.topics.reduce((a,t) => a+t.w, 0), open = S.log.filter(l => l.uc === c.id && l.note && !l.solved);
  return `<h1>${esc(c.name)}</h1><div class="tabs">${UCS.map(u => `<a href="#e-${u.id}" ${u.id === c.id ? 'aria-current="page"' : ''}>${dot(u.id)}${esc(u.short)}</a>`).join('')}</div>
<div class="card prog" style="${cv(c.id)}">${ring(c.topics.filter(t => S.temas.done[c.id+'.'+t.id]).length, c.topics.length, 'temas dominados')}<div><b>Temas dominados</b><span class="mut small">${exDone} de ${exAll} exercícios feitos</span><div class="track"><div style="width:${exAll ? exDone/exAll*100 : 0}%"></div></div></div><div><b>${shortD(c.exam.date)}${c.exam.time ? ', '+esc(c.exam.time) : ''}</b><span class="mut small">${diff(today(), c.exam.date) >= 0 ? `Faltam ${diff(today(), c.exam.date)} dias` : 'Já passou'}</span></div></div>
<section class="card ppt"><h2>PowerPoints das aulas</h2><div class="row">${[...c.ppt, ['Horário', HORARIO]].map(([n,u]) => `<a class="btn quiet sm" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div></section>
<section><h2>Temas</h2></section><ul class="list card" style="${cv(c.id)}">${c.topics.map(t => `<li><a class="line t" href="${at(c.id, t.id)}"><div><b>${esc(t.name)}</b><span class="small mut">${doneEx(c.id, t.id)} de ${exs(c.id, t.id).length} exercícios</span><div class="track w"><div style="width:${t.w/mx*100}%"></div></div></div><span class="small ${S.temas.done[c.id+'.'+t.id] ? 'good' : 'mut'}">${S.temas.done[c.id+'.'+t.id] ? 'Dominado' : Math.round(t.w/W*100)+'%'}</span></a></li>`).join('')}<li><a class="line t" href="${at(c.id, '_rev')}"><div><b>Revisão geral</b><span class="small mut">Exercícios misturados e provas anteriores</span></div></a></li></ul>
<p class="small mut" style="margin-top:12px">A barra e a percentagem mostram o peso previsto na prova. ${esc(c.weightSrc)}</p>
${open.length ? `<section><h2>As tuas dúvidas</h2><ul class="list">${open.map(l => `<li><div class="line t"><div><span style="overflow-wrap:anywhere">${esc(l.note)}</span><span class="small mut">${esc(topic(c, l.topic).name)}</span></div><button class="btn quiet sm" data-solve="${esc(l.id)}">Resolvida</button></div></li>`).join('')}</ul></section>` : ''}
<section><h2>Sobre a prova</h2><p>${esc(c.format)}</p><p style="margin-top:10px">${esc(c.foco)}</p></section>
<section><h2>Outros materiais</h2>${linkRow(c.links)}</section>`;
}
const LV = ['', 'Fácil', 'Médio', 'Difícil'];
let bank = {};
const order = l => { const i = l.map((_,k) => k); for (let k = i.length-1; k > 0; k--){ const j = rnd(0, k); [i[k],i[j]] = [i[j],i[k]]; } return i; };
const choices = (e, name, ord, sel) => `<div class="opts" role="group" aria-label="Opções">${ord.map(i => `<button data-${name}="${i}" ${sel === i ? 'aria-pressed="true"' : ''}>${inl(e.o[i])}</button>`).join('')}</div>`;
const editor = (e, code) => `<div class="py"><textarea class="code" rows="10" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="O teu programa em Python">${esc(code)}</textarea>${e.f ? `<details class="qa"><summary><span>Ver ficheiros</span></summary><div>${Object.entries(e.f).map(([n,t]) => `<p><code>${esc(n)}</code></p><pre>${esc(t)}</pre>`).join('')}</div></details>` : ''}<div class="row"><button class="btn sm" data-run>Correr testes</button></div><div class="pyout" aria-live="polite"></div></div>`;
const RATE = [['ok','Saiu sozinho'],['help','Com ajuda'],['no','Não saiu']];
function exCard(e, k, free){
  bank[k] = { ...e, h:0, bad:0 }; const ok = !free && S.temas.ex?.[k], v = !free && S.temas.rev?.[k];
  return `<div class="ex" data-ex="${k}"><p class="small mut">${free ? 'Gerado ao acaso' : LV[e.n]}${e.from ? ', '+esc(e.from) : ''}<span class="good" data-okmark ${ok ? '' : 'hidden'}> Feito</span><span data-revmark>${v ? ` Volta ${quando(v)}` : ''}</span></p>${texto(e.q)}${e.o ? choices(e, 'opt', order(e.o)) : `<div class="row">${e.a ? `<input class="ans" id="a-${k.replace(/\W/g, '-')}" aria-label="A tua resposta" placeholder="Resposta" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn sm" data-check>Corrigir</button>` : ''}${e.t ? '<button class="btn sm" data-code>Escrever código</button>' : ''}${e.d?.length ? '<button class="btn quiet sm" data-hint>Dica</button>' : ''}<button class="btn quiet sm" data-sol>Ver resolução</button>${free || window.claude ? '' : `<button class="btn quiet sm" data-ajuda="${k}">Pedir ajuda ao Gemini</button>`}${free ? '<button class="btn quiet sm" data-again>Outro</button>' : ''}</div>`}<div class="out" aria-live="polite"></div></div>`;
}
// ---------- rever ----------
const quando = d => { const n = diff(today(), d); return n <= 0 ? 'hoje' : n === 1 ? 'amanhã' : 'em '+n+' dias'; };
const exOf = k => { const [u,t,i] = k.split('.'); return EXERCICIOS[u]?.[t]?.[i]; };
const due = () => Object.keys(S.temas.rev ?? {}).filter(k => S.temas.rev[k] <= today() && exOf(k) && uc(k.split('.')[0]).exam.date >= today());
// não saiu: volta amanhã; com ajuda: daqui a 2 dias; saiu sozinho: deixa de voltar
function rate(k, v){ if (k === 'gen') return; change('temas', x => { x.ex = { ...x.ex }; x.rev = { ...x.rev }; if (v === 'no') delete x.ex[k]; else x.ex[k] = true; if (v === 'ok') delete x.rev[k]; else x.rev[k] = addDays(today(), v === 'no' ? 1 : 2); }); }
let lote = null; // a lista de hoje fica fixa enquanto a página está aberta
function vRever(){
  bank = {}; lote ??= due(); const l = lote.filter(exOf).slice(0, 10), fut = Object.keys(S.temas.rev ?? {}).filter(k => S.temas.rev[k] > today()).length;
  return `<p class="small"><a href="#hoje">Hoje</a></p><h1 style="margin-top:6px">Rever</h1><p class="mut" style="margin:8px 0 28px">${l.length ? 'Tenta outra vez sem olhar para a resolução.' : 'Nada para rever hoje.'} ${fut ? (fut === 1 ? 'Há 1 exercício marcado' : `Há ${fut} exercícios marcados`)+' para os próximos dias.' : l.length ? '' : 'Quando um exercício não te sair, marca-o e ele volta a aparecer aqui.'}</p>${l.map(k => { const [u,t] = k.split('.'); return exCard({ ...exOf(k), from:uc(u).short+', '+topic(uc(u), t).name }, k); }).join('')}`;
}
// ---------- simulacros ----------
const simBest = id => Object.entries(S.temas.sim?.[id] ?? {}).sort((a,b) => a[0] < b[0] ? 1 : -1);
const in20 = (id, m) => m/SIMS[id].tot*20;
const corr = id => store.get('corr.'+id);
const frac = r => r?.res?.length ? r.res.filter(x => x[1]).length/r.res.length : 0;
// pontos de uma pergunta: automáticos, ou null se ainda falta a pessoa cotar
const pts = (s, q, i, c) => q.o ? (c.ans[i] == null ? 0 : c.ans[i] === q.c ? q.p : -(s.neg ?? 0)) : q.t ? Math.round(q.p*frac(c.py?.[i])*10)/10 : c.pts[i] ?? null;
const sum = (s, c) => { const l = s.qs.map((q,i) => pts(s, q, i, c)); return { left:l.filter(x => x == null).length, m:Math.max(0, Math.round(l.reduce((a,x) => a+(x ?? 0), 0)*10)/10) }; };
function vTestes(){
  return `<h1>Testes</h1><p class="mut" style="margin:8px 0 24px">Simulacros com o tempo contado, feitos por mim com a estrutura das provas anteriores. As perguntas não são as do professor.</p><ul class="list card">${[...P.byDate].flatMap(c => Object.keys(SIMS).filter(k => SIMS[k].uc === c.id)).map(id => { const s = SIMS[id], b = simBest(id)[0]; return `<li><a class="line t" href="#s-${id}"><div><b>${dot(s.uc)}${esc(s.name)}</b><span class="small mut">${s.min} minutos, ${s.qs.length} perguntas</span></div>${run?.phase === 'test' && run.id === id ? '<span class="acc">A decorrer</span>' : b ? `<span class="need"><b>${num(in20(id, b[1].m))}</b><span class="small mut">${shortD(b[1].d)}</span></span>` : ''}</a></li>`; }).join('')}</ul>
<section><h2>Provas anteriores</h2><p class="mut">No eLearning, por cadeira.</p>${P.byDate.map(c => `<div style="margin-top:14px"><b>${dot(c.id)}${esc(c.short)}</b>${linkRow(c.rev)}</div>`).join('')}</section>`;
}
let sid = null;
function vSim(){
  const s = SIMS[sid], on = run?.phase === 'test' && run.id === sid, c = !on && corr(sid), head = `<p class="small"><a href="#testes">Testes</a></p><h1 style="margin-top:6px">${esc(s.name)}</h1>`;
  if (on) return head+`<p class="mut" style="margin:8px 0 28px">${s.qs.some(q => !q.o && !q.t) ? 'Faz as de desenvolvimento em papel. No fim comparas com a resolução.' : 'As respostas ficam guardadas.'}</p>${s.qs.map((q,i) => `<div class="ex" data-q="${i}"><p class="small mut">Pergunta ${i+1}, ${num(q.p, q.p%1 ? 1 : 0)} ${q.p === 1 ? 'valor' : s.tot > 20 ? 'pontos' : 'valores'}</p>${texto(q.q)}${q.o ? choices(q, 'ans', run.ord[i], run.ans[i]) : q.t ? editor(q, run.code?.[i] ?? '') : ''}</div>`).join('')}<div class="row"><button class="btn" data-act="finish">Terminar e corrigir</button></div>`;
  if (c){ const t = sum(s, c); return head+`<p class="mut" style="margin-top:8px">${longD(c.d)}, ${c.min} min.</p><div class="next"><p class="mut">${t.left ? `Falta cotares ${t.left === 1 ? '1 pergunta' : t.left+' perguntas'}. Até agora` : 'Nota'}</p><div class="big">${num(in20(sid, t.m))}</div>${s.tot > 20 ? `<p class="mut">${num(t.m)} em ${s.tot} pontos</p>` : ''}<div class="row"><button class="btn quiet" data-again-sim>Fazer outra vez</button></div></div><section>${s.qs.map((q,i) => { const v = pts(s, q, i, c), a = c.ans[i]; return `<div class="ex" data-q="${i}"><p class="small mut">Pergunta ${i+1}, <span class="${v == null ? '' : v >= q.p ? 'good' : v > 0 ? '' : 'bad'}">${v == null ? 'por cotar' : num(v)+' em '+num(q.p, q.p%1 ? 1 : 0)}</span></p>${texto(q.q)}${q.o ? `<p>${a == null ? 'Não respondeste.' : `Respondeste ${inl(q.o[a])}.`}${a === q.c ? '' : ` A certa é ${inl(q.o[q.c])}.`}</p><div class="hint">${texto(q.r)}</div>` : `${q.t ? pyRes(c.py?.[i], true)+(c.code?.[i] ? `<details class="qa"><summary><span>O teu código</span></summary><pre>${esc(c.code[i])}</pre></details>` : '') : `<div class="field"><label for="q-${i}">Quanto valeu a tua resposta?</label><select id="q-${i}" data-pts="${i}"><option value="">Escolhe</option>${Array.from({ length:Math.round(q.p/(s.tot/40))+1 }, (_,k) => k*s.tot/40).map(n => `<option value="${n}" ${c.pts[i] === n ? 'selected' : ''}>${num(n, 1)}</option>`).join('')}</select></div>`}<details class="qa"><summary><span>Resolução</span></summary>${texto(q.r)}</details>`}</div>`; }).join('')}</section>`; }
  const h = simBest(sid);
  return head+`<p style="margin-top:12px">${esc(s.nota)}</p><p class="mut" style="margin-top:8px">Tens ${s.min} minutos. O tempo não para, mesmo que feches a página.</p><div class="row" style="margin-top:22px"><button class="btn" data-sim="${sid}">Começar</button></div>${run && run.phase !== 'break' ? `<p class="mut" style="margin-top:12px">Termina primeiro o que tens a decorrer.</p>` : ''}${h.length ? `<section><h2>Notas anteriores</h2><ul class="list">${h.map(([,x]) => `<li><div class="line t"><span>${shortD(x.d)}</span><b>${num(in20(sid, x.m))}</b></div></li>`).join('')}</ul></section>` : ''}`;
}
function saveMark(id){ const c = corr(id), t = sum(SIMS[id], c); if (!t.left) change('temas', x => { x.sim = { ...x.sim, [id]:{ ...x.sim?.[id], [c.at]:{ d:c.d, m:t.m } } }; }); }
// ---------- Python ----------
const pyRes = (r, hide) => !r ? '<p class="mut">Não correste os testes.</p>' : `${r.err ? `<p class="bad">Não correu até ao fim</p><pre>${esc(r.err)}</pre>` : ''}${r.out ? `<p class="small mut">Escrito pelo programa</p><pre>${esc(r.out)}</pre>` : ''}${r.res?.length ? `<p class="${r.res.every(x => x[1]) ? 'good' : 'bad'}">${r.res.filter(x => x[1]).length} de ${r.res.length} testes certos</p><ul class="tests">${r.res.map(([e,ok,g,w]) => `<li><code>${esc(e)}</code> ${ok ? '<span class="good">certo</span>' : `<span class="bad">errado</span><br><span class="small mut">Deu <code>${esc(g)}</code>, devia dar <code>${esc(w)}</code></span>`}</li>`).join('')}</ul>` : ''}`;
async function runPy(box, e, code, end){
  const o = box.querySelector('.pyout'), b = box.querySelector('[data-run]'); b.disabled = true; o.innerHTML = `<p class="mut">${PY.ready ? 'A correr.' : 'A preparar o Python. Na primeira vez demora alguns segundos.'}</p>`;
  const r = await PY.run(code, e.t, e.f, () => { o.innerHTML = '<p class="mut">A correr.</p>'; });
  b.disabled = false; o.innerHTML = r ? pyRes(r) : '<p class="mut">Há outro programa a correr. Espera um pouco.</p>'; if (r) end(r);
}
const mix = u => { const l = uc(u).topics.flatMap(t => exs(u, t.id).map((e,i) => ({ e:{ ...e, from:t.name }, k:u+'.'+t.id+'.'+i }))); for (let i = l.length-1; i > 0; i--){ const j = rnd(0, i); [l[i],l[j]] = [l[j],l[i]]; } return l.sort((a,b) => (S.temas.ex?.[a.k] ? 1 : 0)-(S.temas.ex?.[b.k] ? 1 : 0)).slice(0, 6); };
let dpI = 'lw';
function vTema(){
  const [u, t0] = cur, c = uc(u), rev = t0 === 'rev', t = topic(c, rev ? '_rev' : t0), i = c.topics.findIndex(x => x.id === t0), key = u+'.'+t0; bank = {};
  const L = tlinks(c, t), prev = c.topics[rev ? c.topics.length-1 : i-1], nx = rev ? null : c.topics[i+1] ?? { id:'_rev', name:'Revisão geral' };
  const body = rev ? `<section style="margin-top:28px"><h2>Provas</h2><p class="mut">Faz uma com o tempo contado e sem apontamentos. ${esc(c.format)}</p><div class="links">${Object.keys(SIMS).filter(k => SIMS[k].uc === u).map(k => `<a href="#s-${k}">${esc(SIMS[k].name)}</a>`).join('')}</div>${linkRow(c.rev)}</section><section><h2>Seis exercícios misturados</h2><div style="margin-top:20px">${mix(u).map(x => exCard(x.e, x.k)).join('')}</div><div class="row"><button class="btn quiet" data-remix>Trocar exercícios</button></div></section>`
    : `<div class="tabs"><button data-tab="resumo" aria-pressed="${tab === 'resumo'}">Resumo</button><button data-tab="ex" aria-pressed="${tab === 'ex'}">Exercícios</button></div>${tab === 'resumo' ? (key === 'ac.sc' || key === 'ac.mc' ? `<div class="txt" id="dp">${DP[t0](dpI)}</div>` : '')+texto(RESUMOS[u]?.[t0] ?? '')+(L.length ? `<section><h2>Mais sobre isto</h2>${linkRow(L)}</section>` : '')
      : (TREINO[key] ? exCard(TREINO[key](), 'gen', true) : '')+exs(u, t0).map((e,i) => exCard(e, key+'.'+i)).join('')}`;
  return `<p class="small"><a href="#e-${u}">${dot(u)}${esc(c.name)}</a></p><h1 style="margin-top:6px">${esc(t.name)}</h1><div class="row" style="margin-top:16px"><button class="btn sm" data-free="${u}|${t.id}" ${run && run.phase !== 'break' ? 'hidden' : ''}>Começar 30 minutos</button>${rev ? '' : `<label class="chk"><input type="checkbox" id="dom" data-done="${key}" ${S.temas.done[key] ? 'checked' : ''}>Já domino</label>`}</div>${body}
<div class="foot">${prev ? `<a href="${at(u, prev.id)}">Anterior: ${esc(prev.name)}</a>` : '<span></span>'}${nx ? `<a style="text-align:right" href="${at(u, nx.id)}">Seguinte: ${esc(nx.name)}</a>` : ''}</div>`;
}
// ---------- editar e analisar o plano ----------
let edDia = null;
// sessões que ainda se podem mudar: não estão feitas, a hora não passou e não coincidem com uma prova
const abertas = d => d.date < today() ? [] : d.free.filter(i => !d.items[i]?.log && !(d.date === today() && mins(SLOTS[i][1]) <= nowM()) && !(run && run.date === d.date && run.slot === i));
const vivas = d => P.byDate.filter(c => c.exam.date > d.date || (c.exam.date === d.date && c.exam.time));
const opUc = (l, u) => l.map(c => `<option value="${c.id}" ${c.id === u ? 'selected' : ''}>${esc(c.short)}</option>`).join('');
function editorDia(d){
  const on = abertas(d), l = vivas(d), tem = [...new Set(on.map(i => d.items[i]?.uc).filter(Boolean))];
  return `${tem.length ? `<div class="troca"><span>Trocar</span><select id="tr-de" aria-label="Cadeira a tirar">${opUc(tem.map(uc))}</select><span>por</span><select id="tr-para" aria-label="Cadeira a pôr">${opUc(l.filter(c => c.id !== tem[0]))}${l.length > 1 ? opUc(l.filter(c => c.id === tem[0])) : ''}<option value="">Livre</option></select><button class="btn sm" data-troca="${d.date}">Trocar</button></div>` : ''}
${SLOTS.map((s,i) => { const x = d.items[i]; if (!on.includes(i)) return x ? `<div class="slot small"><span class="mut">${s[0]}</span><span><b>${esc(uc(x.uc).short)}</b> <span class="mut">${x.log ? 'Feita' : x.missed ? 'Passou a hora' : 'A decorrer'}</span></span></div>` : '';
    const c = x && uc(x.uc), k = d.date+'-'+i; return `<div class="slot ed"><span class="mut small">${s[0]}</span><select id="eu-${k}" data-euc="${d.date}|${i}" aria-label="Cadeira às ${s[0]}">${opUc(l, x?.uc)}<option value="" ${x ? '' : 'selected'}>Livre</option></select>${c ? `<select id="et-${k}" data-ete="${d.date}|${i}" aria-label="Tema às ${s[0]}"><option value="">Automático${x.pin ? '' : ': '+esc(topic(c, x.topic).name)}</option>${[...c.topics, topic(c, '_rev')].map(t => `<option value="${t.id}" ${x.pin && x.topic === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>` : '<span></span>'}</div>`; }).join('')}`;
}
// ao mudar uma sessão, o resto do dia fica como estava
function mudaDia(date, fn){
  const d = P.days.find(x => x.date === date); if (!d) return;
  const e = SLOTS.map((_,i) => d.slots[i] ? d.slots[i]+(d.items[i]?.pin ? '.'+d.items[i].topic : '') : ''); fn(e, d);
  change('perfil', p => { p.edit = { ...p.edit, [date]:e }; });
}
// troca até n sessões, a começar pelas últimas do dia; devolve quantas trocou
function trocar(date, de, para, n = 9){
  const d = P.days.find(x => x.date === date), l = d ? abertas(d).filter(i => (d.items[i]?.uc ?? '') === de).slice(-n) : [];
  if (l.length) mudaDia(date, e => l.forEach(i => e[i] = para)); return l.length;
}
const contas = d => { const n = {}; d.items.forEach(x => { if (x && !x.missed) n[x.uc] = (n[x.uc] ?? 0)+1; }); return Object.entries(n).map(([u,k]) => `${u} ${k}`).join(', ') || 'nada'; };
const dadosPlano = () => `Hoje é ${today()} (${longD(today())}), ${pad(Math.floor(nowM()/60))}:${pad(nowM()%60)}. Cada sessão tem 30 minutos.
Cadeiras (código: situação):
${P.byDate.map(c => { const s = P.st[c.id], falta = c.topics.filter(t => !S.temas.done[c.id+'.'+t.id]), W = c.topics.reduce((a,t) => a+t.w, 0), m = S.log.filter(l => l.uc === c.id).reduce((a,l) => a+l.min, 0); return `- ${c.id}: ${c.name}, prova a ${c.exam.date}${c.exam.time ? ' às '+c.exam.time : ''}. ${s.goal == null ? 'O objetivo já não depende desta prova ou não é possível' : 'Precisa de '+num(s.goal)+' para o objetivo de '+target(c)}. Matéria ${conf(c)}. Já estudou ${hours(m)}. Previsto no total: ${hours(P.n[c.id] ?? 0)}. Temas por dominar, com o peso na prova: ${falta.map(t => `${t.id} = ${t.name} (${Math.round(t.w/W*100)}%)`).join('; ') || 'nenhum'}.`; }).join('\n')}
Plano, sessões por dia:
${P.days.filter(d => d.date >= today()).map(d => { const f = d.items.filter(x => x?.missed).map(x => x.uc); return `- ${d.date} (${wk(d.date)}): ${d.off ? 'folga' : contas(d)}${d.exams.length ? '. Dia de prova: '+d.exams.join(', ') : ''}${f.length ? '. Ficou por fazer: '+f.join(', ') : ''}${d.edited ? '. Editado à mão' : ''}`; }).join('\n')}`;
// Análise do plano com regras fixas: o mesmo plano dá sempre a mesma lista, e depois de a aplicar toda não sobra nada.
// Cada mudança é simulada antes de procurar a seguinte.
const MIN_VESPERA = 6, FOLGA_TOTAL = 3; // sessões na véspera; desvio que se aceita face ao plano automático
function editDe(d){ return SLOTS.map((_,i) => d.slots[i] ? d.slots[i]+(d.items[i]?.pin ? '.'+d.items[i].topic : '') : ''); }
const abertasDe = (d, u) => abertas(d).filter(i => d.items[i]?.uc === u);
const totais = ds => { const n = {}; for (const d of ds) for (const x of d.items) if (x && !x.missed) n[x.uc] = (n[x.uc] ?? 0)+1; return n; };
function falha1(ds, ideal){
  const t = today(), fut = P.byDate.filter(c => c.exam.date > t), n = totais(ds), eve = (d, u) => fut.some(c => c.id === u && c.exam.date === addDays(d.date, 1));
  // 1. a véspera é da prova do dia seguinte
  for (const c of fut){ const d = ds.find(x => x.date === addDays(c.exam.date, -1)); if (!d || d.date < t) continue;
    if (d.off) return { tipo:'folga', data:d.date, motivo:`É a véspera da prova de ${c.short} e está marcada como folga.` };
    const tem = d.items.filter(x => x && !x.missed && x.uc === c.id).length, outras = fut.filter(o => o.id !== c.id).map(o => [o.id, abertasDe(d, o.id).length]).filter(x => x[1]).sort((a,b) => b[1]-a[1]);
    if (tem < MIN_VESPERA && outras.length) return { tipo:'troca', data:d.date, tirar:outras[0][0], por:c.id, sessoes:Math.min(MIN_VESPERA-tem, outras[0][1]), motivo:`É a véspera da prova de ${c.short} e ${tem ? 'só tinha '+secs(tem) : 'não tinha nenhuma sessão'} dessa cadeira.` }; }
  // dia onde se pode tirar de "de" para dar a "para": primeiro os editados, nunca a véspera de "de"
  const onde = (de, para) => ds.filter(d => d.date >= t && !d.off && d.date < para.exam.date && !eve(d, de) && abertasDe(d, de).length).sort((x,y) => !!y.edited-!!x.edited || (x.date < y.date ? -1 : 1))[0];
  // 2. cada tema por dominar precisa de pelo menos uma sessão
  const abre = c => ds.reduce((s,d) => s+(d.date >= t ? d.items.filter(x => x && !x.missed && !x.log && x.uc === c.id).length : 0), 0), tm = c => c.topics.filter(x => !S.temas.done[c.id+'.'+x.id]).length;
  for (const c of fut){ const f = tm(c)-abre(c); if (f <= 0) continue;
    for (const o of fut.filter(o => o.id !== c.id && abre(o)-tm(o) > 1).sort((x,y) => (abre(y)-tm(y))-(abre(x)-tm(x)))){ const d = onde(o.id, c); if (d) return { tipo:'troca', data:d.date, tirar:o.id, por:c.id, sessoes:Math.min(f, abertasDe(d, o.id).length, Math.floor((abre(o)-tm(o))/2)), motivo:`${c.short} tinha ${tm(c)} temas por dominar e só ${secs(abre(c))} até à prova.` }; } }
  // 3. as tuas mudanças não podem deixar uma cadeira muito abaixo do tempo de que precisa
  const dv = c => (n[c.id] ?? 0)-(ideal[c.id] ?? 0);
  for (const c of [...fut].sort((x,y) => dv(x)-dv(y))){ if (dv(c) > -FOLGA_TOTAL) break;
    for (const o of fut.filter(o => dv(o) > 0 && o.id !== c.id && abre(o)-tm(o) > 1).sort((x,y) => dv(y)-dv(x))){ const d = onde(o.id, c); if (d) return { tipo:'troca', data:d.date, tirar:o.id, por:c.id, sessoes:Math.min(-dv(c), dv(o), abertasDe(d, o.id).length, abre(o)-tm(o)), motivo:`${c.short} ficou com menos ${secs(-dv(c))} do que precisa para o teu objetivo.` }; } }
  return null;
}
function analisaPlano(){
  let edit = clone(S.perfil.edit ?? {}), off = [...S.perfil.off]; const l = [], visto = new Set();
  for (let k = 0; k < 40; k++){
    const ds = diasCom(P.all, P.sc, edit, off), m = falha1(ds, totais(diasCom(P.all, P.sc, {}, off))); if (!m) break;
    const ch = JSON.stringify([edit, off]); if (visto.has(ch)) break; visto.add(ch);
    if (m.tipo === 'folga') off = off.filter(x => x !== m.data);
    else { const d = ds.find(x => x.date === m.data), e = editDe(d); abertasDe(d, m.tirar).slice(-m.sessoes).forEach(i => e[i] = m.por); edit = { ...edit, [m.data]:e }; }
    const u = l.find(x => x.tipo === 'troca' && m.tipo === 'troca' && x.data === m.data && x.tirar === m.tirar && x.por === m.por); if (u) u.sessoes += m.sessoes; else l.push(m);
  }
  return { l, edit, off };
}
const fraseM = m => m.tipo === 'folga' ? `${rel(m.data)}, ${shortD(m.data)}: tirar a folga` : `${rel(m.data)}, ${shortD(m.data)}: ${secs(m.sessoes)} de ${uc(m.tirar).short} para ${uc(m.por).short}`;
const aplicaM = m => m.tipo === 'folga' ? change('perfil', p => { p.off = p.off.filter(x => x !== m.data); }) : trocar(m.data, m.tirar, m.por, m.sessoes);
function aplicaTudo(){ const r = analisaPlano(); if (r.l.length) change('perfil', p => { p.edit = r.edit; p.off = r.off; }); return r.l; }
let analise = null;
function vAnalise(){
  if (!analise) return '<div class="row" style="margin-top:18px"><button class="btn" data-analisa>Analisar o meu plano</button></div>';
  const h = analise.h, { l } = analise = { ...analisaPlano(), h }, regra = `<div class="row" style="margin-top:16px"><button class="btn quiet sm" data-analisa>Analisar outra vez</button><span class="small mut">Analisado às ${h}. Também se atualiza quando mudas o plano.</span></div><p class="small mut" style="margin-top:12px">Vejo três coisas: pelo menos ${MIN_VESPERA} sessões na véspera de cada prova, uma sessão ou mais para cada tema por dominar, e tempo suficiente por cadeira para o teu objetivo.</p>`;
  return `<section class="card" aria-live="polite">${l.length ? `<div class="hd"><h2>${l.length === 1 ? 'Muda uma coisa' : `Muda ${l.length} coisas`}</h2>${l.length > 1 ? '<button class="btn sm" data-tudo>Aplicar tudo</button>' : ''}</div><ul class="list">${l.map((m,i) => `<li><div class="line t"><div><b>${esc(fraseM(m))}</b><span class="small mut">${esc(m.motivo)}</span></div><button class="btn quiet sm" data-aplica="${i}">Aplicar</button></div></li>`).join('')}</ul>` : '<h2>O teu plano está bem</h2><p>Não precisas de mudar nada.</p>'}${regra}</section>`;
}
function vPlano(){
  const mn = {}; S.log.forEach(l => mn[l.uc] = (mn[l.uc] ?? 0)+l.min);
  return `<h1>Plano</h1><p class="mut" style="margin-top:8px">Das 11:00 às 17:30, com almoço das ${LUNCH[0]} às ${LUNCH[1]}. O que ficar por fazer passa para os dias seguintes.</p>${vAnalise()}<section class="card"><h2>Sessões por dia</h2>${columns(P.days.filter(d => d.date >= today()), true)}<div class="legend">${UCS.map(c => `<span>${dot(c.id)}${esc(c.short)}</span>`).join('')}<span><i class="flag" style="--c:var(--mut)"></i>Prova</span></div></section><section class="card"><h2>Tempo por cadeira</h2><p class="mut small">Tem mais tempo a cadeira em que te falta uma nota mais alta ou em que a matéria está mais fraca.</p>${P.byN.map(c => { const m = mn[c.id] ?? 0, p = P.n[c.id] ?? 0, mx = Math.max(1, ...Object.values(P.n)); return `<div class="hb" style="${cv(c.id)}" data-tip="${esc(`${c.short}\n${hours(m)} feitas\n${hours(p)} previstas`)}"><b>${esc(c.short)}</b><div><i style="width:${p/mx*100}%"></i><i class="on" style="width:${m/mx*100}%"></i></div><span class="small mut">${hours(m)} de ${hours(p)}</span></div>`; }).join('')}</section><section class="card"><h2>Dia a dia</h2>${P.days.filter(d => d.date >= today()).map(d => {
    const b = blocks(d); return `<details class="acord" id="d-${d.date}" ${edDia === d.date ? 'open' : ''}><summary class="line"><span>${wk(d.date)}, ${shortD(d.date)}</span><div>${d.exams.map(id => `<b class="acc">Prova de ${esc(uc(id).short)}${uc(id).exam.time ? ', '+esc(uc(id).exam.time) : ''}</b>`).join(' ')}${d.off ? '<span class="mut">Folga</span>' : `<span class="${d.exams.length ? 'small mut' : ''}">${b.map(x => `<span class="nb">${dot(x.uc)}${esc(uc(x.uc).short)} <span class="mut">${x.s.length}</span></span>`).join(' ')}</span>`}</div></summary><div class="in">${edDia === d.date && !d.off ? editorDia(d) : d.items.map((x,i) => x ? `<div class="slot small"><span class="mut">${SLOTS[i][0]}</span><span><b>${esc(uc(x.uc).short)}</b> ${x.missed ? '<span class="mut">Passou a hora</span>' : esc(topic(uc(x.uc), x.topic).name)}${x.log ? ' (feita)' : ''}</span></div>` : '').join('')}<div class="row" style="margin-top:12px">${d.off || !abertas(d).length ? '' : `<button class="btn quiet sm" data-edia="${edDia === d.date ? '' : d.date}">${edDia === d.date ? 'Terminar' : 'Editar sessões'}</button>`}${d.edited ? `<button class="btn quiet sm" data-repor="${d.date}">Repor automático</button>` : ''}<button class="btn quiet sm" data-off="${d.date}">${d.off ? 'Voltar a estudar neste dia' : 'Marcar folga'}</button></div></div></details>`; }).join('')}</section>
${S.log.length ? `<section><h2>Sessões feitas</h2><ul class="list">${[...S.log].reverse().slice(0,60).map(l => `<li><div class="line"><span class="mut">${esc(shortD(l.date))}</span><div><b>${esc(uc(l.uc).short)}</b><span class="small mut">${esc(topic(uc(l.uc), l.topic).name)}, ${esc(l.min)} min</span></div><button class="btn quiet sm" data-drop="${esc(l.id)}">Apagar</button></div></li>`).join('')}</ul></section>` : ''}`;
}
// nota final se as provas de janeiro correrem com x; as notas que faltam contam com o objetivo
const finalWith = (c, x) => { const g = {}; for (const p of c.parts){ const v = S.perfil.grades[c.id+'.'+p.id]; g[p.id] = v != null && v !== '' ? +v : p.exam ? x : target(c); } return { f:c.final(g), low:(c.minima ? c.minima(g) : []).filter(m => m.value < m.min-1e-9) }; };
const tried = {};
function sliderText(c, x){ const { f, low } = finalWith(c, x); return `Com <b>${num(x)}</b> ${c.parts.filter(p => p.exam).length > 1 ? 'nas duas provas' : 'na prova'}, acabas com <b class="${f < 9.5 || low.length ? 'bad' : 'acc'}">${num(f)}</b>.${low.length ? ` Não passas: falta a mínima na componente ${low.map(m => m.name).join(' e ')}.` : f < 9.5 ? ' Não chega para passar.' : ''}`; }
function sliderOf(c, s){ const sims = Object.keys(SIMS).filter(k => SIMS[k].uc === c.id).map(k => simBest(k)[0] && in20(k, simBest(k)[0][1].m)).filter(x => x != null), m = sims.length ? Math.round(sims.reduce((a,x) => a+x, 0)/sims.length*2)/2 : null, x = tried[c.id] ?? m ?? Math.ceil((s.goal ?? 20)*2)/2;
  return `<div class="simu"><label for="sl-${c.id}">E se tirar outra nota?</label><input type="range" id="sl-${c.id}" data-slide="${c.id}" min="0" max="20" step="0.5" value="${x}"><p id="so-${c.id}" aria-live="polite">${sliderText(c, x)}</p>${m != null ? `<p class="small mut">Nos simulacros tiveste ${num(m)}.</p>` : ''}</div>`; }
// calendário do mês: provas, prazos, sessões e folgas
let mes = null, diaCal = null, soUc = null;
function vCal(){
  const t = today(), first = START.slice(0,7), lastEx = P.byDate.at(-1).exam.date, last = lastEx.slice(0,7) > t.slice(0,7) ? lastEx.slice(0,7) : t.slice(0,7);
  mes ??= (P.byDate.find(c => c.exam.date >= t)?.exam.date ?? t).slice(0,7); diaCal ??= t;
  const m1 = mes+'-01', start = addDays(m1, -((day(m1).getDay()+6)%7)), nextM = addDays(m1, 32).slice(0,7), prevM = addDays(m1, -1).slice(0,7), D = Object.fromEntries(P.days.map(d => [d.date, d]));
  const show = u => !soUc || soUc === u, days = []; for (let d = start; d < nextM+'-01' || days.length%7; d = addDays(d, 1)) days.push(d);
  // antes de hoje contam as sessões feitas; de hoje em diante, as do plano
  const info = d => { const p = D[d], n = {}; if (d < t) S.log.forEach(l => { if (l.date === d) n[l.uc] = (n[l.uc] ?? 0)+1; }); else { p?.items.forEach(x => { if (x && !x.missed) n[x.uc] = (n[x.uc] ?? 0)+1; }); S.log.forEach(l => { if (l.date === d && l.slot == null) n[l.uc] = (n[l.uc] ?? 0)+1; }); }
    return { ex:P.byDate.filter(c => c.exam.date === d && show(c.id)), pz:PRAZOS.filter(z => z.date === d && show(z.uc)), ss:UCS.filter(c => n[c.id] && show(c.id)).map(c => [c.id, n[c.id]]).sort((a,b) => b[1]-a[1]), off:p?.off }; };
  const label = d => { const i = info(d); return [longD(d), ...i.ex.map(c => 'Prova de '+c.short), ...i.pz.map(z => z.name), ...i.ss.map(([u,n]) => uc(u).short+', '+secs(n)), i.off ? 'Folga' : ''].filter(Boolean).join('. '); };
  const cell = d => { const i = info(d); return `<button class="cd${d.slice(0,7) === mes ? '' : ' out'}${d < t ? ' past' : ''}" data-dia="${d}" aria-pressed="${d === diaCal}" aria-label="${esc(label(d))}"><span class="n${d === t ? ' now' : ''}">${+d.slice(8)}</span>${i.ex.map(c => `<span class="ev ex" style="${cv(c.id)}"><b>${esc(c.short)}</b><span class="lg"> ${esc(c.exam.time ?? '')}</span></span>`).join('')}${i.pz.map(z => `<span class="ev pz" style="${cv(z.uc)}"><b class="lg">${esc(z.short)}</b></span>`).join('')}${i.off ? '<span class="lg small mut">Folga</span>' : ''}${i.ss.map(([u,n]) => `<span class="ev" style="${cv(u)};--n:${n}"><span class="lg">${esc(uc(u).short)}</span><span class="lg q">${n}</span></span>`).join('')}</button>`; };
  const d = diaCal, i = info(d), p = D[d], logs = S.log.filter(l => l.date === d && show(l.uc));
  const rows = d < t ? logs.map(l => [l.slot == null ? '' : SLOTS[l.slot][0], l.uc, l.topic, `${l.min} min`, null]) : [...logs.filter(l => l.slot == null).map(l => ['', l.uc, l.topic, 'Feita', null]), ...(p?.items ?? []).map((x,k) => x && !x.missed && show(x.uc) ? [SLOTS[k][0], x.uc, x.topic, x.log ? 'Feita' : '', x.log || d !== t ? null : `${d}|${k}`] : null).filter(Boolean)];
  return `<div class="calh"><h1>${cap(fmt(m1, { month:'long' }))} <span class="mut">${mes.slice(0,4)}</span></h1><div class="row"><button class="btn quiet sm" data-mes="${prevM}" ${prevM < first ? 'disabled' : ''} aria-label="Mês anterior">‹</button><button class="btn quiet sm" data-mes="hoje">Hoje</button><button class="btn quiet sm" data-mes="${nextM}" ${nextM > last ? 'disabled' : ''} aria-label="Mês seguinte">›</button></div></div>
<div class="tabs" role="group" aria-label="Mostrar cadeiras"><button data-so="" aria-pressed="${!soUc}">Todas</button>${UCS.map(c => `<button data-so="${c.id}" aria-pressed="${soUc === c.id}">${dot(c.id)}${esc(c.short)}</button>`).join('')}</div>
<div class="calw"><div class="cal card"><div class="cdw">${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(x => `<span>${x}</span>`).join('')}</div><div class="cg">${days.map(cell).join('')}</div><p class="small mut" style="margin-top:14px">Cor cheia: prova. Contorno: prazo. O número é a quantidade de sessões de 30 minutos.</p></div>
<section class="card dia" aria-live="polite"><div class="hd"><h2>${longD(d)}</h2>${p && d >= t && !p.off && abertas(p).length ? `<button class="btn quiet sm" data-edia="${d}">Editar</button>` : ''}</div>${i.ex.map(c => `<div class="ev ex big1" style="${cv(c.id)}"><b>Prova de ${esc(c.short)}</b> ${esc(c.exam.time ?? '')}</div>`).join('')}${i.pz.map(z => `<div class="ev pz big1" style="${cv(z.uc)}"><b>${esc(z.name)}</b></div>`).join('')}${i.off ? '<p class="mut">Dia de folga.</p>' : ''}${rows.length ? `<ul class="list">${rows.map(([h,u,tp,x,go]) => `<li><div class="line"><span class="mut">${h}</span><div><b>${dot(u)}${esc(uc(u).short)}</b><a class="small" href="${at(u, tp)}">${esc(topic(uc(u), tp).name)}</a></div>${go ? `<button class="btn quiet sm" data-start="${go}" aria-label="Começar ${esc(uc(u).short)} às ${h}">Começar</button>` : `<span class="small ${x === 'Feita' ? 'good' : 'mut'}">${x}</span>`}</div></li>`).join('')}</ul>` : i.off || i.ex.length || i.pz.length ? '' : `<p class="mut">${d < t ? 'Sem sessões registadas.' : 'Nada marcado.'}</p>`}</section></div>`;
}
function vNotas(){
  return `<h1>Notas</h1><p class="mut" style="margin-top:8px">Quanto tens de tirar na prova de janeiro. Abre uma cadeira para mudar notas, objetivo ou data.</p><section class="card"><h2>O que falta tirar</h2>${needs()}</section><section class="card"><h2>Por cadeira</h2>${P.byDate.map(c => { const s = P.st[c.id], g = k => S.perfil.grades[c.id+'.'+k];
    return `<details class="acord" id="n-${c.id}" style="${cv(c.id)}"><summary class="line t"><div><b>${dot(c.id)}${esc(c.short)}</b><span class="small mut">${wk(c.exam.date)}, ${shortD(c.exam.date)}${c.exam.time ? ', '+esc(c.exam.time) : ''}</span></div>${s.now != null ? `<div class="pair"><span class="small mut"><b class="acc">${num(s.now)}</b>final</span></div>` : `<div class="pair"><span class="small mut"><b>${s.pass == null ? '–' : num(s.pass)}</b>passar</span><span class="small mut"><b class="acc">${s.goal == null ? '–' : num(s.goal)}</b>acabar com ${target(c)}</span></div>`}</summary><div class="in">
${s.now == null && s.goal == null ? `<p class="bad">Já não dá para acabar com ${target(c)}. O máximo é ${num(Math.floor(s.max*10)/10)}.</p>` : ''}${c.parts.map(p => `<div class="field"><label for="g-${c.id}-${p.id}">${esc(p.name)}${p.exam ? ' <span class="mut">(janeiro)</span>' : ''}</label><input id="g-${c.id}-${p.id}" data-grade="${c.id}.${p.id}" inputmode="decimal" placeholder="Sem nota" value="${esc(g(p.id) == null ? '' : String(g(p.id)).replace('.', ','))}"></div>`).join('')}
${s.open.length ? sliderOf(c, s) : ''}<div class="field"><label for="t-${c.id}">Objetivo final</label><select id="t-${c.id}" data-target="${c.id}">${Array.from({ length:11 }, (_,i) => i+10).map(n => `<option ${n === +target(c) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
<div class="field"><label for="c-${c.id}">Como está a matéria</label><select id="c-${c.id}" data-conf="${c.id}">${[['fraca','Fraca'],['media','Média'],['forte','Forte']].map(([v,n]) => `<option value="${v}" ${v === conf(c) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
<div class="field"><label for="ed-${c.id}">Dia da prova</label><input type="date" id="ed-${c.id}" data-exam="${c.id}.date" value="${esc(c.exam.date)}"></div>
<div class="field"><label for="eh-${c.id}">Hora</label><input type="time" id="eh-${c.id}" data-exam="${c.id}.time" value="${esc(c.exam.time ?? '')}"></div>
<p style="margin-top:14px">${esc(c.rule)} ${esc(c.minText)}</p>${s.guess.length ? `<p class="mut" style="margin-top:8px">Sem nota: ${esc(s.guess.join(', ').toLowerCase())}. Até a pores, conta como ${target(c)} para o objetivo e como ${Math.min(10, target(c))} para passar.</p>` : ''}</div></details>`; }).join('')}</section>${window.claude ? '' : `<section><h2>Os teus dados</h2><p class="mut">Notas, sessões e exercícios ficam só neste navegador. Guarda uma cópia para os passares para outro computador ou telemóvel.</p><div class="row" style="margin-top:14px"><button class="btn quiet" data-copia>Guardar cópia</button><label class="btn quiet" for="abre">Abrir cópia</label><input type="file" id="abre" accept=".json,application/json" class="vh"></div></section>`}`;
}
// cópia dos dados num ficheiro
function saveCopy(){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ perfil:S.perfil, temas:S.temas, log:S.log })], { type:'application/json' })); a.download = 'estudo-'+today()+'.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
async function openCopy(f){
  try { const d = JSON.parse(await f.text()), ob = x => x && typeof x === 'object' && !Array.isArray(x); if (!ob(d) || !ob(d.perfil) || !ob(d.temas) || !Array.isArray(d.log)) throw 0;
    S.perfil = { ...empty(), ...d.perfil }; S.temas = { ...vazio(), ...d.temas }; S.log = d.log.filter(l => ob(l) && UCS.some(c => c.id === l.uc) && l.date && l.min > 0);
    compute(); store.set('perfil', S.perfil); store.set('temas', S.temas); store.set('log', S.log); if (S.perfil.modo){ modo = S.perfil.modo; store.set('modo', modo); pintaModo(); } say('Cópia aberta.'); render();
  } catch { S.perfil = { ...empty(), ...store.get('perfil') }; S.temas = { ...vazio(), ...store.get('temas') }; S.log = store.get('log') ?? []; say('Este ficheiro não é uma cópia dos teus dados.'); render(); }
}

// ---------- porta ----------
// Na versão pública as notas vêm cifradas em notas.json (PBKDF2 + AES-GCM). A password não está no código.
let fechado = false, cofre = null;
const b64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function decifra(pw){
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name:'PBKDF2', hash:'SHA-256', salt:b64(cofre.salt), iterations:cofre.n }, k, { name:'AES-GCM', length:256 }, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name:'AES-GCM', iv:b64(cofre.iv) }, key, b64(cofre.ct))));
}
function porta(on){ fechado = on; document.body.dataset.porta = on ? 'fechada' : 'aberta'; if (on){ const l = P.byDate.filter(c => c.exam.date >= today()), m = Math.max(1, ...l.map(c => diff(today(), c.exam.date))); $('#dias').innerHTML = l.map(c => { const n = diff(today(), c.exam.date); return `<div style="--c:var(--u-${c.id})"><b>${n}</b><i style="height:${24+n/m*200}px"></i><span>${esc(c.short)}</span></div>`; }).join(''); $('#pw').focus(); } else { drawBar(); } }
$('#porta').addEventListener('submit', async e => {
  e.preventDefault(); const b = e.target.querySelector('button'), m = $('#pwE'); b.disabled = true; m.textContent = ''; b.textContent = 'A abrir';
  try {
    try { if (!cofre){ const q = await fetch('notas.json'); if (!q.ok) throw 0; cofre = await q.json(); } } catch { m.textContent = 'Não consegui ligar. Verifica a Internet e tenta outra vez.'; return; }
    let d; try { d = await decifra($('#pw').value); } catch { m.textContent = 'Password errada.'; $('#pw').select(); return; }
    // o ficheiro só se aplica uma vez por versão, para não apagar o que mudaste neste navegador
    const v = store.get('cofre.v'); if (v !== cofre.iv) change('perfil', p => { for (const k of ['grades','targets','conf']) p[k] = v ? { ...p[k], ...d[k] } : { ...d[k], ...p[k] }; });
    store.set('cofre.v', cofre.iv); store.set('entrou', true); $('#pw').value = ''; porta(false); location.hash = 'hoje'; render();
  } finally { b.disabled = false; b.textContent = 'Entrar'; }
});
$('#sair').addEventListener('click', () => { store.set('entrou', false); if (run && run.phase !== 'break' && run.phase !== 'test' && run.left == null) act.pause(); porta(true); });
// ---------- gráficos ----------
const cv = id => `--c:var(--u-${id})`, dot = id => `<i class="dot" style="${cv(id)}"></i>`;
const ring = (v, m, l, st = '') => { const f = m ? Math.min(1, v/m) : 0, C = 2*Math.PI*42; return `<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="${v} de ${m} ${l}" style="${st}"><circle cx="50" cy="50" r="42"/>${f ? `<circle class="on" cx="50" cy="50" r="42" stroke-dasharray="${f*C} ${C}" transform="rotate(-90 50 50)"/>` : ''}<text x="50" y="51">${v}</text><text class="s" x="50" y="68">de ${m}</text></svg>`; };
const legend = ids => `<div class="legend">${ids.map(i => `<span>${dot(i)}${esc(uc(i).short)}</span>`).join('')}</div>`;
// colunas empilhadas: sessões por dia, uma cor por cadeira, sempre pela mesma ordem
function columns(days, all){
  const cnt = d => UCS.map(c => [c.id, d.items.filter(x => x && x.uc === c.id && !x.missed).length]).filter(x => x[1]);
  return `<div class="cols${all ? ' many' : ''}" role="img" aria-label="Sessões por dia. ${days.map(d => `${shortD(d.date)}: ${cnt(d).map(([i,n]) => uc(i).short+' '+n).join(', ') || 'nenhuma'}`).join('. ')}">${days.map((d,k) => { const l = cnt(d), ex = d.exams.map(i => uc(i).short), t = [`${wk(d.date)}, ${shortD(d.date)}`, ...ex.map(x => 'Prova de '+x), ...(l.length ? l.map(([i,n]) => `${uc(i).short}: ${secs(n)}`) : [d.off ? 'Folga' : 'Sem sessões'])].join('\n');
    const dw = day(d.date).getDay(), show = !all || k === 0 || (dw === 1 && k > 2);
    return `<div class="colu" data-tip="${esc(t)}"><div class="stk">${ex.length ? `<span class="flag" style="${cv(d.exams[0])}"></span>` : ''}${l.map(([i,n]) => `<i style="${cv(i)};--n:${n}"></i>`).reverse().join('')}</div><span class="lb">${show ? (all ? shortD(d.date) : k === 0 && d.date === today() ? 'Hoje' : wk(d.date)) : ''}</span></div>`; }).join('')}</div>`;
}
// nota que falta em cada prova: para passar e para o objetivo, na mesma escala de 0 a 20
const needs = () => `<div class="dumb">${P.byDate.map(c => { const s = P.st[c.id], p = s.pass, g = s.now ?? s.goal, x = v => v/20*100; return `<div class="dr" style="${cv(c.id)}" data-tip="${esc(`${c.short}\n${s.now != null ? 'Nota final: '+num(s.now) : `Para passar: ${p == null ? 'já não dá' : num(p)}\nPara acabar com ${target(c)}: ${g == null ? 'já não dá' : num(g)}`}`)}"><b>${esc(c.short)}</b><div class="ax">${p != null && g != null && s.now == null ? `<i class="ln" style="left:${x(Math.min(p,g))}%;width:${Math.abs(x(g)-x(p))}%"></i>` : ''}${p != null && s.now == null ? `<i class="pt o" style="left:${x(p)}%"></i><span class="l" style="right:${100-x(p)}%">${num(p)}</span>` : ''}${g != null ? `<i class="pt" style="left:${x(g)}%"></i><span class="r" style="left:${x(g)}%">${num(g)}</span>` : ''}</div></div>`; }).join('')}<div class="dr tk"><span></span><div class="ax">${[0,5,10,15,20].map(n => `<span style="left:${n*5}%">${n}</span>`).join('')}</div></div></div><div class="legend"><span><i class="pt o" style="--c:var(--mut)"></i>Para passar</span><span><i class="pt" style="--c:var(--mut)"></i>Para o teu objetivo</span></div>`;
// ---------- contador ----------
let ac; const wakeAudio = () => { try { ac ??= new AudioContext(); ac.resume(); } catch {} };
function beep(){ if (!sound || !ac) return; try { [0,.35,.7].forEach((t,i) => { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime+t; o.frequency.value = i === 2 ? 880 : 660; g.gain.setValueAtTime(.0001,a); g.gain.exponentialRampToValueAtTime(.3,a+.02); g.gain.exponentialRampToValueAtTime(.0001,a+.3); o.connect(g).connect(ac.destination); o.start(a); o.stop(a+.32); }); } catch {} }
const setRun = r => { run = r; store.set('run', r); drawBar(); };
const leftMs = () => run.left ?? Math.max(0, run.end-Date.now());
function drawBar(){
  const b = $('#bar'), end = $('#end');
  b.hidden = !run || run.phase === 'end';
  b.style.cssText = run && run.phase !== 'break' ? cv(run.uc) : '';
  if (run?.phase === 'end'){ if (fechado) return;
    if (!end.open){ const t = topic(uc(run.uc), run.topic); $('#endS').textContent = `${uc(run.uc).short}, ${t.name}. ${run.min} min.`; $('#endN').value = run.note ?? ''; $('#endM').checked = false; $('#endMl').hidden = t.id[0] === '_'; end.showModal(); }
  } else if (end.open) end.close();
  if (b.hidden) return;
  const snd = `<button class="btn quiet sm" data-act="sound">${sound ? 'Sem som' : 'Com som'}</button>`;
  if (run.phase === 'break'){ const n = next(); b.innerHTML = `<div><b data-clock></b><span class="what">Pausa${n ? `<br><span class="mut">A seguir: ${esc(uc(n.uc).short)}, ${esc(topic(uc(n.uc), n.topic).name)}</span>` : ''}</span>${n ? `<button class="btn sm" data-start="${n.date}|${n.slot}">Começar já</button>` : ''}<button class="btn quiet sm" data-act="stop">Acabar</button></div>`; }
  else if (run.phase === 'test') b.innerHTML = `<div><b data-clock role="timer"></b><span class="what"><a href="${goRun()}">${esc(runName())}</a></span><button class="btn quiet sm" data-act="finish">Terminar</button>${snd}</div><i></i>`;
  else b.innerHTML = `<div><b data-clock role="timer"></b><span class="what">${esc(uc(run.uc).short)}<br><a href="${at(run.uc, run.topic)}">${esc(topic(uc(run.uc), run.topic).name)}</a></span><button class="btn sm" data-act="pause">${run.left != null ? 'Continuar' : 'Pausar'}</button><button class="btn quiet sm" data-act="more">+5 min</button><button class="btn quiet sm" data-act="finish">Terminar</button>${snd}</div><i></i>`;
  tick();
}
function begin(o, len = 30){
  wakeAudio();
  // uma sessão por guardar não se perde quando se abre outra
  if (run && run.phase !== 'break'){ location.hash = goRun().slice(1); return; }
  tab = 'resumo';
  setRun({ phase:'study', uc:o.uc, topic:o.topic, slot:o.slot ?? null, date:o.date ?? null, len:len*6e4, end:Date.now()+len*6e4, left:null, note:'' });
  const h = at(o.uc, o.topic); if (location.hash === h) render(); else location.hash = h.slice(1);
}
function beginSim(id){
  wakeAudio(); if (run && run.phase !== 'break'){ location.hash = goRun().slice(1); return; }
  const s = SIMS[id]; store.set('corr.'+id, null);
  setRun({ phase:'test', id, uc:s.uc, topic:'_rev', len:s.min*6e4, end:Date.now()+s.min*6e4, left:null, ans:{}, code:{}, py:{}, ord:s.qs.map(q => q.o ? order(q.o) : null) }); render(); scrollTo(0,0);
}
function endSim(){
  const r = run, min = Math.max(1, Math.min(Math.round(r.len/6e4), Math.round((r.len-leftMs())/6e4))), at = new Date().toISOString();
  store.set('corr.'+r.id, { at, d:today(), min, ans:r.ans, code:r.code, py:r.py, pts:{} });
  if (min >= 5) addLog({ id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), date:today(), slot:null, uc:r.uc, topic:'_rev', min, note:'', solved:false, at });
  setRun(null); saveMark(r.id); const h = '#s-'+r.id; if (location.hash === h){ render(); scrollTo(0,0); } else location.hash = h.slice(1);
}
const act = {
  pause(){ run.left != null ? setRun({ ...run, end:Date.now()+run.left, left:null }) : setRun({ ...run, left:leftMs() }); },
  more(){ if (run.phase === 'end') setRun({ ...run, phase:'study', note:$('#endN').value, len:run.min*6e4+3e5, end:Date.now()+3e5, left:null });
          else run.left != null ? setRun({ ...run, len:run.len+3e5, left:run.left+3e5 }) : setRun({ ...run, len:run.len+3e5, end:run.end+3e5 }); },
  finish(){ if (run.phase === 'test') return endSim(); setRun({ ...run, phase:'end', min:Math.max(1, Math.round((run.len-leftMs())/6e4)) }); },
  save(){ const r = run, t = today();
    // uma sessão adiantada de outro dia conta para o dia em que foi feita
    const free = i => i != null && !S.log.some(l => l.date === t && l.slot === i);
    addLog({ id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), date:t, slot:r.date === t && free(r.slot) ? r.slot : null, uc:r.uc, topic:r.topic, min:r.min, note:$('#endN').value.trim(), solved:false, at:new Date().toISOString() });
    if ($('#endM').checked) change('temas', d => { d.done[r.uc+'.'+r.topic] = true; });
    compute(); const n = next(), m = nowM(); let ms = 3e5;
    if (n && n.date === t){ const w = mins(SLOTS[n.slot][0])-m; if (w > 0 && w <= 65) ms = w*6e4-new Date().getSeconds()*1e3; }
    setRun({ phase:'break', end:Date.now()+ms, left:null }); location.hash = 'hoje'; },
  drop(){ setRun(null); }, stop(){ setRun(null); },
  sound(){ sound = !sound; store.set('sound', sound); wakeAudio(); drawBar(); }
};
let minute = '';
function contagem(){ const e = app.querySelector('[data-cd]'); if (!e) return; const s = Math.max(0, Math.floor((new Date(e.dataset.cd)-Date.now())/1000)); if (!s && view === 'hoje'){ later(); return; }
  const v = [Math.floor(s/86400), pad(Math.floor(s/3600)%24), pad(Math.floor(s/60)%60), pad(s%60)]; e.querySelectorAll('.cdn b').forEach((b,i) => { if (b.textContent !== String(v[i])) b.textContent = v[i]; }); }
function tick(){
  if (run){
    const ms = leftMs();
    if (ms <= 0 && run.phase === 'test'){ beep(); endSim(); return; }
    if (ms <= 0 && run.phase === 'study'){ beep(); setRun({ ...run, phase:'end', min:Math.round(run.len/6e4) }); return; }
    if (ms <= 0 && run.phase === 'break'){ beep(); setRun(null); if (view !== 'tema' && view !== 'rever') render(); return; }
  }
  if (run && run.phase !== 'end'){
    const s = Math.ceil(leftMs()/1000), txt = Math.floor(s/60)+':'+pad(s%60);
    document.querySelectorAll('[data-clock]').forEach(e => { if (e.textContent !== txt) e.textContent = txt; });
    document.title = txt+' '+(run.phase === 'break' ? 'Pausa' : run.phase === 'test' ? 'Simulacro' : uc(run.uc).short);
    const i = $('#bar i'); if (i) i.style.width = (100-leftMs()/run.len*100)+'%';
  } else document.title = run ? 'Sessão feita' : 'Época de exames';
  contagem();
  const k = today()+nowM(); if (k !== minute){ if (minute && view === 'hoje') later(); minute = k; }
}

// ---------- desenho e eventos ----------
// ---------- dúvidas ----------
// Cada dúvida guarda a pergunta e, neste navegador, a conversa que tiveste com o Gemini.
const duvs = () => S.temas.duv ?? [];
const curto = q => { const t = q.replace(/\s+/g, ' ').trim(); return t.length > 60 ? t.slice(0, 57).trimEnd()+'...' : t; };
const temaDe = d => d.topic ? topic(uc(d.uc), d.topic)?.name ?? '' : '';
const mudaDuv = (id, p) => change('temas', x => { x.duv = (x.duv ?? []).map(d => d.id === id ? { ...d, ...p } : d); });
function novaDuv(q, u, t, nota = ''){ const d = { id:Date.now().toString(36)+Math.random().toString(36).slice(2, 6), uc:u, topic:t ?? '', q, nota, at:new Date().toISOString(), done:false }; change('temas', x => { x.duv = [...(x.duv ?? []), d]; }); return d.id; }
function vDuvidas(){
  const l = duvs(), ab = l.filter(d => !d.done).length;
  return `<h1>Dúvidas</h1><p class="mut" style="margin-top:8px">${l.length ? `${ab} por resolver, ${l.length-ab} ${l.length-ab === 1 ? 'resolvida' : 'resolvidas'}.` : 'Pergunta ao Gemini e carrega em "Guardar dúvida" para ela ficar aqui.'}</p>
<div class="row" style="margin-top:20px"><button class="btn" data-nova>Nova dúvida</button>${l.length ? '<button class="btn quiet" data-final>Resumir tudo com o Gemini</button>' : ''}</div>
${P.byDate.map(c => { const m = l.filter(d => d.uc === c.id).sort((a,b) => !!a.done-!!b.done || b.at.localeCompare(a.at)); return m.length ? `<section class="card"><h2>${dot(c.id)}${esc(c.short)}</h2>${m.map(d => `<details class="acord" id="dv-${esc(d.id)}"><summary class="line t"><div><b class="qd">${esc(curto(d.q))}</b><span class="small mut">${esc([temaDe(d), shortD(d.at.slice(0,10))].filter(Boolean).join(', '))}</span></div><span class="small ${d.done ? 'good' : 'mut'}">${d.done ? 'Resolvida' : 'Por resolver'}</span></summary><div class="in">${curto(d.q) === d.q ? '' : `<p class="qd" style="margin-bottom:12px">${esc(d.q)}</p>`}<label for="dn-${esc(d.id)}">O que aprendi</label><textarea id="dn-${esc(d.id)}" rows="2" data-dnota="${esc(d.id)}">${esc(d.nota ?? '')}</textarea><div class="row" style="margin-top:14px"><button class="btn sm" data-dconv="${esc(d.id)}">${window.gemini?.tem(d.id) ? 'Continuar conversa' : 'Perguntar ao Gemini'}</button><button class="btn quiet sm" data-dfeita="${esc(d.id)}">${d.done ? 'Voltar a abrir' : 'Marcar resolvida'}</button><button class="btn quiet sm" data-dapaga="${esc(d.id)}">Apagar</button></div></div></details>`).join('')}</section>` : ''; }).join('')}`;
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('final' in d) window.gemini.pergunta('Resume todas as minhas dúvidas, por cadeira. Para cada uma escreve a ideia certa em uma ou duas frases e o erro a evitar. No fim, diz-me que temas devo rever primeiro.');
  else if (d.dconv){ const x = duvs().find(y => y.id === d.dconv); if (x) window.gemini.tem(x.id) ? window.gemini.continua(x.id) : window.gemini.pergunta(`${uc(x.uc).short}${temaDe(x) ? ', '+temaDe(x) : ''}: ${x.q}`); }
  else if (d.ajuda){ const [u,t,i] = d.ajuda.split('.'); window.gemini.pergunta(`Ajuda-me com o exercício ${+i+1} de "${topic(uc(u), t).name}" (${uc(u).short}). Dá-me só o primeiro passo.`); }
  else if (d.dfeita) mudaDuv(d.dfeita, { done:!duvs().find(x => x.id === d.dfeita)?.done });
  else if (d.dapaga){ if (b.dataset.certo){ window.gemini.esquece(d.dapaga); change('temas', x => { x.duv = (x.duv ?? []).filter(y => y.id !== d.dapaga); }); } else { b.dataset.certo = 1; b.textContent = 'Apagar mesmo?'; } } });
document.addEventListener('change', e => { const d = e.target.dataset; if (d.dnota) mudaDuv(d.dnota, { nota:e.target.value.trim() }); });

const V = { hoje:vHoje, estudar:vEstudar, tema:vTema, plano:vPlano, notas:vNotas, calendario:vCal, testes:vTestes, sim:vSim, rever:vRever, duvidas:vDuvidas };
let view = '', timer = 0, stale = false;
const typing = () => app.contains(document.activeElement) && document.activeElement.dataset.dirty;
function route(){
  const h = location.hash.slice(1), m = /^t-([a-z]+)-([a-z0-9]+)$/.exec(h), e = /^e-([a-z]+)$/.exec(h);
  if (m && UCS.some(c => c.id === m[1] && (m[2] === 'rev' || c.topics.some(t => t.id === m[2])))){ cur = [m[1], m[2]]; curUc = m[1]; store.set('uc', curUc); return 'tema'; }
  const q = /^s-([a-z]+)$/.exec(h); if (q && SIMS[q[1]]){ sid = q[1]; return 'sim'; }
  if (e){ curUc = e[1]; store.set('uc', curUc); return 'estudar'; }
  return V[h] && h !== 'tema' && h !== 'sim' ? h : 'hoje';
}
function render(){
  view = route(); compute();
  const el0 = document.activeElement, had = app.contains(el0) && el0.id, openD = [...app.querySelectorAll('details[id]')].map(d => [d.id, d.open]);
  app.innerHTML = V[view]();
  openD.forEach(([i,o]) => { const d = document.getElementById(i); if (d) d.open = o; });
  if (had) document.getElementById(had)?.focus({ preventScroll:true });
  const nav = { tema:'estudar', sim:'testes', rever:'hoje' }[view] ?? view;
  app.dataset.view = view; document.querySelectorAll('.lado nav a').forEach(a => a.getAttribute('href') === '#'+nav ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  tick();
}
// A página de um tema não se redesenha a meio do estudo: só se acertam as marcas
function patchTema(){
  compute(); const d = $('#dom'); if (d) d.checked = !!S.temas.done[d.dataset.done];
  app.querySelectorAll('[data-ex]').forEach(e => { const m = e.querySelector('[data-okmark]'); m.hidden = !S.temas.ex?.[e.dataset.ex]; const v = S.temas.rev?.[e.dataset.ex]; e.querySelector('[data-revmark]').textContent = v ? ' Volta '+quando(v) : ''; });
}
function later(){ clearTimeout(timer); timer = setTimeout(() => { if (view === 'tema' || view === 'rever') return patchTema(); if (view === 'sim' && run?.phase === 'test') return; if (typing()) stale = true; else { stale = false; render(); } if (run?.phase === 'break') drawBar(); }, 30); }
app.addEventListener('focusout', e => {
  const t = e.target, d = t.dataset; if (!d.exam || !d.dirty) return; delete d.dirty;
  const [u,k] = d.exam.split('.'), v = t.value || null;
  if (k === 'date' && (!v || v < START || v > '2027-02-28')){ t.value = uc(u).exam.date; say('Escolhe um dia entre 28 de dezembro e 28 de fevereiro.'); return; }
  say(''); change('perfil', p => { p.exams[u] = { ...p.exams[u], [k]:v }; if (k === 'date') p.exams[u].ok = true; });
});
addEventListener('focusout', () => { if (stale) setTimeout(later); });
addEventListener('hashchange', () => { if (view !== 'rever' || location.hash !== '#rever') lote = null; const a = view+cur; if (route() === 'tema' && a !== 'tema'+cur && !run) tab = 'resumo'; render(); scrollTo(0,0); });
const norm = s => String(s).toLowerCase().replace(/[−–]/g, '-').replace(/[‘’´`]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, '').replace(/\.$/, '');
const dec = s => s.replace(/^[a-z]\w*=(?!=)/, '').replace(/^\+/, '').replace(/^(-?\d+),(\d+)$/, '$1.$2');
const val = s => { const m = /^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/.exec(s); return m ? m[1]/(m[2] ?? 1) : NaN; };
const right = (v, l) => { v = norm(v); return l.some(a => { a = norm(a); return a === v || a === dec(v) || Math.abs(val(a)-val(dec(v))) < 1e-6; }); };
const RT = { ok:'Boa. Já não volta à revisão.', help:'Volta daqui a 2 dias.', no:'Volta amanhã.' };
function auto(box, e){ if (box.dataset.ex !== 'gen') rate(box.dataset.ex, e.h || e.bad || e.seen ? 'help' : 'ok'); }
function exAct(box, d){
  const k = box.dataset.ex, e = bank[k], out = box.querySelector('.out');
  if ('again' in d){ box.outerHTML = exCard(TREINO[cur.join('.')](), 'gen', true); return; }
  if (d.opt){ if (e.shut) return; e.shut = true; const i = +d.opt, ok = i === e.c;
    box.querySelectorAll('[data-opt]').forEach(b => { const j = +b.dataset.opt; b.disabled = true; if (j === e.c) b.classList.add('yes'); else if (j === i) b.classList.add('wrong'); });
    out.innerHTML = `<p class="res ${ok ? 'good' : 'bad'}">${ok ? 'Certo.' : 'Errado.'}${ok || k === 'gen' ? '' : ' Volta amanhã.'}</p>${texto(e.r)}`; rate(k, ok ? 'ok' : 'no'); return; }
  if ('check' in d){ const v = box.querySelector('.ans').value; if (!v.trim()) return; const ok = right(v, e.a);
    out.querySelector('.res')?.remove(); out.insertAdjacentHTML('afterbegin', ok ? '<p class="res good">Certo.</p>' : '<p class="res bad">Ainda não. Tenta outra vez ou pede uma dica.</p>'); if (ok){ if (!e.won) auto(box, e); e.won = true; } else e.bad++; }
  if ('code' in d){ if (!box.querySelector('.py')){ out.insertAdjacentHTML('beforebegin', editor(e, store.get('code.'+k) ?? e.b ?? '')); box.querySelector('.code').focus(); } else box.querySelector('.py').remove(); }
  if ('run' in d) runPy(box, e, box.querySelector('.code').value, r => { if (r.res.length && r.res.every(x => x[1])){ if (!e.won) auto(box, e); e.won = true; } });
  if ('hint' in d){ if (e.h < e.d.length) out.insertAdjacentHTML('beforeend', `<div class="hint">${texto(e.d[e.h++])}</div>`); if (e.h >= e.d.length) box.querySelector('[data-hint]').disabled = true; }
  if ('sol' in d){ const s = out.querySelector('.sol'), b = box.querySelector('[data-sol]'); if (!e.won) e.seen = true; if (s){ s.remove(); b.textContent = 'Ver resolução'; } else { out.insertAdjacentHTML('beforeend', `<div class="sol">${texto(e.r)}${k === 'gen' || e.won ? '' : `<p class="small mut">Como correu?</p><div class="row">${RATE.map(([v,n]) => `<button class="btn quiet sm" data-rate="${v}">${n}</button>`).join('')}</div>`}</div>`); b.textContent = 'Esconder resolução'; } }
  if (d.rate){ rate(k, d.rate); const r = box.querySelector('[data-rate]').parentNode; r.previousElementSibling.textContent = RT[d.rate]; r.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.rate === d.rate)); }
}
function simAct(box, d){
  const i = +box.dataset.q;
  if (d.ans != null && run?.phase === 'test'){ const v = +d.ans, off = run.ans[i] === v; if (off) delete run.ans[i]; else run.ans[i] = v; store.set('run', run); box.querySelectorAll('[data-ans]').forEach(b => b.setAttribute('aria-pressed', !off && +b.dataset.ans === v)); }
  if ('run' in d){ const at = run; runPy(box, SIMS[sid].qs[i], box.querySelector('.code').value, r => { if (run?.phase === 'test' && at.end === run.end){ run.py[i] = r; store.set('run', run); } }); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, box = b.closest('[data-ex]');
  const q = b.closest('[data-q]');
  if (b.id === 'modo'){ modo = (modo ?? modoSite()) === 'dark' ? 'light' : 'dark'; store.set('modo', modo); pintaModo(); change('perfil', p => { p.modo = modo; }); }
  else if (box) exAct(box, d);
  else if (q && (d.ans != null || 'run' in d)) simAct(q, d);
  else if (d.dia){ diaCal = d.dia; render(); $(`[data-dia="${diaCal}"]`)?.focus({ preventScroll:true }); if ($('.col').clientWidth <= 1212) $('.dia').scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  else if (d.mes){ if (d.mes === 'hoje'){ mes = null; diaCal = today(); } else mes = d.mes; render(); }
  else if ('so' in d){ soUc = d.so || null; render(); }
  else if ('copia' in d) saveCopy();
  else if (d.sim) beginSim(d.sim);
  else if ('againSim' in d){ store.set('corr.'+sid, null); render(); scrollTo(0,0); }
  else if (d.dp){ dpI = d.dp; $('#dp').innerHTML = DP[cur[1]](dpI); $(`[data-dp="${dpI}"]`).focus(); }
  else if (d.start){ const [date,i] = d.start.split('|'), x = P.days.find(y => y.date === date)?.items[i]; if (x) begin({ ...x, date, slot:+i }); }
  else if (d.free){ const [u,t] = d.free.split('|'); begin({ uc:u, topic:t }); }
  else if (d.tab){ tab = d.tab; render(); }
  else if ('remix' in d){ const y = scrollY; render(); scrollTo(0, y); }
  else if (d.act){ act[d.act](); if (view !== 'tema' && view !== 'rever' && !(view === 'sim' && run?.phase === 'test')) render(); else if (!run){ const s = app.querySelector('[data-free]'); if (s) s.hidden = false; } }
  else if ('edia' in d){ edDia = d.edia || null; if (view !== 'plano' && edDia) location.hash = 'plano'; else render(); if (edDia) setTimeout(() => $('#d-'+edDia)?.scrollIntoView({ block:'start' }), 60); }
  else if (d.repor) change('perfil', p => { p.edit = { ...p.edit }; delete p.edit[d.repor]; });
  else if (d.troca){ const de = $('#tr-de').value, para = $('#tr-para').value; if (de !== para) trocar(d.troca, de, para); }
  else if ('analisa' in d){ const n = new Date(); analise = { h:pad(n.getHours())+':'+pad(n.getMinutes())+':'+pad(n.getSeconds()) }; render(); $('[data-analisa]')?.focus({ preventScroll:true }); }
  else if ('tudo' in d) aplicaTudo();
  else if (d.aplica){ const m = analise?.l?.[d.aplica]; if (m) aplicaM(m); }
  else if (d.off) change('perfil', p => { p.off = p.off.includes(d.off) ? p.off.filter(x => x !== d.off) : [...p.off, d.off]; });
  else if (d.solve) editLog(d.solve, { solved:true });
  else if (d.drop) dropLog(d.drop);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList?.contains('ans')) exAct(e.target.closest('[data-ex]'), { check:'' }); });
$('#endF').addEventListener('submit', e => { e.preventDefault(); act.save(); });
$('#end').addEventListener('cancel', e => e.preventDefault());
$('#end').addEventListener('close', () => { if (run?.phase === 'end') drawBar(); });
// a mesma sessão em dois separadores
addEventListener('storage', e => { if (e.key === 'mega.run'){ run = store.get('run'); drawBar(); later(); } });
$('#endN').addEventListener('input', e => { if (run){ run.note = e.target.value; store.set('run', run); } });
// código: guarda à medida que se escreve; Tab e Enter tratam da indentação
app.addEventListener('input', e => { const t = e.target, d = t.dataset;
  if (t.classList.contains('code')){ const q = t.closest('[data-q]'); if (q && run?.phase === 'test'){ run.code[q.dataset.q] = t.value; delete run.py[q.dataset.q]; store.set('run', run); } else if (!q) store.set('code.'+t.closest('[data-ex]').dataset.ex, t.value); return; }
  if (d.slide){ tried[d.slide] = +t.value; $('#so-'+d.slide).innerHTML = sliderText(uc(d.slide), +t.value); return; }
  d.dirty = 1; });
let esc1 = false; // Esc seguido de Tab sai do editor
app.addEventListener('keydown', e => {
  const t = e.target; if (!t.classList?.contains('code')) return;
  if (e.key === 'Escape'){ esc1 = true; return; } const out = esc1; esc1 = false;
  const a = t.selectionStart, z = t.selectionEnd, put = x => { e.preventDefault(); t.setRangeText(x, a, z, 'end'); t.dispatchEvent(new Event('input', { bubbles:true })); };
  if (e.key === 'Tab' && !out){ if (!e.shiftKey) return put('    '); e.preventDefault(); const ls = t.value.lastIndexOf('\n', a-1)+1, n = /^ {0,4}/.exec(t.value.slice(ls))[0].length; if (n){ t.setRangeText('', ls, ls+n); t.setSelectionRange(Math.max(ls, a-n), Math.max(ls, z-n)); t.dispatchEvent(new Event('input', { bubbles:true })); } }
  if (e.key === 'Enter'){ if (e.ctrlKey || e.metaKey){ e.preventDefault(); t.closest('.py').querySelector('[data-run]').click(); return; } const l = t.value.slice(t.value.lastIndexOf('\n', a-1)+1, a); put('\n'+/^ */.exec(l)[0]+(/:\s*(#.*)?$/.test(l) ? '    ' : '')); }
});
app.addEventListener('change', e => {
  const t = e.target, d = t.dataset; delete d.dirty;
  if (t.id === 'tr-de'){ const p = $('#tr-para'); if (p.value === t.value) p.value = [...p.options].find(o => o.value !== t.value).value; return; }
  if (d.euc){ const [dt,i] = d.euc.split('|'); mudaDia(dt, x => { x[i] = t.value; }); return; }
  if (d.ete){ const [dt,i] = d.ete.split('|'); mudaDia(dt, x => { x[i] = x[i].split('.')[0]+(t.value ? '.'+t.value : ''); }); return; }
  if (t.id === 'abre'){ if (t.files[0]) openCopy(t.files[0]); return; }
  if (t.classList.contains('code') || d.slide) return;
  if (d.pts){ const c = corr(sid); if (t.value === '') delete c.pts[d.pts]; else c.pts[d.pts] = +t.value; store.set('corr.'+sid, c); const y = scrollY; saveMark(sid); render(); scrollTo(0, y); return; }
  if (d.grade){ const s = t.value.trim().replace(',', '.'), v = s === '' ? null : Number(s);
    if (v !== null && !(v >= 0 && v <= 20)){ t.value = ''; say('A nota tem de ser um número entre 0 e 20.'); return; }
    say(''); change('perfil', p => { if (v == null) delete p.grades[d.grade]; else p.grades[d.grade] = v; }); }
  else if (d.target) change('perfil', p => { p.targets[d.target] = +t.value; });
  else if (d.conf) change('perfil', p => { p.conf[d.conf] = t.value; });
  else if (d.exam) d.dirty = 1; // dia e hora só se guardam ao sair do campo, para não cortar a escrita
  else if (d.done) change('temas', x => { if (t.checked) x.done[d.done] = true; else delete x.done[d.done]; });
});
// etiqueta com os valores dos gráficos
const tipE = $('#tip');
addEventListener('pointermove', e => { const t = e.target.closest?.('[data-tip]'); if (!t){ tipE.hidden = true; return; } if (tipE.dataset.t !== t.dataset.tip){ tipE.dataset.t = t.dataset.tip; tipE.textContent = t.dataset.tip; } tipE.hidden = false; const w = tipE.offsetWidth, h = tipE.offsetHeight; tipE.style.left = Math.max(8, Math.min(innerWidth-w-8, e.clientX+14))+'px'; tipE.style.top = (e.clientY-h-12 < 8 ? e.clientY+16 : e.clientY-h-12)+'px'; });
addEventListener('scroll', () => { tipE.hidden = true; }, { passive:true });
// ---------- o que o Gemini vê e faz ----------
window.siteTexto = texto;
window.siteSugestoes = () => view === 'tema' ? ['Explica-me este tema de forma simples', 'Faz-me três perguntas sobre isto', 'O que costuma sair disto na prova?'] : ['O que devo estar a estudar agora?', 'Estou a cumprir o plano?', 'Qual é a cadeira que mais me preocupa?'];
const emProva = () => view === 'sim' && run?.phase === 'test';
function pagina(){
  if (emProva()) return 'Está a fazer o simulacro '+SIMS[sid].name+' com o tempo a contar. Não dês respostas nem pistas até acabar.';
  if (view === 'tema'){ const c = uc(cur[0]), t = topic(c, cur[1] === 'rev' ? '_rev' : cur[1]); return `Tema "${t.name}" de ${c.name} (${c.id}, ${t.id}), separador ${tab === 'ex' ? 'exercícios' : 'resumo'}.${RESUMOS[c.id]?.[t.id] ? '\nResumo deste tema:\n'+RESUMOS[c.id][t.id].trim() : ''}${tab === 'ex' ? '\nExercícios desta página:\n'+exs(c.id, t.id).map((e,i) => `${i+1}. ${e.q}${e.o ? ' Opções: '+e.o.join(' / ') : ''}\nResolução: ${e.r ?? ''}`).join('\n') : ''}`; }
  if (view === 'estudar') return 'Cadeira '+uc(curUc).name+'.';
  return { hoje:'Hoje', plano:'Plano', notas:'Notas', calendario:'Calendário', testes:'Testes', rever:'Exercícios para rever', duvidas:'Dúvidas', sim:'Resultado de um simulacro' }[view] ?? view;
}
const agora = () => { const n = nowM(), i = SLOTS.findIndex(s => n >= mins(s[0]) && n < mins(s[1])); return i >= 0 ? `Está na sessão das ${SLOTS[i][0]} às ${SLOTS[i][1]}.` : n < mins(SLOTS[0][0]) ? 'O estudo de hoje ainda não começou.' : n >= mins(SLOTS.at(-1)[1]) ? 'O horário de estudo de hoje já acabou.' : n >= mins(LUNCH[0]) && n < mins(LUNCH[1]) ? 'Está na hora de almoço.' : 'Está num intervalo.'; };
function dados(){
  const d = P.days.find(x => x.date === today()), n = next(), g = S.perfil.grades, l = [];
  l.push('DADOS DO SITE', dadosPlano().replace('Cadeiras (código: situação)', agora()+'\nCadeiras (código: situação)'));
  l.push('Horário de hoje:', d ? d.off ? 'Folga.' : d.items.map((x,i) => x ? `- ${SLOTS[i].join(' às ')}: ${uc(x.uc).name}${x.topic ? ', '+topic(uc(x.uc), x.topic).name : ''} (${x.log ? 'feita' : x.missed ? 'passou e não foi feita' : 'por fazer'})` : '').filter(Boolean).join('\n') || 'Sem sessões.' : 'Fora do plano.');
  l.push(run && run.phase !== 'break' ? `Contador a decorrer: ${runName()} de ${uc(run.uc).name}.` : 'Não há contador a decorrer.', n ? `Próxima sessão por fazer: ${n.date} às ${SLOTS[n.slot][0]}, ${uc(n.uc).name}, ${topic(uc(n.uc), n.topic).name}.` : 'Não há mais sessões no plano.');
  l.push('Notas e regras das cadeiras:', ...UCS.map(c => `- ${c.id}: ${c.parts.map(p => `${p.name} ${g[c.id+'.'+p.id] != null && g[c.id+'.'+p.id] !== '' ? num(g[c.id+'.'+p.id]) : p.exam ? '(prova de janeiro)' : '(sem nota)'}`).join('; ')}. ${c.rule} ${c.minText} Prova: ${c.format} ${c.foco}`));
  const dom = UCS.flatMap(c => c.topics.filter(t => S.temas.done[c.id+'.'+t.id]).map(t => `${c.id}.${t.id} ${t.name}`)); l.push('Temas dominados: '+(dom.join('; ') || 'nenhum')+'.');
  l.push(`Exercícios para rever hoje: ${due().length}. Exercícios feitos: ${UCS.map(c => `${c.short} ${c.topics.reduce((a,t) => a+doneEx(c.id, t.id), 0)} de ${c.topics.reduce((a,t) => a+exs(c.id, t.id).length, 0)}`).join(', ')}.`);
  l.push('Simulacros: '+Object.keys(SIMS).map(k => { const b = simBest(k)[0]; return `${SIMS[k].name} (${uc(SIMS[k].uc).short}): ${b ? num(in20(k, b[1].m))+' em 20' : 'por fazer'}`; }).join('; ')+'.');
  l.push('Prazos: '+PRAZOS.map(z => `${z.name}, ${z.date}`).join('; ')+'.');
  const nt = S.log.filter(x => x.note).slice(-15); if (nt.length) l.push('Notas das sessões:', ...nt.map(x => `- ${x.date}, ${uc(x.uc).short}: ${x.note}${x.solved ? ' (resolvido)' : ''}`));
  if (duvs().length) l.push('Dúvidas guardadas:', ...duvs().map(x => `- ${uc(x.uc).short}${temaDe(x) ? ', '+temaDe(x) : ''}: ${x.q}${x.nota ? ' | Aprendeu: '+x.nota : ''}${x.done ? ' (resolvida)' : ' (por resolver)'}`));
  l.push('Página aberta: '+pagina());
  return l.join('\n');
}
const str = (description, e) => ({ type:'STRING', description, ...(e ? { enum:e } : {}) }), ucE = UCS.map(c => c.id), obj = (properties, required) => ({ type:'OBJECT', properties, required });
const funcoes = [
  { name:'ler_tema', description:'Lê o resumo e os exercícios com resolução de um tema do site.', parameters:obj({ cadeira:str('Código da cadeira', ucE), tema:str('Código do tema, como nos dados') }, ['cadeira','tema']) },
  { name:'abrir_pagina', description:'Abre uma página do site. Para um tema, indica cadeira e tema. Para uma cadeira, indica só a cadeira.', parameters:obj({ pagina:str('Página', ['hoje','estudar','testes','calendario','plano','notas','duvidas','rever','tema']), cadeira:str('Código da cadeira', ucE), tema:str('Código do tema') }, ['pagina']) },
  { name:'trocar_sessoes', description:'Troca num dia do plano sessões de uma cadeira por outra. O resto do dia fica igual e os outros dias ajustam-se.', parameters:obj({ data:str('AAAA-MM-DD'), tirar:str('Cadeira a tirar', ucE), por:str('Cadeira a pôr', ucE), sessoes:{ type:'INTEGER', description:'Quantas sessões de 30 minutos. Sem este valor troca todas.' } }, ['data','tirar','por']) },
  { name:'mudar_sessao', description:'Muda a cadeira ou o tema de uma sessão, pela hora a que começa.', parameters:obj({ data:str('AAAA-MM-DD'), hora:str('Hora de início', SLOTS.map(s => s[0])), cadeira:str('Cadeira, ou livre para deixar a hora vazia', [...ucE, 'livre']), tema:str('Código do tema. Sem este valor o site escolhe.') }, ['data','hora','cadeira']) },
  { name:'analisar_plano', description:'Analisa o plano com as regras do site e devolve a lista completa do que mudar. Com aplicar a verdadeiro, faz todas as mudanças.', parameters:obj({ aplicar:{ type:'BOOLEAN', description:'Verdadeiro só se a pessoa pediu para aplicar.' } }, []) },
  { name:'marcar_folga', description:'Marca ou tira a folga de um dia.', parameters:obj({ data:str('AAAA-MM-DD'), folga:{ type:'BOOLEAN' } }, ['data','folga']) },
  { name:'repor_dia', description:'Volta ao plano automático num dia que foi editado.', parameters:obj({ data:str('AAAA-MM-DD') }, ['data']) },
  { name:'comecar_sessao', description:'Abre um tema e começa já o contador de 30 minutos.', parameters:obj({ cadeira:str('Código da cadeira', ucE), tema:str('Código do tema') }, ['cadeira','tema']) },
  { name:'marcar_tema', description:'Marca ou desmarca um tema como dominado.', parameters:obj({ cadeira:str('Código da cadeira', ucE), tema:str('Código do tema'), dominado:{ type:'BOOLEAN' } }, ['cadeira','tema','dominado']) },
  { name:'guardar_duvida', description:'Guarda uma dúvida na página Dúvidas, com o que a pessoa aprendeu.', parameters:obj({ cadeira:str('Código da cadeira', ucE), tema:str('Código do tema'), duvida:str('A dúvida, numa frase'), aprendi:str('O que ficou claro, numa ou duas frases') }, ['cadeira','duvida']) }
];
// devolve { erro } ou dados; feito é a frase que aparece na conversa e desfaz diz se dá para voltar atrás
function faz(nome, a){
  const c = a.cadeira && a.cadeira !== 'livre' ? UCS.find(x => x.id === a.cadeira) : null, t = c && a.tema ? a.tema === '_rev' || a.tema === 'rev' ? { id:'_rev', name:'Revisão geral' } : c.topics.find(x => x.id === a.tema) : null;
  if (a.cadeira && a.cadeira !== 'livre' && !c) return { erro:'Não existe essa cadeira.' }; if (a.tema && !t) return { erro:'Esse tema não existe nesta cadeira. Temas: '+(c?.topics.map(x => x.id+' = '+x.name).join('; ') ?? '') };
  const d = a.data && P.days.find(x => x.date === a.data); if (a.data && (!d || a.data < today())) return { erro:'Esse dia não está no plano ou já passou.' };
  const dia = d && rel(d.date).toLowerCase()+', '+shortD(d.date), fim = feito => ({ feito, desfaz:true, dia:d ? (compute(), contas(P.days.find(x => x.date === d.date))) : undefined });
  if (nome === 'ler_tema'){ if (emProva()) return { erro:'Há um simulacro a decorrer.' }; if (!c || !t) return { erro:'Falta a cadeira ou o tema.' }; return { tema:t.name, resumo:RESUMOS[c.id]?.[t.id] ?? 'Sem resumo.', exercicios:exs(c.id, t.id).map((e,i) => ({ n:i+1, pergunta:e.q, ...(e.o ? { opcoes:e.o, certa:e.o[e.c] } : {}), resolucao:e.r ?? '' })) }; }
  if (nome === 'abrir_pagina'){ if (emProva()) return { erro:'Há um simulacro a decorrer.' }; location.hash = t ? at(c.id, t.id).slice(1) : c && ['estudar','tema'].includes(a.pagina) ? 'e-'+c.id : V[a.pagina] && a.pagina !== 'tema' ? a.pagina : 'estudar'; return { ok:true }; }
  if (nome === 'trocar_sessoes'){ const de = UCS.find(x => x.id === a.tirar), p = uc(a.por); if (!de || !UCS.some(x => x.id === a.por) || !d || de.id === p.id) return { erro:'Dados em falta ou cadeiras iguais.' }; if (!vivas(d).some(x => x.id === p.id)) return { erro:`A prova de ${p.short} já passou nesse dia.` }; if (d.off) return { erro:'Esse dia está marcado como folga.' };
    const n = trocar(d.date, de.id, p.id, a.sessoes >= 1 ? Math.floor(a.sessoes) : 9); return n ? fim(`${cap(dia)}: ${secs(n)} de ${de.short} para ${p.short}`) : { erro:`Nesse dia não há sessões de ${de.short} por fazer.` }; }
  if (nome === 'mudar_sessao'){ const i = SLOTS.findIndex(s => s[0] === a.hora); if (!d || i < 0) return { erro:'Falta o dia ou a hora.' }; if (d.off || !abertas(d).includes(i)) return { erro:'Essa sessão já não se pode mudar.' }; if (c && !vivas(d).some(x => x.id === c.id)) return { erro:`A prova de ${c.short} já passou nesse dia.` };
    mudaDia(d.date, e => { e[i] = c ? c.id+(t ? '.'+t.id : '') : ''; }); return fim(`${cap(dia)} às ${a.hora}: ${c ? c.short+(t ? ', '+t.name : '') : 'livre'}`); }
  if (nome === 'analisar_plano'){ const l = a.aplicar ? aplicaTudo() : analisaPlano().l, v = l.map(m => ({ mudar:fraseM(m), motivo:m.motivo })); return !l.length ? { resultado:'O plano está bem. Não há nada a mudar.' } : a.aplicar ? { feito:`Plano ajustado: ${l.length === 1 ? 'uma mudança' : l.length+' mudanças'}`, desfaz:true, mudancas:v } : { mudancas:v }; }
  if (nome === 'marcar_folga'){ if (!d) return { erro:'Falta o dia.' }; change('perfil', p => { p.off = p.off.filter(x => x !== d.date); if (a.folga) p.off.push(d.date); }); return fim(a.folga ? `Folga ${dia}` : `Sem folga ${dia}`); }
  if (nome === 'repor_dia'){ if (!d?.edited) return { erro:'Esse dia não foi editado.' }; change('perfil', p => { p.edit = { ...p.edit }; delete p.edit[d.date]; }); return fim(`${cap(dia)}: plano automático`); }
  if (nome === 'comecar_sessao'){ if (!c || !t) return { erro:'Falta a cadeira ou o tema.' }; if (run && run.phase !== 'break') return { erro:'Já há um contador a decorrer.' }; const n = next(); begin(n && n.date === today() && n.uc === c.id && n.topic === t.id ? n : { uc:c.id, topic:t.id }); return { feito:`Contador a decorrer: ${c.short}, ${t.name}` }; }
  if (nome === 'marcar_tema'){ if (!c || !t || t.id === '_rev') return { erro:'Falta a cadeira ou o tema.' }; const k = c.id+'.'+t.id; change('temas', x => { x.done = { ...x.done }; if (a.dominado) x.done[k] = true; else delete x.done[k]; }); return fim(`${c.short}, ${t.name}: ${a.dominado ? 'dominado' : 'por dominar'}`); }
  if (nome === 'guardar_duvida'){ if (!c || !String(a.duvida ?? '').trim()) return { erro:'Falta a cadeira ou a dúvida.' }; novaDuv(String(a.duvida).trim(), c.id, t?.id, String(a.aprendi ?? '').trim()); return fim(`Dúvida guardada em ${c.short}`); }
  return { erro:'Essa função não existe.' };
}
window.site = { dados:() => { compute(); return dados(); }, funcoes, faz:(n, a) => { compute(); return faz(n, a); },
  foto:() => clone({ edit:S.perfil.edit ?? {}, off:S.perfil.off, done:S.temas.done, duv:duvs() }),
  volta(f){ change('perfil', p => { p.edit = f.edit; p.off = f.off; }); change('temas', x => { x.done = f.done; x.duv = f.duv; }); },
  guardaDuvida:q => view === 'tema' ? novaDuv(q, cur[0], cur[1] === 'rev' ? '' : cur[1]) : novaDuv(q, curUc, '') };
window.claude?.hot?.snapshot?.(() => ({ run }));
dark.addEventListener('change', pintaModo); new MutationObserver(pintaModo).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] });
pintaModo(); render(); $('#sair').hidden = !!window.claude; porta(!window.claude && !store.get('entrou')); drawBar(); setInterval(tick, 250); connect();
}

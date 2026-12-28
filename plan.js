// Planeador: funções puras, sem DOM. Usado pela página e pelos testes.
const SLOTS = [['11:00','11:30'],['11:35','12:05'],['12:10','12:40'],['12:45','13:15'],
               ['14:15','14:45'],['14:50','15:20'],['15:25','15:55'],['16:25','16:55'],['17:00','17:30']];
const LUNCH = ['13:15','14:15'], PAUSE = ['15:55','16:25'];
const pad = n => String(n).padStart(2,'0');
const iso = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const day = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y,m-1,d); };
const addDays = (s,n) => { const d = day(s); d.setDate(d.getDate()+n); return iso(d); };
const diff = (a,b) => Math.round((day(b)-day(a))/864e5);
const mins = t => { const [h,m] = t.split(':').map(Number); return h*60+m; };

// Cada UC tem parts [{id,name,exam,min}] e final(g) -> nota 0..20 a partir das notas das partes.
const has = (g, k) => g[k] != null && g[k] !== '';
// Devolve a nota que falta tirar nas provas de janeiro (igual em todas as que faltam) para o objetivo e para passar
function standing(c, grades, target){
  const g = {}, low = {}, guess = [], open = [];
  for (const p of c.parts){
    if (has(grades, c.id+'.'+p.id)) g[p.id] = +grades[c.id+'.'+p.id];
    else if (p.exam) open.push(p.id);
    else { g[p.id] = target; low[p.id] = Math.min(10, target); guess.push(p.name); } // para passar, conta-se com 10
  }
  const at = (x, base = {}) => { const v = { ...g, ...base }; open.forEach(k => v[k] = x); return v; };
  const okMin = v => (c.minima ? c.minima(v) : []).every(m => m.value >= m.min-1e-9);
  const find = (goal, base) => { for (let x = 0; x <= 200; x++){ const v = at(x/10, base); if (c.final(v) >= goal-1e-9 && okMin(v)) return x/10; } return null; };
  const span = c.final(at(20))-c.final(at(0));
  return { open, guess, share: span/20, max: c.final(at(20)), min: c.final(at(0)), now: open.length ? null : c.final(g),
           pass: open.length ? find(9.5, low) : null, goal: open.length ? find(target-0.5) : null };
}
// Prioridade = nota que falta tirar x parte da nota final ainda em jogo x quão fraca a matéria está
const CONF = { fraca:1.25, media:1, forte:0.75 };
function score(c, grades, target, conf){
  const s = standing(c, grades, target), need = Math.min(20, Math.max(7, s.goal ?? 20));
  return (c.ects/6) * (need/10)**1.8 * (0.5+s.share) * (CONF[conf] ?? 1);
}
// ctx = { log, today, now, keep, edit }: o que ficou por fazer volta a contar para a cadeira nos dias seguintes
// edit[data] = 9 textos, um por sessão: '' livre, 'alga' cadeira, 'alga.det' cadeira e tema. Um dia editado fica como está e os outros ajustam-se.
const pinOf = (ctx, d, i) => { const e = ctx?.edit?.[d]; return Array.isArray(e) ? String(e[i] ?? '').split('.') : null; };
const missed = (ctx, d, i) => (d < ctx.today || (d === ctx.today && mins(SLOTS[i][1]) <= ctx.now)) && !(ctx.keep?.date === d && ctx.keep?.slot === i) && !ctx.log.some(l => l.date === d && l.slot === i);
function allocate(ucs, sc, start, off, ctx){
  const last = ucs.map(c => c.exam.date).sort().at(-1), days = [], credit = {};
  if (!last) return days;
  for (let d = start; d <= last; d = addDays(d,1)){
    const today = ucs.filter(c => c.exam.date === d), eve = ucs.filter(c => c.exam.date === addDays(d,1));
    // em dia de prova, só ficam as sessões que acabam 1 h antes ou começam 1 h depois
    const free = off.includes(d) ? [] : SLOTS.map((_,i) => i).filter(i => today.every(c => {
      if (!c.exam.time) return false;
      const a = mins(c.exam.time)-60, b = mins(c.exam.time)+(c.exam.dur ?? 120)+60;
      return mins(SLOTS[i][1]) <= a || mins(SLOTS[i][0]) >= b; }));
    const slots = Array(SLOTS.length).fill(null);
    const before = free.filter(i => today.some(c => mins(SLOTS[i][1]) <= mins(c.exam.time)));
    before.forEach(i => slots[i] = today[0].id);
    const rest = free.filter(i => !before.includes(i)), live = ucs.filter(c => c.exam.date > d);
    const fixo = Array.isArray(ctx?.edit?.[d]) && !off.includes(d);
    if (fixo) free.forEach(i => { const u = pinOf(ctx, d, i)[0]; slots[i] = ucs.some(c => c.id === u && c.exam.date >= d) ? u : null; });
    if (rest.length && live.length){
      const urg = c => { const n = diff(d, c.exam.date); return sc[c.id] * 14/(n+4); }; // quanto mais perto a prova, mais pesa
      const tot = live.reduce((a,c) => a+urg(c), 0), got = {};
      live.forEach(c => credit[c.id] = (credit[c.id] ?? 0) + rest.length*urg(c)/tot);
      if (fixo) rest.forEach(i => { if (slots[i]) credit[slots[i]] = (credit[slots[i]] ?? 0)-1; });
      let left = fixo ? 0 : rest.length;
      const give = (id,n) => { got[id] = (got[id] ?? 0)+n; credit[id] -= n; left -= n; };
      // véspera de prova: pelo menos 6 sessões só para ela
      let e = Math.min(6, left); for (let i = 0; eve.length && e > 0; i++, e--) give(eve[i % eve.length].id, 1);
      while (left > 0){
        const pool = live.filter(c => Object.keys(got).length < 3 || got[c.id]);
        const c = pool.sort((a,b) => credit[b.id]-credit[a.id])[0];
        give(c.id, left === 3 ? 3 : Math.min(left, 2));
      }
      // do mais importante para o menos importante, dentro do dia
      const u = id => urg(ucs.find(c => c.id === id)), isEve = id => eve.some(c => c.id === id) ? 1 : 0;
      const order = Object.keys(got).sort((a,b) => isEve(b)-isEve(a) || got[b]-got[a] || u(b)-u(a));
      let k = 0; for (const id of order) for (let j = 0; j < got[id]; j++) slots[rest[k++]] = id;
    }
    if (ctx && d <= ctx.today){
      slots.forEach((u,i) => { if (u && missed(ctx, d, i)) credit[u] = (credit[u] ?? 0)+1; });
      ctx.log.forEach(l => { if (l.date === d && l.slot == null) credit[l.uc] = (credit[l.uc] ?? 0)-l.min/30; });
    }
    days.push({ date:d, slots, free, edited:fixo, exams:today.map(c => c.id), off:off.includes(d) });
  }
  return days;
}
// Reparte os temas por fazer pelas sessões que faltam: mais peso na prova, mais sessões; o último quarto fica para provas-modelo.
// A ordem é a do programa em data.js; cada sessão já feita num tema reduz o que lhe falta.
function fill(days, ucs, done, ctx){
  const { log } = ctx;
  const tema = (d, u, i) => { const t = d.edited && pinOf(ctx, d.date, i)[1]; return t && (t === '_rev' || ucs.find(c => c.id === u)?.topics.some(x => x.id === t)) ? t : null; };
  const out = days.map(d => ({ ...d, items: d.slots.map((u,i) => {
    const l = log.find(x => x.date === d.date && x.slot === i);
    return l ? { uc:l.uc, topic:l.topic, log:l } : u ? { uc:u, topic:tema(d, u, i), pin:!!tema(d, u, i), missed:missed(ctx, d.date, i) } : null; }) }));
  for (const c of ucs){
    const open = out.flatMap(d => d.items.filter(x => x && x.uc === c.id && !x.log && !x.missed && !x.pin));
    const nrev = Math.min(open.length, Math.max(open.length ? 1 : 0, Math.round(open.length*0.25)));
    const study = open.slice(0, open.length-nrev), rev = open.slice(open.length-nrev);
    const times = t => log.filter(l => l.uc === c.id && l.topic === t.id).length;
    const left = c.topics.filter(t => !done[c.id+'.'+t.id]).map(t => ({ id:t.id, w:t.w/(1+0.4*times(t)) }));
    rev.forEach(x => x.topic = '_rev');
    if (!left.length){ study.forEach(x => x.topic = '_rev'); continue; }
    const pick = left.slice(0, Math.max(1, study.length)), W = pick.reduce((a,t) => a+t.w, 0);
    const n = pick.map(t => Math.max(1, Math.floor(study.length*t.w/W)));
    let s = n.reduce((a,b) => a+b, 0);
    for (let i = 0; s < study.length; i = (i+1)%n.length){ n[i]++; s++; }
    for (let i = n.length-1; s > study.length && i >= 0; i = i ? i-1 : n.length-1) if (n[i] > 1){ n[i]--; s--; } else if (n.every(v => v <= 1)) break;
    let k = 0; pick.forEach((t,i) => { for (let j = 0; j < n[i] && k < study.length; j++) study[k++].topic = t.id; });
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = { SLOTS, LUNCH, PAUSE, standing, score, allocate, fill, addDays, iso, mins, diff };

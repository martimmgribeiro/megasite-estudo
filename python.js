// Editor de Python: envia o código para um worker, com limite de tempo.
const PY = (() => {
  let w = null, wait = null, n = 0, job = null, ready = false; const LIM = 8000;
  function boot(){
    ready = false; w = new Worker('py/worker.js');
    w.onmessage = e => { const d = e.data; if (d.ready){ ready = true; arm(); } else if (d.fail) stop({ err:'Não consegui ligar o Python. Verifica a ligação e tenta outra vez.' }); else if (job && d.id === job.id) done(d.r); };
    w.onerror = () => stop({ err:'Não consegui ligar o Python neste navegador.' });
  }
  const arm = () => { if (ready && job){ job.start?.(); clearTimeout(wait); wait = setTimeout(() => stop({ err:'O programa passou os 8 segundos e foi parado. Tens um ciclo infinito?' }), LIM); } };
  const done = r => { clearTimeout(wait); const j = job; job = null; j?.ok({ out:'', err:'', res:[], ...r }); };
  const stop = r => { w?.terminate(); w = null; done(r); };
  return { run(code, tests = [], files = {}, start){ if (job) return Promise.resolve(null); return new Promise(ok => { job = { id:++n, ok, start }; if (!w) boot(); w.postMessage({ id:n, code, tests, files }); arm(); }); }, get ready(){ return ready; } };
})();

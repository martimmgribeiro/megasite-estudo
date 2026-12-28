// Python (Pyodide 0.27.7) num worker, para um ciclo infinito não bloquear a página.
importScripts('pyodide.js');
const net = self.fetch.bind(self);
// a biblioteca-padrão vai em base64 dentro de um .json, porque a página não pode servir ficheiros .zip
async function lib(){ const s = atob((await (await net('stdlib.json')).json()).join('')), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Response(b, { headers:{ 'Content-Type':'application/zip' } }); }
self.fetch = (u, o) => String(u?.url ?? u).endsWith('python_stdlib.zip') ? lib() : net(u, o);
const RUN = `
import sys, io, json, os, builtins, traceback, tempfile
def _run(code, tests, files):
    os.chdir(tempfile.mkdtemp())
    for n, c in json.loads(files).items(): open(n, 'w', encoding='utf-8').write(c)
    out, res, err = io.StringIO(), [], ''
    def show(e):
        if isinstance(e, SyntaxError): return f'Linha {e.lineno}: {(e.text or "").strip()}\\n{type(e).__name__}: {e.msg}'
        l = [f'Linha {q.lineno}, em {q.name}' for q in traceback.extract_tb(e.__traceback__) if q.filename == 'programa.py']
        return '\\n'.join(l[-4:] + [f'{type(e).__name__}: {e}'])
    def no_input(*a): raise EOFError('aqui não há teclado, chama a função com valores')
    old = sys.stdout, builtins.input
    sys.stdout, builtins.input = out, no_input
    g = {'__name__': '__main__'}
    try:
        try: exec(compile(code, 'programa.py', 'exec'), g)
        except BaseException as e: err = show(e)
        if not err:
            for expr, want in json.loads(tests):
                try:
                    v, w = eval(expr, g), eval(want)
                    ok = abs(v-w) < 1e-6 if isinstance(v, float) and isinstance(w, (int, float)) else v == w and type(v) == type(w)
                    res.append([expr, bool(ok), repr(v)[:300], repr(w)[:300]])
                except BaseException as e: res.append([expr, False, show(e)[:500], want])
    finally: sys.stdout, builtins.input = old
    return json.dumps({'out': out.getvalue()[:4000], 'err': err, 'res': res})
`;
const up = (async () => { const py = await loadPyodide({ indexURL:new URL('./', self.location.href).href }); py.runPython(RUN); postMessage({ ready:1 }); return py.globals.get('_run'); })();
up.catch(e => postMessage({ fail:String(e).slice(0, 200) }));
onmessage = async e => { const f = await up, d = e.data; postMessage({ id:d.id, r:JSON.parse(f(d.code, JSON.stringify(d.tests), JSON.stringify(d.files))) }); };

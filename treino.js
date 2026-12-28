// Exercícios gerados ao acaso: cada função devolve { q, a, r } no formato de resumos/ex-*.js.
const rnd = (a, b) => a+Math.floor(Math.random()*(b-a+1)), one = l => l[rnd(0, l.length-1)];
const mat = m => '\\begin{bmatrix}'+m.map(r => r.join('&')).join('\\\\')+'\\end{bmatrix}';
const sg = (n, v = '') => n === 0 ? '' : (n < 0 ? '-' : '+')+(Math.abs(n) === 1 && v ? '' : Math.abs(n))+v;
const TREINO = {
 'alga.det'(){ const m = [0,1,2].map(() => [0,1,2].map(() => rnd(-3,4))), [a,b,c] = m, x = b[1]*c[2]-b[2]*c[1], y = b[0]*c[2]-b[2]*c[0], z = b[0]*c[1]-b[1]*c[0], d = a[0]*x-a[1]*y+a[2]*z;
  return { q:`Calcula o determinante de $${mat(m)}$.`, a:[''+d], r:`Pela 1.ª linha: $(${a[0]})(${x})-(${a[1]})(${y})+(${a[2]})(${z})=${d}$.` }; },
 'alga.orto'(){ const u = one([[1,1,0],[1,0,1],[0,1,-1],[1,2,2],[2,1,-2],[1,1,1]]), n = u.reduce((s,v) => s+v*v, 0), k = one([-2,-1,1,2,3]), w = one([[1,-1,0],[0,1,-1],[1,1,1],[2,0,1]]);
  let dot = u.reduce((s,v,i) => s+v*w[i], 0); const x = u.map((v,i) => k*v+n*w[i]-dot*v);
  return { q:`Projeta $X=(${x})$ na reta gerada por $u=(${u})$. Escreve só o coeficiente de $u$.`, a:[''+k], r:`$\\frac{X\\cdot u}{u\\cdot u}=\\frac{${k*n}}{${n}}=${k}$, logo a projeção é $(${u.map(v => k*v)})$.` }; },
 'alga.val'(){ const p = rnd(-3,5); let q = rnd(-3,5); if (p === q) q++; const t = rnd(1,3), m = [[p+t*(q-p),-t*(q-p)],[(1+t)*(q-p),q-t*(q-p)-(q-p)+(p-p)]]; m[1][1] = p+q-m[0][0]; m[1][0] = (m[0][0]*m[1][1]-p*q)/m[0][1];
  return { q:`Qual é o maior valor próprio de $${mat(m)}$?`, a:[''+Math.max(p,q)], r:`Traço ${p+q} e determinante ${p*q}: $\\lambda^2${sg(-(p+q),'\\lambda')}${sg(p*q)}=0$, com raízes ${Math.min(p,q)} e ${Math.max(p,q)}.` }; },
 'calc.ed2'(){ const a = rnd(-4,3), b = rnd(a+1,5);
  return { q:`As soluções de $y''${sg(-(a+b),"y'")}${sg(a*b,'y')}=0$ são $C_1e^{ax}+C_2e^{bx}$, com $a<b$. Quanto vale $b$?`, a:[''+b], r:`$r^2${sg(-(a+b),'r')}${sg(a*b)}=(r${sg(-a) || ''})(r${sg(-b) || ''})$, com raízes ${a} e ${b}.` }; },
 'calc.imp'(){ const p = one([[1,2],[2,3],[1,3],[3,2],[4,3],[5,4],[2,1],[5,2]]), inf = Math.random() < .5, c = inf ? p[0] > p[1] : p[0] < p[1];
  return { q:`Converge ou diverge? $\\int_{${inf ? '1' : '0'}}^{${inf ? '+\\infty' : '1'}}\\frac{dx}{x^{${p[0]}/${p[1]}}}$`, a:c ? ['converge','c'] : ['diverge','d'], r:`${inf ? 'No infinito converge quando $p>1$' : 'Em zero converge quando $p<1$'}. Aqui $p=\\frac{${p[0]}}{${p[1]}}$, logo **${c ? 'converge' : 'diverge'}**.` }; },
 'calc.lap'(){ const a = rnd(-4,4) || 2, n = rnd(1,3), f = [1,1,2,6][n], s = a+rnd(1,2), v = f/(s-a)**(n+1);
  return { q:`Seja $F(s)=\\mathcal L\\{t^{${n}}e^{${a}t}\\}$. Quanto vale $F(${s})$? Podes responder com uma fração.`, a:[''+v, f+'/'+(s-a)**(n+1)], r:`$F(s)=\\frac{${f}}{(s${sg(-a)})^{${n+1}}}$, logo $F(${s})=\\frac{${f}}{${(s-a)**(n+1)}}$.` }; },
 'fp.str'(){ const w = one(['computador','algoritmo','janeiro','biblioteca','programa','dicionario']), a = rnd(0,3), b = rnd(5,w.length), k = rnd(1,3), neg = Math.random() < .3, r = neg ? [...w].reverse().filter((_,i) => i%k === 0).join('') : [...w].slice(a,b).filter((_,i) => i%k === 0).join('');
  const e = neg ? `"${w}"[::-${k}]` : `"${w}"[${a}:${b}:${k}]`; return { q:`O que dá ‹${e}›?`, a:[r,`'${r}'`,`"${r}"`], r:`‹'${r}'›. ${neg ? 'Passo negativo: começa no fim.' : `Índices de ${a} até ${b-1}, de ${k} em ${k}.`}` }; },
 'fp.fun'(){ const a = rnd(0,5), b = rnd(10,25), k = rnd(2,5), l = []; for (let i = a; i < b; i += k) l.push(i);
  return { q:`Quanto dá ‹sum(range(${a}, ${b}, ${k}))›?`, a:[''+l.reduce((x,y) => x+y, 0)], r:`‹${l.join(' + ')} = ${l.reduce((x,y) => x+y, 0)}›. O ${b} nunca entra.` }; },
 'iei.lin'(){ const d = [rnd(4,7),rnd(0,7),rnd(0,7)], s = d.map(n => (n&4 ? 'r' : '-')+(n&2 ? 'w' : '-')+(n&1 ? 'x' : '-'));
  return { q:`Que número octal corresponde a ‹${s.join('')}›?`, a:[d.join('')], r:`${s.map((x,i) => `‹${x}› é ${d[i]}`).join(', ')}: ‹${d.join('')}›.` }; },
 'iei.net'(){ const n = rnd(25,30), h = rnd(1,254), b = 2**(32-n), r = Math.floor(h/b)*b, k = rnd(1,20), what = rnd(0,1);
  return { q:`Qual é o endereço de ${what ? 'difusão' : 'rede'} de ‹192.168.${k}.${h}/${n}›?`, a:[`192.168.${k}.${what ? r+b-1 : r}`], r:`Blocos de $2^{${32-n}}=${b}$. O ${h} está no bloco de ${r} a ${r+b-1}: rede ‹192.168.${k}.${r}›, difusão ‹192.168.${k}.${r+b-1}›.` }; },
 'ac.arr'(){ const b = 0x10010000+4*rnd(0,40), i = rnd(3,30), h = n => '0x'+n.toString(16).toUpperCase();
  return { q:`‹int a[]› começa em ‹${h(b)}›. Qual é o endereço de ‹a[${i}]›?`, a:[h(b+4*i), (b+4*i).toString(16)], r:`$4\\times${i}=${4*i}$, que é ‹${h(4*i)}›. O endereço é ‹${h(b+4*i)}›.` }; },
 'ac.cod'(){ const pc = 0x400000+4*rnd(12,40), o = rnd(-9,12) || 3, h = n => '0x00'+n.toString(16).toUpperCase(), t = pc+4+4*o;
  return { q:`Um ‹beq› em ‹${h(pc)}› salta para ‹${h(t)}›. Que valor tem o imediato, em decimal?`, a:[''+o], r:`$(\\text{destino}-(\\text{PC}+4))/4=${t-pc-4}/4=${o}$.` }; },
 'ac.mc'(){ const C = { lw:5, sw:4, add:4, beq:3, j:3, addi:4 }, l = Array.from({ length:rnd(4,6) }, () => one(Object.keys(C)));
  return { q:`Quantos ciclos demora no multicycle: ${l.map(x => `‹${x}›`).join(', ')}?`, a:[''+l.reduce((s,x) => s+C[x], 0)], r:`$${l.map(x => C[x]).join('+')}=${l.reduce((s,x) => s+C[x], 0)}$.` }; }
};
{ const det3 = m => m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
const M3 = () => { let m; do m = [0,1,2].map(() => [0,1,2].map(() => rnd(-2,3))); while (!det3(m)); return m; };
const det = TREINO['alga.det'];
const cramer = () => { const m = M3(), x = [rnd(-3,3),rnd(-3,3),rnd(-3,3)], b = m.map(r => r[0]*x[0]+r[1]*x[1]+r[2]*x[2]), i = rnd(0,2), t = m.map((r,k) => r.map((v,j) => j === i ? b[k] : v)), n = 'xyz'[i];
  return { q:`Usa a regra de Cramer para calcular só $${n}$ em $${mat(m)}\\begin{bmatrix}x\\\\y\\\\z\\end{bmatrix}=${mat(b.map(v => [v]))}$.`, a:[''+x[i]], r:`$\\det A=${det3(m)}$. Com a coluna ${i+1} trocada, o determinante é $${det3(t)}$. Logo $${n}=\\frac{${det3(t)}}{${det3(m)}}=${x[i]}$.` }; };
Object.assign(TREINO, {
 'alga.det':() => Math.random() < .5 ? det() : cramer(),
 'alga.dist'(){ const [a,b,c,n] = one([[1,2,2,3],[2,-1,2,3],[2,3,6,7],[0,3,4,5],[4,4,-2,6]]), p = [rnd(-3,3),rnd(-3,3),rnd(-3,3)], k = rnd(1,3), d = a*p[0]+b*p[1]+c*p[2]-k*n;
  return { q:`Qual é a distância de $(${p})$ ao plano $${[[a,'x'],[b,'y'],[c,'z']].map(([v,l]) => sg(v,l)).join('').replace(/^\+/, '')}=${d}$?`, a:[''+k], r:`$N\\cdot P=${d+k*n}$ e $\\|N\\|=${n}$. A distância é $\\frac{|${d+k*n}${sg(-d)}|}{${n}}=${k}$.` }; },
 'alga.mq'(){ const a = rnd(-3,3), b = rnd(-3,4), e = one([-2,-1,1,2]), y = [a+e, a+b-2*e, a+2*b+e];
  return { q:`Ajusta $y=a+bx$ aos pontos $(0,${y[0]}),(1,${y[1]}),(2,${y[2]})$ pelos mínimos quadrados. Quanto vale $a$?`, a:[''+a], r:`$A^TA=${mat([[3,3],[3,5]])}$ e $A^TY=${mat([[y[0]+y[1]+y[2]],[y[1]+2*y[2]]])}$. A solução é $a=${a}$, $b=${b}$.` }; },
 'alga.quad'(){ let a, b, c, d; do { a = rnd(-3,4); b = rnd(-3,3); c = rnd(-3,4); d = a*c-b*b; } while (!a || !c || !b); const el = d > 0, r = el ? (a > 0 ? 'definida positiva' : 'definida negativa') : d < 0 ? 'indefinida' : 'semidefinida';
  return { q:`Classifica $Q(x,y)=${sg(a,'x^2').replace(/^\+/, '')}${sg(2*b,'xy')}${sg(c,'y^2')}$. Responde definida positiva, definida negativa, semidefinida ou indefinida.`, a:[r, ...(d === 0 ? ['semidefinida '+(a > 0 ? 'positiva' : 'negativa')] : [])], r:`Matriz $${mat([[a,b],[b,c]])}$, com $\\Delta_1=${a}$ e $\\Delta_2=${d}$: **${r}${d === 0 ? (a > 0 ? ' positiva' : ' negativa') : ''}**.` }; },
 'calc.ed1'(){ const n = rnd(2,5), [q,t,r] = one([[`y'=x^{${n}}y^2`,'separavel','O lado direito é um produto de uma função de $x$ por uma de $y$.'],[`y'=\\frac{y^2+${n}xy}{x^2}`,'homogenea','Dividindo por $x^2$, só depende de $\\frac yx$. Com o termo $y^2$ também é de Bernoulli, com $\\alpha=2$.'],[`y'+${n}xy=e^{-x^2}`,'linear','É da forma $y\'+p(x)y=q(x)$.'],[`y'+\\frac{y}{x}=x^{${n}}y^{3}`,'bernoulli','É da forma $y\'+p(x)y=q(x)y^{\\alpha}$, com $\\alpha=3$.'],[`y'=\\frac{x+${n}y}{${n}x-y}`,'homogenea','Numerador e denominador têm o mesmo grau.']]);
  const nome = { separavel:'separável', homogenea:'homogénea', linear:'linear', bernoulli:'Bernoulli' }[t];
  return { q:`De que tipo é $${q}$? Responde separável, homogénea, linear ou Bernoulli.`, a:[t, nome, ...(q.includes('y^2+') ? ['bernoulli'] : [])], r:`É **${nome}**. ${r}` }; },
 'ac.sc'(){ const k = one(DP.all), i = rnd(0,7), v = DP.SV[k][i]; return { q:`No single-cycle, quanto vale **${DP.SN[i]}** num ${k === 'tipo R' ? 'tipo R' : `‹${k}›`}? Responde 0, 1 ou x.`, a:[v], r:`${DP.SN.map((n,j) => `${n}=${DP.SV[k][j]}`).join(', ')}.` }; },
 'ac.perf'(){ const n = rnd(1,9), c = one([2,2.5,4,5]), f = one([1,2,2.5,4,5]), t = +(n*c/f).toFixed(4), v = x => String(x).replace('.', '{,}');
  return { q:`Um programa tem $${n}\\times10^9$ instruções, CPI ${String(c).replace('.', ',')} e corre a ${String(f).replace('.', ',')} GHz. Quantos segundos demora?`, a:[''+t], r:`$\\frac{${n}\\times10^9\\times${v(c)}}{${v(f)}\\times10^9}=${v(t)}$ s.` }; },
 'iei.dat'(){ const a = rnd(5,40), q = 2*rnd(2,12), hi = rnd(0,1), v = hi ? a+q+1.5*q : a-1.5*q; return { q:`Se $Q_1=${a}$ e $Q_3=${a+q}$, qual é o limite ${hi ? 'superior' : 'inferior'} para outliers, pelo critério do IQR?`, a:[''+v], r:`$\\text{IQR}=${q}$ e $1{,}5\\times${q}=${1.5*q}$. O limite é $${hi ? a+q : a}${hi ? '+' : '-'}${1.5*q}=${v}$.` }; }
}); }
if (typeof module !== 'undefined') module.exports = { TREINO };

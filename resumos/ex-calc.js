// Exercícios originais. n: nível 1 a 3; q: enunciado; a: respostas aceites (opcional); d: dicas; r: resolução.
EXERCICIOS.calc = {
ed1: [
{ n:1, q:String.raw`Determina a solução de $y'=2xy^2$ com $y(0)=1$. Quanto vale $y\left(\frac12\right)$?`, a:['4/3','1.333','1.33'],
  d:[String.raw`É separável: passa $y^2$ para o lado de $dy$.`, String.raw`$\int y^{-2}\,dy=-\frac1y$.`],
  r:String.raw`Separando, $\int\frac{dy}{y^2}=\int2x\,dx$, logo $-\frac1y=x^2+C$. Com $y(0)=1$ vem $C=-1$ e
$$y=\frac{1}{1-x^2}$$
Então $y\left(\frac12\right)=\frac{1}{3/4}=\frac43$.` },
{ n:2, q:String.raw`Resolve $y'-\frac{y}{x}=x^2$, com $x>0$ e $y(1)=1$. Quanto vale $y(2)$?`, a:['5'],
  d:[String.raw`É linear com $p(x)=-\frac1x$.`, String.raw`O fator integrante é $\mu=\frac1x$.`],
  r:String.raw`$\mu=e^{-\ln x}=\frac1x$. Fica $\left(\frac yx\right)'=x$, logo $\frac yx=\frac{x^2}{2}+C$ e $y=\frac{x^3}{2}+Cx$. De $y(1)=1$ vem $C=\frac12$.
$$y=\frac{x^3+x}{2},\qquad y(2)=\frac{10}{2}=5$$` },
{ n:2, q:String.raw`Resolve $y'=\frac{x+y}{x}$, com $x>0$, de **duas** maneiras: como homogénea e como linear.`,
  d:[String.raw`Homogénea: $\frac{x+y}{x}=1+\frac yx$, e $y=ux$.`, String.raw`Linear: $y'-\frac1xy=1$.`],
  r:String.raw`**Homogénea.** $u+xu'=1+u$, logo $u'=\frac1x$ e $u=\ln x+C$. Então $y=x\ln x+Cx$.
**Linear.** $\mu=\frac1x$ e $\left(\frac yx\right)'=\frac1x$, logo $\frac yx=\ln x+C$. É o mesmo resultado.` },
{ n:3, q:String.raw`Resolve a equação de Bernoulli $y'+\frac1xy=y^2$, com $x>0$.`,
  d:[String.raw`$\alpha=2$, por isso $z=y^{-1}$.`, String.raw`Fica $z'-\frac1xz=-1$.`],
  r:String.raw`Com $z=\frac1y$, $z'=-\frac{y'}{y^2}$. Dividindo a equação por $-y^2$ fica $z'-\frac1xz=-1$. O fator integrante é $\frac1x$: $\left(\frac zx\right)'=-\frac1x$, logo $z=x(C-\ln x)$ e
$$y=\frac{1}{x(C-\ln x)}$$
Junta-se a solução $y=0$, perdida ao dividir por $y^2$.` }],
ed2: [
{ n:1, q:String.raw`Escreve a solução geral de $y''-4y'+4y=0$ e diz qual é a multiplicidade da raiz.`, 
  d:[String.raw`$r^2-4r+4=(r-2)^2$.`],
  r:String.raw`A raiz 2 é dupla, logo $y=(C_1+C_2x)e^{2x}$.` },
{ n:2, q:String.raw`Encontra a solução geral de $y''+y=x^2$.`,
  d:[String.raw`$f$ é um polinómio de grau 2, com $\alpha+\beta i=0$, que não é raiz.`, String.raw`Tenta $y_p=Ax^2+Bx+C$, com todos os termos.`],
  r:String.raw`Raízes $\pm i$: $y_h=C_1\cos x+C_2\operatorname{sen}x$. Substituindo $y_p$: $2A+Ax^2+Bx+C=x^2$, logo $A=1$, $B=0$, $C=-2$.
$$y=C_1\cos x+C_2\operatorname{sen}x+x^2-2$$` },
{ n:3, q:String.raw`Encontra a solução geral de $y''-y'-2y=\operatorname{sen}x$.`,
  d:[String.raw`Raízes 2 e $-1$. O número $i$ não é raiz.`, String.raw`$y_p=A\cos x+B\operatorname{sen}x$, mesmo só havendo seno.`],
  r:String.raw`$y_h=C_1e^{2x}+C_2e^{-x}$. Substituindo $y_p$: os coeficientes de cosseno dão $-3A-B=0$ e os de seno dão $A-3B=1$. Logo $A=\frac1{10}$ e $B=-\frac3{10}$.
$$y=C_1e^{2x}+C_2e^{-x}+\frac{\cos x-3\operatorname{sen}x}{10}$$` },
{ n:3, q:String.raw`Para que valores reais de $p$ são limitadas em $[0,+\infty[$ todas as soluções de $y''+2y'+py=0$?`, a:['p>=0','p≥0','>=0','≥0'],
  d:[String.raw`Raízes $-1\pm\sqrt{1-p}$.`, String.raw`Só há problema se alguma raiz tiver parte real positiva.`],
  r:String.raw`Se $p>1$ as raízes têm parte real $-1$: limitadas. Se $p=1$, $(C_1+C_2x)e^{-x}$: limitadas. Se $0\le p<1$, as raízes são $\le0$ e simples: limitadas (com $p=0$ fica $C_1+C_2e^{-2x}$). Se $p<0$ há uma raiz positiva: não. Resposta: $p\ge0$.` }],
imp: [
{ n:1, q:String.raw`Calcula $\int_1^{+\infty}\frac{dx}{x^3}$.`, a:['1/2','0.5'],
  d:[String.raw`Uma primitiva é $-\frac{1}{2x^2}$.`],
  r:String.raw`$$\lim_{b\to+\infty}\left[-\frac1{2x^2}\right]_1^b=\lim_{b\to+\infty}\left(\frac12-\frac1{2b^2}\right)=\frac12$$` },
{ n:2, q:String.raw`Estuda a natureza de $\int_1^{+\infty}\frac{\sqrt{x}}{x^2+3}\,dx$.`,
  d:[String.raw`Para $x$ grande, comporta-se como $\frac{\sqrt x}{x^2}$.`, String.raw`Compara no limite com $\frac1{x^{3/2}}$.`],
  r:String.raw`As funções são positivas. $\lim_{x\to+\infty}\frac{\sqrt x/(x^2+3)}{1/x^{3/2}}=\lim\frac{x^2}{x^2+3}=1$, finito e não nulo. Como $\int_1^{+\infty}x^{-3/2}dx$ converge ($p=\frac32>1$), o integral **converge**.` },
{ n:2, q:String.raw`Calcula $\int_0^{+\infty}\frac{dx}{x^2+4}$.`, a:['pi/4','π/4','0.785','0.79'],
  d:[String.raw`Põe na forma $\frac{u'}{1+u^2}$ com $u=\frac x2$.`],
  r:String.raw`Uma primitiva é $\frac12\operatorname{arctg}\frac x2$. No limite dá $\frac12\cdot\frac\pi2-0=\frac\pi4$.` },
{ n:3, q:String.raw`Mostra que $\int_1^{+\infty}\frac{\cos(3x)}{x^2+x}\,dx$ é absolutamente convergente.`,
  d:[String.raw`Majora o módulo do cosseno por 1.`, String.raw`$x^2+x\ge x^2$ para $x\ge1$.`],
  r:String.raw`Para $x\ge1$, $0\le\left|\frac{\cos3x}{x^2+x}\right|\le\frac1{x^2+x}\le\frac1{x^2}$. Como $\int_1^{+\infty}\frac{dx}{x^2}$ converge ($2>1$), pelo critério de comparação converge o integral do módulo. Logo o integral dado é absolutamente convergente.` }],
lap: [
{ n:1, q:String.raw`Calcula $\mathcal L\{3t^2-2e^{-t}+\operatorname{sen}(5t)\}(s)$.`,
  d:['Usa a linearidade e trata cada parcela sozinha.'],
  r:String.raw`$$\frac{6}{s^3}-\frac{2}{s+1}+\frac{5}{s^2+25}$$` },
{ n:2, q:String.raw`Seja $f(t)=\mathcal L^{-1}\left\{\frac{5s+1}{s^2-s-2}\right\}$. Quanto vale $f(0)$? Determina primeiro $f$.`, a:['5'],
  d:[String.raw`$s^2-s-2=(s-2)(s+1)$.`, String.raw`$\frac{A}{s-2}+\frac{B}{s+1}$: tapa cada fator e substitui.`],
  r:String.raw`$A=\frac{11}{3}$ (em $s=2$) e $B=\frac{-4}{-3}=\frac43$ (em $s=-1$). Logo $f(t)=\frac{11}3e^{2t}+\frac43e^{-t}$ e $f(0)=\frac{15}{3}=5$.` },
{ n:2, q:String.raw`Inverte $F(s)=\frac{2s-1}{s^2-6s+13}$.`,
  d:[String.raw`Completa o quadrado: $(s-3)^2+4$.`, String.raw`$2s-1=2(s-3)+5$.`],
  r:String.raw`$$F(s)=2\,\frac{s-3}{(s-3)^2+4}+\frac52\cdot\frac{2}{(s-3)^2+4}$$
Logo $f(t)=e^{3t}\left(2\cos2t+\frac52\operatorname{sen}2t\right)$.` },
{ n:3, q:String.raw`Usa a transformada de Laplace para calcular $\int_0^{+\infty}te^{-t}\cos t\,dt$.`, a:['0'],
  d:[String.raw`É $F(1)$, com $F=\mathcal L\{t\cos t\}$.`, String.raw`$\mathcal L\{t\cos t\}=-\left(\frac{s}{s^2+1}\right)'$.`],
  r:String.raw`$-\left(\frac{s}{s^2+1}\right)'=\frac{s^2-1}{(s^2+1)^2}$. Em $s=1$ dá **0**.` }],
pvi: [
{ n:1, q:String.raw`Resolve $y'+2y=4$, $y(0)=0$, com Laplace.`,
  d:[String.raw`$sY+2Y=\frac4s$.`],
  r:String.raw`$Y=\frac{4}{s(s+2)}=\frac2s-\frac2{s+2}$, logo $y=2-2e^{-2t}$.` },
{ n:2, q:String.raw`Resolve $y''-5y'+6y=0$, $y(0)=1$, $y'(0)=0$, com Laplace.`,
  d:[String.raw`$s^2Y-s-5(sY-1)+6Y=0$.`, String.raw`$Y=\frac{s-5}{(s-2)(s-3)}$.`],
  r:String.raw`$\frac{s-5}{(s-2)(s-3)}=\frac{3}{s-2}-\frac{2}{s-3}$, logo $y=3e^{2t}-2e^{3t}$. Verificação: $y(0)=1$ e $y'(0)=6-6=0$.` },
{ n:3, q:String.raw`Resolve $y''+y=2e^{t}$, $y(0)=0$, $y'(0)=0$, com Laplace.`,
  d:[String.raw`$Y=\frac{2}{(s-1)(s^2+1)}$.`, String.raw`$\frac{A}{s-1}+\frac{Bs+C}{s^2+1}$.`],
  r:String.raw`$2=A(s^2+1)+(Bs+C)(s-1)$. Com $s=1$: $A=1$. Do coeficiente de $s^2$: $B=-1$. Do termo independente: $1-C=2$, $C=-1$. Então
$$y=e^{t}-\cos t-\operatorname{sen}t$$
Verificação: $y(0)=0$ e $y'(0)=1-1=0$.` }]
};

// Resumos escritos para este site. Marcação: ver texto() em app.js. ~~~ abre e fecha código, ‹x› é código na linha.
RESUMOS.calc = {
ed1: String.raw`
## O essencial
Uma EDO de 1.ª ordem liga $x$, $y$ e $y'$. A resolução é quase mecânica depois de saberes **de que tipo é**, por isso o primeiro passo é sempre classificar.
| Tipo | Como se reconhece | O que fazer |
| Separável | $y'=f(x)\,g(y)$ | $\int \frac{dy}{g(y)}=\int f(x)\,dx$ |
| Linear | $y'+p(x)y=q(x)$ | Fator integrante $\mu=e^{\int p\,dx}$ |
| Homogénea | $y'=F\!\left(\frac{y}{x}\right)$ | $y=ux$, $\;y'=u+xu'$, fica separável |
| Bernoulli | $y'+p(x)y=q(x)y^{\alpha}$ | $z=y^{1-\alpha}$, fica linear |
## Linear, passo a passo
1. Põe na forma $y'+p(x)y=q(x)$, com coeficiente 1 em $y'$.
2. Calcula $\mu(x)=e^{\int p(x)\,dx}$, sem constante.
3. Multiplica tudo por $\mu$. O lado esquerdo passa a ser $(\mu y)'$.
4. Integra: $\mu y=\int \mu q\,dx+C$, e isola $y$.
## Exemplo linear
$y'+\frac{2}{x}y=x$, com $x>0$. Aqui $\mu=e^{2\ln x}=x^2$, logo $(x^2y)'=x^3$ e
$$y=\frac{x^2}{4}+\frac{C}{x^2}$$
## Exemplo homogéneo
$y'=\frac{x^2+y^2}{xy}$. Com $y=ux$ fica $u+xu'=\frac{1+u^2}{u}$, ou seja $xu'=\frac1u$. Separando, $\frac{u^2}{2}=\ln|x|+C$, e portanto
$$y^2=2x^2(\ln|x|+C)$$
## Exemplo de Bernoulli
$y'+y=xy^2$, com $\alpha=2$. Faz $z=y^{-1}$, $z'=-y^{-2}y'$. Dividindo por $y^2$ fica $z'-z=-x$, que é linear, com solução $z=x+1+Ce^{x}$. Então
$$y=\frac{1}{x+1+Ce^{x}}\quad\text{ou}\quad y=0$$
## Erros que custam pontos
- Dividir por $g(y)$ e esquecer as soluções constantes em que $g(y)=0$. Foi assim que apareceu o $y=0$ acima.
- Juntar a constante só no fim. O $C$ entra **quando integras**, e depois é multiplicado e dividido com o resto.
- Aplicar o fator integrante sem primeiro pôr coeficiente 1 em $y'$.
- Na homogénea, não voltar de $u$ para $y$.
## Testa-te
? Que tipo é $y'=\frac{y}{x}+e^{y/x}$?
= Homogénea, porque só depende de $y/x$. Com $y=ux$ fica $xu'=e^{u}$.
? Resolve $y'=xy$.
= Separável: $\ln|y|=\frac{x^2}{2}+C$, logo $y=Ce^{x^2/2}$. O caso $C=0$ inclui a solução $y=0$.
? Que mudança usas em $y'+y=y^{3}$?
= Bernoulli com $\alpha=3$, logo $z=y^{-2}$ e $z'-2z=-2$. Também é separável.`,
ed2: String.raw`
## O essencial
A solução geral de $a_ny^{(n)}+\dots+a_1y'+a_0y=f(x)$ é sempre
$$y=y_h+y_p$$
em que $y_h$ resolve a equação homogénea associada e $y_p$ é uma solução qualquer da completa.
## Homogénea: polinómio característico
Troca $y^{(k)}$ por $r^k$ e procura as raízes.
| Raiz | Contributo para $y_h$ |
| Real simples $r$ | $C_1e^{rx}$ |
| Real de multiplicidade $m$ | $(C_1+C_2x+\dots+C_mx^{m-1})e^{rx}$ |
| Par complexo $\alpha\pm\beta i$ | $e^{\alpha x}(C_1\cos\beta x+C_2\operatorname{sen}\beta x)$ |
## Particular: coeficientes indeterminados
Serve quando $f(x)=P_m(x)e^{\alpha x}\cos\beta x$ ou com seno.
1. Lê $\alpha$ e $\beta$ em $f$ e forma o número $\alpha+\beta i$.
2. Vê se $\alpha+\beta i$ é raiz do polinómio característico e com que multiplicidade $k$ (se não for, $k=0$).
3. Tenta $y_p=x^{k}e^{\alpha x}\left(Q_m(x)\cos\beta x+R_m(x)\operatorname{sen}\beta x\right)$, com $Q_m$ e $R_m$ polinómios completos de grau $m$.
4. Substitui na equação e iguala coeficientes.
Se $f=f_1+f_2$, faz uma particular para cada parcela e soma.
## Exemplo com ressonância
$y''-3y'+2y=e^{x}$. As raízes são 1 e 2, logo $y_h=C_1e^{x}+C_2e^{2x}$. Em $f$ tens $\alpha=1$, que é raiz simples, por isso $y_p=Axe^{x}$. Então $y_p'=A(1+x)e^x$ e $y_p''=A(2+x)e^x$. Substituindo sobra $-A=1$, logo $A=-1$ e
$$y=C_1e^{x}+C_2e^{2x}-xe^{x}$$
## Soluções limitadas
Em $y''+py=0$, com $p$ constante:
- $p>0$: senos e cossenos, todas as soluções são limitadas em $\mathbb{R}$.
- $p=0$: $y=C_1+C_2x$, nem todas são limitadas.
- $p<0$: exponenciais reais, nem todas são limitadas.
Uma pergunta deste género valeu 15 em 200 no teste de 2025/26.
## Erros que custam pontos
- Esquecer o fator $x^k$ quando há ressonância. O sinal de alarme é ficares com $0=f(x)$.
- Tentar só cosseno quando $f$ só tem cosseno. Precisas sempre dos dois.
- Aplicar as condições iniciais a $y_h$ em vez de à solução completa.
## Testa-te
? Que forma tem $y_p$ em $y''-2y'+y=e^{x}$?
= O número 1 é raiz dupla, logo $y_p=Ax^2e^{x}$. Dá $A=\frac12$.
? Qual é $y_h$ em $y''+2y'+5y=0$?
= Raízes $-1\pm2i$, logo $e^{-x}(C_1\cos2x+C_2\operatorname{sen}2x)$.
? Que forma tem $y_p$ em $y''+y=\operatorname{sen}x$?
= $\pm i$ é raiz simples: $y_p=x(A\cos x+B\operatorname{sen}x)$. Dá $A=-\frac12$, $B=0$.`,
imp: String.raw`
## O essencial
Um integral é impróprio quando o intervalo é ilimitado (1.ª espécie), quando a função é ilimitada nalgum ponto (2.ª espécie), ou as duas coisas (3.ª espécie). Calcula-se com um limite:
$$\int_a^{+\infty}f(x)\,dx=\lim_{b\to+\infty}\int_a^{b}f(x)\,dx$$
Se o limite existe e é finito, **converge**. Caso contrário, **diverge**. Se houver mais do que um problema, separa em vários integrais e **todos** têm de convergir.
## Integrais de referência
| Integral | Converge quando |
| $\int_1^{+\infty}\frac{dx}{x^p}$ | $p>1$ |
| $\int_0^{1}\frac{dx}{x^p}$ | $p<1$ |
| $\int_0^{+\infty}e^{-kx}\,dx$ | $k>0$ |
## Critérios, para $f,g\ge0$
- **Comparação.** Se $0\le f\le g$: $\int g$ converge implica $\int f$ converge, e $\int f$ diverge implica $\int g$ diverge.
- **Limite.** Se $L=\lim\frac{f}{g}$ for finito e não nulo, os dois integrais têm a mesma natureza. Se $L=0$, a convergência de $\int g$ passa para $\int f$. Se $L=+\infty$, a divergência de $\int g$ passa para $\int f$.
- **Convergência absoluta.** Se $\int|f|$ converge, então $\int f$ converge. O contrário não é verdade.
## Exemplo por definição
$\int_0^{+\infty}xe^{-x}\,dx$. Por partes, uma primitiva é $-(x+1)e^{-x}$. Logo
$$\lim_{b\to+\infty}\left[1-(b+1)e^{-b}\right]=1$$
## Exemplo de convergência absoluta
$\int_1^{+\infty}\frac{\operatorname{sen}x}{x^2}\,dx$. A função muda de sinal, por isso estuda o módulo: $\left|\frac{\operatorname{sen}x}{x^2}\right|\le\frac1{x^2}$, e $\int_1^{+\infty}\frac{dx}{x^2}$ converge porque $2>1$. Pelo critério da comparação converge $\int|f|$, logo o integral é absolutamente convergente.
## Erros que custam pontos
- Não ver o ponto mau **no meio** do intervalo, como $x=0$ em $\int_{-1}^{1}\frac{dx}{x^2}$, que diverge.
- Usar a comparação com funções que mudam de sinal, sem módulo.
- Trocar as condições: no infinito é $p>1$, no zero é $p<1$.
- Não escrever o critério que usaste nem as hipóteses.
## Testa-te
? Qual é a natureza de $\int_1^{+\infty}\frac{x}{x^3+1}\,dx$?
= Compara no limite com $\frac1{x^2}$: $L=1$. Converge.
? E a de $\int_0^{1}\frac{dx}{\sqrt{x}}$?
= Converge, $p=\frac12<1$, e vale 2.
? Se $\int|f|$ diverge, $\int f$ diverge?
= Não necessariamente. $\int_1^{+\infty}\frac{\operatorname{sen}x}{x}dx$ converge, mas não absolutamente.`,
lap: String.raw`
## O essencial
$$F(s)=\mathcal{L}\{f(t)\}(s)=\int_0^{+\infty}e^{-st}f(t)\,dt$$
Na prática quase nunca se usa a definição. Usa-se a tabela, a linearidade e as propriedades. O formulário é dado no teste, mas tens de reconhecer depressa qual linha usar.
| $f(t)$ | $F(s)$ |
| $t^n$ | $\frac{n!}{s^{n+1}}$ |
| $e^{at}$ | $\frac{1}{s-a}$ |
| $\operatorname{sen}(at)$ | $\frac{a}{s^2+a^2}$ |
| $\cos(at)$ | $\frac{s}{s^2+a^2}$ |
| $e^{at}f(t)$ | $F(s-a)$ |
| $t^nf(t)$ | $(-1)^nF^{(n)}(s)$ |
| $f'(t)$ | $sF(s)-f(0)$ |
| $f''(t)$ | $s^2F(s)-sf(0)-f'(0)$ |
## Inversa, passo a passo
1. Olha para o denominador. Se se fatoriza em raízes reais, decompõe em **frações simples**.
2. Se não tem raízes reais, **completa o quadrado**: $s^2+2s+5=(s+1)^2+4$.
3. Reescreve o numerador com o mesmo deslocamento.
4. Lê cada parcela na tabela.
## Exemplo de inversa
$$\frac{s+3}{s^2+2s+5}=\frac{s+1}{(s+1)^2+4}+\frac{2}{(s+1)^2+4}$$
Logo $f(t)=e^{-t}\left(\cos2t+\operatorname{sen}2t\right)$.
## Calcular um integral com Laplace
Um integral da forma $\int_0^{+\infty}e^{-kt}f(t)\,dt$ é $F(k)$. Por exemplo, para $\int_0^{+\infty}te^{-2t}\operatorname{sen}t\,dt$ usa $f(t)=t\operatorname{sen}t$:
$$F(s)=-\left(\frac{1}{s^2+1}\right)'=\frac{2s}{(s^2+1)^2}\;\Rightarrow\;F(2)=\frac{4}{25}$$
## Erros que custam pontos
- Fazer o deslocamento com o sinal trocado. $e^{-3t}$ corresponde a $s+3$.
- Esquecer o fator $a$ do seno: $\frac{1}{s^2+4}$ dá $\frac12\operatorname{sen}2t$.
- Usar $\mathcal{L}\{fg\}=F\cdot G$. É falso.
## Testa-te
? Transforma $t^2e^{3t}$.
= $\frac{2}{(s-3)^3}$.
? Inverte $\frac{1}{s(s+1)}$.
= $\frac1s-\frac1{s+1}$, logo $1-e^{-t}$.
? Inverte $\frac{s}{(s-2)^2}$.
= $\frac{1}{s-2}+\frac{2}{(s-2)^2}$, logo $e^{2t}(1+2t)$.`,
pvi: String.raw`
## O essencial
A transformada de Laplace transforma uma EDO com condições iniciais em $t=0$ numa equação algébrica em $Y(s)$. As condições iniciais entram logo, por isso não há constantes para determinar no fim.
## Passo a passo
1. Aplica $\mathcal{L}$ aos dois lados, com $\mathcal{L}\{y'\}=sY-y(0)$ e $\mathcal{L}\{y''\}=s^2Y-sy(0)-y'(0)$.
2. Substitui as condições iniciais.
3. Isola $Y(s)$. O coeficiente de $Y$ é o polinómio característico, o que serve para confirmar.
4. Decompõe em frações simples ou completa o quadrado.
5. Inverte e **verifica** $y(0)$ e $y'(0)$.
## Exemplo completo
$$y''+3y'+2y=e^{-t},\quad y(0)=0,\;y'(0)=1$$
Aplicando a transformada: $s^2Y-1+3sY+2Y=\frac{1}{s+1}$. Logo
$$(s+1)(s+2)Y=1+\frac1{s+1}=\frac{s+2}{s+1}\;\Rightarrow\;Y=\frac{1}{(s+1)^2}$$
Portanto $y(t)=te^{-t}$. Verificação: $y(0)=0$ e $y'(t)=(1-t)e^{-t}$, logo $y'(0)=1$.
## Frações simples, formas a usar
| Fator no denominador | Parcelas |
| $(s-a)$ | $\frac{A}{s-a}$ |
| $(s-a)^2$ | $\frac{A}{s-a}+\frac{B}{(s-a)^2}$ |
| $(s-a)^2+b^2$ | $\frac{A(s-a)+Bb}{(s-a)^2+b^2}$ |
A última forma já fica pronta para ler: $e^{at}(A\cos bt+B\operatorname{sen}bt)$.
## Erros que custam pontos
- Trocar $sy(0)$ com $y'(0)$ na segunda derivada.
- Simplificar tarde demais. Junta tudo do lado direito numa só fração antes de dividir, porque muitas vezes há fatores que cortam, como no exemplo.
- Condições iniciais fora de $t=0$. Nesse caso muda a variável, $u=t-t_0$.
## Testa-te
? Resolve $y'-y=0$, $y(0)=3$.
= $sY-3-Y=0$, $Y=\frac{3}{s-1}$, $y=3e^{t}$.
? Resolve $y''+4y=0$, $y(0)=1$, $y'(0)=2$.
= $Y=\frac{s+2}{s^2+4}$, logo $y=\cos2t+\operatorname{sen}2t$.
? Resolve $y''-y=1$, $y(0)=y'(0)=0$.
= $Y=\frac{1}{s(s-1)(s+1)}$, logo $y=-1+\frac{e^{t}+e^{-t}}{2}$.`
};

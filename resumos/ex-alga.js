// Exercícios originais. Formato em ex-calc.js.
EXERCICIOS.alga = {
det: [
{ n:1, q:String.raw`Calcula $\begin{vmatrix}1&2&0\\3&-1&2\\0&4&1\end{vmatrix}$.`, a:['-15'],
  d:['Usa Laplace pela 1.ª linha, que tem um zero.'],
  r:String.raw`$1\cdot(-1-8)-2\cdot(3-0)=-9-6=-15$.` },
{ n:2, q:String.raw`Calcula $\begin{vmatrix}1&1&0&2\\2&3&1&4\\0&1&2&1\\1&1&3&5\end{vmatrix}$.`, a:['0','-0'],
  d:[String.raw`Faz zeros na 1.ª coluna: $L_2-2L_1$ e $L_4-L_1$.`, 'Fica um determinante de ordem 3.'],
  r:String.raw`$$\begin{vmatrix}1&1&0&2\\0&1&1&0\\0&1&2&1\\0&0&3&3\end{vmatrix}=\begin{vmatrix}1&1&0\\1&2&1\\0&3&3\end{vmatrix}=1(6-3)-1(3-0)=0$$
A matriz não é invertível.` },
{ n:2, q:String.raw`$A$ e $B$ são $3\times3$, com $\det A=3$ e $\det B=-2$. Quanto vale $\det(2A^TB^{-1})$?`, a:['-12'],
  d:[String.raw`$\det(2M)=2^3\det M$.`],
  r:String.raw`$8\cdot3\cdot\left(-\frac12\right)=-12$.` },
{ n:3, q:String.raw`Seja $A=\begin{bmatrix}1&0&2\\0&1&1\\1&1&k\end{bmatrix}$. Para que $k$ é invertível? Para $k=4$, calcula a entrada $(1,3)$ de $A^{-1}$ com a adjunta.`, a:['-2'],
  d:[String.raw`$\det A=k-3$.`, String.raw`$(A^{-1})_{13}=\frac{C_{31}}{\det A}$. Atenção à ordem dos índices.`],
  r:String.raw`$\det A=1(k-1)+2(0-1)=k-3$, logo é invertível para $k\ne3$. Com $k=4$, $\det A=1$ e $C_{31}=(+1)\begin{vmatrix}0&2\\1&1\end{vmatrix}=-2$. A entrada é $-2$.` }],
esp: [
{ n:1, q:String.raw`Que dimensão tem o espaço nulo de $\begin{bmatrix}1&2&3&4\\2&4&6&8\end{bmatrix}$?`, a:['3'],
  d:['As linhas são proporcionais.'], r:String.raw`A característica é 1, logo $4-1=3$.` },
{ n:2, q:String.raw`Encontra bases dos espaços das linhas, das colunas e nulo de $A=\begin{bmatrix}1&1&2\\1&2&3\\2&3&5\end{bmatrix}$.`,
  d:[String.raw`Reduz até à forma escalonada reduzida.`, 'Para as colunas, volta à matriz original.'],
  r:String.raw`$A\to\begin{bmatrix}1&0&1\\0&1&1\\0&0&0\end{bmatrix}$. Linhas: $\{(1,0,1),(0,1,1)\}$. Colunas: $\{(1,1,2),(1,2,3)\}$. Nulo: $x_3$ livre, $\{(-1,-1,1)\}$.` },
{ n:3, q:String.raw`Em $\mathbb R^2$, $S=((1,1),(0,1))$ e $T=((1,2),(1,0))$. Calcula $M_{T\leftarrow S}$ e as coordenadas em $T$ do vetor com $[X]_S=(2,2)$.`,
  d:[String.raw`Escreve cada vetor de $S$ como $a(1,2)+b(1,0)$.`],
  r:String.raw`$(1,1)=\frac12(1,2)+\frac12(1,0)$ e $(0,1)=\frac12(1,2)-\frac12(1,0)$. Logo
$$M_{T\leftarrow S}=\frac12\begin{bmatrix}1&1\\1&-1\end{bmatrix},\qquad[X]_T=\begin{bmatrix}2\\0\end{bmatrix}$$
Confirma: $X=2(1,1)+2(0,1)=(2,4)=2(1,2)$.` }],
orto: [
{ n:1, q:String.raw`Para que $k$ são ortogonais $(1,k,2)$ e $(3,-1,k)$?`, a:['-3'],
  d:['O produto interno tem de ser zero.'], r:String.raw`$3-k+2k=0$, logo $k=-3$.` },
{ n:2, q:String.raw`Ortonormaliza $\{(1,2,2),(1,0,1)\}$.`,
  d:[String.raw`$\frac{v_2\cdot u_1}{u_1\cdot u_1}=\frac39$.`],
  r:String.raw`$u_1=(1,2,2)$ e $u_2=(1,0,1)-\frac13(1,2,2)=\left(\frac23,-\frac23,\frac13\right)$, que já tem norma 1. Normalizando $u_1$ (norma 3):
$$\left\{\tfrac13(1,2,2),\;\tfrac13(2,-2,1)\right\}$$` },
{ n:3, q:String.raw`$W=\langle(1,0,1,0),(0,1,1,0)\rangle$ e $X=(1,2,0,3)$. Calcula a projeção de $X$ em $W$ e a distância de $X$ a $W$.`,
  d:['A base dada não é ortogonal. Primeiro Gram-Schmidt.', String.raw`$u_2$ é proporcional a $(-1,2,1,0)$.`],
  r:String.raw`$u_1=(1,0,1,0)$, $u_2=(0,1,1,0)-\frac12u_1$, e uso $u_2=(-1,2,1,0)$. Então
$$\operatorname{proj}=\frac12(1,0,1,0)+\frac36(-1,2,1,0)=(0,1,1,0)$$
$X-\operatorname{proj}=(1,1,-1,3)$, e a distância é $\sqrt{12}=2\sqrt3$.` },
{ n:3, q:String.raw`Encontra uma base ortogonal de $W^\perp$, com $W=\langle(1,1,1,1)\rangle$ em $\mathbb R^4$.`,
  d:[String.raw`$W^\perp$ é o plano $x+y+z+w=0$, de dimensão 3.`, 'Podes escolher vetores já ortogonais em vez de aplicar Gram-Schmidt.'],
  r:String.raw`Por exemplo $\{(1,-1,0,0),(0,0,1,-1),(1,1,-1,-1)\}$. Todos têm soma zero e os produtos dois a dois dão 0.` }],
mq: [
{ n:2, q:String.raw`Ajusta uma reta $y=a+bx$ aos pontos $(0,0),(1,1),(2,1)$. Quanto vale $b$?`, a:['1/2','0.5'],
  d:[String.raw`Somas: $n=3$, $\sum x=3$, $\sum x^2=5$, $\sum y=2$, $\sum xy=3$.`],
  r:String.raw`$3a+3b=2$ e $3a+5b=3$, logo $b=\frac12$ e $a=\frac16$.` },
{ n:2, q:String.raw`Encontra a solução de mínimos quadrados de $\begin{bmatrix}1&0\\0&1\\1&1\end{bmatrix}X=\begin{bmatrix}1\\1\\0\end{bmatrix}$.`,
  d:[String.raw`$A^TA=\begin{bmatrix}2&1\\1&2\end{bmatrix}$ e $A^TB=\begin{bmatrix}1\\1\end{bmatrix}$.`],
  r:String.raw`$2x+y=1$ e $x+2y=1$, logo $\hat X=\left(\frac13,\frac13\right)$.` },
{ n:3, q:String.raw`Com $A=\begin{bmatrix}1&0\\0&1\\1&1\end{bmatrix}$, $B=\begin{bmatrix}1\\1\\0\end{bmatrix}$ e a solução de mínimos quadrados $\hat X=\left(\frac13,\frac13\right)$, calcula o erro $\|B-A\hat X\|$ e confirma que o resto é ortogonal às colunas.`,
  d:[String.raw`$A\hat X=\left(\frac13,\frac13,\frac23\right)$.`],
  r:String.raw`$B-A\hat X=\left(\frac23,\frac23,-\frac23\right)$, com norma $\frac{2}{\sqrt3}$. Produto com $(1,0,1)$: $\frac23-\frac23=0$. Com $(0,1,1)$: 0.` }],
val: [
{ n:1, q:String.raw`Os valores próprios de $\begin{bmatrix}4&1\\2&3\end{bmatrix}$ são dois. Qual é o maior?`, a:['5'],
  d:[String.raw`$\lambda^2-7\lambda+10=0$ (traço 7, determinante 10).`],
  r:String.raw`$\lambda=5$ e $\lambda=2$. O maior é 5.` },
{ n:2, q:String.raw`Diagonaliza $A=\begin{bmatrix}4&1\\2&3\end{bmatrix}$ e escreve $A^n$ na forma $PD^nP^{-1}$.`,
  d:[String.raw`Para 5: $-x+y=0$. Para 2: $2x+y=0$.`],
  r:String.raw`Vetores próprios $(1,1)$ e $(1,-2)$.
$$P=\begin{bmatrix}1&1\\1&-2\end{bmatrix},\;D=\begin{bmatrix}5&0\\0&2\end{bmatrix},\;P^{-1}=\frac13\begin{bmatrix}2&1\\1&-1\end{bmatrix},\;A^n=P\begin{bmatrix}5^n&0\\0&2^n\end{bmatrix}P^{-1}$$` },
{ n:3, q:String.raw`Para que valores de $a$ é diagonalizável $\begin{bmatrix}1&a\\0&1\end{bmatrix}$? E $\begin{bmatrix}1&a\\0&2\end{bmatrix}$?`,
  d:['Na primeira, o valor próprio 1 é duplo.'],
  r:String.raw`Na primeira só para $a=0$: caso contrário o espaço próprio tem dimensão 1. Na segunda para todo o $a$, porque os valores próprios 1 e 2 são distintos.` },
{ n:3, q:String.raw`Encontra $P$ ortogonal que diagonaliza $\begin{bmatrix}0&1&1\\1&0&1\\1&1&0\end{bmatrix}$.`,
  d:[String.raw`$A=J-I$, com $J$ a matriz de uns. Os valores próprios de $J$ são 3, 0, 0.`],
  r:String.raw`Valores próprios 2 (simples) e $-1$ (duplo). Para 2: $(1,1,1)$. Para $-1$: o plano $x+y+z=0$, com base ortogonal $(1,-1,0),(1,1,-2)$. As colunas de $P$ são $\frac{1}{\sqrt3}(1,1,1)$, $\frac1{\sqrt2}(1,-1,0)$ e $\frac1{\sqrt6}(1,1,-2)$, com $D=\operatorname{diag}(2,-1,-1)$.` }],
quad: [
{ n:1, q:String.raw`Escreve a matriz simétrica de $3x^2-4xy+z^2+2yz$. Qual é a entrada $(1,2)$?`, a:['-2'],
  d:['O coeficiente dos termos cruzados divide-se por dois.'],
  r:String.raw`$$\begin{bmatrix}3&-2&0\\-2&0&1\\0&1&1\end{bmatrix}$$` },
{ n:2, q:String.raw`Classifica a cónica $x^2+4xy+y^2=3$ e escreve a equação reduzida.`,
  d:[String.raw`Matriz $\begin{bmatrix}1&2\\2&1\end{bmatrix}$.`, String.raw`Valores próprios 3 e $-1$.`],
  r:String.raw`$3\hat x^2-\hat y^2=3$, ou seja $\hat x^2-\frac{\hat y^2}{3}=1$. É uma **hipérbole**, com eixo focal na direção $(1,1)$.` },
{ n:3, q:String.raw`Reduz e identifica $x^2+y^2-z^2-2x+4y+4=0$.`,
  d:['Não há termos cruzados. Completa já os quadrados.'],
  r:String.raw`$(x-1)^2-1+(y+2)^2-4-z^2+4=0$, logo $(x-1)^2+(y+2)^2-z^2=1$. É um **hiperboloide de uma folha** com centro $(1,-2,0)$.` },
{ n:3, q:String.raw`Para que valores de $k$ é definida positiva $\begin{bmatrix}1&1&0\\1&2&1\\0&1&k\end{bmatrix}$?`, a:['k>1','>1'],
  d:['Critério de Sylvester: os três menores principais de canto.'],
  r:String.raw`$\Delta_1=1$, $\Delta_2=1$ e $\Delta_3=1(2k-1)-1(k)=k-1$. É definida positiva se e só se $k>1$.` }],
apl: [
{ n:1, q:String.raw`$\phi(x,y,z)=(x+y,\,y+z)$. Que dimensão tem o núcleo?`, a:['1'],
  d:['Resolve o sistema homogéneo.'],
  r:String.raw`$x=-y$ e $z=-y$, logo $\ker\phi=\langle(-1,1,-1)\rangle$, de dimensão 1. Como $3-1=2$, é sobrejetiva.` },
{ n:2, q:String.raw`$\phi:\mathbb R^2\to\mathbb R^2$ é linear com $\phi(1,1)=(3,1)$ e $\phi(1,-1)=(1,1)$. Calcula $\phi(4,2)$.`,
  d:[String.raw`Escreve $(4,2)$ na base dada.`],
  r:String.raw`$(4,2)=3(1,1)+1(1,-1)$, logo $\phi(4,2)=3(3,1)+(1,1)=(10,4)$.` },
{ n:3, q:String.raw`Com $\phi(x,y)=(2x+y,\,x+2y)$, escreve a matriz na base $S=((1,1),(1,-1))$, na partida e na chegada.`,
  d:[String.raw`$\phi(1,1)=(3,3)$ e $\phi(1,-1)=(1,-1)$.`],
  r:String.raw`$(3,3)=3(1,1)+0(1,-1)$ e $(1,-1)=0(1,1)+1(1,-1)$. A matriz é $\begin{bmatrix}3&0\\0&1\end{bmatrix}$. $S$ é uma base de vetores próprios.` }]
};

// Resumos escritos para este site. Marcação: ver texto() em app.js.
RESUMOS.alga = {
det: String.raw`
## O essencial
O determinante só existe para matrizes quadradas e diz se a matriz é invertível: $A$ é invertível se e só se $\det A\neq0$.
**Laplace** pela linha $i$:
$$\det A=\sum_{j=1}^{n}a_{ij}(-1)^{i+j}\det M_{ij}$$
em que $M_{ij}$ se obtém tirando a linha $i$ e a coluna $j$. Escolhe a linha ou coluna com mais zeros.
## Propriedades que poupam contas
- Trocar duas linhas muda o sinal.
- Multiplicar uma linha por $k$ multiplica o determinante por $k$. Logo $\det(kA)=k^n\det A$.
- Somar a uma linha um múltiplo de outra **não altera** o determinante.
- $\det(AB)=\det A\det B$, $\;\det A^T=\det A$, $\;\det A^{-1}=\frac1{\det A}$.
- Numa matriz triangular é o produto da diagonal.
Para $4\times4$ o mais rápido é fazer zeros numa coluna por eliminação e depois Laplace por essa coluna.
## Exemplo
$$\begin{vmatrix}2&1&3\\0&-1&4\\1&2&0\end{vmatrix}=2(0-8)-1(0-4)+3(0+1)=-9$$
## Adjunta e inversa
A adjunta é a **transposta** da matriz dos complementos algébricos $C_{ij}=(-1)^{i+j}\det M_{ij}$, e
$$A^{-1}=\frac{1}{\det A}\operatorname{adj}A,\qquad A\,\operatorname{adj}A=(\det A)\,I$$
Se só pedirem a entrada $(i,j)$ da inversa, basta $\frac{C_{ji}}{\det A}$. Repara na troca dos índices.
## Regra de Cramer
Se $\det A\ne0$, a solução de $AX=B$ é $x_j=\frac{\det A_j}{\det A}$, em que $A_j$ tem a coluna $j$ trocada por $B$.
Em $2x+y=5$, $x-3y=-1$: $\det A=-7$, $\det A_1=-14$, $\det A_2=-7$, logo $x=2$ e $y=1$.
## Modelo de Leontief
$X=CX+D$, com $C$ a matriz de consumo e $D$ a procura externa. A produção é $X=(I-C)^{-1}D$.
Com $C=\begin{bmatrix}0{,}2&0{,}3\\0{,}4&0{,}1\end{bmatrix}$ e $D=\begin{bmatrix}60\\30\end{bmatrix}$, $\det(I-C)=0{,}6$ e $X=\begin{bmatrix}105\\80\end{bmatrix}$.
## Erros que custam pontos
- $\det(kA)=k\det A$ está errado. É $k^n$.
- $\det(A+B)=\det A+\det B$ está errado.
- Esquecer a transposta na adjunta.
- Usar Cramer quando $\det A=0$. Nesse caso discute o sistema por eliminação.
## Testa-te
? $A$ é $3\times3$ com $\det A=2$. Quanto vale $\det(2A^{-1})$?
= $2^3\cdot\frac12=4$.
? E $\det(\operatorname{adj}A)$?
= $(\det A)^{n-1}=4$.
? O que acontece ao determinante se uma linha for combinação das outras?
= É zero.`,
esp: String.raw`
## O essencial
Para uma matriz $A$ de tipo $m\times n$ com característica $r$:
| Espaço | Vive em | Dimensão | Base |
| Linhas $\mathcal{L}(A)$ | $\mathbb{R}^n$ | $r$ | Linhas não nulas da forma escalonada |
| Colunas $\mathcal{C}(A)$ | $\mathbb{R}^m$ | $r$ | Colunas de $A$ **original** nas posições dos pivôs |
| Nulo $\mathcal{N}(A)$ | $\mathbb{R}^n$ | $n-r$ | Soluções de $AX=0$, uma por variável livre |
## Exemplo
$$A=\begin{bmatrix}1&2&1\\2&4&3\\3&6&4\end{bmatrix}\to\begin{bmatrix}1&2&0\\0&0&1\\0&0&0\end{bmatrix}$$
- Linhas: base $\{(1,2,0),(0,0,1)\}$.
- Colunas: pivôs nas colunas 1 e 3, base $\{(1,2,3),(1,3,4)\}$.
- Nulo: $x_2$ é livre, base $\{(-2,1,0)\}$.
Confirma: $2+1=3=n$.
## Coordenadas e mudança de base
As coordenadas de $X$ na base $B=(b_1,\dots,b_n)$ são os escalares $a_i$ com $X=a_1b_1+\dots+a_nb_n$. Escrevem-se $[X]_B$.
A matriz de mudança de $S$ para $T$ tem nas colunas os vetores de $S$ escritos em $T$:
$$M_{T\leftarrow S}=\big[\,[s_1]_T\;\cdots\;[s_n]_T\,\big],\qquad [X]_T=M_{T\leftarrow S}[X]_S$$
Para a calcular, reduz $[\,T\mid S\,]$ até $[\,I\mid M_{T\leftarrow S}\,]$. A mudança inversa é $M^{-1}$.
## Exemplo de coordenadas
$B=((1,1),(1,-1))$ e $X=(3,1)$. De $a+b=3$ e $a-b=1$ vem $[X]_B=(2,1)$.
## Erros que custam pontos
- Tirar a base do espaço das colunas da matriz reduzida em vez da original.
- Trocar a ordem $S\to T$ com $T\to S$. Testa com um vetor da base.
- Dar a base do nulo sem um vetor por cada variável livre.
## Testa-te
? Uma matriz $4\times6$ tem característica 3. Que dimensão tem o espaço nulo?
= $6-3=3$.
? $B$ pertence ao espaço das colunas de $A$. O que sabes de $AX=B$?
= É possível.
? A matriz de mudança de base pode ter determinante zero?
= Não, é sempre invertível.`,
orto: String.raw`
## O essencial
Este tema valeu 6,5 em 20 no teste de 2025/26. É o que rende mais.
$$X\cdot Y=\sum x_iy_i,\qquad \|X\|=\sqrt{X\cdot X},\qquad \cos\theta=\frac{X\cdot Y}{\|X\|\,\|Y\|}$$
- $X\perp Y$ quando $X\cdot Y=0$.
- Cauchy-Schwarz: $|X\cdot Y|\le\|X\|\|Y\|$.
- Uma base é **ortonormada** se os vetores são ortogonais dois a dois e têm norma 1.
- $Q$ é ortogonal se $Q^TQ=I$. Então $Q^{-1}=Q^T$ e $\det Q=\pm1$.
## Coordenadas numa base ortonormada
Não é preciso resolver sistema: $X=(X\cdot u_1)u_1+\dots+(X\cdot u_n)u_n$.
## Gram-Schmidt
$$u_1=v_1,\qquad u_k=v_k-\sum_{i<k}\frac{v_k\cdot u_i}{u_i\cdot u_i}\,u_i$$
No fim divide cada um pela norma. Podes multiplicar cada $u_k$ por um escalar para tirar frações, porque continua ortogonal.
## Projeção num subespaço
Com $\{u_1,\dots,u_k\}$ base **ortogonal** de $W$:
$$\operatorname{proj}_WX=\sum_{i}\frac{X\cdot u_i}{u_i\cdot u_i}u_i$$
O vetor $X-\operatorname{proj}_WX$ está em $W^\perp$ e a distância de $X$ a $W$ é a sua norma.
## Exemplo completo
$W=\langle(1,1,0),(1,0,1)\rangle$, $X=(1,2,3)$.
1. $u_1=(1,1,0)$.
2. $u_2=(1,0,1)-\frac12(1,1,0)=\left(\frac12,-\frac12,1\right)$. Uso $u_2=(1,-1,2)$.
3. $\operatorname{proj}=\frac32(1,1,0)+\frac56(1,-1,2)=\left(\frac73,\frac23,\frac53\right)$.
4. $X-\operatorname{proj}=\left(-\frac43,\frac43,\frac43\right)$, e a distância é $\frac{4}{\sqrt3}$.
Confirma que o resto é ortogonal a $u_1$ e $u_2$: ambos os produtos dão 0.
## Complemento ortogonal
$W^\perp$ é o conjunto dos vetores ortogonais a todos os de $W$. Se $W$ é gerado pelas linhas de $A$, então $W^\perp=\mathcal{N}(A)$, e $\dim W+\dim W^\perp=n$.
## Erros que custam pontos
- Projetar com uma base que **não é ortogonal**. A fórmula deixa de valer.
- Em Gram-Schmidt, usar $v_i$ em vez de $u_i$ nas projeções.
- Esquecer de normalizar quando pedem base ortonormada.
## Testa-te
? Qual é o ângulo entre $(1,0,1)$ e $(1,1,0)$?
= $\cos\theta=\frac12$, logo $60^\circ$.
? Verdadeiro ou falso: um conjunto ortogonal de vetores não nulos é linearmente independente.
= Verdadeiro.
? $W$ é um plano em $\mathbb{R}^4$ que passa na origem. Que dimensão tem $W^\perp$?
= 2.`,
mq: String.raw`
## O essencial
Quando $AX=B$ é impossível, procura-se o $\hat X$ que torna $\|B-A\hat X\|$ mínima. Isso acontece quando $A\hat X$ é a projeção de $B$ no espaço das colunas de $A$, o que dá as **equações normais**:
$$A^TA\,\hat X=A^TB$$
Se as colunas de $A$ são linearmente independentes, $A^TA$ é invertível e a solução é única.
## Ajustar uma reta
Para $y=a+bx$ com os pontos $(x_i,y_i)$:
$$A=\begin{bmatrix}1&x_1\\\vdots&\vdots\\1&x_n\end{bmatrix},\quad A^TA=\begin{bmatrix}n&\sum x_i\\\sum x_i&\sum x_i^2\end{bmatrix},\quad A^TB=\begin{bmatrix}\sum y_i\\\sum x_iy_i\end{bmatrix}$$
Para uma parábola $y=a+bx+cx^2$, junta uma coluna com os $x_i^2$.
## Exemplo
Pontos $(0,1),(1,2),(2,2),(3,4)$. Somas: $n=4$, $\sum x=6$, $\sum x^2=14$, $\sum y=9$, $\sum xy=18$.
$$\begin{bmatrix}4&6\\6&14\end{bmatrix}\begin{bmatrix}a\\b\end{bmatrix}=\begin{bmatrix}9\\18\end{bmatrix}\;\Rightarrow\;a=0{,}9,\;b=0{,}9$$
A reta é $y=0{,}9+0{,}9x$.
## Erros que custam pontos
- Esquecer a coluna de uns.
- Trocar a ordem das colunas e depois trocar $a$ com $b$.
- Dizer que $\hat X$ é solução de $AX=B$. Só é se o sistema for possível.
## Testa-te
? O que sabes do vetor $B-A\hat X$?
= É ortogonal a todas as colunas de $A$.
? Que valor prevê a reta do exemplo para $x=4$?
= $0{,}9+3{,}6=4{,}5$.`,
val: String.raw`
## O essencial
$\lambda$ é valor próprio de $A$ se existe $X\ne0$ com $AX=\lambda X$.
1. Resolve $\det(A-\lambda I)=0$. O grau é $n$.
2. Para cada $\lambda$, resolve $(A-\lambda I)X=0$. As soluções não nulas são os vetores próprios.
Para confirmar: a soma dos valores próprios é o traço e o produto é o determinante.
## Diagonalizar
$A$ é diagonalizável se e só se tem $n$ vetores próprios linearmente independentes. Então
$$P^{-1}AP=D,\qquad A^k=PD^kP^{-1}$$
com os vetores próprios nas colunas de $P$ e os valores próprios em $D$, **pela mesma ordem**.
- $n$ valores próprios distintos garantem que é diagonalizável.
- Com repetidos, compara: para cada $\lambda$, a dimensão do espaço próprio tem de ser igual à multiplicidade algébrica.
## Matrizes simétricas
São sempre diagonalizáveis com $P$ **ortogonal**: $P^TAP=D$. Vetores próprios de valores próprios diferentes são logo ortogonais. Dentro do mesmo espaço próprio, aplica Gram-Schmidt. No fim normaliza.
## Exemplo
$$A=\begin{bmatrix}2&1&1\\1&2&1\\1&1&2\end{bmatrix}$$
Valores próprios: 4 (simples) e 1 (duplo). Para 4: $(1,1,1)$. Para 1: o plano $x+y+z=0$, com base ortogonal $(1,-1,0)$ e $(1,1,-2)$.
$$P=\begin{bmatrix}\frac1{\sqrt3}&\frac1{\sqrt2}&\frac1{\sqrt6}\\\frac1{\sqrt3}&-\frac1{\sqrt2}&\frac1{\sqrt6}\\\frac1{\sqrt3}&0&-\frac2{\sqrt6}\end{bmatrix},\quad D=\operatorname{diag}(4,1,1)$$
Confirma: traço $6=4+1+1$.
## Erros que custam pontos
- Dar $X=0$ como vetor próprio.
- Trocar a ordem entre $P$ e $D$.
- Concluir que não é diagonalizável só porque há valores próprios repetidos.
## Testa-te
? $A$ tem valor próprio 0. É invertível?
= Não, porque $\det A=0$.
? $\lambda=3$ é valor próprio de $A$. Diz um de $A^2$ e um de $A^{-1}$.
= 9 e $\frac13$.
? $\begin{bmatrix}1&1\\0&1\end{bmatrix}$ é diagonalizável?
= Não. O valor próprio 1 é duplo e o espaço próprio tem dimensão 1.`,
quad: String.raw`
## O essencial
Uma cónica ou quádrica escreve-se $X^TAX+BX+\mu=0$, com $A$ **simétrica**. O coeficiente de $xy$ divide-se ao meio pelas duas posições. O formulário das quádricas é dado, por isso o trabalho é chegar à equação reduzida.
## Redução, passo a passo
1. Escreve $A$, $B$ e $\mu$.
2. Diagonaliza: $P$ ortogonal com $\det P=1$ e $P^TAP=D$.
3. Faz $X=P\hat X$. Os termos cruzados desaparecem: $\hat X^TD\hat X+(BP)\hat X+\mu=0$.
4. Completa os quadrados. Isso é uma translação.
5. Compara com o formulário e identifica.
## Cónicas, pelos sinais dos valores próprios
| $\lambda_1,\lambda_2$ | Tipo (caso não degenerado) |
| Mesmo sinal | Elipse |
| Sinais contrários | Hipérbole |
| Um é zero | Parábola |
## Quádricas mais comuns
| Equação reduzida | Nome |
| $\frac{x^2}{a^2}+\frac{y^2}{b^2}+\frac{z^2}{c^2}=1$ | Elipsoide |
| $\frac{x^2}{a^2}+\frac{y^2}{b^2}-\frac{z^2}{c^2}=1$ | Hiperboloide de uma folha |
| $\frac{x^2}{a^2}+\frac{y^2}{b^2}-\frac{z^2}{c^2}=-1$ | Hiperboloide de duas folhas |
| $\frac{x^2}{a^2}+\frac{y^2}{b^2}-\frac{z^2}{c^2}=0$ | Cone |
| $z=\frac{x^2}{a^2}+\frac{y^2}{b^2}$ | Paraboloide elíptico |
| $z=\frac{x^2}{a^2}-\frac{y^2}{b^2}$ | Paraboloide hiperbólico |
Se falta uma variável, é um cilindro sobre a cónica que ficou.
## Exemplo
$2x^2+2xy+2y^2=3$. A matriz é $\begin{bmatrix}2&1\\1&2\end{bmatrix}$, com valores próprios 3 e 1. Fica $3\hat x^2+\hat y^2=3$, ou seja
$$\hat x^2+\frac{\hat y^2}{3}=1$$
É uma elipse, com eixos nas direções $(1,1)$ e $(-1,1)$.
## Sylvester
- **Lei da inércia:** o número de valores próprios positivos, negativos e nulos não depende da mudança de variável usada para diagonalizar a forma quadrática.
- **Critério:** $A$ simétrica é definida positiva se e só se todos os menores principais de canto são positivos, $\Delta_1>0,\Delta_2>0,\dots,\Delta_n>0$. É definida negativa se os sinais alternam a começar em negativo.
## Erros que custam pontos
- Pôr o coeficiente inteiro de $xy$ em $a_{12}$. É metade.
- Transformar $X^TAX$ e esquecer a parte linear $BP$.
- Completar o quadrado sem pôr primeiro o coeficiente em evidência.
## Testa-te
? Que cónica é $x^2-4x+y^2+3=0$?
= $(x-2)^2+y^2=1$, circunferência de centro $(2,0)$ e raio 1.
? Os valores próprios de uma quádrica são 2, 1 e $-3$ e o termo independente à direita é 1. O que é?
= Hiperboloide de uma folha.
? $\begin{bmatrix}2&1\\1&2\end{bmatrix}$ é definida positiva?
= Sim: $\Delta_1=2$ e $\Delta_2=3$.`,
apl: String.raw`
## O essencial
$\phi:\mathcal V\to\mathcal W$ é linear se $\phi(X+Y)=\phi(X)+\phi(Y)$ e $\phi(\alpha X)=\alpha\phi(X)$. Consequência útil: $\phi(0)=0$. Se isto falhar, não é linear.
Uma aplicação linear fica determinada pelas imagens de uma base.
## Matriz da aplicação
Com $S=(s_1,\dots,s_n)$ base da partida e $T$ base da chegada:
$$M(\phi;S,T)=\big[\,[\phi(s_1)]_T\;\cdots\;[\phi(s_n)]_T\,\big],\qquad [\phi(X)]_T=M\,[X]_S$$
1. Calcula a imagem de cada vetor de $S$.
2. Escreve cada imagem em coordenadas de $T$.
3. Põe essas coordenadas em **colunas**.
## Núcleo e imagem
- $\ker\phi=\{X:\phi(X)=0\}$, que se obtém do espaço nulo da matriz.
- $\operatorname{im}\phi$ é gerada pelas imagens da base e obtém-se do espaço das colunas.
- $\dim\ker\phi+\dim\operatorname{im}\phi=\dim\mathcal V$.
- Injetiva se $\ker\phi=\{0\}$. Sobrejetiva se $\operatorname{im}\phi=\mathcal W$.
## Exemplo
$\phi(x,y)=(x+y,\,x-y,\,2y)$, de $\mathbb{R}^2$ em $\mathbb{R}^3$. Nas bases canónicas:
$$\begin{bmatrix}1&1\\1&-1\\0&2\end{bmatrix}$$
A característica é 2, logo o núcleo é $\{0\}$ e $\phi$ é injetiva. Não é sobrejetiva porque a imagem tem dimensão $2<3$.
Com $S=((1,1),(1,0))$ na partida: $\phi(1,1)=(2,0,2)$ e $\phi(1,0)=(1,1,0)$, e são estas as colunas.
## Mudança de base num endomorfismo
Se $A$ é a matriz de $\phi$ na base $S$ e $B$ na base $T$, então $B=M^{-1}AM$, com $M=M_{S\leftarrow T}$. As duas são **semelhantes**: têm o mesmo determinante, traço e valores próprios.
## Erros que custam pontos
- Pôr as imagens em linhas em vez de colunas.
- Esquecer de passar as imagens para a base $T$.
- Usar a dimensão do espaço de chegada no teorema das dimensões. É a da partida.
## Testa-te
? $\phi(x,y)=(x+1,y)$ é linear?
= Não, $\phi(0,0)=(1,0)\neq(0,0)$.
? $\phi:\mathbb{R}^5\to\mathbb{R}^3$ é sobrejetiva. Que dimensão tem o núcleo?
= $5-3=2$.
? Pode haver $\phi:\mathbb{R}^4\to\mathbb{R}^3$ injetiva?
= Não, o núcleo tem dimensão pelo menos 1.`
};

// Simulacros originais. q com o/c: escolha múltipla; com t: Python com testes; sem nada: desenvolvimento, cotado por quem faz. p: cotação. neg: desconto por errada.
const Q = (p, q, o, c, r) => ({ p, q, o, c, r }), W = (p, q, r, x) => ({ p, q, r, ...x }), X = String.raw;
const SIMS = {
algasim:{ uc:'alga', name:'Simulacro de ALGA', min:105, tot:20, nota:'7 de escolha múltipla e 4 de desenvolvimento. Sem calculadora.', qs:[
Q(1, X`$A$ é $3\times3$ com $\det A=2$. Quanto vale $\det(2A^{-1})$?`, ['1','4','8','16'], 1, X`$2^3\cdot\frac12=4$.`),
Q(1, X`Qual é o cosseno do ângulo entre $(1,1,0)$ e $(1,0,1)$?`, ['$0$',X`$\frac{1}{\sqrt2}$`,X`$\frac12$`,'$1$'], 2, X`$\frac{1}{\sqrt2\sqrt2}=\frac12$.`),
Q(1, X`Sobre $A=\begin{bmatrix}2&1\\0&2\end{bmatrix}$, o que é verdade?`, ['Tem dois valores próprios diferentes','É diagonalizável','Não é invertível','Não é diagonalizável'], 3, X`O 2 é valor próprio duplo e $\mathcal N(A-2I)$ só tem dimensão 1.`),
Q(1, X`A forma $Q(x,y)=x^2+2xy+3y^2$ é:`, ['Definida positiva','Definida negativa','Indefinida','Semidefinida positiva, mas não definida'], 0, X`A matriz é $\begin{bmatrix}1&1\\1&3\end{bmatrix}$, com menores principais $1$ e $2$.`),
Q(1, X`Seja $\phi(x,y)=(x+y,\,x+y,\,0)$. O que é verdade?`, ['É injetiva','A imagem tem dimensão 2','O núcleo tem dimensão 1','É sobrejetiva'], 2, X`$\mathcal N=\langle(1,-1)\rangle$ e a imagem é $\langle(1,1,0)\rangle$.`),
Q(1, X`Qual é a área do paralelogramo de lados $(1,0,1)$ e $(0,1,1)$?`, ['$1$',X`$\sqrt3$`,'$3$',X`$\frac{\sqrt3}{2}$`], 1, X`O produto externo é $(-1,-1,1)$, de norma $\sqrt3$.`),
Q(1, X`Uma matriz $4\times6$ tem característica 3. Que dimensão tem o espaço nulo?`, ['1','2','3','6'], 2, X`$6-3=3$.`),
W(3, X`Seja $A=\begin{bmatrix}1&1&1\\1&2&k\\2&1&1\end{bmatrix}$.
**a)** (1) Para que valores de $k$ é $A$ invertível?
**b)** (2) Com $k=-1$, usa a regra de Cramer para calcular **só** $y$ no sistema $AX=(6,2,7)^T$.`, X`**a)** $\det A=(2-k)-(1-2k)+(1-4)=k-2$. É invertível para $k\ne2$.
**b)** $\det A=-3$. Trocando a 2.ª coluna, $\begin{vmatrix}1&6&1\\1&2&-1\\2&7&1\end{vmatrix}=-6$, logo $y=\frac{-6}{-3}=2$.
**Cotação:** 0,5 pelo determinante e 0,5 pela condição; 1 pela matriz trocada e 1 pelo valor.`),
W(3.5, X`Seja $W=\langle(1,1,0),(0,1,1)\rangle$ e $X=(3,0,0)$.
**a)** (1,5) Encontra uma base ortonormada de $W$.
**b)** (1,5) Calcula a projeção de $X$ em $W$.
**c)** (0,5) Calcula a distância de $X$ a $W$.`, X`**a)** $(0,1,1)-\frac12(1,1,0)=\frac12(-1,1,2)$. Base: $\frac1{\sqrt2}(1,1,0)$ e $\frac1{\sqrt6}(-1,1,2)$.
**b)** $\frac32(1,1,0)-\frac12(-1,1,2)=(2,1,-1)$.
**c)** $\|(1,-1,1)\|=\sqrt3$.`),
W(4, X`Considera a cónica $5x^2+4xy+2y^2=6$.
**a)** (1) Escreve a matriz da forma quadrática e calcula os valores próprios.
**b)** (1,5) Encontra a matriz ortogonal da mudança de variável.
**c)** (1,5) Escreve a equação reduzida e identifica a cónica.`, X`**a)** $A=\begin{bmatrix}5&2\\2&2\end{bmatrix}$, com $\lambda^2-7\lambda+6=0$, logo $1$ e $6$.
**b)** Para $6$: $(2,1)$. Para $1$: $(-1,2)$. $P=\frac1{\sqrt5}\begin{bmatrix}2&-1\\1&2\end{bmatrix}$, com $\det P=1$.
**c)** $6x'^2+y'^2=6$, ou seja, $x'^2+\frac{y'^2}{6}=1$: uma **elipse**.`),
W(2.5, X`**a)** (1,25) Mostra que, se $A$ é simétrica e invertível, então $A^{-1}$ é simétrica.
**b)** (1,25) Mostra que, se $\lambda$ é valor próprio de $A$, então $\lambda+3$ é valor próprio de $A+3I$.`, X`**a)** $(A^{-1})^T=(A^T)^{-1}=A^{-1}$, porque $A^T=A$.
**b)** Seja $AX=\lambda X$ com $X\ne0$. Então $(A+3I)X=\lambda X+3X=(\lambda+3)X$, com $X\neq0$.
**Cotação:** metade por escreveres bem a hipótese.`)] },

calcsim:{ uc:'calc', name:'Simulacro de Cálculo', min:120, tot:200, neg:3, nota:'6 de escolha múltipla e 6 de desenvolvimento, em 200 pontos. Cada errada na escolha múltipla desconta 3.', qs:[
Q(10, 'Qual destes integrais converge?', [X`$\int_1^{+\infty}\frac{dx}{\sqrt x}$`,X`$\int_1^{+\infty}\frac{x}{x^2+1}\,dx$`,X`$\int_1^{+\infty}\frac{dx}{x\sqrt x+1}$`,X`$\int_0^1\frac{dx}{x^2}$`], 2, X`Comporta-se como $\frac1{x^{3/2}}$, com $\frac32>1$.`),
Q(10, X`$\mathcal L\{te^{2t}+3\}(s)$ é:`, [X`$\frac{1}{(s-2)^2}+\frac3s$`,X`$\frac{1}{(s+2)^2}+\frac3s$`,X`$\frac{1}{s^2(s-2)}+3$`,X`$\frac{2}{(s-2)^2}+\frac3s$`], 0, X`Deslocamento de $\frac1{s^2}$ para $s-2$.`),
Q(10, X`Quanto vale $\int_0^{+\infty}e^{-2t}\operatorname{sen}t\,dt$?`, ['$1$',X`$\frac12$`,X`$\frac25$`,X`$\frac15$`], 3, X`É $\mathcal L\{\operatorname{sen}t\}(2)=\frac{1}{4+1}$.`),
Q(10, X`$\mathcal L^{-1}\left\{\frac{s}{s^2+2s+5}\right\}$ é:`, [X`$e^{-t}\cos2t$`,X`$e^{-t}\left(\cos2t-\frac12\operatorname{sen}2t\right)$`,X`$e^{t}\left(\cos2t+\frac12\operatorname{sen}2t\right)$`,X`$\cos2t-e^{-t}$`], 1, X`$\frac{(s+1)-1}{(s+1)^2+4}$.`),
Q(10, X`Um fator integrante de $y'+\frac2xy=x$, com $x>0$, é:`, ['$2x$','$e^{2x}$','$x^2$',X`$\frac1{x^2}$`], 2, X`$e^{\int 2/x}=e^{2\ln x}=x^2$.`),
Q(10, X`A solução de $y'=y\cos x$ com $y(0)=2$ é:`, [X`$2e^{\operatorname{sen}x}$`,X`$e^{\operatorname{sen}x}+1$`,X`$2+\operatorname{sen}x$`,X`$2e^{\cos x}$`], 0, X`$\ln|y|=\operatorname{sen}x+C$ e $y(0)=2$.`),
W(20, X`Estuda a natureza de $\int_1^{+\infty}\frac{dx}{x^2+x}$ e, se convergir, calcula o valor.`, X`$\frac1{x^2+x}=\frac1x-\frac1{x+1}$. $\lim_{b\to+\infty}\left[\ln\frac{x}{x+1}\right]_1^b=0-\ln\frac12=\ln2$. Converge.`),
W(20, X`Mostra que $\int_1^{+\infty}\frac{\operatorname{sen}(2x)}{x^3+1}\,dx$ é absolutamente convergente.`, X`$0\le\left|\frac{\operatorname{sen}(2x)}{x^3+1}\right|\le\frac1{x^3}$ para $x\ge1$. Como $\int_1^{+\infty}\frac{dx}{x^3}$ converge ($p=3>1$), pelo critério de comparação o integral do módulo converge.`),
W(25, X`Resolve $y'=\frac{x^2+y^2}{xy}$, com $x>0$ e $y(1)=2$.`, X`É homogénea. Com $y=zx$: $z+xz'=\frac1z+z$, logo $z\,dz=\frac{dx}x$ e $z^2=2\ln x+C$. Assim $y^2=x^2(2\ln x+C)$, e $y(1)=2$ dá $C=4$: $y=x\sqrt{2\ln x+4}$.`),
W(25, X`Resolve $y'+y=e^{x}y^2$.`, X`É de Bernoulli com $\alpha=2$. Com $z=y^{-1}$: $z'-z=-e^x$. Fator $e^{-x}$: $(ze^{-x})'=-1$, logo $z=(C-x)e^{x}$ e $y=\frac{e^{-x}}{C-x}$. Também $y=0$ é solução.`),
W(25, X`Encontra a solução geral de $y''-3y'+2y=e^{x}$.`, X`$r=1$ e $r=2$. Como $1$ é raiz simples, $y_p=Axe^{x}$. Substituindo, $-A=1$, logo $y=C_1e^{x}+C_2e^{2x}-xe^{x}$.`),
W(25, X`Usa a transformada de Laplace para resolver $y''+2y'+y=e^{-t}$, $y(0)=1$, $y'(0)=0$.`, X`$(s+1)^2Y=s+2+\frac1{s+1}$, logo $Y=\frac1{s+1}+\frac1{(s+1)^2}+\frac1{(s+1)^3}$ e $y=e^{-t}\left(1+t+\frac{t^2}2\right)$. Confirma: $y(0)=1$ e $y'(0)=0$.`)] },

fpsim:{ uc:'fp', name:'Simulacro do exame prático de FP', min:120, tot:20, nota:'4 problemas em Python, corrigidos por testes automáticos.', qs:[
W(5, X`Escreve ‹total(tempos)›, que recebe uma lista de durações no formato ‹"h:mm"› e devolve a soma no mesmo formato. ‹total(["1:50", "0:25"])› devolve ‹"2:15"›. Uma lista vazia devolve ‹"0:00"›.`, X`~~~
def total(tempos):
    m = 0
    for t in tempos:
        h, mm = t.split(":")
        m += int(h) * 60 + int(mm)
    return f"{m // 60}:{m % 60:02}"
~~~`, { t:[['total(["1:50", "0:25"])','"2:15"'],['total([])','"0:00"'],['total(["23:59", "0:06"])','"24:05"'],['total(["0:07"])','"0:07"']] }),
W(5, X`O ficheiro ‹pauta.txt› tem linhas ‹número;nome;nota›, sem cabeçalho. Algumas têm ‹faltou› na nota. Escreve ‹aprovados(fnome)›, que devolve uma lista de tuplos ‹(nome, nota)› com nota de pelo menos 9.5, da maior para a menor e, em empate, por nome.`, X`~~~
def aprovados(fnome):
    l = []
    with open(fnome, encoding="utf-8") as f:
        for linha in f:
            try:
                _, nome, nota = linha.strip().split(";")
                nota = float(nota)
            except ValueError:
                continue
            if nota >= 9.5:
                l.append((nome, nota))
    return sorted(l, key=lambda p: (-p[1], p[0]))
~~~`, { f:{ 'pauta.txt':'101;Rui;12.5\n102;Eva;faltou\n103;Ana;17\n104;Leo;9.4\n105;Bia;12.5\n\n', 'v.txt':'1;Ivo;3\n' }, t:[["aprovados('pauta.txt')","[('Ana', 17.0), ('Bia', 12.5), ('Rui', 12.5)]"],["aprovados('v.txt')",'[]']] }),
W(5, X`‹inscritos› é um dicionário ‹{aluno: conjunto de cadeiras}›. Escreve ‹partilhadas(inscritos)›, que devolve ‹{cadeira: [alunos]}› só com as cadeiras que têm **pelo menos dois** alunos, com os nomes por ordem alfabética.`, X`~~~
def partilhadas(inscritos):
    d = {}
    for aluno, cadeiras in inscritos.items():
        for c in cadeiras:
            d.setdefault(c, []).append(aluno)
    return {c: sorted(l) for c, l in d.items() if len(l) > 1}
~~~`, { t:[["partilhadas({'Rui': {'FP','AC'}, 'Ana': {'FP'}, 'Eva': {'AC','IEI'}})","{'FP': ['Ana','Rui'], 'AC': ['Eva','Rui']}"],["partilhadas({'Rui': {'FP'}})",'{}'],['partilhadas({})','{}']] }),
W(5, X`Escreve a função **recursiva** ‹achata(l)›, que recebe uma lista que pode ter listas lá dentro, a qualquer profundidade, e devolve uma só lista. ‹achata([1, [2, [3]], []])› devolve ‹[1, 2, 3]›.`, X`~~~
def achata(l):
    r = []
    for x in l:
        if isinstance(x, list):
            r += achata(x)
        else:
            r.append(x)
    return r
~~~`, { t:[['achata([1, [2, [3]], []])','[1, 2, 3]'],['achata([])','[]'],['achata([[[["a"]]], "b"])','["a", "b"]'],['achata([1, 2])','[1, 2]']] })] },

actp:{ uc:'ac', name:'Simulacro de AC, parte TP', min:75, tot:20, nota:'4 perguntas, com a estrutura do teste-modelo TP2.', qs:[
W(4, X`Codifica em hexadecimal:
**a)** (2) ‹lw $t1, 12($s0)›
**b)** (2) ‹beq $t0, $zero, L›, que está em ‹0x00400010›, com ‹L› em ‹0x00400004›.`, X`**a)** op 100011, rs 16, rt 9, imediato 12: ‹0x8E09000C›.
**b)** $(\text{0x04}-\text{0x14})/4=-4$. op 000100, rs 8, rt 0, imediato ‹FFFC›: ‹0x1100FFFC›.`),
W(8, X`Considera o datapath single-cycle.
**a)** (3) Escreve RegDst, ALUSrc, MemtoReg, RegWrite, MemRead, MemWrite, Branch e ALUOp para ‹lw› e para ‹beq›.
**b)** (2) Com memórias de 200 ps, banco de registos de 100 ps e ALU de 150 ps, qual é o período mínimo? Que instrução o fixa?
**c)** (3) O que mudas para acrescentar ‹jal›?`, X`**a)** ‹lw›: 0, 1, 1, 1, 1, 0, 0, 00. ‹beq›: x, 0, x, 0, 0, 0, 1, 01.
**b)** ‹lw›: $200+100+150+200+100=750$ ps.
**c)** Escrever $PC+4$ em ‹$ra›: o mux de RegDst passa a ter a entrada 31 e o de MemtoReg a entrada $PC+4$. RegWrite=1 e Jump=1, com o mesmo destino do ‹j›.`),
W(5, X`Considera o datapath multicycle.
**a)** (3) Descreve os estados de ‹sw $t0, 8($s0)›, com a transferência feita em cada um.
**b)** (2) Um programa tem 25% ‹lw›, 10% ‹sw›, 45% tipo R, 15% ‹beq› e 5% ‹j›. Qual é o CPI?`, X`**a)** Fetch: $IR=M[PC]$, $PC=PC+4$. Decode: $A=R[rs]$, $B=R[rt]$, $ALUOut=PC+(imm\ll2)$. MemAdr: $ALUOut=A+8$. MemWrite: $M[ALUOut]=B$. São 4 ciclos.
**b)** $1{,}25+0{,}4+1{,}8+0{,}45+0{,}15=4{,}05$.`),
W(3, X`Escreve em Assembly ‹int positivos(int *a, int n)›, que conta os elementos maiores do que zero.`, X`~~~
positivos:
    li    $v0, 0
p1: blez  $a1, pfim
    lw    $t0, 0($a0)
    blez  $t0, p2
    addiu $v0, $v0, 1
p2: addiu $a0, $a0, 4
    addiu $a1, $a1, -1
    j     p1
pfim:
    jr    $ra
~~~`)] },

acp:{ uc:'ac', name:'Simulacro de AC, parte prática', min:55, tot:20, nota:'3 perguntas, com a estrutura do teste-modelo P2.', qs:[
W(5, X`Traduz para Assembly:
~~~
int soma_impares(int *a, int n) {
    int s = 0;
    for (int i = 0; i < n; i++)
        if (a[i] % 2 != 0) s += a[i];
    return s;
}
~~~`, X`~~~
soma_impares:
    li    $v0, 0
    li    $t0, 0
s1: bge   $t0, $a1, sfim
    sll   $t1, $t0, 2
    addu  $t1, $a0, $t1
    lw    $t2, 0($t1)
    andi  $t3, $t2, 1
    beq   $t3, $zero, s2
    addu  $v0, $v0, $t2
s2: addiu $t0, $t0, 1
    j     s1
sfim:
    jr    $ra
~~~
**Cotação:** 1,5 pelo ciclo, 1,5 pelo endereço, 1 pela condição, 1 pela soma e retorno.`),
W(10, X`‹int e_digito(char c)› devolve 1 se ‹c› for um algarismo e 0 se não for.
**a)** (3) Escreve ‹e_digito›.
**b)** (7) Escreve ‹int digitos(char *s)›, que conta os algarismos de uma string **a chamar** ‹e_digito›. Respeita a convenção de registos.`, X`~~~
e_digito:
    li    $v0, 0
    blt   $a0, 48, efim
    bgt   $a0, 57, efim
    li    $v0, 1
efim:
    jr    $ra

digitos:
    addiu $sp, $sp, -12
    sw    $ra, 0($sp)
    sw    $s0, 4($sp)
    sw    $s1, 8($sp)
    move  $s0, $a0
    li    $s1, 0
d1: lb    $a0, 0($s0)
    beq   $a0, $zero, dfim
    jal   e_digito
    addu  $s1, $s1, $v0
    addiu $s0, $s0, 1
    j     d1
dfim:
    move  $v0, $s1
    lw    $ra, 0($sp)
    lw    $s0, 4($sp)
    lw    $s1, 8($sp)
    addiu $sp, $sp, 12
    jr    $ra
~~~
**Cotação de b):** 3 por guardar e repor a pilha, 2 pelo ciclo, 2 pela chamada e contagem.`),
W(5, X`O que devolve ‹f› com ‹$a0 = 6›? Mostra os valores de ‹$v0› em cada volta e diz o que a função faz.
~~~
f:  li    $v0, 1
f1: blez  $a0, f2
    sll   $v0, $v0, 1
    addiu $a0, $a0, -1
    j     f1
f2: jr    $ra
~~~`, X`‹$v0› passa por 1, 2, 4, 8, 16, 32 e 64. Devolve **64**: a função calcula $2^{n}$ (e dá 1 se $n\le0$).`)] },

ieisim:{ uc:'iei', name:'Simulacro de IEI', min:40, tot:20, nota:'20 perguntas de escolha múltipla, de todos os temas. Sem desconto. O formato é uma suposição, porque não há exame anterior.', qs:[
Q(1, X`O que faz ‹chmod 640 f.txt›?`, ['Dono lê e escreve, grupo lê, outros nada','Todos leem e escrevem','Dono executa, grupo escreve','Dono lê, grupo lê e escreve'], 0, X`6 é ‹rw-›, 4 é ‹r--›, 0 é ‹---›.`),
Q(1, X`Que comando procura a palavra "erro" em todos os ficheiros ‹.log› da pasta?`, ['‹find erro *.log›','‹ls | erro›','‹grep erro *.log›','‹cat erro *.log›'], 2, X`‹grep› procura dentro dos ficheiros, ‹find› procura ficheiros.`),
Q(1, X`O que faz ‹ps aux | wc -l›?`, ['Mata processos','Conta as linhas da lista de processos','Mostra a memória livre','Ordena os processos'], 1, 'Inclui a linha do cabeçalho.'),
Q(1, 'Um hipervisor de tipo 1:', ['Corre dentro de um sistema operativo normal','É o mesmo que o Docker','Só emula ARM','Corre diretamente no hardware'], 3, 'O de tipo 2, como o VirtualBox, corre por cima de um sistema operativo.'),
Q(1, 'Os dados de uma base de dados num contentor desaparecem quando o apagas. O que faltou?', ['Um volume','Uma rede','Uma imagem mais recente','Mais memória'], 0, 'O volume vive fora do contentor.'),
Q(1, X`Num ‹compose.yaml›, o que quer dizer ‹"8080:80"›?`, ['Porto 80 da máquina para 8080 do contentor','Dois contentores','Porto 8080 da máquina para 80 do contentor','Um intervalo de portos'], 2, 'Primeiro a máquina, depois o contentor.'),
Q(1, 'Onde fica uma alteração logo depois de gravares o ficheiro no editor?', ['No staging','Na pasta de trabalho','No último commit','No GitHub'], 1, X`Só vai para o staging com ‹git add›.`),
Q(1, 'Quando aparece um conflito num merge?', ['Sempre que há dois ramos','Quando falta um commit','Quando o ramo é antigo','Quando os dois ramos mudaram as mesmas linhas'], 3, 'O Git não sabe qual versão escolher.'),
Q(1, X`Para que serve ‹.gitignore›?`, ['Lista ficheiros que o Git não deve seguir','Apaga ficheiros do histórico','Esconde o repositório','Impede o push'], 0, 'Não afeta ficheiros que já estejam a ser seguidos.'),
Q(1, X`Quantas máquinas cabem numa rede ‹/26›?`, ['64','30','62','126'], 2, X`$2^{6}-2=62$.`),
Q(1, 'Para uma videochamada em direto usa-se muitas vezes UDP porque:', ['Garante a ordem','Não espera por pacotes perdidos','Cifra os dados','Só ele tem portos'], 1, 'Um pacote atrasado já não serve para nada.'),
Q(1, 'Que método HTTP se usa normalmente para criar um recurso numa API REST?', ['GET','DELETE','HEAD','POST'], 3, 'GET lê, PUT substitui, DELETE apaga.'),
Q(1, X`Que regra ganha para ‹<p id="a" class="b">›?`, [X`‹#a { color: red }›`,X`‹.b { color: blue }›`,X`‹p { color: green }›`,X`‹p.b { color: black }›`], 0, 'Um id pesa mais do que qualquer número de classes.'),
Q(1, X`Em JavaScript, o que devolve ‹document.querySelector(".x")› se houver três elementos ‹.x›?`, ['Uma lista com os três','Um erro','O primeiro','O último'], 2, X`Para todos usa-se ‹querySelectorAll›.`),
Q(1, 'Qual destes é JSON válido?', [X`‹{'a': 1}›`,X`‹{"a": 1}›`,X`‹{a: 1}›`,X`‹{"a": 1,}›`], 1, 'Aspas duplas nas chaves e nada de vírgula no fim.'),
Q(1, 'Que gráfico escolhes para a temperatura média de cada mês ao longo de um ano?', ['Circular','Dispersão','Diagrama em caixa','Linhas'], 3, 'É a evolução de um valor no tempo.'),
Q(1, X`Em LaTeX, o que faz ‹\ref{fig:a}›?`, ['Escreve o número da figura com essa label','Insere a figura','Cita um artigo','Cria uma secção'], 0, X`A figura tem de ter ‹\label{fig:a}›. Para artigos usa-se ‹\cite›.`),
Q(1, 'No RGPD, o princípio da minimização diz que:', ['Os dados se apagam ao fim de um ano','Os dados têm de ser cifrados','Só se recolhe o que é necessário para o fim','Só há um responsável'], 2, 'Se não precisas da data de nascimento, não a pedes.'),
Q(1, 'No AI Act, um sistema de pontuação social dos cidadãos é:', ['De risco mínimo','Proibido','Só sujeito a transparência','Permitido com licença MIT'], 1, 'É de risco inaceitável.'),
Q(1, 'Baixar a temperatura de um LLM torna as respostas:', ['Mais verdadeiras, sempre','Mais compridas','Mais rápidas','Mais previsíveis'], 3, 'Uma resposta previsível também pode estar errada.')] }
};
if (typeof module !== 'undefined') module.exports = { SIMS };

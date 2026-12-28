// Exercícios originais. Formato em ex-calc.js. O código foi corrido no simulador do site de MIPS.
EXERCICIOS.ac = {
fun: [
{ n:1, q:String.raw`Uma função usa ‹$s0›, ‹$s1› e ‹$t0› e faz um ‹jal›. Quantos bytes tem de reservar na pilha, no mínimo, se nada em ‹$t0› precisar de sobreviver?`, a:['12'],
  d:[String.raw`Conta ‹$ra› e os ‹$s› usados.`], r:String.raw`‹$ra›, ‹$s0› e ‹$s1›: $3\times4=12$ bytes. O ‹$t0› não se guarda.` },
{ n:2, q:String.raw`Traduz:
~~~
int dist(int a, int b) { return abs1(a - b); }
int abs1(int x) { if (x < 0) return -x; return x; }
~~~`,
  d:[String.raw`‹dist› chama outra função, por isso guarda ‹$ra›.`, String.raw`O argumento ‹a-b› vai para ‹$a0›.`],
  r:String.raw`~~~
dist:   addiu $sp, $sp, -4
        sw    $ra, 0($sp)
        subu  $a0, $a0, $a1
        jal   abs1             # o resultado já fica em $v0
        lw    $ra, 0($sp)
        addiu $sp, $sp, 4
        jr    $ra
abs1:   move  $v0, $a0
        bgez  $a0, fimabs
        subu  $v0, $0, $a0
fimabs: jr    $ra
~~~` },
{ n:3, q:String.raw`Escreve em Assembly a função recursiva:
~~~
int fact(int n) { if (n <= 1) return 1; return n * fact(n - 1); }
~~~`,
  d:[String.raw`‹n› tem de sobreviver à chamada: ‹$s0› ou a pilha.`, String.raw`O caso base também tem de passar pelo epílogo, ou sair antes do prólogo.`],
  r:String.raw`~~~
fact:   li    $v0, 1
        ble   $a0, 1, frets    # caso base sem mexer na pilha
        addiu $sp, $sp, -8
        sw    $ra, 0($sp)
        sw    $s0, 4($sp)
        move  $s0, $a0
        addiu $a0, $a0, -1
        jal   fact             # $v0 = fact(n-1)
        mul   $v0, $s0, $v0
        lw    $ra, 0($sp)
        lw    $s0, 4($sp)
        addiu $sp, $sp, 8
frets:  jr    $ra
~~~` }],
str: [
{ n:1, q:String.raw`Escreve ‹int conta(char *s, char c)›, que conta quantas vezes ‹c› aparece em ‹s›.`,
  d:[String.raw`‹$a0› é o ponteiro e ‹$a1› o carácter.`, 'Função folha: não precisas de pilha.'],
  r:String.raw`~~~
conta:  li    $v0, 0
co1:    lb    $t0, 0($a0)
        beq   $t0, $0, co3
        bne   $t0, $a1, co2
        addiu $v0, $v0, 1
co2:    addiu $a0, $a0, 1
        j     co1
co3:    jr    $ra
~~~` },
{ n:2, q:String.raw`Escreve ‹void maius(char *s)›, que passa as minúsculas de ‹s› para maiúsculas, na própria string.`,
  d:[String.raw`Só mexes se ‹c >= 'a'› e ‹c <= 'z'›. ‹'a'› é 97 e ‹'z'› é 122.`, 'A diferença entre minúscula e maiúscula é 32.'],
  r:String.raw`~~~
maius:  lb    $t0, 0($a0)
        beq   $t0, $0, ma3
        blt   $t0, 97, ma2     # < 'a'
        bgt   $t0, 122, ma2    # > 'z'
        addiu $t0, $t0, -32
        sb    $t0, 0($a0)
ma2:    addiu $a0, $a0, 1
        j     maius
ma3:    jr    $ra
~~~` },
{ n:3, q:String.raw`Escreve ‹int atoi2(char *s)›, que converte uma string só com dígitos num inteiro.`,
  d:[String.raw`‹res = res * 10 + (c - '0')›.`, String.raw`Para quando ‹c› não estiver entre ‹'0'› (48) e ‹'9'› (57). O terminador também para.`],
  r:String.raw`~~~
atoi2:  li    $v0, 0
        li    $t1, 10
at1:    lb    $t0, 0($a0)
        blt   $t0, 48, at2
        bgt   $t0, 57, at2
        mul   $v0, $v0, $t1
        addiu $t0, $t0, -48
        addu  $v0, $v0, $t0
        addiu $a0, $a0, 1
        j     at1
at2:    jr    $ra
~~~` }],
arr: [
{ n:1, q:String.raw`‹int a[20]› começa em ‹0x10010040›. Qual é o endereço de ‹a[12]›?`, a:['0x10010070','10010070'],
  d:[String.raw`$12\times4=48=$ ‹0x30›.`], r:String.raw`‹0x10010040 + 0x30 = 0x10010070›.` },
{ n:2, q:String.raw`Escreve ‹int pares(int *a, int n)›, que conta os elementos pares.`,
  d:[String.raw`Um número é par quando ‹andi› com 1 dá 0.`],
  r:String.raw`~~~
pares:  li    $v0, 0
        li    $t0, 0           # i
pa1:    bge   $t0, $a1, pa3
        sll   $t1, $t0, 2
        addu  $t1, $a0, $t1
        lw    $t2, 0($t1)
        andi  $t2, $t2, 1
        bne   $t2, $0, pa2
        addiu $v0, $v0, 1
pa2:    addiu $t0, $t0, 1
        j     pa1
pa3:    jr    $ra
~~~` },
{ n:3, q:String.raw`Escreve ‹void inverte(int *a, int n)›, que inverte o array no próprio lugar, com dois ponteiros.`,
  d:[String.raw`‹p = a› e ‹q = a + n - 1›.`, String.raw`Troca ‹*p› com ‹*q› enquanto ‹p < q›.`],
  r:String.raw`~~~
inverte: sll  $t1, $a1, 2
        addu  $t1, $a0, $t1
        addiu $t1, $t1, -4     # q = &a[n-1]
in1:    bgeu  $a0, $t1, in2    # while (p < q)
        lw    $t2, 0($a0)
        lw    $t3, 0($t1)
        sw    $t3, 0($a0)
        sw    $t2, 0($t1)
        addiu $a0, $a0, 4
        addiu $t1, $t1, -4
        j     in1
in2:    jr    $ra
~~~` }],
int: [
{ n:1, q:String.raw`‹.data› começa em ‹0x10010000›:
~~~
s: .asciiz "MIPS32"
v: .word 7, 8, 9
~~~
Qual é o endereço de ‹v[1]›?`, a:['0x1001000c','1001000c'],
  d:['A string ocupa 7 bytes.', String.raw`‹.word› alinha a múltiplo de 4.`],
  r:String.raw`A string vai de ‹0x10010000› a ‹0x10010006›. ‹v› alinha em ‹0x10010008›, logo ‹v[1]› está em ‹0x1001000C›.` },
{ n:2, q:String.raw`O que fica em ‹$t2›?
~~~
li   $t0, 0xFFFF0000
sra  $t1, $t0, 8
andi $t2, $t1, 0xFF00
~~~`, a:['0xff00','ff00','0x0000ff00','65280'],
  d:[String.raw`‹sra› repete o bit de sinal.`],
  r:String.raw`‹$t1 = 0xFFFFFF00›. O ‹andi› preenche o imediato com zeros: ‹0xFFFFFF00 & 0x0000FF00 = 0x0000FF00›.` },
{ n:3, q:String.raw`Que valor devolve em ‹$v0›, para ‹$a0 = 13›? Diz também o que a função faz.
~~~
f:   li   $v0, 0
f1:  beq  $a0, $0, f2
     andi $t0, $a0, 1
     addu $v0, $v0, $t0
     srl  $a0, $a0, 1
     j    f1
f2:  jr   $ra
~~~`, a:['3'],
  d:['13 em binário é 1101.', 'Faz uma tabela com uma linha por volta.'],
  r:String.raw`‹$a0› passa por 13, 6, 3, 1, 0 e soma 1, 0, 1, 1. Devolve **3**. A função conta os bits a 1.` }],
cod: [
{ n:1, q:String.raw`Codifica ‹sub $s0, $t0, $t1› em hexadecimal.`, a:['0x01098022','01098022','1098022'],
  d:[String.raw`‹rs=8›, ‹rt=9›, ‹rd=16›, ‹funct=0x22›.`],
  r:String.raw`‹000000 01000 01001 10000 00000 100010› = ‹0x01098022›.` },
{ n:2, q:String.raw`Um ‹bne $t0,$t1,L› está em ‹0x00400020› e ‹L› em ‹0x00400038›. Que valor tem o campo imediato, em decimal?`, a:['5'],
  d:[String.raw`Conta a partir de ‹0x00400024›.`], r:String.raw`$(\text{0x38}-\text{0x24})/4=20/4=5$.` },
{ n:2, q:String.raw`Codifica ‹sw $t1, -4($sp)›.`, a:['0xafa9fffc','afa9fffc'],
  d:[String.raw`‹op=0x2B›, ‹rs=29›, ‹rt=9›.`, String.raw`$-4$ em 16 bits é ‹0xFFFC›.`],
  r:String.raw`‹101011 11101 01001 1111111111111100› = ‹0xAFA9FFFC›.` },
{ n:3, q:String.raw`Descodifica ‹0x0C100009› e diz para que endereço salta, se estiver em ‹0x00400000›.`, a:['0x00400024','0x400024','400024','00400024'],
  d:[String.raw`Os primeiros 6 bits são ‹000011›.`], r:String.raw`‹op=3› é ‹jal›. ‹addr=0x0100009›, que deslocado 2 bits dá ‹0x00400024›.` }],
sc: [
{ n:1, q:String.raw`Que valores têm RegWrite, ALUSrc e MemWrite num ‹sw›? Escreve três dígitos seguidos.`, a:['011'],
  d:[String.raw`O ‹sw› escreve na memória e não em registos.`], r:String.raw`RegWrite 0, ALUSrc 1 (soma o imediato), MemWrite 1.` },
{ n:2, q:String.raw`Memória 250 ps, banco de registos 150 ps, ALU 200 ps, o resto desprezável. Qual é o período mínimo do single-cycle, em ps?`, a:['1000','1000ps'],
  d:[String.raw`O caminho crítico é o do ‹lw›.`], r:String.raw`$250+150+200+250+150=1000$ ps, ou seja 1 GHz.` },
{ n:3, q:String.raw`Queres acrescentar ‹bne› ao datapath single-cycle. O que mudas?`,
  d:[String.raw`O ‹beq› usa ‹Branch AND Zero›.`], r:String.raw`Os operandos e o somador do destino já existem. Basta um sinal novo, por exemplo BranchNE, e PCSrc passa a ser ‹(Branch AND Zero) OR (BranchNE AND NOT Zero)›. Nos restantes sinais o ‹bne› é igual ao ‹beq›: ALUSrc 0, ALUOp 01, RegWrite 0 e MemWrite 0.` },
{ n:3, q:String.raw`Um defeito deixa ALUSrc preso em 0. Quais destas funcionam: ‹add›, ‹lw›, ‹sw›, ‹beq›, ‹addi›, ‹j›?`,
  d:['Quem precisa do imediato na ALU?'], r:String.raw`Funcionam ‹add›, ‹beq› e ‹j›. Falham ‹lw›, ‹sw› e ‹addi›, porque a ALU recebe ‹rt› em vez do imediato.` }],
mc: [
{ n:1, q:String.raw`Quantos ciclos demora esta sequência no multicycle: ‹lw›, ‹add›, ‹sw›, ‹beq›?`, a:['16'],
  d:['5, 4, 4 e 3.'], r:String.raw`$5+4+4+3=16$.` },
{ n:2, q:String.raw`Um programa tem 20% ‹lw›, 10% ‹sw›, 50% tipo R, 15% ‹beq› e 5% ‹j›. Qual é o CPI?`, a:['4','4.0'],
  d:['Média pesada dos ciclos.'], r:String.raw`$0{,}2\cdot5+0{,}1\cdot4+0{,}5\cdot4+0{,}15\cdot3+0{,}05\cdot3=1+0{,}4+2+0{,}45+0{,}15=4{,}0$.` },
{ n:3, q:String.raw`Um programa tem CPI 4,0 num multicycle com período de 250 ps. Compara com um single-cycle de 1000 ps. Qual é mais rápido?`,
  d:['Compara o tempo médio por instrução.'], r:String.raw`Multicycle: $4{,}0\times250=1000$ ps por instrução. Single-cycle: 1000 ps. **Empatam.** O multicycle só ganha se houver menos ‹lw›, ou se o período for mais curto. Ganha sempre em hardware partilhado.` },
{ n:3, q:String.raw`Descreve os estados e as transferências de um ‹lw $t0, 8($s0)› no multicycle.`,
  d:['São cinco.'], r:String.raw`1. Fetch: ‹IR = Mem[PC]›, ‹PC = PC+4›.
2. Decode: ‹A = Reg[$s0]›, ‹B = Reg[$t0]›, ‹ALUOut = PC + (8<<2)›, que não será usado.
3. MemAdr: ‹ALUOut = A + 8›.
4. MemRead: ‹MDR = Mem[ALUOut]›, com IorD=1.
5. MemWriteback: ‹Reg[$t0] = MDR›, com RegDst=0, MemtoReg=1, RegWrite=1.` }]
};

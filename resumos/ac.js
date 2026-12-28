// Resumos escritos para este site. Marcação: ver texto() em app.js. ~~~ abre e fecha código, ‹x› é código na linha.
RESUMOS.ac = {
fun: String.raw`
## O essencial
‹jal f› guarda em ‹$ra› o endereço da instrução seguinte e salta para ‹f›. ‹jr $ra› volta. A convenção diz quem tem de preservar cada registo.
| Registos | Para que servem | Quem preserva |
| ‹$a0-$a3› | Argumentos | Ninguém, podem mudar numa chamada |
| ‹$v0-$v1› | Valor devolvido | Ninguém |
| ‹$t0-$t9› | Temporários | Quem chama, se ainda precisar deles |
| ‹$s0-$s7› | Variáveis duradouras | A função chamada tem de os repor |
| ‹$ra›, ‹$sp› | Retorno e pilha | A função chamada tem de os repor |
## A regra que decide tudo
- **Função folha** (não chama ninguém): usa ‹$t›. Não precisa de pilha.
- **Função que chama outra**: guarda ‹$ra›. Tudo o que tiver de sobreviver à chamada vai para ‹$s›, e cada ‹$s› usado é guardado na pilha.
## Prólogo e epílogo
~~~
f:      addiu $sp, $sp, -8     # reserva 2 palavras
        sw    $ra, 0($sp)
        sw    $s0, 4($sp)
        # ... corpo, com chamadas ...
        lw    $ra, 0($sp)
        lw    $s0, 4($sp)
        addiu $sp, $sp, 8      # devolve o mesmo espaço
        jr    $ra
~~~
A pilha cresce para endereços **mais baixos**. O espaço reservado é 4 bytes por registo guardado.
## Exemplo: soma de quadrados
~~~
# int f(int a, int b) { return quad(a) + quad(b); }
f:      addiu $sp, $sp, -12
        sw    $ra, 0($sp)
        sw    $s0, 4($sp)
        sw    $s1, 8($sp)
        move  $s0, $a1         # b tem de sobreviver
        jal   quad             # quad(a), a já está em $a0
        move  $s1, $v0         # guarda o 1.º resultado
        move  $a0, $s0
        jal   quad             # quad(b)
        addu  $v0, $s1, $v0
        lw    $ra, 0($sp)
        lw    $s0, 4($sp)
        lw    $s1, 8($sp)
        addiu $sp, $sp, 12
        jr    $ra
quad:   mul   $v0, $a0, $a0
        jr    $ra
~~~
## Erros que custam pontos
- Não guardar ‹$ra› numa função que faz ‹jal›. O programa entra em ciclo infinito no ‹jr›.
- Confiar que um ‹$t› ou um ‹$a› sobrevive a um ‹jal›, mesmo que a outra função não lhe mexa.
- Repor os registos por outra ordem de offsets, ou devolver um espaço diferente do reservado.
- Ter um ‹jr $ra› a meio que salta por cima do epílogo.
## Testa-te
? Uma função recursiva pode ser folha?
= Não, chama-se a si própria. Tem de guardar ‹$ra›.
? O ‹main› usa ‹$s0› e chama ‹f›, que também usa ‹$s0›. Quem o guarda?
= A função ‹f›.
? Quantos bytes reservas para guardar ‹$ra›, ‹$s0›, ‹$s1› e ‹$s2›?
= 16.`,
str: String.raw`
## O essencial
Uma string é um array de bytes que acaba no byte 0 (‹'\0'›). Cada carácter ocupa **1 byte**, por isso lê-se com ‹lb› e escreve-se com ‹sb›, e o ponteiro avança 1 de cada vez.
## O esqueleto de quase todos os exercícios
~~~
        # $a0 = endereço da string
loop:   lb    $t0, 0($a0)      # c = *s
        beq   $t0, $0, fim     # acabou?
        # ... trata o carácter em $t0 ...
        addiu $a0, $a0, 1      # s++
        j     loop
fim:    jr    $ra
~~~
## strlen
~~~
strlen: li    $v0, 0
s1:     lb    $t0, 0($a0)
        beq   $t0, $0, s2
        addiu $v0, $v0, 1
        addiu $a0, $a0, 1
        j     s1
s2:     jr    $ra
~~~
## strcpy(dst, src)
O terminador **também se copia**, por isso o teste vem depois do ‹sb›.
~~~
strcpy: move  $v0, $a0         # devolve dst
c1:     lb    $t0, 0($a1)
        sb    $t0, 0($a0)
        addiu $a0, $a0, 1
        addiu $a1, $a1, 1
        bne   $t0, $0, c1
        jr    $ra
~~~
## Testes de caracteres
| Condição em C | Em Assembly, saltar se falhar |
| ‹c >= 'a' && c <= 'z'› | ‹blt $t0,'a',nao› e ‹bgt $t0,'z',nao› |
| ‹c >= '0' && c <= '9'› | ‹blt $t0,'0',nao› e ‹bgt $t0,'9',nao› |
- Minúscula para maiúscula: subtrai 32 (‹0x20›).
- Dígito para número: subtrai ‹'0'›, que é 48.
- Converter string em inteiro: ‹res = res*10 + (c - '0')›.
## Quando a função chama outra
Se dentro do ciclo houver um ‹jal›, o ponteiro e o contador passam para ‹$s0›, ‹$s1›, e esses vão para a pilha com o ‹$ra›.
## Erros que custam pontos
- Usar ‹lw› para ler caracteres, ou avançar 4.
- Esquecer o ‹'\0'› no fim da string que constróis.
- Alterar ‹$a0› e depois precisar do endereço inicial. Guarda-o antes.
## Testa-te
? Quanto espaço ocupa ‹.asciiz "Ola"›?
= 4 bytes, contando o terminador.
? Porque é que no ‹strcpy› o teste é no fim?
= Para copiar o terminador antes de sair.
? ‹$t0› tem ‹'7'›. Que valor tem?
= 55, ou ‹0x37›. Para obter 7 subtrai 48.`,
arr: String.raw`
## O essencial
Num array de inteiros cada elemento ocupa **4 bytes**. O endereço de ‹a[i]› é ‹base + 4*i›.
## Decisões e ciclos
Testa a condição **contrária** e salta por cima do bloco.
~~~
# if (a > b) x = 1; else x = 2;      a:$t0 b:$t1 x:$t2
        ble   $t0, $t1, else
        li    $t2, 1
        j     endif
else:   li    $t2, 2
endif:
~~~
Um ‹for› tem sempre quatro peças: inicialização, teste no topo, corpo, incremento e volta.
## Acesso por índice
~~~
# soma += a[i]     a:$a0 i:$t0 soma:$v0
        sll   $t1, $t0, 2      # i*4
        addu  $t1, $a0, $t1    # &a[i]
        lw    $t2, 0($t1)
        addu  $v0, $v0, $t2
~~~
## Acesso por ponteiro
~~~
# for (p = a; p < a+n; p++) soma += *p;    a:$a0 n:$a1
soma:   li    $v0, 0
        sll   $t1, $a1, 2
        addu  $t1, $a0, $t1    # fim = a + n
p1:     bgeu  $a0, $t1, p2
        lw    $t2, 0($a0)
        addu  $v0, $v0, $t2
        addiu $a0, $a0, 4      # p++
        j     p1
p2:     jr    $ra
~~~
A versão com ponteiro tem menos instruções por volta. Usa a que o enunciado pedir.
## Ciclo com if: o maior elemento
~~~
max:    lw    $v0, 0($a0)      # max = a[0]
        li    $t0, 1
m1:     bge   $t0, $a1, m3
        sll   $t1, $t0, 2
        addu  $t1, $a0, $t1
        lw    $t2, 0($t1)
        ble   $t2, $v0, m2     # if (a[i] > max)
        move  $v0, $t2         #     max = a[i]
m2:     addiu $t0, $t0, 1
        j     m1
m3:     jr    $ra
~~~
## Erros que custam pontos
- Esquecer o ‹sll› por 2, ou somar 1 em vez de 4 ao ponteiro.
- Multiplicar por 4 o próprio ‹i› e continuar a usá-lo como contador.
- Num ‹if› com ‹&&›, sair só quando falham as duas condições. Basta falhar uma.
- Num ‹if-else›, esquecer o ‹j› para saltar o else.
## Testa-te
? A base é ‹0x10010000›. Qual é o endereço de ‹a[5]›?
= ‹0x10010014›, porque $5\times4=20=$ ‹0x14›.
? Como traduzes ‹if (a==0 || b==0) x=1;›?
= Se ‹a==0› salta para o corpo. Depois, se ‹b!=0› salta para o fim.`,
int: String.raw`
## O essencial
Estas perguntas dão um programa e pedem o conteúdo dos registos ou da memória. Resolve-se com uma tabela, uma linha por instrução. Não tentes fazer de cabeça.
## Mapa da memória no MARS
| Zona | Começa em |
| Código (‹.text›) | ‹0x00400000› |
| Dados (‹.data›) | ‹0x10010000› |
| Pilha | perto de ‹0x7fffeffc›, a descer |
## Quanto ocupa cada diretiva
| Diretiva | Espaço |
| ‹.word a, b› | 4 bytes cada, alinhado a múltiplo de 4 |
| ‹.half› | 2 bytes, alinhado a 2 |
| ‹.byte› | 1 byte |
| ‹.asciiz "abc"› | 4 bytes, com o terminador |
| ‹.ascii "abc"› | 3 bytes |
| ‹.space n› | $n$ bytes |
## Exemplo de alinhamento
~~~
        .data
s:      .asciiz "Ola!"         # 0x10010000 a 0x10010004
v:      .word 5, 6             # alinha: 0x10010008 e 0x1001000C
b:      .byte 1                # 0x10010010
~~~
## Little-endian
No MARS o byte menos significativo fica no endereço mais baixo. A palavra ‹0x12345678› em ‹0x10010000› fica:
| Endereço | Byte |
| ‹0x10010000› | ‹0x78› |
| ‹0x10010001› | ‹0x56› |
| ‹0x10010002› | ‹0x34› |
| ‹0x10010003› | ‹0x12› |
## Extensão de sinal
- ‹lb› estende o sinal: o byte ‹0x80› fica ‹0xFFFFFF80›. ‹lbu› preenche com zeros: ‹0x00000080›.
- ‹addi›, ‹lw›, ‹sw›, ‹beq›, ‹slti› estendem o sinal da constante. ‹andi›, ‹ori›, ‹xori› preenchem com zeros.
- ‹srl› mete zeros à esquerda, ‹sra› repete o sinal.
## Erros que custam pontos
- Esquecer o alinhamento depois de uma string.
- Ler os bytes de uma palavra pela ordem em que se escreve.
- Tratar ‹slt› e ‹sltu› como iguais. ‹0xFFFFFFFF› é $-1$ num e o maior número no outro.
## Testa-te
? A palavra ‹0xA1B2C3D4› está em ‹0x10010000›. Que valor dá ‹lb› de ‹0x10010001›?
= O byte é ‹0xC3›, negativo, logo ‹0xFFFFFFC3›.
? ‹$t0=0xFFFFFFF0›. Quanto dá ‹sra $t1,$t0,2›? E ‹srl›?
= ‹0xFFFFFFFC› e ‹0x3FFFFFFC›.`,
cod: String.raw`
## O essencial
Todas as instruções têm 32 bits, num de três formatos.
| Formato | Campos (bits) |
| R | ‹op 6 | rs 5 | rt 5 | rd 5 | shamt 5 | funct 6› |
| I | ‹op 6 | rs 5 | rt 5 | imm 16› |
| J | ‹op 6 | addr 26› |
A ordem em Assembly não é a dos campos: ‹add rd, rs, rt›, ‹lw rt, imm(rs)›, ‹sll rd, rt, shamt› (com ‹rs› a 0).
## Números a saber
Registos: ‹$zero› 0, ‹$v0› 2, ‹$a0› 4, ‹$t0-$t7› 8 a 15, ‹$s0-$s7› 16 a 23, ‹$t8-$t9› 24 e 25, ‹$sp› 29, ‹$ra› 31.
| Instrução | op | funct |
| ‹add›, ‹sub›, ‹and›, ‹or›, ‹slt› | 0 | ‹0x20›, ‹0x22›, ‹0x24›, ‹0x25›, ‹0x2A› |
| ‹addi› | ‹0x08› | |
| ‹lw›, ‹sw› | ‹0x23›, ‹0x2B› | |
| ‹beq›, ‹bne› | ‹0x04›, ‹0x05› | |
| ‹j›, ‹jal› | ‹0x02›, ‹0x03› | |
## Exemplo R: ‹add $t0, $t1, $t2›
~~~
op      rs     rt     rd     shamt  funct
000000  01001  01010  01000  00000  100000   = 0x012A4020
~~~
## Exemplo I: ‹lw $t0, 8($s0)›
~~~
100011  10000  01000  0000000000001000       = 0x8E080008
~~~
## beq: conta em instruções, a partir de PC+4
$$\text{imm}=\frac{\text{destino}-(\text{PC}+4)}{4}$$
‹beq $t0,$zero,L› em ‹0x00400010›, com ‹L› em ‹0x00400004›: $(4-20)/4=-4$, que em 16 bits é ‹0xFFFC›. A instrução é ‹0x1100FFFC›.
## j: endereço absoluto sem os 2 bits de baixo
$$\text{addr}=\left(\text{destino}\gg2\right)\text{, só os 26 bits de baixo}$$
‹j 0x00400004›: ‹0x00400004 >> 2 = 0x0100001›. A instrução é ‹0x08100001›.
Os 4 bits de cima do destino vêm de PC+4.
## Modos de endereçamento
Registo (‹add›), imediato (‹addi›), base com deslocamento (‹lw›), relativo ao PC (‹beq›) e pseudo-direto (‹j›).
## Erros que custam pontos
- Contar o ‹beq› a partir do PC em vez de PC+4.
- Trocar ‹rs› com ‹rt› no ‹lw› e no ‹sw›. O registo base é o ‹rs›.
- Contar pseudo-instruções como uma. ‹la› e ‹blt› ocupam duas.
## Testa-te
? Um ‹beq› salta para a instrução logo a seguir à seguinte. Que valor tem o imediato?
= 1.
? Descodifica ‹0x02114022›.
= ‹op=0›, ‹rs=16›, ‹rt=17›, ‹rd=8›, ‹funct=0x22›: ‹sub $t0,$s0,$s1›.`,
sc: String.raw`
## O essencial
No single-cycle cada instrução demora **um** ciclo. O período do relógio é ditado pela instrução mais lenta, que é o ‹lw›. Por isso há memórias separadas para código e dados e somadores à parte para o PC.
## O caminho de cada instrução
1. **Busca:** o PC endereça a memória de instruções. Calcula-se PC+4.
2. **Leitura:** ‹rs› e ‹rt› saem do banco de registos. O imediato é estendido para 32 bits.
3. **ALU:** opera, calcula o endereço ou compara.
4. **Memória:** só ‹lw› e ‹sw›.
5. **Escrita:** o resultado vai para ‹rd› (tipo R) ou ‹rt› (‹lw›, ‹addi›).
## O que faz cada sinal
| Sinal | Com 0 | Com 1 |
| RegDst | Escreve em ‹rt› | Escreve em ‹rd› |
| ALUSrc | 2.º operando é ‹rt› | É o imediato |
| MemtoReg | Escreve o resultado da ALU | Escreve o que veio da memória |
| RegWrite | Não escreve | Escreve no banco |
| MemRead, MemWrite | Nada | Lê, escreve na memória |
| Branch | Nada | Salta se Zero = 1 |
| Jump | Nada | PC recebe o destino do ‹j› |
## A tabela que tens de saber
| | R | lw | sw | beq | addi | j |
| RegDst | 1 | 0 | x | x | 0 | x |
| ALUSrc | 0 | 1 | 1 | 0 | 1 | x |
| MemtoReg | 0 | 1 | x | x | 0 | x |
| RegWrite | 1 | 1 | 0 | 0 | 1 | 0 |
| MemRead | 0 | 1 | 0 | 0 | 0 | 0 |
| MemWrite | 0 | 0 | 1 | 0 | 0 | 0 |
| Branch | 0 | 0 | 0 | 1 | 0 | x |
| Jump | 0 | 0 | 0 | 0 | 0 | 1 |
| ALUOp | 10 | 00 | 00 | 01 | 00 | xx |
Não a decores. Para cada instrução, pergunta de onde vem cada operando e para onde vai o resultado.
## Controlo da ALU
ALUOp 00 soma, 01 subtrai, 10 olha para o ‹funct›.
## Tempo de ciclo
Com memória 200 ps, banco de registos 100 ps e ALU 200 ps, o ‹lw› usa memória, registos, ALU, memória e registos: $200+100+200+200+100=800$ ps. O ‹beq› só precisa de 500, mas o relógio tem de ser 800.
## Erros que custam pontos
- Escrever 0 onde deve estar x, ou x em RegWrite e MemWrite. Esses nunca podem ser indiferentes.
- Esquecer que o endereço do ‹beq› soma o imediato **deslocado 2 bits** a PC+4.
- Dizer que no ‹sw› o valor a guardar passa pela ALU. Vai de ‹rt› direto para a memória.
## Testa-te
? Se RegDst ficar preso em 1, que instruções falham?
= ‹lw› e ‹addi›, porque escrevem no registo errado.
? Se MemtoReg ficar preso em 0?
= Falha o ‹lw›, que escreve o endereço em vez do dado.
? Que faz a ALU num ‹sw›?
= Soma ‹rs› com o imediato para obter o endereço.`,
mc: String.raw`
## O essencial
No multicycle cada instrução divide-se em passos de um ciclo curto. Cada instrução usa só os ciclos de que precisa. O mesmo hardware serve várias vezes: **uma** memória e **uma** ALU, com registos internos a guardar valores entre ciclos.
| Registo interno | Guarda |
| IR | A instrução |
| MDR (Data) | O que veio da memória |
| A, B | Os valores de ‹rs› e ‹rt› |
| ALUOut | O resultado da ALU |
## Os passos
| Passo | O que acontece |
| 1. Fetch | ‹IR = Mem[PC]; PC = PC+4› |
| 2. Decode | ‹A = Reg[rs]; B = Reg[rt]; ALUOut = PC + (imm << 2)› |
| 3. Execute | R: ‹ALUOut = A op B›. lw/sw: ‹ALUOut = A + imm›. beq: ‹se A==B, PC = ALUOut›. j: ‹PC = destino› |
| 4. Memória ou escrita | lw: ‹MDR = Mem[ALUOut]›. sw: ‹Mem[ALUOut] = B›. R: ‹Reg[rd] = ALUOut› |
| 5. Escrita | lw: ‹Reg[rt] = MDR› |
No Decode já se calcula o destino do salto, mesmo sem saber se é um ‹beq›. Se não for, ignora-se.
## Ciclos por instrução
| lw | sw | R | addi | beq | j |
| 5 | 4 | 4 | 4 | 3 | 3 |
## Máquina de estados
~~~
Fetch -> Decode -> lw/sw: MemAdr -> lw: MemRead -> MemWriteback -> Fetch
                                 -> sw: MemWrite -> Fetch
                -> R:     Execute -> ALUWriteback -> Fetch
                -> addi:  AddiExecute -> AddiWriteback -> Fetch
                -> beq:   Branch -> Fetch
                -> j:     Jump -> Fetch
~~~
## Sinais ativos nos estados principais
| Estado | Sinais |
| Fetch | IorD=0, IRWrite, ALUSrcA=0, ALUSrcB=01 (o 4), ALUOp=00, PCSrc=00, PCWrite |
| Decode | ALUSrcA=0, ALUSrcB=11 (imm deslocado), ALUOp=00 |
| MemAdr | ALUSrcA=1, ALUSrcB=10 (imm), ALUOp=00 |
| Execute | ALUSrcA=1, ALUSrcB=00, ALUOp=10 |
| Branch | ALUSrcA=1, ALUSrcB=00, ALUOp=01, PCSrc=01, Branch |
Os nomes e a numeração dos estados podem variar um pouco nos teus slides. Usa os da aula no teste.
## CPI médio
$$\text{CPI}=\sum(\text{fração}\times\text{ciclos})$$
Com 25% lw, 10% sw, 50% R, 10% beq e 5% j: $1{,}25+0{,}4+2+0{,}3+0{,}15=4{,}1$.
## Erros que custam pontos
- Escrever que o ‹sw› tem 5 ciclos.
- Esquecer IRWrite e PCWrite no Fetch.
- Dizer que é sempre mais rápido do que o single-cycle. Depende do CPI e do período.
## Testa-te
? Porque é que basta uma memória?
= A instrução e os dados são lidos em ciclos diferentes, e IorD escolhe o endereço.
? O que está em ALUOut no fim do Decode?
= O destino do salto, PC+4 mais o imediato deslocado.`
};

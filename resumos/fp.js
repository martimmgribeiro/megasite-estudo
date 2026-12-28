// Resumos escritos para este site. Marcação: ver texto() em app.js.
RESUMOS.fp = {
fun: String.raw`
## O essencial
Uma função recebe argumentos, faz **uma** coisa e devolve um resultado com ‹return›. ‹print› mostra, ‹return› devolve. Uma função sem ‹return› devolve ‹None›.
~~~
def media(notas, arredonda=False):
    """Média de uma lista não vazia."""
    m = sum(notas) / len(notas)
    return round(m) if arredonda else m

media([10, 15])                   # 12.5
media([10, 15], arredonda=True)   # 12
~~~
O ‹round› arredonda os casos a meio para o par mais próximo, por isso ‹round(12.5)› é 12.
## Decisões
Usa ‹elif› quando só um caso pode acontecer. A ordem conta: começa pelo mais restrito.
~~~
def nivel(n):
    if n >= 18:
        return "Excelente"
    elif n >= 14:
        return "Bom"
    elif n >= 10:
        return "Suficiente"
    return "Insuficiente"
~~~
## Ciclos
| Quando | Usa |
| Percorrer elementos | ‹for x in lista› |
| Precisas do índice também | ‹for i, x in enumerate(lista)› |
| Duas listas ao mesmo tempo | ‹for a, b in zip(l1, l2)› |
| Não sabes quantas voltas | ‹while condição› |
~~~
# ler números até uma linha vazia
total = 0
while (s := input("Valor? ")) != "":
    total += float(s)
~~~
‹break› sai do ciclo. ‹continue› passa à volta seguinte.
## Contas úteis
- ‹//› é a divisão inteira e ‹%› o resto. ‹137 // 60› é 2 e ‹137 % 60› é 17.
- ‹input› devolve sempre ‹str›. Converte com ‹int› ou ‹float›.
- ‹0.1 + 0.2 == 0.3› é falso. Compara com ‹abs(a-b) < 1e-9›.
## Erros que custam pontos
- Fazer ‹print› quando pedem para devolver. Os testes automáticos falham.
- ‹return› dentro do ciclo cedo de mais, que sai na primeira volta.
- Lista como valor por omissão, ‹def f(x, l=[])›. A lista é partilhada entre chamadas. Usa ‹None›.
- ‹if x == 1 or 2›, que é sempre verdadeiro. É ‹x in (1, 2)›.
## Testa-te
? O que mostra ‹print(print("a"))›?
= Mostra ‹a› e depois ‹None›.
? Quantas voltas dá ‹for i in range(2, 11, 3)›?
= Três: 2, 5, 8.`,
str: String.raw`
## O essencial
| Tipo | Exemplo | Muda? |
| ‹str› | ‹"abc"› | Não |
| ‹list› | ‹[1, 2]› | Sim |
| ‹tuple› | ‹(1, 2)› | Não |
Todos aceitam índices, fatias, ‹len›, ‹in› e ‹for›.
## Fatias
‹s[início:fim:passo]›, e o **fim não entra**.
~~~
s = "programar"
s[0]       # 'p'
s[-1]      # 'r'
s[3:6]     # 'gra'
s[:3]      # 'pro'
s[::-1]    # 'ramargorp'
~~~
## Métodos de string que saem sempre
~~~
"  ola ".strip()              # 'ola'
"a;b;c".split(";")            # ['a', 'b', 'c']
"-".join(["a", "b"])          # 'a-b'
"Ola".lower(), "ola".upper()
"banana".replace("a", "o")    # 'bonono'
"banana".count("an")          # 2
"abc".find("z")               # -1
"42".isdigit()                # True
~~~
Uma string nunca muda. ‹s.upper()› devolve outra, por isso tens de a guardar.
## Listas
| Altera a lista e devolve None | Devolve outra coisa |
| ‹append›, ‹extend›, ‹insert›, ‹sort›, ‹reverse›, ‹remove› | ‹sorted(l)›, ‹l[::-1]›, ‹l + m›, ‹l.pop()› (devolve o elemento) |
## Cópia ou o mesmo objeto
~~~
a = [1, 2]
b = a          # o mesmo objeto
c = a[:]       # cópia
a.append(3)
print(b, c)    # [1, 2, 3] [1, 2]
~~~
## Tuplos e desempacotar
~~~
nome, nota = ("Ana", 17)
a, b = b, a                   # troca
primeiro, *resto = [1, 2, 3]  # resto = [2, 3]
~~~
## Formatar
~~~
f"{nome:<10}|{nota:>5}|{3.14159:.2f}|{7:03d}"
# 'Ana       |   17|3.14|007'
~~~
## Erros que custam pontos
- ‹l = l.append(x)›. Fica ‹None›.
- Remover elementos da lista que estás a percorrer. Constrói uma nova.
- Tuplo de um elemento sem vírgula: ‹(5)› é um inteiro, ‹(5,)› é um tuplo.
- Juntar texto com número sem ‹str› nem f-string.
## Testa-te
? Quanto é ‹"abcdef"[1:-1:2]›?
= ‹'bd'›.
? Como testas se uma palavra é capicua?
= ‹p == p[::-1]›.`,
dic: String.raw`
## O essencial
Um dicionário associa **chaves únicas** a valores. A procura por chave é imediata, qualquer que seja o tamanho. As chaves têm de ser imutáveis: ‹str›, ‹int›, ‹tuple›, mas não ‹list›.
~~~
d = {"ana": 17, "rui": 12}
d["eva"] = 15                 # acrescenta ou substitui
d.get("ze", 0)                # 0, sem erro
"ana" in d                    # testa a chave
del d["rui"]
for nome, nota in d.items():
    print(nome, nota)
~~~
## Os três padrões que resolvem quase tudo
**Contar**
~~~
conta = {}
for c in "banana":
    conta[c] = conta.get(c, 0) + 1
# {'b': 1, 'a': 3, 'n': 2}
~~~
**Agrupar**
~~~
grupos = {}
for nome, turma in pares:
    grupos.setdefault(turma, []).append(nome)
~~~
**Inverter**
~~~
inv = {}
for k, v in d.items():
    inv.setdefault(v, []).append(k)
~~~
Na inversão usa listas, porque vários podem ter o mesmo valor.
## O máximo
~~~
melhor = max(d, key=lambda k: d[k])   # a chave com maior valor
~~~
## Conjuntos
Sem repetidos e sem ordem. O vazio é ‹set()›, porque ‹{}› é um dicionário.
| Operação | Dá |
| ‹a & b› | Nos dois |
| ‹a | b› | Em algum |
| ‹a - b› | Só em ‹a› |
| ‹a ^ b› | Só num deles |
| ‹a <= b› | ‹a› está contido em ‹b› |
## Dicionários dentro de dicionários
~~~
golos = {}
golos.setdefault("Porto", {}).setdefault("Ana", 0)
golos["Porto"]["Ana"] += 2
~~~
## Erros que custam pontos
- ‹d[k]› quando a chave pode não existir. Dá ‹KeyError›.
- Acrescentar ou apagar chaves enquanto percorres o dicionário. Percorre ‹list(d)›.
- Pensar que ‹for x in d› dá os valores. Dá as chaves.
## Testa-te
? Como obténs as letras comuns a duas palavras?
= ‹set(p) & set(q)›.
? Porque é que ‹{[1,2]: 3}› dá erro?
= Uma lista é mutável e não pode ser chave. Usa ‹(1, 2)›.`,
fic: String.raw`
## O essencial
Abre com ‹with›, que fecha o ficheiro sozinho.
| Modo | Efeito |
| ‹"r"› | Lê. Erro se não existir |
| ‹"w"› | Escreve. **Apaga** o que lá estava |
| ‹"a"› | Acrescenta no fim |
## O padrão: ler, transformar, escrever
~~~
def le_notas(fnome):
    """Linhas do tipo  Ana;17.5  -> lista de tuplos"""
    dados = []
    with open(fnome, encoding="utf-8") as f:
        next(f)                          # salta o cabeçalho
        for linha in f:
            linha = linha.strip()
            if not linha:
                continue
            nome, nota = linha.split(";")
            dados.append((nome, float(nota)))
    return dados

def escreve(fnome, dados):
    with open(fnome, "w", encoding="utf-8") as f:
        for nome, nota in dados:
            f.write(f"{nome:<20}{nota:6.1f}\n")
~~~
Separa sempre a leitura do tratamento. Assim testas cada função sozinha.
## Formas de ler
- ‹for linha in f›: uma de cada vez, com o ‹\n› no fim. É a que deves usar.
- ‹f.read()›: tudo numa string.
- ‹f.readlines()›: lista de linhas.
## Tratar erros
~~~
try:
    dados = le_notas(nome)
except FileNotFoundError:
    print("O ficheiro não existe.")
except ValueError:
    print("Há uma linha mal formatada.")
~~~
Apanha só os erros que esperas. Um ‹except:› vazio esconde os teus próprios erros.
## Argumentos da linha de comandos
~~~
import sys
if len(sys.argv) != 2:
    sys.exit("Uso: python3 prog.py ficheiro")
~~~
## Erros que custam pontos
- Não fazer ‹strip()› e ficar com ‹\n› no último campo.
- Esquecer de converter para ‹int› ou ‹float› e ordenar números como texto.
- ‹split()› corta em qualquer espaço, ‹split(" ")› dá campos vazios se houver dois seguidos.
- ‹f.write› não muda de linha sozinho e só aceita strings.
## Testa-te
? O que dá ‹"a\tb  c\n".split()›?
= ‹['a', 'b', 'c']›.
? Abriste com ‹"w"› um ficheiro com dados e não escreveste nada. O que tem?
= Fica vazio.`,
ord: String.raw`
## O essencial
‹sorted(x)› devolve uma lista nova. ‹x.sort()› altera a lista e devolve ‹None›. Os dois aceitam ‹key› e ‹reverse›.
~~~
alunos = [("Rui", 12), ("Ana", 17), ("Eva", 12)]
sorted(alunos)                              # por nome
sorted(alunos, key=lambda a: a[1])          # por nota
sorted(alunos, key=lambda a: (-a[1], a[0])) # nota a descer, nome a subir
# [('Ana', 17), ('Eva', 12), ('Rui', 12)]
~~~
Vários critérios resolvem-se com um **tuplo** na ‹key›. O sinal menos inverte só os números. A ordenação é estável: em caso de empate, mantém-se a ordem anterior.
## Dicionários
~~~
for nome in sorted(d, key=d.get, reverse=True):
    print(nome, d[nome])
~~~
## Pesquisa sequencial
Percorre até encontrar. No pior caso vê os $n$ elementos.
~~~
def procura(l, x):
    for i, v in enumerate(l):
        if v == x:
            return i
    return -1
~~~
## Pesquisa binária
Só funciona numa lista **ordenada**. Corta o intervalo ao meio em cada passo, por isso faz cerca de $\log_2n$ comparações: um milhão de elementos em 20 passos.
~~~
def binaria(l, x):
    esq, dir = 0, len(l) - 1
    while esq <= dir:
        meio = (esq + dir) // 2
        if l[meio] == x:
            return meio
        if l[meio] < x:
            esq = meio + 1
        else:
            dir = meio - 1
    return -1
~~~
## Algoritmos de ordenação
| Algoritmo | Ideia | Comparações |
| Seleção | Põe o menor do que falta no início | $\approx n^2/2$ |
| Bolha | Troca vizinhos fora de ordem | $\approx n^2/2$ no pior caso |
| Inserção | Insere cada um na parte já ordenada | $\approx n^2/2$ no pior, $n$ se já estiver ordenada |
| ‹sorted› | Fusão adaptativa (Timsort) | $\approx n\log_2n$ |
## Erros que custam pontos
- ‹l = l.sort()›. Fica ‹None›.
- ‹key=len(x)› em vez de ‹key=len›. A chave é a função, não o resultado.
- Pesquisa binária numa lista desordenada.
- Na binária, escrever ‹esq = meio›. Pode não acabar.
## Testa-te
? Ordena palavras pelo comprimento e, em empate, por ordem alfabética.
= ‹sorted(p, key=lambda s: (len(s), s))›.
? Quantos passos faz a binária, no máximo, em 1000 elementos?
= 10, porque $2^{10}=1024$.`,
comp: String.raw`
## O essencial
Uma compreensão constrói uma coleção numa expressão. Lê-se: **o que quero**, para cada elemento, **se** cumprir a condição.
~~~
[x**2 for x in range(5)]                 # [0, 1, 4, 9, 16]
[x for x in l if x % 2 == 0]             # filtra
["par" if x % 2 == 0 else "ímpar" for x in l]   # transforma
{c for c in "banana"}                    # conjunto
{p: len(p) for p in ["sol", "lua"]}      # dicionário
~~~
O ‹if› no fim filtra. O ‹if ... else› no início escolhe o valor.
## Dois ciclos
A ordem é a mesma de ciclos escritos uns dentro dos outros.
~~~
m = [[1, 2], [3, 4]]
[x for linha in m for x in linha]        # [1, 2, 3, 4]
~~~
## Geradores
Com parênteses, os valores são calculados à medida que são pedidos e não ficam em memória. Só se percorrem **uma vez**.
~~~
sum(x*x for x in range(1000))

def pares():
    n = 0
    while True:
        yield n
        n += 2

g = pares()
next(g), next(g), next(g)                # (0, 2, 4)
~~~
‹yield› devolve um valor e fica em pausa até ao próximo ‹next›.
## lambda, map, filter, reduce
~~~
dobro = lambda x: 2 * x
list(map(dobro, [1, 2, 3]))              # [2, 4, 6]
list(filter(lambda x: x > 1, [1, 2, 3])) # [2, 3]

from functools import reduce
reduce(lambda a, b: a * b, [1, 2, 3, 4]) # 24
~~~
‹map› e ‹filter› devolvem iteradores, por isso precisas de ‹list› para ver o resultado.
## any e all
~~~
any(n < 10 for n in notas)   # há alguma negativa?
all(n >= 10 for n in notas)  # passaram todos?
~~~
Com coleção vazia, ‹any› dá ‹False› e ‹all› dá ‹True›.
## Erros que custam pontos
- Percorrer o mesmo gerador duas vezes. À segunda está vazio.
- Pôr o ‹else› no ‹if› do fim. Dá erro de sintaxe.
- Compreensão com três condições e dois ciclos. Escreve o ciclo normal.
## Testa-te
? Escreve com compreensão: as palavras com mais de 3 letras, em maiúsculas.
= ‹[p.upper() for p in palavras if len(p) > 3]›.
? O que dá ‹list(map(len, ["a", "bb"]))›?
= ‹[1, 2]›.`,
rec: String.raw`
## O essencial
Uma função recursiva resolve um problema chamando-se com um problema **mais pequeno**. Tem sempre duas partes:
1. **Caso base:** a resposta imediata, sem nova chamada.
2. **Passo recursivo:** reduz o problema e combina o resultado.
~~~
def fatorial(n):
    if n == 0:
        return 1
    return n * fatorial(n - 1)
~~~
Seguido à mão: ‹fatorial(3) = 3*fatorial(2) = 3*2*fatorial(1) = 3*2*1*fatorial(0) = 6›.
## Como inventar a solução
Assume que a função **já funciona** para o caso mais pequeno. Pergunta só: com essa resposta na mão, o que falta fazer?
## Em listas e strings
Quase sempre é primeiro elemento mais o resto.
~~~
def soma(l):
    if l == []:
        return 0
    return l[0] + soma(l[1:])

def inverte(s):
    if len(s) <= 1:
        return s
    return inverte(s[1:]) + s[0]
~~~
## Em estruturas encaixadas
Aqui a recursividade é mesmo a melhor forma.
~~~
def soma_tudo(l):
    total = 0
    for x in l:
        total += soma_tudo(x) if isinstance(x, list) else x
    return total

soma_tudo([1, [2, [3, 4]], 5])           # 15
~~~
## Euclides
~~~
def mdc(a, b):
    return a if b == 0 else mdc(b, a % b)
~~~
## Cuidado com repetições
A versão direta de Fibonacci repete as mesmas contas e fica lentíssima. Guarda os resultados num dicionário.
~~~
def fib(n, memo={0: 0, 1: 1}):
    if n not in memo:
        memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]
~~~
É um dos raros casos em que o valor por omissão mutável é de propósito.
## Erros que custam pontos
- Falta o caso base, ou nunca se chega lá. Dá ‹RecursionError›.
- Esquecer o ‹return› na chamada recursiva. Devolve ‹None›.
- Não reduzir: ‹soma(l)› a chamar ‹soma(l)›.
## Testa-te
? Quantas chamadas faz ‹mdc(48, 18)› ao todo?
= Quatro: (48,18), (18,12), (12,6), (6,0). O resultado é 6.
? Escreve ‹potencia(b, n)› recursiva.
= ‹1 if n == 0 else b * potencia(b, n-1)›.`
};

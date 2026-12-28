// Exercícios originais. Formato em ex-calc.js. O código das resoluções foi corrido.
EXERCICIOS.fp = {
fun: [
{ n:1, q:String.raw`O que mostra?
~~~
def f(x):
    if x % 2 == 0:
        return x // 2
    return 3 * x + 1

print(f(f(5)))
~~~`, a:['8'], d:['Calcula primeiro a chamada de dentro.'], r:String.raw`‹f(5) = 16› e ‹f(16) = 8›.` },
{ n:2, q:String.raw`Escreve ‹collatz(n)›, que devolve quantos passos demora $n$ a chegar a 1 com esta regra: se é par divide-se por 2, se é ímpar passa a $3n+1$.`,
  d:[String.raw`Não sabes quantas voltas são, por isso usa ‹while›.`],
  r:String.raw`~~~
def collatz(n):
    passos = 0
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        passos += 1
    return passos
~~~
‹collatz(6)› devolve 8.` },
{ n:3, q:String.raw`Escreve ‹primos(n)›, que devolve a lista dos primos até $n$, inclusive. Tenta que seja rápida para $n=10\,000$.`,
  d:[String.raw`Para saber se $k$ é primo basta testar divisores até $\sqrt k$.`, 'E basta testar os primos já encontrados.'],
  r:String.raw`~~~
def primos(n):
    res = []
    for k in range(2, n + 1):
        primo = True
        for p in res:
            if p * p > k:
                break
            if k % p == 0:
                primo = False
                break
        if primo:
            res.append(k)
    return res
~~~` }],
str: [
{ n:1, q:String.raw`Com ‹s = "Universidade"›, quanto é ‹s[3:-4:2]›?`, a:["'vri'",'vri','"vri"'],
  d:[String.raw`Do índice 3 até antes do 8, de 2 em 2.`], r:String.raw`Índices 3, 5, 7: ‹v›, ‹r›, ‹i›. Dá ‹'vri'›.` },
{ n:2, q:String.raw`Escreve ‹iniciais(nome)›: ‹iniciais("Ana Maria da Silva")› devolve ‹"A.M.S."›. Ignora as palavras que começam por minúscula.`,
  d:[String.raw`‹split()› e depois filtra com ‹isupper()›.`],
  r:String.raw`~~~
def iniciais(nome):
    res = ""
    for p in nome.split():
        if p[0].isupper():
            res += p[0] + "."
    return res
~~~` },
{ n:3, q:String.raw`Escreve ‹comprime(s)›, que troca repetições seguidas por letra e número: ‹comprime("aaabcc")› devolve ‹"a3b1c2"›.`,
  d:['Percorre com um contador da repetição atual.', 'Não te esqueças do último grupo, depois do ciclo.'],
  r:String.raw`~~~
def comprime(s):
    if s == "":
        return ""
    res, atual, n = "", s[0], 0
    for c in s:
        if c == atual:
            n += 1
        else:
            res += atual + str(n)
            atual, n = c, 1
    return res + atual + str(n)
~~~` }],
dic: [
{ n:1, q:String.raw`Escreve ‹palavras(texto)›, que devolve um dicionário com o número de vezes que cada palavra aparece, sem distinguir maiúsculas.`,
  d:[String.raw`‹texto.lower().split()›.`, String.raw`‹d.get(p, 0) + 1›.`],
  r:String.raw`~~~
def palavras(texto):
    d = {}
    for p in texto.lower().split():
        d[p] = d.get(p, 0) + 1
    return d
~~~` },
{ n:2, q:String.raw`Tens uma lista de jogos ‹(casa, fora, golos_casa, golos_fora)›. Escreve ‹tabela(jogos)›, que devolve os pontos de cada equipa: 3 por vitória, 1 por empate.`,
  d:['Garante que as equipas que só perdem aparecem com 0.'],
  r:String.raw`~~~
def tabela(jogos):
    pts = {}
    for casa, fora, gc, gf in jogos:
        pts.setdefault(casa, 0)
        pts.setdefault(fora, 0)
        if gc > gf:
            pts[casa] += 3
        elif gc < gf:
            pts[fora] += 3
        else:
            pts[casa] += 1
            pts[fora] += 1
    return pts
~~~` },
{ n:3, q:String.raw`Escreve ‹anagramas(lista)›, que agrupa as palavras que são anagramas umas das outras e devolve só os grupos com mais de uma.`,
  d:['Dois anagramas têm as mesmas letras. Que chave podem partilhar?', String.raw`‹"".join(sorted(p))›.`],
  r:String.raw`~~~
def anagramas(lista):
    grupos = {}
    for p in lista:
        chave = "".join(sorted(p))
        grupos.setdefault(chave, []).append(p)
    return [g for g in grupos.values() if len(g) > 1]
~~~
‹anagramas(["amor", "roma", "sol", "ramo"])› devolve ‹[['amor', 'roma', 'ramo']]›.` }],
fic: [
{ n:1, q:String.raw`Escreve ‹conta_linhas(fnome)›, que devolve quantas linhas não vazias tem um ficheiro.`,
  d:[String.raw`Uma linha vazia ainda tem o ‹\n›.`],
  r:String.raw`~~~
def conta_linhas(fnome):
    n = 0
    with open(fnome, encoding="utf-8") as f:
        for linha in f:
            if linha.strip():
                n += 1
    return n
~~~` },
{ n:2, q:String.raw`Um CSV tem o cabeçalho ‹cidade;dia;temp›. Escreve ‹maximas(fnome)›, que devolve a temperatura máxima de cada cidade.`,
  d:[String.raw`Salta o cabeçalho com ‹next(f)›.`, 'Compara números, não texto.'],
  r:String.raw`~~~
def maximas(fnome):
    res = {}
    with open(fnome, encoding="utf-8") as f:
        next(f)
        for linha in f:
            cidade, _, temp = linha.strip().split(";")
            temp = float(temp)
            if cidade not in res or temp > res[cidade]:
                res[cidade] = temp
    return res
~~~` },
{ n:3, q:String.raw`Escreve ‹relatorio(entrada, saida)›: lê linhas ‹nome;nota1;nota2;...›, ignora as que tiverem notas inválidas e escreve nome e média com uma casa decimal, da maior média para a menor.`,
  d:['Divide em ler, ordenar e escrever.', String.raw`O ‹ValueError› do ‹float› diz-te que a linha é inválida.`],
  r:String.raw`~~~
def relatorio(entrada, saida):
    dados = []
    with open(entrada, encoding="utf-8") as f:
        for linha in f:
            nome, *notas = linha.strip().split(";")
            try:
                notas = [float(n) for n in notas]
            except ValueError:
                continue
            if notas:
                dados.append((nome, sum(notas) / len(notas)))
    dados.sort(key=lambda d: (-d[1], d[0]))
    with open(saida, "w", encoding="utf-8") as f:
        for nome, media in dados:
            f.write(f"{nome:<15}{media:5.1f}\n")
~~~` }],
ord: [
{ n:1, q:String.raw`O que dá ‹sorted(["10", "9", "2"])›?`, a:["['10','2','9']",'["10","2","9"]','10,2,9'],
  d:['São strings.'], r:String.raw`‹['10', '2', '9']›, por ordem alfabética. Para ordenar como números usa ‹key=int›.` },
{ n:2, q:String.raw`‹produtos› é uma lista de ‹(nome, preço, stock)›. Ordena por stock a descer e, em empate, por preço a subir.`,
  d:[String.raw`Tuplo na ‹key›, com sinal menos no stock.`],
  r:String.raw`~~~
def ordena(produtos):
    return sorted(produtos, key=lambda p: (-p[2], p[1]))
~~~` },
{ n:3, q:String.raw`Escreve ‹primeira(l, x)›, que devolve o índice da **primeira** ocorrência de ‹x› numa lista ordenada com repetidos, com pesquisa binária. Devolve -1 se não existir.`,
  d:['Quando encontras, não pares. Continua à esquerda.'],
  r:String.raw`~~~
def primeira(l, x):
    esq, dir, res = 0, len(l) - 1, -1
    while esq <= dir:
        meio = (esq + dir) // 2
        if l[meio] >= x:
            if l[meio] == x:
                res = meio
            dir = meio - 1
        else:
            esq = meio + 1
    return res
~~~` }],
comp: [
{ n:1, q:String.raw`O que dá ‹[a*b for a in [1,2] for b in [3,4]]›?`, a:['[3,4,6,8]','3,4,6,8'],
  d:[String.raw`O ciclo do ‹a› é o de fora.`], r:String.raw`‹[3, 4, 6, 8]›.` },
{ n:2, q:String.raw`Numa só expressão, faz um dicionário com as palavras de ‹l› que começam por vogal e o respetivo comprimento.`,
  d:[String.raw`‹p[0].lower() in "aeiou"›.`],
  r:String.raw`~~~
def vogais(l):
    return {p: len(p) for p in l if p[0].lower() in "aeiou"}
~~~` },
{ n:2, q:String.raw`Transpõe uma matriz, dada como lista de listas, com uma compreensão.`,
  d:['A linha j da transposta é a coluna j.'],
  r:String.raw`~~~
def transposta(m):
    return [[linha[j] for linha in m] for j in range(len(m[0]))]
~~~
Alternativa: ‹[list(c) for c in zip(*m)]›.` },
{ n:3, q:String.raw`Escreve um gerador ‹janelas(l, k)› que produz todas as fatias seguidas de tamanho ‹k›.`,
  d:[String.raw`Há ‹len(l) - k + 1› janelas.`],
  r:String.raw`~~~
def janelas(l, k):
    for i in range(len(l) - k + 1):
        yield l[i:i+k]
~~~
‹max(sum(j) for j in janelas([1, 5, 2, 7], 2))› dá 9.` }],
rec: [
{ n:1, q:String.raw`O que devolve ‹g(4)›?
~~~
def g(n):
    if n == 0:
        return 0
    return n + g(n - 1)
~~~`, a:['10'], d:['4 + 3 + 2 + 1 + 0.'], r:'10. É a soma dos inteiros até n.' },
{ n:2, q:String.raw`Escreve ‹digitos(n)› recursiva, que devolve a soma dos algarismos de $n$.`,
  d:[String.raw`‹n % 10› é o último e ‹n // 10› é o resto do número.`],
  r:String.raw`~~~
def digitos(n):
    if n < 10:
        return n
    return n % 10 + digitos(n // 10)
~~~` },
{ n:3, q:String.raw`Escreve ‹permuta(s)› recursiva, que devolve a lista de todas as permutações de uma string.`,
  d:['Escolhe cada letra para o primeiro lugar.', 'Permuta o resto e junta.'],
  r:String.raw`~~~
def permuta(s):
    if len(s) <= 1:
        return [s]
    res = []
    for i, c in enumerate(s):
        for p in permuta(s[:i] + s[i+1:]):
            res.append(c + p)
    return res
~~~
‹permuta("abc")› tem $3!=6$ elementos.` }]
};

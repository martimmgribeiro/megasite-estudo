// Exercícios originais. Formato em ex-calc.js.
EXERCICIOS.iei = {
lin: [
{ n:1, q:String.raw`Que número octal corresponde a ‹rwxr-x--x›?`, a:['751','0751'], d:['r=4, w=2, x=1, em cada grupo de três.'], r:String.raw`$4+2+1=7$, $4+1=5$ e $1$: ‹751›.` },
{ n:2, q:String.raw`Escreve um comando que mostra os 5 maiores ficheiros da pasta atual, do maior para o menor.`,
  d:[String.raw`‹ls› sabe ordenar por tamanho.`], r:String.raw`~~~
ls -lS | grep '^-' | head -n 5
~~~
‹-S› ordena por tamanho a descer. O ‹grep› fica só com ficheiros normais e tira a linha do total.` },
{ n:3, q:String.raw`Escreve um script que recebe uma pasta e uma extensão e copia todos os ficheiros com essa extensão para ‹backup/›, dizendo quantos copiou.`,
  d:[String.raw`Valida ‹$#› primeiro.`, String.raw`Conta com ‹$((n+1))›.`],
  r:String.raw`~~~
#!/bin/bash
if [ $# -ne 2 ]; then
    echo "Uso: $0 pasta extensao" >&2
    exit 1
fi
mkdir -p backup
n=0
for f in "$1"/*."$2"; do
    if [ -f "$f" ]; then
        cp "$f" backup/
        n=$((n+1))
    fi
done
echo "$n ficheiros copiados"
~~~
O ‹-f› também protege o caso em que não há nenhum ficheiro e o ‹*› fica por expandir.` }],
doc: [
{ n:1, q:String.raw`Corres ‹docker run -d -p 9000:80 nginx›. Que porto da tua máquina abres no browser?`, a:['9000'], d:['A ordem é anfitrião:contentor.'], r:'No 9000. O 80 é dentro do contentor.' },
{ n:2, q:String.raw`Neste Dockerfile, cada mudança no código obriga a reinstalar tudo. Porquê, e como resolves?
~~~
FROM python:3.12-slim
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
CMD ["python", "app.py"]
~~~`, d:['Cada linha é uma camada em cache.', 'Uma camada alterada invalida todas as seguintes.'],
  r:String.raw`O ‹COPY . .› muda sempre que o código muda e invalida o ‹RUN›. Copia primeiro só os requisitos:
~~~
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
~~~` },
{ n:3, q:String.raw`Escreve um ‹compose.yaml› com um Nginx que serve a pasta ‹./site› no porto 8080 e um Redis com dados persistentes.`,
  d:['O site entra como volume de pasta, o Redis com um volume com nome.'],
  r:String.raw`~~~
services:
  web:
    image: nginx
    ports: ["8080:80"]
    volumes: ["./site:/usr/share/nginx/html:ro"]
    depends_on: [cache]
  cache:
    image: redis
    command: redis-server --appendonly yes
    volumes: ["cache:/data"]
volumes:
  cache:
~~~` }],
git: [
{ n:1, q:String.raw`Que comando cria um ramo ‹login› e muda logo para ele?`, a:['git switch -c login','git checkout -b login'], d:[String.raw`‹switch› com uma opção.`], r:String.raw`‹git switch -c login›. A forma antiga é ‹git checkout -b login›.` },
{ n:2, q:String.raw`O ‹main› tem A-B-C. Criaste ‹x› em B e fizeste D. Desenha a história depois de ‹git merge x› no ‹main›. É fast-forward?`,
  d:[String.raw`O ‹main› avançou depois de B?`],
  r:String.raw`~~~
A---B---C---M   main
     \     /
      D---      x
~~~
Não é fast-forward, porque o ‹main› já tem C. Cria-se M, com dois pais: C e D.` },
{ n:3, q:String.raw`Fizeste ‹commit› e ‹push› de um commit que estraga tudo e os teus colegas já o têm. Que comando usas e porquê?`,
  d:['A história partilhada não se reescreve.'], r:String.raw`‹git revert HASH› seguido de ‹git push›. Cria um commit que anula o anterior sem reescrever a história. Um ‹reset› com ‹push --force› deixaria os colegas com histórias diferentes.` }],
net: [
{ n:1, q:String.raw`Quantas máquinas cabem numa rede ‹/27›?`, a:['30'], d:[String.raw`$2^{5}-2$.`], r:'30.' },
{ n:2, q:String.raw`Qual é o endereço de difusão da rede de ‹172.16.5.77/28›?`, a:['172.16.5.79'], d:['Blocos de 16.'], r:String.raw`77 está no bloco de 64 a 79. Rede ‹172.16.5.64›, difusão ‹172.16.5.79›.` },
{ n:3, q:String.raw`Divide ‹192.168.1.0/24› em 4 sub-redes iguais. Escreve a máscara, os endereços e as máquinas de cada uma.`,
  d:['4 sub-redes gastam 2 bits.'], r:String.raw`Máscara ‹/26›, ‹255.255.255.192›, com 62 máquinas cada: ‹.0/26›, ‹.64/26›, ‹.128/26› e ‹.192/26›.` },
{ n:3, q:String.raw`Descreve o que acontece desde que escreves ‹https://www.ua.pt› até veres a página.`,
  d:['DNS, TCP, TLS, HTTP, por esta ordem.'], r:String.raw`1. O browser pergunta ao **DNS** o IP de ‹www.ua.pt›.
2. Abre uma ligação **TCP** ao porto 443 desse IP.
3. Negoceia **TLS**: verifica o certificado e combina as chaves.
4. Envia ‹GET /› por **HTTP**.
5. O servidor responde com 200 e o HTML.
6. O browser lê o HTML, pede CSS, JavaScript e imagens e desenha a página.` }],
web: [
{ n:1, q:String.raw`Que seletor CSS apanha os ‹li› dentro de um elemento com a classe ‹menu›?`, a:['.menu li'], d:['Ponto para classe, espaço para dentro de.'], r:String.raw`‹.menu li›.` },
{ n:2, q:String.raw`Escreve o JavaScript para um botão ‹#mais› que soma 1 ao número mostrado em ‹#n›.`,
  d:[String.raw`‹textContent› é texto. Converte com ‹Number›.`],
  r:String.raw`~~~
const n = document.querySelector("#n");
document.querySelector("#mais").addEventListener("click", () => {
  n.textContent = Number(n.textContent) + 1;
});
~~~` },
{ n:3, q:String.raw`Configura um servidor Nginx para ‹notas.pt› que entrega ficheiros de ‹/srv/notas› e passa ‹/api/› para uma aplicação no porto 8000.`,
  d:[String.raw`Dois blocos ‹location›.`],
  r:String.raw`~~~
server {
    listen 80;
    server_name notas.pt;
    root /srv/notas;
    location / { try_files $uri $uri/ =404; }
    location /api/ { proxy_pass http://localhost:8000; }
}
~~~` }],
dat: [
{ n:1, q:String.raw`Encontra os três erros:
~~~
{nome: "Ana", 'nota': 17, "ativo": True}
~~~`, d:['Compara cada chave e valor com as regras de JSON.'], r:String.raw`A chave ‹nome› não tem aspas, ‹'nota'› tem aspas simples e ‹True› devia ser ‹true›.
~~~
{"nome": "Ana", "nota": 17, "ativo": true}
~~~` },
{ n:2, q:String.raw`Escreve em YAML: ‹{"servico": {"portos": [80, 443], "nome": "web"}}›.`, d:['Indentação com espaços e hífen por elemento.'],
  r:String.raw`~~~
servico:
  portos:
    - 80
    - 443
  nome: web
~~~` },
{ n:3, q:String.raw`Escreve Python que lê ‹notas.csv› (colunas ‹nome,nota›) e grava ‹notas.json› com uma lista de objetos em que a nota é um número.`,
  d:[String.raw`‹csv.DictReader› dá tudo como texto.`],
  r:String.raw`~~~
import csv, json
with open("notas.csv", newline="", encoding="utf-8") as f:
    dados = [{"nome": l["nome"], "nota": float(l["nota"])} for l in csv.DictReader(f)]
with open("notas.json", "w", encoding="utf-8") as f:
    json.dump(dados, f, indent=2, ensure_ascii=False)
~~~` }],
tex: [
{ n:1, q:String.raw`Que comando converte ‹notas.md› em ‹notas.html› completo, com Pandoc?`, a:['pandoc notas.md -s -o notas.html','pandoc -s notas.md -o notas.html','pandoc notas.md -o notas.html -s'], d:[String.raw`‹-s› e ‹-o›.`], r:String.raw`‹pandoc notas.md -s -o notas.html›.` },
{ n:2, q:String.raw`Escreve em LaTeX uma tabela com as colunas Nome e Nota e duas linhas.`, d:[String.raw`‹&› separa colunas e ‹\\› acaba a linha.`],
  r:String.raw`~~~
\begin{tabular}{l r}
  \hline
  Nome & Nota \\
  \hline
  Ana & 17 \\
  Rui & 12 \\
  \hline
\end{tabular}
~~~` },
{ n:2, q:String.raw`Queres que apareça "Aumentou 20% em R&D." O que sai com este código?
~~~
Aumentou 20% em R&D.
~~~`, d:[String.raw`O que faz o ‹%› em LaTeX?`], r:String.raw`Sai só "Aumentou 20". O ‹%› começa um comentário e esconde o resto da linha. Sem o ‹%›, o ‹&› daria erro, porque separa colunas de tabelas. O certo é ‹Aumentou 20\% em R\&D.›` }],
leg: [
{ n:1, q:String.raw`Em quantas horas se comunica uma violação de dados com risco à autoridade de controlo?`, a:['72','72h','72 horas'], d:['São três dias.'], r:'72 horas depois de a conhecer.' },
{ n:2, q:String.raw`Uma loja guarda a morada para entregar uma encomenda. Precisa de consentimento?`, d:['Lembra-te dos seis fundamentos.'], r:'Não. O fundamento é a execução do contrato. Precisaria de outro fundamento, como o consentimento, para usar a morada em publicidade.' },
{ n:2, q:String.raw`Classifica pelo risco no AI Act: filtro de spam, triagem automática de currículos, chatbot de apoio, pontuação social.`, d:['Há um de cada nível.'], r:'Mínimo, elevado, transparência e inaceitável, por esta ordem.' },
{ n:3, q:String.raw`Queres vender um programa fechado. Podes usar uma biblioteca MIT? E uma GPL?`, d:['Uma é permissiva, a outra é copyleft.'], r:'A MIT sim, se mantiveres o aviso de autoria. A GPL não, porque ao distribuíres o programa ele teria de ser GPL, com o código-fonte disponível.' }]
};

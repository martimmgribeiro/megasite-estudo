// Resumos escritos para este site. Marcação: ver texto() em app.js.
RESUMOS.iei = {
lin: String.raw`
## O essencial
A shell lê o que escreves, interpreta e lança programas. A forma é sempre ‹comando opções argumentos›. O sistema de ficheiros é uma única árvore que começa em ‹/›.
| Pasta | O que tem |
| ‹/home› | Pastas pessoais (‹~›) |
| ‹/etc› | Configuração do sistema |
| ‹/bin›, ‹/usr/bin› | Programas |
| ‹/var› | Dados que variam, como registos |
| ‹/tmp› | Temporários |
Caminho **absoluto** começa em ‹/›. **Relativo** parte da pasta atual. ‹.› é a atual e ‹..› a de cima.
## Comandos a saber
| Para | Comando |
| Navegar | ‹pwd›, ‹ls -la›, ‹cd› |
| Criar, copiar, mover, apagar | ‹mkdir -p›, ‹touch›, ‹cp -r›, ‹mv›, ‹rm -r› |
| Ver | ‹cat›, ‹less›, ‹head -n 5›, ‹tail -f› |
| Procurar | ‹find . -name "*.txt"›, ‹grep -r "erro" .› |
| Processos | ‹ps aux›, ‹top›, ‹kill PID› |
| Ajuda | ‹man comando› |
## Permissões
‹-rwxr-x---› lê-se: tipo, dono ‹rwx›, grupo ‹r-x›, outros ‹---›. Em octal, ‹r=4›, ‹w=2›, ‹x=1›, logo é ‹750›.
~~~
chmod 750 script.sh
chmod u+x script.sh      # só acrescenta execução ao dono
sudo chown ana:turma f   # muda dono e grupo
~~~
Numa pasta, ‹x› é poder entrar.
## Redirecionar e encadear
| Símbolo | Efeito |
| ‹>› e ‹>>› | Saída para ficheiro, a substituir ou a acrescentar |
| ‹<› | Entrada a partir de ficheiro |
| ‹2>› | Só os erros |
| ‹|› | A saída de um é a entrada do outro |
~~~
cat acessos.log | grep "404" | sort | uniq -c | sort -nr | head -n 3
~~~
‹uniq› só junta linhas **seguidas**, por isso vem depois de ‹sort›.
## Script
~~~
#!/bin/bash
# conta as linhas de cada ficheiro passado como argumento
if [ $# -eq 0 ]; then
    echo "Uso: $0 ficheiro..." >&2
    exit 1
fi
for f in "$@"; do
    if [ -f "$f" ]; then
        echo "$f: $(wc -l < "$f")"
    fi
done
~~~
‹$1› é o primeiro argumento, ‹$#› quantos são, ‹$@› todos, ‹$?› o código do último comando (0 é sucesso).
## Erros que custam pontos
- Espaços na atribuição. É ‹x=5›, sem espaços.
- Falta de espaços em ‹[ $x -eq 5 ]›. Aí são obrigatórios.
- Variáveis sem aspas quando o nome tem espaços.
- Comparar números com ‹=›. Números usam ‹-eq›, ‹-lt›, ‹-gt›.
## Testa-te
? Que permissões dá ‹chmod 644›?
= ‹rw-r--r--›.
? Como contas quantos ficheiros ‹.py› há nesta pasta e nas de dentro?
= ‹find . -name "*.py" | wc -l›.`,
doc: String.raw`
## O essencial
Virtualizar é correr vários ambientes isolados na mesma máquina.
| | Máquina virtual | Contentor |
| O que isola | Um computador inteiro | Um processo e os seus ficheiros |
| Kernel | O seu próprio | Partilha o do anfitrião |
| Tamanho | Gigabytes | Megabytes |
| Arranque | Dezenas de segundos | Menos de um segundo |
| Isolamento | Mais forte | Mais leve |
Um **hipervisor** gere as máquinas virtuais. Tipo 1 corre direto no hardware (ESXi, Hyper-V). Tipo 2 corre sobre um sistema operativo (VirtualBox).
## Vocabulário do Docker
- **Imagem:** modelo só de leitura, feito em camadas.
- **Contentor:** uma imagem a correr. Apagado o contentor, perde-se o que lá escreveste.
- **Volume:** dados que sobrevivem ao contentor.
- **Registo:** onde se guardam imagens, como o Docker Hub.
## Comandos
~~~
docker build -t app .                 # imagem a partir do Dockerfile
docker run -d -p 8080:80 --name web nginx
docker ps -a                          # todos, mesmo parados
docker logs web
docker exec -it web bash              # entrar no contentor
docker stop web && docker rm web
~~~
Em ‹-p 8080:80›, o primeiro é o porto da **tua máquina** e o segundo o do contentor. Em ‹-v ./site:/usr/share/nginx/html› a ordem é a mesma.
## Dockerfile
~~~
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]
~~~
‹RUN› corre ao **construir** a imagem. ‹CMD› corre ao **arrancar** o contentor. Os requisitos copiam-se antes do código para a camada do ‹pip› ficar em cache quando só o código muda.
## Compose
Descreve vários contentores num ficheiro.
~~~
services:
  web:
    build: .
    ports: ["5000:5000"]
    environment:
      DB_HOST: db
    depends_on: [db]
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: exemplo
    volumes: ["dados:/var/lib/postgresql/data"]
volumes:
  dados:
~~~
‹docker compose up -d› arranca, ‹docker compose down› para e apaga os contentores. Entre si os serviços falam pelo **nome**: a app liga-se a ‹db›.
## Erros que custam pontos
- Dizer que ‹EXPOSE› publica o porto. Só documenta. Quem publica é ‹-p›.
- Ligar a ‹localhost› para chegar a outro contentor.
- Trocar imagem com contentor.
## Testa-te
? ‹docker run -p 3000:80 nginx›. Que endereço abres?
= ‹http://localhost:3000›.
? Apagaste o contentor da base de dados. Quando é que os dados sobrevivem?
= Quando estavam num volume.`,
git: String.raw`
## O essencial
O Git guarda a história de um projeto em **commits**, que são fotografias do estado dos ficheiros. É distribuído: cada pessoa tem a história toda. O GitHub é um serviço que aloja repositórios Git.
## As três zonas
~~~
pasta de trabalho  --git add-->  staging  --git commit-->  repositório local  --git push-->  remoto
~~~
‹git status› diz em que zona está cada ficheiro.
## Comandos do dia a dia
| Para | Comando |
| Começar | ‹git init›, ‹git clone URL› |
| Gravar | ‹git add f›, ‹git commit -m "..."› |
| Ver | ‹git log --oneline --graph›, ‹git diff› |
| Sincronizar | ‹git pull›, ‹git push› |
| Ramos | ‹git switch -c novo›, ‹git switch main›, ‹git merge novo› |
| Tirar do staging | ‹git restore --staged f› |
| Descartar alterações | ‹git restore f› |
| Desfazer um commit publicado | ‹git revert HASH› |
‹git fetch› traz as novidades sem mexer nos teus ficheiros. ‹git pull› é ‹fetch› mais ‹merge›.
## Ramos
Um ramo é só um ponteiro para um commit. ‹HEAD› diz onde estás.
~~~
A---B---C      main
     \
      D---E    login
~~~
- **Fast-forward:** se o ‹main› não avançou, o merge só move o ponteiro.
- **Merge commit:** se os dois avançaram, cria-se um commit com dois pais.
- **Rebase:** reescreve D e E por cima de C. A história fica em linha, mas os commits passam a ser outros. Não o faças em commits já partilhados.
## Conflitos
Acontecem quando os dois ramos mudam as mesmas linhas.
~~~
<<<<<<< HEAD
cor = "azul"
=======
cor = "verde"
>>>>>>> login
~~~
Escolhe o que fica, apaga as marcas, faz ‹git add› e ‹git commit›.
## GitHub
- **Fork:** cópia do repositório na tua conta.
- **Pull request:** pedido para juntar um ramo, com revisão e discussão.
- **Issue:** tarefa ou problema por resolver.
## Erros que custam pontos
- Confundir ‹git add› com ‹git commit›.
- Dizer que Git e GitHub são a mesma coisa.
- Pôr palavras-passe no repositório. Ficam na história mesmo depois de apagadas. Usa ‹.gitignore› antes.
## Testa-te
? Alteraste um ficheiro e fizeste ‹commit› sem ‹add›. O que acontece?
= A alteração não entra no commit.
? Qual a diferença entre ‹revert› e ‹reset›?
= ‹revert› cria um commit que anula outro. ‹reset› move o ramo para trás e reescreve a história.`,
net: String.raw`
## O essencial
As redes organizam-se em camadas, e cada uma só fala com a de baixo.
| Camada TCP/IP | Para quê | Exemplos |
| Aplicação | O que o programa quer dizer | HTTP, DNS, SSH |
| Transporte | De programa a programa, por portos | TCP, UDP |
| Internet | De máquina a máquina, por endereços | IP |
| Ligação | Dentro da mesma rede local | Ethernet, Wi-Fi |
**TCP** garante entrega e ordem e abre uma ligação. **UDP** não garante, mas é mais leve. Serve para vídeo, voz e jogos.
## Endereços IPv4 e máscaras
São 32 bits. ‹/n› diz quantos são da rede. Os restantes são das máquinas.
$$\text{máquinas}=2^{32-n}-2$$
Tiram-se dois: o endereço da rede e o de difusão.
## Exemplo: 192.168.10.100/26
1. Sobram $32-26=6$ bits, ou seja blocos de $2^6=64$.
2. Os blocos começam em 0, 64, 128 e 192. O 100 está no que começa em 64.
3. Rede ‹192.168.10.64›, difusão ‹192.168.10.127›, máquinas de ‹.65› a ‹.126›, 62 ao todo.
4. Máscara ‹255.255.255.192›.
Redes privadas: ‹10.0.0.0/8›, ‹172.16.0.0/12› e ‹192.168.0.0/16›. O **NAT** deixa-as partilhar um endereço público.
## Quem faz o quê
- **DNS** traduz nomes em endereços IP.
- **DHCP** dá o endereço às máquinas que chegam.
- **Router** liga redes diferentes. **Switch** liga máquinas da mesma rede.
Portos comuns: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS.
## Sockets
Um socket é a ponta de uma comunicação: IP mais porto.
~~~
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)   # TCP
s.connect(("example.org", 80))
s.sendall(b"GET / HTTP/1.1\r\nHost: example.org\r\nConnection: close\r\n\r\n")
print(s.recv(1024).decode())
s.close()
~~~
O servidor faz ‹bind›, ‹listen› e ‹accept›. O cliente faz ‹connect›.
## APIs REST
| Método | Faz |
| ‹GET› | Lê |
| ‹POST› | Cria |
| ‹PUT› e ‹PATCH› | Substitui, altera |
| ‹DELETE› | Apaga |
Respostas: 200 sucesso, 201 criado, 301 mudou, 400 pedido inválido, 401 sem autenticação, 403 proibido, 404 não existe, 500 erro do servidor.
## Erros que custam pontos
- Esquecer de tirar os dois endereços reservados.
- Dizer que o DNS dá endereços às máquinas. Isso é o DHCP.
## Testa-te
? Quantas máquinas cabem numa ‹/28›?
= $2^4-2=14$.
? ‹10.0.5.9› e ‹10.0.6.9› com máscara ‹/24› estão na mesma rede?
= Não. Com ‹/16› estariam.`,
web: String.raw`
## O essencial
**HTML** dá a estrutura, **CSS** o aspeto e **JavaScript** o comportamento. O browser pede os ficheiros por HTTP a um servidor web e monta a página.
## HTML
~~~
<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="utf-8">
  <title>Notas</title>
  <link rel="stylesheet" href="estilo.css">
</head>
<body>
  <h1 id="titulo">Notas</h1>
  <ul class="lista"><li>Ana</li></ul>
  <button>Contar</button>
  <script src="app.js"></script>
</body>
</html>
~~~
Usa etiquetas com significado: ‹header›, ‹nav›, ‹main›, ‹footer›.
## CSS
~~~
.lista li { color: #333; margin: 8px; }
#titulo   { font-size: 2rem; }
@media (max-width: 600px) { .lista { padding: 0; } }
~~~
‹.› é classe, ‹#› é id, espaço é "dentro de". Quando há conflito ganha o mais específico: id, depois classe, depois etiqueta. Em empate ganha a última regra.
O modelo de caixa, de dentro para fora: conteúdo, ‹padding›, ‹border›, ‹margin›.
## JavaScript
~~~
const b = document.querySelector("button");
b.addEventListener("click", () => {
  const n = document.querySelectorAll(".lista li").length;
  document.querySelector("#titulo").textContent = "Total: " + n;
});

const r = await fetch("/api/notas");
const notas = await r.json();
~~~
O **DOM** é a árvore de elementos que o JavaScript lê e altera. ‹fetch› é assíncrono: a página não para à espera.
## Servidores web
Um servidor **estático** entrega ficheiros. Um **dinâmico** corre código e gera a resposta.
~~~
server {
    listen 80;
    server_name exemplo.pt;
    root /var/www/site;
    location / { try_files $uri $uri/ =404; }
    location /api/ { proxy_pass http://localhost:5000; }
}
~~~
Aqui o Nginx entrega o site e encaminha ‹/api/› para outra aplicação. A isso chama-se **proxy inverso**. O Apache faz o mesmo papel, configura-se com ‹VirtualHost› e aceita ‹.htaccess› por pasta.
HTTPS é HTTP dentro de TLS: cifra os dados e prova a identidade do servidor com um certificado.
## Erros que custam pontos
- Repetir o mesmo ‹id› na página.
- Confundir ‹padding› (dentro) com ‹margin› (fora).
- Dizer que o JavaScript do browser corre no servidor.
## Testa-te
? Que cor ganha em ‹<p id="a" class="b">› com ‹#a{color:red}› e ‹.b{color:blue}›?
= Vermelho, porque o id é mais específico.
? Que ficheiro entrega o Nginx quando pedes ‹/fotos/a.jpg› no exemplo?
= ‹/var/www/site/fotos/a.jpg›.`,
dat: String.raw`
## O essencial
Três formatos de texto para guardar e trocar dados. Os mesmos dados em cada um:
**JSON**
~~~
{"alunos": [{"nome": "Ana", "nota": 17, "ativo": true},
            {"nome": "Rui", "nota": 12, "ativo": false}]}
~~~
**YAML**
~~~
alunos:
  - nome: Ana
    nota: 17
    ativo: true
  - nome: Rui
    nota: 12
    ativo: false
~~~
**CSV**
~~~
nome,nota,ativo
Ana,17,true
Rui,12,false
~~~
| | JSON | YAML | CSV |
| Estrutura | Encaixada | Encaixada | Só tabela |
| Tipos | Sim | Sim | Não, é tudo texto |
| Comentários | Não | Sim, com ‹#› | Não |
| Uso típico | APIs | Configuração | Folhas de cálculo |
## Regras de JSON
- Texto e chaves sempre com aspas **duplas**.
- Sem vírgula depois do último elemento.
- Só há objeto, lista, texto, número, ‹true›, ‹false› e ‹null›.
## Em Python
~~~
import json, csv
with open("d.json") as f:
    d = json.load(f)                 # ficheiro -> dicionário
texto = json.dumps(d, indent=2)      # dicionário -> texto

with open("d.csv", newline="") as f:
    for linha in csv.DictReader(f):
        print(linha["nome"], int(linha["nota"]))
~~~
‹load› e ‹dump› trabalham com ficheiros. ‹loads› e ‹dumps›, com o s, trabalham com strings.
## Visualizar
| Pergunta | Gráfico |
| Comparar categorias | Barras |
| Evolução no tempo | Linhas |
| Relação entre duas variáveis | Dispersão |
| Distribuição de valores | Histograma |
~~~
import matplotlib.pyplot as plt
plt.bar(["Ana", "Rui"], [17, 12])
plt.ylabel("Nota")
plt.title("Notas do teste")
plt.savefig("notas.png")
~~~
Um gráfico precisa de título, eixos com nome e unidades. Nas barras o eixo começa em zero.
## Erros que custam pontos
- Aspas simples ou vírgula a mais em JSON.
- Tabs no YAML. A indentação é só com espaços.
- Somar colunas de CSV sem converter para número.
## Testa-te
? É JSON válido: ‹{'a': 1,}›?
= Não. Tem aspas simples e uma vírgula a mais.
? Que formato escolhes para configurar serviços, com comentários?
= YAML, como no Docker Compose.`,
tex: String.raw`
## O essencial
Nos três escreves texto simples e separas o **conteúdo** do **aspeto**. Por ser texto, funciona bem com o Git.
| | Markdown | LaTeX |
| Serve para | Notas, README, páginas | Artigos, relatórios, fórmulas |
| Curva de aprendizagem | Minutos | Dias |
| Controlo do aspeto | Pouco | Total |
## Markdown
~~~
# Título
## Secção
Texto com **negrito**, *itálico* e [ligação](https://ua.pt).

- item
- outro

1. primeiro

![Legenda](foto.png)

| Nome | Nota |
|------|------|
| Ana  | 17   |
~~~
Código dentro da linha leva um acento grave de cada lado. Um bloco leva três, antes e depois.
## LaTeX
~~~
\documentclass{article}
\usepackage[utf8]{inputenc}
\usepackage[portuguese]{babel}
\usepackage{graphicx}
\title{Relatório}
\author{Autor}
\begin{document}
\maketitle
\tableofcontents
\section{Introdução}\label{sec:intro}
Como se vê em~\cite{knuth}, na Secção~\ref{sec:intro}:
\begin{equation}
  E = mc^2
\end{equation}
\begin{itemize}
  \item primeiro ponto
\end{itemize}
\end{document}
~~~
Antes de ‹\begin{document}› é o **preâmbulo**, com a classe e os pacotes. ‹\label› dá um nome e ‹\ref› refere-o. A numeração faz-se sozinha, e por isso é preciso compilar mais do que uma vez. As referências ficam num ficheiro ‹.bib›.
## Pandoc
Converte entre formatos.
~~~
pandoc relatorio.md -o relatorio.pdf
pandoc relatorio.md -o relatorio.docx
pandoc relatorio.md -s --toc -o relatorio.html
~~~
‹-o› diz a saída e o formato sai da extensão. ‹-s› cria um documento completo e ‹--toc› junta o índice. Para PDF, por omissão, precisas de LaTeX instalado.
## Erros que custam pontos
- Esquecer a linha em branco antes de uma lista em Markdown.
- Em LaTeX, escrever ‹%›, ‹&›, ‹_› ou ‹#› sem a barra ‹\› antes.
- ‹\begin› sem o ‹\end› correspondente.
## Testa-te
? Porque aparece ‹??› em vez do número de uma secção?
= Falta compilar outra vez, ou a ‹\label› não existe.
? Como convertes ‹a.md› em Word?
= ‹pandoc a.md -o a.docx›.`,
leg: String.raw`
## RGPD
É o regulamento europeu de proteção de dados pessoais, em aplicação desde 25 de maio de 2018. **Dado pessoal** é qualquer informação sobre uma pessoa identificada ou identificável: nome, email, IP, localização.
- **Titular:** a pessoa a quem os dados pertencem.
- **Responsável:** quem decide para quê e como se tratam.
- **Subcontratante:** quem trata por conta do responsável.
**Princípios:** licitude e transparência, finalidade definida, minimização, exatidão, conservação limitada, segurança e responsabilidade.
**Fundamentos para tratar:** consentimento, contrato, obrigação legal, interesses vitais, interesse público e interesse legítimo. O consentimento é só um deles.
**Direitos:** acesso, retificação, apagamento, limitação, portabilidade e oposição.
Saúde, religião, biometria, orientação sexual e opinião política são **categorias especiais**, com proibição por regra e exceções.
Uma violação de dados comunica-se à autoridade em **72 horas**, se houver risco para as pessoas. Em Portugal é a CNPD. As coimas vão até 20 milhões de euros ou 4% do volume de negócios mundial, o que for maior.
## AI Act
Regulamento (UE) 2024/1689. Regula a IA pelo **risco** da utilização.
| Risco | Exemplos | Consequência |
| Inaceitável | Pontuação social, manipulação prejudicial | Proibido |
| Elevado | Recrutamento, crédito, avaliação de alunos, dispositivos médicos | Obrigações fortes: gestão de risco, dados, registo, supervisão humana |
| Transparência | Chatbots, deepfakes | Avisar as pessoas |
| Mínimo | Filtros de spam, jogos | Sem obrigações novas |
Entrou em vigor em agosto de 2024 e aplica-se por fases. Em julho de 2026 as datas do risco elevado foram adiadas: 2 de dezembro de 2027 para os sistemas autónomos e 2 de agosto de 2028 para os que são componentes de produtos. Os slides da cadeira podem ter as datas antigas. No exame, segue o que foi dado na aula.
## Propriedade intelectual
- **Direito de autor:** protege a expressão, incluindo o código. Nasce com a obra, sem registo.
- **Patente:** protege uma invenção técnica durante 20 anos, com registo.
- **Marca:** protege sinais que distinguem produtos.
Código sem licença **não** é livre: ninguém o pode reutilizar só por estar público.
| Licença | O que exige |
| MIT, BSD | Manter o aviso de autoria |
| Apache 2.0 | O mesmo, e dá direitos sobre patentes |
| GPL | O que distribuíres com esse código tem de ser GPL (copyleft) |
| CC BY | Atribuir a autoria |
| CC BY-SA, BY-NC, BY-ND | Partilhar igual, não comercial, sem derivados |
## Erros que custam pontos
- Dizer que o RGPD exige sempre consentimento.
- Confundir dados **anonimizados** (fora do RGPD) com **pseudonimizados** (dentro).
- Dizer que software livre é software grátis.
## Testa-te
? Usas uma biblioteca GPL num programa que distribuis. O que implica?
= Tens de distribuir o programa sob a GPL, com o código-fonte.
? Uma app pede a tua data de nascimento para mostrar o tempo. Que princípio viola?
= A minimização dos dados.`
};

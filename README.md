# Época de exames

Site para organizar o estudo para os exames de janeiro de cinco cadeiras do 1.º ano de Engenharia Informática: AC, ALGA, FP, Cálculo e IEI.

- **Calendário do mês** com provas, prazos e sessões, uma cor por cadeira.
- **Plano diário** com sessões de 30 minutos e contador. Cada dia pode ser editado e o Claude pode sugerir trocas.
- **Resumos e exercícios** de todos os temas, com dicas e resolução.
- **Simulacros** com tempo contado e nota.
- **Python na página**, com testes automáticos.
- **Contagem decrescente** para a próxima prova.
- **Dúvidas**: cada dúvida abre uma conversa no teu projeto do Claude, ao lado do site, e fica registada por cadeira.
- **Chat rápido** com o Claude num painel à direita, com a tua chave da API.
- **Atalhos** para o eLearning, o horário e os materiais das aulas.
- **Notas**: quanto falta tirar em cada prova.

Não precisa de instalação nem de servidor próprio. As notas e o progresso ficam só no navegador de quem usa o site. A exceção é a conversa com o Claude: cada pergunta vai para a API da Anthropic com a página aberta, as datas das provas e a nota que falta em cada uma. A chave da API fica só no navegador e não entra na cópia dos dados. Em Notas dá para guardar uma cópia e abri-la noutro dispositivo. O site abre com uma password, que também decifra as notas do autor em `notas.json`.

Para correr no computador: `python3 -m http.server` nesta pasta e abrir `http://localhost:8000`.

Os pesos, os simulacros e os resumos são material de estudo, não são material oficial das cadeiras. Confirma sempre as datas e as regras no guião.

## Bibliotecas

[KaTeX](https://github.com/KaTeX/KaTeX) (MIT) em `katex/`, [Geist](https://github.com/vercel/geist-font) (OFL) em `letra/`, [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript) (MIT) em `anthropic.js` e [Pyodide](https://github.com/pyodide/pyodide) (MPL 2.0) em `py/`.

# Época de exames

Site para organizar o estudo para os exames de janeiro de cinco cadeiras do 1.º ano de Engenharia Informática: AC, ALGA, FP, Cálculo e IEI.

- **Calendário do mês** com provas, prazos e sessões, uma cor por cadeira.
- **Plano diário** com sessões de 30 minutos e contador. Cada dia pode ser editado e há uma análise com regras fixas que diz o que mudar.
- **Resumos e exercícios** de todos os temas, com dicas e resolução.
- **Simulacros** com tempo contado e nota.
- **Python na página**, com testes automáticos.
- **Contagem decrescente** para a próxima prova.
- **Dúvidas** por cadeira, com a conversa que as resolveu e o que ficou claro.
- **Gemini** num painel à direita: vê o plano, as notas e os resumos, responde a dúvidas e muda sessões quando lho pedem. Usa a tua chave da API do Gemini, que tem versão gratuita.
- **Atalhos** para o eLearning, o horário e os materiais das aulas.
- **Notas**: quanto falta tirar em cada prova.

Não precisa de instalação nem de servidor próprio. As notas e o progresso ficam só no navegador de quem usa o site. A exceção é o Gemini: cada pergunta segue para o Google com os dados do site, incluindo notas, plano e dúvidas. A chave da API fica só no navegador e não entra na cópia dos dados. Em Notas dá para guardar uma cópia e abri-la noutro dispositivo. O site abre com uma password, que também decifra as notas do autor em `notas.json`.

Para correr no computador: `python3 -m http.server` nesta pasta e abrir `http://localhost:8000`.

Os pesos, os simulacros e os resumos são material de estudo, não são material oficial das cadeiras. Confirma sempre as datas e as regras no guião.

## Bibliotecas

[KaTeX](https://github.com/KaTeX/KaTeX) (MIT) em `katex/`, [Geist](https://github.com/vercel/geist-font) (OFL) em `letra/` e [Pyodide](https://github.com/pyodide/pyodide) (MPL 2.0) em `py/`.

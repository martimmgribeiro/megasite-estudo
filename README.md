# Megasite de estudo

Site para organizar o estudo para os exames de janeiro de cinco cadeiras do 1.º ano de Engenharia Informática: AC, ALGA, FP, Cálculo e IEI.

- **Plano diário** com sessões de 30 minutos e contador.
- **Resumos e exercícios** de todos os temas, com dicas e resolução.
- **Simulacros** com tempo contado e nota.
- **Python na página**, com testes automáticos.
- **Notas**: quanto falta tirar em cada prova.

Não precisa de instalação nem de servidor próprio. As notas e o progresso ficam só no navegador de quem usa o site e nunca são enviados. Em Notas dá para guardar uma cópia e abri-la noutro dispositivo. O ficheiro `notas.json` está cifrado e só abre com a password do autor.

Para correr no computador: `python3 -m http.server` nesta pasta e abrir `http://localhost:8000`.

Os pesos, os simulacros e os resumos são material de estudo, não são material oficial das cadeiras. Confirma sempre as datas e as regras no guião.

## Bibliotecas

[KaTeX](https://github.com/KaTeX/KaTeX) (MIT) em `katex/` e [Pyodide](https://github.com/pyodide/pyodide) (MPL 2.0) em `py/`.

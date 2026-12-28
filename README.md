# Nebula Ecosystem Extensions

Extensões oficiais do VS Code para as linguagens da Korczak Technologies.

## Estrutura
- `Nebula/`: extensão Nebula (`.nbx`).
- `NML/`: extensão Nebula Markup Language (`.nml`).
- `NSL/`: extensão Nebula Stylish Language (`.nsl`).

Cada pasta gera um VSIX independente. A distribuição Open VSX foi removida; os três pacotes usam exclusivamente o publisher `KorczakTechnologiesBR`.

## Empacotamento
Requisitos: Node.js 22 e npm.

```sh
cd Nebula && npm install && npm test && npm run package:ci
cd ../NML && npm install && npm test && npm run package:ci
cd ../NSL && npm install && npm test && npm run package:ci
```

Os VSIX são gerados na pasta de cada extensão. NML e NSL incluem realce, autocomplete, snippets e diagnósticos locais básicos. Esses diagnósticos não substituem os compiladores oficiais.

## Licença
Consulte `LICENSE`.

# Nebula Extension

Extensão oficial da linguagem Nebula, distribuída em dois pacotes VSIX: um para o Visual Studio Code (`KorczakTechnologiesBR`) e outro para o Open VSX (`korczaktechnologies`). Ambos oferecem os mesmos recursos de edição e execução de arquivos `.nbx`, preservando os três temas visuais.

## Recursos

- Reconhecimento automático de arquivos `.nbx`.
- Syntax highlighting para palavras-chave, tipos, funções, operadores, strings, números, comentários e delimitadores.
- Autocomplete para palavras-chave, tipos, funções nativas, módulos e símbolos declarados no arquivo.
- Snippets para declarações, funções, estruturas, condicionais, laços, tratamento de erros e operações comuns.
- Diagnósticos locais para delimitadores incorretos ou não fechados e declarações duplicadas.
- Comando **Nebula: Executar arquivo atual**, que abre o terminal integrado e executa `nebula run caminho/arquivo.nbx`.
- Temas Nebula Vibrante, Nebula Clássico e Nebula Claro.

## Compilador

O compilador não é distribuído dentro da extensão. Instale o CLI Nebula separadamente e deixe o executável `nebula` disponível no `PATH`. A extensão não instala, baixa, compila nem mantém uma cópia própria do compilador.

No terminal integrado, também é possível executar diretamente:

```sh
nebula run arquivo.nbx
```

## Desenvolvimento

Requisitos: Node.js, npm e Visual Studio Code.

```sh
npm install
npm run check-types
npm test
npm run compile
npm run package:ci
npm run package:openvsx
```

## Pacotes

- `nbx-language.vsix`: pacote destinado ao Visual Studio Code, com publisher `KorczakTechnologiesBR`.
- `nbx-language-openvsx.vsix`: pacote destinado ao Open VSX, com publisher `korczaktechnologies`.

O empacotamento Open VSX altera o publisher somente durante a geração do segundo arquivo e restaura o `package.json` original ao terminar. Assim, os dois identificadores permanecem separados sem mudar o pacote destinado ao Visual Studio Code.

## Estrutura

```text
src/
  commands/execution.ts
  diagnostics/index.ts
  extension.ts
  providers/completion/
syntaxes/
snippets/
themes/
icons/
test/unit/
```

O compilador e a especificação da linguagem permanecem no repositório [korczaktech/Nebula](https://github.com/korczaktech/Nebula).

## Licença

Consulte `LICENSE`.

# Pages

Este projeto usa o App Router do Next.js, portanto os arquivos de rota ficam em
`src/app`. A pasta `src/pages` não deve conter arquivos `.tsx`, pois isso ativaria
o Pages Router e criaria rotas paralelas acidentalmente.

Componentes completos de página ficam em `src/features/*/pages` e são
reexportados pelos arquivos mínimos de `src/app`.

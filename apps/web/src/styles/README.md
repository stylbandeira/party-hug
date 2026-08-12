# Design tokens

`design-tokens.css` é a fonte única dos valores visuais da aplicação Web. As
cores de marca e os tokens semânticos acompanham
`apps/mobile/src/core/theme/color-tokens.ts`; espaçamentos e raios acompanham o
`theme.ts` do Mobile.

Componentes e páginas devem consumir aliases semânticos, como
`--color-primary`, `--color-surface`, `--space-md`, `--radius-md` e
`--shadow-card`, sem declarar cores literais.

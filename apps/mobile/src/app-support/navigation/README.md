# Padrão de navegação

O aplicativo usa Expo Router com dois níveis de navegação autenticada:

- **Telas principais** (`Home`, `Perfil` e `Histórico`): exibem o header com acesso ao
  menu. A entrada **Início** do menu é a única ação explícita de retorno à Home e
  navega para `ROUTES.home`.
- **Telas internas** (por exemplo, `HistoryDetails`): usam
  `AuthenticatedScreen navigationLevel="detail"`. O `AppHeader` acrescenta o `BackButton`
  padronizado **Voltar**, que chama `router.back()` para preservar a pilha e não substitui a ação
  **Início** do menu.

Não devem ser criados botões locais alternativos para Home ou para voltar. Novas telas
principais usam o valor padrão `navigationLevel="main"`; novas telas internas usam
`navigationLevel="detail"`. Todos os destinos continuam centralizados e tipados em
`routes.ts`.

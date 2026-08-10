# Padrão de navegação

O aplicativo usa Expo Router com dois níveis de navegação autenticada:

- **Telas principais** (`Home`, `Perfil` e `Histórico`): exibem o header com acesso ao
  menu. A entrada **Início** do menu é a única ação explícita de retorno à Home e
  chama `navigateToHome()`. Essa ação usa `router.dismissTo(ROUTES.home)`: retorna à Home
  existente na pilha ou substitui a tela atual quando ela não existe, como em um deep link.
  Por isso, acioná-la várias vezes não empilha novas instâncias da Home.
- **Telas internas** (por exemplo, `HistoryDetails`): usam
  `AuthenticatedScreen navigationLevel="detail"`. O `AppHeader` acrescenta o `BackButton`
  padronizado **Voltar**, que chama `router.back()` para preservar a pilha e não substitui a ação
  **Início** do menu.

`back()` é reservado ao retorno contextual: ele leva à tela visitada anteriormente e mantém a
semântica do botão físico do Android. O aplicativo não intercepta o evento nativo de voltar.
Para retornar deliberadamente à raiz autenticada, deve-se usar somente `navigateToHome()`;
`push('/home')`, `navigate('/home')` e implementações locais dessa ação não devem ser usados.

Não devem ser criados botões locais alternativos para Home ou para voltar. Novas telas
principais usam o valor padrão `navigationLevel="main"`; novas telas internas usam
`navigationLevel="detail"`. Todos os destinos continuam centralizados e tipados em
`routes.ts`.

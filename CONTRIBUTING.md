# Contribuindo com o Party Hug

Crie branches a partir de `develop`, usando nomes como `feature/api-payments`,
`fix/users-mobile-login`, `refactor/web-navigation` ou `chore/update-dependencies`.
Abra os PRs de trabalho para `develop`. O merge nessa branch é sempre **squash**.

Use Conventional Commits nos commits e no título do PR:

```text
feat(api): add payment authorization
fix(users-mobile): restore expired session
feat(admin-mobile)!: change checkout contract
chore(web): update dependencies
```

Tipos aceitos: `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `build`, `ci`,
`chore` e `revert`. O scope é opcional. Use `!` ou o rodapé `BREAKING CHANGE:`
para alterações incompatíveis. O título do PR vira o título do commit de squash;
o corpo do PR vira seu corpo, preservando os rodapés de breaking changes.
O check obrigatório `Validate semantic PR title` exige o formato semântico no
título dos PRs para `develop`. Preserve esse título ao confirmar o squash.
Recomenda-se usar o mesmo formato nos commits intermediários.

O CI existente de API, Web e Mobile executa nos PRs para `develop` e nos pushes
relevantes nessa branch. Execute localmente os checks da aplicação afetada antes
de solicitar revisão. Esta configuração não acrescenta checks de aplicação.

Para promover as alterações, abra um PR **de `develop` para `main`** e use
**merge commit** para preservar o histórico entre as branches permanentes.
O único check obrigatório de promoção verifica a branch e o repositório de
origem. Não há testes, lint ou build no fluxo de promoção.

`develop` e `main` exigem PR, resolução de conversas e bloqueiam exclusão e
force push, inclusive para administradores sem alteração explícita das regras.
Não há aprovação obrigatória de outro usuário nem bypass configurado.
A exclusão automática permanece ligada para branches de trabalho; a proteção
contra exclusão mantém `develop` após a promoção.

Consulte [versionamento e configuração do GitHub](docs/VERSIONING.md).

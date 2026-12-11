# Versionamento e branches

O fluxo segue o modelo do `oiai-platform`, adaptado às quatro aplicações:

```text
feature/fix/chore → PR com squash → develop
                                     ↑
                         PRs de versão do Release Please
                                     ↓
                         PR com merge commit → main
```

## Releases independentes

| Aplicação | Versão inicial do manifesto | Fonte da versão | Tag |
| --- | --- | --- | --- |
| API | 0.1.0 | `apps/api/VERSION` | `api-vX.Y.Z` |
| Web | 0.1.0 | `apps/web/package.json` | `web-vX.Y.Z` |
| Mobile Cliente | 1.0.0 | `apps/users-mobile/package.json` | `users-mobile-vX.Y.Z` |
| Mobile Vendedor | 1.0.0 | `apps/admin-mobile/package.json` | `admin-mobile-vX.Y.Z` |

As versões existentes de Web e Mobile são preservadas. A API recebe uma versão
inicial 0.1.0, pois não possuía versão declarada. `bootstrap-sha` delimita o
histórico anterior à adoção da automação; ele não cria tags retroativas.

O Release Please acompanha `develop` e abre PRs separados por aplicação, com
atualizações de versão e `CHANGELOG.md`. Ao integrar esses PRs em `develop`,
ele cria as tags e GitHub Releases. A seleção dos componentes considera os
arquivos alterados, não apenas o scope do commit.

`fix` e `perf` geram patch; `feat` gera minor; breaking changes geram major.
Para versões anteriores a 1.0.0, o Release Please usa por padrão minor para
breaking changes. Os demais tipos visíveis configurados no changelog também
podem gerar uma release patch.

Nos apps mobile, a anotação `x-release-please-version` mantém o `version` do
`app.config.ts` sincronizado com `package.json`. Ela não gerencia `versionCode`
ou `buildNumber` nativos. Não remova a anotação.

Tags e releases são registros de versão em `develop`; esta configuração não
adiciona deploy, publicação nas lojas ou promoção automática para `main`.

## Token da automação

O workflow usa `GITHUB_TOKEN` com permissões de escrita limitadas ao job de
release. Em Settings → Actions → General, a opção **Allow GitHub Actions to
create and approve pull requests** precisa estar habilitada para permitir a
criação dos PRs. A automação não aprova nem faz merge de PRs.

Diferentemente da origem, não é necessária uma chave privada de GitHub App.
PRs criados pelo `GITHUB_TOKEN` não disparam workflows `pull_request`, portanto
os PRs automáticos de versão não executam o CI da aplicação. Os rulesets não
exigem checks de aplicação em `develop`; o push após seu merge executa o CI aplicável.
O próprio job de release valida o título dos PRs que cria e publica o status
semântico obrigatório, sem aprová-los ou integrá-los automaticamente.
Se checks de PR se tornarem obrigatórios no futuro, configure uma GitHub App
como na origem para que os PRs da automação disparem esses workflows.

## Regras do repositório

Os rulesets versionados ficam em `.github/rulesets/`. `develop` aceita apenas
squash e exige o check `Validate semantic PR title`. O GitHub rejeitou a regra
nativa `commit_message_pattern` neste repositório, portanto o formato é validado
no título do PR, usado por padrão no squash. Preserve esse título no merge;
essa validação não impede um mantenedor de editar manualmente a mensagem final.
`main` aceita apenas merge commit e exige o check
`Validate promotion source`, associado ao GitHub Actions, que aceita somente
`develop` do próprio repositório. PRs de forks com uma branch chamada `develop`
também são recusados. O workflow usa `pull_request_target`, sem checkout ou
execução de código da branch de origem e com token somente de leitura.

O GitHub bloqueia `pull_request_target` por padrão em repositórios públicos.
A política em `.github/actions-policies/pr-metadata.json` permite esse evento
somente para `promotion-policy.yml` e `semantic-policy.yml`. Os demais workflows
continuam sujeitos à política padrão. Os dois checks leem apenas metadados do
PR e não usam secrets, checkout, caches ou código da branch de origem.

As três validações de aplicação existentes são direcionadas a `develop`.
Nenhuma delas é exigida ou executada para a promoção `develop → main`.
Os rulesets não configuram aprovação obrigatória, bypass ou checks de aplicação.

Após as duas branches e o workflow de promoção existirem em `main`, um
administrador autenticado pelo GitHub CLI pode aplicar ou reaplicar a
configuração idempotente:

```bash
python3 scripts/configure-repository.py
```

O script mantém `main` como branch padrão, habilita squash e merge no repositório
e restringe os métodos por branch. Ele mantém a exclusão automática de branches
de trabalho e protege as duas branches permanentes contra exclusão e force push.
Também habilita a permissão necessária para o Release Please abrir PRs, mantendo
o token padrão dos workflows em modo de leitura.

Não há diagramas `.puml` neste repositório. A mudança trata do fluxo de
contribuição e releases e não altera componentes, APIs ou fluxos da aplicação.

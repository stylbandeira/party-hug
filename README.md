# Party Hug — bootstrap automático

Este monorepositório mantém quatro aplicações integradas: API, Web, Mobile
Cliente e Mobile Vendedor.

## Documentação dos projetos

- [API — Laravel](apps/api/README.md)
- [Web — Next.js](apps/web/README.md)
- [Mobile Cliente — Expo](apps/users-mobile/README.md) — cartões, histórico e autorização de pagamentos.
- [Mobile Vendedor — Expo](apps/admin-mobile/README.md) — eventos, pedidos e checkout por QR Code.
- [Fluxo integrado de pedido e pagamento](docs/payment-flow.md)
- [Contribuição, commits semânticos e branches](CONTRIBUTING.md)
- [Versionamento automático e releases](docs/VERSIONING.md)

## Arquitetura

```text
Web ───────────────┐
                   │ administração e consultas
Mobile Vendedor ───┼──> API Laravel ──> PostgreSQL / Redis
                   │ pedidos e checkout
Mobile Cliente ────┘ autorização e histórico
```

A API é a fonte de verdade e aplica autorização, escopo por estabelecimento,
regras financeiras e persistência. O Web é a interface administrativa. O Mobile
Vendedor cria a venda e apresenta o QR Code; o Mobile Cliente seleciona seu
cartão e confirma o pagamento. Os aplicativos são independentes e não devem ser
instalados ou configurados como se fossem o mesmo produto.

## Único comando necessário

```bash
docker compose up -d --build
```

Na primeira execução, o Docker prepara Laravel 13, Next.js e os dois aplicativos
Expo, instala dependências, configura PostgreSQL/Redis/Mailpit, gera a chave do
Laravel, executa migrations e inicia todos os serviços.

## Endereços

- API: http://localhost:8000
- Health: http://localhost:8000/api/health
- Web: http://localhost:3000
- Mobile Cliente/Metro: http://localhost:8081
- Mobile Vendedor/Metro: http://localhost:8082
- Mailpit: http://localhost:8025

Acompanhe a instalação com:

```bash
docker compose logs -f bootstrap-api bootstrap-web bootstrap-users-mobile bootstrap-admin-mobile
```

Os serviços `bootstrap-*` terminam com `Exited (0)` depois de criar os projetos. Isso é normal.

## Reinicialização

```bash
docker compose down
docker compose up -d
```

Os projetos não são recriados porque os scripts verificam a existência de `artisan` ou `package.json`.

## Apps mobile

O endereço padrão da API nos apps é `http://10.0.2.2:8000/api`, adequado ao
Android Emulator. Para aparelho físico, altere `EXPO_PUBLIC_API_URL` e
`HOST_LAN_IP` no `.env` da raiz para o IP local do computador e reinicie
`users-mobile` (Cliente) e `admin-mobile` (Vendedor).

## Reset completo

```bash
docker compose down -v
```

Isso apaga banco e Redis, mas preserva o código em `apps/`. Para recriar um projeto, apague somente sua pasta em `apps/`.

## Correção da imagem PHP

A imagem não recompila extensões que já vêm habilitadas no PHP 8.5, como `curl`, `dom`, `mbstring`, `opcache` e `xml`. Isso evita a falha de compilação do DOM por ausência dos headers do Lexbor.

## Integração contínua

O GitHub Actions executa as validações em Pull Requests para `main`, pushes na
`main` que alteram os arquivos de cada aplicação e acionamentos manuais:

- **API CI**: valida o Composer, verifica sintaxe PHP (`composer lint`), formatação
  com Laravel Pint e análise estática com Larastan; executa migrations no
  PostgreSQL 17, valida os caches de configuração, rotas e views do Laravel e roda
  as suítes Unit e Feature do PHPUnit via `php artisan test`. O relatório JUnit
  fica disponível como artefato `api-phpunit-report` por sete dias, inclusive
  quando os testes falham.
- **Web CI**: ESLint, TypeScript, testes e build de produção do Next.js.
- **Mobile CI**: ESLint, TypeScript, testes, configuração Expo e Expo Doctor nos
  aplicativos `users-mobile` e `admin-mobile`.

Para executar as verificações de código e testes da API localmente, com as
dependências PHP e o ambiente de testes configurados:

```bash
cd apps/api
composer ci
```

O comando não altera a formatação dos arquivos. O CI usa PHP 8.5 e Node.js 24;
os testes da API recebem credenciais de um banco exclusivo do job.

## Proteção da branch `main`

Toda alteração deve entrar por Pull Request. A configuração inicial da proteção
da `main` exige os checks `API CI`, `Web CI` e `Mobile CI`, resolução das
conversas e histórico linear por squash merge. Force push e exclusão da branch
são proibidos.

Os workflows executam em todos os Pull Requests para `main`. Essa decisão
é intencional: workflows filtrados por caminho podem não criar um check
obrigatório e deixar o Pull Request bloqueado indefinidamente. Em pushes, os
filtros por aplicação continuam ativos para reduzir consumo de CI.

Nesta primeira fase não há número mínimo de aprovações nem exigência de que a
branch esteja atualizada com a `main`. Essas restrições devem ser habilitadas
depois que os checks estiverem estáveis e houver outro colaborador disponível.

Configuração esperada no GitHub:

- Pull Request obrigatório, inicialmente sem aprovação mínima;
- checks obrigatórios: `API CI`, `Web CI` e `Mobile CI`;
- resolução obrigatória das conversas;
- bloqueio de force push e exclusão da `main`;
- somente squash merge habilitado no repositório;
- administradores sujeitos à regra, sem bypass permanente;
- branch atualizada antes do merge desabilitada na primeira fase.


## Correção da versão 3

Esta versão corrige:

- `node_modules` ocultado por volumes vazios no Web e Mobile;
- Web reiniciando com código 127 (`next: not found`);
- instalação mobile com novas tentativas automáticas;
- inicialização dos serviços com verificação de dependências;
- uso do template oficial Expo SDK 57.

### Migrando da versão anterior

Se o Web já foi criado, preserve `apps/web`.

Os aplicativos Expo atuais ficam em diretórios separados e podem ser iniciados
simultaneamente. `users-mobile` é o Mobile Cliente e `admin-mobile` é o Mobile
Vendedor:

```bash
docker compose up -d --build users-mobile admin-mobile
```

Para acompanhar:

```bash
docker compose logs -f users-mobile admin-mobile
```

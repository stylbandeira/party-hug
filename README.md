# Party Hug — bootstrap automático

Este pacote mantém quatro projetos: API, Web e dois aplicativos Expo independentes.

## Documentação dos projetos

- [API — Laravel](apps/api/README.md)
- [Web — Next.js](apps/web/README.md)
- [Users Mobile — Expo](apps/users-mobile/README.md)
- [Admin Mobile — Expo](apps/admin-mobile/README.md)

## Único comando necessário

```bash
docker compose up -d --build
```

Na primeira execução, o Docker cria Laravel 13, Next.js e Expo, instala dependências, configura PostgreSQL/Redis/Mailpit, gera a chave do Laravel, executa migrations e inicia todos os serviços.

## Endereços

- API: http://localhost:8000
- Health: http://localhost:8000/api/health
- Web: http://localhost:3000
- Users Mobile/Metro: http://localhost:8081
- Admin Mobile/Metro: http://localhost:8082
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
`users-mobile` e `admin-mobile`.

## Reset completo

```bash
docker compose down -v
```

Isso apaga banco e Redis, mas preserva o código em `apps/`. Para recriar um projeto, apague somente sua pasta em `apps/`.

## Correção da imagem PHP

A imagem não recompila extensões que já vêm habilitadas no PHP 8.5, como `curl`, `dom`, `mbstring`, `opcache` e `xml`. Isso evita a falha de compilação do DOM por ausência dos headers do Lexbor.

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
simultaneamente:

```bash
docker compose up -d --build users-mobile admin-mobile
```

Para acompanhar:

```bash
docker compose logs -f users-mobile admin-mobile
```

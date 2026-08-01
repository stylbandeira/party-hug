# Party Hug — bootstrap automático

Este pacote cria automaticamente os três projetos em `apps/api`, `apps/web` e `apps/mobile`.

## Único comando necessário

```bash
docker compose up -d --build
```

Na primeira execução, o Docker cria Laravel 13, Next.js e Expo, instala dependências, configura PostgreSQL/Redis/Mailpit, gera a chave do Laravel, executa migrations e inicia todos os serviços.

## Endereços

- API: http://localhost:8000
- Health: http://localhost:8000/api/health
- Web: http://localhost:3000
- Expo/Metro: http://localhost:8081
- Mailpit: http://localhost:8025

Acompanhe a instalação com:

```bash
docker compose logs -f bootstrap-api bootstrap-web bootstrap-mobile
```

Os serviços `bootstrap-*` terminam com `Exited (0)` depois de criar os projetos. Isso é normal.

## Reinicialização

```bash
docker compose down
docker compose up -d
```

Os projetos não são recriados porque os scripts verificam a existência de `artisan` ou `package.json`.

## Mobile

O endereço padrão da API no mobile é `http://10.0.2.2:8000/api`, adequado ao Android Emulator. Para aparelho físico, altere `EXPO_PUBLIC_API_URL` e `HOST_LAN_IP` no `.env` da raiz para o IP local do computador e reinicie `mobile`.

## Reset completo

```bash
docker compose down -v
```

Isso apaga banco e Redis, mas preserva o código em `apps/`. Para recriar um projeto, apague somente sua pasta em `apps/`.

## Correção da imagem PHP

A imagem não recompila extensões que já vêm habilitadas no PHP 8.5, como `curl`, `dom`, `mbstring`, `opcache` e `xml`. Isso evita a falha de compilação do DOM por ausência dos headers do Lexbor.


## Correção da versão 3

Esta versão corrige:

- `node_modules` ocultado por volumes vazios no Web e Mobile;
- Web reiniciando com código 127 (`next: not found`);
- instalação mobile com novas tentativas automáticas;
- inicialização dos serviços com verificação de dependências;
- uso do template oficial Expo SDK 57.

### Migrando da versão anterior

Se o Web já foi criado, preserve `apps/web`.

Como o bootstrap mobile anterior ficou incompleto, remova somente a pasta mobile antes de subir esta versão:

```bash
docker compose down
rm -rf apps/mobile
mkdir -p apps/mobile
docker compose up -d --build
```

Para acompanhar:

```bash
docker compose logs -f bootstrap-mobile web mobile
```

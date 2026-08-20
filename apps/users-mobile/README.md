# Party Hug Users Mobile

Aplicativo Expo para o público dos eventos. Depois do login ou cadastro como
cliente, o usuário acessa seus cartões de consumo, resumo financeiro, histórico
e perfil.

## Rodar com Expo

O projeto usa Node 24 e Expo SDK 57. Execute os comandos a partir desta pasta:

```bash
cd apps/users-mobile
nvm use
npm ci
npx expo start
```

No terminal do Expo, pressione `a` para Android, `i` para iOS ou `w` para web.
Para abrir no Expo Go em um aparelho na mesma rede, leia o QR Code. Se a rede
local bloquear a conexão, use `npx expo start --tunnel`.

Por padrão, o app usa a API real. Copie `.env.development.example` para `.env`
e use a configuração abaixo para cadastrar e autenticar usuários reais:

```dotenv
APP_ENV=development
EXPO_PUBLIC_ENABLE_MOCK_DATA=false
EXPO_PUBLIC_DATA_SOURCE=api
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api
```

Mocks só podem ser ativados explicitamente em desenvolvimento:

```dotenv
APP_ENV=development
EXPO_PUBLIC_ENABLE_MOCK_DATA=true
EXPO_PUBLIC_DATA_SOURCE=mock
```

`EXPO_PUBLIC_ENABLE_MOCK_DATA` é a chave de segurança principal;
`EXPO_PUBLIC_DATA_SOURCE` permanece por compatibilidade e precisa concordar com
ela. Depois de qualquer mudança, faça uma recarga completa ou execute
`npx expo start --clear`. Em `APP_ENV=production`, solicitar mocks gera erro de
configuração e nenhum serviço simulado é registrado.

No Android Emulator, `10.0.2.2` aponta para o computador. Em um aparelho físico,
o app troca automaticamente esse endereço pelo IP LAN anunciado pelo Metro. O
aparelho e o computador precisam estar na mesma rede. Também é possível definir
o IP explicitamente, como `http://192.168.0.10:8000/api`; o túnel do Expo não
publica automaticamente a API local.

Variáveis `EXPO_PUBLIC_*` são incorporadas ao bundle e não devem conter senhas,
tokens ou chaves privadas.

## Rodar com Docker e Expo Go

Na raiz do monorepo:

```bash
docker compose up -d --build users-mobile
docker compose logs -f users-mobile
```

O Metro fica em `http://localhost:8081`. Em Android conectado por USB:

```bash
adb reverse tcp:8081 tcp:8081
adb shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:8081"
```

## Verificações

```bash
npm run lint
npm run typecheck
npm test
npx expo-doctor
```

As rotas Expo ficam em `src/app`; `src/features` contém autenticação, cartões,
histórico e perfil. A fonte de dados é selecionada em
`src/app-support/config/dependencies.ts`.

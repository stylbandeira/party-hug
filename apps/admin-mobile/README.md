# Party Hug Admin Mobile

Aplicativo Expo para vendedores. Depois do login ou cadastro como vendedor, o
usuário acessa convites, estabelecimentos, eventos e o fluxo de venda.

## Rodar com Expo

O projeto usa Node 24 e Expo SDK 57. Execute os comandos a partir desta pasta:

```bash
cd apps/admin-mobile
nvm use
npm ci
npx expo start --port 8082
```

No terminal do Expo, pressione `a` para Android, `i` para iOS ou `w` para web.
Para abrir no Expo Go em um aparelho na mesma rede, leia o QR Code. Se a rede
local bloquear a conexão, use `npx expo start --tunnel --port 8082`.

Por padrão, o app usa dados locais (`EXPO_PUBLIC_DATA_SOURCE=mock`). Para usar a
API, copie `.env.development.example` para `.env` e defina:

```dotenv
EXPO_PUBLIC_DATA_SOURCE=api
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api
```

No Android Emulator, `10.0.2.2` aponta para o computador. Em um aparelho físico,
troque-o pelo IP LAN do computador, como `http://192.168.0.10:8000/api`.

## Rodar com Docker e Expo Go

Na raiz do monorepo:

```bash
docker compose up -d --build admin-mobile
docker compose logs -f admin-mobile
```

O Metro fica em `http://localhost:8082`. Em Android conectado por USB:

```bash
adb reverse tcp:8082 tcp:8082
adb shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:8082"
```

## Verificações

```bash
npm run lint
npm run typecheck
npm test
npx expo-doctor
```

As rotas Expo ficam em `src/app`; `src/features/seller` contém os fluxos de
venda, e `src/features/auth` concentra login e cadastro. A fonte de dados é
selecionada em `src/app-support/config/dependencies.ts`.

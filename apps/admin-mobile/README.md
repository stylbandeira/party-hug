# Party Hug — Mobile Vendedor

Aplicativo operacional usado por vendedores vinculados a estabelecimentos do
Party Hug. Ele permite autenticar o vendedor, responder a convites, consultar
eventos e produtos disponíveis, montar pedidos e apresentar ao cliente o QR Code
de uma sessão de checkout. O diretório técnico permanece `admin-mobile` por
compatibilidade com o monorepositório; este aplicativo não é o Mobile Cliente,
que fica em [`../users-mobile`](../users-mobile/README.md).

## Stack e arquitetura

- Node.js 24, TypeScript 6, React 19 e React Native 0.86;
- Expo SDK 57, Expo Router e rotas tipadas;
- TanStack Query para estado remoto, Zustand para o carrinho e React Hook Form
  com Zod para formulários e validação;
- Secure Store para a sessão local e um cliente HTTP centralizado para a API;
- Jest com `jest-expo`, Testing Library, ESLint e TypeScript para qualidade.

As funcionalidades seguem MVVM: `models` define o domínio, `services` isola a
fonte de dados, `view-models` coordena estado e ações, e `views` renderiza as
telas. As rotas do Expo apenas conectam URLs às views. A composição de
dependências alterna entre serviços reais e mocks sem acoplar a interface à API.

## Pré-requisitos

- Node.js `>=24.3.0 <25` e npm compatível com o `package-lock.json`;
- Android Studio/Android Emulator, Xcode/iOS Simulator em macOS, ou um aparelho
  compatível com Expo Go;
- API Party Hug em execução para usar `EXPO_PUBLIC_DATA_SOURCE=api`;
- Docker com Compose, opcional, para executar o monorepositório;
- conta Expo/EAS e credenciais de assinatura somente para builds nativos.

## Instalação e execução local

Na raiz do monorepositório:

```bash
cd apps/admin-mobile
npm ci
cp .env.development.example .env
npm start -- --port 8082
```

No terminal do Expo, pressione `a` para Android, `i` para iOS ou `w` para web.
Também estão disponíveis:

```bash
npm run android
npm run ios
npm run web
npx expo start --tunnel --port 8082
```

O túnel é útil quando o aparelho e o computador não conseguem se comunicar pela
rede local. iOS nativo exige macOS e Xcode.

### Docker

Na raiz do monorepositório:

```bash
docker compose up -d --build admin-mobile
docker compose logs -f admin-mobile
```

O Metro é publicado na porta `8082`. Para Android conectado por USB:

```bash
adb reverse tcp:8082 tcp:8082
adb shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:8082"
```

## Variáveis de ambiente

Escolha um dos arquivos versionados de exemplo e copie-o para `.env`:

```bash
cp .env.development.example .env
# ou: cp .env.staging.example .env
# ou: cp .env.production.example .env
```

| Variável | Finalidade | Valores esperados |
| --- | --- | --- |
| `APP_ENV` | Nome e perfil público do aplicativo | `development`, `staging` ou `production` |
| `EXPO_PUBLIC_ENABLE_MOCK_DATA` | Autoriza ou bloqueia dados simulados | `true` somente para desenvolvimento isolado; `false` para API real |
| `EXPO_PUBLIC_DATA_SOURCE` | Origem dos dados, mantida por compatibilidade | Deve acompanhar a chave anterior: `mock` com `true` ou `api` com `false` |
| `EXPO_PUBLIC_API_URL` | URL-base da API, incluindo `/api` | URL alcançável pelo dispositivo |

Para cadastrar e autenticar um vendedor real, use:

```dotenv
APP_ENV=development
EXPO_PUBLIC_ENABLE_MOCK_DATA=false
EXPO_PUBLIC_DATA_SOURCE=api
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api
```

Para trabalhar deliberadamente sem API em desenvolvimento:

```dotenv
APP_ENV=development
EXPO_PUBLIC_ENABLE_MOCK_DATA=true
EXPO_PUBLIC_DATA_SOURCE=mock
```

Depois de alterar o `.env`, faça uma recarga completa ou reinicie com
`npx expo start --clear`. Valores conflitantes são rejeitados. Em
`APP_ENV=production`, `EXPO_PUBLIC_ENABLE_MOCK_DATA=true` é sempre rejeitado e
nenhum serviço mock é registrado, mesmo que outra variável solicite `mock`.

Variáveis `EXPO_PUBLIC_*` são incorporadas ao aplicativo e nunca devem conter
senhas, tokens ou chaves privadas. Credenciais de publicação e assinatura devem
ficar nos mecanismos seguros do EAS/lojas, fora do Git.

No Android Emulator, `10.0.2.2` acessa o computador host. Em aparelho físico,
o app troca automaticamente `10.0.2.2` pelo IP LAN anunciado pelo Metro. Essa
descoberta exige que o aparelho e o computador estejam na mesma rede. Também é
possível informar o IP explicitamente, por exemplo
`http://192.168.0.10:8000/api`. O túnel do Expo publica apenas o Metro e não
publica automaticamente a API local. Os
domínios presentes nos exemplos de homologação e produção são referências de
configuração e devem ser substituídos pelos endpoints oficiais de cada ambiente.

## Ambientes

| Ambiente | Uso | Fonte de dados | Distribuição |
| --- | --- | --- | --- |
| Desenvolvimento | trabalho local e testes manuais | API local por padrão; mock somente quando habilitado explicitamente | Expo Go ou development client |
| Homologação | validação integrada antes da publicação | API de staging | build interno `preview` |
| Produção | operação real do evento | API de produção | build `production` assinado |

Os perfis EAS ficam em [`eas.json`](eas.json). Alterar `APP_ENV` muda a
identificação pública exibida pelo app; não reutilize endpoints locais em builds
de homologação ou produção.

## Qualidade e builds

Execute a validação usada pela CI:

```bash
npm run lint
npm run typecheck
npm test
npx expo config --type public
npx expo-doctor
```

Para gerar bundles estáticos de verificação:

```bash
npx expo export --platform android
npx expo export --platform ios
```

Para builds nativos no EAS, autentique-se sem registrar credenciais no
repositório e selecione o perfil e a plataforma desejados:

```bash
npx eas-cli build --profile development --platform android
npx eas-cli build --profile preview --platform android
npx eas-cli build --profile production --platform android
npx eas-cli build --profile production --platform ios
```

Os comandos EAS iniciam builds remotos e podem consumir cota; use-os apenas com
o projeto Expo e as credenciais de assinatura corretos.

## Estrutura principal

```text
apps/admin-mobile/
├── assets/                  # ícones, splash e recursos estáticos
├── src/app/                 # rotas e layouts do Expo Router
├── src/app-support/         # sessão, navegação, providers e dependências
├── src/components/          # componentes compartilhados de interface
├── src/core/                # HTTP, armazenamento, formatação e tema
├── src/features/auth/       # login e cadastro/autenticação
├── src/features/seller/     # convites, eventos, pedido e checkout
├── src/features/history/    # histórico apresentado ao usuário
├── src/features/home/       # telas e componentes de entrada
├── src/features/profile/    # perfil do usuário
├── app.config.ts            # configuração pública do Expo
├── eas.json                 # perfis de build
└── package.json             # scripts e dependências
```

## Fluxos operacionais

1. **Login:** o vendedor informa suas credenciais; a API valida o perfil e a
   sessão é mantida no armazenamento seguro. Respostas `401` encerram sessões
   inválidas.
2. **Convite:** a tela inicial lista convites pendentes de estabelecimento ou
   evento. Aceitar vincula o vendedor; recusar encerra o convite. Convites já
   respondidos ou expirados não podem ser reutilizados.
3. **Evento:** o vendedor consulta somente estabelecimentos e eventos aos quais
   está vinculado. Ao selecionar outro evento, um carrinho existente precisa ser
   descartado para impedir mistura de produtos.
4. **Pedido:** produtos disponíveis são adicionados ao carrinho. A API recalcula
   preços e disponibilidade. A chave de idempotência do carrinho impede que uma
   repetição da criação gere outro pedido.
5. **Checkout:** o app solicita uma sessão temporária para o pedido e apresenta
   seu QR Code. O Mobile Cliente lê, revisa e confirma o pagamento. Enquanto a
   sessão estiver pendente, o Mobile Vendedor consulta o status a cada dois
   segundos e mostra aprovação, recusa, cancelamento ou expiração.

O detalhamento das responsabilidades dos quatro sistemas, estados financeiros e
regras de saldo está em [Fluxo de pagamento](../../docs/payment-flow.md).
Os cenários manuais de qualidade estão no [checklist de homologação de vendas](docs/sales-homologation.md).

## Funcionalidades ainda não implementadas

- pagamento por aproximação/NFC;
- inclusão do cartão na Google Wallet;
- atualização de checkout por WebSocket ou push — atualmente é usado polling
  controlado com consulta à API.

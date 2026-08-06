# Party Hug Mobile

## Executar em um telefone Android via ADB

Este fluxo usa um cabo USB e o `adb reverse` para que o telefone acesse o
Metro e a API que estão rodando no computador. Não é necessário expor portas
na rede Wi-Fi.

### 1. Preparar o telefone e o computador

1. Instale o [Android SDK Platform Tools](https://developer.android.com/tools/releases/platform-tools), que fornece o comando `adb`.
2. Instale no telefone uma versão do Expo Go compatível com o Expo SDK 57.
3. Ative **Opções do desenvolvedor** e **Depuração USB** no Android.
4. Conecte o telefone por USB e aceite a autorização exibida nele.
5. Confirme que o aparelho foi reconhecido:

   ```bash
   adb devices
   ```

   O aparelho deve aparecer com o estado `device`, e não `unauthorized`.

Se você possui o APK compatível do Expo Go no computador, pode instalá-lo com:

```bash
adb install -r /caminho/para/Expo-Go.apk
```

### 2. Configurar os endereços para o ADB

No arquivo `.env` da raiz do monorepo, use:

```dotenv
HOST_LAN_IP=127.0.0.1
EXPO_PUBLIC_DATA_SOURCE=mock
EXPO_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

Esses valores são locais e o arquivo `.env` não deve ser versionado.

### 3. Redirecionar as portas para o telefone

Execute no computador:

```bash
adb reverse tcp:8081 tcp:8081
adb reverse tcp:8000 tcp:8000
```

A porta `8081` é usada pelo Metro/Expo e a `8000` pela API Laravel.

### 4. Iniciar o projeto

Na raiz do monorepo:

```bash
docker compose up -d --build
docker compose logs -f mobile
```

Abra o Expo Go no telefone e acesse `exp://127.0.0.1:8081`. Também é possível
solicitar a abertura pelo ADB:

```bash
adb shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:8081"
```

Se a aplicação já estava aberta com outra configuração, reinicie o serviço e
abra o endereço novamente:

```bash
docker compose restart mobile
```

### 5. Encerrar e remover os redirecionamentos

```bash
adb reverse --remove tcp:8081
adb reverse --remove tcp:8000
docker compose down
```

## Sobre o projeto

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Executar diretamente com Expo

O projeto requer Node 24. Execute os comandos dentro de `apps/mobile`, e não na
raiz do monorepo:

```bash
cd apps/mobile
nvm install
nvm use
npm ci
npx expo start --tunnel
```

O túnel publica o Metro para o Expo Go, mas não publica automaticamente a API.
Ao usar esse modo, `EXPO_PUBLIC_API_URL` precisa apontar para uma URL HTTPS
acessível pelo telefone ou para o IP do computador na mesma rede. Para conexão
USB com a API local, prefira o fluxo com `adb reverse` descrito acima.

## Arquitetura

O código de aplicação fica em `src/` e segue separação por responsabilidade:

```text
src/
├── app/                  # somente rotas finas do Expo Router
├── app-support/          # navegação, providers e configuração
├── core/                 # API, armazenamento, tema e erros
├── components/           # UI, layout e feedback compartilhados
└── features/             # models, views, view-models e services por domínio
```

O nome `app-support` é intencional: no Expo Router, todo arquivo dentro de
`src/app` participa do roteamento. Manter infraestrutura fora dessa pasta evita
que providers, configuração ou navegação sejam interpretados como telas.

Regras de dependência:

- Views renderizam estado e encaminham eventos apenas para ViewModels.
- ViewModels concentram estado e regras de apresentação.
- Models representam os dados do domínio sem depender de React ou Expo.
- Services expõem interfaces; suas implementações encapsulam API ou storage.
- Componentes compartilhados não importam código de uma feature específica.

### Mocks e API

O arquivo `src/app-support/config/dependencies.ts` é o composition root do
aplicativo. A fonte de dados é escolhida em um único lugar pela variável:

```dotenv
EXPO_PUBLIC_DATA_SOURCE=mock
```

Os valores aceitos são `mock` e `api`. O valor padrão e todos os ambientes
atuais usam `mock`, permitindo executar integralmente o Mobile sem backend. Um
valor diferente dos dois previstos interrompe a inicialização com erro de
configuração.

Cada feature mantém separadamente:

- o contrato em `services/*-service.ts`;
- os dados locais em `mocks/mock-*-service.ts`;
- a implementação desativada em `services/http-*-service.ts` ou
  `services/api-*-service.ts`.

No login mockado, qualquer e-mail autentica com sucesso, exceto
`erro@partyhug.test`, reservado para validar o feedback visual de falha.

Os ViewModels recebem o contrato como argumento e usam a dependência registrada
somente como valor padrão. Quando `api` for habilitado deliberadamente, o
composition root selecionará todas as implementações HTTP preparadas; Views e
ViewModels não precisam ser alterados. Como toda variável `EXPO_PUBLIC_*`, esta
configuração é pública e não deve conter segredos.

## Get started

1. Install dependencies

   ```bash
   cd apps/mobile
   nvm use
   npm ci
   ```

2. Start the app

   ```bash
   npm start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

## Continuous integration

The `Mobile CI` workflow validates changes to the Expo application with Node 24.
It installs dependencies from `package-lock.json`, runs ESLint, TypeScript and
unit tests, and validates both the public Expo configuration and Expo Doctor.

This workflow does not run EAS Build or generate APK/AAB artifacts. Native
distribution builds belong in a separate release workflow.

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

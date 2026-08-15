# Contratos simulados pelos mocks

As integrações HTTP estão preparadas, mas permanecem desativadas durante o protótipo.
O `dependencies.ts` registra somente serviços locais e nunca instancia `ApiClient` ou os
serviços `*ApiService`.

O modo padrão é `mock`. Definir `EXPO_PUBLIC_DATA_SOURCE=api` sem URL válida gera
`RuntimeConfigError`; mesmo com URL válida, o modo API permanece bloqueado enquanto
`API_INTEGRATION_ENABLED` for `false`. A aplicação nunca recua silenciosamente para mocks.

| Endpoint futuro | Resposta tipada | Comportamento local equivalente |
| --- | --- | --- |
| `POST /auth/login` | `LoginResponse` | `mockAuthService.login` retorna uma sessão com token e usuário. |
| `POST /auth/register` | `RegisterResponse` | `mockAuthService.register` retorna uma sessão para o novo usuário. |
| `POST /auth/logout` | `LogoutResponse` | O serviço persistente remove a sessão e a seleção de cartão. |
| `GET /profile` | `ProfileResponse` | `mockProfileService.getProfile` retorna o perfil completo. |
| `PATCH /profile` | `UpdateProfileResponse` | `mockProfileService.updateProfile` atualiza os campos editáveis em memória. |
| `GET /me/cards` (integração pendente) | `CardsResponse` | `mockCardService.getCards` retorna cartões dos cenários locais enquanto o endpoint do cliente não é ativado. |
| `PUT /cards/{card}/active` | `ActivateCardResponse` | `mockCardService.selectCard` valida o cartão e a seleção é persistida localmente. |
| `GET /cards/{card}/summary` | `CardSummaryResponse` | `createHomeSummary` calcula saldo, consumo e excedente no dispositivo. |
| `GET /consumption-events` | `ConsumptionEventsResponse` | `mockHistoryService.getEvents` retorna os eventos com seus itens. |
| `GET /consumption-events/{event}` | `ConsumptionEventResponse` | O ViewModel localiza o evento pelo ID dentro da coleção mockada. |

Os tipos de request e response ficam em `api-contracts.ts`; os caminhos ficam somente em
`api-routes.ts`. A validação real de payloads com o backend continua pendente.

# Fluxo de pedido e pagamento

Este documento descreve como os componentes do Party Hug colaboram em uma venda.

## Participantes

- **Web:** o estabelecimento administra eventos, produtos, vendedores e consulta
  pedidos e transações. Um administrador em representação atua com o mesmo
  escopo do estabelecimento representado.
- **API:** fonte de verdade. Autoriza acesso, recalcula valores, cria pedido,
  sessão e transação, aplica as regras financeiras e persiste os estados.
- **Mobile Vendedor (`apps/admin-mobile`):** monta o pedido, gera o QR Code e
  acompanha o resultado. Não captura nem movimenta o cartão do cliente.
- **Mobile Cliente (`apps/users-mobile`):** seleciona um cartão elegível, lê o QR
  Code, revisa o resumo e confirma a autorização.

## Sequência da venda

```text
Mobile Vendedor       API                    Mobile Cliente       Web
      |                |                           |               |
      |-- cria pedido->|                           |               |
      |<- pedido ------|                           |               |
      |-- cria sessão->|                           |               |
      |<- token/QR ----|                           |               |
      |                |<-- consulta token/QR -----|               |
      |                |--- checkout + resumo ---->|               |
      |                |<-- confirma com cartão ---|               |
      |                |-- transação/resultado --->|               |
      |-- polling ---->|                           |               |
      |<- resultado ---|                           |               |
      |                |<--------- consultas operacionais --------|
```

1. O vendedor escolhe um evento, seleciona produtos e quantidades e envia o
   carrinho com uma chave de idempotência.
2. A API valida o vínculo do vendedor, disponibilidade, preços esperados e
   recalcula o total. Os nomes, quantidades e preços são registrados no pedido
   para preservar o histórico mesmo que o catálogo mude.
3. O Mobile Vendedor pede uma sessão de checkout para o pedido. A API gera um
   token aleatório, persiste apenas seu hash para consulta e devolve o payload
   `partyhug://checkout?token=...`, usado para renderizar o QR Code.
4. O Mobile Cliente solicita permissão da câmera, aceita apenas o formato Party
   Hug e consulta o token na API. A tela de revisão exibe estabelecimento,
   evento, itens, total, cartão e saldo. Ler o QR Code, isoladamente, não paga.
5. Após confirmação explícita, o cliente envia o cartão selecionado para a rota
   de autorização. A API executa toda a operação em uma transação de banco com
   bloqueios pessimistas sobre sessão, pedido e cartão.
6. Em caso de aprovação, a API registra a transação e seu snapshot de itens,
   atualiza o cartão, marca o pedido como pago e consome a sessão. O cliente
   recebe a resposta da tentativa; o vendedor obtém a atualização por polling.

## Estados

### Pedido

| Estado | Significado |
| --- | --- |
| `pending_payment` | criado e disponível para um checkout válido |
| `paid` | transação aprovada e persistida |
| `cancelled` | pedido cancelado antes do pagamento |
| `expired` | prazo do pedido encerrado |

Um pedido `paid` não retorna a `pending_payment`.

### Sessão de checkout

| Estado | Significado |
| --- | --- |
| `pending` | token válido aguardando autorização |
| `completed` | pagamento aprovado; token já utilizado |
| `cancelled` | invalidada pelo vendedor ou pela operação |
| `expired` | prazo da sessão encerrado |

Uma recusa financeira mantém a sessão pendente enquanto uma nova tentativa for
permitida, registrando o motivo e o horário da falha para suporte. Cancelamento,
expiração e conclusão impedem nova autorização com o mesmo token.

### Transação

A tentativa aprovada é criada com `initial_status=pending` e finalizada com
`final_status=approved`, junto com identificador único, total, saldo utilizado,
excedente e data da operação. Recusas de validação não criam movimentação nem
uma transação financeira parcial; o motivo fica associado à sessão. Eventos
repetidos ou consultas de status nunca executam novamente a movimentação.

## Saldo e cobrança excedente

- O cartão deve pertencer ao cliente autenticado, estar `active` e ser do mesmo
  evento do pedido. Cartões `blocked` ou `closed` são recusados.
- Se o saldo cobrir o total, toda a compra é registrada como saldo utilizado e o
  excedente é zero.
- Se não cobrir, a modalidade financeira do evento define se o saldo pode ser
  complementado. Quando permitido, `balance_used` e `excess_amount` são
  persistidos separadamente.
- Quando o excedente não é permitido, ou ultrapassa a regra/limite financeiro,
  a API recusa a operação inteira sem débito parcial.
- O servidor sempre recalcula o total pelos itens históricos antes de autorizar;
  o valor enviado pelo aplicativo não é a fonte de verdade.

## Atualização e recuperação

O mecanismo implementado atualmente é **polling controlado**. Enquanto a sessão
está `pending`, o Mobile Vendedor chama a consulta do checkout a cada dois
segundos. O polling termina quando o estado muda. O Mobile Cliente recebe a
resposta da chamada de autorização e pode consultar o histórico/status pela API
se houver erro de comunicação; falha de rede não equivale automaticamente a
pagamento recusado.

WebSocket, Reverb e notificações push não fazem parte do fluxo atual. Todas as
consultas são autorizadas por usuário e estabelecimento, evitando que vendedor,
cliente ou administrador representando uma empresa recebam dados de terceiros.

## Idempotência e expiração

- A criação do pedido usa uma chave de idempotência mantida pelo carrinho. Uma
  repetição da requisição recupera o mesmo resultado em vez de duplicar a venda.
- Sessão, pedido e cartão são bloqueados durante a autorização, impedindo duas
  requisições concorrentes de consumir o mesmo saldo.
- Uma sessão só pode ter uma transação aprovada e o token concluído não pode ser
  reutilizado.
- Pedido e sessão possuem `expires_at`; a API valida os dois prazos no momento da
  leitura e novamente dentro da transação de autorização.
- O QR Code transporta apenas o token temporário de checkout, não credenciais do
  vendedor ou dados financeiros do cliente.

## Fora do escopo atual

- adicionar o cartão Party Hug à Google Wallet (a ação pode aparecer como “Em
  breve”, sem iniciar um fluxo);
- pagamentos por aproximação/NFC;
- atualização em tempo real por WebSocket/Reverb ou push; o fallback consultável
  por API e o polling do vendedor são a solução vigente.


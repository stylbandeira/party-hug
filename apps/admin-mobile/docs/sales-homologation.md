# Homologação do fluxo de vendas

Execute com perfil vendedor e API de homologação. Registre dispositivo, sistema,
orientação, evento, pedido e resultado de cada cenário, sem copiar tokens ou
dados pessoais para evidências.

## Evidências automatizadas

- `npm run lint`, `npm run typecheck` e `npm test` validam o Mobile Vendedor.
- `seller-sales-flow.test.ts` cobre perfil, disponibilidade temporal, grade responsiva e valores monetários.
- `use-seller-cart-store.test.ts` cobre incremento, decremento, remoção e troca segura de evento.
- `seller-components.test.js` cobre controles acessíveis, quantidade direta, detalhamento e bloqueio do pagamento.
- `checkout-presentation.test.ts` cobre espera, reconexão, recusa, aprovação, cancelamento e expiração.
- Os itens abaixo permanecem manuais e só devem ser marcados após execução em dispositivo real.

## Navegação e autorização

- [ ] O menu destaca **Vender produtos** e abre a seleção de eventos.
- [ ] Voltar e o gesto nativo preservam sessão e carrinho quando permitido.
- [ ] Perfis cliente, estabelecimento e administrador não acessam as rotas por
  menu, URL/deep link ou chamada direta à API.

## Eventos e catálogo

- [ ] Apenas eventos atribuídos aparecem.
- [ ] Evento futuro aparece indisponível; evento iniciado abre o catálogo.
- [ ] A data final prevista no passado não bloqueia um evento ainda ativo.
- [ ] Evento encerrado não abre o catálogo e bloqueia uma venda em edição.
- [ ] Loading, erro com nova tentativa, lista vazia e atualização ao retornar são
  conferidos.
- [ ] Catálogo vazio, resposta de rede com erro e imagem ausente/quebrada usam os
  estados esperados.
- [ ] Grade testada em 320 px, 390 px, tablet e orientação horizontal; confirmar
  de uma a cinco colunas, sem corte e com rolagem fluida em catálogo extenso.

## Quantidades e carrinho

- [ ] Toques rápidos em `+` e `−`, remoção em zero e múltiplos produtos mantêm
  card, total e detalhamento sincronizados.
- [ ] Toque prolongado abre o produto correto; fechar no `×` ou fora aplica um
  inteiro válido, e entrada inválida preserva a quantidade anterior.
- [ ] Troca de orientação preserva quantidades.
- [ ] Carrinho expande/retrai, rola, respeita safe area e não encobre o catálogo.
- [ ] Seta/resumo e **Pagamento →** chegam ao mesmo pedido; carrinho vazio não
  prossegue.

## Cobrança

- [ ] QR Code, evento, itens e total conferem com o pedido; valor aparece em BRL.
- [ ] São validados criação, espera, recusa, aprovação, cancelamento e expiração.
- [ ] Falha de rede durante polling não é exibida como recusa; reconexão recupera
  o status real sem criar outra sessão.
- [ ] Voltar durante cobrança pendente exige confirmação e cancela pela API.
- [ ] Repetir criação/confirmação não duplica pedido, sessão ou transação.
- [ ] Aprovação limpa o carrinho e permite nova venda no mesmo evento.

## Acessibilidade e robustez

- [ ] Leitor de tela anuncia produtos, quantidades, botões, estados e total.
- [ ] Ordem de foco, contraste, áreas mínimas de toque e fontes ampliadas são
  verificados.
- [ ] Nomes longos, catálogo extenso e teclado numérico não ocultam ações.
- [ ] Nenhum token, credencial ou dado sensível aparece em logs ou capturas.

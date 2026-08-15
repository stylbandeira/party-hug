const { describe, expect, it } = require('@jest/globals');

const { calculateAmountToPay, createConsumptionCard } = require('./consumption-card');
const { createHomeSummary } = require('./home-summary');
const { formatBRL } = require('@/core/formatting/currency');

const baseCard = {
  id: 'card-1',
  customerName: 'Pessoa',
  eventId: 'event-1',
  venueName: 'Local',
  creditLimit: 100,
  qrCodeValue: 'card-1',
  status: 'active',
};

describe('ConsumptionCard', () => {
  it.each([
    [50, 100],
    [100, 100],
  ])('returns zero when consumption %s does not exceed credit %s', (consumedAmount, creditLimit) => {
    expect(calculateAmountToPay(consumedAmount, creditLimit)).toBe(0);
    expect(formatBRL(calculateAmountToPay(consumedAmount, creditLimit))).toMatch(/^R\$\s?0,00$/);
  });

  it('calculates only the amount exceeding the credit limit', () => {
    expect(calculateAmountToPay(125.5, 100)).toBe(25.5);
  });

  it('never creates a negative amount to pay', () => {
    const card = createConsumptionCard({ ...baseCard, consumedAmount: 10 });
    expect(card.amountToPay).toBeGreaterThanOrEqual(0);
  });

  it('creates a non-negative home summary', () => {
    const summary = createHomeSummary(createConsumptionCard({ ...baseCard, consumedAmount: 125 }));
    expect(summary).toEqual({ availableCredit: 0, consumedAmount: 125, amountToPay: 25 });
  });

  it.each([
    { creditLimit: 90, consumedAmount: 50, amountToPay: 0, availableCredit: 40 },
    { creditLimit: 90, consumedAmount: 90, amountToPay: 0, availableCredit: 0 },
    { creditLimit: 90, consumedAmount: 190, amountToPay: 100, availableCredit: 0 },
  ])(
    'calculates the required financial case: credit $creditLimit and consumption $consumedAmount',
    ({ creditLimit, consumedAmount, amountToPay, availableCredit }) => {
      const card = createConsumptionCard({ ...baseCard, creditLimit, consumedAmount });

      expect(createHomeSummary(card)).toEqual({
        amountToPay,
        availableCredit,
        consumedAmount,
      });
    },
  );

  it('formats monetary values in Brazilian currency', () => {
    expect(formatBRL(1234.56)).toMatch(/^R\$\s?1\.234,56$/);
  });
});

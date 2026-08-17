const { describe, expect, it } = require('@jest/globals');
const { parsePartyHugCheckoutQr } = require('./checkout.ts');

describe('parsePartyHugCheckoutQr', () => {
  const token = 'a'.repeat(64);

  it('accepts only the Party Hug checkout scheme', () => {
    expect(parsePartyHugCheckoutQr(`partyhug://checkout?token=${token}`)).toBe(token);
    expect(parsePartyHugCheckoutQr(`https://partyhug.test/checkout?token=${token}`)).toBeUndefined();
    expect(parsePartyHugCheckoutQr('partyhug://checkout?token=short')).toBeUndefined();
    expect(parsePartyHugCheckoutQr(`partyhug://card?token=${token}`)).toBeUndefined();
  });
});

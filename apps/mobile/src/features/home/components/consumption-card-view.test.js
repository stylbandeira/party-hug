const { describe, expect, it } = require('@jest/globals');

const { getConsumptionCardLayout } = require('./consumption-card-view');

describe('getConsumptionCardLayout', () => {
  it('uses the compact layout and minimum readable QR size on a small screen', () => {
    expect(getConsumptionCardLayout(320)).toEqual({ compact: true, qrCodeSize: 72 });
  });

  it('limits growth on wider screens', () => {
    expect(getConsumptionCardLayout(1024)).toEqual({ compact: false, qrCodeSize: 96 });
  });
});

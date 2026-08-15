const { describe, expect, it, jest } = require('@jest/globals');

const { navigateToHome } = require('./navigation-actions');

describe('navigateToHome', () => {
  it('dismisses to Home instead of adding it to the stack', () => {
    const dismissTo = jest.fn();

    navigateToHome({ dismissTo });
    navigateToHome({ dismissTo });

    expect(dismissTo).toHaveBeenNthCalledWith(1, '/home');
    expect(dismissTo).toHaveBeenNthCalledWith(2, '/home');
  });
});

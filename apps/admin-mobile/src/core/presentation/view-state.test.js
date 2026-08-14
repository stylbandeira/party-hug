const { describe, expect, test } = require('@jest/globals');

const { resolveViewState } = require('./view-state');

describe('resolveViewState', () => {
  test.each([
    [{ hasError: false, isEmpty: true, isLoading: true }, 'loading'],
    [{ hasError: true, isEmpty: true, isLoading: false }, 'error'],
    [{ hasError: false, isEmpty: true, isLoading: false }, 'empty'],
    [{ hasError: false, isEmpty: false, isLoading: false }, 'content'],
  ])('resolves %j as %s', (input, expected) => {
    expect(resolveViewState(input)).toBe(expected);
  });
});

const { afterEach, describe, expect, it, jest } = require('@jest/globals');

const {
  completeProfileMock,
  incompleteProfileMock,
} = require('./mock-profile-fixtures');
const { createMockProfileService } = require('./mock-profile-service');

afterEach(() => {
  jest.useRealTimers();
});

describe('mock profile service', () => {
  it('provides a complete profile fixture', async () => {
    await expect(createMockProfileService('complete', 0).getProfile()).resolves.toEqual(
      completeProfileMock,
    );
    expect(completeProfileMock).toEqual(
      expect.objectContaining({
        avatarUrl: expect.any(String),
        birthDate: expect.any(String),
        cpf: expect.any(String),
        phone: expect.any(String),
      }),
    );
  });

  it('provides an incomplete profile without optional fields', async () => {
    await expect(createMockProfileService('incomplete', 0).getProfile()).resolves.toEqual(
      incompleteProfileMock,
    );
    expect(incompleteProfileMock).not.toHaveProperty('avatarUrl');
    expect(incompleteProfileMock).not.toHaveProperty('birthDate');
    expect(incompleteProfileMock).not.toHaveProperty('cpf');
    expect(incompleteProfileMock).not.toHaveProperty('phone');
  });

  it('returns a copy so consumers cannot mutate the fixture', async () => {
    const service = createMockProfileService('complete', 0);
    const firstProfile = await service.getProfile();
    firstProfile.name = 'Nome alterado';

    await expect(service.getProfile()).resolves.toEqual(completeProfileMock);
  });

  it('updates and returns the editable profile fields', async () => {
    const service = createMockProfileService('incomplete', 0);
    await expect(service.updateProfile({ name: 'Nome atualizado', email: 'novo@partyhug.test', cpf: '52998224725' })).resolves.toEqual(expect.objectContaining({ name: 'Nome atualizado', email: 'novo@partyhug.test', cpf: '52998224725' }));
    await expect(service.getProfile()).resolves.toEqual(expect.objectContaining({ name: 'Nome atualizado' }));
  });

  it('simulates the configured asynchronous request delay', async () => {
    jest.useFakeTimers();
    const request = createMockProfileService('incomplete', 500).getProfile();
    let completed = false;
    request.then(() => {
      completed = true;
    });

    await jest.advanceTimersByTimeAsync(499);
    expect(completed).toBe(false);

    await jest.advanceTimersByTimeAsync(1);
    await expect(request).resolves.toEqual(incompleteProfileMock);
  });
});

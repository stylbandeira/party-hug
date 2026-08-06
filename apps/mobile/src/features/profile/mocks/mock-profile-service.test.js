const { describe, expect, it } = require('@jest/globals');

const {
  completeProfileMock,
  incompleteProfileMock,
} = require('./mock-profile-fixtures');
const { createMockProfileService } = require('./mock-profile-service');

describe('mock profile service', () => {
  it('provides a complete profile fixture', async () => {
    await expect(createMockProfileService('complete').getProfile()).resolves.toEqual(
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
    await expect(createMockProfileService('incomplete').getProfile()).resolves.toEqual(
      incompleteProfileMock,
    );
    expect(incompleteProfileMock).not.toHaveProperty('avatarUrl');
    expect(incompleteProfileMock).not.toHaveProperty('birthDate');
    expect(incompleteProfileMock).not.toHaveProperty('cpf');
    expect(incompleteProfileMock).not.toHaveProperty('phone');
  });

  it('returns a copy so consumers cannot mutate the fixture', async () => {
    const service = createMockProfileService('complete');
    const firstProfile = await service.getProfile();
    firstProfile.name = 'Nome alterado';

    await expect(service.getProfile()).resolves.toEqual(completeProfileMock);
  });
});

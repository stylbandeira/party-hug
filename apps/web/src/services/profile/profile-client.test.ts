import { afterEach, describe, expect, it, vi } from "vitest";
import { ProfileApiError, profileClient } from "./profile-client";

afterEach(() => vi.unstubAllGlobals());

describe("profileClient", () => {
  it("loads the profile through the same-origin BFF", async () => {
    const profile = { user: { id: 1, name: "Maria" }, user_type: "client", profile: { cpf: "52998224725", phone: null } };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(profile));
    vi.stubGlobal("fetch", fetchMock);

    await expect(profileClient.show()).resolves.toEqual(profile);
    expect(fetchMock).toHaveBeenCalledWith("/api/profile", expect.objectContaining({ method: "GET", credentials: "same-origin" }));
  });

  it("updates allowed profile data", async () => {
    const data = { name: "Maria", email: "maria@partyhug.test", cpf: "52998224725", phone: null };
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ user: data }));
    vi.stubGlobal("fetch", fetchMock);

    await profileClient.update(data);
    expect(fetchMock).toHaveBeenCalledWith("/api/profile", expect.objectContaining({ method: "PATCH", body: JSON.stringify(data) }));
  });

  it("preserves validation errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ message: "Invalid", errors: { cpf: ["CPF inválido."] } }, { status: 422 })));
    await expect(profileClient.update({ name: "Maria", email: "maria@partyhug.test", cpf: "1" })).rejects.toMatchObject({ status: 422, errors: { cpf: ["CPF inválido."] } } satisfies Partial<ProfileApiError>);
  });
});

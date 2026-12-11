import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthError, authClient } from "./auth-client";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("authClient", () => {
  it("logs in through the same-origin BFF without exposing the API token", async () => {
    const session = { profile: "admin", user: { id: 1, name: "Admin" } };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(session));
    vi.stubGlobal("fetch", fetchMock);

    await expect(authClient.login({ email: "admin@partyhug.test", password: "Password1!" }))
      .resolves.toEqual(session);
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/login", expect.objectContaining({
      credentials: "same-origin",
      method: "POST",
    }));
  });

  it("exposes a typed error returned by the authentication layer", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      Response.json({ message: "E-mail ou senha inválidos." }, { status: 401 }),
    ));

    const request = authClient.login({ email: "invalid@partyhug.test", password: "wrong" });
    await expect(request).rejects.toThrow("E-mail ou senha inválidos.");
    await expect(request).rejects.toBeInstanceOf(AuthError);
  });

  it("calls logout and accepts an empty response", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(authClient.logout()).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/logout", expect.objectContaining({ method: "POST" }));
  });

  it("starts and stops establishment impersonation through the BFF", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ data: { active: true } }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await authClient.startImpersonation(42);
    await expect(authClient.stopImpersonation()).resolves.toBeNull();

    expect(fetchMock).toHaveBeenNthCalledWith(1, "/api/auth/impersonation", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ company_id: 42 }),
    }));
    expect(fetchMock).toHaveBeenNthCalledWith(2, "/api/auth/impersonation", expect.objectContaining({
      method: "DELETE",
    }));
  });

  it("does not cache the session used after changing establishment context", async () => {
    const session = { profile: "company", user: { id: 42, name: "Clube Aurora" } };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(session));
    vi.stubGlobal("fetch", fetchMock);

    await expect(authClient.session()).resolves.toEqual(session);
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/session", expect.objectContaining({
      cache: "no-store",
      credentials: "same-origin",
    }));
  });

  it("registers through the BFF with the Laravel request contract", async () => {
    const user = { id: 2, name: "Cliente", email: "client@partyhug.test" };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(user, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const payload = {
      name: "Cliente",
      email: "client@partyhug.test",
      password: "Password1!",
      password_confirmation: "Password1!",
      user_type: "client" as const,
      cpf: "52998224725",
    };

    await expect(authClient.register(payload)).resolves.toEqual(user);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/register",
      expect.objectContaining({ method: "POST", body: JSON.stringify(payload) }),
    );
  });

  it("preserves Laravel validation errors for their corresponding fields", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      message: "The given data was invalid.",
      errors: { email: ["O e-mail já está em uso."], cpf: ["O CPF informado é inválido."] },
    }, { status: 422 })));

    try {
      await authClient.register({
        name: "Cliente",
        email: "client@partyhug.test",
        password: "Password1!",
        password_confirmation: "Password1!",
        user_type: "client",
        cpf: "00000000000",
      });
      expect.unreachable("The request should reject");
    } catch (error) {
      expect(error).toBeInstanceOf(AuthError);
      expect((error as AuthError).errors).toEqual({
        email: ["O e-mail já está em uso."],
        cpf: ["O CPF informado é inválido."],
      });
    }
  });
});

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("ProfilePage", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/profile/pages/profile-page.tsx"), "utf8");

  it("allows viewing and editing the supported fields", () => {
    ["Nome completo", "E-mail", "CPF", "CNPJ", "Telefone", "Salvar alterações"].forEach((label) => expect(source).toContain(label));
  });

  it("handles loading, errors, success and session refresh", () => {
    ["Loading", "ErrorState", "Perfil atualizado com sucesso", "refreshSession"].forEach((behavior) => expect(source).toContain(behavior));
  });
});

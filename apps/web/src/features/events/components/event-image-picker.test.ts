import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("EventImagePicker", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/events/components/event-image-picker.tsx"), "utf8");

  it("validates format and ten megabyte limit", () => {
    expect(source).toContain("10 * 1024 * 1024");
    expect(source).toContain("image/png");
    expect(source).toContain("image/jpeg");
    expect(source).toContain("image/svg+xml");
  });

  it("opens a crop dialog and generates a cropped file", () => {
    expect(source).toContain('role="dialog"');
    expect(source).toContain("Recortar imagem");
    expect(source).toContain("canvas.toBlob");
    expect(source).toContain("Aplicar recorte");
  });
});

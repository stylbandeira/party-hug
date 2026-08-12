import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("CreateEventForm", () => {
  const source = readFileSync(resolve(process.cwd(), "src/features/events/components/create-event-form.tsx"), "utf8");
  it("defaults to prepaid and describes both consumption modes", () => {
    expect(source).toContain('paymentMode: "prepaid"');
    expect(source).toContain("Cliente precisa possuir crédito para consumir.");
    expect(source).toContain("Cliente pode consumir e pagar o saldo posteriormente.");
  });
  it("uses the reusable form components", () => {
    ["Input", "DatePicker", "TimePicker", "Button"].forEach((component) => expect(source).toContain(component));
  });
  it("creates through the API and redirects to the administrative Home", () => {
    expect(source).toContain("await eventClient.create(");
    expect(source).toContain("router.replace(APP_ROUTES.admin)");
  });
  it("accepts only supported event images up to ten megabytes", () => {
    expect(source).toContain('accept="image/png,image/jpeg,image/svg+xml,.svg"');
    expect(source).toContain("10 * 1024 * 1024");
    expect(source).toContain("PNG, JPEG ou SVG");
  });
});

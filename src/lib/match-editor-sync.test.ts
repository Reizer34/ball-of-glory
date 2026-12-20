import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { shouldLoadMatchSetup } from "./match-editor-sync";

describe("continuidad al actualizar la configuración", () => {
  it("conserva los grupos sin guardar al regresar a la misma edición", () => {
    assert.equal(shouldLoadMatchSetup("user|mundial|2026", "user|mundial|2026", true), false);
  });
  it("carga otra edición aunque la anterior tenga cambios", () => {
    assert.equal(shouldLoadMatchSetup("user|mundial|2026", "user|copa-africa|2026", true), true);
  });
  it("permite recibir la configuración recién guardada sin cambiar de edición", () => {
    assert.equal(shouldLoadMatchSetup("user|mundial|2026", "user|mundial|2026", false), true);
  });
});
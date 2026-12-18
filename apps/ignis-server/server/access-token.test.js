import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const { accessTokenOk } = require("./access-token");

const secret = "a".repeat(64);

describe("accessTokenOk", () => {
  it("refuses a request without the header", () => {
    expect(accessTokenOk({}, secret)).toBe(false);
  });

  it("refuses a wrong value of the same length", () => {
    expect(accessTokenOk({ "x-ignis-access-token": "b".repeat(64) }, secret)).toBe(false);
  });

  it("refuses a value of another length", () => {
    expect(accessTokenOk({ "x-ignis-access-token": "a".repeat(63) }, secret)).toBe(false);
  });

  it("accepts the secret", () => {
    expect(accessTokenOk({ "x-ignis-access-token": secret }, secret)).toBe(true);
  });

  it("lets every request through when no secret is set", () => {
    expect(accessTokenOk({}, "")).toBe(true);
    expect(accessTokenOk({}, undefined)).toBe(true);
  });
});

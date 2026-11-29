import { describe, it, expect } from "vitest";
import { isAIConfigured, isDatabaseConfigured } from "@/lib/env";

describe("env helpers", () => {
  it("returns booleans", () => {
    expect(typeof isAIConfigured()).toBe("boolean");
    expect(typeof isDatabaseConfigured()).toBe("boolean");
  });
});
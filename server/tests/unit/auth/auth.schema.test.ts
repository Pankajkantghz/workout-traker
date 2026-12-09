import { describe, expect, it } from "vitest";

import { signupSchema } from "../../../src/features/auth/auth.schema";

describe("Signup Schema", () => {
  const validInput = {
    name: "Pankaj Yadav",
    email: "pankaj@example.com",
    password: "Password@123",
  };

  it("should accept valid input", () => {
    const result = signupSchema.safeParse(validInput);

    expect(result.success).toBe(true);
  });

  it("should trim the name", () => {
    const result = signupSchema.parse({
      ...validInput,
      name: " Pankaj Yadav ",
    });

    expect(result.name).toBe("Pankaj Yadav");
  });

  it("should normalize the email", () => {
    const result = signupSchema.parse({
      ...validInput,
      email: " PANKAJ@GMAIL.COM ",
    });

    expect(result.email).toBe("pankaj@gmail.com");
  });

  it.each([
    { name: "" },
    { name: "   " },
    { name: "a".repeat(101) },
    { email: "invalid-email" },
    { email: "" },
    { password: "1234567" },
    { password: "a".repeat(73) },
    { password: "😀".repeat(19) },
    { password: "" },
    { name: undefined },
    { email: undefined },
    { password: undefined },
  ])("should reject invalid input: %j", (input) => {
    const result = signupSchema.safeParse({
      ...validInput,
      ...input,
    });

    expect(result.success).toBe(false);
  });
});

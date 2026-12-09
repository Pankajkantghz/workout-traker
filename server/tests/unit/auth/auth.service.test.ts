import { describe, it, expect, vi, beforeEach } from "vitest";
import bcrypt from "bcryptjs";
import { signup } from "../../../src/features/auth/auth.service";
import { createUser, findUserByEmail } from "../../../src/features/auth/auth.repository";

vi.mock("bcryptjs");
vi.mock("../../../src/features/auth/auth.repository");

describe("Auth Service - Signup", () => {
  const input = {
    name: "Test User",
    email: "test@example.com",
    password: "Password@123",
  };

  const user = {
    id: "user-id",
    name: input.name,
    email: input.email,
    createdAt: new Date(),
  };

  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(findUserByEmail).mockResolvedValue(null);
    vi.mocked(bcrypt.hash as (password: string, salt: number) => Promise<string>).mockResolvedValue(
      "hashed-password",
    );
    vi.mocked(createUser).mockResolvedValue(user);
  });

  it("should register a new user", async () => {
    const result = await signup(input);

    expect(result).toEqual(user);
  });

  it("should hash the password before storing", async () => {
    await signup(input);

    expect(bcrypt.hash).toHaveBeenCalledWith(input.password, 12);

    expect(createUser).toHaveBeenCalledWith({
      name: input.name,
      email: input.email,
      passwordHash: "hashed-password",
    });
  });

  it("should reject an existing email", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(user);

    await expect(signup(input)).rejects.toMatchObject({
      statusCode: 409,
      message: "Email already registered",
    });

    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(createUser).not.toHaveBeenCalled();
  });

  it("should handle concurrent duplicate registration", async () => {
    const error = Object.assign(new Error("Duplicate email"), {
      code: "23505",
    });

    vi.mocked(createUser).mockRejectedValue(error);

    await expect(signup(input)).rejects.toMatchObject({
      statusCode: 409,
      message: "Email already registered",
    });
  });

  it("should propagate unexpected database errors", async () => {
    const error = new Error("Database unavailable");

    vi.mocked(createUser).mockRejectedValue(error);

    await expect(signup(input)).rejects.toBe(error);
  });
});

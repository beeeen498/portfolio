import { describe, expect, test } from "vitest";
import {
  cleanContactForm,
  hasErrors,
  validateContactForm,
} from "@/lib/contact";

const valid = {
  fullName: "Ben Kedem",
  email: "ben@example.com",
  message: "Hi!",
};

describe("validateContactForm", () => {
  test("a filled-in form has no errors", () => {
    const errors = validateContactForm(valid);
    expect(errors).toEqual({ fullName: false, email: false, message: false });
    expect(hasErrors(errors)).toBe(false);
  });

  test("empty fields are errors", () => {
    const errors = validateContactForm({ fullName: "", email: "", message: "" });
    expect(errors).toEqual({ fullName: true, email: true, message: true });
    expect(hasErrors(errors)).toBe(true);
  });

  test("only spaces counts as empty", () => {
    const errors = validateContactForm({ ...valid, fullName: "   ", message: "\n " });
    expect(errors.fullName).toBe(true);
    expect(errors.message).toBe(true);
  });

  test.each(["abc", "abc@", "@example.com", "ben@example", "ben @example.com"])(
    "rejects invalid email %j",
    (email) => {
      expect(validateContactForm({ ...valid, email }).email).toBe(true);
    },
  );

  test("accepts an email with spaces around it", () => {
    expect(validateContactForm({ ...valid, email: "  ben@example.com " }).email).toBe(false);
  });

  /* each field reports only its own error (bug: all used errors.fullName) */
  test("errors are independent per field", () => {
    expect(validateContactForm({ ...valid, email: "bad" })).toEqual({
      fullName: false,
      email: true,
      message: false,
    });
  });
});

describe("cleanContactForm", () => {
  /* bug: validation trimmed, but untrimmed values were sent */
  test("trims every field, so we send what we validated", () => {
    expect(
      cleanContactForm({ fullName: " Ben ", email: " ben@example.com ", message: " Hi " }),
    ).toEqual({ fullName: "Ben", email: "ben@example.com", message: "Hi" });
  });
});

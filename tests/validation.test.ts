
import { describe, expect, it } from "vitest";
import {
  createRequestSchema,
  transitionRequestSchema,
  requestIdSchema,
  loginSchema,
  extractionInputSchema,
  extractionOutputSchema,
  requestQuerySchema,
} from "@/lib/validation/schemas";

const validRequest = {
  title: "Laptop procurement request",
  description: "Purchase five laptops for the engineering team.",
};

describe("Request creation validation", () => {
  it("accepts a valid request", () => {
    expect(createRequestSchema.safeParse(validRequest).success).toBe(true);
  });

  it("rejects a missing title", () => {
    expect(
      createRequestSchema.safeParse({
        description: validRequest.description,
      }).success
    ).toBe(false);
  });

  it("rejects a missing description", () => {
    expect(
      createRequestSchema.safeParse({
        title: validRequest.title,
      }).success
    ).toBe(false);
  });

  it("rejects an empty title", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        title: "",
      }).success
    ).toBe(false);
  });

  it("rejects whitespace-only titles", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        title: "     ",
      }).success
    ).toBe(false);
  });

  it("rejects titles shorter than three characters", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        title: "AB",
      }).success
    ).toBe(false);
  });

  it("accepts the minimum title length", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        title: "ABC",
      }).success
    ).toBe(true);
  });

  it("accepts the maximum title length", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        title: "A".repeat(150),
      }).success
    ).toBe(true);
  });

  it("rejects titles exceeding 150 characters", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        title: "A".repeat(151),
      }).success
    ).toBe(false);
  });

  it("rejects short descriptions", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        description: "Short",
      }).success
    ).toBe(false);
  });

  it("rejects whitespace-only descriptions", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        description: " ".repeat(20),
      }).success
    ).toBe(false);
  });

  it("accepts the minimum description length", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        description: "A".repeat(10),
      }).success
    ).toBe(true);
  });

  it("accepts the maximum description length", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        description: "A".repeat(5000),
      }).success
    ).toBe(true);
  });

  it("rejects oversized descriptions", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        description: "A".repeat(5001),
      }).success
    ).toBe(false);
  });

  it("trims surrounding whitespace", () => {
    const result = createRequestSchema.parse({
      title: "  Laptop request  ",
      description: "  Purchase laptops for employees.  ",
    });

    expect(result.title).toBe("Laptop request");
    expect(result.description).toBe(
      "Purchase laptops for employees."
    );
  });

  it("rejects unauthorized status injection", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        status: "Approved",
      }).success
    ).toBe(false);
  });

  it("rejects ownership injection", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        created_by: "another-user",
      }).success
    ).toBe(false);
  });

  it("rejects non-string titles", () => {
    expect(
      createRequestSchema.safeParse({
        ...validRequest,
        title: 123,
      }).success
    ).toBe(false);
  });

  it("rejects null input", () => {
    expect(createRequestSchema.safeParse(null).success).toBe(false);
  });
});

describe("Status transition validation", () => {
  it.each([
    "Submitted",
    "Approved",
    "Rejected",
    "Cancelled",
  ])("accepts target status %s", (status) => {
    expect(
      transitionRequestSchema.safeParse({ status }).success
    ).toBe(true);
  });

  it.each([
    "Draft",
    "Pending",
    "approved",
    "",
    "Unknown",
  ])("rejects invalid target status %s", (status) => {
    expect(
      transitionRequestSchema.safeParse({ status }).success
    ).toBe(false);
  });

  it("rejects missing status", () => {
    expect(
      transitionRequestSchema.safeParse({}).success
    ).toBe(false);
  });

  it("rejects additional fields", () => {
    expect(
      transitionRequestSchema.safeParse({
        status: "Approved",
        role: "Reviewer",
      }).success
    ).toBe(false);
  });
});

describe("Request identifier validation", () => {
  it("accepts a valid UUID", () => {
    expect(
      requestIdSchema.safeParse(
        "1137c325-12ea-45ec-96bd-19bf4712e00a"
      ).success
    ).toBe(true);
  });

  it.each([
    "",
    "123",
    "invalid-uuid",
    "../admin",
    "REQ-12345678",
  ])("rejects invalid identifier %s", (id) => {
    expect(requestIdSchema.safeParse(id).success).toBe(false);
  });
});

describe("Authentication validation", () => {
  const validLogin = {
    email: "creator@example.com",
    password: "SecurePassword123",
  };

  it("accepts valid credentials", () => {
    expect(loginSchema.safeParse(validLogin).success).toBe(true);
  });

  it.each([
    "",
    "invalid-email",
    "user@",
    "@example.com",
  ])("rejects invalid email %s", (email) => {
    expect(
      loginSchema.safeParse({
        ...validLogin,
        email,
      }).success
    ).toBe(false);
  });

  it("rejects passwords shorter than eight characters", () => {
    expect(
      loginSchema.safeParse({
        ...validLogin,
        password: "1234567",
      }).success
    ).toBe(false);
  });

  it("accepts an eight-character password", () => {
    expect(
      loginSchema.safeParse({
        ...validLogin,
        password: "12345678",
      }).success
    ).toBe(true);
  });

  it("rejects passwords exceeding 128 characters", () => {
    expect(
      loginSchema.safeParse({
        ...validLogin,
        password: "A".repeat(129),
      }).success
    ).toBe(false);
  });

  it("rejects missing passwords", () => {
    expect(
      loginSchema.safeParse({
        email: validLogin.email,
      }).success
    ).toBe(false);
  });
});

describe("AI extraction input validation", () => {
  it("accepts natural language requirements", () => {
    expect(
      extractionInputSchema.safeParse({
        text: "Purchase five laptops for the engineering team.",
      }).success
    ).toBe(true);
  });

  it("rejects short prompts", () => {
    expect(
      extractionInputSchema.safeParse({
        text: "Buy laptops",
      }).success
    ).toBe(false);
  });

  it("rejects empty prompts", () => {
    expect(
      extractionInputSchema.safeParse({
        text: "",
      }).success
    ).toBe(false);
  });

  it("rejects whitespace-only prompts", () => {
    expect(
      extractionInputSchema.safeParse({
        text: " ".repeat(30),
      }).success
    ).toBe(false);
  });

  it("accepts the minimum prompt length", () => {
    expect(
      extractionInputSchema.safeParse({
        text: "A".repeat(20),
      }).success
    ).toBe(true);
  });

  it("accepts the maximum prompt length", () => {
    expect(
      extractionInputSchema.safeParse({
        text: "A".repeat(10000),
      }).success
    ).toBe(true);
  });

  it("rejects oversized prompts", () => {
    expect(
      extractionInputSchema.safeParse({
        text: "A".repeat(10001),
      }).success
    ).toBe(false);
  });

  it("rejects missing prompt fields", () => {
    expect(
      extractionInputSchema.safeParse({}).success
    ).toBe(false);
  });

  it("rejects unexpected input fields", () => {
    expect(
      extractionInputSchema.safeParse({
        text: "Purchase five laptops for the engineering team.",
        status: "Approved",
      }).success
    ).toBe(false);
  });
});

describe("AI structured output validation", () => {
  it("accepts valid structured output", () => {
    expect(
      extractionOutputSchema.safeParse(validRequest).success
    ).toBe(true);
  });

  it("rejects incomplete AI output", () => {
    expect(
      extractionOutputSchema.safeParse({
        title: "Laptop request",
      }).success
    ).toBe(false);
  });

  it("rejects unexpected AI-generated status", () => {
    expect(
      extractionOutputSchema.safeParse({
        ...validRequest,
        status: "Approved",
      }).success
    ).toBe(false);
  });

  it("rejects invalid AI-generated descriptions", () => {
    expect(
      extractionOutputSchema.safeParse({
        ...validRequest,
        description: "",
      }).success
    ).toBe(false);
  });

  it("rejects unstructured text output", () => {
    expect(
      extractionOutputSchema.safeParse(
        "Here is your generated request"
      ).success
    ).toBe(false);
  });

  it("rejects array output", () => {
    expect(
      extractionOutputSchema.safeParse([validRequest]).success
    ).toBe(false);
  });
});

describe("Request query validation", () => {
  it("provides default pagination values", () => {
    expect(requestQuerySchema.parse({})).toMatchObject({
      page: 1,
      limit: 10,
    });
  });

  it("coerces pagination strings into numbers", () => {
    expect(
      requestQuerySchema.parse({
        page: "2",
        limit: "20",
      })
    ).toMatchObject({
      page: 2,
      limit: 20,
    });
  });

  it.each([
    "Draft",
    "Submitted",
    "Approved",
    "Rejected",
    "Cancelled",
  ])("accepts status filter %s", (status) => {
    expect(
      requestQuerySchema.safeParse({ status }).success
    ).toBe(true);
  });

  it("rejects unknown status filters", () => {
    expect(
      requestQuerySchema.safeParse({
        status: "Unknown",
      }).success
    ).toBe(false);
  });

  it.each([0, -1, 1.5, 10001, "abc"])(
    "rejects invalid page %s",
    (page) => {
      expect(
        requestQuerySchema.safeParse({ page }).success
      ).toBe(false);
    }
  );

  it.each([0, -1, 101, 2.5, "abc"])(
    "rejects invalid limit %s",
    (limit) => {
      expect(
        requestQuerySchema.safeParse({ limit }).success
      ).toBe(false);
    }
  );

  it("accepts the maximum page size", () => {
    expect(
      requestQuerySchema.safeParse({
        limit: 100,
      }).success
    ).toBe(true);
  });

  it("accepts a valid search query", () => {
    expect(
      requestQuerySchema.safeParse({
        search: "Laptop",
      }).success
    ).toBe(true);
  });

  it("rejects oversized search queries", () => {
    expect(
      requestQuerySchema.safeParse({
        search: "A".repeat(151),
      }).success
    ).toBe(false);
  });
});

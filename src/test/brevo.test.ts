import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { sendEmail } from "@/lib/email/brevo";

describe("Brevo Transactional Email REST API Service", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      BREVO_API_KEY: "xkeysib-test-key",
      BREVO_SENDER_EMAIL: "noreply@etconx.ai",
      BREVO_SENDER_NAME: "ETHCONX.AI",
    };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("sends email successfully and returns messageId", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ messageId: "<msg-123@brevo>" }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const res = await sendEmail({
      to: { email: "user@example.com", name: "Test User" },
      subject: "Verify your account",
      htmlContent: "<p>Hello</p>",
      textContent: "Hello",
    });

    expect(res).toEqual({ success: true, messageId: "<msg-123@brevo>" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect((init?.headers as Record<string, string>)["api-key"]).toBe("xkeysib-test-key");
  });

  it("throws when BREVO_API_KEY is missing", async () => {
    delete process.env.BREVO_API_KEY;
    await expect(
      sendEmail({
        to: { email: "user@example.com" },
        subject: "Test",
        htmlContent: "<p>Test</p>",
      }),
    ).rejects.toThrow("Email service configuration is incomplete");
  });

  it("throws when BREVO_SENDER_EMAIL is missing", async () => {
    delete process.env.BREVO_SENDER_EMAIL;
    await expect(
      sendEmail({
        to: { email: "user@example.com" },
        subject: "Test",
        htmlContent: "<p>Test</p>",
      }),
    ).rejects.toThrow("Email service configuration is incomplete");
  });

  it("throws on invalid recipient email", async () => {
    await expect(
      sendEmail({
        to: { email: "not-an-email" },
        subject: "Test",
        htmlContent: "<p>Test</p>",
      }),
    ).rejects.toThrow("Invalid recipient email address");
  });

  it.each([400, 401, 403, 429, 500])("handles Brevo %i error response safely", async (status) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ code: "error_code", message: "Sensitive internal detail" }), {
        status,
      }),
    );

    await expect(
      sendEmail({
        to: { email: "user@example.com" },
        subject: "Test",
        htmlContent: "<p>Test</p>",
      }),
    ).rejects.toThrow("Email delivery failed");
  });

  it("handles network timeout", async () => {
    const timeoutErr = new Error("The operation was aborted due to timeout");
    timeoutErr.name = "TimeoutError";
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(timeoutErr);

    await expect(
      sendEmail({
        to: { email: "user@example.com" },
        subject: "Test",
        htmlContent: "<p>Test</p>",
      }),
    ).rejects.toThrow("Email delivery failed");
  });

  it("handles network failure", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("ECONNREFUSED"));

    await expect(
      sendEmail({
        to: { email: "user@example.com" },
        subject: "Test",
        htmlContent: "<p>Test</p>",
      }),
    ).rejects.toThrow("Email delivery failed");
  });
});

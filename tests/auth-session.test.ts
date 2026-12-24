import { afterEach, describe, expect, it } from "vitest";
import {
  SESSION_COOKIE_NAME,
  checkAppAuth,
  createSessionToken,
  readCookieFromHeader,
  verifyAppPassword,
  verifySessionToken,
} from "@/lib/auth/session";

const originalPassword = process.env.TASKRY_APP_PASSWORD;
const originalSecret = process.env.TASKRY_SESSION_SECRET;

afterEach(() => {
  if (originalPassword === undefined) {
    delete process.env.TASKRY_APP_PASSWORD;
  } else {
    process.env.TASKRY_APP_PASSWORD = originalPassword;
  }
  if (originalSecret === undefined) {
    delete process.env.TASKRY_SESSION_SECRET;
  } else {
    process.env.TASKRY_SESSION_SECRET = originalSecret;
  }
});

describe("single-user session auth", () => {
  it("verifies passwords using constant-time hashing", () => {
    expect(verifyAppPassword("super-secret", "super-secret")).toBe(true);
    expect(verifyAppPassword("wrong-pass", "super-secret")).toBe(false);
    expect(verifyAppPassword("", "super-secret")).toBe(false);
    expect(verifyAppPassword("anything", null)).toBe(false);
  });

  it("signs, verifies, and rejects tampered or expired session tokens", () => {
    const nowMs = Date.UTC(2026, 11, 24, 12, 0, 0);
    const token = createSessionToken({
      nowMs,
      ttlSeconds: 60,
      secret: "test-secret",
    });

    expect(
      verifySessionToken(token, { nowMs: nowMs + 30_000, secret: "test-secret" }),
    ).toBe(true);
    expect(
      verifySessionToken(token, { nowMs: nowMs + 61_000, secret: "test-secret" }),
    ).toBe(false);
    expect(
      verifySessionToken(token, { nowMs: nowMs + 10_000, secret: "other-secret" }),
    ).toBe(false);
    expect(
      verifySessionToken(`${token}tampered`, {
        nowMs: nowMs + 10_000,
        secret: "test-secret",
      }),
    ).toBe(false);
    expect(verifySessionToken("malformed", { secret: "test-secret" })).toBe(
      false,
    );
  });

  it("reads cookies cleanly from raw Cookie header", () => {
    const header = `theme=dark; ${SESSION_COOKIE_NAME}=abc.def; other=1`;
    expect(readCookieFromHeader(header, SESSION_COOKIE_NAME)).toBe("abc.def");
    expect(readCookieFromHeader(header, "missing")).toBeNull();
    expect(readCookieFromHeader(null, SESSION_COOKIE_NAME)).toBeNull();
  });

  it("allows open access when TASKRY_APP_PASSWORD is unset and guards when set", () => {
    delete process.env.TASKRY_APP_PASSWORD;
    expect(checkAppAuth(new Request("http://localhost/api/tasks"))).toBeNull();

    process.env.TASKRY_APP_PASSWORD = "my-password";
    process.env.TASKRY_SESSION_SECRET = "my-signing-secret";

    const unauth = checkAppAuth(new Request("http://localhost/api/tasks"));
    expect(unauth?.status).toBe(401);

    const token = createSessionToken();
    const authed = checkAppAuth(
      new Request("http://localhost/api/tasks", {
        headers: { cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}` },
      }),
    );
    expect(authed).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { decodeJwt, isTokenExpired } from "./session";
import { fakeJwt } from "../../test/utils";

const now = () => Math.floor(Date.now() / 1000);

describe("decodeJwt", () => {
  it("reads the payload", () => {
    expect(decodeJwt(fakeJwt(123))).toEqual({ exp: 123 });
  });

  it("returns null for garbage", () => {
    expect(decodeJwt("not-a-jwt")).toBeNull();
  });
});

describe("isTokenExpired", () => {
  it("is false for a token valid for an hour", () => {
    expect(isTokenExpired(fakeJwt(now() + 3600))).toBe(false);
  });

  it("is true for a past expiry", () => {
    expect(isTokenExpired(fakeJwt(now() - 10))).toBe(true);
  });

  it("treats tokens expiring within the skew window as expired", () => {
    expect(isTokenExpired(fakeJwt(now() + 10), 30)).toBe(true);
  });

  it("treats malformed tokens as expired", () => {
    expect(isTokenExpired("garbage")).toBe(true);
    expect(isTokenExpired(null)).toBe(true);
  });
});

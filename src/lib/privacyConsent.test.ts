// @ts-ignore -- Tests use the project's Bun convention.
import { expect, test } from "bun:test";
import { analyticsAllowed, parseAnalyticsConsent } from "./privacyConsent";

test("analytics stays off before a visitor makes a choice", () => {
  expect(analyticsAllowed(parseAnalyticsConsent(null))).toBe(false);
});

test("only an affirmative analytics choice enables analytics", () => {
  expect(analyticsAllowed(parseAnalyticsConsent("accepted"))).toBe(true);
  expect(analyticsAllowed(parseAnalyticsConsent("rejected"))).toBe(false);
  expect(analyticsAllowed(parseAnalyticsConsent("unexpected"))).toBe(false);
});

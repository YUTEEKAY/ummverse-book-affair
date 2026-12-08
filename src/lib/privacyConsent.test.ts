import test from "node:test";
import assert from "node:assert/strict";
import { analyticsAllowed, parseAnalyticsConsent } from "./privacyConsent";

test("analytics stays off before a visitor makes a choice", () => {
  assert.equal(analyticsAllowed(parseAnalyticsConsent(null)), false);
});

test("only an affirmative analytics choice enables analytics", () => {
  assert.equal(analyticsAllowed(parseAnalyticsConsent("accepted")), true);
  assert.equal(analyticsAllowed(parseAnalyticsConsent("rejected")), false);
  assert.equal(analyticsAllowed(parseAnalyticsConsent("unexpected")), false);
});

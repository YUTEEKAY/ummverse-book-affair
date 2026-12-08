export const ANALYTICS_CONSENT_KEY = "ummverse_analytics_consent";
export const OPEN_PRIVACY_SETTINGS_EVENT = "ummverse:open-privacy-settings";
const CONSENT_EVENT = "ummverse:analytics-consent";

export type AnalyticsConsent = "accepted" | "rejected" | null;

export function parseAnalyticsConsent(value: string | null): AnalyticsConsent {
  return value === "accepted" || value === "rejected" ? value : null;
}

export function getAnalyticsConsent(): AnalyticsConsent {
  try {
    return parseAnalyticsConsent(localStorage.getItem(ANALYTICS_CONSENT_KEY));
  } catch {
    return null;
  }
}

export function analyticsAllowed(value: AnalyticsConsent): boolean {
  return value === "accepted";
}

export function saveAnalyticsConsent(value: Exclude<AnalyticsConsent, null>) {
  try {
    localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
  } catch {
    // The in-memory choice still prevents analytics from loading.
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function onAnalyticsConsentChange(listener: () => void) {
  window.addEventListener(CONSENT_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(CONSENT_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function openPrivacySettings() {
  window.dispatchEvent(new Event(OPEN_PRIVACY_SETTINGS_EVENT));
}

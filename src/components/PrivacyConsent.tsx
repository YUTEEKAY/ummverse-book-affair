import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  analyticsAllowed,
  getAnalyticsConsent,
  onAnalyticsConsentChange,
  openPrivacySettings,
  OPEN_PRIVACY_SETTINGS_EVENT,
  saveAnalyticsConsent,
  type AnalyticsConsent,
} from "@/lib/privacyConsent";

export function OptionalAnalytics({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<AnalyticsConsent>(() => getAnalyticsConsent());
  useEffect(() => onAnalyticsConsentChange(() => setConsent(getAnalyticsConsent())), []);
  return analyticsAllowed(consent) ? children : null;
}

export function PrivacyConsentBanner() {
  const [visible, setVisible] = useState(() => getAnalyticsConsent() === null);

  useEffect(() => {
    const open = () => setVisible(true);
    window.addEventListener(OPEN_PRIVACY_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_PRIVACY_SETTINGS_EVENT, open);
  }, []);

  if (!visible) return null;

  const choose = (value: "accepted" | "rejected") => {
    saveAnalyticsConsent(value);
    setVisible(false);
  };

  return (
    <aside aria-label="Privacy choices" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-lg border border-border bg-background p-4 shadow-xl sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 text-sm leading-relaxed">
          <p className="font-serif text-lg font-semibold">Your privacy, your choice</p>
          <p className="mt-1 text-muted-foreground">
            Ummverse uses necessary storage for sign-in and site features. With your consent, Vercel analytics helps us understand traffic and performance. Rejecting it will not limit your reading or account.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Read our <Link to="/privacy" className="text-primary underline">Privacy Policy</Link>. You can change this choice anytime using Privacy choices in the footer.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" onClick={() => choose("rejected")}>Reject analytics</Button>
          <Button onClick={() => choose("accepted")}>Accept analytics</Button>
        </div>
      </div>
    </aside>
  );
}

export function PrivacySettingsButton() {
  return <Button type="button" variant="link" className="h-auto p-0 text-xs text-muted-foreground" onClick={openPrivacySettings}>Privacy choices</Button>;
}

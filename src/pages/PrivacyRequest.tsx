import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const requestTypes = [
  ["access", "Access or confirm my data"],
  ["correction", "Correct inaccurate data"],
  ["erasure", "Erase my data"],
  ["restriction", "Restrict processing"],
  ["objection", "Object to processing"],
  ["portability", "Receive a portable copy"],
  ["grievance", "Privacy grievance (SNAG)"],
] as const;

export default function PrivacyRequest() {
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email ?? "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState("access");
  const [details, setDetails] = useState("");
  const [outcome, setOutcome] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { data, error: requestError } = await supabase.rpc("submit_privacy_request", {
      _email: email,
      _full_name: name,
      _phone: phone,
      _request_type: type,
      _details: details,
      _desired_outcome: outcome,
    });
    setBusy(false);
    if (requestError) {
      setError(requestError.message);
      return;
    }
    setReference(data);
    setDetails("");
    setOutcome("");
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <ShieldCheck className="mb-4 h-8 w-8 text-primary" />
          <h1 className="font-serif text-4xl font-semibold">Privacy request or grievance</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Ask Ummverse Ventures to access, correct, erase, restrict or provide your personal data. You can also object to processing or raise a Data Subject’s Standard Notice to Address Grievance (SNAG).
          </p>
        </div>

        {reference ? (
          <Card className="space-y-4 p-6" role="status">
            <h2 className="font-serif text-2xl font-semibold">Request received</h2>
            <p>Your reference is <strong className="break-all">{reference}</strong>. Keep it for follow-up.</p>
            <p className="text-muted-foreground">We will review the request and respond using {user?.email ?? email}. We may need to verify your identity before acting.</p>
            <Button variant="outline" onClick={() => setReference("")}>Submit another request</Button>
          </Card>
        ) : (
          <Card className="p-5 sm:p-7">
            <form onSubmit={submit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="privacy-name">Full name</Label>
                  <Input id="privacy-name" value={name} onChange={event => setName(event.target.value)} maxLength={100} autoComplete="name" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="privacy-email">Email address</Label>
                  <Input id="privacy-email" type="email" value={user?.email ?? email} onChange={event => setEmail(event.target.value)} disabled={!!user} maxLength={254} autoComplete="email" required />
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="privacy-phone">Phone number (optional)</Label>
                  <Input id="privacy-phone" type="tel" value={phone} onChange={event => setPhone(event.target.value)} maxLength={40} autoComplete="tel" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="privacy-type">Request type</Label>
                  <select id="privacy-type" value={type} onChange={event => setType(event.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    {requestTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="privacy-details">What happened, and which data is involved?</Label>
                <Textarea id="privacy-details" value={details} onChange={event => setDetails(event.target.value)} minLength={20} maxLength={5000} rows={6} required placeholder="Include relevant dates, pages, people or account details. For a grievance, describe any loss you suffered." />
                <p className="text-xs text-muted-foreground">Do not include passwords, card numbers or unrelated sensitive information.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="privacy-outcome">What outcome are you asking for? (optional)</Label>
                <Textarea id="privacy-outcome" value={outcome} onChange={event => setOutcome(event.target.value)} maxLength={2000} rows={3} placeholder="For example, correct my name, delete my quiz history or explain why my data was used." />
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={busy} className="w-full sm:w-auto">
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Submit privacy request
              </Button>
            </form>
          </Card>
        )}

        <section className="mt-8 space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>Signed-in readers can also download their data or delete their account from the <Link to="/dashboard" className="text-primary underline">dashboard</Link>.</p>
          <p>Using this form is not required before contacting the regulator. You may complain directly to the <a href="https://ndpc.gov.ng/" target="_blank" rel="noreferrer" className="text-primary underline">Nigeria Data Protection Commission</a>.</p>
          <p>You can also email <a href="mailto:ummatanko@gmail.com" className="text-primary underline">ummatanko@gmail.com</a> or read our <Link to="/privacy" className="text-primary underline">Privacy Policy</Link>.</p>
        </section>
      </main>
    </div>
  );
}

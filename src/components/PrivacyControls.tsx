import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Download, Loader2, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { userDisplay } from "@/components/UserMenu";
import { downloadJson, readerPrivacyRequest } from "@/lib/readerPrivacy";
import { openPrivacySettings } from "@/lib/privacyConsent";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function PrivacyControls() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(userDisplay(user).name);
  const [busy, setBusy] = useState<"profile" | "export" | "delete" | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const updateProfile = async () => {
    if (!user || !name.trim()) return;
    setBusy("profile");
    const [{ error: profileError }, { error: authError }] = await Promise.all([
      supabase.from("profiles").update({ full_name: name.trim() }).eq("id", user.id),
      supabase.auth.updateUser({ data: { full_name: name.trim() } }),
    ]);
    setBusy(null);
    if (profileError || authError) return toast.error("We could not update your name. Please submit a correction request.");
    toast.success("Your name has been updated.");
  };

  const exportData = async () => {
    setBusy("export");
    try {
      const data = await readerPrivacyRequest("export");
      downloadJson(`ummverse-data-${new Date().toISOString().slice(0, 10)}.json`, data);
      toast.success("Your data download is ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We could not export your data.");
    } finally {
      setBusy(null);
    }
  };

  const deleteAccount = async () => {
    setBusy("delete");
    try {
      await readerPrivacyRequest("delete");
      await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
      toast.success("Your account and reading data have been deleted.");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We could not delete your account.");
      setBusy(null);
      setDialogOpen(false);
      setConfirmation("");
    }
  };

  return (
    <section aria-labelledby="privacy-controls" className="space-y-4">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-primary" />
        <h2 id="privacy-controls" className="font-serif text-2xl font-semibold">Privacy & account data</h2>
      </div>
      <Card className="grid gap-6 p-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <h3 className="font-medium">Review and correct your profile</h3>
            <p className="mt-1 text-sm text-muted-foreground">Update the name attached to your account. For an email change or other correction, use the privacy request form.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="dashboard-full-name">Full name</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input id="dashboard-full-name" value={name} onChange={event => setName(event.target.value)} maxLength={100} />
              <Button variant="outline" onClick={updateProfile} disabled={busy !== null || !name.trim()}>
                {busy === "profile" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save name
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <Button variant="link" className="h-auto p-0" asChild><Link to="/privacy-request">Submit a privacy request</Link></Button>
            <Button variant="link" className="h-auto p-0" onClick={openPrivacySettings}>Change analytics choice</Button>
          </div>
        </div>
        <div className="space-y-4 border-border lg:border-l lg:pl-6">
          <div>
            <h3 className="font-medium">Download or delete your data</h3>
            <p className="mt-1 text-sm text-muted-foreground">Download a machine-readable JSON copy of your profile, reading activity, reviews, subscriptions and requests.</p>
          </div>
          <Button variant="outline" onClick={exportData} disabled={busy !== null}>
            {busy === "export" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}Download my data
          </Button>
          <div className="border-t border-border pt-4">
            <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <AlertDialogTrigger asChild><Button variant="destructive" disabled={busy !== null}><Trash2 className="mr-2 h-4 w-4" />Delete account</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Permanently delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This deletes your sign-in, saved books, quiz history, reviews and reading activity. Cancel future subscription renewals first. Payment records required for accounting or legal duties may be retained as explained in our Privacy Policy.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="space-y-2">
                  <Label htmlFor="confirm-delete">Type DELETE to confirm</Label>
                  <Input id="confirm-delete" value={confirmation} onChange={event => setConfirmation(event.target.value)} autoComplete="off" />
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setConfirmation("")}>Keep my account</AlertDialogCancel>
                  <Button variant="destructive" onClick={deleteAccount} disabled={confirmation !== "DELETE" || busy !== null}>
                    {busy === "delete" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Delete permanently
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </Card>
    </section>
  );
}

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type PrivacyRequestRow = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  request_type: string;
  details: string;
  desired_outcome: string | null;
  status: "open" | "in_review" | "resolved";
  admin_notes: string | null;
  created_at: string;
};

function RequestCard({ request }: { request: PrivacyRequestRow }) {
  const [status, setStatus] = useState(request.status);
  const [notes, setNotes] = useState(request.admin_notes ?? "");
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from("privacy_requests").update({ status, admin_notes: notes.trim() || null, updated_at: new Date().toISOString() }).eq("id", request.id);
    setSaving(false);
    if (error) return toast.error("Could not update this privacy request.");
    toast.success("Privacy request updated.");
    queryClient.invalidateQueries({ queryKey: ["admin-privacy-requests"] });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col justify-between gap-2 sm:flex-row">
          <div>
            <CardTitle className="text-lg capitalize">{request.request_type.replaceAll("_", " ")} request</CardTitle>
            <CardDescription>{request.full_name || "No name supplied"} · {request.email}{request.phone ? ` · ${request.phone}` : ""}</CardDescription>
          </div>
          <p className="shrink-0 text-xs text-muted-foreground">{new Date(request.created_at).toLocaleString()}</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div><p className="mb-1 text-sm font-medium">Request details</p><p className="whitespace-pre-wrap text-sm text-muted-foreground">{request.details}</p></div>
        {request.desired_outcome && <div><p className="mb-1 text-sm font-medium">Requested outcome</p><p className="whitespace-pre-wrap text-sm text-muted-foreground">{request.desired_outcome}</p></div>}
        <p className="text-xs text-muted-foreground">Reference: {request.id}</p>
        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <div className="space-y-2">
            <Label htmlFor={`status-${request.id}`}>Status</Label>
            <select id={`status-${request.id}`} value={status} onChange={event => setStatus(event.target.value as PrivacyRequestRow["status"])} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="open">Open</option><option value="in_review">In review</option><option value="resolved">Resolved</option>
            </select>
          </div>
          <div className="space-y-2"><Label htmlFor={`notes-${request.id}`}>Response and internal notes</Label><Textarea id={`notes-${request.id}`} value={notes} onChange={event => setNotes(event.target.value)} maxLength={4000} rows={2} /></div>
        </div>
        <Button size="sm" onClick={save} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save response</Button>
      </CardContent>
    </Card>
  );
}

export function PrivacyRequests() {
  const { data = [], isLoading } = useQuery({
    queryKey: ["admin-privacy-requests"],
    queryFn: async () => {
      const { data, error } = await supabase.from("privacy_requests").select("*").order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data as PrivacyRequestRow[];
    },
  });

  return (
    <section className="mb-10 space-y-4" aria-labelledby="privacy-requests-title">
      <div className="flex items-center gap-2"><ShieldCheck className="h-6 w-6 text-primary" /><h2 id="privacy-requests-title" className="text-2xl font-bold">Privacy Requests</h2></div>
      <p className="text-sm text-muted-foreground">Review reader rights requests and grievances. Record the response, then send it to the reader. For SNAG grievances, also report the decision through the NDPC’s designated platform when available.</p>
      {isLoading ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : data.length === 0 ? <Card><CardContent className="py-6 text-sm text-muted-foreground">No privacy requests yet.</CardContent></Card> : <div className="space-y-4">{data.map(request => <RequestCard key={request.id} request={request} />)}</div>}
    </section>
  );
}

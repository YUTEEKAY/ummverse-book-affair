import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type ReaderPrivacyAction = "export" | "delete";

export async function readerPrivacyRequest(action: ReaderPrivacyAction) {
  const { data, error } = await supabase.functions.invoke("reader-privacy", { body: { action } });
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const message = await error.context.json().catch(() => ({}));
      throw new Error(message.error ?? "We could not complete your privacy request.");
    }
    throw new Error("We could not connect. Please try again.");
  }
  return data;
}

export function downloadJson(filename: string, value: unknown) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

import { db, handle, user } from "../_shared/flutterwave.ts";

const readerTables = ["book_views", "saved_books", "quiz_history", "reviews", "feature_usage"] as const;

Deno.serve(req => handle(req, async () => {
  const account = await user(req);
  const body = await req.json();
  if (body.action !== "export" && body.action !== "delete") throw new Error("Choose a valid privacy action.");
  const store = db();

  if (body.action === "export") {
    const [profile, usage, savedBooks, quizHistory, reviews, bookViews, subscriptions, checkouts, transactions, requests] = await Promise.all([
      store.from("profiles").select("*").eq("id", account.id).maybeSingle(),
      store.from("feature_usage").select("*").eq("user_id", account.id).maybeSingle(),
      store.from("saved_books").select("*").eq("user_id", account.id),
      store.from("quiz_history").select("*").eq("user_id", account.id),
      store.from("reviews").select("*").eq("user_id", account.id),
      store.from("book_views").select("*").eq("user_id", account.id),
      store.from("subscriptions").select("*").eq("user_id", account.id),
      store.from("flutterwave_checkouts").select("*").eq("user_id", account.id),
      store.from("flutterwave_transactions").select("*").eq("user_id", account.id),
      store.from("privacy_requests").select("*").eq("user_id", account.id),
    ]);
    const results = [profile, usage, savedBooks, quizHistory, reviews, bookViews, subscriptions, checkouts, transactions, requests];
    const failed = results.find(result => result.error);
    if (failed?.error) throw failed.error;
    return {
      exported_at: new Date().toISOString(),
      account: { id: account.id, email: account.email, created_at: account.created_at, last_sign_in_at: account.last_sign_in_at },
      profile: profile.data,
      trial_usage: usage.data,
      saved_books: savedBooks.data,
      quiz_history: quizHistory.data,
      reviews: reviews.data,
      book_views: bookViews.data,
      subscriptions: subscriptions.data,
      payment_checkouts: checkouts.data,
      payment_transactions: transactions.data,
      privacy_requests: requests.data,
    };
  }

  const { data: subscriptions, error: subscriptionError } = await store.from("subscriptions")
    .select("id, status, cancel_at_period_end, current_period_end")
    .eq("user_id", account.id);
  if (subscriptionError) throw subscriptionError;
  const renewalActive = subscriptions?.some(subscription =>
    ["active", "trialing", "past_due", "active_monthly", "active_annual"].includes(subscription.status) &&
    !subscription.cancel_at_period_end &&
    (!subscription.current_period_end || new Date(subscription.current_period_end) > new Date())
  );
  if (renewalActive) throw new Error("Cancel future subscription renewals before deleting your account.");

  for (const table of readerTables) {
    const { error } = await store.from(table).delete().eq("user_id", account.id);
    if (error) throw error;
  }

  const { error } = await store.auth.admin.deleteUser(account.id);
  if (error) throw error;
  return { deleted: true };
}));

// Sends the pre-launch notice to one member and records it in
// public.prelaunch_notices. Called by the database trigger on every new
// account (auth.users INSERT), and by hand for members who joined before the
// trigger existed. Only callers with the internal webhook secret get in.
//
// Safe to call twice for the same member: if the current notice version is
// already logged for them, nothing is sent.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { NOTICE_SUBJECT, NOTICE_VERSION, noticeHtml, noticeText } from "./notice.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const INTERNAL_WEBHOOK_SECRET = Deno.env.get("INTERNAL_WEBHOOK_SECRET");

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

serve(async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const providedSecret = req.headers.get("x-internal-secret");
  if (!INTERNAL_WEBHOOK_SECRET || providedSecret !== INTERNAL_WEBHOOK_SECRET) {
    return json({ error: "Unauthorized" }, 401);
  }

  let userId: string | undefined;
  try {
    ({ user_id: userId } = await req.json());
  } catch {
    return json({ error: "Invalid body" }, 400);
  }
  if (!userId) return json({ error: "user_id is required" }, 400);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { data: already, error: lookupError } = await supabase
    .from("prelaunch_notices")
    .select("id")
    .eq("user_id", userId)
    .eq("notice_version", NOTICE_VERSION)
    .maybeSingle();
  if (lookupError) {
    console.error("prelaunch_notices lookup failed:", lookupError.message);
    return json({ error: "Lookup failed" }, 500);
  }
  if (already) return json({ success: true, skipped: "already sent" });

  const { data: userData, error: userError } = await supabase.auth.admin.getUserById(userId);
  const email = userData?.user?.email;
  if (userError || !email) {
    console.error("No email for user", userId, userError?.message);
    return json({ error: "User email not found" }, 404);
  }

  const sendResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Uniting Hearts <hello@contact.unityhearts.app>",
      to: [email],
      subject: NOTICE_SUBJECT,
      html: noticeHtml(),
      text: noticeText(),
    }),
  });
  const sendResult = await sendResponse.json().catch(() => ({}));
  if (!sendResponse.ok) {
    console.error("Resend error for user", userId, sendResult);
    return json({ error: "Email send failed" }, 502);
  }

  const { error: logError } = await supabase.from("prelaunch_notices").insert({
    user_id: userId,
    email,
    notice_version: NOTICE_VERSION,
    resend_id: sendResult?.id ?? null,
  });
  if (logError) {
    // The email went out; only the record failed. Say so loudly.
    console.error("Notice sent but not logged for user", userId, logError.message);
    return json({ success: true, logged: false }, 200);
  }

  console.log("Pre-launch notice sent to user", userId);
  return json({ success: true, logged: true });
});

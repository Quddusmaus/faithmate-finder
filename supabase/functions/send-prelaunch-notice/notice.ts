// The pre-launch notice every member gets until the app officially launches.
// Wording approved by Q on 2026-10-05 and sent by hand to the members at the
// time. Change NOTICE_VERSION whenever the wording changes, so the sent log
// (public.prelaunch_notices) shows exactly which text each member received.

export const NOTICE_VERSION = "2026-10-05";

export const NOTICE_SUBJECT = "A note from the Uniting Hearts team";

export const NOTICE_PARAGRAPHS = [
  "Alláh-u-Abhá,",
  "We're so glad you're here. Uniting Hearts hasn't officially launched yet — over the next month we'll be running tests as we prepare to launch on Google Play and the Apple App Store.",
  "In the meantime, feel free to explore the app, but please do so with care. Profiles have not yet been verified, so use your best judgment with anyone you meet until we officially launch.",
  "Thank you for being an early part of this community.",
  "The Uniting Hearts Team",
];

export function noticeText(): string {
  return NOTICE_PARAGRAPHS.join("\n\n");
}

export function noticeHtml(): string {
  const paragraphs = NOTICE_PARAGRAPHS.map(
    (p) =>
      `<p style="color: #374151; font-size: 16px; line-height: 1.7; margin: 0 0 16px;">${p}</p>`,
  ).join("\n");
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #fdf2f8; margin: 0; padding: 40px 20px;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
${paragraphs}
  </div>
</body>
</html>`;
}

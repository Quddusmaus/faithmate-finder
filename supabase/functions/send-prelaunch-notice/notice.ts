// The pre-launch notice every member gets until the app officially launches.
// Based on the note Q approved on 2026-10-05 (sent by hand to the members at
// the time), with safety and acknowledgement wording added on 2026-12-08.
// Change NOTICE_VERSION whenever the wording changes, so the sent log
// (public.prelaunch_notices) shows exactly which text each member received.

export const NOTICE_VERSION = "2026-12-08";

export const NOTICE_SUBJECT = "Important: a note from the Uniting Hearts team";

type Block = { kind: "p"; text: string } | { kind: "list"; items: string[] };

const SITE = "https://unityhearts.app";

export const NOTICE_BLOCKS: Block[] = [
  { kind: "p", text: "Alláh-u-Abhá," },
  {
    kind: "p",
    text: "We're so glad you're here. Uniting Hearts hasn't officially launched yet — over the next month we'll be running tests as we prepare to launch on Google Play and the Apple App Store.",
  },
  { kind: "p", text: "Please read this carefully before you use the app:" },
  {
    kind: "list",
    items: [
      "Uniting Hearts is in a testing period. Features may change, and the app may not always work as expected.",
      "Profiles have not been verified. We have not confirmed any member's identity, age, photos, marital status, faith, or anything else members say about themselves, and we do not run background checks.",
      "You must be 18 or older to use Uniting Hearts.",
      "You are responsible for your own safety and for your decisions about whom you talk to or meet.",
    ],
  },
  {
    kind: "p",
    text: "In the meantime, feel free to explore the app, but please do so with care. Use your best judgment with anyone you meet until we officially launch. If you choose to connect with someone:",
  },
  {
    kind: "list",
    items: [
      "Get to know them in the app before sharing your phone number, home address, workplace, or other personal details.",
      "Never send money, gift cards, or financial information to anyone you meet through the app.",
      "If you meet in person, meet in a public place, arrange your own transportation, and tell a friend or family member where you will be.",
      `If anything feels wrong, stop contact and report the person with the Report button on their profile, or write to us at ${SITE}/contact. If you are ever in danger, contact your local emergency services first.`,
    ],
  },
  {
    kind: "p",
    text: `More safety tips: ${SITE}/safety. By continuing to use Uniting Hearts, you agree to our Terms of Service (${SITE}/terms) and Privacy Policy (${SITE}/privacy).`,
  },
  { kind: "p", text: "Thank you for being an early part of this community." },
  { kind: "p", text: "The Uniting Hearts Team" },
];

export function noticeText(): string {
  return NOTICE_BLOCKS.map((b) =>
    b.kind === "p" ? b.text : b.items.map((i) => `• ${i}`).join("\n"),
  ).join("\n\n");
}

const P = 'style="color: #374151; font-size: 16px; line-height: 1.7; margin: 0 0 16px;"';
const LI = 'style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 8px;"';

export function noticeHtml(): string {
  const body = NOTICE_BLOCKS.map((b) =>
    b.kind === "p"
      ? `<p ${P}>${b.text}</p>`
      : `<ul style="padding-left: 22px; margin: 0 0 16px;">${b.items
          .map((i) => `<li ${LI}>${i}</li>`)
          .join("")}</ul>`,
  ).join("\n");
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #fdf2f8; margin: 0; padding: 40px 20px;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
${body}
  </div>
</body>
</html>`;
}

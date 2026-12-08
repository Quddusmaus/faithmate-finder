import { describe, expect, it } from "vitest";
import {
  NOTICE_SUBJECT,
  NOTICE_VERSION,
  noticeHtml,
  noticeText,
} from "../../supabase/functions/send-prelaunch-notice/notice";

// The pre-launch notice is a safety and liability notice. These checks make
// sure an edit never drops the parts that matter.
describe("pre-launch notice", () => {
  it("keeps the approved subject and a version label", () => {
    expect(NOTICE_SUBJECT).toBe("A note from the Uniting Hearts team");
    expect(NOTICE_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}/);
  });

  it("says the app has not launched and profiles are not verified", () => {
    for (const body of [noticeText(), noticeHtml()]) {
      expect(body).toContain("Alláh-u-Abhá");
      expect(body).toContain("hasn't officially launched yet");
      expect(body).toContain("Profiles have not yet been verified");
      expect(body).toContain("use your best judgment with anyone you meet");
    }
  });
});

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
  it("has a subject and a version label", () => {
    expect(NOTICE_SUBJECT).toContain("Uniting Hearts");
    expect(NOTICE_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}/);
  });

  it("keeps the safety and acknowledgement wording", () => {
    for (const body of [noticeText(), noticeHtml()]) {
      expect(body).toContain("Alláh-u-Abhá");
      expect(body).toContain("hasn't officially launched yet");
      expect(body).toContain("Profiles have not been verified");
      expect(body).toContain("we do not run background checks");
      expect(body).toContain("18 or older");
      expect(body).toContain("responsible for your own safety");
      expect(body).toContain("Never send money");
      expect(body).toContain("emergency services");
      expect(body).toContain("https://unityhearts.app/terms");
      expect(body).toContain("https://unityhearts.app/privacy");
    }
  });
});

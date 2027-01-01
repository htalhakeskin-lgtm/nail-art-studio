import { describe, expect, it } from "vitest";

import { announcementKey, isAnnouncementActive } from "./announcement";

const notice = {
  enabled: true,
  text: "Yılbaşı haftası 19.00'da kapanıyoruz.",
  linkLabel: "",
  href: "",
  startsOn: "2026-12-28",
  endsOn: "2027-01-02",
};

describe("BR-DYR-001 announcement", () => {
  it("shows from the first day to the last day, both included", () => {
    expect(isAnnouncementActive(notice, "2026-12-27")).toBe(false);
    expect(isAnnouncementActive(notice, "2026-12-28")).toBe(true);
    expect(isAnnouncementActive(notice, "2027-01-02")).toBe(true);
    expect(isAnnouncementActive(notice, "2027-01-03")).toBe(false);
  });

  it("an empty day leaves that side open", () => {
    expect(isAnnouncementActive({ ...notice, startsOn: "", endsOn: "" }, "2030-01-01")).toBe(true);
    expect(isAnnouncementActive({ ...notice, startsOn: "" }, "2020-01-01")).toBe(true);
  });

  it("stays away when it is off or has no text", () => {
    expect(isAnnouncementActive({ ...notice, enabled: false }, "2026-12-30")).toBe(false);
    expect(isAnnouncementActive({ ...notice, text: "" }, "2026-12-30")).toBe(false);
  });

  it("a new text gets a new key", () => {
    expect(announcementKey(notice.text)).toBe(announcementKey(notice.text));
    expect(announcementKey(notice.text)).not.toBe(announcementKey("Pazartesi açığız."));
  });
});

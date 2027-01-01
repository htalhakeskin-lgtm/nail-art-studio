import type { SiteSettings } from "../schemas";

export type Announcement = SiteSettings["announcement"];

/**
 * BR-DYR-001: shown only while it is on, has a text and today (Istanbul, YYYY-MM-DD) lies
 * between its first and last day. An empty day leaves that side open.
 */
export function isAnnouncementActive(announcement: Announcement, today: string): boolean {
  const { enabled, text, startsOn, endsOn } = announcement;
  return enabled && text !== "" && (!startsOn || startsOn <= today) && (!endsOn || today <= endsOn);
}

/** Short key of the text: closing one notice never hides the next one. */
export function announcementKey(text: string): string {
  let hash = 0;
  for (const char of text) hash = (Math.imul(hash, 31) + (char.codePointAt(0) ?? 0)) | 0;
  return (hash >>> 0).toString(36);
}

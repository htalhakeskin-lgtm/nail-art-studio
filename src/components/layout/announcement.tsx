import { getActiveAnnouncement } from "@/features/site";
import { AnnouncementBar } from "@/features/site/client";

/** The owner's dated notice, above the header on every public page (V-38, REQ-030). */
export async function Announcement() {
  const notice = await getActiveAnnouncement();
  return notice && <AnnouncementBar key={notice.id} {...notice} />;
}

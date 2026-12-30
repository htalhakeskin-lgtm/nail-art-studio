/**
 * The maker's credit in the footer's last row, opposite the demo note (17 §3 IC-07, 06 AR-08).
 * Plain small text like the rest of that row, not a badge. "Created by" is English: `lang="en"`
 * keeps a Turkish screen reader from mangling it (KURALLAR C).
 */
export function SiteCredit({ className }: { className?: string }) {
  return (
    <p className={className ?? "shrink-0 text-sm text-muted-foreground sm:ml-auto"}>
      <span lang="en">Created by</span> <span className="text-foreground">Talha Keskin</span>
    </p>
  );
}

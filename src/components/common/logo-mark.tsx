/**
 * The studio's mark (K-45): a nail seen from above, one brush stroke across it. The same drawing
 * as src/app/icon.svg.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 36" aria-hidden="true" className={className}>
      <path
        d="M14 0C6 0 0 7.6 0 17v12a7 7 0 0 0 7 7h14a7 7 0 0 0 7-7V17C28 7.6 22 0 14 0z"
        fill="var(--primary)"
      />
      <path
        d="M5 25c5.5 0 5.500-11 10-11s3.500 8 8 8"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

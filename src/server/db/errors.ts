/** PostgreSQL error codes this project reacts to. */
export const UNIQUE_VIOLATION = "23505";
export const EXCLUSION_VIOLATION = "23P01";
export const DEADLOCK_DETECTED = "40P01";

/** The database's own code; Drizzle wraps the driver error in `cause`. */
export function pgErrorCode(error: unknown): string | undefined {
  const own = (error as { code?: string }).code;
  return own ?? (error as { cause?: { code?: string } }).cause?.code;
}

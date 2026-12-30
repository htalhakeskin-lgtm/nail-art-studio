import { DEADLOCK_DETECTED, EXCLUSION_VIOLATION, pgErrorCode } from "@/server/db/errors";

const MAX_TRIES = 3;

/**
 * Runs a write that takes a slot; `null` when someone else holds it (BR-RND-003). Two writes
 * for one slot in the same instant wait for each other inside the exclusion constraint, and
 * PostgreSQL then ends one of them as a deadlock: that one simply tries again and finds the
 * slot taken (or free, if the other write was rolled back).
 */
export async function writeSlot<T>(write: () => Promise<T>): Promise<T | null> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await write();
    } catch (error) {
      const code = pgErrorCode(error);
      if (code === EXCLUSION_VIOLATION) return null;
      if (code !== DEADLOCK_DETECTED || attempt >= MAX_TRIES) throw error;
    }
  }
}

export const FEEDBACK_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSczNYS1sWYsu6vqmPExMRNhgNke35tRQ7_oT50YlNDPwrUxhw/viewform?usp=header";

export const FEEDBACK_FORM_EMBED_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSczNYS1sWYsu6vqmPExMRNhgNke35tRQ7_oT50YlNDPwrUxhw/viewform?embedded=true";

export const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

export interface FeedbackScheduleState {
  nextDueAt: number;
  lastShownAt: number | null;
}

export function getFeedbackStorageKey(
  role: "student" | "admin",
  userId: string
): string {
  return `gyansetu_feedback_schedule_v1:${role}:${userId}`;
}

/**
 * Evaluates whether the feedback popup should open automatically at `now`.
 * - First visit initializes `nextDueAt = now + 3 days` (does not interrupt immediately).
 * - After 3 days (`now >= nextDueAt`), returns `shouldShow = true` and schedules
 *   the next occurrence 3 days from `now`.
 */
export function evaluateFeedbackSchedule(
  rawStored: string | null,
  now: number
): { shouldShow: boolean; nextState: FeedbackScheduleState } {
  if (rawStored) {
    try {
      const parsed = JSON.parse(rawStored) as Partial<FeedbackScheduleState>;
      if (typeof parsed.nextDueAt === "number" && Number.isFinite(parsed.nextDueAt)) {
        if (now >= parsed.nextDueAt) {
          return {
            shouldShow: true,
            nextState: {
              nextDueAt: now + THREE_DAYS_MS,
              lastShownAt: now,
            },
          };
        }
        return {
          shouldShow: false,
          nextState: {
            nextDueAt: parsed.nextDueAt,
            lastShownAt:
              typeof parsed.lastShownAt === "number" ? parsed.lastShownAt : null,
          },
        };
      }
    } catch {
      // Ignore corrupt storage and initialize cleanly below
    }
  }

  return {
    shouldShow: false,
    nextState: {
      nextDueAt: now + THREE_DAYS_MS,
      lastShownAt: null,
    },
  };
}

export function createSnoozeScheduleState(now: number): FeedbackScheduleState {
  return {
    nextDueAt: now + THREE_DAYS_MS,
    lastShownAt: now,
  };
}

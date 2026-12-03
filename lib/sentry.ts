/**
 * Sentry stub — safe with no DSN.
 * Real @sentry/nextjs wiring comes after John approves the free-tier DSN.
 */

type SentryLike = {
  captureException: (error: unknown) => void;
  captureMessage: (message: string) => void;
};

const noopSentry: SentryLike = {
  captureException() {
    /* no-op until SENTRY_DSN is set */
  },
  captureMessage() {
    /* no-op until SENTRY_DSN is set */
  },
};

let initialized = false;

export function initSentry(): SentryLike {
  if (initialized) {
    return noopSentry;
  }

  initialized = true;
  const dsn = process.env.SENTRY_DSN?.trim();

  if (!dsn) {
    return noopSentry;
  }

  // DSN present but SDK not installed yet in Phase 0 — still no-op, log once in dev.
  if (process.env.NODE_ENV === "development") {
    console.info(
      "[sentry] SENTRY_DSN is set; install and wire @sentry/nextjs when ready.",
    );
  }

  return noopSentry;
}

export function getSentry(): SentryLike {
  return initSentry();
}

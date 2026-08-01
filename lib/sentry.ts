import * as Sentry from "@sentry/nextjs";

export function captureServerError(err: unknown, context: Record<string, unknown> = {}): void {
  Sentry.captureException(err, { extra: context });
}

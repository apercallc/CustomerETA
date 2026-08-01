export class CsrfError extends Error {
  constructor(message = "CSRF check failed: origin mismatch") {
    super(message);
    this.name = "CsrfError";
  }
}

export function assertSameOrigin(headers: Headers): void {
  const origin = headers.get("origin");
  const appUrl = process.env.APP_URL;

  if (!appUrl) {
    throw new CsrfError("APP_URL is not configured");
  }
  if (!origin || new URL(origin).origin !== new URL(appUrl).origin) {
    throw new CsrfError();
  }
}

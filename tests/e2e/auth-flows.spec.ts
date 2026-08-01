import { test, expect } from "@playwright/test";

function uniqueEmail(prefix: string) {
  return `${prefix}-${Date.now()}@example.com`;
}

test("signup -> verify email -> login -> authed shell", async ({ page, request }) => {
  const email = uniqueEmail("e2e-signup");

  await page.goto("/signup");
  await page.getByLabel(/business name/i).fill("Acme HVAC");
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill("correct horse battery staple");
  await page.getByRole("button", { name: /create account/i }).click();

  await expect(page).toHaveURL(/verify-email/);

  const emailResponse = await request.get(`/api/__dev/last-email?to=${encodeURIComponent(email)}`);
  const { link } = await emailResponse.json();
  expect(link).toBeTruthy();

  await page.goto(link);
  await expect(page).toHaveURL(/login\?verified=1/);

  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/^password/i).fill("correct horse battery staple");
  await page.getByRole("button", { name: /log in/i }).click();

  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText(/dashboard/i)).toBeVisible();
});

test("login rejects an incorrect password", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel(/email/i).fill("nobody@example.com");
  await page.getByLabel(/^password/i).fill("wrong password value");
  await page.getByRole("button", { name: /log in/i }).click();

  await expect(page.getByText(/invalid email or password/i)).toBeVisible();
});

test("password reset round trip", async ({ page, request }) => {
  const email = uniqueEmail("e2e-reset");

  await page.goto("/signup");
  await page.getByLabel(/business name/i).fill("Acme HVAC");
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill("original password value");
  await page.getByRole("button", { name: /create account/i }).click();

  await page.goto("/reset-password");
  await page.getByLabel(/email/i).fill(email);
  await page.getByRole("button", { name: /send reset link/i }).click();
  await expect(page.getByText(/if an account exists/i)).toBeVisible();

  const emailResponse = await request.get(`/api/__dev/last-email?to=${encodeURIComponent(email)}`);
  const { link } = await emailResponse.json();
  expect(link).toBeTruthy();

  await page.goto(link);
  await page.getByLabel(/new password/i).fill("brand new password value");
  await page.getByRole("button", { name: /reset password/i }).click();

  await expect(page).toHaveURL(/login\?reset=1/);

  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/^password/i).fill("brand new password value");
  await page.getByRole("button", { name: /log in/i }).click();

  await expect(page).toHaveURL(/\/dashboard/);
});

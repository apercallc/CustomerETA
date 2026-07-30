import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/app/(public)/reset-password/actions", () => ({
  requestPasswordResetAction: vi
    .fn()
    .mockResolvedValue({ message: "If an account exists for that email, a reset link has been sent." }),
  resetPasswordAction: vi.fn(),
}));

// The default export wraps the form in a <Suspense> boundary (needed because
// the inner component calls useSearchParams()). next/navigation is mocked
// above, so useSearchParams() resolves synchronously and the boundary never
// actually suspends — rendering the default export exercises the same form.
import ResetPasswordPage from "@/app/(public)/reset-password/page";

describe("ResetPasswordPage (request mode)", () => {
  it("shows the generic confirmation message after requesting a reset", async () => {
    render(<ResetPasswordPage />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/email/i), "owner@example.com");
    await user.click(screen.getByRole("button", { name: /send reset link/i }));

    expect(await screen.findByText(/if an account exists/i)).toBeInTheDocument();
  });
});

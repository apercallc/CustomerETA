import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/app/(public)/signup/actions", () => ({
  registerAction: vi.fn().mockResolvedValue({ error: "Unable to create account with these details" }),
}));

import SignupPage from "@/app/(public)/signup/page";

describe("SignupPage", () => {
  it("shows an error returned from the action", async () => {
    render(<SignupPage />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/business name/i), "Acme HVAC");
    await user.type(screen.getByLabelText(/email/i), "dup@example.com");
    await user.type(screen.getByLabelText(/password/i), "correct horse battery staple");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText(/unable to create account/i)).toBeInTheDocument();
  });
});

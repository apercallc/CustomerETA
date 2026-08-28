import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { VerifyEmailBanner } from "@/components/verify-email-banner";

describe("VerifyEmailBanner", () => {
  it("renders a warning when the email is not verified", () => {
    render(<VerifyEmailBanner verified={false} />);
    expect(screen.getByText(/verify your email/i)).toBeInTheDocument();
  });

  it("renders nothing when the email is verified", () => {
    const { container } = render(<VerifyEmailBanner verified={true} />);
    expect(container).toBeEmptyDOMElement();
  });
});

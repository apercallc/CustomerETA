export function VerifyEmailBanner({ verified }: { verified: boolean }) {
  if (verified) return null;

  return (
    <div className="border-b border-yellow-300 bg-yellow-50 px-4 py-2 text-sm text-yellow-900">
      Please verify your email to unlock full access. Check your inbox for the verification link.
    </div>
  );
}

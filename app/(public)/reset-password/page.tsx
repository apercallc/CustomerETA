"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { requestPasswordResetAction, resetPasswordAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!token) {
    async function handleRequest(formData: FormData) {
      setPending(true);
      const result = await requestPasswordResetAction(formData);
      setPending(false);
      setMessage(result.message);
    }

    return (
      <form action={handleRequest} className="mx-auto max-w-sm space-y-4 py-16">
        <h1 className="text-2xl font-semibold">Reset your password</h1>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Sending…" : "Send reset link"}
        </Button>
      </form>
    );
  }

  async function handleReset(formData: FormData) {
    setPending(true);
    setError(null);
    formData.set("token", token as string);
    const result = await resetPasswordAction(formData);
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    router.push("/login?reset=1");
  }

  return (
    <form action={handleReset} className="mx-auto max-w-sm space-y-4 py-16">
      <h1 className="text-2xl font-semibold">Choose a new password</h1>
      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <Input id="password" name="password" type="password" minLength={12} required />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Resetting…" : "Reset password"}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}

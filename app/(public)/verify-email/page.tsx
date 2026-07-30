import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <div className="mx-auto max-w-sm space-y-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Check your email</h1>
        <p className="text-sm text-muted-foreground">
          We sent you a verification link. Click it to activate your account.
        </p>
      </div>
    );
  }

  const record = await prisma.verificationToken.findFirst({
    where: { token, expires: { gt: new Date() } },
  });

  if (!record) {
    return (
      <div className="mx-auto max-w-sm space-y-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Link expired</h1>
        <p className="text-sm text-muted-foreground">
          This verification link is invalid or has expired.
        </p>
      </div>
    );
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { email: record.identifier },
      data: { emailVerified: new Date() },
    }),
    prisma.verificationToken.delete({
      where: { identifier_token: { identifier: record.identifier, token: record.token } },
    }),
  ]);

  redirect("/login?verified=1");
}

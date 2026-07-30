import { redirect } from "next/navigation";
import { getSessionContext } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { VerifyEmailBanner } from "@/components/verify-email-banner";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getSessionContext();
  if (!ctx) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({ where: { id: ctx.userId } });

  return (
    <div className="min-h-screen">
      <VerifyEmailBanner verified={!!user?.emailVerified} />
      <div className="flex">
        <aside className="w-56 border-r p-4">
          <p className="font-semibold">CustomerETA</p>
        </aside>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

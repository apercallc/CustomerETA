import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b p-4">
        <Link href="/" className="font-semibold">CustomerETA</Link>
        <nav className="space-x-4 text-sm">
          <Link href="/login">Log in</Link>
          <Link href="/signup">Sign up</Link>
        </nav>
      </header>
      {children}
    </div>
  );
}

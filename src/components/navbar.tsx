import Link from "next/link";
import { getSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/logout-button";

export async function Navbar() {
  const session = await getSession();

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="font-display text-lg font-semibold tracking-tight text-ink">
          CivicPulse<span className="text-teal-600">.</span>
        </Link>
        <nav className="flex items-center gap-6 font-display text-sm">
          <Link href="/reports" className="text-ink/70 hover:text-ink">
            Browse reports
          </Link>
          {session?.role === "AUTHORITY" || session?.role === "ADMIN" ? (
            <Link href="/dashboard/authority" className="text-ink/70 hover:text-ink">
              Authority console
            </Link>
          ) : null}
          {session ? (
            <>
              <Link href="/reports/new" className="text-ink/70 hover:text-ink">
                Report an issue
              </Link>
              <Link href="/dashboard/citizen" className="text-ink/70 hover:text-ink">
                My reports
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="text-ink/70 hover:text-ink">
                Log in
              </Link>
              <Link href="/register">
                <Button size="sm">Get started</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

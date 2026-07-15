"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Label, Input, FieldError } from "@/components/ui/form";
import { Button } from "@/components/ui/button";

export function RegisterForm() {
  const router = useRouter();
  const [role, setRole] = useState<"CITIZEN" | "AUTHORITY">("CITIZEN");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        role,
        ward: form.get("ward") || undefined,
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(typeof data.error === "string" ? data.error : "Could not create your account");
      return;
    }
    router.push(role === "AUTHORITY" ? "/dashboard/authority" : "/reports/new");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      <div className="flex gap-2 rounded-sm border border-line p-1">
        {(["CITIZEN", "AUTHORITY"] as const).map((r) => (
          <button
            type="button"
            key={r}
            onClick={() => setRole(r)}
            className={`flex-1 rounded-sm py-1.5 font-display text-xs uppercase tracking-wide ${
              role === r ? "bg-teal-600 text-white" : "text-ink/60"
            }`}
          >
            {r === "CITIZEN" ? "Citizen" : "Ward authority"}
          </button>
        ))}
      </div>

      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" required minLength={2} />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required minLength={8} />
      </div>
      <div>
        <Label htmlFor="ward">Ward / area {role === "AUTHORITY" ? "(the ward you administer)" : "(optional)"}</Label>
        <Input id="ward" name="ward" placeholder="e.g. Ward 12 — Dadri" />
      </div>

      <FieldError>{error ?? undefined}</FieldError>
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}

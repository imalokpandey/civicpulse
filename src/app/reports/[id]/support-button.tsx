"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function SupportButton({
  reportId,
  initialCount,
  isAuthenticated,
}: {
  reportId: string;
  initialCount: number;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [count, setCount] = useState(initialCount);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSupport() {
    if (!isAuthenticated) {
      router.push(`/login?next=/reports/${reportId}`);
      return;
    }
    const res = await fetch(`/api/reports/${reportId}/support`, { method: "POST" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not register support");
      return;
    }
    const data = await res.json();
    setCount(data.supportCount);
    setDone(true);
  }

  return (
    <div className="flex items-center gap-2">
      <Button variant={done ? "secondary" : "primary"} size="sm" onClick={onSupport} disabled={done}>
        {done ? "Supported" : "This affects me too"}
      </Button>
      <span className="font-mono text-xs text-ink/50">{count} supports</span>
      {error && <span className="font-mono text-xs text-signal-600">{error}</span>}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Label, Input, Textarea, FieldError } from "@/components/ui/form";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  "ROAD_DAMAGE",
  "STREETLIGHT",
  "GARBAGE",
  "WATER_LEAKAGE",
  "WATERLOGGING",
  "PUBLIC_PROPERTY_DAMAGE",
  "ELECTRICAL_HAZARD",
  "OTHER",
] as const;

export function NewReportForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  function captureLocation() {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setError("Couldn't get your location — enter coordinates manually or allow location access.");
        setLocating(false);
      }
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!coords) {
      setError("Location is required so authorities can find the issue.");
      return;
    }
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description"),
        category: form.get("category"),
        ward: form.get("ward") || undefined,
        latitude: coords.lat,
        longitude: coords.lng,
      }),
    });
    setLoading(false);

    if (res.status === 401) {
      router.push("/login?next=/reports/new");
      return;
    }
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(typeof data.error === "string" ? data.error : "Could not submit report");
      return;
    }
    const data = await res.json();
    router.push(`/reports/${data.report.parentReportId ?? data.report.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      <div>
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" placeholder="e.g. Deep pothole on MG Road near bus stop" required minLength={5} />
      </div>
      <div>
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          name="category"
          required
          className="h-10 w-full rounded-sm border border-line bg-white px-3 text-sm text-ink"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          required
          minLength={20}
          placeholder="What exactly is wrong, how long has it been there, and why does it matter?"
        />
      </div>
      <div>
        <Label htmlFor="ward">Ward / area (optional)</Label>
        <Input id="ward" name="ward" placeholder="e.g. Ward 12 — Dadri" />
      </div>

      <div className="rounded-sm border border-line p-4">
        <Label>Location</Label>
        {coords ? (
          <p className="font-mono text-xs text-teal-700">
            Captured: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
          </p>
        ) : (
          <p className="text-xs text-ink/50">Required so authorities and AI dedup can place this report.</p>
        )}
        <Button type="button" variant="secondary" size="sm" className="mt-2" onClick={captureLocation} disabled={locating}>
          {locating ? "Locating…" : coords ? "Recapture location" : "Use my current location"}
        </Button>
      </div>

      <FieldError>{error ?? undefined}</FieldError>
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Submitting — AI is checking for duplicates…" : "Submit report"}
      </Button>
    </form>
  );
}

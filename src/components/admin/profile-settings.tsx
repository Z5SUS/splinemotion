"use client";

import * as React from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig, type SocialKey } from "@/lib/site-config";
import type { SocialOverrides } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

type Row = {
  key: SocialKey;
  label: string;
  href: string;
  enabled: boolean;
  placeholder: string;
};

/**
 * Profile editor: change each social link's URL and toggle it on/off.
 * Seeds from saved overrides (falling back to the defaults in site-config).
 */
export function ProfileSettings({ overrides }: { overrides: SocialOverrides }) {
  const [rows, setRows] = React.useState<Row[]>(() =>
    siteConfig.socials.map((s) => {
      const o = overrides[s.key];
      return {
        key: s.key,
        label: s.label,
        href: o?.href ?? s.href,
        enabled: o?.enabled ?? s.enabled,
        placeholder: s.href,
      };
    })
  );
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);

  function update(key: SocialKey, patch: Partial<Row>) {
    setSaved(false);
    setRows((cur) => cur.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);

    const socials: SocialOverrides = {};
    for (const r of rows) {
      socials[r.key] = { href: r.href.trim(), enabled: r.enabled };
    }

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ socials }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not save settings.");
        return;
      }
      setSaved(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <div className="mb-6">
        <h2 className="text-lg font-semibold tracking-tight">Profile</h2>
        <p className="text-sm text-muted-foreground">
          Edit your social links and turn each one on or off. Changes appear on
          the storefront profile.
        </p>
      </div>

      <div className="max-w-xl space-y-4">
        {rows.map((r) => (
          <div
            key={r.key}
            className={cn(
              "rounded-2xl border p-4 transition-opacity",
              !r.enabled && "opacity-60"
            )}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium">{r.label}</span>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={r.enabled}
                  onChange={(e) => update(r.key, { enabled: e.target.checked })}
                  className="h-4 w-4 rounded border-input"
                />
                {r.enabled ? "Shown" : "Hidden"}
              </label>
            </div>
            <Input
              value={r.href}
              onChange={(e) => update(r.key, { href: e.target.value })}
              placeholder={r.placeholder}
              aria-label={`${r.label} link`}
              inputMode="url"
            />
          </div>
        ))}
      </div>

      {error && (
        <p className="mt-4 max-w-xl rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center gap-3">
        <Button variant="accent" onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="animate-spin" /> Saving…
            </>
          ) : (
            "Save changes"
          )}
        </Button>
        {saved && (
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Check className="h-4 w-4 text-accent" /> Saved
          </span>
        )}
      </div>
    </section>
  );
}

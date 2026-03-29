"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { isMockMode } from "@/lib/config";
import { parseDeadlineMinutes } from "@/lib/deadline";
import { encryptSecret } from "@/lib/encryption";
import { saveMockVault } from "@/lib/mock/storage";
import type { VaultRow } from "@/lib/types";
import { useRouter } from "next/navigation";

type CreateVaultModalProps = {
  onCreated?: () => void;
};

export function CreateVaultModal(props: CreateVaultModalProps = {}) {
  const { onCreated } = props;
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const title = String(fd.get("title") ?? "").trim();
    const secret = String(fd.get("secret") ?? "");
    const password = String(fd.get("password") ?? "");
    const trusted = String(fd.get("trusted_contact_email") ?? "").trim();
    const minutes = parseDeadlineMinutes(fd.get("deadline_minutes"), 1440);

    if (!title || !secret || !password || !trusted) {
      setError("Fill in title, secret, encryption password, and trusted email.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trusted)) {
      setError("Trusted contact must be a valid email.");
      return;
    }

    setLoading(true);
    try {
      const { encrypted, iv, salt } = await encryptSecret(secret, password);
      const deadline = new Date(
        Date.now() + Math.max(1, minutes) * 60 * 1000,
      ).toISOString();
      const heartbeat_days = Math.max(1, Math.ceil(minutes / (60 * 24)));

      if (isMockMode()) {
        const now = new Date().toISOString();
        const row: VaultRow = {
          id:
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : `mock-${Date.now()}`,
          user_id: "mock-user",
          title,
          encrypted_secret: encrypted,
          iv,
          salt,
          heartbeat_days,
          deadline,
          status: "active",
          trusted_contact_email: trusted,
          created_at: now,
          updated_at: now,
        };
        try {
          saveMockVault(row);
        } catch (e) {
          setError(
            e instanceof Error && e.name === "QuotaExceededError"
              ? "Browser storage is full or unavailable. Free space or disable private mode restrictions."
              : "Could not save the vault in this browser.",
          );
          setLoading(false);
          return;
        }
        setOpen(false);
        form.reset();
        onCreated?.();
        router.refresh();
        setLoading(false);
        return;
      }

      const res = await fetch("/api/vaults", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          encrypted_secret: encrypted,
          iv,
          salt,
          heartbeat_days,
          deadline,
          trusted_contact_email: trusted,
        }),
      });

      const payload = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          typeof payload.error === "string"
            ? payload.error
            : "Could not create vault.",
        );
        setLoading(false);
        return;
      }

      setOpen(false);
      form.reset();
      onCreated?.();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button">
          <span className="material-symbols-outlined text-[18px]">add</span>
          New vault
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create vault</DialogTitle>
          <DialogDescription>
            Secrets are encrypted in your browser before they reach the server.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" placeholder="e.g. Estate documents" />
          </div>
          <div>
            <Label htmlFor="secret">Secret</Label>
            <Textarea
              id="secret"
              name="secret"
              placeholder="Paste the secret text…"
              autoComplete="off"
            />
          </div>
          <div>
            <Label htmlFor="password">Encryption password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Used only on this device to encrypt"
              autoComplete="new-password"
            />
          </div>
          <div>
            <Label htmlFor="trusted_contact_email">Trusted contact email</Label>
            <Input
              id="trusted_contact_email"
              name="trusted_contact_email"
              type="email"
              placeholder="person@example.com"
            />
          </div>
          <div>
            <Label htmlFor="deadline_minutes">Minutes until deadline</Label>
            <Input
              id="deadline_minutes"
              name="deadline_minutes"
              type="number"
              min={1}
              defaultValue={1440}
            />
            <p className="mt-1 text-[11px] text-on-surface-variant">
              Use a small value (e.g. 2) to demo the release flow.
            </p>
          </div>
          {error ? (
            <p className="text-sm text-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving…" : "Create vault"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

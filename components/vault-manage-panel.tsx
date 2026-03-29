"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deleteMockVault, updateMockVault } from "@/lib/mock/storage";

export function VaultManagePanel({
  vaultId,
  initialTitle,
  initialTrustedEmail,
  mock = false,
  onDeleted,
}: {
  vaultId: string;
  initialTitle: string;
  initialTrustedEmail: string;
  /** When true, persist via localStorage (NEXT_PUBLIC_MOCK_MODE). */
  mock?: boolean;
  onDeleted?: () => void;
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState(initialTitle);
  const [trustedEmail, setTrustedEmail] = React.useState(initialTrustedEmail);
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  React.useEffect(() => {
    setTitle(initialTitle);
    setTrustedEmail(initialTrustedEmail);
  }, [initialTitle, initialTrustedEmail]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const emailTrim = trustedEmail.trim();
    if (emailTrim && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      setError("Trusted contact must be a valid email or left empty to clear.");
      return;
    }
    const trustedStored: string | null = emailTrim === "" ? null : emailTrim;
    setSaving(true);
    try {
      if (mock) {
        updateMockVault(vaultId, {
          title: title.trim(),
          trusted_contact_email: trustedStored,
        });
        setMessage("Saved.");
        router.refresh();
        setSaving(false);
        return;
      }

      const res = await fetch(`/api/vaults/${vaultId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          trusted_contact_email: trustedStored,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          typeof payload.error === "string" ? payload.error : "Update failed.",
        );
        return;
      }
      setMessage("Saved.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    setError(null);
    setDeleting(true);
    try {
      if (mock) {
        deleteMockVault(vaultId);
        setConfirmOpen(false);
        onDeleted?.();
        setDeleting(false);
        return;
      }

      const res = await fetch(`/api/vaults/${vaultId}`, { method: "DELETE" });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          typeof payload.error === "string" ? payload.error : "Delete failed.",
        );
        setDeleting(false);
        return;
      }
      setConfirmOpen(false);
      router.push("/dashboard");
      router.refresh();
      onDeleted?.();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Card className="border-outline-variant/15 bg-surface-container-low/80">
      <CardHeader>
        <CardTitle className="text-base">Vault settings</CardTitle>
        <CardDescription>
          Update metadata or remove this vault. Ciphertext is unchanged unless you
          create a new vault.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={onSave} className="space-y-3">
          <div>
            <Label htmlFor="edit-title">Title</Label>
            <Input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="edit-trusted">Trusted contact email</Label>
            <Input
              id="edit-trusted"
              type="email"
              value={trustedEmail}
              onChange={(e) => setTrustedEmail(e.target.value)}
              placeholder="Optional for testing — empty clears stored contact"
            />
            <p className="mt-1 text-[11px] text-on-surface-variant">
              Leave blank to remove the contact (release email will be skipped until set again).
            </p>
          </div>
          {error ? (
            <p className="text-sm text-error" role="alert">
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="text-sm text-on-surface-variant" role="status">
              {message}
            </p>
          ) : null}
          <Button type="submit" variant="secondary" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </form>

        <div className="border-t border-outline-variant/10 pt-4">
          <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" className="text-error border-error/30 hover:bg-error/10">
                Delete vault
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete this vault?</DialogTitle>
                <DialogDescription>
                  This removes the encrypted payload and cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setConfirmOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="bg-error-container text-on-error-container hover:opacity-90"
                  onClick={onDelete}
                  disabled={deleting}
                >
                  {deleting ? "Deleting…" : "Delete forever"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}

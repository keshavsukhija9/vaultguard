"use client";

import * as React from "react";
import { decryptSecret } from "@/lib/encryption";
import type { VaultRow } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function VaultDecryptPanel({ vault }: { vault: VaultRow }) {
  const [password, setPassword] = React.useState("");
  const [plain, setPlain] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function onDecrypt(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const out = await decryptSecret(
        vault.encrypted_secret,
        password,
        vault.iv,
        vault.salt,
      );
      if (!out) {
        setError("Wrong password or corrupted data.");
        setPlain(null);
        return;
      }
      setPlain(out);
    } catch {
      setError("Could not decrypt. Check your password.");
      setPlain(null);
    }
  }

  return (
    <Card className="border-outline-variant/15 bg-surface-container-low/80">
      <CardHeader>
        <CardTitle>Decrypt secret</CardTitle>
        <CardDescription>
          Your password never leaves this browser. The server only stores ciphertext.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={onDecrypt} className="space-y-3">
          <div>
            <Label htmlFor="pw">Encryption password</Label>
            <Input
              id="pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="off"
            />
          </div>
          <Button type="submit">Decrypt</Button>
        </form>
        {error ? (
          <p className="text-sm text-error" role="alert">
            {error}
          </p>
        ) : null}
        {plain ? (
          <div className="rounded-lg border border-outline-variant/15 bg-surface-dim p-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Plaintext
            </p>
            <pre className="whitespace-pre-wrap font-mono text-[13px] text-on-surface">
              {plain}
            </pre>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

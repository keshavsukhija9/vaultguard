"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { decryptSecret } from "@/lib/encryption";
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

export default function AccessPage() {
  const params = useParams();
  const token = typeof params.token === "string" ? params.token : "";

  const [loading, setLoading] = React.useState(true);
  const [fetchError, setFetchError] = React.useState<string | null>(null);
  const [vault, setVault] = React.useState<{
    title: string;
    encrypted_secret: string;
    iv: string;
    salt: string;
  } | null>(null);
  const [password, setPassword] = React.useState("");
  const [plain, setPlain] = React.useState<string | null>(null);
  const [decryptError, setDecryptError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!token) {
      setLoading(false);
      setFetchError("Invalid link.");
      return;
    }
    let cancelled = false;
    async function run() {
      setLoading(true);
      setFetchError(null);
      try {
        const res = await fetch(
          `/api/verify-access?token=${encodeURIComponent(token)}`,
        );
        const body = await res.json();
        if (!res.ok) {
          throw new Error(body.error ?? "Could not verify link");
        }
        if (!cancelled) {
          setVault(body.vault);
        }
      } catch (e) {
        if (!cancelled) {
          setFetchError(e instanceof Error ? e.message : "Request failed");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function onDecrypt(e: React.FormEvent) {
    e.preventDefault();
    setDecryptError(null);
    if (!vault) return;
    try {
      const out = await decryptSecret(
        vault.encrypted_secret,
        password,
        vault.iv,
        vault.salt,
      );
      if (!out) {
        setDecryptError("Wrong password or corrupted ciphertext.");
        setPlain(null);
        return;
      }
      setPlain(out);
    } catch {
      setDecryptError("Could not decrypt.");
      setPlain(null);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-dim px-4 py-16">
      <div className="w-full max-w-lg">
        <div className="mb-6 text-center">
          <div className="mb-2 flex justify-center">
            <span className="h-8 w-8 rounded-sm bg-gradient-to-br from-primary to-primary-dim" />
          </div>
          <h1 className="text-lg font-semibold text-on-surface">Emergency access</h1>
          <p className="text-sm text-on-surface-variant">
            One-time link · decrypt with the passphrase the owner shared with you
          </p>
        </div>

        {loading ? (
          <p className="text-center text-sm text-on-surface-variant">
            Verifying link…
          </p>
        ) : null}

        {fetchError ? (
          <p className="text-center text-sm text-error" role="alert">
            {fetchError}
          </p>
        ) : null}

        {!loading && vault ? (
          <Card className="border-outline-variant/15 bg-surface-container-low">
            <CardHeader>
              <CardTitle>{vault.title}</CardTitle>
              <CardDescription>
                Enter the encryption passphrase the vault owner gave you out of band.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onDecrypt} className="space-y-3">
                <div>
                  <Label htmlFor="pw">Passphrase</Label>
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
              {decryptError ? (
                <p className="mt-3 text-sm text-error" role="alert">
                  {decryptError}
                </p>
              ) : null}
              {plain ? (
                <div className="mt-6 rounded-lg border border-outline-variant/15 bg-surface-dim p-4">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                    Secret
                  </p>
                  <pre className="whitespace-pre-wrap font-mono text-[13px] text-on-surface">
                    {plain}
                  </pre>
                </div>
              ) : null}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

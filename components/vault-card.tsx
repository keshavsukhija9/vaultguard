import Link from "next/link";
import type { VaultRow } from "@/lib/types";
import { cn } from "@/lib/utils";

function statusStyle(status: VaultRow["status"]) {
  switch (status) {
    case "active":
      return "bg-emerald-400/10 text-emerald-400";
    case "expired":
      return "bg-primary/10 text-primary-dim";
    case "released":
      return "bg-secondary-container/80 text-on-secondary-container";
    default:
      return "bg-surface-container-highest text-on-surface-variant";
  }
}

export function VaultCard({ vault }: { vault: VaultRow }) {
  const deadline = new Date(vault.deadline);
  const formatted = Number.isNaN(deadline.getTime())
    ? "Invalid date"
    : deadline.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });

  return (
    <Link
      href={`/vault/${vault.id}`}
      className="group block rounded-xl border border-outline-variant/10 bg-surface-container p-5 transition-colors hover:border-primary/25 hover:bg-surface-container-high"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-on-surface group-hover:text-primary">
            {vault.title}
          </h3>
          <p className="mt-1 text-xs text-on-surface-variant">
            Deadline · {formatted}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide",
            statusStyle(vault.status),
          )}
        >
          {vault.status}
        </span>
      </div>
      <div className="flex items-center justify-between text-[11px] text-on-surface-variant">
        <span className="truncate">
          Trusted contact: {vault.trusted_contact_email ?? "—"}
        </span>
        <span className="material-symbols-outlined text-[18px] opacity-0 transition-opacity group-hover:opacity-100">
          chevron_right
        </span>
      </div>
    </Link>
  );
}

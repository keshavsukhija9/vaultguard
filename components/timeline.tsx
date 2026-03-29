import type { VaultRow } from "@/lib/types";

type Event = {
  label: string;
  time: string;
  tone?: "default" | "ok" | "warn";
};

export function Timeline({
  vault,
  events,
}: {
  vault: VaultRow;
  events?: Event[];
}) {
  const created = new Date(vault.created_at).toLocaleString();
  const deadline = new Date(vault.deadline).toLocaleString();

  const defaultEvents: Event[] = events ?? [
    { label: "Vault created", time: created, tone: "ok" },
    { label: "Release deadline", time: deadline, tone: "warn" },
    {
      label: `Status: ${vault.status}`,
      time: "Latest",
      tone: vault.status === "active" ? "ok" : "default",
    },
  ];

  return (
    <div className="rounded-xl border border-outline-variant/10 bg-surface-container-low p-5">
      <h3 className="mb-4 text-sm font-medium text-on-surface">Timeline</h3>
      <ul className="space-y-4">
        {defaultEvents.map((e, i) => (
          <li
            key={`${e.label}-${e.time}-${i}`}
            className="relative flex gap-3 pl-1"
          >
            <div className="flex flex-col items-center">
              <span
                className={
                  e.tone === "ok"
                    ? "h-2 w-2 rounded-full bg-emerald-400"
                    : e.tone === "warn"
                      ? "h-2 w-2 rounded-full bg-primary"
                      : "h-2 w-2 rounded-full bg-on-surface-variant"
                }
              />
              {i < defaultEvents.length - 1 ? (
                <span className="mt-1 h-full min-h-[28px] w-px bg-outline-variant/30" />
              ) : null}
            </div>
            <div>
              <p className="text-[13px] font-medium text-on-surface">{e.label}</p>
              <p className="text-[11px] text-on-surface-variant">{e.time}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { useState } from "react";

import { formatUsd } from "@/lib/money";
import { describeDareLine, isGift, type DareEntry } from "@/lib/dareLog";
import { formatWhen } from "@/lib/formatWhen";
import type { DareLog } from "@/lib/useDareLog";

/**
 * One entry as the list and the CSV word it. A dare: each dare with its price
 * ("Pie to the face! ×2 ($7 each) + …"), who it's for, and the total ("$28",
 * "$28 + they name it", or "they name it"). A gift: "Donation", for no one, and
 * an amount only Blackbaud knows.
 */
function describeEntry(e: DareEntry): { what: string; forWhom: string; total: string } {
  if (isGift(e)) return { what: "Donation", forWhom: "", total: "see Blackbaud" };
  const what = e.dares
    .map(
      (line) =>
        `${describeDareLine(line)} (${line.price === null ? "they name it" : `${formatUsd(line.price)} each`})`,
    )
    .join(" + ");
  const named = e.dares.some((d) => d.price === null);
  const total =
    e.total === null ? "they name it" : named ? `${formatUsd(e.total)} + they name it` : formatUsd(e.total);
  return { what, forWhom: e.members.join(", "), total };
}

const csvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;

function toCsv(entries: DareEntry[]) {
  const rows = [["When", "From", "Email", "Dare", "For", "Total", "Note", "Finished form"]];
  for (const e of entries) {
    const { what, forWhom, total } = describeEntry(e);
    rows.push([
      e.createdAt,
      e.from,
      e.email ?? "",
      what,
      forWhom,
      total,
      e.message ?? "",
      e.completedAt,
    ]);
  }
  return rows.map((r) => r.map(csvCell).join(",")).join("\n");
}

/** "Nothing finished yet", "1 entry", "3 entries" */
const countText = (n: number) => (n === 0 ? "Nothing finished yet" : `${n} ${n === 1 ? "entry" : "entries"}`);

/**
 * The finished dares and gifts, newest first, as useDareLog last loaded them (the relay
 * leaves out the rest). "Finished" means Blackbaud's form showed its thank-you
 * on the donor's page: a strong hint they paid, not proof. Check against the total.
 */
export default function DareLogList({
  log,
  loading,
  error,
  onRefresh,
}: {
  log: DareLog;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}) {
  // "Copied" holds until the log reloads.
  const [copiedAt, setCopiedAt] = useState<Date | null>(null);
  const copied = copiedAt === log.at;
  const { entries, at } = log;

  return (
    <section className="min-w-0" aria-labelledby="dare-log-heading">
      <h2 id="dare-log-heading" className="font-coolvetica text-xl tracking-wide text-white uppercase">
        Donor log
      </h2>
      <p className="mt-2 max-w-xl text-sm text-white/55">
        Who gave through /donate, with their email, and who dared whom from /dares. Only donors who
        reached Blackbaud&rsquo;s thank-you page are listed; check against Blackbaud before doing a dare.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="min-h-12 border border-white/20 px-6 font-coolvetica text-sm tracking-[0.12em] text-white uppercase hover:border-white/50 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {loading ? "Loading…" : "Refresh"}
        </button>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(toCsv(entries));
                setCopiedAt(at);
              } catch {
                setCopiedAt(null);
              }
            }}
            className="min-h-12 px-4 text-sm text-white/60 underline underline-offset-4 hover:text-white"
          >
            {copied ? "Copied" : "Copy as CSV"}
          </button>
        )}
      </div>

      <p role="status" className="mt-4 min-h-5 text-sm">
        {error ? (
          <span className="text-livery-pop">{error}</span>
        ) : (
          <span className="text-white/55">
            {countText(entries.length)} · as of{" "}
            {at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
          </span>
        )}
      </p>

      {entries.length > 0 && (
        <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
          {entries.map((e) => {
            const { what, forWhom, total } = describeEntry(e);
            return (
              <li key={e.id} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr_auto] sm:gap-6">
                <span className="text-sm text-white/45 tabular-nums">{formatWhen(e.createdAt)}</span>
                <div className="min-w-0">
                  <p className="break-words text-white">{what}</p>
                  <p className="mt-0.5 break-words text-sm text-white/55">
                    {forWhom && `for ${forWhom} · `}from <span className="text-white">{e.from}</span>
                    {e.email && (
                      <>
                        {" "}
                        · <span className="select-all">{e.email}</span>
                      </>
                    )}
                  </p>
                  {e.message && (
                    <p className="mt-2 border-l-2 border-white/15 pl-3 text-sm break-words text-white/70">
                      {e.message}
                    </p>
                  )}
                </div>
                <span className="font-satoshi text-white tabular-nums sm:text-right">{total}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

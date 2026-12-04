"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

import DareRecorder from "@/components/DareRecorder";
import GiftDetails from "@/components/GiftDetails";

// /donate (from the nav, the Giving Tuesday bar, or /support in a new tab) is
// nothing but the form: a white page (the form is white, so it has no card
// edge to sit in) and a way back. An amount arrives in this page's query
// string, which Blackbaud's loader reads itself (see BlackbaudForm.tsx).
//
// Two flows, each owning the form and the record the team reads:
// GiftDetails asks who the gift is from, then shows the form; from /dares,
// ?dare= carries the dare's id (never its contents: the loader sends this URL
// to Blackbaud) and DareRecorder records that dare. The id is read here, once:
// it picks the flow and the Back link. The query string never changes while
// the page is open (no-op subscribe), and the static HTML has none (empty
// server snapshot), so the page starts as a gift until hydration.
//
// Width: Blackbaud caps its own content at ~730px and centres it, so a wider
// iframe only adds white margin. 52rem minus the 2rem gutters is a 768px
// iframe, the narrowest that keeps State and ZIP on one row. The form insets
// its content ~20px (~15px on phones), so the Back link is nudged in to line
// up with it.
const noSubscribe = () => () => {};
const readDareId = () => new URLSearchParams(window.location.search).get("dare")?.slice(0, 64) ?? "";

export default function DonateView() {
  const dareId = useSyncExternalStore(noSubscribe, readDareId, () => "");

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <div className="mx-auto max-w-[52rem] px-4 pt-4 sm:px-8 sm:pt-6">
        <Link
          href={dareId ? "/dares" : "/support"}
          className="ml-1.5 inline-flex min-h-11 items-center gap-2 px-2 text-sm text-neutral-500 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-neutral-900 sm:ml-3"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M13 8H3M7.5 3.5 3 8l4.5 4.5" />
          </svg>
          Back
        </Link>
      </div>

      <main className="relative mx-auto max-w-[52rem] px-4 pt-2 pb-16 sm:px-8">
        <h1 className="sr-only">Donate to CWRU Baja SAE</h1>
        {dareId ? <DareRecorder dareId={dareId} /> : <GiftDetails />}
      </main>
    </div>
  );
}

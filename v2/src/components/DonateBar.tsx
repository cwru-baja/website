"use client";

import type { CSSProperties } from "react";
import Link from "next/link";

import { CARS, CURRENT_CAR } from "@/lib/livery";

// The Giving Tuesday bar above the nav: caution tape in the livery's raw pink
// (SR26 #AB0472 takes white text at 7.0:1) with black stripes at both ends,
// linking to /donate. It began as the "Dare us!" bar with the amount raised and
// a countdown; the team asked for neither once it only took donations.
// The stripe ends crawl sideways (donate-tape-crawl in globals.css): each end is
// a window onto a layer one stripe period wider, slid by exactly that period so
// the loop is seamless. Transform only, so the nav's backdrop blur never repaints.
const PINK = CARS[CURRENT_CAR].livery.pop;
const INK = "#0a0a0a";
// 14px stripes at -45deg repeat every 28px across, 28 / cos 45° along the bar.
const PERIOD = 28 / Math.SQRT1_2;
const tape: CSSProperties = {
  backgroundImage: `repeating-linear-gradient(-45deg, ${INK} 0 14px, ${PINK} 14px 28px)`,
  left: -PERIOD,
  right: 0,
  ["--tape-period" as string]: `${PERIOD}px`,
};

function TapeEnd({ side }: { side: "left" | "right" }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-y-0 w-10 overflow-hidden sm:w-32 lg:w-48 ${side === "left" ? "left-0" : "right-0"}`}
    >
      <span className="donate-tape-crawl absolute inset-y-0" style={tape} />
    </span>
  );
}

export default function DonateBar() {
  return (
    <Link
      href="/donate"
      data-donate-bar
      aria-label="Giving Tuesday: donate"
      className="group relative flex h-10 items-center overflow-hidden text-white hover:brightness-110 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      // An image, not a background-color: iOS 26 Safari tints the status bar
      // with the background-color of whatever is fixed at the top, ignoring
      // themeColor. As an image the pink stays out of it and Safari falls back
      // to the nav's black.
      style={{ backgroundImage: `linear-gradient(${PINK}, ${PINK})` }}
    >
      <TapeEnd side="left" />
      <TapeEnd side="right" />
      {/* Centred between the tapes, now there are no numbers to balance them. */}
      <span
        aria-hidden="true"
        className="relative flex w-full items-center justify-center px-12 sm:px-36 lg:px-52"
      >
        {/* One line at every width. Under 360 the arrow goes and the type
            drops to 13px; the whole bar is still a link. */}
        <span className="flex items-center gap-2 font-satoshi text-sm leading-none font-bold whitespace-nowrap max-[359px]:text-[0.8125rem] sm:gap-2.5">
          <span>Giving Tuesday</span>
          <span aria-hidden="true">/</span>
          <span>Donate</span>
          <span className="transition-transform group-hover:translate-x-0.5 max-[359px]:hidden">&rarr;</span>
        </span>
      </span>
    </Link>
  );
}

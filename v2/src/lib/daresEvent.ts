// Whether "Dare us!" is on. It ran for Giving Tuesday until the end of
// Dec 3, 2026; now the team only takes donations (the
// nav's Donate link goes to /donate).
//
// Read at build time, so the static HTML and the browser always agree. On, the
// nav links /dares and /dares shows the board; off, /dares says they're closed.
// Turning them back on also means deleting the /dares lines in public/_redirects.
export const DARES_ENABLED = false;

// Whether the pink Giving Tuesday bar shows above the nav on the public pages
// (components/DonateBar.tsx, links to /donate). Turn it on for Giving Tuesday,
// off again after. Also read at build time, so it takes a deploy.
export const GIVING_TUESDAY_BAR = false;

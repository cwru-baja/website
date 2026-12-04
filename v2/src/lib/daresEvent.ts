// Whether "Dare us!" is on. It ran for Giving Tuesday until the end of
// Dec 3, 2026; now the team only takes donations (the Giving Tuesday bar and
// the nav's Donate link go to /donate).
//
// Read at build time, so the static HTML and the browser always agree. On, the
// nav links /dares and /dares shows the board; off, /dares says they're closed.
// Turning them back on also means deleting the /dares lines in public/_redirects.
export const DARES_ENABLED = false;

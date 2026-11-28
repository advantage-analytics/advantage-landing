// The plans, from January 1, 2027.
//
// Every price, hour count and match count on the site comes from this file:
// /pricing, the home page FAQ, /tennis-analytics, /pilot, llms.txt, the
// structured data and the "Talk to us" form. Nothing is typed into a page, so
// a price change is one edit here (plus /pricing's link preview card if its
// artwork ever quotes a figure).
//
// Hours of video are what a plan is charged in, but the site headlines each
// plan in matches: about HOURS_PER_MATCH hours of video for one singles match.
// The match counts are stored (not computed) so the page shows the rounded
// figures agreed with the plans. No plan is ever quoted as a price per hour;
// the extra-hour price is the one hourly figure on the site.

import { links } from "./links";

export const HOURS_PER_MATCH = 1.8;

// Add-ons and terms that apply across plans.
export const EXTRA_HOUR_PRICE = 35;
// What an extra singles match comes to at EXTRA_HOUR_PRICE, rounded.
export const EXTRA_MATCH_PRICE = 60;
export const EXTRA_HOURS_VALID_MONTHS = 12;
// Monthly billing only, first-time customers; the dashboard applies it.
export const FIRST_MONTH_DISCOUNT_PERCENT = 30;
export const SECOND_TEAM_DISCOUNT_PERCENT = 20;
export const MAX_INSTALLMENTS = 5;
export const PRICE_LOCK_MONTHS = 12;
export const SPRING_SEASON = "January 1 to May 31";
export const FULL_YEAR_SEASON = "August 1 to July 31";
export const COLLEGE_PAYMENT_METHODS = "card, ACH or purchase order";

// Rush and Priority are not built yet: shown as one line, never as plan rows.
export const FASTER_TURNAROUND_LINE = "Faster turnaround (Rush and Priority) is coming soon.";

// The free plan's headline. It names the import the plan is built around
// (a deliberate exception to PRODUCT.md's no-other-products rule).
export const FREE_LINE = "Free for SwingVision users.";

// The human-checked tier, worded as the dashboard words it.
export const VERIFIED = "Verified by Advantage";

export function usd(n: number): string {
  return `$${n.toLocaleString("en-US", Number.isInteger(n) ? undefined : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/* ---------- Players: billed monthly or yearly ---------- */

// One player per plan: the player, or a coach who works with just that
// player. A coach with several players needs one plan for each.
export type PlayerPlan = {
  id: "free" | "player" | "player-pro";
  name: string;
  monthly: number;
  yearly: number;
  // Hours of match video a month, and about how many matches they cover.
  // The free plan has none: it imports matches, and can buy extra hours.
  hours: number | null;
  matches: number | null;
  verified: boolean;
  // Ask questions a month; null is unlimited (fair use applies, unstated).
  ask: number | null;
};

export const PLAYER_PLANS: readonly PlayerPlan[] = [
  { id: "free", name: "Free", monthly: 0, yearly: 0, hours: null, matches: null, verified: false, ask: 20 },
  { id: "player", name: "Player", monthly: 150, yearly: 1650, hours: 5, matches: 3, verified: true, ask: null },
  { id: "player-pro", name: "Player Pro", monthly: 300, yearly: 3300, hours: 10, matches: 6, verified: true, ask: null },
];

// The cheapest paid plan, which "from $X a month" lines quote.
export const ENTRY_PLAYER_PLAN = PLAYER_PLANS.find((p) => p.id === "player")!;

/** "About 3 verified matches a month", the line under a paid plan's name. */
export function playerHeadline(p: PlayerPlan): string {
  return p.matches ? `About ${p.matches} verified matches a month` : FREE_LINE.replace(/\.$/, "");
}

/** The first month's price with the first-month offer. */
export function firstMonthPrice(p: PlayerPlan): number {
  return Math.round(p.monthly * (100 - FIRST_MONTH_DISCOUNT_PERCENT)) / 100;
}

/** What paying yearly saves against twelve monthly payments. */
export function yearlySaving(p: PlayerPlan): number {
  return p.monthly * 12 - p.yearly;
}

/** The yearly price spread over twelve months. */
export function yearlyPerMonth(p: PlayerPlan): number {
  return Math.round((p.yearly / 12) * 100) / 100;
}

/** Sign-up, carrying the plan for the dashboard to read. Paid plans start
    monthly; the dashboard offers yearly at checkout. */
export function signUpHref(plan: PlayerPlan["id"]): string {
  const q = new URLSearchParams({ plan });
  if (plan !== "free") q.set("period", "monthly");
  return `${links.signUp}?${q}`;
}

/* ---------- College programs: priced by the season ---------- */

export type Season = "spring" | "full-year";
export const SEASON_LABEL: Record<Season, string> = { spring: "Spring", "full-year": "Full year" };

export type Allowance = { price: number; hours: number; matches: number };

export type CollegePlan = {
  id: "starter" | "program" | "elite";
  name: string;
  // What the plan covers, in a coach's words.
  covers: string;
  spring: Allowance;
  fullYear: Allowance;
  // Ask questions a month, shared by the whole team.
  askPool: number;
  // People in the team workspace: players, coaches and staff.
  // CONFIRM: proposed caps, not yet signed off.
  rosterCap: number;
};

export const COLLEGE_PLANS: readonly CollegePlan[] = [
  {
    id: "starter",
    name: "Starter",
    covers: "Your top courts, every dual",
    spring: { price: 3000, hours: 80, matches: 45 },
    fullYear: { price: 4800, hours: 130, matches: 70 },
    askPool: 500,
    rosterCap: 25,
  },
  {
    id: "program",
    name: "Program",
    covers: "Nearly every singles match, every dual",
    spring: { price: 7500, hours: 225, matches: 125 },
    fullYear: { price: 10500, hours: 325, matches: 180 },
    askPool: 1000,
    rosterCap: 25,
  },
  {
    id: "elite",
    name: "Elite",
    covers: "Every match, plus fall and practice",
    spring: { price: 12000, hours: 400, matches: 220 },
    fullYear: { price: 16500, hours: 550, matches: 305 },
    askPool: 2000,
    rosterCap: 35,
  },
];

/** The "Talk to us" form, with the plan preselected. */
export function salesHref(plan?: CollegePlan["id"]): string {
  return plan ? `/contact?${new URLSearchParams({ plan })}` : "/contact";
}

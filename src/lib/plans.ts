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

// Extra hours for college programs, where every match is verified.
export const EXTRA_HOUR_PRICE = 35;
// What an extra singles match comes to at EXTRA_HOUR_PRICE, rounded.
export const EXTRA_MATCH_PRICE = 60;

// Players. The AI charts every point and flags the close calls. On Free and
// Player the player checks the flags, or has a match Verified by Advantage for
// PLAYER_VERIFIED_EXTRA_HOUR_PRICE an hour, the one price the table states
// (VERIFIED_HOUR_PRICE when plan hours cover the AI, or the match is already
// analyzed). On Player Verified a reviewer checks every point of every match.
//
// Rule: a verified hour never costs a player less than $30, the best college
// rate (Elite). So Player Verified has no yearly discount.
export const PLAYER_EXTRA_HOUR_PRICE = 5;
// What an extra singles match comes to at PLAYER_EXTRA_HOUR_PRICE, rounded.
export const PLAYER_EXTRA_MATCH_PRICE = 9;
// The free plan's first match, once.
export const FREE_FIRST_MATCH_HOURS = 2;
// A reviewer's check, per hour of video, on top of the plan hours a match uses.
// Charged by the video's actual length, with a minimum of VERIFIED_MIN_HOURS
// a match.
export const VERIFIED_HOUR_PRICE = 30;
export const VERIFIED_MIN_HOURS = 1;
// A verified hour without plan hours: the AI hour plus the check. Also the
// price of Player Verified's extra hours.
export const PLAYER_VERIFIED_EXTRA_HOUR_PRICE = PLAYER_EXTRA_HOUR_PRICE + VERIFIED_HOUR_PRICE;
// What a typical singles match comes to at PLAYER_VERIFIED_EXTRA_HOUR_PRICE.
export const VERIFIED_MATCH_PRICE = Math.round(PLAYER_VERIFIED_EXTRA_HOUR_PRICE * HOURS_PER_MATCH);
// Codes and invites. A code (a coach's, a creator's or a friend's invite)
// takes CODE_DISCOUNT_PERCENT off a first-time customer's plan for its first
// CODE_DISCOUNT_MONTHS months and off their first verified match; one code
// per player, and extra hours stay full price. The player who shared an
// invite gets INVITE_REWARD_HOURS verified hours when the friend's first
// subscription payment goes through, for up to INVITE_MAX_FRIENDS friends in
// any INVITE_WINDOW_MONTHS months; those hours last
// INVITE_HOURS_VALID_MONTHS months.
export const CODE_DISCOUNT_PERCENT = 10;
export const CODE_DISCOUNT_MONTHS = 12;
export const INVITE_REWARD_HOURS = 2;
export const INVITE_MAX_FRIENDS = 10;
export const INVITE_WINDOW_MONTHS = 12;
export const INVITE_HOURS_VALID_MONTHS = 12;
export const FOUNDING_PRICE_LINE = "Founding price: locked for as long as you stay subscribed.";
export const EXTRA_HOURS_VALID_MONTHS = 12;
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
  id: "free" | "player" | "player-verified";
  name: string;
  monthly: number;
  // null: monthly only (Player Verified, see the rule above).
  yearly: number | null;
  // Hours of match video a month, and about how many matches they cover.
  // The free plan has none: its first match is free (FREE_FIRST_MATCH_HOURS),
  // then it imports matches and can buy extra hours.
  hours: number | null;
  matches: number | null;
  // A reviewer checks every match on the plan (Player Verified). On the
  // other plans a player pays by the hour to verify a match.
  verified: boolean;
  // Ask questions a month; null is unlimited, with fair use.
  ask: number | null;
};

export const PLAYER_PLANS: readonly PlayerPlan[] = [
  { id: "free", name: "Free", monthly: 0, yearly: 0, hours: null, matches: null, verified: false, ask: 20 },
  { id: "player", name: "Player", monthly: 49, yearly: 490, hours: 10, matches: 5, verified: false, ask: null },
  { id: "player-verified", name: "Player Verified", monthly: 299, yearly: null, hours: 10, matches: 5, verified: true, ask: null },
];

// The cheapest paid plan, which "from $X a month" lines quote.
export const ENTRY_PLAYER_PLAN = PLAYER_PLANS.find((p) => p.id === "player")!;

/** "About 5 matches a month", the line under a paid plan's name. */
export function playerHeadline(p: PlayerPlan): string {
  if (!p.matches) return FREE_LINE.replace(/\.$/, "");
  return `About ${p.matches} ${p.verified ? "verified " : ""}matches a month`;
}

/** Months free when paying yearly: twelve monthly payments less the year. */
export function yearlyMonthsFree(p: PlayerPlan): number {
  return p.yearly && p.monthly ? Math.round(12 - p.yearly / p.monthly) : 0;
}

/** "1 month free", "2 months free". */
export function monthsFreeLabel(p: PlayerPlan): string {
  const n = yearlyMonthsFree(p);
  return `${n} ${n === 1 ? "month" : "months"} free`;
}

/** The yearly price spread over twelve months. */
export function yearlyPerMonth(p: PlayerPlan): number | null {
  return p.yearly === null ? null : Math.round((p.yearly / 12) * 100) / 100;
}

/** One verified match without a plan: sign-up, carrying the choice for the
    dashboard. */
export function singleMatchHref(): string {
  return `${links.signUp}?${new URLSearchParams({ plan: "single-match" })}`;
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
  // Players on the roster. Coaches and staff don't count.
  // CONFIRM: proposed caps, not yet signed off.
  rosterCap: number;
};

export const COLLEGE_PLANS: readonly CollegePlan[] = [
  {
    id: "starter",
    name: "Starter",
    covers: "Your top courts, every dual",
    spring: { price: 3000, hours: 90, matches: 50 },
    fullYear: { price: 4800, hours: 145, matches: 80 },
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
// The largest roster a listed plan takes.
export const MAX_ROSTER = Math.max(...COLLEGE_PLANS.map((p) => p.rosterCap));

/** The "Talk to us" form, with the plan preselected. */
export function salesHref(plan?: CollegePlan["id"]): string {
  return plan ? `/contact?${new URLSearchParams({ plan })}` : "/contact";
}

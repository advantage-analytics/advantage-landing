// The answers the home page FAQ, /pricing and /tennis-analytics share, so a
// visitor who reads two of them never gets two versions. Plain text: each one
// is also quoted in the FAQPage structured data. Every figure is read from
// lib/plans and lib/match-video.

import { VIDEO_MIN_RESOLUTION } from "./match-video";
import {
  CODE_DISCOUNT_MONTHS,
  CODE_DISCOUNT_PERCENT,
  COLLEGE_PLANS,
  ENTRY_PLAYER_PLAN,
  EXTRA_HOUR_PRICE,
  EXTRA_HOURS_VALID_MONTHS,
  EXTRA_MATCH_PRICE,
  FREE_FIRST_MATCH_HOURS,
  FREE_LINE,
  HOURS_PER_MATCH,
  INVITE_HOURS_VALID_MONTHS,
  INVITE_MAX_FRIENDS,
  INVITE_REWARD_HOURS,
  INVITE_WINDOW_MONTHS,
  PLAYER_EXTRA_HOUR_PRICE,
  PLAYER_EXTRA_MATCH_PRICE,
  PLAYER_VERIFIED_EXTRA_HOUR_PRICE,
  VERIFIED,
  VERIFIED_HOUR_PRICE,
  VERIFIED_MATCH_PRICE,
  VERIFIED_MIN_HOURS,
  usd,
} from "./plans";

export type Qa = { q: string; a: string };

const player = ENTRY_PLAYER_PLAN;
const starter = COLLEGE_PLANS[0];

export const PLAN_FAQ = {
  cost: {
    q: "What does it cost?",
    a: `${FREE_LINE} Your first match is free, up to ${FREE_FIRST_MATCH_HOURS} hours of video, charted by AI. Plans for players start at ${usd(player.monthly)} a month, and a match can be ${VERIFIED} without a plan for ${usd(PLAYER_VERIFIED_EXTRA_HOUR_PRICE)} an hour of video. College plans start at ${usd(starter.spring.price)} for the spring season.`,
  },
  verified: {
    q: `What does ${VERIFIED} mean?`,
    a: `Advantage Intelligence reads your match video first. A reviewer then checks every point: who won it and how it ended. A match that has been checked carries the Verified mark. Every college match is verified. Player Verified checks every match. On Free and Player, you check the points the AI flags yourself in Check match, or have any match ${VERIFIED} for ${usd(PLAYER_VERIFIED_EXTRA_HOUR_PRICE)} an hour of video (about ${usd(VERIFIED_MATCH_PRICE)} for a typical match), ${VERIFIED_MIN_HOURS} hour minimum. If your plan hours already cover the AI, or the match has already been analyzed, you pay ${usd(VERIFIED_HOUR_PRICE)} an hour.`,
  },
  hours: {
    q: "How far do my hours go?",
    a: `A singles match is about ${HOURS_PER_MATCH} hours of video. Longer matches use more. Plans are charged in hours, so the match counts beside each plan are an estimate.`,
  },
  video: {
    q: "What video works?",
    a: `Singles, ${VIDEO_MIN_RESOLUTION} or higher, with the camera behind the baseline and raised up if you can. A phone, a GoPro or court cameras like PlaySight all work.`,
  },
  condensed: {
    q: "What is condensed film?",
    a: "Your match with the changeovers and the time between points cut out, so you watch only the tennis.",
  },
  moreHours: {
    q: "What about unused and extra hours?",
    a: `For players, extra hours are ${usd(PLAYER_EXTRA_HOUR_PRICE)} an hour, about ${usd(PLAYER_EXTRA_MATCH_PRICE)} a match, or ${usd(PLAYER_VERIFIED_EXTRA_HOUR_PRICE)} an hour verified on Player Verified. For college programs they’re ${usd(EXTRA_HOUR_PRICE)} an hour, about ${usd(EXTRA_MATCH_PRICE)} a match, verified. Buy as many extra hours as you need. They last ${EXTRA_HOURS_VALID_MONTHS} months; we use your plan’s hours first, then the extra hours that expire soonest. Plan hours don’t carry over. We email you at 80% of your hours and when they run out.`,
  },
  codes: {
    q: "Do you have codes or invites?",
    a: `Yes. Sign up with a code from a coach or a creator, or with a friend’s invite, and you get ${CODE_DISCOUNT_PERCENT}% off your plan for its first ${CODE_DISCOUNT_MONTHS} months, monthly or yearly (on yearly, that’s the first year), Player Verified included, plus ${CODE_DISCOUNT_PERCENT}% off your first verified match. Codes are for first-time customers, one code per player, and extra hours stay full price. Share your own invite and you get ${INVITE_REWARD_HOURS} verified hours when a friend’s first subscription payment goes through, for up to ${INVITE_MAX_FRIENDS} friends in any ${INVITE_WINDOW_MONTHS} months. Those hours last ${INVITE_HOURS_VALID_MONTHS} months. Your friend gets the ${CODE_DISCOUNT_PERCENT}% discount, not hours.`,
  },
  speeds: {
    q: "Can I get a match back faster?",
    a: "Not yet. Faster turnaround (Rush and Priority) is coming soon. You get an email when each match is ready.",
  },
  // LEGAL REVIEW / CONFIRM: keep in step with Privacy Policy §3 (who sees
  // match video) and the Guardian Terms.
  film: {
    q: "Who can see my film?",
    a: "Your team never sees your personal matches. A match in a team workspace can be seen by that team’s coaches, staff and players, unless staff hide it from players, and scouting film only by the owner, coaches and staff. Anyone you send a match link to can see that match, and an AI app you connect can read your matches. To analyze and check a match, our video analysis provider and people working for us, including contractors under confidentiality, can see it too.",
  },
  doubles: { q: "Does doubles work?", a: "Not yet. Doubles can’t be uploaded yet; singles only for now." },
  switching: {
    q: "Can we switch plans?",
    a: "Yes. Move up any time: the new plan and its hours start that day, with credit for the unused part of your old plan. Moving down or canceling takes effect at your next renewal. Colleges, email us.",
  },
  accounts: {
    q: "Do players need their own account?",
    a: "Not to start. A coach can add players to the roster and upload their matches without one. A player who wants to see their matches makes a free account and joins the team.",
  },
  onePlayer: {
    q: "Can one plan cover two players?",
    a: "No. Each plan covers one player. A coach working with two players needs two plans, and so does a family with two juniors.",
  },
  coach: {
    q: "Can my coach use my plan?",
    a: "Yes. Share any match with your coach by link; they don’t need a plan to watch it. A coach who works with just you can also run your plan for you.",
  },
  ai: {
    q: "Can I use Advantage with my AI app?",
    a: "Yes. Connect Claude, ChatGPT or another AI app to your account and ask about your matches there.",
  },
  ready: {
    q: "How do I know when a match is ready?",
    a: "You get an email when it’s ready. If the match is being verified, you get another when every point has been checked.",
  },
  beta: {
    q: "I used the beta. What changes on January 1?",
    a: `Everything you’ve already uploaded stays: your matches, reports and film. SwingVision imports stay free. Your next match is free, up to ${FREE_FIRST_MATCH_HOURS} hours of video. After that, analyzing a match needs a plan, extra hours or a verified match. Nothing is charged until you choose. A team on a pilot keeps it until the pilot ends.`,
  },
} as const satisfies Record<string, Qa>;

// /pricing's questions, in the order a buyer asks them.
export const PRICING_QA: readonly Qa[] = [
  PLAN_FAQ.verified,
  PLAN_FAQ.hours,
  PLAN_FAQ.video,
  PLAN_FAQ.condensed,
  PLAN_FAQ.moreHours,
  PLAN_FAQ.codes,
  PLAN_FAQ.speeds,
  PLAN_FAQ.doubles,
  PLAN_FAQ.switching,
  PLAN_FAQ.accounts,
  PLAN_FAQ.onePlayer,
  PLAN_FAQ.coach,
  PLAN_FAQ.beta,
];

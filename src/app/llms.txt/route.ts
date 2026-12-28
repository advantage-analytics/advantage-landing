import { PLAN_FAQ } from "@/lib/plan-faq";
import { CONTACT_EMAIL } from "@/lib/links";
import { absoluteUrl } from "@/lib/site";
import {
  COLLEGE_PLANS,
  EXTRA_HOUR_PRICE,
  EXTRA_MATCH_PRICE,
  FASTER_TURNAROUND_LINE,
  FREE_FIRST_MATCH_HOURS,
  FREE_LINE,
  HOURS_PER_MATCH,
  PLAYER_EXTRA_HOUR_PRICE,
  PLAYER_EXTRA_MATCH_PRICE,
  PLAYER_PLANS,
  PLAYER_VERIFIED_EXTRA_HOUR_PRICE,
  VERIFIED,
  VERIFIED_HOUR_PRICE,
  VERIFIED_MATCH_PRICE,
  VERIFIED_MIN_HOURS,
  usd,
} from "@/lib/plans";

/* /llms.txt — a plain-text brief for AI assistants and answer engines
   (llmstxt.org): what Advantage is, in the site's own facts, and where to
   read more. Built from the same constants the pages quote, so it cannot
   drift from them. Static: rebuilt on deploy. */
export const dynamic = "force-static";

export function GET() {
  const free = PLAYER_PLANS.find((p) => p.id === "free")!;
  const players = PLAYER_PLANS.filter((p) => p.id !== "free")
    .map(
      (p) =>
        `- ${p.name}: ${usd(p.monthly)} a month${p.yearly === null ? " (monthly only)" : ` or ${usd(p.yearly)} a year`}, about ${p.matches} ${p.verified ? `singles matches a month, every one ${VERIFIED}` : "singles matches a month"} (${p.hours} hours of video). Unlimited Ask questions, fair use.`,
    )
    .join("\n");
  const college = COLLEGE_PLANS.map(
    (p) =>
      `- ${p.name}: ${usd(p.spring.price)} for the spring season (about ${p.spring.matches} verified matches, ${p.spring.hours} hours) or ${usd(p.fullYear.price)} for the full year (about ${p.fullYear.matches} verified matches, ${p.fullYear.hours} hours). Up to ${p.rosterCap} players, ${p.askPool.toLocaleString("en-US")} Ask questions a month shared by the team.`,
  ).join("\n");
  const body = `# Advantage

> Advantage is a tennis analytics app. A player or coach films a singles match from behind the baseline on a phone or any camera, uploads the video, and gets a breakdown by email when it is ready: where points were won, where they were lost, and what to work on, each linked to the moment on video.

## What it measures

- First serve percentage, and points won behind the first and second serve
- Break points saved and return games won
- How points ended: winners, aces and service winners against errors and double faults
- Rally length, and trends across every match uploaded
- A short written read on what decided the match (Advantage Intelligence)

## Who it is for

- Players who compete, from league players to college athletes, and a coach who works with one player
- College programs, with players, coaches and staff in one workspace

## Pricing

Plans are charged in hours of match video. A singles match is about ${HOURS_PER_MATCH} hours of video, so match counts are estimates. Extra hours are ${usd(PLAYER_EXTRA_HOUR_PRICE)} an hour for players on Free and Player (about ${usd(PLAYER_EXTRA_MATCH_PRICE)} a match), ${usd(PLAYER_VERIFIED_EXTRA_HOUR_PRICE)} an hour and verified on Player Verified, and ${usd(EXTRA_HOUR_PRICE)} an hour for college programs (about ${usd(EXTRA_MATCH_PRICE)} a match). Every college match is ${VERIFIED}. On Free and Player, players check the points the AI flags themselves, or add ${VERIFIED} to any match for ${usd(PLAYER_VERIFIED_EXTRA_HOUR_PRICE)} an hour of video (about ${usd(VERIFIED_MATCH_PRICE)} for a typical match), ${VERIFIED_MIN_HOURS} hour minimum a match. If plan hours already cover the AI, or the match has already been analyzed, it is ${usd(VERIFIED_HOUR_PRICE)} an hour. Players can buy as many extra hours as they need. ${PLAN_FAQ.codes.a.replace(/^Yes\. /, "")} Player prices are founding prices, locked for as long as the subscription runs. ${FASTER_TURNAROUND_LINE}

Players (one player per plan):
- Free: ${FREE_LINE} First match free (up to ${FREE_FIRST_MATCH_HOURS} hours of video, charted by AI, not verified), unlimited SwingVision imports and ${free.ask} Ask questions a month.
${players}

College programs:
${college}

${VERIFIED} means that after Advantage Intelligence reads the video, a reviewer checks every point: who won it and how it ended.

Advantage was built in Los Angeles, California, by Cj Gimena, a former collegiate tennis player at Bakersfield College and former UCLA team manager.

## Pages

- [Tennis analytics, explained](${absoluteUrl("/tennis-analytics")}): what tennis analytics is, which numbers matter, and how to get them from match video
- [Home](${absoluteUrl("/")}): how Advantage works and what you see after an upload
- [Pricing](${absoluteUrl("/pricing")}): every plan, for players and college programs
- [Recording guide](${absoluteUrl("/recording-guide")}): where to put the camera and which settings to use when filming a match
- [Export guide](${absoluteUrl("/export-guide")}): how to get the match video off a phone, GoPro or court camera
- [Use Advantage in your AI app](${absoluteUrl("/mcp")}): connect Claude, ChatGPT or any MCP app to an Advantage account
- [About](${absoluteUrl("/about")})

## Contact

${CONTACT_EMAIL}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

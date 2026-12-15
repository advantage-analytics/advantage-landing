"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Check, ChevronDown, GraduationCap, UserRound } from "lucide-react";
import { ProofHead } from "@/components/perspective/band-parts";
import { BookCallButton } from "@/components/perspective/walkthrough-band";
import { VerifiedCheck } from "@/components/perspective/verified";
import { trackEvent } from "@/lib/analytics";
import {
  COLLEGE_PLANS,
  EXTRA_HOUR_PRICE,
  ENTRY_PLAYER_PLAN,
  EXTRA_HOURS_VALID_MONTHS,
  EXTRA_MATCH_PRICE,
  FASTER_TURNAROUND_LINE,
  FREE_FIRST_MATCH_HOURS,
  FREE_LINE,
  FULL_YEAR_SEASON,
  HOURS_PER_MATCH,
  PLAYER_EXTRA_HOUR_PRICE,
  PLAYER_MONTHLY_HOURS_CAP,
  PLAYER_PLANS,
  PLAYER_VERIFIED_EXTRA_HOUR_PRICE,
  SPRING_SEASON,
  VERIFIED,
  FOUNDING_PRICE_LINE,
  SINGLE_MATCH_HOURS,
  SINGLE_MATCH_PRICE,
  singleMatchHref,
  signUpHref,
  usd,
  monthsFreeLabel,
} from "@/lib/plans";

/* The plans on /pricing and the one switch the rest of the page follows:
   College programs or Players. The bands after the plans are rendered on the
   server (page.tsx) and passed in; this island only picks which of them show
   and sets `data-audience`, which pricing.css reads to keep the bands' grey
   and white alternating.

   The plans are one comparison table per audience: the plans across the top,
   each headlined in verified matches under its name; the ways to pay as the
   first rows (spring and full year for colleges; monthly, the first-month
   offer and yearly for players), with any condition under the row's label;
   then only the rows that differ between plans; then one checklist of what
   every plan includes; and the button at the foot of each column.
   Every figure is read from lib/plans; this file only decides the rows. The
   middle plan is the featured column. On a phone the same table is shown as
   a price list (PlanList): every plan's headline price at once, one plan open
   with its rows and button.

   College columns book the 20-minute walkthrough on Cal.com, carrying the
   plan with the booking; player columns sign up in the dashboard. */

type Audience = "college" | "individual";
type Cell = ReactNode | null; // null: "Not included", in the muted ink
type Row = {
  label: string;
  hint?: string;
  cells: readonly Cell[];
  big?: boolean;
};
type Section = { title?: string; rows: readonly Row[] };
// `headline` is the verified-matches line under the name and `line` the
// quieter one under it; `price` is the headline figure, said once more in the
// phone list's closed row.
// `detail` replaces `line` inside an open plan on the phone, where the
// price row it may lean on is not shown.
type Plan = {
  id: string;
  name: string;
  // The Verified mark beside the name, for a plan where every match is checked.
  badge?: boolean;
  headline: string;
  line: string;
  detail?: string;
  price: { fig: string; per: string };
  cta: ReactNode;
};
// `included` is what every plan has: one checklist, not a row of repeats.
type Table = {
  plans: readonly Plan[];
  sections: readonly Section[];
  included: readonly string[];
  featured: number;
  ctaNote: string;
};

const big = (fig: string, per?: string) => (
  <span>
    <span className="pr-fig">{fig}</span>
    {per ? <span className="pr-per">{per}</span> : null}
  </span>
);
const muted = (text: string, key?: string) => (
  <span className="pr-no" key={key}>
    {text}
  </span>
);
// A figure, an optional pill (money off) and one quieter line under it.
const figure = (main: ReactNode, sub?: string, pill?: string) => (
  <span>
    {main}
    {pill ? <span className="pr-save">{pill}</span> : null}
    {sub ? <span className="pr-sub">{sub}</span> : null}
  </span>
);

function ctaClass(i: number, featured: number) {
  return `btn btn-lg ${i === featured ? "btn-primary" : "btn-outline"}`;
}

function collegeTable(): Table {
  const P = COLLEGE_PLANS;
  const featured = P.findIndex((p) => p.id === "program");
  return {
    featured,
    ctaNote: "A 20-minute call on Zoom",
    included: [
      `Every match ${VERIFIED}`,
      "Roster, roles and Team Home",
      "Team film and opponent scouting",
      "Team digests",
    ],
    plans: P.map((p, i) => ({
      id: p.id,
      name: p.name,
      headline: `About ${p.spring.matches} matches in spring`,
      line: p.covers,
      detail: `${p.covers}. ${p.spring.hours} hours of video in spring.`,
      price: { fig: usd(p.spring.price), per: "spring" },
      cta: (
        <BookCallButton
          className={ctaClass(i, featured)}
          placement="pricing-plan"
          plan={p.id}
          onOpen={() =>
            trackEvent("plan_cta_clicked", { plan: p.id, period: "college" })
          }
        />
      ),
    })),
    sections: [
      {
        rows: [
          {
            label: "Spring season",
            hint: SPRING_SEASON,
            big: true,
            cells: P.map((p) =>
              figure(
                big(usd(p.spring.price)),
                `${p.spring.hours} hours of video`,
              ),
            ),
          },
          {
            label: "Full year",
            hint: FULL_YEAR_SEASON,
            cells: P.map((p) =>
              figure(
                usd(p.fullYear.price),
                `About ${p.fullYear.matches} matches · ${p.fullYear.hours} hours`,
              ),
            ),
          },
        ],
      },
      {
        title: "What’s different",
        rows: [
          {
            label: "Team size",
            cells: P.map((p) => `Up to ${p.rosterCap} people`),
          },
          {
            label: "Ask questions",
            hint: "Shared by the team",
            cells: P.map((p) => `${p.askPool.toLocaleString("en-US")} a month`),
          },
        ],
      },
    ],
  };
}

/* Players: Free, Player and Player Verified, which leads. Player is AI
   analysis; on Player Verified a person checks every match. One match can be
   verified for SINGLE_MATCH_PRICE, on Player or with no plan (the strip under
   the table). What every plan shares is said in rows, not a checklist. */
function playerTable(): Table {
  const P = PLAYER_PLANS;
  const featured = P.findIndex((p) => p.id === "player-verified");
  const free = (p: (typeof P)[number]) => p.id === "free";
  const ctaLabel: Record<(typeof P)[number]["id"], string> = {
    free: "Sign up free",
    player: "Choose Player",
    "player-verified": "Choose Verified",
  };
  return {
    featured,
    ctaNote: "Pick your billing at sign-up",
    included: [],
    plans: P.map((p, i) => ({
      id: p.id,
      name: p.name,
      badge: p.verified,
      headline: free(p)
        ? "Your first match"
        : `About ${p.matches} matches a month`,
      line: free(p)
        ? FREE_LINE.replace(/\.$/, "")
        : p.verified
          ? "Every point checked by a person"
          : "Every point charted by AI",
      price: free(p)
        ? { fig: "$0", per: "free" }
        : { fig: usd(p.monthly), per: "a month" },
      cta: (
        <a
          className={ctaClass(i, featured)}
          href={signUpHref(p.id)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("plan_cta_clicked", { plan: p.id, period: "individual" })
          }
        >
          {ctaLabel[p.id]}
        </a>
      ),
    })),
    sections: [
      {
        rows: [
          {
            label: "Billed monthly",
            big: true,
            cells: P.map((p) =>
              free(p) ? big("$0") : big(usd(p.monthly), "a month"),
            ),
          },
          {
            label: "Billed yearly",
            hint: `${monthsFreeLabel(ENTRY_PLAYER_PLAN)} on Player`,
            cells: P.map((p) =>
              free(p)
                ? muted("Free", p.id)
                : p.yearly === null
                  ? muted("Monthly only", p.id)
                  : figure(
                      `${usd(p.yearly)} a year`,
                      `Save ${usd(p.monthly * 12 - p.yearly)}`,
                    ),
            ),
          },
        ],
      },
      {
        title: "What’s different",
        rows: [
          {
            label: "Match video",
            cells: P.map((p) =>
              free(p)
                ? `First match, up to ${FREE_FIRST_MATCH_HOURS} hours`
                : p.verified
                  ? `${p.hours} verified hours a month`
                  : `${p.hours} hours a month`,
            ),
          },
          {
            label: "Per match",
            cells: P.map((p) =>
              free(p)
                ? "Free, once"
                : p.verified
                  ? figure(
                      `About ${usd(Math.round(p.monthly / (p.matches ?? 1)))}`,
                      `${usd(SINGLE_MATCH_PRICE)} without a plan`,
                    )
                  : `About ${usd(Math.round(p.monthly / (p.matches ?? 1)))}`,
            ),
          },
          {
            label: "Checked by a person",
            // Free has no plan, so the one-off verified match is open to it too.
            cells: P.map((p) =>
              p.verified ? "Every match" : `${usd(SINGLE_MATCH_PRICE)} a match`,
            ),
          },
          {
            label: "Ask questions",
            hint: "In Advantage or your AI app",
            cells: P.map((p) =>
              p.ask === null ? "Unlimited" : `${p.ask} questions a month`,
            ),
          },
        ],
      },
    ],
  };
}

function PlanBadge() {
  return (
    <span className="pr-badge" role="img" aria-label={VERIFIED}>
      <VerifiedCheck size={18} />
    </span>
  );
}

// The shared features as a checklist, in the table and in the phone list.
function Checks({
  items,
  className,
}: {
  items: readonly string[];
  className: string;
}) {
  return (
    <ul className={className}>
      {items.map((x) => (
        <li key={x}>
          <Check size={16} strokeWidth={2} aria-hidden="true" />
          {x}
        </li>
      ))}
    </ul>
  );
}

/* Players only, under the table: one verified match with no plan, for the
   parent or private coach who won't subscribe. Its own strip and button, so
   it reads as a way in rather than an add-on to a plan. */
function OneMatch() {
  return (
    <div className="pr-onematch">
      <span className="pr-onematch-icon" aria-hidden="true">
        <VerifiedCheck size={28} />
      </span>
      <div className="pr-onematch-text">
        <h3>Not ready for a plan? Get one match verified.</h3>
        <p>
          A person checks every point. Up to {SINGLE_MATCH_HOURS} hours of
          video, then {usd(PLAYER_VERIFIED_EXTRA_HOUR_PRICE)} an hour.
        </p>
      </div>
      <p className="pr-onematch-price">
        <span className="pr-fig">{usd(SINGLE_MATCH_PRICE)}</span>
        <span className="pr-per">a match</span>
      </p>
      <a
        className="btn btn-lg btn-outline"
        href={singleMatchHref()}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackEvent("plan_cta_clicked", {
            plan: "single-match",
            period: "individual",
          })
        }
      >
        Upload one match
      </a>
    </div>
  );
}

// Built once: they read only module constants.
const TABLES: Record<Audience, Table> = {
  college: collegeTable(),
  individual: playerTable(),
};

function PlanTable({ table, tabId }: { table: Table; tabId: string }) {
  const cols = table.plans.length;
  const tint = (i: number) =>
    i === table.featured ? "is-featured" : undefined;
  return (
    <div
      className="pr-plans"
      id="pr-plans-panel"
      role="tabpanel"
      aria-labelledby={tabId}
    >
      <PlanList table={table} />
      <div className="mock-frame pr-table-wrap" tabIndex={0}>
        <table className="pr-table">
          <thead>
            <tr>
              <td className="pr-corner" />
              {table.plans.map((p, i) => (
                <th scope="col" className={tint(i)} key={p.id}>
                  <span className="pr-name">
                    {p.name}
                    {p.badge ? <PlanBadge /> : null}
                  </span>
                  <span className="pr-headline">{p.headline}</span>
                  <span className="pr-line">{p.line}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.sections.map((sec, si) => (
              <Fragment key={si}>
                {sec.title ? (
                  <tr className="pr-sec">
                    <th scope="rowgroup" colSpan={cols + 1}>
                      {sec.title}
                    </th>
                  </tr>
                ) : null}
                {sec.rows.map((r) => (
                  <tr key={r.label} className={r.big ? "is-price" : undefined}>
                    <th scope="row">
                      {r.label}
                      {r.hint ? <span className="pr-sub">{r.hint}</span> : null}
                    </th>
                    {r.cells.map((c, i) => (
                      <td className={tint(i)} key={i}>
                        {c === null ? muted("Not included") : c}
                      </td>
                    ))}
                  </tr>
                ))}
              </Fragment>
            ))}
            {table.included.length ? (
              <>
                <tr className="pr-sec">
                  <th scope="rowgroup" colSpan={cols + 1}>
                    On every plan
                  </th>
                </tr>
                <tr className="pr-every">
                  <td colSpan={cols + 1}>
                    <Checks items={table.included} className="pr-checks" />
                  </td>
                </tr>
              </>
            ) : null}
            <tr className="pr-ctas">
              <td className="pr-cta-note">{table.ctaNote}</td>
              {table.plans.map((p, i) => (
                <td className={tint(i)} key={p.id}>
                  {p.cta}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* The phone's version of the table (pricing.css shows it below 641px and the
   table above): a list of the plans with each one's headline price, so all
   of them read at once, and one plan open at a time with its rows, its
   button and the button's note. It opens on the featured plan. The headline
   price row is the closed row's price, so it is not repeated inside. */
function PlanList({ table }: { table: Table }) {
  const [open, setOpen] = useState<number | null>(table.featured);
  return (
    <div className="mock-frame pr-list">
      {table.plans.map((p, i) => {
        const isOpen = open === i;
        const id = `pr-list-${p.id}`;
        return (
          <div className={isOpen ? "pr-item is-open" : "pr-item"} key={p.id}>
            <button
              type="button"
              className="pr-item-head"
              aria-expanded={isOpen}
              aria-controls={id}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              <span className="pr-item-name">
                <span className="pr-name">
                  {p.name}
                  {p.badge ? <PlanBadge /> : null}
                </span>
                <span className="pr-line">{p.headline}</span>
              </span>
              <span className="pr-item-price">
                <span className="pr-item-fig">{p.price.fig}</span>
                <span className="pr-per">{p.price.per}</span>
              </span>
              <ChevronDown
                className="pr-item-chev"
                size={18}
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </button>
            <div className="pr-item-body" id={id} hidden={!isOpen}>
              <p className="pr-item-line">{p.detail ?? p.line}</p>
              {table.sections.map((sec, si) => (
                <Fragment key={si}>
                  {sec.title ? (
                    <p className="pr-item-sec">{sec.title}</p>
                  ) : null}
                  <dl className="pr-item-rows">
                    {sec.rows
                      .filter((r) => !r.big)
                      .map((r) => (
                        <div key={r.label}>
                          <dt>
                            {r.label}
                            {r.hint ? (
                              <span className="pr-sub">{r.hint}</span>
                            ) : null}
                          </dt>
                          <dd>
                            {r.cells[i] === null
                              ? muted("Not included")
                              : r.cells[i]}
                          </dd>
                        </div>
                      ))}
                  </dl>
                </Fragment>
              ))}
              {table.included.length ? (
                <>
                  <p className="pr-item-sec">On every plan</p>
                  <Checks items={table.included} className="pr-item-checks" />
                </>
              ) : null}
              <div className="pr-item-cta">
                {p.cta}
                <span className="pr-cta-note">{table.ctaNote}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const AUDIENCES: readonly {
  id: Audience;
  label: string;
  Icon: typeof GraduationCap;
}[] = [
  { id: "college", label: "College programs", Icon: GraduationCap },
  { id: "individual", label: "Players", Icon: UserRound },
];

export function PricingBody({
  pay,
  after,
  closeCollege,
  closeIndividual,
}: {
  // The college-only band, under the plans.
  pay: ReactNode;
  // What every paid plan returns and the questions, for both audiences.
  after: ReactNode;
  closeCollege: ReactNode;
  closeIndividual: ReactNode;
}) {
  const [tab, setTab] = useState<Audience>("college");
  const college = tab === "college";
  const index = AUDIENCES.findIndex((a) => a.id === tab);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Arrow keys move along the tabs and select as they go, Home and End jump
  // to the ends: the keyboard pattern for a tab list, as on the home page.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = AUDIENCES.length;
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? n - 1
          : step
            ? (index + step + n) % n
            : -1;
    if (next < 0) return;
    e.preventDefault();
    setTab(AUDIENCES[next].id);
    tabs.current[next]?.focus();
  };

  useEffect(() => {
    trackEvent("pricing_viewed", { tab, period: "table" });
  }, [tab]);

  return (
    <div className="pr-body" data-audience={tab}>
      <section className="band heads-centered" id="plans">
        <div className="wrap">
          <ProofHead
            eyebrow="The plans"
            title={college ? "Priced by the season." : "One player, one plan."}
            tail={college ? "Every match verified." : "Priced by the match."}
            aside={
              college
                ? `Spring runs ${SPRING_SEASON}, a full year ${FULL_YEAR_SEASON}. Clubs, academies and high schools use these plans too.`
                : "Each plan is for one player, signed up by the player or by the coach who works with them."
            }
          />

          <div
            className="ps-tabs pr-switch"
            role="tablist"
            aria-label="Who the plans are for"
            style={
              { "--ps-i": index, "--ps-n": AUDIENCES.length } as CSSProperties
            }
            onKeyDown={onKey}
          >
            <span className="ps-thumb" aria-hidden="true" />
            {AUDIENCES.map(({ id, label, Icon }, i) => (
              <button
                key={id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`pr-tab-${id}`}
                aria-selected={tab === id}
                aria-controls="pr-plans-panel"
                tabIndex={tab === id ? 0 : -1}
                className={tab === id ? "is-on" : undefined}
                onClick={() => setTab(id)}
              >
                <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          <PlanTable key={tab} table={TABLES[tab]} tabId={`pr-tab-${tab}`} />
          {college ? null : <OneMatch />}

          {/* The small print, in the same order on both tabs: how hours
              work, then extras, then price or contact. */}
          <p className="pr-terms">
            <span>
              A singles match is about {HOURS_PER_MATCH} hours of video. Longer
              matches use more.
            </span>
            {college ? (
              <>
                <span>
                  Hours last until the end of your season. Extra verified hours
                  are {usd(EXTRA_HOUR_PRICE)} an hour, about{" "}
                  {usd(EXTRA_MATCH_PRICE)} a match.
                </span>
                <span>
                  Coaching men’s and women’s teams? Ask about{" "}
                  <a href="/contact#write">multi-team pricing</a>.
                </span>
                <span>{FASTER_TURNAROUND_LINE}</span>
                <span>
                  Rather write? <a href="/contact#write">Send us a message</a>{" "}
                  and we’ll reply with a quote.
                </span>
              </>
            ) : (
              <>
                <span>
                  Up to {PLAYER_MONTHLY_HOURS_CAP} hours of video a month in
                  all. Extra hours: {usd(PLAYER_EXTRA_HOUR_PRICE)} an hour, or{" "}
                  {usd(PLAYER_VERIFIED_EXTRA_HOUR_PRICE)} verified.
                </span>
                <span>
                  Monthly hours don’t carry over; extra hours last{" "}
                  {EXTRA_HOURS_VALID_MONTHS} months.
                </span>
                <span>
                  One verified match without a plan: {usd(SINGLE_MATCH_PRICE)}{" "}
                  for up to {SINGLE_MATCH_HOURS} hours of video, then{" "}
                  {usd(PLAYER_VERIFIED_EXTRA_HOUR_PRICE)} an hour.
                </span>
                <span>{FOUNDING_PRICE_LINE}</span>
              </>
            )}
          </p>
        </div>
      </section>

      {college ? pay : null}
      {after}
      {college ? closeCollege : closeIndividual}
    </div>
  );
}

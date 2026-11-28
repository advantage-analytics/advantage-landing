"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { ChevronDown, GraduationCap, UserRound } from "lucide-react";
import { ProofHead } from "@/components/perspective/band-parts";
import { BookCallButton } from "@/components/perspective/walkthrough-band";
import { trackEvent } from "@/lib/analytics";
import {
  COLLEGE_PLANS,
  EXTRA_HOUR_PRICE,
  EXTRA_HOURS_VALID_MONTHS,
  EXTRA_MATCH_PRICE,
  FASTER_TURNAROUND_LINE,
  FIRST_MONTH_DISCOUNT_PERCENT,
  FULL_YEAR_SEASON,
  HOURS_PER_MATCH,
  PLAYER_PLANS,
  SECOND_TEAM_DISCOUNT_PERCENT,
  SPRING_SEASON,
  VERIFIED,
  firstMonthPrice,
  playerHeadline,
  signUpHref,
  usd,
  yearlyPerMonth,
  yearlySaving,
} from "@/lib/plans";

/* The plans on /pricing and the one switch the rest of the page follows:
   College programs or Players. The bands after the plans are rendered on the
   server (page.tsx) and passed in; this island only picks which of them show
   and sets `data-audience`, which pricing.css reads to keep the bands' grey
   and white alternating.

   The plans are one comparison table per audience: the plans across the top,
   each headlined in verified matches under its name with the hours quieter
   below, what changes between them down the side, the ways to pay as the
   first rows (spring and full year for colleges; monthly, the first-month
   offer and yearly for players), and the button at the foot of each column.
   Every figure is read from lib/plans; this file only decides the rows. The
   middle plan is the featured column. On a phone the same table is shown as
   a price list (PlanList): every plan's headline price at once, one plan open
   with its rows and button.

   College columns book the 20-minute walkthrough on Cal.com, carrying the
   plan with the booking; player columns sign up in the dashboard. */

type Audience = "college" | "individual";
type Cell = ReactNode | null; // null: "Not included", in the muted ink
type Row = { label: string; hint?: string; cells: readonly Cell[]; big?: boolean };
type Section = { title?: string; rows: readonly Row[] };
// `headline` is the verified-matches line under the name and `line` the
// quieter one under it; `price` is the headline figure, said once more in the
// phone list's closed row.
type Plan = { id: string; name: string; headline: string; line: string; price: { fig: string; per: string }; cta: ReactNode };
// `note` is one muted line across the table, under the rows.
type Table = { plans: readonly Plan[]; sections: readonly Section[]; featured: number; ctaNote: string; note?: string };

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
  const included = P.map(() => "Included");
  return {
    featured,
    ctaNote: "A 20-minute call on Zoom",
    note: FASTER_TURNAROUND_LINE,
    plans: P.map((p, i) => ({
      id: p.id,
      name: p.name,
      headline: `About ${p.spring.matches} verified matches`,
      line: p.covers,
      price: { fig: usd(p.spring.price), per: "spring" },
      cta: (
        <BookCallButton
          className={ctaClass(i, featured)}
          placement="pricing-plan"
          plan={p.id}
          onOpen={() => trackEvent("plan_cta_clicked", { plan: p.id, period: "college" })}
        />
      ),
    })),
    sections: [
      {
        rows: [
          { label: "Spring season", hint: SPRING_SEASON, big: true, cells: P.map((p) => big(usd(p.spring.price))) },
          { label: "Full year", hint: FULL_YEAR_SEASON, cells: P.map((p) => usd(p.fullYear.price)) },
        ],
      },
      {
        title: "What you get",
        rows: [
          {
            label: "Match video, spring",
            cells: P.map((p) => figure(`About ${p.spring.matches} matches`, `${p.spring.hours} hours of video`)),
          },
          {
            label: "Match video, full year",
            cells: P.map((p) => figure(`About ${p.fullYear.matches} matches`, `${p.fullYear.hours} hours of video`)),
          },
          { label: VERIFIED, cells: P.map(() => "Every match") },
          { label: "Team size", cells: P.map((p) => `Up to ${p.rosterCap} people`) },
          { label: "Roster, roles and Team Home", cells: included },
          { label: "Team film and opponent scouting", cells: included },
          { label: "Team digests", cells: included },
          {
            label: "Ask, shared by the team",
            cells: P.map((p) => `${p.askPool.toLocaleString("en-US")} questions a month`),
          },
        ],
      },
    ],
  };
}

function playerTable(): Table {
  const P = PLAYER_PLANS;
  const featured = P.findIndex((p) => p.id === "player");
  const free = (p: (typeof P)[number]) => p.id === "free";
  const included = P.map(() => "Included");
  return {
    featured,
    ctaNote: "Monthly or yearly at sign-up",
    plans: P.map((p, i) => ({
      id: p.id,
      name: p.name,
      headline: playerHeadline(p),
      line: free(p)
        ? "Unlimited SwingVision imports"
        : `${p.hours} hours of match video · every match verified`,
      price: free(p) ? { fig: "$0", per: "free" } : { fig: usd(p.monthly), per: "a month" },
      cta: (
        <a
          className={ctaClass(i, featured)}
          href={signUpHref(p.id)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("plan_cta_clicked", { plan: p.id, period: "individual" })}
        >
          {free(p) ? "Sign up free" : `Choose ${p.name} plan`}
        </a>
      ),
    })),
    sections: [
      {
        rows: [
          {
            label: "Billed monthly",
            big: true,
            cells: P.map((p) => (free(p) ? big("$0") : big(usd(p.monthly), "a month"))),
          },
          {
            label: "Your first month",
            cells: P.map((p) =>
              free(p)
                ? muted("Always free", p.id)
                : figure(
                    usd(firstMonthPrice(p)),
                    `Then ${usd(p.monthly)} a month. New customers, monthly billing.`,
                    `${FIRST_MONTH_DISCOUNT_PERCENT}% off`,
                  ),
            ),
          },
          {
            label: "Billed yearly",
            cells: P.map((p) =>
              free(p)
                ? muted("Nothing to pay", p.id)
                : figure(
                    `${usd(p.yearly)} a year`,
                    `That’s ${usd(yearlyPerMonth(p))} a month, paid once a year.`,
                    `Save ${usd(yearlySaving(p))}`,
                  ),
            ),
          },
        ],
      },
      {
        title: "What you get",
        rows: [
          {
            label: "Match video each month",
            cells: P.map((p) =>
              free(p) ? muted("None. Add hours any time", p.id) : figure(`About ${p.matches} matches`, `${p.hours} hours of video`),
            ),
          },
          { label: "SwingVision imports", cells: P.map(() => "Unlimited") },
          { label: "Stats, court charts and film", cells: included },
          { label: "Fix any point yourself", cells: included },
          { label: "Share a match by link", cells: included },
          { label: VERIFIED, cells: P.map((p) => (p.verified ? "Every match" : null)) },
          {
            label: "Ask, in Advantage or your AI app",
            cells: P.map((p) => (p.ask === null ? "Unlimited" : `${p.ask} questions a month`)),
          },
        ],
      },
    ],
  };
}

// Built once: they read only module constants.
const TABLES: Record<Audience, Table> = { college: collegeTable(), individual: playerTable() };

function PlanTable({ table, tabId }: { table: Table; tabId: string }) {
  const cols = table.plans.length;
  const tint = (i: number) => (i === table.featured ? "is-featured" : undefined);
  return (
    <div className="pr-plans" id="pr-plans-panel" role="tabpanel" aria-labelledby={tabId}>
      <PlanList table={table} />
      <div className="mock-frame pr-table-wrap" tabIndex={0}>
        <table className="pr-table">
          <thead>
            <tr>
              <td className="pr-corner" />
              {table.plans.map((p, i) => (
                <th scope="col" className={tint(i)} key={p.id}>
                  <span className="pr-name">{p.name}</span>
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
            {table.note ? (
              <tr className="pr-note">
                <td colSpan={cols + 1}>{table.note}</td>
              </tr>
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
                <span className="pr-name">{p.name}</span>
                <span className="pr-line">{p.headline}</span>
              </span>
              <span className="pr-item-price">
                <span className="pr-item-fig">{p.price.fig}</span>
                <span className="pr-per">{p.price.per}</span>
              </span>
              <ChevronDown className="pr-item-chev" size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <div className="pr-item-body" id={id} hidden={!isOpen}>
              <p className="pr-item-line">{p.line}</p>
              {table.sections.map((sec, si) => (
                <Fragment key={si}>
                  {sec.title ? <p className="pr-item-sec">{sec.title}</p> : null}
                  <dl className="pr-item-rows">
                    {sec.rows
                      .filter((r) => !r.big)
                      .map((r) => (
                        <div key={r.label}>
                          <dt>{r.label}</dt>
                          <dd>{r.cells[i] === null ? muted("Not included") : r.cells[i]}</dd>
                        </div>
                      ))}
                  </dl>
                </Fragment>
              ))}
              {table.note ? <p className="pr-item-note">{table.note}</p> : null}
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

const AUDIENCES: readonly { id: Audience; label: string; Icon: typeof GraduationCap }[] = [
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
    const next = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : step ? (index + step + n) % n : -1;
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
            title={college ? "Priced by the season." : "Priced by the month."}
            tail="Charged in hours of video."
            aside={
              college
                ? `Spring runs ${SPRING_SEASON}, a full year ${FULL_YEAR_SEASON}. Clubs and high schools choose these plans too.`
                : "Each plan is for one player, signed up by the player or by the coach who works with them. Choose monthly or yearly when you sign up."
            }
          />

          <div
            className="ps-tabs pr-switch"
            role="tablist"
            aria-label="Who the plans are for"
            style={{ "--ps-i": index, "--ps-n": AUDIENCES.length } as CSSProperties}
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

          <PlanTable
            key={tab}
            table={TABLES[tab]}
            tabId={`pr-tab-${tab}`}
          />

          <p className="pr-terms">
            <span>
              Extra hours are {usd(EXTRA_HOUR_PRICE)} an hour (about {usd(EXTRA_MATCH_PRICE)} per extra match)
              {college ? "." : ", on any plan."}
            </span>
            <span>A singles match is about {HOURS_PER_MATCH} hours of video. Longer matches use more.</span>
            {college ? (
              <>
                <span>Hours last until the end of your season.</span>
                <span>A second team at the same school is {SECOND_TEAM_DISCOUNT_PERCENT}% off.</span>
                <span>
                  Rather write? <a href="/contact#write">Send us a message</a> and we reply with a quote.
                </span>
              </>
            ) : (
              <>
                <span>Monthly hours don’t carry over. Extra hours last {EXTRA_HOURS_VALID_MONTHS} months.</span>
                <span>One player per plan.</span>
                <span>Share any match with your coach by link.</span>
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

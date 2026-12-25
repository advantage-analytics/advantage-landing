import type { ReactNode } from "react";
import { Film, Link2, MessageSquare, Scissors, Smartphone } from "lucide-react";
import { PageFrame, PageHero } from "@/components/perspective/page-frame";
import { ProofHead } from "@/components/perspective/band-parts";
import { FinalBand } from "@/components/perspective/final-band";
import { Faq } from "@/components/perspective/faq";
import { FreeMatchLink } from "@/components/perspective/cta-links";
import { BookCallButton } from "@/components/perspective/walkthrough-band";
import { VerifiedCheck } from "@/components/perspective/verified";
import { pageMetadata } from "@/lib/metadata";
import { PRICING_QA } from "@/lib/plan-faq";
import {
  COLLEGE_PAYMENT_METHODS,
  COLLEGE_PLANS,
  ENTRY_PLAYER_PLAN,
  FREE_LINE,
  MAX_INSTALLMENTS,
  PRICE_LOCK_MONTHS,
  VERIFIED,
  usd,
} from "@/lib/plans";
import { PricingBody } from "./pricing-plans";
import "./pricing.css";

const title = "Pricing: Advantage tennis analytics plans";
const description = `Plans for college programs from ${usd(COLLEGE_PLANS[0].spring.price)} a spring season, and for players from ${usd(ENTRY_PLAYER_PLAN.monthly)} a month. College plans include ${VERIFIED} on every match.`;

export const metadata = pageMetadata({ title, description, path: "/pricing" });


/* /pricing. The mesh masthead, then the plans for the chosen audience (college
   programs or players), how colleges pay, what every plan
   returns, the questions and the navy close. Every figure comes from
   lib/plans. The bands are rendered here; PricingBody (pricing-plans.tsx)
   holds the switch and the table and picks which bands show. */

// How a college pays, in the order it happens.
const PAY: readonly { t: string; p: string }[] = [
  {
    t: "Call or quote",
    p: "Book a 20-minute call, or write to us with your teams and season. We send a quote for the plan that fits.",
  },
  { t: "Invoice", p: `We invoice the school. Pay by ${COLLEGE_PAYMENT_METHODS}.` },
  { t: "Installments", p: `Pay at once or in up to ${MAX_INSTALLMENTS} installments.` },
  {
    t: "Second team",
    p: `Coaching both teams? Ask us for multi-team pricing. Prices are locked for ${PRICE_LOCK_MONTHS} months.`,
  },
];

const INCLUDED: readonly { icon: ReactNode; t: string; p: string }[] = [
  {
    icon: <VerifiedCheck size={22} />,
    t: VERIFIED,
    p: "A person checks every point: who won it and how it ended. On every college and Player Verified match, or any match you have verified.",
  },
  { icon: <Film size={20} strokeWidth={1.5} />, t: "Stats linked to film", p: "Every stat opens the clip it came from." },
  {
    icon: <Scissors size={20} strokeWidth={1.5} />,
    t: "Condensed film",
    p: "Changeovers and the time between points are cut out, so you watch only the tennis.",
  },
  {
    icon: <Link2 size={20} strokeWidth={1.5} />,
    t: "Share with your coach",
    p: "Send any match to your coach by link.",
  },
  {
    icon: <MessageSquare size={20} strokeWidth={1.5} />,
    t: "Ask, in your AI app",
    p: "Question your matches in plain English, in Advantage or in the AI app you already use.",
  },
  {
    icon: <Smartphone size={20} strokeWidth={1.5} />,
    t: "The film you already have",
    p: "A phone, a GoPro or court cameras like PlaySight. No hardware to buy.",
  },
];

const payBand = (
  <section className="band alt heads-centered" id="paying">
    <div className="wrap">
      <ProofHead eyebrow="For colleges" title="How colleges pay." tail="The way your athletic department already buys." />
      <ol className="sub-panel pr-pay reveal">
        {PAY.map((x, i) => (
          <li key={x.t}>
            <span className="n">{String(i + 1).padStart(2, "0")}</span>
            <h3>{x.t}</h3>
            <p>{x.p}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

// Grey then white for colleges; pricing.css swaps the two for players, where the college band above them is hidden.
const afterBands = (
  <>
    <section className="band heads-centered" id="included">
      <div className="wrap">
        <ProofHead
          eyebrow="Every plan"
          title="What comes back"
          tail="from every match."
        />
        <div className="sub-panel pr-included reveal">
          {INCLUDED.map((x) => (
            <div key={x.t}>
              <span className="pr-inc-icon" aria-hidden="true">
                {x.icon}
              </span>
              <h3>{x.t}</h3>
              <p>{x.p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
    <Faq
      qa={PRICING_QA}
      id="questions"
      className="band alt heads-centered"
      eyebrow="Questions"
      title="Straight answers."
    />
  </>
);

const closeCollege = (
  <FinalBand
    eyebrow="Your season"
    title="Talk through your season."
    actions={
      <>
        <BookCallButton className="hbtn hbtn-white" placement="pricing-final" />
        <FreeMatchLink className="hbtn hbtn-glass" placement="pricing-final" />
      </>
    }
    note="A 20-minute call on Zoom."
  />
);

const closeIndividual = (
  <FinalBand
    title="Start with the match you already filmed."
    placement="pricing-final"
    note={FREE_LINE}
  />
);

export default function Page() {
  return (
    <PageFrame
      hero={
        <PageHero
          eyebrow="Pricing"
          title={
            <>
              Plans sized to the matches <br className="pv-br" />
              you play.
            </>
          }
          sub="Every match comes back charted point by point. Add a reviewer to any match you want checked. No hardware to buy."
          actions={
            <>
              <a className="hbtn hbtn-white" href="#plans">
                See the plans
              </a>
              <a className="hbtn hbtn-glass" href="#questions">
                Common questions
              </a>
            </>
          }
          foot={FREE_LINE}
        />
      }
    >
      <PricingBody pay={payBand} after={afterBands} closeCollege={closeCollege} closeIndividual={closeIndividual} />
    </PageFrame>
  );
}

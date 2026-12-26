import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { projects, type Slug } from "@/data/portfolio";
import { AsuaaqDemo } from "./AsuaaqDemo";
import { CompanionStage } from "./CompanionStage";
import { LinkleDemo } from "./LinkleDemo";

export function PhoneMorph({ slug, children }: { slug: Slug; children: ReactNode }) {
  return <ViewTransition name={`phone-${slug}`} share="phone-morph" default="none">{children}</ViewTransition>;
}

function Takeaways({ slug, className = "" }: { slug: Slug; className?: string }) {
  return (
    <dl className={`grid gap-x-10 gap-y-4 ${className}`}>
      {projects[slug].takeaways.map((t) => (
        <div key={t.label} className="border-t-2 border-current/25 pt-4 max-sm:grid max-sm:grid-cols-[7rem_1fr] max-sm:gap-3">
          <dt className="font-semibold">{t.label}</dt>
          <dd className="opacity-85 sm:mt-1 sm:text-lg">{t.text}</dd>
        </div>
      ))}
    </dl>
  );
}

const invitations: Record<Slug, string> = { linkle: "See how Linkle was built", asuaaq: "See what I did on Asuaaq", hydrapet: "See how HydraPet was built" };

function CaseLink({ slug, className = "" }: { slug: Slug; className?: string }) {
  return (
    <Link href={`/work/${slug}`} className={`btn group ${className}`}>
      {invitations[slug]}
      <ArrowRight aria-hidden size={20} className="transition-transform duration-300 group-hover:translate-x-1" />
    </Link>
  );
}

export function Work() {
  const { linkle, asuaaq, hydrapet } = projects;
  return (
    <section id="work" aria-labelledby="work-title" className="bg-white">
      <div className="wrap grid items-end gap-6 pb-[clamp(2.5rem,5vw,4.5rem)] pt-[clamp(4.5rem,8.5vw,8.5rem)] lg:grid-cols-[1.7fr_1fr]">
        <h2 id="work-title" className="display text-title">Don&rsquo;t read about them. Use them.</h2>
        <p className="max-w-md text-lead text-ink-soft lg:pb-2">Tap, switch and pour. One of these is live on the App Store. Two I built on my own.</p>
      </div>

      <article aria-labelledby="linkle-title" className="overflow-clip bg-[#0c0812] text-white">
        <div className="wrap section-pad">
          <LinkleDemo>
            <h3 id="linkle-title" className="display rise text-title text-[#ff7ac9]">{linkle.name}</h3>
            <p className="mt-6 text-2xl font-semibold">{linkle.line}</p>
            <p className="mt-3 max-w-xl text-lg text-white/80">{linkle.summary}</p>
            <CaseLink slug="linkle" className="mt-8 bg-white text-ink max-lg:hidden hover:bg-[#ff7ac9]" />
          </LinkleDemo>
          <Takeaways slug="linkle" className="mt-14 sm:grid-cols-3 lg:mt-20" />
          <CaseLink slug="linkle" className="mt-10 bg-white text-ink lg:hidden" />
        </div>
      </article>

      <article aria-labelledby="asuaaq-title" className="overflow-clip bg-white text-[#2a1210]">
        <div className="wrap section-pad grid grid-cols-[minmax(0,1fr)] gap-x-24 gap-y-10 lg:grid-cols-[1fr_1.35fr]">
          <div className="lg:col-start-2 lg:self-end">
            <h3 id="asuaaq-title" className="display rise text-title text-[#c4382e]">{asuaaq.name}</h3>
            <p className="mt-6 text-2xl font-semibold">{asuaaq.line}</p>
            <p className="mt-3 max-w-xl text-lg text-[#6b4a46]">{asuaaq.summary}</p>
          </div>
          <div className="self-center lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <PhoneMorph slug="asuaaq"><div><AsuaaqDemo /></div></PhoneMorph>
          </div>
          <div className="lg:col-start-2 lg:self-start">
            <Takeaways slug="asuaaq" className="sm:grid-cols-3" />
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <CaseLink slug="asuaaq" className="bg-[#c4382e] text-white hover:bg-[#2a1210]" />
              <a href={asuaaq.appStore} target="_blank" rel="noopener" className="transition-opacity hover:opacity-80">
                <Image src="/brand/appstore-badge.svg" alt="Download Asuaaq on the App Store (opens in a new tab)" width={168} height={56} className="h-14 w-auto" />
              </a>
            </div>
          </div>
        </div>
      </article>

      <CompanionStage title={<h3 id="hydrapet-title" className="display rise text-title">{hydrapet.name}</h3>} summary={hydrapet.summary}>
        <Takeaways slug="hydrapet" className="sm:grid-cols-3" />
        <CaseLink slug="hydrapet" className="mt-9 bg-[#143245] text-white hover:bg-[#1b6ca8]" />
      </CompanionStage>
    </section>
  );
}

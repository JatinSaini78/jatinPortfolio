import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowDownToLine, ArrowRight, ArrowUpRight } from "lucide-react";
import { about, experience, games, profile } from "@/data/portfolio";
import { CamelNote } from "@/components/CamelNote";
import { ContactPoster } from "@/components/ContactPoster";
import { CopyEmail } from "@/components/CopyEmail";
import { GameVideo } from "@/components/GameVideo";
import { HeroPhone } from "@/components/HeroPhone";
import { HeroScene } from "@/components/HeroScene";
import { MessageForm } from "@/components/MessageForm";
import { Months } from "@/components/Months";
import { OpenToggle } from "@/components/OpenToggle";
import { ReachArcs } from "@/components/ReachArcs";
import { SkillLayers } from "@/components/SkillLayers";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <div data-page="home">
      <Hero />
      <Work />
      <About />
      <Experience />
      <Expertise />
      <Beyond />
      <Contact />
    </div>
  );
}

function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-clip bg-brand text-on-brand">
      <ReachArcs />
      <HeroScene>
      <div className="wrap relative grid min-h-svh content-center gap-10 pb-16 pt-12 md:pt-28 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-6 lg:pb-12 lg:pt-24">
        <div className="relative z-10">
          <p className="text-lead font-semibold">{profile.name}, {profile.role}</p>
          <h1 id="hero-title" data-letters className="display mt-5 text-hero-lg lg:-mr-56 lg:text-hero">
            {profile.headline.map((line) => <span key={line} className="block">{line} </span>)}
          </h1>
          <p className="mt-7 max-w-xl text-lead">{profile.pitch}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#work" className="btn btn-ink">Try the apps <ArrowDown aria-hidden size={20} /></a>
            <a href={profile.resume} download className="btn btn-line">Resume <ArrowDownToLine aria-hidden size={20} /></a>
            <a href="#contact" className="link tap hidden items-center px-3 font-semibold sm:inline-flex">Get in touch</a>
          </div>
          <div className="mt-8"><OpenToggle note={profile.standing} /></div>
        </div>
        <HeroPhone title={profile.name} lines={[profile.role, "Swift, SwiftUI, UIKit"]} caption="Pour the camel a drink. It runs on the rules from my app, HydraPet." />
      </div>
      </HeroScene>
    </section>
  );
}

function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="bg-mist">
      <div className="wrap section-pad grid gap-x-20 gap-y-12 lg:grid-cols-[auto_minmax(0,1fr)] xl:gap-x-32">
        <div className="max-lg:order-2 max-lg:mx-auto"><div className="lg:sticky lg:top-24"><ContactPoster /></div></div>
        <div className="contents lg:block">
          <div className="max-lg:order-1">
            <h2 id="about-title" className="display rise text-section">{about.title}</h2>
            <div className="mt-8 grid max-w-2xl gap-5 text-lead">
              {about.intro.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
          <dl className="grid gap-x-12 gap-y-8 max-lg:order-3 sm:grid-cols-2 lg:mt-14">
            {about.principles.map((p) => (
              <div key={p.title} className="border-t-2 border-ink/15 pt-4">
                <dt className="text-2xl font-semibold">{p.title}</dt>
                <dd className="mt-2 text-lg text-ink-soft">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** Months from July 2025, when the internship began, through the month this was built. Newest first, like the jobs below. */
const today = new Date();
const monthCount = (today.getFullYear() - 2025) * 12 + today.getMonth() - 6 + 1;
const INTERN_MONTHS = 2;
const months = Array.from({ length: monthCount }, (_, i) => ({
  letter: new Date(today.getFullYear(), today.getMonth() - i, 1).toLocaleString("en", { month: "narrow" }),
  now: i < monthCount - INTERN_MONTHS,
}));

function Experience() {
  const [current, ...earlier] = experience;
  return (
    <section id="experience" aria-labelledby="experience-title" className="bg-white">
      <div className="wrap section-pad">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <h2 id="experience-title" className="display rise max-w-4xl text-section">A year and a half, month by month.</h2>
          <a href={profile.resume} download className="btn btn-line">The one-page resume <ArrowDownToLine aria-hidden size={20} /></a>
        </div>

        <div className="mt-12 lg:mt-16">
          <Months months={months} />
          <p className="mt-6 flex justify-between gap-4 font-medium text-ink-soft">
            <span>Now, {monthCount - INTERN_MONTHS} months in</span><span className="text-right">Internship, {INTERN_MONTHS} months</span>
          </p>
        </div>

        <div className="mt-12 grid gap-x-20 gap-y-14 lg:grid-cols-[1.35fr_1fr]">
          <Job job={current} chip="bg-brand" />
          <div className="grid content-start gap-14">
            {earlier.map((job) => <Job key={job.company} job={job} chip={job.logo ? "bg-ink" : undefined} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

function Job({ job, chip }: { job: (typeof experience)[number]; chip?: string }) {
  return (
    <article>
      <p className="flex items-center gap-3 text-lg font-semibold">
        {chip && <span aria-hidden className={`h-5 w-3 rounded-sm ${chip}`} />}
        <span><time>{job.from}</time>{job.to && <> to {job.to.toLowerCase() === "now" ? "now" : job.to}</>}</span>
      </p>
      <div className="mt-5 flex items-center gap-4">
        {job.logo && <Image src={job.logo} alt="" width={56} height={56} className="h-14 w-14 rounded-2xl ring-1 ring-rule" />}
        <div>
          <h3 className="text-2xl font-semibold leading-tight">{job.role}</h3>
          <p className="text-lg text-ink-soft">{job.company}, {job.kind.toLowerCase()}</p>
        </div>
      </div>
      <p className="mt-5 max-w-2xl text-lead font-medium">{job.summary}</p>
      {job.points.length > 0 && (
        <ul className="mt-5 max-w-2xl divide-y divide-rule border-t border-rule text-lg text-ink-soft">
          {job.points.map((p) => <li key={p} className="py-3">{p}</li>)}
        </ul>
      )}
      {job.link && <Link href={job.link.href} className="link tap mt-3 inline-flex items-center gap-2 font-semibold">{job.link.label} <ArrowRight aria-hidden size={18} /></Link>}
    </article>
  );
}

function Expertise() {
  return (
    <section id="expertise" aria-labelledby="expertise-title" className="bg-ink text-white [overflow-x:clip]">
      <div className="wrap section-pad">
        <div className="grid items-end gap-6 lg:grid-cols-[1.7fr_1fr]">
          <h2 id="expertise-title" className="display rise text-section">What I can take off your plate.</h2>
          <p className="max-w-md text-lead text-white/80 lg:pb-1">Each skill comes with the place I used it.</p>
        </div>
        <SkillLayers />
      </div>
    </section>
  );
}

function Beyond() {
  return (
    <section id="games" aria-labelledby="beyond-title" className="overflow-clip bg-white">
      <div className="wrap section-pad grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:grid-rows-[1fr_auto_auto] xl:gap-x-16">
        <div>
          <h2 id="beyond-title" className="display rise text-section lg:text-[clamp(3rem,4.9vw,5.2rem)]">After hours, I&nbsp;build games.</h2>
          <p className="mt-6 max-w-md text-lead text-ink-soft">Free-time games, built to get better at physics, haptics and feel.</p>
        </div>
        {/* A swipe rail on phones. On wide screens the words join the heading's column, beside both games. */}
        <ul role="list" className="-mx-[clamp(1.25rem,4.5vw,4.5rem)] flex snap-x snap-proximity gap-8 overflow-x-auto px-[clamp(1.25rem,4.5vw,4.5rem)] pb-4 pt-8 [scrollbar-width:none] sm:gap-12 lg:contents">
          {games.map((game, i) => (
            <li key={game.name} className="w-[min(18rem,70vw)] flex-none snap-center lg:contents">
              <div className={`lg:row-span-3 lg:row-start-1 lg:self-center ${i ? "lg:col-start-3 lg:translate-y-10" : "lg:col-start-2 lg:-translate-y-4"}`}>
                <GameVideo name={game.name} video={game.video} poster={game.poster} lean={i ? -0.5 : 0.5} />
              </div>
              <div className={`max-lg:mt-8 lg:col-start-1 lg:max-w-lg lg:border-t-2 lg:border-ink/15 lg:pt-6 ${i ? "lg:row-start-3" : "lg:row-start-2"}`}>
                <h3 className="display text-3xl">{game.name}</h3>
                <p className="mt-3 text-xl font-semibold">{game.line}</p>
                <p className="mt-2 text-ink-soft">{game.body}</p>
                <p className="mt-3 font-medium">{game.tech}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-clip bg-brand text-on-brand">
      <ReachArcs corner="left" />
      <HeroScene>
      <div className="wrap section-pad above-tabs relative">
        <h2 id="contact-title" data-letters className="display text-hero">Your app, in good hands.</h2>
        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <p className="max-w-md text-lead">Hiring an iOS developer? Tell me about the app, the team, or the bug nobody wants to touch.</p>
            <a href={`mailto:${profile.email}`} className="link mt-10 inline-block break-all text-[clamp(1.6rem,3.2vw,2.75rem)] font-semibold leading-tight">{profile.email}</a>
            <div className="mt-6 flex flex-wrap gap-3">
              <CopyEmail />
              <a href={profile.resume} download className="btn btn-ink">Resume <ArrowDownToLine aria-hidden size={20} /></a>
            </div>
            <ul className="mt-10 grid gap-1 text-lg font-semibold">
              <li><a href={profile.linkedin} target="_blank" rel="noopener" className="link tap inline-flex items-center gap-1">LinkedIn <ArrowUpRight aria-hidden size={18} /><span className="sr-only">(opens in a new tab)</span></a></li>
              {profile.github && <li><a href={profile.github} target="_blank" rel="noopener" className="link tap inline-flex items-center gap-1">GitHub <ArrowUpRight aria-hidden size={18} /><span className="sr-only">(opens in a new tab)</span></a></li>}
              <li><a href={`tel:${profile.phone.replaceAll(" ", "")}`} className="link tap inline-flex items-center">{profile.phone}</a></li>
            </ul>
          </div>
          <MessageForm />
        </div>
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t-2 border-current/30 pt-6 font-medium">
          <p>© {new Date().getFullYear()} {profile.name}</p>
          <CamelNote />
        </footer>
      </div>
      </HeroScene>
    </section>
  );
}

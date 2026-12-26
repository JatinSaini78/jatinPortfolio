import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { profile, projectOrder, projects, type Slug } from "@/data/portfolio";
import { CopyEmail } from "@/components/CopyEmail";
import { Deck } from "@/components/Deck";
import { FillProof } from "@/components/FillProof";
import { Gallery } from "@/components/Gallery";
import { MirrorProof } from "@/components/MirrorProof";
import { OutboxProof } from "@/components/OutboxProof";
import { TakeApart } from "@/components/TakeApart";
import { PhoneMorph } from "@/components/Work";
import type { Finish } from "@/three/phone";

/** Each case study borrows its colours from the app itself. */
const themes: Record<Slug, { bg: string; fg: string; accent: string; panel: string }> = {
  linkle: { bg: "#0c0812", fg: "#ffffff", accent: "#ff7ac9", panel: "#1c1528" },
  asuaaq: { bg: "#ffffff", fg: "#2a1210", accent: "#c4382e", panel: "#fbeeec" },
  hydrapet: { bg: "#f6e6c8", fg: "#143245", accent: "#1b5f93", panel: "#fffaf0" },
};
const finishes: Record<Slug, Finish> = { linkle: "ink", asuaaq: "silver", hydrapet: "orange" };
/** The one hard problem in each app that's better tried than described. */
const proofs: Record<Slug, { problem: number; Proof: () => ReactNode }> = {
  linkle: { problem: 1, Proof: OutboxProof },
  asuaaq: { problem: 1, Proof: MirrorProof },
  hydrapet: { problem: 0, Proof: FillProof },
};

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => (projectOrder as string[]).includes(slug) ? projects[slug as Slug] : undefined;

export const dynamicParams = false;
export const generateStaticParams = () => projectOrder.map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = find((await params).slug);
  if (!project) return {};
  const title = `${project.name}, an iOS case study`;
  const image = { url: `/og/${project.slug}.jpg`, width: 1200, height: 630, alt: `${project.name}: ${project.line}` };
  return {
    title,
    description: `${project.line} ${project.summary}`,
    openGraph: { title, description: project.line, type: "article", siteName: profile.name, url: `/work/${project.slug}`, images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  return { themeColor: themes[(await params).slug as Slug]?.bg, viewportFit: "cover" };
}

/** Sets the figures between asterisks large, in the app's own colour. */
function Scale({ text }: { text: string }) {
  return (
    <p className="mt-14 max-w-4xl text-[clamp(1.5rem,2.7vw,2.5rem)] font-semibold leading-[1.35]">
      {text.split("*").map((part, i) => i % 2 ? <b key={i} className="display text-[1.55em] text-(--accent)">{part}</b> : part)}
    </p>
  );
}

function Chapter({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="wrap grid gap-8 py-14 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:py-20">
      <h2 id={`${id}-title`} className="display top-28 self-start text-heading text-(--accent) lg:sticky">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default async function CaseStudy({ params }: Props) {
  const project = find((await params).slug);
  if (!project) notFound();
  const { slug, chapters } = project;
  const { problem: provenProblem, Proof } = proofs[slug];
  const [front, ...behind] = project.opener.map((id) => project.screens.find((s) => s.id === id)!);
  const theme = themes[slug];
  const next = projects[projectOrder[(projectOrder.indexOf(slug) + 1) % projectOrder.length]];
  const style = { "--bg": theme.bg, "--fg": theme.fg, "--accent": theme.accent, "--panel": theme.panel } as CSSProperties;

  return (
    <article data-page={slug} style={style} className="bg-(--bg) text-(--fg)">
      <header className="overflow-clip"><div className="wrap grid items-center gap-12 pb-12 pt-8 md:pt-28 lg:min-h-svh lg:grid-cols-[1.35fr_1fr] lg:pb-20">
        <div>
          <Link href="/#work" className="link tap inline-flex items-center gap-2 font-semibold"><ArrowLeft aria-hidden size={18} /> All work</Link>
          <h1 className="display mt-6 text-[clamp(3.1rem,11vw,11rem)] text-(--accent)">{project.name}</h1>
          <p className="mt-6 max-w-2xl text-[clamp(1.5rem,2.6vw,2.4rem)] font-semibold leading-tight">{project.line}</p>
          <dl className="mt-9 grid max-w-3xl gap-x-6 gap-y-3 sm:mt-12 sm:grid-cols-3">
            {project.meta.map((m) => (
              <div key={m.label} className="border-t-2 border-current/25 pt-3 max-sm:grid max-sm:grid-cols-[6rem_1fr] max-sm:gap-3">
                <dt className="opacity-75">{m.label}</dt>
                <dd className="font-semibold leading-snug sm:mt-1 sm:text-lg">{m.value}</dd>
              </div>
            ))}
          </dl>
          {project.appStore && (
            <a href={project.appStore} target="_blank" rel="noopener" className="mt-10 inline-block transition-opacity hover:opacity-80">
              <Image src="/brand/appstore-badge.svg" alt="Download on the App Store (opens in a new tab)" width={168} height={56} className="h-14 w-auto" />
            </a>
          )}
        </div>
        <PhoneMorph slug={slug}><div className="w-fit"><Deck front={front} behind={behind} finish={finishes[slug]} /></div></PhoneMorph>
      </div></header>

      <Chapter id="brief" title={chapters.brief}>
        <div className="grid max-w-3xl gap-5 text-lead">{project.brief.map((p) => <p key={p}>{p}</p>)}</div>
        {project.scale && <Scale text={project.scale} />}
      </Chapter>

      {slug === "linkle" && <section aria-label="A screen taken apart" className="wrap overflow-x-clip pb-14 lg:pb-20"><TakeApart screen={front} /></section>}

      <section aria-label={`${project.name} screens`} className="py-10"><Gallery screens={project.screens} name={project.name} note={project.screensNote} /></section>

      {project.architecture && (
        <Chapter id="architecture" title={chapters.architecture!}>
          <p className="max-w-3xl text-lead">{project.architecture.intro}</p>
          {/* One stack, not a pile of cards: each arrow is the only call a layer may make. */}
          <ol className="mt-10 max-w-4xl divide-y-2 divide-(--bg) overflow-clip rounded-3xl bg-(--panel)">
            {project.architecture.layers.map((layer, i) => (
              <li key={layer.name} className="relative grid gap-x-8 gap-y-1 p-6 sm:grid-cols-[8rem_1fr] sm:px-8 sm:py-7">
                <span className="text-lg opacity-75">{layer.name}</span>
                <span className="max-sm:pr-10"><b className="text-xl font-semibold">{layer.tech}</b><span className="mt-1 block text-lg opacity-80">{layer.note}</span></span>
                {i > 0 && <span aria-hidden className="absolute -top-5 right-6 grid h-10 w-10 place-items-center rounded-full bg-(--bg) text-(--accent) sm:right-8"><ArrowDown size={20} strokeWidth={2.5} /></span>}
              </li>
            ))}
          </ol>
          {project.architecture.after && (
            <div className="mt-10 grid max-w-3xl gap-5 text-lead">{project.architecture.after.map((p) => <p key={p}>{p}</p>)}</div>
          )}
        </Chapter>
      )}

      <Chapter id="problems" title={chapters.problems}>
        <div className="grid gap-14">
          {project.problems.map((p, i) => (
            <div key={p.title}>
              <h3 className="text-[clamp(1.5rem,2.6vw,2.4rem)] font-semibold leading-tight">{p.title}</h3>
              <p className="mt-3 max-w-3xl text-lead opacity-85">{p.body}</p>
              {i === provenProblem && <Proof />}
            </div>
          ))}
        </div>
      </Chapter>

      {project.decisions && (
        <Chapter id="decisions" title={chapters.decisions!}>
          <p className="max-w-3xl text-lead">{project.decisions.intro}</p>
          <table className="mt-10 block w-full text-left text-lg md:table">
            <caption className="sr-only">Where the source documents disagreed, and what the app does</caption>
            <thead className="sr-only md:not-sr-only md:table-header-group"><tr>{project.decisions.columns.map((c) => <th key={c} scope="col" className="pb-3 pr-6 font-medium opacity-75">{c}</th>)}</tr></thead>
            <tbody className="block md:table-row-group">
              {project.decisions.rows.map(([topic, ...cells]) => (
                <tr key={topic} className="block border-t-2 border-current/15 py-5 align-top md:table-row">
                  <th scope="row" className="block text-xl font-semibold md:table-cell md:py-5 md:pr-6 md:text-lg">{topic}</th>
                  {cells.map((cell, i) => (
                    <td key={cell} className={`mt-2 block md:table-cell md:py-5 md:pr-6 ${i === cells.length - 1 ? "font-semibold text-(--accent)" : "opacity-80"}`}>
                      <span aria-hidden className="md:hidden">{project.decisions!.columns[i + 1]}: </span>{cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {project.decisions.after && <p className="mt-10 max-w-3xl text-lead">{project.decisions.after}</p>}
        </Chapter>
      )}

      <Chapter id="details" title={chapters.details}>
        {project.details && (
          <div className="mb-14 grid gap-10 md:grid-cols-3">
            {project.details.map((d) => (
              <div key={d.title}>
                <h3 className="text-xl font-semibold">{d.title}</h3>
                <ul className="mt-3 divide-y divide-current/15 border-t border-current/15 text-lg opacity-85">{d.items.map((item) => <li key={item} className="py-3">{item}</li>)}</ul>
              </div>
            ))}
          </div>
        )}
        <p className="max-w-3xl text-[clamp(1.4rem,2.6vw,2.2rem)] font-semibold leading-snug">{project.stack.join(", ")}.</p>
      </Chapter>

      <footer>
        <Link href={`/work/${next.slug}`} className="group block border-t-2 border-current/15 transition-colors duration-300 hover:bg-(--accent) hover:text-(--bg)">
          <span className="wrap flex flex-wrap items-end justify-between gap-6 py-16 lg:py-24">
            <span><span className="text-lg opacity-80">Next app</span><span className="display mt-2 block text-title">{next.name}</span></span>
            <ArrowRight aria-hidden className="h-16 w-16 transition-transform duration-500 group-hover:translate-x-4 lg:h-28 lg:w-28" strokeWidth={1.5} />
          </span>
        </Link>
        <div className="bg-brand text-on-brand">
          <div className="wrap above-tabs flex flex-wrap items-center justify-between gap-6 pt-10">
            <p className="text-lead font-semibold">Want this kind of work on your app?</p>
            <div className="flex flex-wrap gap-3"><CopyEmail /><a href={profile.resume} download className="btn btn-ink">Download resume</a></div>
          </div>
        </div>
      </footer>
    </article>
  );
}

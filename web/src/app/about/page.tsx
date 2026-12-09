import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "About" };

const TEAM = [
  { n: "Ahmed Abdullah", r: "Team member" },
  { n: "Muhammad Musa", r: "Team member" },
  { n: "Muhammad Mubeen", r: "Team member" },
];
const ADVISORS = [
  { n: "Mughees Ismail", r: "Supervisor" },
  { n: "Dr. Usama", r: "Co-supervisor" },
];

function Card({ n, r, gold = false }: { n: string; r: string; gold?: boolean }) {
  const initials = n.replace("Dr. ", "").split(" ").map((w) => w[0]).slice(0, 2).join("");
  return (
    <li className="panel panel-edge flex items-center gap-4 p-5">
      <span className={`flex h-14 w-14 shrink-0 -skew-x-6 items-center justify-center border font-display text-2xl ${gold ? "border-gold text-gold" : "border-crimson text-crimson-hi"}`} aria-hidden="true">{initials}</span>
      <div><p className="font-display text-2xl leading-none">{n}</p><p className="mt-1 font-cond uppercase tracking-widest text-muted">{r}</p></div>
    </li>
  );
}

export default function About() {
  return (
    <>
      <PageHeader kicker="About" title="Built by players, for players" sub="Tekken Dojo AI is a Final Year Project exploring how match footage can become practical coaching." />
      <Section className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4 text-lg text-bone/90">
          <p>We wanted to answer a simple question: what do strong players actually do in real matches, and how can that help everyone else improve?</p>
          <p>Our pipeline collects professional footage, labels moves clip by clip, and mines the patterns that win rounds. The coaching tools turn those patterns into advice you can practise.</p>
          <h2 className="pt-4 text-3xl">Honest positioning</h2>
          <ul className="space-y-2 text-base text-muted">
            <li>• This is a student project, not a commercial product.</li>
            <li>• This build uses demo data. Real statistics appear when the backend and trained model are connected.</li>
            <li>• Coverage is limited to the characters we have labelled so far. Answers say when the data is insufficient.</li>
            <li>• It is not affiliated with, or endorsed by, Bandai Namco. Character names belong to their owners.</li>
          </ul>
        </div>
        <div>
          <h2 className="text-3xl">Team</h2>
          <ul className="mt-4 space-y-3">{TEAM.map((t) => <Card key={t.n} {...t} />)}</ul>
          <h2 className="mt-8 text-3xl">Supervision</h2>
          <ul className="mt-4 space-y-3">{ADVISORS.map((t) => <Card key={t.n} {...t} gold />)}</ul>
        </div>
      </Section>
    </>
  );
}

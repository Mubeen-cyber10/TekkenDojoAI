"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CharacterSelect, FieldSelect } from "@/components/forms";
import CharacterArt from "@/components/CharacterArt";
import { PageHeader, RequireAuth, Section } from "@/components/ui";
import { getCharacter } from "@/data/characters";
import { signOutDemo, useSession } from "@/lib/auth";

function Account() {
  const { session } = useSession();
  const router = useRouter();
  const [main, setMain] = useState("");
  const [goal, setGoal] = useState("");
  const [saved, setSaved] = useState("");
  const c = getCharacter(main);
  return (
    <>
      <PageHeader kicker="My account" title={`Welcome, ${session?.name ?? "fighter"}`} sub="Your demo profile. Nothing here is stored beyond this browser tab." />
      <Section className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="panel p-6">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 overflow-hidden border border-crimson bg-ink">{c ? <CharacterArt c={c} variant="thumb" /> : <div className="flex h-full items-center justify-center font-display text-3xl text-crimson-hi">{(session?.name ?? "F")[0].toUpperCase()}</div>}</div>
            <div>
              <p className="font-display text-3xl">{session?.name}</p>
              <p className="font-cond uppercase tracking-widest text-muted">{session?.role === "admin" ? "Admin (demo)" : "Player (demo)"}</p>
            </div>
          </div>
          <dl className="mt-6 space-y-2 font-cond">
            <div className="flex justify-between"><dt className="text-muted">Session started</dt><dd>{session ? new Date(session.since).toLocaleTimeString() : "-"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Storage</dt><dd>This tab only</dd></div>
          </dl>
          <button className="btn btn-ghost mt-6 w-full" onClick={() => { signOutDemo(); router.push("/"); }}>Sign out</button>
        </div>
        <form className="panel grid gap-5 p-6" onSubmit={(e) => { e.preventDefault(); setSaved(main || goal ? "Preferences applied for this session (demo, not saved to a server)." : "Choose a main or a goal first."); }}>
          <h2 className="text-3xl">Training preferences</h2>
          <CharacterSelect id="main" label="Main character" value={main} onChange={setMain} />
          <FieldSelect id="goal" label="Current goal" value={goal} onChange={setGoal} options={["Learn punishes", "Improve defence", "Climb ranked", "Prepare for a tournament"]} />
          <button className="btn btn-primary w-fit" type="submit">Save preferences</button>
          {saved && <p role="status" className="text-gold">{saved}</p>}
        </form>
      </Section>
    </>
  );
}
export default function AccountPage() { return <RequireAuth><Account /></RequireAuth>; }

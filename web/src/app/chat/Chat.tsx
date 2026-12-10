"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import FeatureStatus from "@/components/FeatureStatus";
import { DemoBadge } from "@/components/ui";
import { getCharacter } from "@/data/characters";
import { sanitize } from "@/lib/validate";

type Tier = "Pro Player data" | "Character data" | "General knowledge" | "Insufficient data";
interface Msg { id: number; from: "user" | "coach"; text: string; tier?: Tier }

const TIER_STYLE: Record<Tier, string> = {
  "Pro Player data": "border-ember text-ember bg-ember/10",
  "Character data": "border-gold text-gold bg-gold/10",
  "General knowledge": "border-steel text-steel bg-steel/10",
  "Insufficient data": "border-crimson-hi text-[#ff9aa5] bg-crimson/10",
};

const DEMO: Msg[] = [
  { id: 1, from: "coach", tier: "General knowledge", text: "Welcome to the dojo. Ask about a matchup, a move or a habit you want to fix. Every answer shows where its evidence comes from." },
  { id: 2, from: "user", text: "How do I deal with King's chain throws?" },
  { id: 3, from: "coach", tier: "Pro Player data", text: "In the pro matches we reviewed, King players went for chain throws mostly after a blocked mid at close range. Stay out of throw range after blocking, and practise the 1+2 / 2 breaks first." },
  { id: 4, from: "user", text: "What does Law usually do after a blocked string?" },
  { id: 5, from: "coach", tier: "Character data", text: "Law's labelled clips show frequent follow-ups into Dragon Charge pressure. Duck the high enders and punish the somersault on block." },
  { id: 6, from: "user", text: "Best way to counter Yoshimitsu's flash?" },
  { id: 7, from: "coach", tier: "Insufficient data", text: "There aren't enough labelled Yoshimitsu matches yet to answer this reliably. Try again when more footage is processed." },
];
const CHIPS = ["How do I punish Law's somersault?", "What are Xiaoyu's best mids?", "How do I break King's throws?", "Claudio Starburst: when to respect it?"];

export default function Chat() {
  const sp = useSearchParams();
  const focus = getCharacter(sp.get("character") || "");
  const [msgs, setMsgs] = useState<Msg[]>(DEMO);
  const [text, setText] = useState(focus ? `Give me a game plan with ${focus.name}.` : "");
  const [err, setErr] = useState("");
  const [modal, setModal] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const last = useRef(0);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs]);

  const send = (raw: string) => {
    const t = sanitize(raw.trim(), 400);
    if (!t) { setErr("Type a question first."); return; }
    if (t.length < 4) { setErr("Question is too short."); return; }
    if (Date.now() - last.current < 2000) { setErr("Slow down a little. One question every 2 seconds."); return; }
    last.current = Date.now(); setErr("");
    setMsgs((m) => [...m, { id: Date.now(), from: "user", text: t }]);
    setText(""); setModal(true);
  };
  const closeModal = () => {
    setModal(false);
    setMsgs((m) => [...m, { id: Date.now() + 1, from: "coach", tier: "Insufficient data", text: "Live coaching answers arrive when the coaching backend is connected. Your question was received in this demo but not analysed." }]);
  };
  const mic = () => {
    if (listening) return;
    setListening(true); setVoiceNote("");
    setTimeout(() => { setListening(false); setVoiceNote("Voice input is under development. Please type your question for now."); }, 2600);
  };

  return (
    <section className="mx-auto flex min-h-[100svh] max-w-5xl flex-col px-4 pb-8 pt-24 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="slash-tag"><span>Coaching chat</span></span>
          <h1 className="mt-3 text-5xl md:text-6xl">Ask your coach</h1>
        </div>
        <DemoBadge label="Demo conversation" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs" aria-label="Evidence tiers">
        {(Object.keys(TIER_STYLE) as Tier[]).map((t) => <span key={t} className={`border px-2 py-0.5 font-cond font-bold uppercase tracking-widest ${TIER_STYLE[t]}`}>{t}</span>)}
      </div>

      <div className="panel mt-5 flex-1 overflow-y-auto p-4 md:p-6" style={{ maxHeight: "58vh", minHeight: 320 }} role="log" aria-live="polite" aria-label="Conversation" tabIndex={0}>
        <ul className="space-y-4">
          {msgs.map((m) => (
            <motion.li key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] px-4 py-3 md:max-w-[70%] ${m.from === "user" ? "bg-crimson/85 text-white [clip-path:polygon(0_0,100%_0,100%_100%,12px_100%,0_calc(100%-12px))]" : "border border-white/10 bg-ash/70 [clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,0_100%)]"}`}>
                {m.from === "coach" && (
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="font-cond text-xs font-bold uppercase tracking-widest text-steel">Coach</span>
                    {m.tier && <span data-tier={m.tier} className={`border px-1.5 py-px font-cond text-[11px] font-bold uppercase tracking-widest ${TIER_STYLE[m.tier]}`}>{m.tier}</span>}
                  </div>
                )}
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
              </div>
            </motion.li>
          ))}
        </ul>
        <div ref={endRef} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Suggested questions">
        {CHIPS.map((c) => (
          <button key={c} type="button" className="border border-white/15 bg-char px-3 py-1.5 text-sm transition-colors hover:border-ember hover:text-ember" onClick={() => setText(c)}>{c}</button>
        ))}
      </div>

      <form className="mt-4 flex items-stretch gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }} noValidate>
        <label htmlFor="msg" className="sr-only">Your question</label>
        <input id="msg" className="field flex-1" placeholder="Ask about a matchup, move or habit…" value={text} maxLength={400}
          aria-invalid={!!err} aria-describedby={err ? "msg-err" : undefined} onChange={(e) => setText(e.target.value)} />
        <button type="button" onClick={mic} aria-pressed={listening} aria-label={listening ? "Listening" : "Voice input"}
          className={`btn !px-4 ${listening ? "btn-ember" : "btn-ghost"}`}>
          {listening ? (
            <span className="flex h-5 items-end gap-0.5" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => <span key={i} className="w-1 animate-pulse bg-ink" style={{ height: `${40 + i * 15}%`, animationDelay: `${i * 0.12}s` }} />)}
            </span>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V22h2v-3.08A7 7 0 0 0 19 12h-2Z" /></svg>
          )}
        </button>
        <button type="submit" className="btn btn-primary">Send</button>
      </form>
      {err && <p id="msg-err" className="err">{err}</p>}
      {voiceNote && <p role="status" className="mt-2 text-sm text-gold">{voiceNote}</p>}
      <FeatureStatus open={modal} onClose={closeModal} mode="dev" title="Coaching answer" />
    </section>
  );
}

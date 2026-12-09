import Link from "next/link";
import ArenaBackground from "@/components/ArenaBackground";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 pt-20">
      <ArenaBackground />
      <div className="relative text-center">
        <p className="font-display text-[clamp(7rem,24vw,16rem)] leading-none text-crimson-hi text-shadow-hard">404</p>
        <p className="font-display -mt-2 text-4xl md:text-6xl">K.O. Page not found</p>
        <p className="mx-auto mt-3 max-w-md text-muted">This page took a hit and didn&apos;t get back up. Check the link or head back to the dojo.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">Continue? Back home</Link>
          <Link href="/characters" className="btn btn-ghost">Character select</Link>
        </div>
      </div>
    </section>
  );
}

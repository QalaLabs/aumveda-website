import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[hsl(var(--av-ink))] text-[hsl(var(--av-parchment))] flex flex-col items-center justify-center px-6 py-24 text-center">
      <div className="max-w-lg space-y-6">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-[hsl(var(--av-gold))]">
          404 — Sanctuary Path Not Found
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-light tracking-tight">
          You&apos;ve wandered off the map.
        </h1>
        <p className="font-body text-base text-[hsl(var(--av-parchment)/0.72)] leading-relaxed">
          The page you are looking for may have moved or been archived. Take a breath, and return to the sanctuary.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[hsl(var(--av-gold))] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(var(--av-ink))] transition-opacity hover:opacity-90"
          >
            Return Home
          </Link>
          <Link
            href="/services"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[hsl(var(--av-parchment)/0.25)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[hsl(var(--av-parchment))] transition-colors hover:border-[hsl(var(--av-gold))] hover:text-[hsl(var(--av-gold-soft))]"
          >
            Explore Services
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[hsl(var(--av-parchment)/0.25)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[hsl(var(--av-parchment))] transition-colors hover:border-[hsl(var(--av-gold))] hover:text-[hsl(var(--av-gold-soft))]"
          >
            Sacred Shop
          </Link>
          <Link
            href="/step-1"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[hsl(var(--av-gold)/0.4)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[hsl(var(--av-gold-soft))] transition-colors hover:bg-[hsl(var(--av-gold)/0.12)]"
          >
            Begin 8-Step Portal
          </Link>
        </div>
      </div>
    </main>
  );
}

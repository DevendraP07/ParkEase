import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const navLinks = [
    { label: "How it works", href: "#how" },
    { label: "Features", href: "#features" },
    { label: "For Owners", href: "#owners" },
  ];
  const footerLinks = ["Privacy", "Terms", "Support", "Contact"];

  return (
    <div className="min-h-screen bg-[#0a0f1e] font-sans text-white">
      {/* ── NAV ── */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#0a0f1e]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#f59e0b] shadow-lg shadow-[#f59e0b]/30">
              <span className="font-black text-[#0a0f1e] text-base">P</span>
            </div>
            <span className="font-black text-white text-xl tracking-tight">
              Park<span className="text-[#f59e0b]">Ease</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-8 md:flex">
            {navLinks.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className="text-sm text-white/60 transition hover:text-white"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2.5">
            <Button
              asChild
              size="sm"
              variant="outline"
              className="border-white/10 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/login">Log in</Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="bg-[#f59e0b] font-semibold text-[#0a0f1e] shadow-lg shadow-[#f59e0b]/20 hover:bg-[#fbbf24]"
            >
              <Link href="/register">Get started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative overflow-hidden">
        {/* Background grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(245,158,11,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(245,158,11,0.04)_1px,transparent_1px)] bg-[size:60px_60px]" />
        {/* Glow orbs */}
        <div className="pointer-events-none absolute top-0 left-1/4 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f59e0b]/10 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 top-1/2 h-[400px] w-[400px] -translate-y-1/2 translate-x-1/2 rounded-full bg-[#1a3c5e]/60 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-6 py-24 md:py-32">
          <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
            {/* LEFT */}
            <div className="max-w-xl">
              <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#f59e0b]/20 bg-[#f59e0b]/10 px-4 py-2 text-xs font-semibold text-[#f59e0b]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#f59e0b]" />
                Smart parking for smart cities
              </div>

              <h1 className="mb-6 font-black text-5xl leading-[1.05] tracking-tight md:text-6xl">
                Your parking spot,
                <br />
                <span className="text-[#f59e0b]">reserved.</span>
              </h1>

              <p className="mb-8 text-lg text-white/60 leading-relaxed">
                Stop circling the block. ParkEase connects drivers with
                real-time parking slots — search, book, and pay in under 2
                minutes.
              </p>

              <div className="flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="bg-[#f59e0b] px-8 font-semibold text-[#0a0f1e] shadow-xl shadow-[#f59e0b]/20 hover:bg-[#fbbf24]"
                >
                  <Link href="/register">Book a slot now</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/10 bg-transparent px-8 text-white hover:bg-white/10 hover:text-white"
                >
                  <a href="#how">See how it works →</a>
                </Button>
              </div>

              <div className="mt-10 flex flex-wrap gap-6 text-sm text-white/40">
                {[
                  "Real-time availability",
                  "Instant confirmation",
                  "Secure payments",
                ].map((t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <span className="text-[#f59e0b]">✓</span> {t}
                  </span>
                ))}
              </div>
            </div>

            {/* RIGHT — App preview card */}
            <div className="relative lg:pl-4">
              <div className="rounded-2xl border border-white/[0.08] bg-[#111827] shadow-2xl shadow-black/40">
                {/* Window chrome */}
                <div className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-3.5">
                  <span className="h-3 w-3 rounded-full bg-red-500/70" />
                  <span className="h-3 w-3 rounded-full bg-yellow-500/70" />
                  <span className="h-3 w-3 rounded-full bg-green-500/70" />
                  <span className="ml-4 rounded-md bg-white/5 px-3 py-1 text-[11px] text-white/30">
                    parkease.app/Customer/dashboard
                  </span>
                </div>

                <div className="p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm text-white">
                        Good morning, Arjun 👋
                      </p>
                      <p className="text-white/40 text-xs">
                        Your parking overview
                      </p>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f59e0b] font-black text-[#0a0f1e] text-xs">
                      A
                    </div>
                  </div>

                  <div className="mb-5 grid grid-cols-3 gap-2">
                    {[
                      {
                        label: "Active Booking",
                        value: "1",
                        color: "text-[#f59e0b]",
                        bg: "bg-[#f59e0b]/10 border-[#f59e0b]/20",
                      },
                      {
                        label: "Hours Saved",
                        value: "12h",
                        color: "text-green-400",
                        bg: "bg-green-500/10 border-green-500/20",
                      },
                      {
                        label: "Total Spent",
                        value: "₹840",
                        color: "text-blue-400",
                        bg: "bg-blue-500/10 border-blue-500/20",
                      },
                    ].map((s) => (
                      <div
                        key={s.label}
                        className={`rounded-xl border p-3 ${s.bg}`}
                      >
                        <p className="text-[10px] text-white/50">{s.label}</p>
                        <p className={`mt-1 font-black text-xl ${s.color}`}>
                          {s.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <p className="mb-2.5 font-semibold text-white/60 text-xs uppercase tracking-wider">
                    Available Nearby
                  </p>
                  <div className="space-y-2">
                    {[
                      {
                        name: "Phoenix Mall Parking",
                        slots: "12 slots free",
                        price: "₹40/hr",
                        badge: "bg-green-500/15 text-green-400 border-green-500/20",
                        badgeText: "Available",
                      },
                      {
                        name: "Indiranagar Multi-Level",
                        slots: "3 slots free",
                        price: "₹30/hr",
                        badge: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
                        badgeText: "Limited",
                      },
                      {
                        name: "Koramangala Covered",
                        slots: "8 slots free",
                        price: "₹50/hr",
                        badge: "bg-green-500/15 text-green-400 border-green-500/20",
                        badgeText: "Available",
                      },
                    ].map((p) => (
                      <div
                        key={p.name}
                        className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-white/[0.04] px-3 py-2.5"
                      >
                        <div>
                          <p className="font-semibold text-[11px] text-white">
                            {p.name}
                          </p>
                          <p className="text-[10px] text-white/40">{p.slots}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-[11px] text-[#f59e0b]">
                            {p.price}
                          </p>
                          <span
                            className={`rounded-full border px-2 py-0.5 font-semibold text-[9px] ${p.badge}`}
                          >
                            {p.badgeText}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating confirmation */}
              <div className="absolute -right-4 top-14 z-10 w-52 rounded-xl border border-white/[0.08] bg-[#111827] p-3 shadow-2xl shadow-black/40">
                <div className="flex items-start gap-2">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-500/20 font-bold text-[10px] text-green-400">
                    ✓
                  </div>
                  <div>
                    <p className="font-semibold text-[11px] text-white">
                      Booking Confirmed!
                    </p>
                    <p className="text-[10px] text-white/40">
                      Slot A-14 · Phoenix Mall
                    </p>
                    <p className="mt-1 text-[9px] text-white/20">Just now</p>
                  </div>
                </div>
              </div>

              {/* Floating timer badge */}
              <div className="absolute -left-4 bottom-14 z-10 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#111827] px-3 py-2.5 shadow-2xl shadow-black/40">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f59e0b]/20 text-sm">
                  🅿
                </div>
                <div>
                  <p className="font-semibold text-[10px] text-white">
                    2 hrs remaining
                  </p>
                  <p className="text-[9px] text-white/40">
                    Slot B-07 · Out 3:00 PM
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <div className="border-y border-white/[0.06] bg-white/[0.02]">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
            {[
              { value: "10,000+", label: "Slots listed", color: "text-[#f59e0b]" },
              { value: "50,000+", label: "Bookings completed", color: "text-white" },
              { value: "₹2Cr+", label: "Payments processed", color: "text-white" },
              { value: "4.8★", label: "Average rating", color: "text-green-400" },
            ].map((m) => (
              <div key={m.label}>
                <p className={`font-black text-3xl ${m.color}`}>{m.value}</p>
                <p className="mt-1 text-sm text-white/40">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <section className="mx-auto max-w-7xl px-6 py-24" id="how">
        <div className="mb-16 text-center">
          <p className="mb-3 font-semibold text-[#f59e0b] text-xs uppercase tracking-[0.2em]">
            How it works
          </p>
          <h2 className="font-black text-4xl text-white md:text-5xl">
            From search to parked
            <br />
            <span className="text-white/40">in under 2 minutes</span>
          </h2>
        </div>

        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="absolute top-10 right-0 left-0 hidden h-px bg-gradient-to-r from-transparent via-[#f59e0b]/20 to-transparent md:block" />
          {[
            {
              num: "01",
              icon: "🔍",
              title: "Search locations",
              desc: "Filter by city, area, date, time, and vehicle type. See real-time slot availability instantly.",
            },
            {
              num: "02",
              icon: "🅿️",
              title: "Choose a slot",
              desc: "View slot type, pricing, and facilities. Pick the best option for your needs.",
            },
            {
              num: "03",
              icon: "💳",
              title: "Book & pay",
              desc: "Set check-in/check-out times. Pay securely via UPI, card, or wallet.",
            },
            {
              num: "04",
              icon: "🚗",
              title: "Drive & park",
              desc: "Get directions to your slot. Navigate, arrive, and park with confidence.",
            },
          ].map((s) => (
            <div
              key={s.num}
              className="relative flex flex-col items-center px-4 text-center"
            >
              <div className="relative z-10 mb-5">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/10 bg-[#111827] text-3xl shadow-lg">
                  {s.icon}
                </div>
                <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#f59e0b] font-black text-[#0a0f1e] text-[10px]">
                  {s.num.slice(1)}
                </span>
              </div>
              <p className="mb-1 font-bold text-sm text-white">{s.title}</p>
              <p className="text-sm text-white/40 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-24" id="features">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <p className="mb-3 font-semibold text-[#f59e0b] text-xs uppercase tracking-[0.2em]">
              Features
            </p>
            <h2 className="font-black text-4xl text-white md:text-5xl">
              Built for the way
              <br />
              <span className="text-white/40">real drivers park</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: "📍",
                title: "Real-Time Availability",
                desc: "Every slot status updates live. See exactly what's open before you leave home.",
                tag: "Live",
                accent: "border-blue-500/20 bg-blue-500/5",
                tagColor: "bg-blue-500/15 text-blue-400",
              },
              {
                icon: "⚡",
                title: "Instant Booking",
                desc: "Select slot, set times, confirm. Locked in under 60 seconds with immediate confirmation.",
                tag: "Fast",
                accent: "border-[#f59e0b]/20 bg-[#f59e0b]/5",
                tagColor: "bg-[#f59e0b]/15 text-[#f59e0b]",
              },
              {
                icon: "💳",
                title: "Secure Payments",
                desc: "UPI, credit/debit card, or digital wallets. SSL-encrypted and linked to your booking.",
                tag: "Safe",
                accent: "border-green-500/20 bg-green-500/5",
                tagColor: "bg-green-500/15 text-green-400",
              },
              {
                icon: "🔔",
                title: "Smart Reminders",
                desc: "Notified 30 min before check-in, when time runs low, and when your payment clears.",
                tag: "Alerts",
                accent: "border-purple-500/20 bg-purple-500/5",
                tagColor: "bg-purple-500/15 text-purple-400",
              },
              {
                icon: "📊",
                title: "Full Booking History",
                desc: "Every booking, every receipt — filter by date, location, or status anytime.",
                tag: "Records",
                accent: "border-pink-500/20 bg-pink-500/5",
                tagColor: "bg-pink-500/15 text-pink-400",
              },
              {
                icon: "⭐",
                title: "Ratings & Reports",
                desc: "Rate your experience and report issues. Your feedback improves the platform for everyone.",
                tag: "Trust",
                accent: "border-teal-500/20 bg-teal-500/5",
                tagColor: "bg-teal-500/15 text-teal-400",
              },
            ].map((f) => (
              <div
                key={f.title}
                className={`group rounded-2xl border p-6 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/40 ${f.accent}`}
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 text-2xl">
                    {f.icon}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 font-semibold text-[11px] ${f.tagColor}`}
                  >
                    {f.tag}
                  </span>
                </div>
                <h3 className="mb-2 font-bold text-base text-white">{f.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOR OWNERS ── */}
      <section className="py-24" id="owners">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <p className="mb-3 font-semibold text-[#f59e0b] text-xs uppercase tracking-[0.2em]">
              Two sides, one platform
            </p>
            <h2 className="font-black text-4xl text-white md:text-5xl">
              Whether you park
              <br />
              <span className="text-white/40">or own the lot</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Customer card */}
            <div className="relative overflow-hidden rounded-3xl border border-[#f59e0b]/20 bg-gradient-to-br from-[#f59e0b]/10 to-[#f59e0b]/5 p-10">
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#f59e0b]/10 blur-3xl" />
              <div className="relative z-10">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#f59e0b]/30 bg-[#f59e0b]/10 px-3 py-1.5 font-semibold text-[#f59e0b] text-xs">
                  🚗 For Drivers
                </div>
                <h3 className="mb-4 font-black text-3xl text-white">
                  Park without the stress
                </h3>
                <p className="mb-8 text-base text-white/60 leading-relaxed">
                  Find, book, and manage parking from one place. No hunting, no
                  cash, no guessing — just show up and park.
                </p>
                <ul className="mb-8 space-y-3">
                  {[
                    "Search nearby slots by location & time",
                    "Compare pricing and slot types",
                    "Book and pay in under 2 minutes",
                    "Get check-in/out reminders",
                    "Download payment receipts anytime",
                    "Rate and review your experience",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm text-white/80"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f59e0b] font-black text-[#0a0f1e] text-[10px]">
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  size="lg"
                  className="bg-[#f59e0b] font-semibold text-[#0a0f1e] shadow-lg shadow-[#f59e0b]/20 hover:bg-[#fbbf24]"
                >
                  <Link href="/register">Register as Customer</Link>
                </Button>
              </div>
            </div>

            {/* Owner card */}
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-10">
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
              <div className="relative z-10">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-semibold text-white/80 text-xs">
                  🏢 For Parking Owners
                </div>
                <h3 className="mb-4 font-black text-3xl text-white">
                  Turn idle slots into income
                </h3>
                <p className="mb-8 text-base text-white/60 leading-relaxed">
                  Manage properties, set dynamic pricing, track bookings, and
                  grow revenue — all from a single dashboard.
                </p>
                <ul className="mb-8 space-y-3">
                  {[
                    "Add and manage multiple parking properties",
                    "Set per-hour/day pricing and promotions",
                    "Confirm, cancel, or modify bookings",
                    "Track payments and generate reports",
                    "Monitor occupancy and peak hours",
                    "Handle customer queries and feedback",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm text-white/80"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 font-bold text-[10px] text-white">
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/20 bg-transparent font-semibold text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/register">Register as Owner</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative overflow-hidden py-32">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(245,158,11,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(245,158,11,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f59e0b]/8 blur-[150px]" />
        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#f59e0b]/20 bg-[#f59e0b]/10 px-5 py-2 font-semibold text-[#f59e0b] text-xs">
            🅿️ &nbsp;Thousands of drivers already parking smarter
          </div>
          <h2 className="mb-6 font-black text-5xl text-white leading-tight md:text-6xl">
            Your next parking spot
            <br />
            is one tap away
          </h2>
          <p className="mb-10 text-lg text-white/50 leading-relaxed">
            No more driving in circles. No more overpaying for last-minute
            spots. ParkEase puts you in control — before you even start the
            engine.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              asChild
              size="lg"
              className="bg-[#f59e0b] px-10 font-semibold text-[#0a0f1e] shadow-2xl shadow-[#f59e0b]/25 hover:bg-[#fbbf24]"
            >
              <Link href="/register">Get started — it's free</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/10 bg-transparent px-10 text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
          <p className="mt-6 text-sm text-white/25">
            Free to use · No hidden charges · Instant booking
          </p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/[0.06] px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f59e0b] font-black text-[#0a0f1e] text-xs">
              P
            </div>
            <span className="font-black text-lg text-white">
              Park<span className="text-[#f59e0b]">Ease</span>
            </span>
          </div>
          <div className="flex gap-6">
            {footerLinks.map((l) => (
              <a
                key={l}
                href="/"
                className="text-sm text-white/30 transition hover:text-white"
              >
                {l}
              </a>
            ))}
          </div>
          <p className="text-sm text-white/20">
            &copy; 2025 ParkEase. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
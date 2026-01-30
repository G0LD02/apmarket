'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="relative min-h-screen bg-[#0b0d12] text-white overflow-hidden motion-safe:transition-all duration-500">
      {/* Floating Navbar */}
      <header className="fixed top-6 left-1/2 z-50 -translate-x-1/2">
        <nav
          className="
          flex items-center gap-6
          rounded-full
          border border-white/10
          bg-white/10 backdrop-blur-xl
          px-6 py-3
          shadow-lg shadow-black/20
          transition-all duration-300
          hover:shadow-xl hover:shadow-black/30
          hover:-translate-y-[1px]
        "
        >
          {/* Logo */}
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2"
          >
            <Image src="/logo.png" alt="APMarket" width={28} height={28} />
            <span className="font-semibold tracking-tight">APMarket</span>
          </button>

          {/* Links */}
          <div className="hidden md:flex items-center gap-5 text-sm text-white/80">
            <a
              href="#hero"
              className="hover:text-white transition-all duration-200 hover:-translate-y-[1px]"
            >
              Home
            </a>
            <a
              href="#who-we-are"
              className="hover:text-white transition-all duration-200 hover:-translate-y-[1px]"
            >
              Who We Are
            </a>

            <a
              href="#how-it-works"
              className="hover:text-white transition-all duration-200 hover:-translate-y-[1px]"
            >
              How It Works
            </a>

            <a
              href="#about-us"
              className="hover:text-white transition-all duration-200 hover:-translate-y-[1px]"
            >
              About
            </a>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/auth/login')}
              className="text-sm text-white/80 hover:text-white transition"
            >
              Login
            </button>

            <button
              onClick={() => router.push('/auth/signup')}
              className="
                rounded-full
                bg-white text-black
                px-4 py-1.5
                text-sm font-medium
                hover:bg-white/90
                transition
              "
            >
              Get Started
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section
        id="hero"
        className="relative flex min-h-screen items-center justify-center px-6"
      >
        {/* Background Glow */}

        <div className="absolute inset-0 z-10">
          <div
            className="
              absolute left-1/2 top-1/2
              h-[700px] w-[700px]
              -translate-x-1/2 -translate-y-1/2
              rounded-full
              bg-indigo-600/20
              blur-[160px]
              animate-pulse
              motion-safe:[animation-duration:6s]
              "
          />
          <div
            className="
              absolute left-1/4 top-1/3
              h-[400px] w-[400px]
              rounded-full
              bg-purple-600/20
              blur-[140px]
              animate-pulse
              motion-safe:[animation-duration:8s]
               "
          />
        </div>

        {/* Content */}
        <div className="max-w-3xl text-center animate-[fadeUp_0.8s_ease-out_forwards]opacity-0">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1.5 text-xs text-white/80 backdrop-blur">
            🔒 University-only marketplace
          </div>

          {/* Headline */}
          <h1
            className="
            text-5xl md:text-6xl lg:text-7xl
            font-bold tracking-tight
            leading-tight
          "
          >
            The Campus Marketplace
            <span className="block bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              That Actually Works
            </span>
          </h1>

          {/* Subheadline */}
          <p className="mt-6 text-lg text-white/70">
            Buy, sell, and negotiate securely — built exclusively for APU
            students.
          </p>

          {/* CTA */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => router.push('/auth/signup')}
              className="
              hover:text-white transition-all duration-200 hover:-translate-y-[1px]
                rounded-full
                bg-gradient-to-r from-indigo-500 to-purple-500
                px-8 py-3
                text-sm font-semibold
                shadow-lg shadow-indigo-500/30
                transition-all duration-300
                hover:scale-[1.05]
                hover:shadow-xl hover:shadow-indigo-500/40
                active:scale-[0.97]
              "
            >
              Get Started
            </button>

            <button
              className="
              hover:text-white transition-all duration-200 hover:-translate-y-[1px]
                rounded-full
                border border-white/20
                px-8 py-3
                text-sm
                text-white/80
                transition-all duration-300
                active:scale-[0.97]
              "
            >
              See how it works
            </button>
          </div>
        </div>
      </section>

      {/* WHO WE ARE */}
      <section id="who-we-are" className="relative py-28">
        {/* Soft background accent */}
        <div className="absolute inset-0 z-0">
          <div
            className="
            absolute left-1/2 top-1/2
            h-[500px] w-[500px]
            -translate-x-1/2 -translate-y-1/2
            rounded-full
            bg-indigo-500/10
            blur-[140px]
            animate-pulse
            motion-safe:[animation-duration:10s]
          "
          />
        </div>

        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          {/* LEFT — TEXT */}
          <div
            className="
      space-y-6
      animate-[fadeUp_0.8s_ease-out_forwards]
      opacity-0
    "
          >
            <span className="inline-block text-xs font-semibold tracking-wider uppercase text-indigo-400">
              Who We Are
            </span>

            <h2 className="text-3xl md:text-4xl font-semibold leading-tight">
              A trusted campus marketplace,
              <span className="block text-white/80">
                built by students, for students
              </span>
            </h2>

            <p className="text-white/70 leading-relaxed">
              APMarket is a university-focused marketplace designed to help
              students safely buy, sell, and exchange items within their campus
              community. We remove uncertainty by keeping transactions local,
              transparent, and student-only.
            </p>

            <p className="text-white/60 leading-relaxed">
              Unlike public marketplaces, APMarket prioritizes trust,
              simplicity, and accountability — making it easier to connect,
              negotiate, and complete deals with confidence.
            </p>
          </div>

          {/* RIGHT — VALUES CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                title: 'Student-Only Access',
                desc: 'Restricted to verified university users to maintain trust and safety.',
              },
              {
                title: 'Transparent Negotiation',
                desc: 'Built-in chat and offer system keeps discussions clear and traceable.',
              },
              {
                title: 'Local & Sustainable',
                desc: 'Encourages reuse and reduces waste within the campus ecosystem.',
              },
              {
                title: 'Designed for Simplicity',
                desc: 'Focused features, no clutter, no unnecessary complexity.',
              },
            ].map((item, i) => (
              <div
                key={i}
                className="
            rounded-2xl
            border border-white/10
            bg-white/5 backdrop-blur
            p-6
            transition-all duration-300
            hover:-translate-y-1
            hover:bg-white/10
            hover:shadow-lg hover:shadow-black/20
          "
              >
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-white/70">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="relative py-28">
        {/* Background glow */}
        <div className="absolute inset-0 -z-10">
          <div
            className="
      absolute right-1/2 top-1/2
      h-[420px] w-[420px]
      translate-x-1/2 -translate-y-1/2
      rounded-full
      bg-cyan-500/10
      blur-[140px]
      animate-pulse
      motion-safe:[animation-duration:12s]
    "
          />
        </div>

        <div className="max-w-6xl mx-auto px-4">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block text-xs font-semibold tracking-wider uppercase text-cyan-400">
              How It Works
            </span>

            <h2 className="mt-3 text-3xl md:text-4xl font-semibold">
              Simple, safe, and designed for campus life
            </h2>

            <p className="mt-4 text-white/70">
              APMarket follows a clear step-by-step flow that helps students
              list items, communicate securely, and complete transactions with
              confidence.
            </p>
          </div>

          {/* Steps */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'List an Item',
                desc: 'Post items you want to sell or give away with images, price, and category.',
                icon: '📦',
              },
              {
                step: '02',
                title: 'Chat & Negotiate',
                desc: 'Buyers and sellers communicate directly through built-in chat.',
                icon: '💬',
              },
              {
                step: '03',
                title: 'Agree on a Deal',
                desc: 'Make offers, accept or counter, and confirm the payment method.',
                icon: '🤝',
              },
              {
                step: '04',
                title: 'Complete the Exchange',
                desc: 'Meet in person, complete the deal, and mark the item as sold.',
                icon: '✅',
              },
            ].map((item, i) => (
              <div
                key={i}
                className="
            group
            relative
            rounded-2xl
            border border-white/10
            bg-white/5 backdrop-blur
            p-6
            transition-all duration-300
            hover:-translate-y-1
            hover:bg-white/10
            hover:shadow-xl hover:shadow-black/20
          "
              >
                {/* Step number */}
                <div className="absolute -top-3 -right-3 rounded-full bg-black/60 border border-white/10 px-3 py-1 text-xs font-semibold text-white/80">
                  {item.step}
                </div>

                {/* Icon */}
                <div
                  className="
            text-3xl mb-4
            transition-transform duration-300
            group-hover:scale-110
          "
                >
                  {item.icon}
                </div>

                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-white/70 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="about-us" className="relative mt-32 border-t border-white/10">
        {/* Soft background glow */}
        <div className="absolute inset-0 -z-10">
          <div
            className="
        absolute left-1/2 top-0
        h-[400px] w-[400px]
        -translate-x-1/2
        rounded-full
        bg-indigo-500/10
        blur-[120px]
      "
          />
        </div>

        <div className="max-w-6xl mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">APMarket</h3>
            <p className="text-sm text-white/70 leading-relaxed">
              A trusted campus marketplace built to help university students
              buy, sell, and exchange items safely within their academic
              community.
            </p>
          </div>

          {/* Platform */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/80">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>Marketplace</li>
              <li>Messaging & Negotiation</li>
              <li>Student Verification</li>
              <li>Secure Transactions</li>
            </ul>
          </div>

          {/* University */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/80">
              University
            </h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>APU Students Only</li>
              <li>Community Guidelines</li>
              <li>Responsible Usage</li>
              <li>Academic Project</li>
            </ul>
          </div>

          {/* Social */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/80">
              Connect
            </h4>

            <div className="flex gap-4 text-white/70">
              <a
                href="#"
                className="hover:text-white transition"
                aria-label="Instagram"
              >
                Instagram
              </a>
              <a
                href="#"
                className="hover:text-white transition"
                aria-label="Twitter"
              >
                Twitter
              </a>
              <a
                href="#"
                className="hover:text-white transition"
                aria-label="LinkedIn"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10">
          <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/60">
            <p>© {new Date().getFullYear()} APMarket. All rights reserved.</p>

            <p>Final Year Project — Asia Pacific University</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

import Link from 'next/link'
import { ArrowRight, Search, ShieldCheck, ListOrdered, Sparkles } from 'lucide-react'
import { HeroPreview } from '@/components/homepage/HeroPreview'
import { LogoWall } from '@/components/homepage/LogoWall'
import { SampleRoadmap } from '@/components/homepage/SampleRoadmap'

export default function LandingPage() {
  return (
    <div className="min-h-[100dvh] bg-zinc-950 text-zinc-100 selection:bg-blue-600 selection:text-white">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 font-mono text-sm font-bold text-zinc-100">
            <span className="flex h-7 w-7 items-center justify-center rounded bg-blue-600 text-white">
              P
            </span>
            <span>PATHY<span className="text-blue-500">.AI</span></span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-400">
            <Link href="#features" className="hover:text-zinc-100 transition-colors">
              Pipeline Architecture
            </Link>
            <Link href="#demo" className="hover:text-zinc-100 transition-colors">
              Roadmap Preview
            </Link>
            <Link href="#sources" className="hover:text-zinc-100 transition-colors">
              Data Verification
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-blue-500 active:scale-[0.98]"
            >
              Launch Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section - Split Screen 50/50, max pt-24 on desktop */}
      <section className="mx-auto max-w-7xl px-4 pt-12 md:pt-20 lg:pt-24 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Copy + CTAs */}
          <div className="lg:col-span-7">
            {/* The ONLY eyebrow text on the entire homepage */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-950/40 px-3 py-1 font-mono text-[11px] font-semibold text-blue-400 uppercase tracking-widest">
              <Sparkles className="h-3 w-3" /> AI LEARNING CURRICULUM PIPELINE
            </div>

            {/* Headline: Max 2 lines */}
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-zinc-100 leading-[1.1]">
              Architect your learning path with verified video courses.
            </h1>

            {/* Subtext: Max 20 words (17 words) */}
            <p className="mt-4 max-w-xl text-base text-zinc-400 leading-relaxed">
              AI pipeline searches YouTube creators, extracts courses, ranks Reddit reviews, and builds your custom week-by-week roadmap.
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-500 active:scale-[0.98]"
              >
                Launch Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#demo"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-zinc-800 bg-zinc-900/80 px-5 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
              >
                View Sample Roadmap
              </Link>
            </div>

            {/* Key stats row */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-zinc-800/80 pt-6 font-mono text-xs text-zinc-400">
              <div>
                <span className="block text-lg font-bold text-zinc-100">3-5</span>
                <span>Creators / Topic</span>
              </div>
              <div>
                <span className="block text-lg font-bold text-blue-400">100%</span>
                <span>Reddit Verified</span>
              </div>
              <div>
                <span className="block text-lg font-bold text-zinc-100">1-12</span>
                <span>Weekly Modules</span>
              </div>
            </div>
          </div>

          {/* Right Column: Real Interactive Component Preview */}
          <div className="lg:col-span-5">
            <HeroPreview />
          </div>
        </div>
      </section>

      {/* Social Proof / Logo Wall */}
      <section id="sources">
        <LogoWall />
      </section>

      {/* Bento Feature Grid (VISUAL_DENSITY: 7) */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-left">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
            Autonomous multi-agent discovery engine
          </h2>
          <p className="mt-2 text-sm text-zinc-400 max-w-2xl">
            Pathy runs an automated intelligence pipeline across YouTube search, course outlines, and Reddit sentiment to assemble real learning paths.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1 */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-5 flex flex-col justify-between">
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded bg-blue-950/60 text-blue-400 border border-blue-800/40 mb-4">
                <Search className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-zinc-100 text-base">Creator & Course Discovery</h3>
              <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                Scrapes top YouTube domain experts and indexes playlist structures to isolate authentic educational creators instead of generic marketplaces.
              </p>
            </div>
            <div className="mt-6 border-t border-zinc-800/80 pt-3 font-mono text-[11px] text-zinc-500">
              AGENT: creators.py → courses.py
            </div>
          </div>

          {/* Card 2 */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-5 flex flex-col justify-between">
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 mb-4">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-zinc-100 text-base">Reddit Community Evidence</h3>
              <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                Searches Reddit threads for course mentions, extracts user sentiment, and computes weighted quality scores based on community consensus.
              </p>
            </div>
            <div className="mt-6 border-t border-zinc-800/80 pt-3 font-mono text-[11px] text-zinc-500">
              AGENT: reviews.py → ranking.py
            </div>
          </div>

          {/* Card 3 */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-5 flex flex-col justify-between">
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded bg-blue-950/60 text-blue-400 border border-blue-800/40 mb-4">
                <ListOrdered className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-zinc-100 text-base">Week-by-Week Curriculum</h3>
              <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                Generates a structured multi-week schedule complete with milestone objectives, YouTube video links, and estimated study hours.
              </p>
            </div>
            <div className="mt-6 border-t border-zinc-800/80 pt-3 font-mono text-[11px] text-zinc-500">
              AGENT: roadmap.py (concurrent execution)
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Sample Roadmap Section */}
      <section id="demo" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-zinc-100 sm:text-2xl">
            Live Tabular Roadmap Preview
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            High-density curriculum timeline built with verified YouTube resources.
          </p>
        </div>

        <SampleRoadmap />
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 bg-zinc-950 py-8 font-mono text-xs text-zinc-500">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            <span>Pathy API: Active (FastAPI + AgentOS)</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-zinc-200 transition-colors">
              Dashboard
            </Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-200 transition-colors">
              GitHub Repo
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

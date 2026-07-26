import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Card, CardContent } from "../components/ui/card";
import {
  Terminal,
  Sparkles,
  Search,
  MessageSquare,
  Trophy,
  BookOpen,
  Video,
  FileCode2,
  Layers,
  ShieldCheck,
} from "lucide-react";

export const Landing: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    /* Landing page is intentionally always dark — `dark` class forces dark token resolution */
    <div className="dark min-h-screen bg-[#050505] text-[#e5e2e1] font-sans antialiased selection:bg-[#d43d17]/30 selection:text-[#ffb4a2]">
      {/* Floating Glass Header Nav */}
      <header className="sticky top-5 z-50 mx-auto max-w-5xl px-4">
        <div className="flex h-16 items-center justify-between rounded-full border border-[#27272a] bg-[#0a0a0c]/80 px-6 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.12)] transition-all">
          <Link to="/" className="flex items-center gap-3 font-bold tracking-wider">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d43d17] text-white font-black shadow-[0_0_14px_rgba(212,61,23,0.5)] shrink-0">
              <Terminal className="h-4 w-4 text-white" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-mono text-sm font-extrabold text-white tracking-wider">AETHER</span>
              <span className="text-[10px] font-mono tracking-widest text-[#a1a1aa] uppercase">ROADMAP AI</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs font-mono tracking-widest uppercase">
            <a href="#how-it-works" className="text-[#a1a1aa] hover:text-[#ffb4a2] transition-colors">How It Works</a>
            <a href="#features" className="text-[#a1a1aa] hover:text-[#ffb4a2] transition-colors">Features</a>
            <a href="#sample" className="text-[#a1a1aa] hover:text-[#ffb4a2] transition-colors">Sample Output</a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Button
                onClick={() => navigate("/app/generate")}
                className="aether-btn-primary h-10 px-5 text-xs font-mono font-bold tracking-wider uppercase rounded-full shadow-[0_0_16px_rgba(212,61,23,0.4)]"
              >
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Link to="/signin">
                  <Button variant="ghost" className="text-[#e5e2e1] hover:text-white text-xs font-mono h-10 px-4">
                    Sign in
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button className="aether-btn-primary h-10 px-5 text-xs font-mono font-bold tracking-wider uppercase rounded-full shadow-[0_0_16px_rgba(212,61,23,0.4)]">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 md:pt-28 md:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(212,61,23,0.18),transparent)]" />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <Badge className="bg-[#3c1908]/80 text-[#ffb4a2] border-[#d43d17]/40 font-mono text-xs px-3 py-1 rounded-full uppercase tracking-widest">
            ⚡ AETHER AGENTIC PIPELINE V2.4
          </Badge>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white font-sans leading-[1.05]">
            Autonomous AI <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d43d17] via-[#ffb4a2] to-white">Learning Pathways</span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg sm:text-xl text-[#a1a1aa] font-normal leading-relaxed">
            Autonomous research → YouTube Creators → Reddit Reviews → Personal Engineering Roadmap
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Button
              size="lg"
              onClick={() => navigate(user ? "/app/generate" : "/signup")}
              className="aether-btn-primary px-8 py-6 text-sm font-bold shadow-[0_0_24px_rgba(212,61,23,0.45)]"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Build My Roadmap Now
            </Button>

            <a href="#sample">
              <Button size="lg" variant="outline" className="aether-btn-secondary py-6 px-7 font-mono text-xs uppercase tracking-wider">
                Explore Sample Roadmap
              </Button>
            </a>
          </div>

          {/* Mini UI Preview Card */}
          <div className="pt-12 mx-auto max-w-4xl">
            <Card className="border-[#27272a] bg-[#0a0a0c] text-left shadow-2xl overflow-hidden rounded-[19px]">
              <div className="flex items-center justify-between border-b border-[#27272a] bg-[#131313] px-4 py-3 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-red-500/80" />
                    <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                    <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-[#a1a1aa] font-semibold ml-2">pathy-roadmap-agent --topic "FastAPI Production Agents"</span>
                </div>
                <Badge className="bg-[#3c1908] text-[#ffb4a2] border-[#d43d17]/40 text-[10px] rounded-full font-mono">LIVE PIPELINE</Badge>
              </div>

              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <span className="text-xs font-mono text-[#ffb4a2] font-semibold uppercase tracking-wider flex items-center gap-1.5">
                    <Trophy className="h-3.5 w-3.5 text-[#d43d17]" /> Top Ranked Courses (Weighted Rubric)
                  </span>
                  <div className="rounded-[14px] border border-[#27272a] overflow-hidden font-mono text-xs bg-[#050505]">
                    <div className="grid grid-cols-12 bg-[#131313] p-3 text-[#a1a1aa] font-semibold border-b border-[#27272a]">
                      <div className="col-span-1 text-center">Rank</div>
                      <div className="col-span-5">Course Title</div>
                      <div className="col-span-2 text-center">Score</div>
                      <div className="col-span-4">Community Rationale</div>
                    </div>
                    <div className="grid grid-cols-12 p-3 items-center border-b border-[#27272a] bg-[#3c1908]/30">
                      <div className="col-span-1 text-center font-bold text-base">🥇</div>
                      <div className="col-span-5 font-bold text-white">FastAPI Masterclass: Production Microservices</div>
                      <div className="col-span-2 text-center">
                        <span className="bg-[#d43d17]/20 text-[#ffb4a2] px-2.5 py-0.5 rounded-full font-bold border border-[#d43d17]/40">9.5 / 10</span>
                      </div>
                      <div className="col-span-4 text-[#e5e2e1] text-[11px]">Top rated on Reddit for clean architecture & async queue design.</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[14px] border border-[#27272a] bg-[#050505] p-4 space-y-3 font-sans">
                  <div className="flex items-center justify-between">
                    <Badge className="bg-[#3c1908] text-[#ffb4a2] border-[#d43d17]/40 font-mono text-xs rounded-full">TOPIC 01</Badge>
                    <span className="text-xs font-mono text-emerald-400">✓ Done Criteria Verified</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">FastAPI Setup & Dependency Injection</h4>
                  <p className="text-xs text-[#a1a1aa]">Goal: Master application structure, custom dependency providers, and configuration loading.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works: 5 Steps */}
      <section id="how-it-works" className="py-20 border-t border-[#27272a] bg-[#050505]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <Badge className="bg-[#3c1908] text-[#ffb4a2] border-[#d43d17]/40 font-mono text-xs rounded-full uppercase tracking-widest">FLOW</Badge>
            <h2 className="text-3xl font-extrabold text-white">How Aether Generates Your Pathway</h2>
            <p className="text-[#a1a1aa] max-w-xl mx-auto text-sm">5 automated steps powered by multi-agent research.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              { num: "01", icon: Layers, title: "Define Goal", desc: "Input your topic, skill level, and target outcome." },
              { num: "02", icon: Search, title: "Discover Creators", desc: "Agents search YouTube for top educators specializing in your topic." },
              { num: "03", icon: MessageSquare, title: "Validate Reviews", desc: "Scrapes Reddit & developer forums for real unfiltered course feedback." },
              { num: "04", icon: Trophy, title: "Rank & Extract", desc: "Applies weighted rubric to rank courses and extract syllabus topics." },
              { num: "05", icon: BookOpen, title: "Build Roadmap", desc: "Structures topic-by-topic pathway with targeted YouTube video resources." },
            ].map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="rounded-[19px] border border-[#27272a] bg-[#0a0a0c] p-5 space-y-3 relative hover:border-[#d43d17]/40 transition-colors">
                  <span className="font-mono text-2xl font-black text-[#d43d17]/40">{step.num}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#3c1908]">
                    <Icon className="h-5 w-5 text-[#d43d17]" />
                  </div>
                  <h3 className="text-base font-bold text-white">{step.title}</h3>
                  <p className="text-xs text-[#a1a1aa] leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Grid: 6 Cards */}
      <section id="features" className="py-20 border-t border-[#27272a] bg-[#0a0a0c]/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <Badge className="bg-[#3c1908] text-[#ffb4a2] border-[#d43d17]/40 font-mono text-xs rounded-full uppercase tracking-widest">FEATURES</Badge>
            <h2 className="text-3xl font-extrabold text-white">Built for Serious Engineers</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Layers, title: "Personalized Topic Pathways", desc: "Tailors topic-by-topic pacing precisely to your skill level without time-bound constraints." },
              { icon: Video, title: "Creator-Led Courses", desc: "Prioritizes courses from top YouTube educators rather than generic course marketplaces." },
              { icon: ShieldCheck, title: "Community Verified", desc: "Filters out hype by checking real Reddit reviews for syllabus quality and practical value." },
              { icon: Trophy, title: "Weighted Ranking Rubric", desc: "Scores candidates algorithmically (Depth 35%, Sentiment 35%, Projects 30%)." },
              { icon: BookOpen, title: "Curated Video Resources", desc: "Maps each topic directly to concise YouTube videos from top creators." },
              { icon: FileCode2, title: "Export Markdown & JSON", desc: "Download full roadmap files client-side for Obsidian, Notion, or local storage." },
            ].map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="rounded-[19px] border border-[#27272a] bg-[#0a0a0c] p-6 space-y-3 hover:border-[#d43d17]/50 transition-colors shadow-xl">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#3c1908] border border-[#d43d17]/30">
                    <Icon className="h-5 w-5 text-[#d43d17]" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{feat.title}</h3>
                  <p className="text-xs text-[#a1a1aa] leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sample Output Section */}
      <section id="sample" className="py-20 border-t border-[#27272a] bg-[#050505]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-3">
            <Badge className="bg-[#3c1908] text-[#ffb4a2] border-[#d43d17]/40 font-mono text-xs rounded-full uppercase tracking-widest">PREVIEW</Badge>
            <h2 className="text-3xl font-extrabold text-white">Sample Topic Card Output</h2>
          </div>

          <Card className="border-[#27272a] bg-[#0a0a0c] p-6 space-y-4 rounded-[19px]">
            <div className="flex items-center justify-between border-b border-[#27272a] pb-3">
              <Badge className="bg-[#3c1908] text-[#ffb4a2] border-[#d43d17]/40 font-mono rounded-full">Topic 1: FastAPI Setup & DI</Badge>
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-mono rounded-full">VERIFIED RESOURCE</Badge>
            </div>
            <p className="text-sm font-semibold text-[#e5e2e1]">Goal: Master application structure, custom dependency providers, and configuration loading.</p>
            <div className="rounded-[14px] bg-[#3c1908]/20 border border-[#d43d17]/30 p-3.5 text-xs text-[#e5e2e1]">
              <span className="text-[#ffb4a2] font-bold">YouTube Resource:</span> "FastAPI Dependency Injection Done Right" by ArjanCodes
            </div>
            <p className="text-xs text-[#a1a1aa]"><strong className="text-[#e5e2e1]">Done when:</strong> Healthcheck endpoint returns 200 OK with system status metrics.</p>
          </Card>
        </div>
      </section>

      <footer className="border-t border-[#27272a] bg-[#050505] py-8 font-mono text-xs text-[#a1a1aa]">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#d43d17]" />
            <span className="font-bold text-white">AETHER PIPELINE</span>
            <span>— Pathy Roadmap AI</span>
          </div>
          <div>© {new Date().getFullYear()} Pathy AI. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
};

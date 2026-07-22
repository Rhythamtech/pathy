'use client'

import { Sparkles, ArrowRight, Search } from 'lucide-react'

interface EmptyRoadmapStateProps {
  onSelectPreset: (preset: string) => void
}

export function EmptyRoadmapState({ onSelectPreset }: EmptyRoadmapStateProps) {
  const quickPickRoadmaps = [
    {
      title: 'Python Async Architecture & Event Loop',
      desc: 'Master asyncio, task groups, futures, and high-throughput web servers.',
      tag: '4 Weeks • Popular'
    },
    {
      title: 'PostgreSQL Query Optimization & Storage',
      desc: 'Deep dive into WAL logs, B-Trees, EXPLAIN ANALYZE, and indexing strategies.',
      tag: '6 Weeks • Database'
    },
    {
      title: 'Rust Tokio Concurrency & Memory Safety',
      desc: 'Learn channels, mutability locks, pin mechanics, and async execution.',
      tag: '5 Weeks • Systems'
    },
    {
      title: 'Distributed Systems & Raft Consensus',
      desc: 'Understand split-brain recovery, log replication, and leader elections.',
      tag: '8 Weeks • Backend'
    }
  ]

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-6 sm:p-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-950/80 text-blue-400 border border-blue-800/60">
        <Sparkles className="h-6 w-6" />
      </div>

      <h3 className="mt-4 text-lg font-bold text-zinc-100">No active roadmap loaded</h3>
      <p className="mt-1 text-xs text-zinc-400 max-w-md mx-auto">
        Enter any technical topic or choose a preset below to run the multi-agent pipeline and generate a personalized curriculum.
      </p>

      {/* Preset Cards Grid (VISUAL_DENSITY: 7) */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-3xl mx-auto">
        {quickPickRoadmaps.map((item) => (
          <button
            key={item.title}
            onClick={() => onSelectPreset(item.title)}
            className="group rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 hover:border-blue-500/60 hover:bg-zinc-900/80 transition-all text-left flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-900/40">
                  {item.tag}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
              </div>
              <h4 className="mt-2 font-semibold text-xs text-zinc-100 group-hover:text-blue-300">
                {item.title}
              </h4>
              <p className="mt-1 text-[11px] text-zinc-400 line-clamp-2">
                {item.desc}
              </p>
            </div>
            <div className="mt-3 border-t border-zinc-800/60 pt-2 flex items-center gap-1.5 text-[10px] font-mono text-zinc-500">
              <Search className="h-3 w-3 text-zinc-500" /> Auto-scrapes YouTube & Reddit
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

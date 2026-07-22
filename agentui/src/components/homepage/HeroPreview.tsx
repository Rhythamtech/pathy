'use client'

import { useState } from 'react'
import { Sparkles, Play, CheckCircle2 } from 'lucide-react'

const SAMPLE_PREVIEWS = {
  'Async Python': {
    title: 'Asyncio & Event Loop Mastery',
    duration: '4 Weeks',
    creatorsCount: 3,
    redditScore: '94% Positive',
    topCreator: 'ArjanCodes',
    week1: 'Event Loop Internals & Futures',
    video: 'Deep Dive: How Python Async Works Under the Hood'
  },
  'Distributed Systems': {
    title: 'Raft Consensus & Database Replication',
    duration: '6 Weeks',
    creatorsCount: 4,
    redditScore: '98% Positive',
    topCreator: 'Hussein Nasser',
    week1: 'Log Replication & Leader Election',
    video: 'Distributed Systems 101: Raft Consensus Explained'
  },
  'Rust Concurrency': {
    title: 'Tokio Runtime & Memory Safety',
    duration: '5 Weeks',
    creatorsCount: 3,
    redditScore: '96% Positive',
    topCreator: 'Jon Gjengset',
    week1: 'Ownership, Channels & Mutexes',
    video: 'Crust of Rust: Channels & Async Executability'
  }
}

export function HeroPreview() {
  const [selectedTopic, setSelectedTopic] = useState<keyof typeof SAMPLE_PREVIEWS>('Async Python')
  const currentData = SAMPLE_PREVIEWS[selectedTopic]

  return (
    <div className="w-full rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 backdrop-blur-sm shadow-xl">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500"></span>
          </span>
          <span className="font-mono text-xs text-zinc-400">Live Preview Engine</span>
        </div>
        <span className="rounded-full bg-zinc-800 px-2 py-0.5 font-mono text-[10px] text-zinc-300">
          VISUAL_DENSITY: 7
        </span>
      </div>

      {/* Topic Switcher Pills */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(Object.keys(SAMPLE_PREVIEWS) as Array<keyof typeof SAMPLE_PREVIEWS>).map((topic) => (
          <button
            key={topic}
            onClick={() => setSelectedTopic(topic)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              selectedTopic === topic
                ? 'bg-blue-600 text-white'
                : 'bg-zinc-800/60 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      {/* Interactive Card Body */}
      <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950/80 p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="font-semibold text-sm text-zinc-100">{currentData.title}</h4>
            <p className="mt-0.5 text-xs text-zinc-400">
              Curated by Pathy AI • Top Creator: <span className="text-zinc-200 font-medium">{currentData.topCreator}</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded border border-blue-500/30 bg-blue-950/40 px-2 py-0.5 text-[11px] font-medium text-blue-400">
            <Sparkles className="h-3 w-3" /> Ranked
          </span>
        </div>

        {/* Metrics Grid */}
        <div className="mt-3 grid grid-cols-3 gap-2 border-y border-zinc-800/60 py-2 font-mono text-[11px]">
          <div>
            <span className="text-zinc-500 block text-[10px]">DURATION</span>
            <span className="font-semibold text-zinc-200">{currentData.duration}</span>
          </div>
          <div>
            <span className="text-zinc-500 block text-[10px]">CREATORS</span>
            <span className="font-semibold text-zinc-200">{currentData.creatorsCount} Scraped</span>
          </div>
          <div>
            <span className="text-zinc-500 block text-[10px]">REDDIT REVIEWS</span>
            <span className="font-semibold text-emerald-400">{currentData.redditScore}</span>
          </div>
        </div>

        {/* Timeline Row */}
        <div className="mt-3 rounded border border-zinc-800/80 bg-zinc-900/50 p-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-[10px] font-semibold text-blue-400">WEEK 1 MODULE</span>
            <span className="flex items-center gap-1 text-[11px] text-zinc-400">
              <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Verified
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-zinc-200">{currentData.week1}</p>

          <div className="mt-2 flex items-center justify-between rounded bg-zinc-950 px-2 py-1 text-[11px]">
            <span className="truncate text-zinc-400 max-w-[200px] flex items-center gap-1.5">
              <Play className="h-3 w-3 fill-blue-500 text-blue-500" /> {currentData.video}
            </span>
            <span className="font-mono text-[10px] text-zinc-500">42m</span>
          </div>
        </div>
      </div>
    </div>
  )
}

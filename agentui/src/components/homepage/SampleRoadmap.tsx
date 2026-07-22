'use client'

import { useState } from 'react'
import { Youtube, Clock } from 'lucide-react'

export function SampleRoadmap() {
  const [activeTab, setActiveTab] = useState<'weeks' | 'creators' | 'reviews'>('weeks')

  const weeks = [
    {
      week: 1,
      title: 'Python Async Foundations & Event Loop',
      creator: 'ArjanCodes',
      resourcesCount: 3,
      video: 'Asyncio Complete Masterclass (Python 3.12+)',
      redditSentiment: '98% Recommended',
      hours: '6h',
      status: 'Core'
    },
    {
      week: 2,
      title: 'Tasks, Futures & Exception Handling',
      creator: 'mcode',
      resourcesCount: 2,
      video: 'Python Async Concurrency Patterns & Pitfalls',
      redditSentiment: '94% Recommended',
      hours: '8h',
      status: 'Core'
    },
    {
      week: 3,
      title: 'High-Throughput I/O & HTTP Endpoints',
      creator: 'Hussein Nasser',
      resourcesCount: 4,
      video: 'Building Async Web API Architectures with FastAPI',
      redditSentiment: '96% Recommended',
      hours: '10h',
      status: 'Applied'
    },
    {
      week: 4,
      title: 'Production Performance Tuning & Profiling',
      creator: 'Primeagen',
      resourcesCount: 3,
      video: 'Profiling Async Bottlenecks & Event Loop Lag',
      redditSentiment: '92% Recommended',
      hours: '7h',
      status: 'Advanced'
    }
  ]

  const creators = [
    { name: 'ArjanCodes', domain: 'Clean Architecture & Python', rating: 9.8, reviews: 142 },
    { name: 'Hussein Nasser', domain: 'Backend Systems & Networking', rating: 9.7, reviews: 310 },
    { name: 'mcode', domain: 'Systems Programming & Python', rating: 9.4, reviews: 89 },
    { name: 'ThePrimeagen', domain: 'Performance & Low-Level Code', rating: 9.5, reviews: 420 }
  ]

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 sm:p-6 backdrop-blur">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-400 font-semibold uppercase">Generated Sample Curriculum</span>
            <span className="rounded bg-blue-950/60 text-blue-400 border border-blue-800/40 text-[10px] font-mono px-1.5 py-0.5">
              4 Weeks • 31 Hours
            </span>
          </div>
          <h3 className="text-lg font-bold text-zinc-100 mt-1">Python Async Architecture & Production Systems</h3>
        </div>

        {/* Tab selector */}
        <div className="flex items-center gap-1 rounded-md bg-zinc-950 p-1 border border-zinc-800">
          <button
            onClick={() => setActiveTab('weeks')}
            className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
              activeTab === 'weeks' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Weekly Schedule
          </button>
          <button
            onClick={() => setActiveTab('creators')}
            className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
              activeTab === 'creators' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Top Creators
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {activeTab === 'weeks' && (
          <div className="divide-y divide-zinc-800/80 border-t border-zinc-800/80 font-sans text-xs">
            {weeks.map((item) => (
              <div key={item.week} className="py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-zinc-800/30 px-2 rounded transition-colors">
                <div className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold text-blue-400 bg-blue-950/50 border border-blue-900/60 rounded px-2 py-1">
                    W{item.week}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-zinc-100 text-sm">{item.title}</h4>
                      <span className="text-[10px] font-mono rounded bg-zinc-800 text-zinc-400 px-1.5 py-0.5">
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-zinc-400 mt-1 text-[11px]">
                      <span className="flex items-center gap-1">
                        <Youtube className="h-3.5 w-3.5 text-red-500" /> {item.creator}
                      </span>
                      <span>•</span>
                      <span className="truncate max-w-[240px] text-zinc-300 font-mono">
                        {item.video}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <span className="font-mono text-[11px] text-emerald-400 bg-emerald-950/40 border border-emerald-900/50 px-2 py-0.5 rounded">
                    {item.redditSentiment}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-zinc-500" /> {item.hours}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'creators' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {creators.map((c) => (
              <div key={c.name} className="rounded border border-zinc-800 bg-zinc-950 p-3 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-zinc-100 text-xs">{c.name}</h4>
                  <p className="text-[11px] text-zinc-400">{c.domain}</p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-xs font-bold text-blue-400">{c.rating}/10</span>
                  <span className="block text-[10px] text-zinc-500">{c.reviews} Reddit Mentions</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

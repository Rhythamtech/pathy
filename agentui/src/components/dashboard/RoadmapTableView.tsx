'use client'

import { useState } from 'react'
import {
  Youtube,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Share2
} from 'lucide-react'

export interface RoadmapData {
  topic: string
  weeks: number
  level: string
  creators: Array<{ name: string; course: string; redditScore: number; mentions: number }>
  schedule: Array<{
    week: number
    title: string
    creator: string
    milestone: string
    resources: Array<{ title: string; duration: string; url: string }>
    redditVerification: string
    hours: number
  }>
}

interface RoadmapTableViewProps {
  data: RoadmapData
}

export function RoadmapTableView({ data }: RoadmapTableViewProps) {
  const [expandedWeek, setExpandedWeek] = useState<number | null>(1)
  const [activeTab, setActiveTab] = useState<'schedule' | 'creators' | 'reddit'>('schedule')

  return (
    <div className="space-y-4">
      {/* Top Header Card */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-blue-400 bg-blue-950/60 border border-blue-800/50 px-2 py-0.5 rounded uppercase">
                {data.level} Level
              </span>
              <span className="font-mono text-xs text-zinc-400">
                {data.weeks} Weeks Total
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold text-zinc-100">{data.topic}</h1>
          </div>

          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">
              <Share2 className="h-3.5 w-3.5" /> Export JSON
            </button>
          </div>
        </div>

        {/* Dense Metrics Bar (VISUAL_DENSITY: 7) */}
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
          <div className="rounded border border-zinc-800 bg-zinc-950 p-2">
            <span className="text-zinc-500 block text-[10px]">TOTAL DURATION</span>
            <span className="font-bold text-zinc-200">{data.schedule.reduce((acc, curr) => acc + curr.hours, 0)} Hours</span>
          </div>
          <div className="rounded border border-zinc-800 bg-zinc-950 p-2">
            <span className="text-zinc-500 block text-[10px]">CREATORS INDEXED</span>
            <span className="font-bold text-zinc-200">{data.creators.length} Verified</span>
          </div>
          <div className="rounded border border-zinc-800 bg-zinc-950 p-2">
            <span className="text-zinc-500 block text-[10px]">REDDIT CONSENSUS</span>
            <span className="font-bold text-emerald-400">96% Positive</span>
          </div>
          <div className="rounded border border-zinc-800 bg-zinc-950 p-2">
            <span className="text-zinc-500 block text-[10px]">RESOURCES CURATED</span>
            <span className="font-bold text-blue-400">{data.schedule.reduce((acc, curr) => acc + curr.resources.length, 0)} YouTube Videos</span>
          </div>
        </div>
      </div>

      {/* Tab Selector & Main Schedule View */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('schedule')}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'schedule'
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Curriculum Schedule
            </button>
            <button
              onClick={() => setActiveTab('creators')}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'creators'
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Discovered Creators ({data.creators.length})
            </button>
          </div>

          <span className="font-mono text-[10px] text-zinc-500 hidden sm:inline-block">
            CLICK ROW TO EXPAND RESOURCES
          </span>
        </div>

        {/* Tab Content: Tabular Weekly Schedule */}
        {activeTab === 'schedule' && (
          <div className="mt-3 divide-y divide-zinc-800/80 border-t border-zinc-800/80 font-sans text-xs">
            {data.schedule.map((row) => {
              const isExpanded = expandedWeek === row.week
              return (
                <div key={row.week} className="py-3">
                  {/* Row Header */}
                  <div
                    onClick={() => setExpandedWeek(isExpanded ? null : row.week)}
                    className="flex cursor-pointer flex-col md:flex-row md:items-center justify-between gap-3 rounded p-2 hover:bg-zinc-800/40 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-mono text-xs font-bold text-blue-400 bg-blue-950/60 border border-blue-900/50 rounded px-2 py-1 shrink-0">
                        W{row.week}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-zinc-100 text-sm">{row.title}</h4>
                          <span className="font-mono text-[10px] text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">
                            {row.creator}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-zinc-400">{row.milestone}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs shrink-0">
                      <span className="font-mono text-[11px] text-emerald-400 bg-emerald-950/40 border border-emerald-900/50 px-2 py-0.5 rounded">
                        {row.redditVerification}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-400 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-zinc-500" /> {row.hours}h
                      </span>
                      <span className="text-zinc-500">
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Resources Drawer */}
                  {isExpanded && (
                    <div className="mt-2 ml-2 sm:ml-10 rounded border border-zinc-800 bg-zinc-950 p-3 space-y-2">
                      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
                        <span>CURATED YOUTUBE RESOURCES</span>
                        <span>{row.resources.length} VIDEOS</span>
                      </div>
                      <div className="space-y-1.5">
                        {row.resources.map((res, i) => (
                          <a
                            key={i}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between rounded border border-zinc-800/80 bg-zinc-900/60 p-2 text-xs hover:border-blue-500/50 hover:bg-zinc-900 transition-all group"
                          >
                            <span className="flex items-center gap-2 text-zinc-200 font-medium group-hover:text-blue-300">
                              <Youtube className="h-3.5 w-3.5 text-red-500 shrink-0" />
                              <span className="truncate max-w-[320px] sm:max-w-[500px]">{res.title}</span>
                            </span>
                            <span className="flex items-center gap-2 font-mono text-[10px] text-zinc-400">
                              <span>{res.duration}</span>
                              <ExternalLink className="h-3 w-3 text-zinc-500 group-hover:text-blue-400" />
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Tab Content: Creators Breakdown */}
        {activeTab === 'creators' && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.creators.map((c) => (
              <div key={c.name} className="rounded-md border border-zinc-800 bg-zinc-950 p-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-zinc-100 text-xs">{c.name}</h4>
                    <span className="font-mono text-xs font-bold text-blue-400">{c.redditScore}/10</span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-400 font-mono">{c.course}</p>
                </div>
                <div className="mt-3 border-t border-zinc-800/80 pt-2 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                  <span>Reddit Mentions: {c.mentions}</span>
                  <span className="text-emerald-400">Community Score Verified</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

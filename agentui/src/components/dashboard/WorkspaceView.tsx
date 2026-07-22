'use client'

import { useState } from 'react'
import { RoadmapData } from './RoadmapTableView'
import {
  LayoutDashboard,
  PlusCircle,
  Search,
  BookOpen,
  Clock,
  Layers,
  Trash2,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react'

interface WorkspaceViewProps {
  roadmaps: RoadmapData[]
  activeRoadmap: RoadmapData | null
  onSelectRoadmap: (roadmap: RoadmapData) => void
  onDeleteRoadmap: (topic: string) => void
  onNavigateToGenerator: () => void
}

export function WorkspaceView({
  roadmaps,
  activeRoadmap,
  onSelectRoadmap,
  onDeleteRoadmap,
  onNavigateToGenerator
}: WorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLevel, setSelectedLevel] = useState<string>('All')

  // Calculate metrics
  const totalWeeks = roadmaps.reduce((acc, r) => acc + r.weeks, 0)
  const totalCourses = roadmaps.reduce((acc, r) => acc + (r.creators?.length || 0), 0)

  // Filter roadmaps
  const filteredRoadmaps = roadmaps.filter((r) => {
    const matchesSearch = r.topic.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesLevel = selectedLevel === 'All' || r.level.toLowerCase() === selectedLevel.toLowerCase()
    return matchesSearch && matchesLevel
  })

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <LayoutDashboard className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-bold text-zinc-100">Learning Workspace</h1>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Manage your AI-synthesized learning paths, monitor course extraction, and track progress.
          </p>
        </div>

        <button
          onClick={onNavigateToGenerator}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 active:scale-[0.98] transition-all self-start md:self-auto"
        >
          <PlusCircle className="h-4 w-4" />
          <span>New Roadmap Pipeline</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-mono">
            <span>SAVED ROADMAPS</span>
            <BookOpen className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-100 font-mono">{roadmaps.length}</div>
          <div className="mt-1 text-[11px] text-zinc-500">Active custom curricula</div>
        </div>

        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-mono">
            <span>PLANNED WEEKS</span>
            <Clock className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-100 font-mono">{totalWeeks} Wks</div>
          <div className="mt-1 text-[11px] text-zinc-500">Structured learning timeline</div>
        </div>

        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-mono">
            <span>CURATED COURSES</span>
            <Award className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-100 font-mono">{totalCourses}</div>
          <div className="mt-1 text-[11px] text-zinc-500">YouTube specialist courses ranked</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved roadmaps by topic..."
            className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3.5 py-2 pl-9 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none font-sans"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
        </div>

        {/* Level filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
            <button
              key={level}
              onClick={() => setSelectedLevel(level)}
              className={`rounded-md px-3 py-1.5 text-xs font-mono transition-colors ${
                selectedLevel === level
                  ? 'bg-blue-950/80 text-blue-400 border border-blue-800/60 font-semibold'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Roadmaps Grid */}
      {filteredRoadmaps.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRoadmaps.map((r) => {
            const isSelected = activeRoadmap?.topic === r.topic
            return (
              <div
                key={r.topic}
                onClick={() => onSelectRoadmap(r)}
                className={`group relative flex flex-col justify-between rounded-xl border p-4 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-blue-500/80 bg-blue-950/20 shadow-lg shadow-blue-500/5 ring-1 ring-blue-500/50'
                    : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 hover:bg-zinc-900'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-blue-950/60 border border-blue-800/50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-400">
                      <Sparkles className="h-3 w-3" /> AI GENERATED
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeleteRoadmap(r.topic)
                      }}
                      className="opacity-0 group-hover:opacity-100 rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-red-400 transition-all"
                      title="Delete roadmap"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <h2 className="mt-3 font-semibold text-sm text-zinc-100 line-clamp-2 group-hover:text-blue-300 transition-colors">
                    {r.topic}
                  </h2>
                </div>

                <div className="mt-4 border-t border-zinc-800/80 pt-3">
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-3">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-blue-400" /> {r.weeks} Weeks
                    </span>
                    <span className="flex items-center gap-1">
                      <Layers className="h-3 w-3 text-emerald-400" /> {r.level}
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendingUp className="h-3 w-3 text-amber-400" /> {r.creators?.length || 0} Creators
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-blue-400 group-hover:translate-x-0.5 transition-transform">
                    <span>View Roadmap</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 p-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-zinc-600" />
          <h3 className="mt-3 font-bold text-zinc-300 text-sm">No Roadmaps Found</h3>
          <p className="mt-1 text-xs text-zinc-500 max-w-sm mx-auto">
            {searchQuery || selectedLevel !== 'All'
              ? 'No roadmaps match your search or filter parameters.'
              : 'You have not created any learning roadmaps yet.'}
          </p>
          <button
            onClick={onNavigateToGenerator}
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Create New Roadmap</span>
          </button>
        </div>
      )}
    </div>
  )
}

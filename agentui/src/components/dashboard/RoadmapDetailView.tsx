'use client'

import { RoadmapTableView, RoadmapData } from './RoadmapTableView'
import { ArrowLeft } from 'lucide-react'

interface RoadmapDetailViewProps {
  roadmap: RoadmapData
  onBackToWorkspace: () => void
}

export function RoadmapDetailView({ roadmap, onBackToWorkspace }: RoadmapDetailViewProps) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 mb-1.5">
            <button
              onClick={onBackToWorkspace}
              className="hover:text-zinc-200 transition-colors flex items-center gap-1"
            >
              <ArrowLeft className="h-3 w-3" /> Workspace
            </button>
            <span>/</span>
            <span className="text-blue-400 font-semibold truncate max-w-xs">{roadmap.topic}</span>
          </div>

          <h1 className="text-xl font-bold text-zinc-100 line-clamp-1">{roadmap.topic}</h1>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={onBackToWorkspace}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to List
          </button>
        </div>
      </div>

      {/* Main Roadmap Table / Schedule View */}
      <RoadmapTableView data={roadmap} />
    </div>
  )
}

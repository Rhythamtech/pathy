'use client'

import { RoadmapGenerator } from './RoadmapGenerator'
import { SkeletalTimelineLoader } from './SkeletalTimelineLoader'
import { Sparkles, Cpu, ArrowLeft } from 'lucide-react'

interface GeneratorViewProps {
  onGenerate: (data: { topic: string; weeks: number; level: string; language: string }) => void
  isGenerating: boolean
  generatingTopic: string
  currentStep: number
  onBackToWorkspace: () => void
}

export function GeneratorView({
  onGenerate,
  isGenerating,
  generatingTopic,
  currentStep,
  onBackToWorkspace
}: GeneratorViewProps) {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div>
          <button
            onClick={onBackToWorkspace}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 font-mono mb-2 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Workspace
          </button>
          <h1 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-400" />
            Roadmap Generator Pipeline
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Configure target topic and extraction limits for the YouTube + Reddit multi-agent synthesis pipeline.
          </p>
        </div>
      </div>

      {/* Main Generator Form or Loading Execution */}
      {isGenerating ? (
        <SkeletalTimelineLoader topic={generatingTopic} currentStepIndex={currentStep} />
      ) : (
        <div className="space-y-6">
          <RoadmapGenerator onGenerate={onGenerate} isGenerating={isGenerating} />

          {/* How Pipeline Works Information Box */}
          <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-5 space-y-3">
            <h3 className="text-xs font-mono font-semibold text-zinc-300 flex items-center gap-2">
              <Cpu className="h-4 w-4 text-blue-400" />
              HOW THE MULTI-AGENT SYNTHESIS PIPELINE WORKS
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded border border-zinc-800/60 bg-zinc-950/60 p-3">
                <div className="font-mono text-blue-400 font-bold mb-1">1. Creator Discovery</div>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Searches YouTube and web via Jina AI to discover top technical creators and course playlists.
                </p>
              </div>

              <div className="rounded border border-zinc-800/60 bg-zinc-950/60 p-3">
                <div className="font-mono text-emerald-400 font-bold mb-1">2. Reddit Verification</div>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Scrapes Reddit reviews and developer discussions to compute trust scores and community recommendations.
                </p>
              </div>

              <div className="rounded border border-zinc-800/60 bg-zinc-950/60 p-3">
                <div className="font-mono text-purple-400 font-bold mb-1">3. Roadmap Assembly</div>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Ranks candidate courses using weighted rubric and structures a week-by-week curriculum with video resources.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { CheckCircle2, Loader2, Sparkles, Youtube, Search, MessageSquare, Award, MapPin } from 'lucide-react'

export interface PipelineStep {
  id: number
  title: string
  detail: string
  icon: any
}

const PIPELINE_STEPS: PipelineStep[] = [
  {
    id: 1,
    title: 'Discovering YouTube Creators',
    detail: 'Searching YouTube & indexing top domain-expert educators',
    icon: Youtube,
  },
  {
    id: 2,
    title: 'Finding Creator-Led Courses',
    detail: 'Extracting course structure, URLs, and lesson breakdown',
    icon: Search,
  },
  {
    id: 3,
    title: 'Validating Community Reviews',
    detail: 'Analyzing Reddit feedback & student consensus scores',
    icon: MessageSquare,
  },
  {
    id: 4,
    title: 'Ranking Course Candidates',
    detail: 'Scoring weighted quality rubric & selecting top curriculum',
    icon: Award,
  },
  {
    id: 5,
    title: 'Building Custom Roadmap & Resources',
    detail: 'Planning weekly modules & pairing verified YouTube videos',
    icon: MapPin,
  },
]

interface SkeletalTimelineLoaderProps {
  currentStepIndex?: number
  topic?: string
}

export function SkeletalTimelineLoader({ currentStepIndex = 0, topic = '' }: SkeletalTimelineLoaderProps) {
  const activeStep = currentStepIndex;

  useEffect(() => {
    // Relying on backend sync now
  }, [])

  return (
    <div className="w-full space-y-6">
      {/* Active Pipeline Progress Header */}
      <div className="rounded-lg border border-blue-900/60 bg-gradient-to-b from-zinc-900/90 to-zinc-950/90 p-5 shadow-lg backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold text-blue-400 uppercase tracking-wider bg-blue-950/80 border border-blue-800/60 px-2 py-0.5 rounded">
                  Multi-Agent Pipeline Running
                </span>
                {topic && <span className="font-mono text-xs text-zinc-400">"{topic}"</span>}
              </div>
              <h3 className="text-base font-bold text-zinc-100 mt-1">Generating Personalized Learning Roadmap</h3>
            </div>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-blue-400 bg-blue-950/40 border border-blue-800/40 px-3 py-1.5 rounded-full">
            <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
            <span>Step {activeStep + 1} of 5</span>
          </div>
        </div>

        {/* Visible Pipeline Execution Steps List */}
        <div className="mt-5 space-y-3">
          {PIPELINE_STEPS.map((step, idx) => {
            const Icon = step.icon
            const isCompleted = idx < activeStep
            const isCurrent = idx === activeStep
            const isPending = idx > activeStep

            return (
              <div
                key={step.id}
                className={`flex items-start gap-3.5 rounded-lg border p-3.5 transition-all duration-300 ${
                  isCurrent
                    ? 'border-blue-500/50 bg-blue-950/30 shadow-md shadow-blue-950/20'
                    : isCompleted
                    ? 'border-emerald-900/40 bg-zinc-900/40 opacity-90'
                    : 'border-zinc-800/50 bg-zinc-950/30 opacity-40'
                }`}
              >
                {/* Step Status Icon */}
                <div className="mt-0.5 shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : isCurrent ? (
                    <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                  ) : (
                    <div className="flex h-5 w-5 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 font-mono text-[10px] text-zinc-500 font-bold">
                      {step.id}
                    </div>
                  )}
                </div>

                {/* Step Text Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Icon className={`h-4 w-4 ${isCurrent ? 'text-blue-400' : isCompleted ? 'text-emerald-400' : 'text-zinc-500'}`} />
                    <span className={`text-xs font-semibold ${isCurrent ? 'text-blue-200' : isCompleted ? 'text-zinc-200' : 'text-zinc-500'}`}>
                      {step.title}
                    </span>
                    {isCurrent && (
                      <span className="font-mono text-[10px] text-blue-400 bg-blue-900/40 border border-blue-700/40 px-1.5 py-0.2 rounded animate-pulse">
                        In Progress...
                      </span>
                    )}
                    {isCompleted && (
                      <span className="font-mono text-[10px] text-emerald-400 bg-emerald-950/50 border border-emerald-800/40 px-1.5 py-0.2 rounded">
                        Done
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">{step.detail}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Skeletal Preview Table */}
      <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 p-4 opacity-50 animate-pulse">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="h-4 w-44 rounded bg-zinc-800"></div>
          <div className="h-4 w-28 rounded bg-zinc-800"></div>
        </div>
        <div className="mt-3 divide-y divide-zinc-800/80 space-y-3">
          {[1, 2, 3].map((row) => (
            <div key={row} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-6 w-8 rounded bg-zinc-800"></div>
                <div className="h-4 w-48 rounded bg-zinc-800"></div>
              </div>
              <div className="h-4 w-24 rounded bg-zinc-800"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

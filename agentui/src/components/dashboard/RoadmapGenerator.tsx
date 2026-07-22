'use client'

import { useState } from 'react'
import { Sparkles, Search, Layers, Clock, Globe, X } from 'lucide-react'

interface RoadmapGeneratorProps {
  onGenerate: (data: { topic: string; weeks: number; level: string; language: string }) => void
  isGenerating?: boolean
  onClose?: () => void
}

export function RoadmapGenerator({ onGenerate, isGenerating = false, onClose }: RoadmapGeneratorProps) {
  const [topic, setTopic] = useState('')
  const [weeks, setWeeks] = useState(4)
  const [level, setLevel] = useState('Intermediate')
  const [language, setLanguage] = useState('English')

  const presets = [
    'Python Async Architecture',
    'PostgreSQL Query Optimization',
    'Rust Tokio Concurrency',
    'Distributed Systems Consensus',
    'PyTorch CUDA Internals'
  ]

  const languages = [
    { code: 'English', label: 'English 🇺🇸' },
    { code: 'Spanish', label: 'Spanish 🇪🇸' },
    { code: 'Hindi', label: 'Hindi 🇮🇳' },
    { code: 'French', label: 'French 🇫🇷' },
    { code: 'German', label: 'German 🇩🇪' },
    { code: 'Mandarin', label: 'Mandarin 🇨🇳' },
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!topic.trim()) return
    onGenerate({ topic: topic.trim(), weeks, level, language })
  }

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/90 p-4 sm:p-5 backdrop-blur-md shadow-2xl">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-white font-mono text-xs font-bold shadow-sm shadow-blue-500/30">
            P
          </div>
          <h2 className="font-semibold text-sm text-zinc-100">Multi-Agent Roadmap Generator</h2>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
            title="Close"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {/* Topic Input */}
        <div>
          <label className="block text-xs font-mono text-zinc-300 font-semibold mb-1">
            TARGET TOPIC OR SKILL PATH
          </label>
          <div className="relative">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. PostgreSQL Query Optimization & Indexing Internals"
              required
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none font-sans transition-all"
            />
            <Search className="absolute right-3 top-3 h-4 w-4 text-zinc-500 pointer-events-none" />
          </div>

          {/* Quick Presets */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-mono text-zinc-500">SUGGESTIONS:</span>
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTopic(preset)}
                className="rounded border border-zinc-800 bg-zinc-950/80 px-2 py-0.5 text-[10px] font-medium text-zinc-400 hover:border-blue-800/60 hover:text-zinc-200 transition-colors"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Configuration Row: Duration, Experience Level & Language */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-zinc-800/80 pt-3.5">
          {/* Target Duration */}
          <div>
            <label className="block text-xs font-mono text-zinc-300 font-semibold mb-1.5 flex items-center gap-1">
              <Clock className="h-3 w-3 text-blue-400" /> DURATION (WEEKS)
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[2, 4, 6, 8].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeeks(w)}
                  className={`rounded py-1.5 text-xs font-mono font-medium transition-colors border ${
                    weeks === w
                      ? 'bg-blue-600 text-white border-blue-500 shadow-sm shadow-blue-600/30'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {w}W
                </button>
              ))}
            </div>
          </div>

          {/* Experience Level */}
          <div>
            <label className="block text-xs font-mono text-zinc-300 font-semibold mb-1.5 flex items-center gap-1">
              <Layers className="h-3 w-3 text-blue-400" /> EXPERIENCE LEVEL
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded py-1.5 text-xs font-medium transition-colors border ${
                    level === lvl
                      ? 'bg-blue-600 text-white border-blue-500 shadow-sm shadow-blue-600/30'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Preferred Language Selector */}
          <div>
            <label className="block text-xs font-mono text-zinc-300 font-semibold mb-1.5 flex items-center gap-1">
              <Globe className="h-3 w-3 text-blue-400" /> PREFERRED LANGUAGE
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-200 focus:border-blue-500 focus:outline-none cursor-pointer"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-zinc-900 text-zinc-100">
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3.5">
          <span className="text-[11px] font-mono text-zinc-500">
            SearXNG + YouTube + Reddit Agent Pipeline
          </span>
          <button
            type="submit"
            disabled={isGenerating || !topic.trim()}
            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-500 active:scale-[0.98] disabled:opacity-50 transition-all"
          >
            {isGenerating ? (
              <>
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                <span>Executing Pipeline...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Generate Roadmap</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

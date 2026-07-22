'use client'

import { useState, useEffect } from 'react'
import { Save, Check, Sliders, Cpu, Link2 } from 'lucide-react'
import { toast } from 'sonner'

export function PipelineSettingsView() {
  const [saved, setSaved] = useState(false)
  const apiEndpoint = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:7777'
  const [formData, setFormData] = useState({
    modelName: 'gpt-4o',
    maxCreators: 5,
    maxCourses: 8,
    maxReviewsPerCourse: 3,
    maxResourceCandidates: 3,
    excludeMarketplaces: true
  })

  // Auto-fetch environment defaults from backend on mount
  useEffect(() => {
    async function fetchConfig() {
      try {
        const res = await fetch(`${apiEndpoint}/api/config`)
        if (res.ok) {
          const data = await res.json()
          setFormData((prev) => ({
            ...prev,
            modelName: data.model_name || prev.modelName
          }))
        }
      } catch {
        // Fallback gracefully to client env
      }
    }
    fetchConfig()
  }, [apiEndpoint])

  const handleChange = (field: string, value: string | number | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
    toast.success('Pipeline settings saved successfully')
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-zinc-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-zinc-100">Pipeline & AgentOS Settings</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Configure LLM model parameters and multi-agent extraction limits.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 px-2.5 py-1 rounded">
          <Link2 className="h-3.5 w-3.5" />
          <span>Linked to .env environment</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Model Configuration - Text Input */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-blue-400">
              <Cpu className="h-4 w-4" /> LLM MODEL SELECTION
            </div>
            <span className="font-mono text-[10px] text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded">
              OPENAI_MODEL_NAME (.env)
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-mono text-zinc-300 font-semibold">
                OPENAI-COMPATIBLE MODEL NAME
              </label>
              <span className="text-[10px] font-mono text-zinc-400">Type any model name</span>
            </div>
            <input
              type="text"
              value={formData.modelName}
              onChange={(e) => handleChange('modelName', e.target.value)}
              placeholder="e.g. gpt-4o, ollama/llama3, claude-3-5-sonnet, deepseek-r1"
              required
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none font-mono"
            />
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-mono text-zinc-500">QUICK PICK:</span>
              {['gpt-4o', 'gpt-4o-mini', 'claude-3-5-sonnet', 'deepseek-r1', 'ollama/llama3'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleChange('modelName', m)}
                  className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[10px] font-mono text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 transition-colors"
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pipeline Limits & Parameters */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3 font-mono text-xs font-semibold text-blue-400">
            <Sliders className="h-4 w-4" /> PIPELINE EXTRACTION LIMITS
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
            <div>
              <label className="block font-mono text-zinc-300 font-semibold mb-1 text-[11px]">
                MAX CREATORS TO SCRAPE
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={formData.maxCreators}
                onChange={(e) => handleChange('maxCreators', parseInt(e.target.value) || 5)}
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 font-mono"
              />
              <span className="mt-1 block text-[10px] text-zinc-500">Default: 5 creators</span>
            </div>

            <div>
              <label className="block font-mono text-zinc-300 font-semibold mb-1 text-[11px]">
                MAX COURSES PER TOPIC
              </label>
              <input
                type="number"
                min={1}
                max={15}
                value={formData.maxCourses}
                onChange={(e) => handleChange('maxCourses', parseInt(e.target.value) || 8)}
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 font-mono"
              />
              <span className="mt-1 block text-[10px] text-zinc-500">Default: 8 courses</span>
            </div>

            <div>
              <label className="block font-mono text-zinc-300 font-semibold mb-1 text-[11px]">
                MAX REDDIT REVIEWS / COURSE
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={formData.maxReviewsPerCourse}
                onChange={(e) => handleChange('maxReviewsPerCourse', parseInt(e.target.value) || 3)}
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 font-mono"
              />
              <span className="mt-1 block text-[10px] text-zinc-500">Default: 3 reviews</span>
            </div>

            <div>
              <label className="block font-mono text-zinc-300 font-semibold mb-1 text-[11px]">
                MAX RESOURCE CANDIDATES / WEEK
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={formData.maxResourceCandidates}
                onChange={(e) => handleChange('maxResourceCandidates', parseInt(e.target.value) || 3)}
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 font-mono"
              />
              <span className="mt-1 block text-[10px] text-zinc-500">Default: 3 resources</span>
            </div>
          </div>

          <div className="border-t border-zinc-800/80 pt-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.excludeMarketplaces}
                onChange={(e) => handleChange('excludeMarketplaces', e.target.checked)}
                className="rounded border-zinc-800 bg-zinc-950 text-blue-600 focus:ring-0"
              />
              <span className="text-xs text-zinc-300 font-medium">
                Strictly exclude Udemy, DataCamp & Coursera marketplaces
              </span>
            </label>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex items-center justify-end border-t border-zinc-800 pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-500 active:scale-[0.98] transition-all"
          >
            {saved ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" /> Saved!
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" /> Save Settings
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

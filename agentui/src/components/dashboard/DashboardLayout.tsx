'use client'

import { useState, ReactNode } from 'react'
import Link from 'next/link'
import {
  LayoutDashboard,
  PlusCircle,
  Settings,
  ChevronLeft,
  ChevronRight,
  Server,
  Sparkles
} from 'lucide-react'

interface DashboardLayoutProps {
  children: ReactNode
  activeTab?: string
  onTabChange?: (tab: string) => void
  onNewRoadmap?: () => void
}

export function DashboardLayout({
  children,
  activeTab = 'workspace',
  onTabChange,
  onNewRoadmap
}: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false)

  const navItems = [
    { id: 'workspace', label: 'Workspace', icon: LayoutDashboard },
    { id: 'generator', label: 'New Roadmap', icon: Sparkles },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  return (
    <div className="flex h-[100dvh] bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      {/* Collapsible Left Sidebar */}
      <aside
        className={`relative flex flex-col border-r border-zinc-800 bg-zinc-950 transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {/* Sidebar Header / Brand */}
        <div className="flex h-14 items-center justify-between border-b border-zinc-800/80 px-3.5">
          <Link href="/" className="flex items-center gap-2 font-mono text-sm font-bold">
            <span className="flex h-7 w-7 items-center justify-center rounded bg-blue-600 text-white shrink-0">
              P
            </span>
            {!collapsed && (
              <span className="truncate">
                PATHY<span className="text-blue-500">.AI</span>
              </span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Action Button */}
        <div className="p-3">
          <button
            onClick={onNewRoadmap}
            className={`w-full flex items-center justify-center gap-2 rounded-md bg-blue-600 font-semibold text-xs text-white transition-all hover:bg-blue-500 active:scale-[0.98] ${
              collapsed ? 'p-2' : 'px-3 py-2'
            }`}
            title="Generate New Roadmap"
          >
            <PlusCircle className="h-4 w-4 shrink-0" />
            {!collapsed && <span>New Roadmap</span>}
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 space-y-1 p-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => onTabChange?.(item.id)}
                className={`w-full flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-950/60 text-blue-400 border border-blue-800/50'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                } ${collapsed ? 'justify-center px-0' : ''}`}
                title={item.label}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-zinc-400'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            )
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-zinc-800/80 p-3 font-mono text-[11px]">
          <div className={`flex items-center gap-2 text-zinc-400 ${collapsed ? 'justify-center' : ''}`}>
            <Server className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            {!collapsed && <span className="truncate text-zinc-400">AgentOS 2.4 • SearXNG</span>}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Header Bar */}
        <header className="flex h-14 items-center justify-between border-b border-zinc-800 bg-zinc-950 px-4">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
            <Link href="/" className="hover:text-zinc-200">Pathy</Link>
            <span>/</span>
            <span className="text-zinc-200 font-semibold uppercase">{activeTab}</span>
          </div>

          {/* Right Header Status & User */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs font-mono text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>SearXNG + OpenAI Active</span>
            </div>

            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 font-mono text-xs font-semibold">
              U
            </div>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 overflow-y-auto bg-zinc-950 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

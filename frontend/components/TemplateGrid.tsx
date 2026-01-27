'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Template {
    id: string
    name: string
    description: string
    category: string
    credits_per_run: number
    runs_count?: number
}

// Fallback dummy data in case fetch fails (for dev/demo consistency)
const dummyTemplates: Template[] = [
    { id: '1', name: "Twitter Growth Engine", description: "Automated tweets and engagement.", category: "Social Media", credits_per_run: 5 },
    { id: '2', name: "LinkedIn Lead Scraper", description: "Extract leads from LinkedIn search.", category: "Sales", credits_per_run: 10 },
    { id: '3', name: "Cold Email Sequencer", description: "Personalized outreach campaigns.", category: "Marketing", credits_per_run: 8 }
]

export function TemplateGrid() {
    const [templates, setTemplates] = useState<Template[]>([])
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                // Using localhost:8000 directly for now as per admin example
                // In prod, this should use an env var or proxy
                const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
                const res = await fetch(`${API_URL}/templates`);
                if (res.ok) {
                    const data = await res.json()
                    // Filter or slice to show only a few if too many
                    setTemplates(data.slice(0, 6))
                } else {
                    console.error("Failed to fetch templates")
                    setTemplates(dummyTemplates)
                }
            } catch (err) {
                console.error("Error connecting to backend", err)
                setTemplates(dummyTemplates)
            } finally {
                setLoading(false)
            }
        }
        fetchTemplates()
    }, [])

    if (loading) return (
        <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
                <div key={i} className="h-48 bg-white/[0.02] rounded-2xl animate-pulse" />
            ))}
        </div>
    )

    if (templates.length === 0) return (
        <div className="text-center text-white/40 py-10">
            No templates active at the moment.
        </div>
    )

    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((tpl) => (
                <div
                    key={tpl.id}
                    onClick={() => router.push(`/marketplace`)} // Mapping to marketplace for now since we don't have public detail page yet
                    className="group bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:bg-white/[0.04] hover:border-blue-500/30 transition-all cursor-pointer relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <span className="px-2 py-1 bg-white/5 rounded text-[10px] uppercase font-bold tracking-wider text-white/50 group-hover:text-blue-400 transition-colors">
                            {tpl.category || 'General'}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-white/30">
                            <span>⚡ {tpl.credits_per_run} Cr</span>
                        </div>
                    </div>

                    <h3 className="text-lg font-bold mb-2 group-hover:text-blue-400 transition-colors relative z-10">{tpl.name}</h3>
                    <p className="text-sm text-white/40 mb-6 line-clamp-2 h-10 relative z-10">{tpl.description}</p>

                    <div className="flex items-center justify-between pt-4 border-t border-white/5 relative z-10">
                        <span className="text-xs text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity font-bold">Deploy Now →</span>
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                            +
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}
